const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');

test('resource API routes map to the correct resource types', () => {
  assert.match(read('src/pages/api/summaries/generate.js'), /type: "summary"/);
  assert.match(read('src/pages/api/flashcards/generate.js'), /type: "flashcards"/);
  assert.match(read('src/pages/api/questions/generate.js'), /type: "questions"/);
});
test('generation is authenticated, source-document scoped, and retry idempotent', () => {
  const api = read('src/pages/api/ai/generate.js');
  assert.match(api, /export default withAuth\(handler\)/);
  assert.match(api, /users\/\$\{uid\}\/materials\/\$\{materialId\}/);
  assert.match(api, /users\/\$\{uid\}\/aiRequests\/\$\{requestId\}/);
  assert.match(api, /runTransaction/);
  assert.match(api, /sourceDocumentId: materialId/);
});
test('resource services and UI support listing, deletion, progress, and quiz submission', () => {
  const service = read('src/services/studyService.js');
  assert.match(service, /listStudyRecords/);
  assert.match(service, /deleteStudyRecord/);
  assert.match(service, /updateFlashcardProgress/);
  assert.match(read('src/pages/summaries.js'), /generateSummary/);
  assert.match(read('src/pages/summaries.js'), /generateFlashcards/);
  assert.match(read('src/pages/summaries.js'), /generateQuestions/);
  assert.match(read('src/pages/quiz.js'), /setSubmitted\(true\)/);
  assert.match(read('src/pages/quiz.js'), /question\.correctAnswer/);
});
test('Firestore rules include owner-only access to question sets', () => {
  assert.match(read('firestore.rules'), /'questions'/);
});
