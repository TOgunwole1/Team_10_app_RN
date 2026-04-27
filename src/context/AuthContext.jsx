import { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { api, tokenStore } from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async () => {
    try {
      const token = await tokenStore.getAccess();
      if (!token) {
        setUser(null);
        return;
      }
      const data = await api.get("/api/auth/me");
      setUser(data?.user || null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProfile();
  }, [loadProfile]);

  const signInWithGoogle = useCallback(async (idToken) => {
    const data = await api.post("/api/auth/google", { idToken }, { auth: false });
    await tokenStore.setTokens(data);
    setUser(data.user);
    return data.user;
  }, []);

  const signInWithEmail = useCallback(async (email, password) => {
    const data = await api.post("/api/auth/login", { email, password }, { auth: false });
    await tokenStore.setTokens(data);
    setUser(data.user);
    return data.user;
  }, []);

  const signUpWithEmail = useCallback(async (payload) => {
    const data = await api.post("/api/auth/register", payload, { auth: false });
    await tokenStore.setTokens(data);
    setUser(data.user);
    return data.user;
  }, []);

  const signOut = useCallback(async () => {
    try {
      const refreshToken = await tokenStore.getRefresh();
      await api.post("/api/auth/logout", { refreshToken });
    } catch {
      // ignore
    }
    await tokenStore.clear();
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: !!user,
      signInWithGoogle,
      signInWithEmail,
      signUpWithEmail,
      signOut,
      refresh: loadProfile,
    }),
    [user, loading, signInWithGoogle, signInWithEmail, signUpWithEmail, signOut, loadProfile]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
