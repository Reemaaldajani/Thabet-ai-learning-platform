# Security Notes

- Do not commit `.env.local`, OpenRouter keys, Firebase Admin service-account JSON, or private keys.
- `.env.example` contains placeholders and blank server-secret values only.
- The Firebase Web App configuration (`NEXT_PUBLIC_FIREBASE_*`) is client configuration; access control must be enforced by Firebase Authentication and Firestore rules.
- Uploaded PDFs/PPTX files are stored outside `public/` and the local upload directory is ignored by Git.
- Scanned PDFs without a text layer are not OCR-processed.
- If any real credential was previously exposed, revoke/rotate it before deployment.

For a vulnerability report, contact the project maintainers privately rather than publishing exploit details in an issue.
