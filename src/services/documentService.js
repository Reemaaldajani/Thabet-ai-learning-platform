import { collection, getDocs } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { getCurrentIdToken } from "@/services/authService";

export const MAX_DOCUMENT_BYTES = 70 * 1024 * 1024;
const ALLOWED_EXTENSIONS = new Set(["pdf", "pptx"]);

export function validateDocumentFile(file) {
  if (!file) throw new Error("Choose a PDF or PPTX file first.");
  const extension = String(file.name || "").split(".").pop()?.toLowerCase();
  if (!ALLOWED_EXTENSIONS.has(extension)) throw new Error("Only PDF and PPTX files are supported.");
  if (!Number.isFinite(file.size) || file.size <= 0) throw new Error("The selected file is empty or invalid.");
  if (file.size > MAX_DOCUMENT_BYTES) throw new Error("File size must be 70 MB or less.");
  return true;
}

async function authorizedFetch(url, options = {}) {
  const token = await getCurrentIdToken();
  if (!token) throw new Error("Your session has expired. Please sign in again.");
  const response = await fetch(url, {
    ...options,
    headers: { ...(options.headers || {}), Authorization: `Bearer ${token}` },
  });
  if (!response.ok) {
    let message = `Request failed (${response.status}).`;
    try { message = (await response.json()).error || message; } catch { /* non-JSON error */ }
    const error = new Error(message);
    error.status = response.status;
    throw error;
  }
  return response;
}

/** Upload file bytes directly to the authenticated Pages API and report real network progress. */
export async function uploadDocument({ file, name, onProgress, uploadId }) {
  validateDocumentFile(file);
  const token = await getCurrentIdToken();
  if (!token) throw new Error("Your session has expired. Please sign in again.");
  const idempotencyKey = uploadId || (typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`);

  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", "/api/documents/upload");
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.setRequestHeader("Content-Type", file.type || "application/octet-stream");
    xhr.setRequestHeader("X-File-Name", encodeURIComponent(file.name));
    xhr.setRequestHeader("X-Material-Name", encodeURIComponent(String(name || file.name).trim().slice(0, 160)));
    xhr.setRequestHeader("X-Upload-Id", idempotencyKey);
    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && typeof onProgress === "function") onProgress(Math.round((event.loaded / event.total) * 100));
    };
    xhr.onerror = () => reject(new Error("Network error while uploading. Retry the upload."));
    xhr.onabort = () => reject(new Error("Upload was interrupted. You can retry safely."));
    xhr.onload = () => {
      let body = {};
      try { body = JSON.parse(xhr.responseText || "{}"); } catch { /* keep default error */ }
      if (xhr.status >= 200 && xhr.status < 300) resolve(body.material);
      else {
        const error = new Error(body.error || `Upload failed (${xhr.status}).`);
        error.status = xhr.status;
        reject(error);
      }
    };
    xhr.send(file);
  });
}

export async function processDocument(materialId, supplementalText = "") {
  const response = await authorizedFetch("/api/documents/process", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ materialId, supplementalText: String(supplementalText || "").trim().slice(0, 100000) }),
  });
  return response.json();
}

/** Fetch the owner's extracted text through a token-protected API, including chunk-backed documents. */
export async function getDocumentText(materialId) {
  const response = await authorizedFetch(`/api/documents/text?materialId=${encodeURIComponent(materialId)}`);
  const result = await response.json();
  return String(result.text || "");
}

export async function openDocument(material) {
  if (!material?.id) throw new Error("Material not found.");
  // Open a blank tab synchronously during the click gesture to avoid popup blockers while the authenticated fetch runs.
  const tab = window.open("about:blank", "_blank");
  try {
    const response = await authorizedFetch(`/api/documents/${encodeURIComponent(material.id)}`);
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    if (tab) {
      tab.opener = null;
      tab.location.href = url;
    } else {
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = material.fileName || "study-material";
      anchor.click();
    }
    window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  } catch (error) {
    if (tab && !tab.closed) tab.close();
    throw error;
  }
}

export async function deleteDocument(materialId) {
  const response = await authorizedFetch(`/api/documents/${encodeURIComponent(materialId)}`, { method: "DELETE" });
  return response.json();
}

/** List metadata using Firestore rules scoped to the authenticated user's own UID. */
export async function listDocuments(uid) {
  if (!uid) throw new Error("Authentication required.");
  const snapshot = await getDocs(collection(db, "users", uid, "materials"));
  return snapshot.docs.map((item) => ({ id: item.id, ...item.data() })).sort((a, b) => {
    const millis = (value) => value?.toDate ? value.toDate().getTime() : new Date(value || 0).getTime();
    return millis(b.uploadedAt || b.createdAt) - millis(a.uploadedAt || a.createdAt);
  });
}
