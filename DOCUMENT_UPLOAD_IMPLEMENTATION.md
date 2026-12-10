# Thabet document upload and processing

## Supported formats and limits

- PDF (`.pdf`) and PowerPoint (`.pptx`) files are supported.
- The application upload limit is 70 MiB (70 × 1024 × 1024 bytes).
- File names, MIME types, extensions, file signatures, and upload IDs are validated.
- Uploaded file bytes are stored on the Next.js server in a private directory outside `public/`, by default `storage/uploads/`. Set `THABET_LOCAL_STORAGE_DIR` to use another private, writable path.

## Processing workflow

1. `POST /api/documents/upload` receives the file stream, verifies the Firebase ID token, and stores the file beneath the authenticated user's storage path.
2. A Firestore material record is created under `users/{uid}/materials/{materialId}`.
3. `POST /api/documents/process` reads the private file after checking ownership and stored metadata.
4. `pdf-parse` extracts text from PDFs and `officeparser` extracts text from PPTX slides.
5. Extracted text is normalized, capped at 1,800,000 characters, split into chunks, and stored under the material's `textChunks` subcollection. The parent record is marked `completed` only after the chunks are written.
6. Protected document APIs allow the authenticated owner to retrieve extracted text, open/download the file, or delete the material and its related derived records.

The implementation does not provide OCR. A scanned PDF without an embedded text layer may return a `no_extractable_text` error. Password-protected, corrupt, empty, unsupported, or oversized files are rejected with safe error messages.

## Security controls

- The UID is derived from the verified Firebase ID token, not from request-body input.
- Storage paths are generated from the verified UID and validated material ID; user-supplied paths are not trusted.
- Files are written with restrictive permissions and stored outside the public web directory.
- Download and delete operations verify ownership.
- The `storage/uploads/` directory is excluded from Git.

## Deployment considerations

This workflow uses local filesystem storage rather than Firebase Cloud Storage. The host must provide persistent writable disk mounted at `THABET_LOCAL_STORAGE_DIR`. Ephemeral serverless filesystems are not suitable for durable uploads unless a persistent volume is configured. The application limit does not override reverse-proxy or hosting request limits. The processing route is synchronous; production systems handling large uploads may need a background worker/job queue.
