const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs/promises');
const path = require('node:path');
const fixtures = path.join(__dirname, 'fixtures');

async function parserModules(t) {
  try {
    return {
      pdf: await import('pdf-parse'),
      office: await import('officeparser'),
    };
  } catch (error) {
    t.skip(`Install project dependencies to run parser integration tests (${error.code || 'module unavailable'}).`);
    return null;
  }
}

test('PDF parser extracts actual text from a PDF fixture', async (t) => {
  const modules = await parserModules(t);
  if (!modules) return;
  const buffer = await fs.readFile(path.join(fixtures, 'sample.pdf'));
  const parser = new modules.pdf.PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    assert.match(result.text, /Thabet PDF extraction test/);
    assert.match(result.text, /real sample text/);
  } finally {
    await parser.destroy();
  }
});

test('PPTX parser extracts actual slide text from a PPTX fixture', async (t) => {
  const modules = await parserModules(t);
  if (!modules) return;
  const buffer = await fs.readFile(path.join(fixtures, 'sample.pptx'));
  const ast = await modules.office.OfficeParser.parseOffice(new Uint8Array(buffer));
  const result = await ast.to('text');
  assert.match(String(result.value || ''), /Thabet PPTX extraction test/);
  assert.match(String(result.value || ''), /Slide text should be extracted/);
});

test('malformed PDF is rejected by the parser', async (t) => {
  const modules = await parserModules(t);
  if (!modules) return;
  const parser = new modules.pdf.PDFParse({ data: new Uint8Array(Buffer.from('not a real PDF')) });
  try {
    await assert.rejects(() => parser.getText());
  } finally {
    await parser.destroy().catch(() => {});
  }
});

test('valid PDF with no text layer yields no extracted text', async (t) => {
  const modules = await parserModules(t);
  if (!modules) return;
  const buffer = await fs.readFile(path.join(fixtures, 'empty.pdf'));
  const parser = new modules.pdf.PDFParse({ data: new Uint8Array(buffer) });
  try {
    const result = await parser.getText();
    assert.equal(String(result.text || '').trim(), '');
  } finally {
    await parser.destroy();
  }
});
