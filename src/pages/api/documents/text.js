import { getAdminDb } from "@/lib/firebaseAdmin";
import { withAuth } from "@/lib/apiAuth";

const MATERIAL_ID = /^[a-zA-Z0-9_-]{16,80}$/;
const MAX_RETURN_CHARACTERS = 1_800_000;

async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ ok: false, error: { code: "method_not_allowed", message: "Method not allowed." } });
  }
  const uid = req.auth.uid;
  const materialId = String(req.query.materialId || "");
  if (!MATERIAL_ID.test(materialId)) return res.status(400).json({ ok: false, error: { code: "invalid_material_id", message: "Invalid material ID." } });
  const db = getAdminDb();
  const ref = db.doc(`users/${uid}/materials/${materialId}`);
  const snapshot = await ref.get();
  if (!snapshot.exists) return res.status(404).json({ ok: false, error: { code: "material_not_found", message: "Material not found." } });
  const material = snapshot.data();
  if (material.uid && material.uid !== uid) return res.status(403).json({ ok: false, error: { code: "forbidden", message: "You do not have permission to access this material." } });
  if (material.processingStatus !== "completed" || !material.extractedTextRef) {
    return res.status(409).json({ ok: false, error: { code: "text_not_ready", message: material.processingMessage || "Document text is not available yet." } });
  }
  res.setHeader("Cache-Control", "private, no-store");
  if (typeof material.extractedText === "string" && material.extractedText.length) {
    return res.status(200).json({ ok: true, id: materialId, text: material.extractedText, characterCount: material.extractedCharacterCount || material.extractedText.length });
  }
  const chunks = await ref.collection("textChunks").orderBy("index", "asc").get();
  let text = "";
  for (const chunk of chunks.docs) {
    const part = String(chunk.data().text || "");
    if (text.length + part.length > MAX_RETURN_CHARACTERS) {
      return res.status(413).json({ ok: false, error: { code: "text_too_large", message: "The extracted text exceeds the supported resource-generation limit." } });
    }
    text += part;
  }
  if (!text.trim()) return res.status(422).json({ ok: false, error: { code: "empty_extracted_text", message: "No extracted text is available for this document." } });
  return res.status(200).json({ ok: true, id: materialId, text, characterCount: material.extractedCharacterCount || text.length });
}

export default withAuth(handler);
