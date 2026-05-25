"use client";

import { createContext, useCallback, useEffect, useState, type ReactNode } from "react";
import type { AuthUser } from "@/lib/auth";
import {
  getSession,
  setSession,
  clearSession,
  loginUser as login,
  registerUser as register,
} from "@/lib/auth";

type AuthContextValue = {
  user: AuthUser | null;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (
    email: string,
    password: string,
    fullName: string,
    userType: "tenant" | "landlord",
  ) => Promise<AuthUser>;
  logout: () => void;
  updateUser: (updates: Partial<AuthUser>) => void;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const session = getSession();
    if (session) setUser(session.user);
    setIsLoading(false);
  }, []);

  const loginFn = useCallback(async (email: string, password: string): Promise<AuthUser> => {
    const u = await login(email, password);
    setUser(u);
    return u;
  }, []);

  const registerFn = useCallback(
    async (
      email: string,
      password: string,
      fullName: string,
      userType: "tenant" | "landlord",
    ): Promise<AuthUser> => {
      const u = await register(email, password, fullName, userType);
      setUser(u);
      return u;
    },
    [],
  );

  const logout = useCallback(() => {
    clearSession();
    setUser(null);
  }, []);

  const updateUser = useCallback((updates: Partial<AuthUser>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const updated = { ...prev, ...updates };
      setSession(updated);
      return updated;
    });
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoading, login: loginFn, register: registerFn, logout, updateUser }}
    >
      {children}
    </AuthContext.Provider>
  );
}
