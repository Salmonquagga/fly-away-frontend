import { createContext, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { getCurrentUser, loginUser } from '../api/services';
import type { LoginRequest, User } from '../types';

interface AuthContextValue {
  token: string | null;
  user: User | null;
  loadingUser: boolean;
  isAuthenticated: boolean;
  login: (data: LoginRequest) => Promise<void>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem('token'));
  const [user, setUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState(false);

  async function refreshUser() {
    const savedToken = localStorage.getItem('token');
    if (!savedToken) {
      setUser(null);
      return;
    }

    setLoadingUser(true);
    try {
      const currentUser = await getCurrentUser();
      setUser(currentUser);
    } catch {
      localStorage.removeItem('token');
      setToken(null);
      setUser(null);
    } finally {
      setLoadingUser(false);
    }
  }

  async function login(data: LoginRequest) {
    const result = await loginUser(data);
    localStorage.setItem('token', result.token);
    setToken(result.token);
    await refreshUser();
  }

  function logout() {
    localStorage.removeItem('token');
    setToken(null);
    setUser(null);
  }

  useEffect(() => {
    refreshUser();
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({ token, user, loadingUser, isAuthenticated: Boolean(token), login, logout, refreshUser }),
    [token, user, loadingUser]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error('useAuth debe usarse dentro de AuthProvider');
  return context;
}
