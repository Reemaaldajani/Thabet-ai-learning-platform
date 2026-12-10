# Thabet Firebase setup and security

## 1. Create and configure a Firebase project

1. Create or select a Firebase project.
2. Register a Firebase Web App and copy its configuration values into the `NEXT_PUBLIC_FIREBASE_*` variables in `.env.local`.
3. Enable **Email/Password** under Firebase Authentication sign-in providers.
4. Create a Cloud Firestore database.

## 2. Configure environment variables

Copy `.env.example` to `.env.local` and provide the Firebase Web App configuration values.

For Firebase Admin on the server, configure **one** credential approach:

- `FIREBASE_SERVICE_ACCOUNT_JSON` containing the service-account JSON serialized as one line; or
- `FIREBASE_ADMIN_PROJECT_ID`, `FIREBASE_ADMIN_CLIENT_EMAIL`, and `FIREBASE_ADMIN_PRIVATE_KEY`.

The Firebase Admin values and `OPENROUTER_API_KEY` are server-only secrets. Never use the `NEXT_PUBLIC_` prefix for them, commit `.env.local`, or publish service-account JSON/private keys. Managed Google Cloud environments may use Application Default Credentials where configured.

The `NEXT_PUBLIC_FIREBASE_*` values are Firebase Web App configuration used by the browser SDK. They are not a substitute for security rules; restrict access through Firebase Authentication and Firestore rules.

## 3. Deploy Firestore rules

The repository root contains `firebase.json` and `firestore.rules`. Install and configure the Firebase CLI, select the intended project, review the rules, then run from the repository root:

```bash
firebase login
firebase use YOUR_FIREBASE_PROJECT_ID
firebase deploy --only firestore:rules
```

The rules scope student records to the authenticated user's `users/{uid}` namespace and prevent a user from changing their profile role. Server-side Firebase Admin SDK operations bypass Firestore rules, so protected API routes must continue to verify ID tokens and enforce ownership themselves.

## 4. API authentication

Protected Next.js API routes use `withAuth` from `src/lib/apiAuth.js`. Clients send:

```http
Authorization: Bearer <Firebase ID token>
```

The wrapper verifies the token and attaches the decoded claims to `req.auth`. Server-side handlers use `req.auth.uid` for user-owned reads and writes; they must not trust a UID supplied by the client.

## 5. Credential hygiene

- Keep `.env.local` out of version control. `.gitignore` excludes environment files while allowing the placeholder-only `.env.example`.
- Never commit `FIREBASE_SERVICE_ACCOUNT_JSON`, `FIREBASE_ADMIN_PRIVATE_KEY`, or `OPENROUTER_API_KEY` values.
- Do not put secrets in client-side code or variables prefixed with `NEXT_PUBLIC_`.
- If a credential has ever been committed or shared, revoke/rotate it in the provider console.
- Keep private document uploads outside `public/` and do not commit `storage/uploads/` contents.
