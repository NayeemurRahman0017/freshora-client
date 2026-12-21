import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode, type SetStateAction } from 'react';
import { api, TOKEN_KEY } from '../lib/api';
import type { Role, User } from '../types';

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  loginWithGoogle: (credential: string, role?: Role) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // true until we know whether a stored token is valid -> prevents redirect-to-login flashes on reload
  const [loading, setLoading] = useState(Boolean(localStorage.getItem(TOKEN_KEY)));

  useEffect(() => {
    if (!localStorage.getItem(TOKEN_KEY)) return;
    api
      .get<{ user: User }>('/auth/me')
      .then((r: { data: { user: SetStateAction<User | null>; }; }) => setUser(r.data.user))
      .catch((e: { response: { status: number; }; }) => {
        // Only drop the session when the server says the token is bad (not on network hiccups)
        if (e?.response?.status === 401 || e?.response?.status === 403) localStorage.removeItem(TOKEN_KEY);
      })
      .finally(() => setLoading(false));
  }, []);

  const startSession = (token: string, u: User) => {
    localStorage.setItem(TOKEN_KEY, token);
    setUser(u);
    return u;
  };

  const login = useCallback(async (email: string, password: string) => {
    const { data } = await api.post<{ token: string; user: User }>('/auth/login', { email, password });
    return startSession(data.token, data.user);
  }, []);

  const loginWithGoogle = useCallback(async (credential: string, role: Role = 'customer') => {
    const { data } = await api.post<{ token: string; user: User }>('/auth/google', { credential, role });
    return startSession(data.token, data.user);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(TOKEN_KEY);
    setUser(null);
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get<{ user: User }>('/auth/me');
    setUser(data.user);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, loginWithGoogle, logout, refreshUser }),
    [user, loading, login, loginWithGoogle, logout, refreshUser]
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used inside AuthProvider');
  return c;
}

// eslint-disable-next-line react-refresh/only-export-components
export const dashboardPath = (role: Role) => `/dashboard/${role}`;