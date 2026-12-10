import fs from "node:fs";
import path from "node:path";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";

export const MAX_DOCUMENT_BYTES = 70 * 1024 * 1024;
const EXTENSIONS = new Set(["pdf", "pptx"]);
const STORAGE_ROOT = path.resolve(process.env.THABET_LOCAL_STORAGE_DIR || path.join(process.cwd(), "storage", "uploads"));

export function validateDocumentMetadata({ fileName, uploadId, contentLength }) {
  const decodedName = String(fileName || "").trim();
  if (!decodedName || decodedName.length > 255 || /[\\/\0]/.test(decodedName) || decodedName === "." || decodedName === "..") {
    const error = new Error("Invalid filename."); error.status = 400; throw error;
  }
  const ext = path.extname(decodedName).slice(1).toLowerCase();
  if (!EXTENSIONS.has(ext)) { const error = new Error("Only PDF and PPTX files are supported."); error.status = 415; throw error; }
  if (!/^[a-zA-Z0-9_-]{16,80}$/.test(String(uploadId || ""))) { const error = new Error("A valid upload ID is required."); error.status = 400; throw error; }
  if (contentLength !== undefined && Number(contentLength) > MAX_DOCUMENT_BYTES) { const error = new Error("File size must be 70 MB or less."); error.status = 413; throw error; }
  return { originalName: decodedName, extension: ext };
}

export function safeStoragePath(uid, materialId, extension) {
  if (!/^[a-zA-Z0-9_-]{1,128}$/.test(String(uid)) || !/^[a-zA-Z0-9_-]{16,80}$/.test(String(materialId)) || !EXTENSIONS.has(extension)) {
    const error = new Error("Invalid storage reference."); error.status = 400; throw error;
  }
  const absolute = path.resolve(STORAGE_ROOT, uid, `${materialId}.${extension}`);
  if (!absolute.startsWith(`${STORAGE_ROOT}${path.sep}`)) { const error = new Error("Invalid storage path."); error.status = 400; throw error; }
  return { absolute, relative: `${uid}/${materialId}.${extension}` };
}

export async function persistRequestBody(req, destination, extension) {
  await fs.promises.mkdir(path.dirname(destination), { recursive: true, mode: 0o700 });
  const temporary = `${destination}.part`;
  await fs.promises.rm(temporary, { force: true });
  let size = 0;
  const prefix = [];
  const limiter = new Transform({
    transform(chunk, encoding, callback) {
      size += chunk.length;
      if (size > MAX_DOCUMENT_BYTES) {
        const error = new Error("File size must be 70 MB or less."); error.status = 413; callback(error); return;
      }
      if (prefix.reduce((total, item) => total + item.length, 0) < 16) prefix.push(Buffer.from(chunk).subarray(0, Math.max(0, 16 - prefix.reduce((total, item) => total + item.length, 0))));
      callback(null, chunk);
    },
  });
  try {
    await pipeline(req, limiter, fs.createWriteStream(temporary, { flags: "wx", mode: 0o600 }));
    if (size === 0) { const error = new Error("The uploaded file is empty."); error.status = 400; throw error; }
    const head = Buffer.concat(prefix);
    const valid = extension === "pdf" ? head.subarray(0, 5).toString() === "%PDF-" : head[0] === 0x50 && head[1] === 0x4b && head[2] === 0x03 && head[3] === 0x04;
    if (!valid) { const error = new Error("The file contents do not match the selected file type."); error.status = 415; throw error; }
    await fs.promises.rename(temporary, destination);
    return size;
  } catch (error) {
    await fs.promises.rm(temporary, { force: true }).catch(() => {});
    throw error;
  }
}

export async function removeStoredFile(uid, materialId, extension) {
  const { absolute } = safeStoragePath(uid, materialId, extension);
  await fs.promises.rm(absolute, { force: true });
}

export async function openStoredFile(uid, materialId, extension) {
  const { absolute } = safeStoragePath(uid, materialId, extension);
  return { absolute, stream: fs.createReadStream(absolute) };
}
