export const MAX_EXTRACTED_CHARACTERS = 1_800_000;
export const TEXT_CHUNK_CHARACTERS = 8_000;
export const MAX_TEXT_CHUNKS = 450;

export function normalizeExtractedText(raw) {
  let text = String(raw || "")
    .replace(/\u0000/g, "")
    .replace(/\r\n?/g, "\n")
    .replace(/[\t\f\v ]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n");
  const lines = text.split("\n").map((line) => line.trim());
  const frequency = new Map();
  for (const line of lines) {
    const key = line.toLocaleLowerCase();
    if (line && line.length <= 120) frequency.set(key, (frequency.get(key) || 0) + 1);
  }
  const seenAdjacent = new Set();
  const cleaned = [];
  for (const line of lines) {
    const key = line.toLocaleLowerCase();
    if (line && line.length <= 120 && frequency.get(key) >= 4) continue;
    if (line && seenAdjacent.has(key)) continue;
    if (line) seenAdjacent.add(key); else seenAdjacent.clear();
    cleaned.push(line);
  }
  text = cleaned.join("\n").replace(/\n{3,}/g, "\n\n").trim();
  return text;
}

export function chunkExtractedText(text, chunkSize = TEXT_CHUNK_CHARACTERS) {
  const normalized = String(text || "").trim();
  if (!normalized) return [];
  const chunks = [];
  let remaining = normalized;
  while (remaining.length) {
    if (remaining.length <= chunkSize) {
      chunks.push(remaining);
      break;
    }
    let splitAt = remaining.lastIndexOf("\n\n", chunkSize);
    let separatorLength = 2;
    if (splitAt < Math.floor(chunkSize * 0.75)) {
      splitAt = remaining.lastIndexOf("\n", chunkSize);
      separatorLength = 1;
    }
    if (splitAt < Math.floor(chunkSize * 0.75)) {
      splitAt = remaining.lastIndexOf(" ", chunkSize);
      separatorLength = 1;
    }
    if (splitAt < Math.floor(chunkSize * 0.75)) {
      splitAt = chunkSize;
      separatorLength = 0;
    }
    else splitAt += separatorLength;
    chunks.push(remaining.slice(0, splitAt));
    remaining = remaining.slice(splitAt);
  }
  return chunks.filter(Boolean);
}
