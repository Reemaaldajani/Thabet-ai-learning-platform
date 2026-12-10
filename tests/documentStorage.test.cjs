const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const os = require('node:os');
const path = require('node:path');
const { pathToFileURL } = require('node:url');

let storage;
let tempRoot;
test.before(async () => {
  tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), 'thabet-document-test-'));
  process.env.THABET_LOCAL_STORAGE_DIR = tempRoot;
  storage = await import(pathToFileURL(path.resolve(__dirname, '../src/lib/documentStorage.js')).href);
});
test.after(async () => {
  await fs.rm(tempRoot, { recursive: true, force: true });
});

test('accepts valid PDF/PPTX names and a valid idempotency key', () => {
  assert.equal(storage.validateDocumentMetadata({ fileName: 'lecture.pdf', uploadId: '1234567890abcdef-1234', contentLength: 1024 }).extension, 'pdf');
  assert.equal(storage.validateDocumentMetadata({ fileName: 'lecture.pptx', uploadId: '1234567890abcdef-1234' }).extension, 'pptx');
});
test('rejects unsupported extensions, unsafe names, invalid IDs and oversized requests', () => {
  assert.throws(() => storage.validateDocumentMetadata({ fileName: 'lecture.ppt', uploadId: '1234567890abcdef-1234' }), { status: 415 });
  assert.throws(() => storage.validateDocumentMetadata({ fileName: '../lecture.pdf', uploadId: '1234567890abcdef-1234' }), { status: 400 });
  assert.throws(() => storage.validateDocumentMetadata({ fileName: 'lecture.pdf', uploadId: 'short' }), { status: 400 });
  assert.throws(() => storage.validateDocumentMetadata({ fileName: 'lecture.pdf', uploadId: '1234567890abcdef-1234', contentLength: storage.MAX_DOCUMENT_BYTES + 1 }), { status: 413 });
});
test('prevents path traversal and keeps storage scoped to uid/material id', () => {
  const pathInfo = storage.safeStoragePath('student_123', '1234567890abcdef-1234', 'pdf');
  assert.ok(pathInfo.absolute.startsWith(path.join(tempRoot, 'student_123') + path.sep));
  assert.equal(pathInfo.relative, 'student_123/1234567890abcdef-1234.pdf');
  assert.throws(() => storage.safeStoragePath('../other', '1234567890abcdef-1234', 'pdf'), { status: 400 });
  assert.throws(() => storage.safeStoragePath('student_123', '../../other', 'pdf'), { status: 400 });
});

test('streams a valid PDF to private disk and rejects a file with a mismatched signature', async () => {
  const { Readable } = require('node:stream');
  const validId = 'upload-valid-pdf-123456';
  const valid = storage.safeStoragePath('student_123', validId, 'pdf');
  const size = await storage.persistRequestBody(Readable.from([Buffer.from('%PDF-1.7\nexample pdf bytes')]), valid.absolute, 'pdf');
  assert.ok(size > 0);
  assert.equal((await fs.readFile(valid.absolute)).subarray(0, 5).toString(), '%PDF-');

  const invalidId = 'upload-invalid-pdf-1234';
  const invalid = storage.safeStoragePath('student_123', invalidId, 'pdf');
  await assert.rejects(storage.persistRequestBody(Readable.from([Buffer.from('not a pdf')]), invalid.absolute, 'pdf'), { status: 415 });
  await assert.rejects(fs.access(invalid.absolute));
});

test('removes a stored file idempotently for retry-safe deletion', async () => {
  const id = 'upload-delete-pdf-12345';
  const target = storage.safeStoragePath('student_123', id, 'pdf');
  await fs.mkdir(path.dirname(target.absolute), { recursive: true });
  await fs.writeFile(target.absolute, '%PDF-1.7 sample');
  await storage.removeStoredFile('student_123', id, 'pdf');
  await storage.removeStoredFile('student_123', id, 'pdf');
  await assert.rejects(fs.access(target.absolute));
});
