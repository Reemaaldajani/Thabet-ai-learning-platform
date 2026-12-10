# Thabet (ثبّت) — AI-Powered Learning Platform

Thabet is an AI-powered learning platform developed as a Computer Science graduation project. It helps students turn lecture materials into structured study resources and monitor their learning progress.

The application accepts PDF and PowerPoint (`.pptx`) materials, extracts readable text, and uses an AI service to generate summaries, flashcards, and multiple-choice practice questions. It supports Arabic and English learning experiences.

## 🎬 Project Demo

Watch the demonstration of **Thabet – AI-Powered Learning Platform** on YouTube:

[![Watch Thabet Demo](https://img.youtube.com/vi/kVTgAiHnoSQ/0.jpg)](https://youtu.be/kVTgAiHnoSQ)

[▶ Watch Full Demo on YouTube](https://youtu.be/kVTgAiHnoSQ)

---

## 🖥️ Project Overview

![Thabet Project Overview](docs/images/01-project-overview.webp)

## ✨ Key Features

![Thabet Features](docs/images/05-features.webp)

## ⚙️ How It Works

![How Thabet Works](docs/images/04-how-it-works.webp)

## 🏗️ System Architecture

![Thabet System Architecture](docs/images/03-system-architecture.webp)

## 🔥 Firebase Database Architecture

![Firebase Database Architecture](docs/images/02-database-architecture.webp)


## Key Features

- **Authentication:** student registration, sign-in, and password reset using Firebase Authentication.
- **Study material management:** upload, process, view, and delete PDF/PPTX materials.
- **Text extraction:** extract text from text-based PDFs and PPTX slides using `pdf-parse` and `officeparser`.
- **AI-generated study resources:** create structured summaries, flashcards, and multiple-choice questions from uploaded material.
- **Source-grounded generation:** prompts instruct the model to use the supplied material as the factual source; generated JSON is parsed and validated.
- **Learning tools:** flashcard study and bookmarking, quiz submission, and progress tracking.
- **Dashboard:** overview of materials, summaries, flashcards, completed quizzes, and available quiz scores.
- **Arabic and English UI:** language switching with right-to-left support for Arabic.

## Technology Stack

| Area | Technologies |
|---|---|
| Frontend | Next.js 16 (Pages Router), React 19, Tailwind CSS 4 |
| Authentication | Firebase Authentication |
| Database | Cloud Firestore, Firebase Admin SDK |
| AI integration | OpenRouter API, OpenAI JavaScript SDK, default model `openai/gpt-4o-mini` |
| Document processing | `pdf-parse` (PDF), `officeparser` (PPTX) |
| API | Next.js API Routes, REST-style endpoints |
| Testing | Node.js built-in test runner |

> **AI provider note:** The application calls OpenRouter through the OpenAI-compatible JavaScript SDK. The server-side credential is an **OpenRouter API key** (`OPENROUTER_API_KEY`), not an OpenAI API key. The default model identifier is `openai/gpt-4o-mini`.

## Architecture Overview

```mermaid
flowchart TD
    A[Student — Web Browser] --> B[Next.js / React UI]
    B --> C[Firebase Authentication]
    B --> D[Cloud Firestore — user-scoped data]
    B --> E[Protected Next.js API Routes]
    E --> F[Firebase Admin SDK — verify ID token]
    E --> G[Private server-side file storage]
    E --> H[PDF / PPTX text extraction]
    H --> D
    E --> I[OpenRouter API — GPT-4o mini]
    I --> E
    E --> D
```

### AI request flow

1. A signed-in student uploads a PDF or PPTX file.
2. The protected API verifies the Firebase ID token and stores the file in a private server-side directory.
3. The processing endpoint extracts text and stores the extracted content in the student's Firestore namespace, using text chunks for longer documents.
4. A generation request loads the processed text for the authenticated student and sends it to OpenRouter from the server.
5. The generated summary, flashcards, or questions are validated and saved under that student's Firestore collections.

## Repository Structure

```text
src/
├── components/       Shared layout and UI components
├── context/          Authentication and language contexts
├── lib/              Firebase, Firebase Admin, API auth, AI, file storage and text extraction
├── pages/            Application pages and Next.js API routes
├── services/         Client-side data and feature services
└── styles/           Global styles

tests/                Unit, contract and integration tests
storage/uploads/      Private local upload directory (contents are ignored by Git)
docs/                 Database schema and project documentation
```

Additional technical notes:

- [AI integration](AI_INTEGRATION.md)
- [Firebase setup and security](SECURE_FIREBASE_SETUP.md)
- [Document upload and processing](DOCUMENT_UPLOAD_IMPLEMENTATION.md)
- [Dashboard data model](DASHBOARD_DATA_MODEL.md)
- [Database schema](docs/DATABASE_SCHEMA.md)

## Getting Started

### Prerequisites

- Node.js **22.13.0 or later** (required by the project dependencies)
- npm
- A Firebase project with **Email/Password** authentication enabled and Cloud Firestore configured
- An OpenRouter API key for AI generation

### 1. Install dependencies

```bash
npm ci
```

### 2. Configure environment variables

Copy `.env.example` to `.env.local` and fill in the values for your own Firebase and OpenRouter projects.

```bash
cp .env.example .env.local
```

On Windows PowerShell:

```powershell
Copy-Item .env.example .env.local
```

The environment variables are grouped as follows:

| Variables | Purpose |
|---|---|
| `NEXT_PUBLIC_FIREBASE_*` | Firebase Web App configuration used by the browser SDK |
| `FIREBASE_SERVICE_ACCOUNT_JSON` **or** `FIREBASE_ADMIN_*` | Server-only Firebase Admin credentials; configure one approach only |
| `OPENROUTER_API_KEY` | Server-only OpenRouter credential |
| `OPENROUTER_MODEL` | Optional model override; defaults to `openai/gpt-4o-mini` |
| `AI_*` | AI timeout, input/output limits, and daily usage limits |
| `THABET_LOCAL_STORAGE_DIR` | Optional private, writable directory for uploaded files |

**Never commit `.env.local`, service-account JSON, private keys, or API credentials.** Do not prefix server secrets with `NEXT_PUBLIC_`. The Firebase Web API key is client configuration, not a service-account private key; protect the project with correct Firebase Authentication and Firestore rules.

### 3. Deploy Firestore security rules

The repository includes `firestore.rules` and a root `firebase.json` configuration. After installing the Firebase CLI and selecting your Firebase project, deploy the rules from the repository root:

```bash
firebase login
firebase use YOUR_FIREBASE_PROJECT_ID
firebase deploy --only firestore:rules
```

Review the rules and Firebase project configuration before deploying to a shared or production project.

### 4. Run the application

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## API Routes

All protected routes require a Firebase ID token in the request header:

```http
Authorization: Bearer <Firebase ID token>
```

| Route | Purpose |
|---|---|
| `POST /api/documents/upload` | Upload a PDF or PPTX to private server-side storage |
| `POST /api/documents/process` | Extract text from an uploaded document |
| `GET /api/documents/text?materialId=...` | Retrieve extracted text for the authenticated owner |
| `GET /api/documents/[id]` | Open/download an owned document |
| `DELETE /api/documents/[id]` | Delete an owned document and associated derived records |
| `POST /api/summaries/generate` | Generate a structured summary |
| `POST /api/flashcards/generate` | Generate flashcards |
| `POST /api/questions/generate` | Generate multiple-choice questions |
| `GET /api/me` | Retrieve the authenticated user's profile |

## Security and Data Handling

- OpenRouter credentials and Firebase Admin credentials are read on the server and must never be exposed to browser code.
- Protected API routes verify Firebase ID tokens and derive the user ID from the verified token.
- Student records are organized beneath `users/{uid}`; the included Firestore rules restrict client access to the signed-in user's records.
- AI generation uses per-user daily request and input-character limits. Defaults are 20 generation requests and 500,000 input characters per UTC day.
- AI prompts are instructed to use the supplied document as the factual source. Structured responses are parsed and checked before being saved.
- Uploaded files are stored outside `public/` in a private local directory. The `storage/uploads/` contents are excluded from version control.

## Current Limitations and Deployment Considerations

- **No OCR:** scanned PDFs without a readable text layer cannot be processed by the current text-extraction workflow.
- **Local file storage:** uploaded file bytes are stored on the application server's local disk, not Firebase Storage. A deployment needs a persistent writable volume configured through `THABET_LOCAL_STORAGE_DIR`.
- **Hosting limits:** the application-level upload limit is 70 MiB, but the hosting platform or reverse proxy may impose a lower request-size limit or timeout. The current processing route is synchronous; a production deployment handling large files may need a background worker or job queue.
- **Provider costs:** AI generation makes real OpenRouter API requests and may incur provider charges. Mock tests do not call the live provider.

## Tests

Run the main test suite:

```bash
npm test
```

Run the mocked AI integration tests separately:

```bash
npm run test:ai:mock
```

The mocked AI tests do not require a live OpenRouter key and do not verify provider billing, network availability, or model availability. PDF/PPTX parser integration tests require the project dependencies to be installed.

## Project Status

This repository contains the source code and technical documentation for an academic graduation project. It is provided for portfolio and educational review; deployment, Firebase configuration, API credentials, and hosting infrastructure must be supplied by the person running it.

## License

No license file is included. Unless the project owners add a license, do not assume that public visibility grants permission to reuse or redistribute the code.
