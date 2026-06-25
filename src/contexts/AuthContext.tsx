"use client";
import { createContext, useContext, useEffect, useState, useRef, type ReactNode } from "react";
import {
  onAuthStateChanged, signInWithPopup, signInWithEmailAndPassword,
  createUserWithEmailAndPassword, signOut, updateProfile,
  GoogleAuthProvider, type User as FirebaseUser,
} from "firebase/auth";
import { auth } from "@/lib/firebase";
import {
  bootstrapUser, getUser, subscribeToTasks, subscribeToHabits,
  subscribeToGoals, subscribeToFocusSessions, checkAndUpdateStreak,
  updateUser,
} from "@/lib/db";
import { useAppStore } from "@/store/useAppStore";
import type { User } from "@/types";
import toast from "react-hot-toast";

// ─── Types ───────────────────────────────────────────────────────────────────

interface AuthContextValue {
  firebaseUser: FirebaseUser | null;
  loading: boolean;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  signUpWithEmail: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
}

// ─── Context ─────────────────────────────────────────────────────────────────

const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
}

// ─── Provider ────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: ReactNode }) {
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);
  const [loading, setLoading]           = useState(true);
  const unsubRefs = useRef<Array<() => void>>([]);

  const { setUser, setTasks, setHabits, setGoals } = useAppStore();

  // ── Wire up Firestore listeners after login ──────────────────────────────
  async function attachListeners(fbUser: FirebaseUser) {
    // Unsubscribe any old listeners first
    unsubRefs.current.forEach(fn => fn());
    unsubRefs.current = [];

    // Bootstrap user document if first ever login
    await bootstrapUser(
      fbUser.uid,
      fbUser.displayName ?? "User",
      fbUser.email ?? "",
      fbUser.photoURL ?? undefined,
    );

    // Load user profile
    let userData = await getUser(fbUser.uid);
    if (userData) {
      // One-time level reset migration after leveling exploit fix
      if (!userData.levelResetCompleted) {
        const resetData = {
          xp: 0,
          level: 1,
          levelResetCompleted: true
        };
        try {
          await updateUser(fbUser.uid, resetData);
          userData = { ...userData, ...resetData };
        } catch (e) {
          console.error("Failed to run level reset migration", e);
        }
      }
      setUser(userData);
      // Maintain daily streak
      checkAndUpdateStreak(fbUser.uid, userData).catch(console.error);
    }

    // Real-time listeners
    const unTasks = subscribeToTasks(fbUser.uid, tasks => setTasks(tasks));
    const unHabits = subscribeToHabits(fbUser.uid, habits => setHabits(habits));
    const unGoals = subscribeToGoals(fbUser.uid, goals => setGoals(goals));
    const unFocus = subscribeToFocusSessions(fbUser.uid, sessions => {
      // replace store list (onSnapshot gives full list)
      useAppStore.setState({ focusSessions: sessions });
    });

    unsubRefs.current = [unTasks, unHabits, unGoals, unFocus];
  }

  // ── Auth state observer ──────────────────────────────────────────────────
  useEffect(() => {
    // Register PWA Service Worker for web notifications
    if (typeof window !== "undefined" && "serviceWorker" in navigator) {
      navigator.serviceWorker.register("/sw.js")
        .then(reg => console.log("PWA Service Worker registered:", reg.scope))
        .catch(err => console.error("PWA Service Worker registration failed:", err));
    }

    const unsub = onAuthStateChanged(auth, async fbUser => {
      setFirebaseUser(fbUser);

      if (fbUser) {
        await attachListeners(fbUser);
      } else {
        // Clear listeners + store on logout
        unsubRefs.current.forEach(fn => fn());
        unsubRefs.current = [];
        setUser(null);
        setTasks([]);
        setHabits([]);
        setGoals([]);
        useAppStore.setState({ focusSessions: [] });
      }

      setLoading(false);
    });

    return () => {
      unsub();
      unsubRefs.current.forEach(fn => fn());
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // ── Auth actions ─────────────────────────────────────────────────────────

  async function signInWithGoogle() {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign-in failed";
      toast.error(msg);
      throw err;
    }
  }

  async function signInWithEmail(email: string, password: string) {
    try {
      await signInWithEmailAndPassword(auth, email, password);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign-in failed";
      toast.error(msg.replace("Firebase: ", "").replace(/\(.*\)\.?/, ""));
      throw err;
    }
  }

  async function signUpWithEmail(email: string, password: string, name: string) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Sign-up failed";
      toast.error(msg.replace("Firebase: ", "").replace(/\(.*\)\.?/, ""));
      throw err;
    }
  }

  async function logout() {
    await signOut(auth);
    toast.success("Logged out");
  }

  return (
    <AuthContext.Provider value={{
      firebaseUser, loading,
      signInWithGoogle, signInWithEmail, signUpWithEmail, logout,
    }}>
      {children}
    </AuthContext.Provider>
  );
}
