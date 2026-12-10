import { getApp, getApps, initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

const requiredPublicEnv = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
};

const missingConfig = Object.entries(requiredPublicEnv)
  .filter(([, value]) => !value)
  .map(([key]) => key);

// Avoid failing during build-time page analysis; fail clearly when a Firebase
// service is actually used in a configured runtime.
const firebaseConfig = Object.fromEntries(
  Object.entries(requiredPublicEnv).filter(([, value]) => Boolean(value))
);

if (typeof window !== "undefined" && missingConfig.length) {
  console.error(`Missing public Firebase environment variables: ${missingConfig.join(", ")}`);
}

const app = getApps().length ? getApp() : initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);
export { app };
export default app;
