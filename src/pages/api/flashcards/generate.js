import handler from "@/pages/api/ai/generate";
export default function generate(req, res) { req.body = { ...(req.body || {}), type: "flashcards" }; return handler(req, res); }
