import { useState, useEffect, useCallback } from "react";
import type { User } from "../types";

const STORAGE_KEY = "user";
const TOKEN_KEY = "token";

export function useAuth() {
  const [user, setUser] = useState<User | null>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? (JSON.parse(raw) as User) : null;
    } catch {
      return null;
    }
  });

  const token = typeof window !== "undefined" ? localStorage.getItem(TOKEN_KEY) : null;
  const isAuthenticated = Boolean(token && user);

  const login = useCallback((newUser: User, newToken: string) => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(newUser));
    localStorage.setItem(TOKEN_KEY, newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY);
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  useEffect(() => {
    const handler = () => logout();
    window.addEventListener("auth-logout", handler);
    return () => window.removeEventListener("auth-logout", handler);
  }, [logout]);

  return { user, token, isAuthenticated, login, logout };
}
