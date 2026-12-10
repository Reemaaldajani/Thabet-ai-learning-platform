import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

let cachedAdminApp;

function parseServiceAccount() {
  if (process.env.FIREBASE_SERVICE_ACCOUNT_JSON) {
    try {
      return JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
    } catch {
      throw new Error("FIREBASE_SERVICE_ACCOUNT_JSON must contain valid JSON.");
    }
  }

  const { FIREBASE_ADMIN_PROJECT_ID, FIREBASE_ADMIN_CLIENT_EMAIL, FIREBASE_ADMIN_PRIVATE_KEY } = process.env;
  if (FIREBASE_ADMIN_PROJECT_ID && FIREBASE_ADMIN_CLIENT_EMAIL && FIREBASE_ADMIN_PRIVATE_KEY) {
    return {
      projectId: FIREBASE_ADMIN_PROJECT_ID,
      clientEmail: FIREBASE_ADMIN_CLIENT_EMAIL,
      privateKey: FIREBASE_ADMIN_PRIVATE_KEY.replace(/\\n/g, "\n"),
    };
  }
  return null;
}

/** Lazily initialize Admin SDK once; server credentials are never NEXT_PUBLIC. */
export function getAdminApp() {
  if (cachedAdminApp) return cachedAdminApp;
  const existing = getApps().find((item) => item.name === "thabet-admin");
  if (existing) {
    cachedAdminApp = existing;
    return cachedAdminApp;
  }

  const serviceAccount = parseServiceAccount();
  const projectId = serviceAccount?.projectId || serviceAccount?.project_id || process.env.FIREBASE_ADMIN_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!projectId) {
    throw new Error("Firebase Admin is not configured. Set server-side Firebase Admin credentials.");
  }

  cachedAdminApp = initializeApp({
    ...(serviceAccount ? { credential: cert(serviceAccount) } : {}),
    projectId,
  }, "thabet-admin");
  return cachedAdminApp;
}

export function getAdminAuth() { return getAuth(getAdminApp()); }
export function getAdminDb() { return getFirestore(getAdminApp()); }

export async function verifyFirebaseIdToken(idToken, checkRevoked = true) {
  if (typeof idToken !== "string" || !idToken.trim()) {
    const error = new Error("Missing Firebase ID token.");
    error.status = 401;
    throw error;
  }
  try {
    return await getAdminAuth().verifyIdToken(idToken.trim(), checkRevoked);
  } catch {
    const error = new Error("Invalid or expired Firebase ID token.");
    error.status = 401;
    throw error;
  }
}

export async function getVerifiedUid(idToken) {
  const decodedToken = await verifyFirebaseIdToken(idToken);
  return decodedToken.uid;
}
