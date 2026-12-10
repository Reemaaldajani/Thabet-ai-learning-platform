import { FieldValue } from "firebase-admin/firestore";
import { getAdminDb } from "@/lib/firebaseAdmin";
import { withAuth } from "@/lib/apiAuth";
import { persistRequestBody, safeStoragePath, validateDocumentMetadata, MAX_DOCUMENT_BYTES } from "@/lib/documentStorage";
import fs from "node:fs/promises";

export const config = { api: { bodyParser: false, responseLimit: false } };

async function handler(req, res) {
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ error: "Method not allowed." }); }
  const uid = req.auth.uid;
  let metadata;
  try {
    const rawName = decodeURIComponent(String(req.headers["x-file-name"] || ""));
    const uploadId = String(req.headers["x-upload-id"] || "");
    metadata = validateDocumentMetadata({ fileName: rawName, uploadId, contentLength: req.headers["content-length"] });
    const requestType = String(req.headers["content-type"] || "").split(";")[0].trim().toLowerCase();
    const allowedTypes = metadata.extension === "pdf" ? ["application/pdf", "application/octet-stream"] : ["application/vnd.openxmlformats-officedocument.presentationml.presentation", "application/octet-stream"];
    if (requestType && !allowedTypes.includes(requestType)) return res.status(415).json({ error: "Content type does not match the supported file format." });
    const db = getAdminDb();
    const recordRef = db.doc(`users/${uid}/materials/${uploadId}`);
    const existing = await recordRef.get();
    if (existing.exists) return res.status(200).json({ material: { id: existing.id, ...existing.data() }, duplicate: true });
    const { absolute, relative } = safeStoragePath(uid, uploadId, metadata.extension);
    const sizeBytes = await persistRequestBody(req, absolute, metadata.extension);
    const contentType = metadata.extension === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.presentationml.presentation";
    const material = {
      id: uploadId,
      uid,
      name: decodeURIComponent(String(req.headers["x-material-name"] || "")).trim().slice(0, 160) || metadata.originalName,
      fileName: metadata.originalName,
      fileType: metadata.extension.toUpperCase(),
      mimeType: contentType,
      sizeBytes,
      storagePath: relative,
      processingStatus: "uploaded",
      uploadedAt: FieldValue.serverTimestamp(),
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
      canDelete: true,
    };
    try {
      await recordRef.create(material);
    } catch (error) {
      // If a retry races another request, retain the already-created record and remove only our file if it is not the same idempotent upload.
      const current = await recordRef.get();
      if (current.exists) return res.status(200).json({ material: { id: current.id, ...current.data() }, duplicate: true });
      await fs.rm(absolute, { force: true }).catch(() => {});
      throw error;
    }
    try {
      await db.doc(`users/${uid}/activities/material-upload-${uploadId}`).create({ type: "material_uploaded", materialId: uploadId, materialName: material.name, createdAt: FieldValue.serverTimestamp() });
    } catch (error) { console.warn("Material saved; activity log skipped.", error?.message); }
    return res.status(201).json({ material: { ...material, uploadedAt: new Date().toISOString(), createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() } });
  } catch (error) {
    console.error("Document upload failed:", error?.message);
    return res.status(error.status || 500).json({ error: error.status ? error.message : "Upload failed. Please retry." });
  }
}

export default withAuth(handler);
