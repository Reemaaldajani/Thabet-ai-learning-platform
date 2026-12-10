# Thabet – Firebase Database

Thabet uses **Google Firebase** as its database and authentication back end:

| Service | Used for |
|---|---|
| **Firebase Authentication** (Email/Password) | Registration, login, logout, password-reset email. Passwords are hashed and stored by Firebase, never in Firestore. |
| **Cloud Firestore** (NoSQL document database) | Student profiles, uploaded-material metadata, extracted text, AI-generated summaries, flashcards and questions, quiz attempts, activity log, AI usage limits. |

Firestore stores data as **collections** of **documents** instead of SQL tables. Every student's data is nested under their own profile document `users/{uid}`, so each student's records are logically scoped to their own authenticated UID.

## Related repository files

| File | Purpose |
|---|---|
| [`../firestore.rules`](../firestore.rules) | Firestore security rules deployed with the application. |
| [`../firebase.json`](../firebase.json) | Firebase CLI configuration pointing to the root Firestore rules file. |
| `DATABASE_SCHEMA.md` | This schema reference. |

The supplied project archive also contained a synthetic `sample-data.json` example. It is not required at runtime and is not included in the public-ready source package.

## Structure

```
users/{uid}                                   ← student profile
 ├── materials/{materialId}                   ← uploaded PDF/PPTX metadata
 │     └── textChunks/{00000, 00001, ...}     ← extracted text, split into chunks
 ├── summaries/{summaryId}                    ← AI summaries
 ├── flashcards/{deckId}                      ← AI flashcard decks
 ├── questions/{questionSetId}                ← AI multiple-choice question sets
 ├── quizAttempts/{attemptId}                 ← quiz results
 ├── activities/{activityId}                  ← activity log (dashboard, notifications)
 ├── aiUsage/{YYYY-MM-DD}                     ← daily AI usage counter (server only)
 └── aiRequests/{requestId}                   ← prevents duplicate AI generations (server only)
```

## Collections and fields

### `users/{uid}`
Created at registration (`src/services/authService.js`). The document ID is the Firebase Auth UID.

| Field | Type | Description |
|---|---|---|
| uid | string | Firebase Auth UID |
| name | string | Full name |
| email | string | Email address (lower case) |
| preferredLanguage | string | `en` or `ar` |
| role | string | Always `student` (rules stop users changing it) |
| settings | map | `{ notifications: boolean, theme: "system" \| "light" \| "dark" }` |
| createdAt, updatedAt | timestamp | |

### `users/{uid}/materials/{materialId}`
Created by `POST /api/documents/upload`, updated by `POST /api/documents/process`.

| Field | Type | Description |
|---|---|---|
| uid | string | Owner |
| name, fileName | string | Display name and original file name |
| fileType | string | `PDF` or `PPTX` |
| mimeType | string | |
| sizeBytes | number | Max 70 MiB |
| storagePath | string | Private path of the file on the server (`{uid}/{materialId}.pdf`) |
| processingStatus | string | `uploaded` → `processing` → `completed` / `failed` |
| extractedText | string | Full text when short; otherwise stored in `textChunks` |
| extractedTextRef | string | Path of the `textChunks` sub-collection |
| extractedCharacterCount, textChunkCount | number | |
| extractionMethod | string | `pdf-parse` or `officeparser` |
| uploadedAt, processedAt, updatedAt | timestamp | |

**Sub-collection `textChunks/{index}`:** `index` (number), `text` (string), `characterCount` (number), `createdAt`.

### `users/{uid}/summaries/{summaryId}`
| Field | Type | Description |
|---|---|---|
| materialId, materialName | string | Source material |
| title, overview, conclusion | string | |
| sections | array | `[{ heading, points[] }]` |
| keyConcepts | array | `[{ term, definition }]` |
| content | string | Plain-text version of the summary |
| language | string | `en` / `ar` |
| summaryLength | string | `short` · `standard` · `detailed` |
| generationMethod, model | string | `openrouter`, `openai/gpt-4o-mini` |
| createdAt, updatedAt | timestamp | |

### `users/{uid}/flashcards/{deckId}`
| Field | Type | Description |
|---|---|---|
| materialId, materialName, title | string | |
| cards | array | `[{ id, front, back, sourceExcerpt, bookmarked }]` — `bookmarked: true` puts the card on the Bookmarks page |
| cardCount | number | |
| knownCardIds, needsReviewCardIds | array | Study progress |
| difficulty, language | string | |
| createdAt, updatedAt | timestamp | |

### `users/{uid}/questions/{questionSetId}`
| Field | Type | Description |
|---|---|---|
| materialId, materialName, title | string | |
| questions | array | `[{ id, question, options[], correctAnswer, explanation, difficulty, sourceExcerpt }]` |
| questionCount | number | |
| difficulty, language | string | |
| createdAt, updatedAt | timestamp | |

### `users/{uid}/quizAttempts/{attemptId}`
| Field | Type | Description |
|---|---|---|
| title | string | Quiz name |
| correct, total | number | |
| scorePercent | number | 0–100 |
| status | string | `completed` |
| completedAt, createdAt | timestamp | |

### `users/{uid}/activities/{activityId}`
`type` (e.g. `material_uploaded`, `material_processed`, `summary_created`, `flashcards_created`, `questions_created`), `materialId`, `resourceId`, `createdAt`. Used by the dashboard's weekly activity and the Notifications page.

### `users/{uid}/aiUsage/{YYYY-MM-DD}` (server only)
`requests`, `inputCharacters`, `updatedAt`. Enforces the daily AI limit (default 20 requests / 500,000 characters per student per day).

### `users/{uid}/aiRequests/{requestId}` (server only)
`status`, `collectionName`, `resourceId`, `materialId`, `type`, `createdAt`. If the same request is retried, the saved result is returned instead of calling the AI again.

## Relationships (ERD)

```
User (1) ──< Material (1) ──< TextChunk
                     (1) ──< Summary
                     (1) ──< FlashcardDeck
                     (1) ──< QuestionSet
User (1) ──< QuizAttempt
User (1) ──< Activity
```
In Firestore the "foreign key" is the `materialId` field stored on each summary, deck and question set.

## Security
- **Client side** (`firestore.rules`): a signed-in student can read and write only `users/{their uid}` and its `materials`, `summaries`, `flashcards`, `questions`, `quizAttempts` and `activities`. They cannot change their `role`. Everything else is denied.
- **Server side** (Next.js API routes): use the Firebase Admin SDK, verify the student's Firebase ID token on every request and only touch `users/{verified uid}/...`. `textChunks`, `aiUsage` and `aiRequests` are reachable only by the server.

## Deploying the rules
```bash
npm install -g firebase-tools
firebase login
firebase use <your-project-id>
firebase deploy --only firestore:rules
```
Run this from the repository root, where `firebase.json` and `firestore.rules` are located.
