import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebaseAdmin";
import { withAuth } from "@/lib/apiAuth";
import { extractDocumentText, safeProcessingError, normalizeExtractedText, chunkExtractedText, MAX_EXTRACTED_CHARACTERS } from "@/lib/documentText";

export const config = { maxDuration: 60 };

const MATERIAL_ID = /^[a-zA-Z0-9_-]{16,80}$/;
const INLINE_TEXT_LIMIT = 300_000;

async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: { code: "method_not_allowed", message: "Method not allowed." } });
  }

  const uid = req.auth.uid;
  const materialId = String(req.body?.materialId || "");
  if (!MATERIAL_ID.test(materialId)) {
    return res.status(400).json({ ok: false, error: { code: "invalid_material_id", message: "Invalid material ID." } });
  }

  const db = getAdminDb();
  const ref = db.doc(`users/${uid}/materials/${materialId}`);
  let record;
  try {
    const snapshot = await ref.get();
    if (!snapshot.exists) return res.status(404).json({ ok: false, error: { code: "material_not_found", message: "Material not found." } });
    record = snapshot.data();
    if (record.uid && record.uid !== uid) return res.status(403).json({ ok: false, error: { code: "forbidden", message: "You do not have permission to process this material." } });
    if (!record.storagePath || !record.fileName || !record.fileType || !Number.isFinite(Number(record.sizeBytes))) {
      return res.status(422).json({ ok: false, error: { code: "invalid_metadata", message: "The material metadata is incomplete. Upload the file again." } });
    }
    if (record.processingStatus === "completed" && record.extractedTextRef) {
      return res.status(200).json({ ok: true, id: materialId, status: "completed", characterCount: record.extractedCharacterCount || 0, chunkCount: record.textChunkCount || 0, alreadyProcessed: true });
    }
    if (record.processingStatus === "processing" && record.processingStartedAt?.toDate && Date.now() - record.processingStartedAt.toDate().getTime() < 10 * 60 * 1000) {
      return res.status(409).json({ ok: false, error: { code: "already_processing", message: "This document is already being processed. Please wait." } });
    }

    await ref.update({
      processingStatus: "processing",
      processingMessage: null,
      processingError: null,
      processingStartedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });

    const result = await extractDocumentText(uid, materialId, record);
    const supplementalText = normalizeExtractedText(String(req.body?.supplementalText || "").slice(0, 100_000));
    if (supplementalText) {
      const combined = `${result.text}\n\nStudent-provided notes\n${supplementalText}`;
      result.truncated = result.truncated || combined.length > MAX_EXTRACTED_CHARACTERS;
      result.text = combined.slice(0, MAX_EXTRACTED_CHARACTERS).trim();
      result.chunks = chunkExtractedText(result.text);
    }
    const chunksRef = ref.collection("textChunks");
    const previous = await chunksRef.get();
    // Delete old chunks in bounded batches so a retry cannot exceed Firestore's 500-write limit.
    for (let offset = 0; offset < previous.docs.length; offset += 400) {
      const deleteBatch = db.batch();
      previous.docs.slice(offset, offset + 400).forEach((doc) => deleteBatch.delete(doc.ref));
      await deleteBatch.commit();
    }
    // Write chunk records in bounded batches. The parent remains non-completed until all chunks exist.
    for (let offset = 0; offset < result.chunks.length; offset += 400) {
      const chunkBatch = db.batch();
      result.chunks.slice(offset, offset + 400).forEach((chunk, localIndex) => {
        const index = offset + localIndex;
        chunkBatch.set(chunksRef.doc(String(index).padStart(5, "0")), {
          index,
          text: chunk,
          characterCount: chunk.length,
          createdAt: FieldValue.serverTimestamp(),
        });
      });
      await chunkBatch.commit();
    }
    const textRef = `users/${uid}/materials/${materialId}/textChunks`;
    const batch = db.batch();
    batch.update(ref, {
      processingStatus: "completed",
      processingMessage: result.truncated ? "Text extracted; the stored text was capped at the safe processing limit." : null,
      processingError: null,
      extractedText: result.text.length <= INLINE_TEXT_LIMIT ? result.text : FieldValue.delete(),
      extractedTextRef: textRef,
      extractedCharacterCount: result.text.length,
      textChunkCount: result.chunks.length,
      textTruncated: result.truncated,
      extractionMethod: result.extension === "pdf" ? "pdf-parse" : "officeparser",
      supplementalTextIncluded: Boolean(supplementalText),
      extractedAt: FieldValue.serverTimestamp(),
      processedAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    });
    await batch.commit();

    try {
      await db.doc(`users/${uid}/activities/material-processed-${materialId}`).set({
        type: "material_processed", materialId, materialName: record.name || record.fileName || "",
        createdAt: FieldValue.serverTimestamp(),
      }, { merge: true });
    } catch (error) { console.warn("Document processed; activity log skipped.", error?.message); }

    return res.status(200).json({
      ok: true,
      id: materialId,
      status: "completed",
      characterCount: result.text.length,
      chunkCount: result.chunks.length,
      truncated: result.truncated,
      ocrEnabled: false,
    });
  } catch (error) {
    const safe = safeProcessingError(error);
    try {
      await ref.update({
        processingStatus: "failed",
        processingError: { code: safe.code, message: safe.message },
        processingMessage: safe.message,
        processingFailedAt: FieldValue.serverTimestamp(),
        updatedAt: FieldValue.serverTimestamp(),
      });
    } catch (updateError) {
      console.error("Unable to record document processing failure:", updateError?.message);
    }
    if (safe.status >= 500) console.error("Document processing failed:", error?.message);
    return res.status(safe.status).json({ ok: false, id: materialId, status: "failed", error: { code: safe.code, message: safe.message } });
  }
}

export default withAuth(handler);
