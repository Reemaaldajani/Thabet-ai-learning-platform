import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  setPersistence,
  browserLocalPersistence,
  browserSessionPersistence,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
} from "firebase/auth";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export async function registerUser({ name, email, password, language = "en" }) {
  const normalizedName = String(name || "").trim();
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedName) throw new Error("Please enter your name.");
  if (!normalizedEmail) throw new Error("Please enter your email.");
  if (String(password || "").length < 6) throw new Error("Password should be at least 6 characters.");

  let user;
  try {
    const credential = await createUserWithEmailAndPassword(auth, normalizedEmail, password);
    user = credential.user;
    await updateProfile(user, { displayName: normalizedName });

    const now = serverTimestamp();
    await setDoc(doc(db, "users", user.uid), {
      uid: user.uid,
      name: normalizedName,
      email: normalizedEmail,
      preferredLanguage: language === "ar" ? "ar" : "en",
      role: "student",
      settings: { notifications: true, theme: "system" },
      createdAt: now,
      updatedAt: now,
    });
    return user;
  } catch (error) {
    // If profile creation fails after Auth account creation, don't leave a
    // partially signed-in session. The Auth account can be recovered by login.
    if (user) {
      try { await signOut(auth); } catch { /* keep original error */ }
    }
    throw new Error(getFirebaseErrorMessage(error.code, error.message));
  }
}

export async function loginUser(email, password, rememberMe = true) {
  try {
    await setPersistence(auth, rememberMe ? browserLocalPersistence : browserSessionPersistence);
    const credential = await signInWithEmailAndPassword(auth, String(email || "").trim().toLowerCase(), password);
    return credential.user;
  } catch (error) {
    throw new Error(getFirebaseErrorMessage(error.code, error.message));
  }
}

export async function logoutUser() {
  try {
    await signOut(auth);
  } catch (error) {
    throw new Error(getFirebaseErrorMessage(error.code, error.message));
  }
}

export async function resetPassword(email) {
  const normalizedEmail = String(email || "").trim().toLowerCase();
  if (!normalizedEmail) throw new Error("Please enter your email address.");
  try {
    await sendPasswordResetEmail(auth, normalizedEmail);
  } catch (error) {
    throw new Error(getFirebaseErrorMessage(error.code, error.message));
  }
}

export async function getCurrentIdToken(forceRefresh = false) {
  const user = auth.currentUser;
  if (!user) return null;
  return user.getIdToken(forceRefresh);
}

function getFirebaseErrorMessage(code, fallback = "") {
  const messages = {
    "auth/email-already-in-use": "This email is already registered.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password should be at least 6 characters.",
    "auth/user-not-found": "No account was found with this email.",
    "auth/wrong-password": "Incorrect email or password.",
    "auth/invalid-credential": "Incorrect email or password.",
    "auth/too-many-requests": "Too many attempts. Please try again later.",
    "auth/network-request-failed": "Network error. Please check your connection.",
    "auth/invalid-login-credentials": "Incorrect email or password.",
    "auth/operation-not-allowed": "This sign-in method is not enabled in Firebase.",
    "auth/user-disabled": "This account has been disabled.",
  };
  return messages[code] || (fallback && !fallback.includes("Firebase:") ? fallback : "Something went wrong. Please try again.");
}
