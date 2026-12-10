import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [profileError, setProfileError] = useState(null);

  const refreshProfile = useCallback(async (firebaseUser = auth.currentUser) => {
    if (!firebaseUser) {
      setProfile(null);
      return null;
    }

    const userRef = doc(db, "users", firebaseUser.uid);
    const snapshot = await getDoc(userRef);
    if (snapshot.exists()) {
      const data = snapshot.data();
      const normalized = {
        ...data,
        uid: firebaseUser.uid,
        name: data.name || firebaseUser.displayName || "Student",
        email: data.email || firebaseUser.email || "",
        preferredLanguage: data.preferredLanguage || data.language || "en",
        settings: data.settings || { notifications: true, theme: "system" },
      };
      setProfile(normalized);
      return normalized;
    }

    // Repair legacy/missing profile documents for an authenticated user.
    const newProfile = {
      uid: firebaseUser.uid,
      name: firebaseUser.displayName || "Student",
      email: firebaseUser.email || "",
      preferredLanguage: "en",
      settings: { notifications: true, theme: "system" },
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };
    await setDoc(userRef, newProfile, { merge: true });
    setProfile(newProfile);
    return newProfile;
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;
      setLoading(true);
      setProfileError(null);
      setUser(firebaseUser || null);
      if (!firebaseUser) {
        setProfile(null);
        setLoading(false);
        return;
      }
      try {
        await refreshProfile(firebaseUser);
      } catch (error) {
        console.error("Unable to load Thabet user profile:", error);
        if (active) setProfileError("Your account is signed in, but your profile could not be loaded.");
      } finally {
        if (active) setLoading(false);
      }
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, [refreshProfile]);

  const value = { user, profile, loading, profileError, refreshProfile };
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
}
