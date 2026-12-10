import fs from "node:fs/promises";
import { PDFParse } from "pdf-parse";
import { OfficeParser } from "officeparser";
import { safeStoragePath, MAX_DOCUMENT_BYTES } from "@/lib/documentStorage";

import { MAX_EXTRACTED_CHARACTERS, MAX_TEXT_CHUNKS, chunkExtractedText, normalizeExtractedText } from "@/lib/documentTextUtils";

export { MAX_EXTRACTED_CHARACTERS, MAX_TEXT_CHUNKS, chunkExtractedText, normalizeExtractedText };

function httpError(status, code, message) {
  const error = new Error(message);
  error.status = status;
  error.code = code;
  return error;
}

function validatePdfHeader(buffer) {
  if (buffer.length < 8 || buffer.subarray(0, 5).toString("ascii") !== "%PDF-") {
    throw httpError(415, "invalid_file_signature", "The stored file is not a valid PDF.");
  }
}

function validateZipHeader(buffer) {
  const valid = buffer.length >= 4 && buffer[0] === 0x50 && buffer[1] === 0x4b &&
    [[0x03, 0x04], [0x05, 0x06], [0x07, 0x08]].some(([a, b]) => buffer[2] === a && buffer[3] === b);
  if (!valid) throw httpError(415, "invalid_file_signature", "The stored file is not a valid PPTX package.");
}

async function readPrivateDocument(uid, materialId, record) {
  const extension = String(record.fileType || "").toLowerCase().replace(/^\./, "");
  if (!new Set(["pdf", "pptx"]).has(extension)) {
    throw httpError(415, "unsupported_format", "Only PDF and PPTX documents can be processed.");
  }
  const expected = safeStoragePath(uid, materialId, extension);
  if (record.storagePath !== expected.relative) {
    throw httpError(400, "invalid_storage_reference", "The stored document reference is invalid.");
  }
  const { absolute } = safeStoragePath(uid, materialId, extension);
  const stat = await fs.stat(absolute).catch((error) => {
    if (error.code === "ENOENT") throw httpError(404, "file_missing", "The stored file is unavailable. Upload it again.");
    throw error;
  });
  if (!stat.isFile() || stat.size <= 0) throw httpError(422, "empty_file", "The uploaded document is empty.");
  if (stat.size > MAX_DOCUMENT_BYTES) throw httpError(413, "file_too_large", "The stored document exceeds the 70 MB processing limit.");
  if (Number(record.sizeBytes) && stat.size !== Number(record.sizeBytes)) {
    throw httpError(422, "file_metadata_mismatch", "The stored file does not match its recorded size.");
  }
  // The source is capped at 70 MiB. Read only after validating the filesystem metadata.
  const buffer = await fs.readFile(absolute);
  if (extension === "pdf") validatePdfHeader(buffer); else validateZipHeader(buffer);
  return { buffer, extension, sizeBytes: stat.size };
}

async function extractPdf(buffer) {
  const parser = new PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    return String(result?.text || "");
  } catch (error) {
    const message = String(error?.message || "").toLowerCase();
    if (/password|encrypt|encrypted|credential/.test(message)) {
      throw httpError(422, "encrypted_pdf", "This PDF is password-protected. Remove its password and upload it again.");
    }
    if (/invalid pdf|missing.*pdf|format error|invalid header|unexpected eof/.test(message)) {
      throw httpError(422, "corrupt_pdf", "This PDF is damaged or unreadable.");
    }
    throw httpError(422, "pdf_extraction_failed", "Text could not be extracted from this PDF.");
  } finally {
    await parser.destroy().catch(() => {});
  }
}

async function extractPptx(buffer) {
  try {
    const ast = await OfficeParser.parseOffice(new Uint8Array(buffer), { ignoreNotes: false });
    const result = await ast.to("text");
    return String(result?.value || "");
  } catch (error) {
    const message = String(error?.message || "").toLowerCase();
    if (/password|encrypt|encrypted/.test(message)) {
      throw httpError(422, "encrypted_pptx", "This PowerPoint file is password-protected and cannot be processed.");
    }
    throw httpError(422, "corrupt_pptx", "This PPTX file is damaged or unreadable.");
  }
}

export async function extractDocumentText(uid, materialId, record) {
  const { buffer, extension, sizeBytes } = await readPrivateDocument(uid, materialId, record);
  let rawText = extension === "pdf" ? await extractPdf(buffer) : await extractPptx(buffer);
  let text = normalizeExtractedText(rawText);
  const wasCapped = text.length > MAX_EXTRACTED_CHARACTERS;
  // A scanned PDF without a text layer normally produces no useful text. OCR is deliberately not claimed here.
  if (!text || text.replace(/[^\p{L}\p{N}]/gu, "").length < 20) {
    throw httpError(422, "no_extractable_text", extension === "pdf"
      ? "No readable text was found. This may be a scanned PDF; OCR is not enabled."
      : "No readable slide text was found in this PPTX file.");
  }
  if (text.length > MAX_EXTRACTED_CHARACTERS) {
    text = text.slice(0, MAX_EXTRACTED_CHARACTERS).trim();
  }
  const chunks = chunkExtractedText(text);
  if (!chunks.length || chunks.length > MAX_TEXT_CHUNKS) throw httpError(422, "text_too_large", "The extracted text is too large to store safely.");
  return { text, chunks, extension, sizeBytes, truncated: wasCapped };
}

export function safeProcessingError(error) {
  const allowed = new Set([
    "file_missing", "empty_file", "file_too_large", "file_metadata_mismatch", "unsupported_format",
    "invalid_storage_reference", "invalid_file_signature", "encrypted_pdf", "encrypted_pptx", "corrupt_pdf",
    "pdf_extraction_failed", "corrupt_pptx", "no_extractable_text", "text_too_large",
  ]);
  if (allowed.has(error?.code)) return { code: error.code, message: error.message, status: error.status || 422 };
  return { code: "processing_failed", message: "The document could not be processed. Please retry or upload a readable copy.", status: 500 };
}
