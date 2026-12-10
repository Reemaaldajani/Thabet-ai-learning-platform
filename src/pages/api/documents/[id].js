import { getAdminDb } from "@/lib/firebaseAdmin";
import { withAuth } from "@/lib/apiAuth";
import { openStoredFile, removeStoredFile } from "@/lib/documentStorage";
import fs from "node:fs/promises";
import path from "node:path";

const extensionFor = (record) => String(record.fileType || path.extname(record.fileName || "").slice(1)).toLowerCase().replace(/^\./, "");

async function handler(req, res) {
  const uid = req.auth.uid;
  const id = String(req.query.id || "");
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(id)) return res.status(400).json({ error: "Invalid material ID." });
  if (!(["GET", "DELETE"].includes(req.method))) { res.setHeader("Allow", "GET, DELETE"); return res.status(405).json({ error: "Method not allowed." }); }
  const db = getAdminDb();
  const ref = db.doc(`users/${uid}/materials/${id}`);
  const snapshot = await ref.get();
  if (!snapshot.exists) return res.status(404).json({ error: "Material not found." });
  const record = snapshot.data();
  if (record.uid && record.uid !== uid) return res.status(403).json({ error: "You do not have permission to access this material." });
  const extension = extensionFor(record);
  if (!["pdf", "pptx"].includes(extension)) return res.status(415).json({ error: "Unsupported stored file type." });

  if (req.method === "GET") {
    try {
      const { absolute, stream } = await openStoredFile(uid, id, extension);
      await fs.promises.access(absolute);
      const filename = String(record.fileName || `material.${extension}`).replace(/[\r\n"\\/]/g, "_");
      res.setHeader("Content-Type", extension === "pdf" ? "application/pdf" : "application/vnd.openxmlformats-officedocument.presentationml.presentation");
      res.setHeader("Content-Disposition", `inline; filename="${filename}"`);
      res.setHeader("X-Content-Type-Options", "nosniff");
      res.setHeader("Cache-Control", "private, no-store");
      stream.on("error", () => { if (!res.headersSent) res.status(404).json({ error: "Stored file is unavailable." }); else res.destroy(); });
      return stream.pipe(res);
    } catch (error) {
      if (error.code === "ENOENT") return res.status(404).json({ error: "Stored file is unavailable on this server." });
      throw error;
    }
  }

  // Cleanup only derived records that explicitly reference this material, under this owner's namespace.
  const [summaries, decks, textChunks] = await Promise.all([
    db.collection(`users/${uid}/summaries`).where("materialId", "==", id).get(),
    db.collection(`users/${uid}/flashcards`).where("materialId", "==", id).get(),
    ref.collection("textChunks").get(),
  ]);
  // Remove the private file first. If Firestore deletion later fails, a retry can safely finish cleanup;
  // rm(force=true) is idempotent and the metadata still identifies the owned record.
  try { await removeStoredFile(uid, id, extension); }
  catch (error) { console.error("Local file cleanup failed:", error?.message); return res.status(500).json({ error: "The local file could not be removed. Check server storage permissions and retry." }); }
  const refsToDelete = [
    ...summaries.docs.map((item) => item.ref),
    ...decks.docs.map((item) => item.ref),
    ...textChunks.docs.map((item) => item.ref),
    ref,
  ];
  for (let offset = 0; offset < refsToDelete.length; offset += 400) {
    const batch = db.batch();
    refsToDelete.slice(offset, offset + 400).forEach((itemRef) => batch.delete(itemRef));
    await batch.commit();
  }
  try { await db.doc(`users/${uid}/activities/material-deleted-${id}`).create({ type: "material_deleted", materialId: id, materialName: record.name || record.fileName || "", createdAt: new Date() }); } catch { /* best-effort */ }
  return res.status(200).json({ deleted: true, removedSummaries: summaries.size, removedFlashcardDecks: decks.size, removedTextChunks: textChunks.size });
}

export default withAuth(handler);
