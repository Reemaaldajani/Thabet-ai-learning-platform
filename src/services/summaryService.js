import { getCurrentIdToken } from "@/services/authService";
export async function generateSummary(materialId, options = {}) {
  if (!materialId) throw new Error("Select a processed document first.");
  const token = await getCurrentIdToken(); if (!token) throw new Error("Your session has expired. Please sign in again.");
  const requestId = options.requestId || makeRequestId();
  const response = await fetch("/api/summaries/generate", { method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ materialId, requestId, language: options.language === "ar" ? "ar" : "en", length: options.length || "standard" }) });
  const body = await response.json().catch(() => ({})); if (!response.ok || !body.ok) { const error = new Error(body.error?.message || "Summary generation failed."); error.status = response.status; error.code = body.error?.code; throw error; } return body.resource || { id: body.id };
}
function makeRequestId() { return globalThis.crypto?.randomUUID?.() || `req_${Date.now()}_${Math.random().toString(36).slice(2, 12)}`; }
