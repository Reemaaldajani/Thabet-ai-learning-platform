const test = require('node:test');
const assert = require('node:assert/strict');

async function loadUtils() {
  return import('../src/lib/documentTextUtils.js');
}

test('normalizes whitespace while preserving paragraph boundaries and headings', async () => {
  const { normalizeExtractedText } = await loadUtils();
  const result = normalizeExtractedText('  CHAPTER 1  \r\n\r\n  First   paragraph.  \n\nSecond paragraph.\n');
  assert.equal(result, 'CHAPTER 1\n\nFirst paragraph.\n\nSecond paragraph.');
});

test('removes repeating headers and adjacent duplicated extraction lines', async () => {
  const { normalizeExtractedText } = await loadUtils();
  const result = normalizeExtractedText('THABET UNIVERSITY\nPage content one\nTHABET UNIVERSITY\nPage content two\nTHABET UNIVERSITY\nPage content three\nTHABET UNIVERSITY');
  assert.equal(result.includes('THABET UNIVERSITY'), false);
  assert.match(result, /Page content one/);
  assert.match(result, /Page content three/);
});

test('chunks long text without losing content and prefers paragraph boundaries', async () => {
  const { chunkExtractedText, TEXT_CHUNK_CHARACTERS } = await loadUtils();
  const text = Array.from({ length: 1800 }, (_, i) => `Paragraph ${i + 1}: ${'learning content '.repeat(4)}`).join('\n\n');
  const chunks = chunkExtractedText(text);
  assert.ok(chunks.length > 1);
  assert.ok(chunks.every((chunk) => chunk.length <= TEXT_CHUNK_CHARACTERS));
  assert.equal(chunks.join(''), text.trim());
});

test('empty extracted content yields no chunks', async () => {
  const { chunkExtractedText, normalizeExtractedText } = await loadUtils();
  assert.deepEqual(chunkExtractedText(normalizeExtractedText(' \n\t ')), []);
});
