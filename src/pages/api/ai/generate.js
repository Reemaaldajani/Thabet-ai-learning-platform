import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebaseAdmin";
import { withAuth } from "@/lib/apiAuth";
import { generateStructuredSummary, generateFlashcards, generateMultipleChoiceQuestions, aiLimits, AIServiceError } from "@/lib/ai";

export const config = { api: { bodyParser: { sizeLimit: "32kb" } }, maxDuration: 90 };
const MATERIAL_ID = /^[a-zA-Z0-9_-]{16,80}$/;
const REQUEST_ID = /^[a-zA-Z0-9_-]{12,100}$/;
const DAILY_REQUEST_LIMIT = Math.max(1, Math.min(50, Number(process.env.AI_DAILY_REQUEST_LIMIT || 20)));
const DAILY_CHAR_LIMIT = Math.max(10000, Math.min(2000000, Number(process.env.AI_DAILY_CHAR_LIMIT || 500000)));

async function enforceUsageLimit(db, uid, inputChars) {
  const day = new Date().toISOString().slice(0, 10);
  const ref = db.doc(`users/${uid}/aiUsage/${day}`);
  await db.runTransaction(async tx => {
    const snap = await tx.get(ref); const data = snap.exists ? snap.data() : {};
    if (Number(data.requests || 0) >= DAILY_REQUEST_LIMIT || Number(data.inputCharacters || 0) + inputChars > DAILY_CHAR_LIMIT) throw new AIServiceError("Daily AI usage limit reached. Please try again tomorrow.", "DAILY_AI_LIMIT", 429);
    tx.set(ref, { requests: Number(data.requests || 0) + 1, inputCharacters: Number(data.inputCharacters || 0) + inputChars, updatedAt: FieldValue.serverTimestamp() }, { merge: true });
  });
}
async function getOwnedDocumentText(db, uid, materialId) {
  if (!MATERIAL_ID.test(materialId)) throw new AIServiceError("Invalid material ID.", "INVALID_MATERIAL_ID", 400);
  const ref = db.doc(`users/${uid}/materials/${materialId}`); const snap = await ref.get();
  if (!snap.exists) throw new AIServiceError("Material not found.", "MATERIAL_NOT_FOUND", 404);
  const material = snap.data();
  if (material.uid && material.uid !== uid) throw new AIServiceError("You do not have permission to use this material.", "FORBIDDEN", 403);
  if (material.processingStatus !== "completed" || !material.extractedTextRef) throw new AIServiceError("Process this document before generating study resources.", "TEXT_NOT_READY", 409);
  if (typeof material.extractedText === "string" && material.extractedText.trim()) return { text: material.extractedText, material };
  const chunks = await ref.collection("textChunks").orderBy("index", "asc").get(); let text = "";
  for (const item of chunks.docs) { text += `${item.data().text || ""}\n\n`; if (text.length > aiLimits.maxInputChars) throw new AIServiceError("This document exceeds the AI processing limit.", "INPUT_TOO_LARGE", 413); }
  if (!text.trim()) throw new AIServiceError("No extracted text is available.", "EMPTY_DOCUMENT", 422);
  return { text: text.trim(), material };
}
async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ ok: false, error: { code: "METHOD_NOT_ALLOWED", message: "Method not allowed." } }); }
  const uid = req.auth.uid; const type = String(req.body?.type || ""); const materialId = String(req.body?.materialId || "");
  const requestId = String(req.body?.requestId || ""); const language = req.body?.language === "ar" ? "ar" : "en";
  const difficulty = ["easy", "medium", "hard"].includes(req.body?.difficulty) ? req.body.difficulty : "medium";
  const count = Math.max(1, Math.min(type === "questions" ? 25 : 30, Number(req.body?.count) || 10));
  const length = ["short", "standard", "detailed"].includes(req.body?.length) ? req.body.length : "standard";
  if (!["summary", "flashcards", "questions"].includes(type)) return res.status(400).json({ ok: false, error: { code: "INVALID_TYPE", message: "Unsupported resource type." } });
  if (!REQUEST_ID.test(requestId)) return res.status(400).json({ ok: false, error: { code: "INVALID_REQUEST_ID", message: "A valid request ID is required. Retry from the page." } });
  const collectionName = type === "summary" ? "summaries" : type;
  const db = getAdminDb(); const idempotencyRef = db.doc(`users/${uid}/aiRequests/${requestId}`);
  try {
    const previous = await idempotencyRef.get();
    if (previous.exists && previous.data().status === "completed") {
      const data = previous.data(); const resourceSnap = await db.doc(`users/${uid}/${data.collectionName}/${data.resourceId}`).get();
      if (resourceSnap.exists) return res.status(200).json({ ok: true, id: data.resourceId, resource: { id: data.resourceId, ...resourceSnap.data() }, reused: true });
    }
    const { text, material } = await getOwnedDocumentText(db, uid, materialId);
    await enforceUsageLimit(db, uid, text.length);
    let generated;
    if (type === "summary") generated = await generateStructuredSummary(text, { language, length });
    else if (type === "flashcards") generated = await generateFlashcards(text, { language, difficulty, count });
    else generated = await generateMultipleChoiceQuestions(text, { language, difficulty, count });
    const titleBase = material.name || material.fileName || "Study material";
    const payload = { title: type === "summary" ? generated.title || `Summary: ${titleBase}` : `${type === "flashcards" ? "Flashcards" : "Practice questions"}: ${titleBase}`, type, resourceType: type, uid, materialId, sourceDocumentId: materialId, materialName: titleBase, language, difficulty, summaryLength: type === "summary" ? length : null, generationMethod: "openrouter", model: process.env.OPENROUTER_MODEL || "openai/gpt-4o-mini", createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() };
    if (type === "summary") { const content = [generated.overview, ...(generated.sections || []).flatMap(s => [s.heading, ...(s.points || [])]), "Key concepts", ...(generated.keyConcepts || []).map(c => `${c.term}: ${c.definition}`), generated.conclusion].filter(Boolean).join("\n\n"); Object.assign(payload, generated, { content: content.slice(0, 30000) }); }
    else if (type === "flashcards") Object.assign(payload, { cards: generated.cards.map((card, i) => ({ ...card, id: `c${i + 1}` })), cardCount: generated.cards.length, knownCardIds: [], needsReviewCardIds: [] });
    else Object.assign(payload, { questions: generated.questions.map((q, i) => ({ ...q, sourceSection: q.sourceSection || q.sourceExcerpt || "", id: `q${i + 1}` })), questionCount: generated.questions.length });
    const resourceRef = db.collection(`users/${uid}/${collectionName}`).doc();
    // Transaction makes retries with the same requestId converge on one saved resource.
    const result = await db.runTransaction(async tx => {
      const existing = await tx.get(idempotencyRef);
      if (existing.exists && existing.data().status === "completed") return { id: existing.data().resourceId, reused: true };
      tx.set(resourceRef, payload);
      tx.set(idempotencyRef, { status: "completed", collectionName, resourceId: resourceRef.id, materialId, type, createdAt: FieldValue.serverTimestamp() });
      return { id: resourceRef.id, reused: false };
    });
    if (!result.reused) await db.collection(`users/${uid}/activities`).add({ type: `${type}_created`, materialId, resourceId: result.id, createdAt: FieldValue.serverTimestamp() });
    const savedSnap = await db.doc(`users/${uid}/${collectionName}/${result.id}`).get();
    return res.status(200).json({ ok: true, id: result.id, resource: { id: result.id, ...savedSnap.data() }, reused: result.reused });
  } catch (error) {
    const status = Number(error?.status) || 500;
    if (status >= 500 && !(error instanceof AIServiceError)) console.error("AI generation failed:", error?.message || "unknown error");
    const safe = status >= 500 && !(error instanceof AIServiceError) ? { status: 502, code: "AI_REQUEST_FAILED", message: "The AI service could not complete this request." } : { status, code: error.code || "AI_REQUEST_FAILED", message: error.message || "Unable to generate this resource." };
    return res.status(safe.status).json({ ok: false, error: { code: safe.code, message: safe.message } });
  }
}
export default withAuth(handler);
