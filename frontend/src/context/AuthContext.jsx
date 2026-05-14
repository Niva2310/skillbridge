/**
 * frontend/src/context/AuthContext.jsx
 * ─────────────────────────────────────
 * Provides auth state, login/logout/register helpers,
 * and Google OAuth via Firebase to the whole app.
 */

import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { initializeApp } from "firebase/app";
import { getAuth, signInWithPopup, GoogleAuthProvider } from "firebase/auth";
import toast from "react-hot-toast";
import { authApi } from "../utils/api";

// ── Firebase initialisation ───────────────────────────────────────────────────
const firebaseConfig = {
  apiKey:            import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain:        import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId:         import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket:     import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId:             import.meta.env.VITE_FIREBASE_APP_ID,
};

let firebaseApp, firebaseAuth;
try {
  firebaseApp  = initializeApp(firebaseConfig);
  firebaseAuth = getAuth(firebaseApp);
} catch {
  console.warn("Firebase not configured — Google login disabled");
}

// ── Context ───────────────────────────────────────────────────────────────────
const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Rehydrate from localStorage on mount
  useEffect(() => {
    const stored = localStorage.getItem("user");
    if (stored) {
      try { setUser(JSON.parse(stored)); } catch {}
    }
    // Verify token is still valid
    const token = localStorage.getItem("access_token");
    if (token) {
      authApi.me()
        .then(({ data }) => {
          setUser(data.user);
          localStorage.setItem("user", JSON.stringify(data.user));
        })
        .catch(() => _clearSession())
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const _saveSession = (data) => {
    localStorage.setItem("access_token",  data.access_token);
    localStorage.setItem("refresh_token", data.refresh_token);
    localStorage.setItem("user",          JSON.stringify(data.user));
    setUser(data.user);
  };

  const _clearSession = () => {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    localStorage.removeItem("user");
    setUser(null);
  };

  // ── Email / password ────────────────────────────────────────────────────────
  const register = useCallback(async ({ name, email, password, role = "student" }) => {
    const { data } = await authApi.register({ name, email, password, role });
    _saveSession(data);
    toast.success(`Welcome to SkillBridge, ${data.user.name}! 🚀`);
    return data.user;
  }, []);

  const login = useCallback(async ({ email, password }) => {
    const { data } = await authApi.login({ email, password });
    _saveSession(data);
    toast.success("Welcome back! 👋");
    return data.user;
  }, []);

  // ── Google OAuth ────────────────────────────────────────────────────────────
  const loginWithGoogle = useCallback(async () => {
    if (!firebaseAuth) {
      toast.error("Google login is not configured");
      return;
    }
    const provider  = new GoogleAuthProvider();
    const result    = await signInWithPopup(firebaseAuth, provider);
    const id_token  = await result.user.getIdToken();
    const { data }  = await authApi.googleLogin({ id_token });
    _saveSession(data);
    toast.success(`Welcome, ${data.user.name}! 🚀`);
    return data.user;
  }, []);

  const logout = useCallback(() => {
    _clearSession();
    if (firebaseAuth) firebaseAuth.signOut().catch(() => {});
    toast.success("Logged out");
  }, []);

  const updateLocalUser = useCallback((updated) => {
    setUser(updated);
    localStorage.setItem("user", JSON.stringify(updated));
  }, []);

  const value = {
    user,
    loading,
    isAuthenticated: !!user,
    role: user?.role || null,
    register,
    login,
    loginWithGoogle,
    logout,
    updateLocalUser,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside <AuthProvider>");
  return ctx;
};
