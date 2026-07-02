"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { authApi } from "./api";
import type { User } from "./types";

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (empNo: string, password: string) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<User | null>;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("vsp_token");
    if (token) {
      authApi
        .me()
        .then((fetchedUser) => setUser(fetchedUser))
        .catch(() => localStorage.removeItem("vsp_token"))
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (empNo: string, password: string) => {
    const { token, user } = await authApi.login(empNo, password);
    localStorage.setItem("vsp_token", token);
    setUser(user);
    return user;
  };

  const refreshUser = async () => {
    try {
      const refreshedUser = await authApi.me();
      setUser(refreshedUser);
      return refreshedUser;
    } catch {
      localStorage.removeItem("vsp_token");
      setUser(null);
      return null;
    }
  };

  const logout = () => {
    localStorage.removeItem("vsp_token");
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout, refreshUser }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
