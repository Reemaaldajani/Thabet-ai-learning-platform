import { updateDoc, doc, serverTimestamp, setDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { listDocuments, uploadDocument, processDocument } from "@/services/documentService";

export const listMaterials = listDocuments;

// The uid argument remains for backward compatibility with existing UI calls; ownership is derived server-side from the verified ID token.
export async function uploadMaterial(_uid, file, name, extractedText = "", onProgress, uploadId) {
  const material = await uploadDocument({ file, name, onProgress, uploadId });
  try {
    await processDocument(material.id, extractedText);
  } catch (error) {
    // File upload is already committed. Surface processing errors without pretending the upload was rolled back.
    error.uploadedMaterial = material;
    throw error;
  }
  return material;
}

export async function saveStudentProfile(uid, name, preferredLanguage) {
  if (!uid) throw new Error("Authentication required");
  await updateDoc(doc(db, "users", uid), { name: String(name || "").trim(), preferredLanguage: preferredLanguage === "ar" ? "ar" : "en", updatedAt: serverTimestamp() });
}

export async function saveStudentSettings(uid, settings, preferredLanguage) {
  if (!uid) throw new Error("Authentication required");
  await setDoc(doc(db, "users", uid), { settings, preferredLanguage: preferredLanguage === "ar" ? "ar" : "en", updatedAt: serverTimestamp() }, { merge: true });
}
