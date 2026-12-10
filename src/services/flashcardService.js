import { getCurrentIdToken } from "@/services/authService";
export async function generateFlashcards(materialId, options = {}) {
  if (!materialId) throw new Error("Select a processed document first.");
  const token = await getCurrentIdToken(); if (!token) throw new Error("Your session has expired. Please sign in again.");
  const requestId = options.requestId || makeRequestId();
  const response = await fetch("/api/flashcards/generate", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ materialId, requestId, language: options.language === "ar" ? "ar" : "en", difficulty: options.difficulty || "medium", count: options.count || 10 }) });
  const body = await response.json().catch(() => ({})); if (!response.ok || !body.ok) { const error = new Error(body.error?.message || "Flashcard generation failed."); error.status = response.status; error.code = body.error?.code; throw error; } return body.resource || { id: body.id };
}
function makeRequestId() { return globalThis.crypto?.randomUUID?.() || `req_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`; }
