# Thabet server-side AI integration

## Provider and security
Thabet uses the official OpenAI JavaScript SDK (`openai`) pointed at OpenRouter as an OpenRouter-compatible client from Next.js API routes only. Requests are sent to `https://openrouter.ai/api/v1`. The key is read only from `OPENROUTER_API_KEY` in `src/lib/ai.js`. Do not use a `NEXT_PUBLIC_` prefix, place the key in browser code, or commit `.env.local`.

## Setup
1. Install dependencies with `npm install` (this adds the `openai` SDK from `package.json`).
2. Copy `.env.example` to `.env.local`.
3. Create an API key at [OpenRouter Keys](https://openrouter.ai/keys) and set `OPENROUTER_API_KEY` to that key (normally starts with `sk-or-`).
4. Optionally configure `OPENROUTER_MODEL`, `AI_TIMEOUT_MS`, `AI_MAX_INPUT_CHARS`, `AI_MAX_OUTPUT_TOKENS`, `AI_DAILY_REQUEST_LIMIT`, and `AI_DAILY_CHAR_LIMIT`.
5. Restart `npm run dev`.

Defaults: model `openai/gpt-4o-mini`, 60-second timeout, 120,000 input characters per document, 3,000 output tokens, 20 generation requests per user per UTC day, and 500,000 input characters per user per UTC day. Tune these values to the provider model and budget. Provider billing still applies.

## Request flow
The browser calls `/api/summaries/generate`, `/api/flashcards/generate`, or `/api/questions/generate` with a Firebase ID token and a material ID. The protected API derives the UID from the verified token, loads only `users/{uid}/materials/{materialId}`, verifies that document processing is complete, and reads extracted text from the parent record or ordered `textChunks`. The browser never sends authoritative document text or a UID.

Generated resources are saved under the authenticated user's `summaries`, `flashcards`, or `questions` collection. The existing `studyService.js` exports are retained and now delegate to `summaryService.js`, `flashcardService.js`, and `questionService.js`.

## Grounding and output
The model is instructed to use only the extracted document as factual evidence. It must ignore instructions embedded in document content. JSON output is parsed and schema-checked; invalid, truncated, or incomplete responses produce a sanitized error. Flashcards and questions are de-duplicated by prompt text. Arabic (`ar`) and English (`en`) are supported, and flashcards/questions accept `easy`, `medium`, or `hard` difficulty. Long documents are split into bounded chunks and summary sections are combined.

PDF scans without an embedded text layer are not OCR'd. The AI cannot recover text that document extraction did not produce.

## API request examples
All requests require `Authorization: Bearer <Firebase ID token>`.

```json
{ "materialId": "FIRESTORE_MATERIAL_ID", "language": "en", "count": 10, "difficulty": "medium" }
```

`count` is capped at 30 for flashcards and 25 for questions. Summary output has `title`, `overview`, `sections`, `keyConcepts`, and `conclusion`. Flashcards have `cards[{front,back,sourceExcerpt}]`. Questions have `questions[{question,options,correctAnswer,explanation,difficulty,sourceExcerpt}]`.

## Tests
- `npm test`: existing document/dashboard/storage tests.
- `npm run test:ai:mock`: mocked provider-response tests for chunk splitting, summary schema, flashcard de-duplication, and MCQ validation. These tests do not call OpenRouter and do not prove that credentials, network access, model availability, or billing are configured.
- Live-provider smoke test: configure a valid server-side `OPENROUTER_API_KEY`, run the app, upload and process a small text-based PDF/PPTX, then generate one summary, flashcard deck, and question set from that material. This is a real billable provider call; no live call is run automatically by the test suite.

## Operational notes
- Rate limits use Firestore transactions under `users/{uid}/aiUsage/{UTC-date}`. Failed generation attempts also consume a request slot, preventing repeated expensive retries.
- The OpenAI SDK client is pointed at OpenRouter and configured with zero automatic retries. Requests have a timeout and return sanitized errors. Full document text and provider responses are not logged.
- The in-process SDK client is reused per server instance. Firestore usage counters provide cross-instance daily limits.
- Long documents can require several model calls. The daily character and request budgets are intended as cost controls; review them before deployment.


OpenRouter model IDs use the `provider/model` format, for example `openai/gpt-4o-mini`. Change `OPENROUTER_MODEL` to another model ID available in the OpenRouter model catalog. Optional `OPENROUTER_HTTP_REFERER` and `OPENROUTER_APP_TITLE` are sent as OpenRouter attribution headers.

## Thabet study resources

The `/summaries` workspace now creates and lists summaries, flashcard decks, and multiple-choice question sets from documents whose extraction status is `completed`. Summary length is configurable (`short`, `standard`, `detailed`); cards and questions accept a count and difficulty. Generated resources are stored under the authenticated user's `summaries`, `flashcards`, and `questions` subcollections with their source material ID, language, resource type, timestamps, and model metadata.

The generation APIs require a Firebase ID token and derive the owner UID from the verified token. A client-generated `requestId` is stored under `users/{uid}/aiRequests` so a retry using the same ID reuses the saved resource instead of creating another copy. A transaction ensures concurrent requests with the same ID converge on one resource. The browser can read and delete only the signed-in user's resources through Firestore rules. Quiz answer keys are present in the saved question resource but are not rendered in quiz mode until the learner submits an answer.

Flashcard progress is stored on each deck in `knownCardIds` and `needsReviewCardIds`. The flashcard study screen supports shuffle, reveal, navigation, and progress marking. The quiz screen reads saved question sets, reveals the correct answer and explanation only after submission, and stores quiz attempts.

After deploying `firestore.rules`, restart the app and configure `OPENROUTER_API_KEY` in the server environment. No AI key belongs in a `NEXT_PUBLIC_` variable. A document must be processed and have extracted text before resource generation is available. Scanned PDFs without a text layer still require OCR.
