import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { authClient } from '../lib/auth-client';
import { api } from '../lib/api';
import type { Role, User } from '../types';

export interface RegisterInput {
  name: string;
  email: string;
  password: string;
  photoURL?: string;
  role: Extract<Role, 'customer' | 'manager'>;
}

interface AuthCtx {
  user: User | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<User>;
  register: (input: RegisterInput) => Promise<User>;
  loginWithGoogle: (credential: string, role?: Role) => Promise<User>;
  logout: () => void;
  refreshUser: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | null>(null);

/** Shape Better Auth returns for a user (core fields + our extra fields). */
interface AuthUserPayload {
  id: string;
  name?: string | null;
  email?: string | null;
  image?: string | null;
  photoURL?: string | null;
  role?: string;
  isActive?: boolean;
  phone?: string | null;
  address?: string | null;
  store?: string | null;
  createdAt?: string | Date | null;
}

/** Map a Better Auth user onto the app's `User` type (Mongoose document shape). */
function toUser(u: AuthUserPayload): User {
  const role: Role = u.role === 'admin' || u.role === 'manager' ? u.role : 'customer';
  return {
    _id: u.id,
    name: u.name ?? '',
    email: u.email ?? '',
    photoURL: u.image ?? u.photoURL ?? '',
    role,
    isActive: u.isActive ?? true,
    phone: u.phone ?? '',
    address: u.address ?? '',
    store: u.store ?? undefined,
    createdAt: u.createdAt ? new Date(u.createdAt).toISOString() : undefined,
  };
}

const errMsgOf = (error: { message?: string } | null, fallback: string) => error?.message || fallback;

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  // true until the cookie session is resolved -> prevents redirect-to-login flashes on reload
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    authClient
      .getSession()
      .then(({ data }) => {
        if (alive && data?.user) setUser(toUser(data.user as AuthUserPayload));
      })
      .catch(() => {
        // No session or the server is unreachable — stay logged out.
      })
      .finally(() => {
        if (alive) setLoading(false);
      });
    return () => {
      alive = false;
    };
  }, []);

  /** Read the freshly-created cookie session and store it in state. */
  const syncSession = useCallback(async (): Promise<User> => {
    const { data, error } = await authClient.getSession();
    if (error || !data?.user) throw new Error(errMsgOf(error, 'Could not start a session. Please try again.'));
    const u = toUser(data.user as AuthUserPayload);
    setUser(u);
    return u;
  }, []);

  const login = useCallback(
    async (email: string, password: string) => {
      const { data, error } = await authClient.signIn.email({ email, password });
      if (error) throw new Error(errMsgOf(error, 'Invalid email or password.'));
      if (data?.user) {
        const u = toUser(data.user as AuthUserPayload);
        setUser(u);
        return u;
      }
      return syncSession();
    },
    [syncSession]
  );

  const register = useCallback(
    async ({ name, email, password, photoURL, role }: RegisterInput) => {
      const { data, error } = await authClient.signUp.email({
        name,
        email,
        password,
        image: photoURL || undefined,
        role,
      });
      if (error) throw new Error(errMsgOf(error, 'Registration failed.'));
      if (data?.user) {
        const u = toUser(data.user as AuthUserPayload);
        setUser(u);
        return u;
      }
      return syncSession();
    },
    [syncSession]
  );

  const loginWithGoogle = useCallback(
    async (credential: string, role: Role = 'customer') => {
      const { error } = await authClient.signIn.social({
        provider: 'google',
        // Google ID token from the popup — no client secret needed on the server.
        idToken: { token: credential },
        additionalData: { role, authProvider: 'google' },
      });
      if (error) throw new Error(errMsgOf(error, 'Google sign-in failed.'));
      let u = await syncSession();
      // Better Auth builds the account from Google's profile only, so a manager
      // picked on the Register page is created as a customer — claim it here.
      if (role === 'manager' && u.role === 'customer') {
        await api.post('/auth/role', { role: 'manager' });
        const { data } = await api.get<{ user: User }>('/auth/me');
        setUser(data.user);
        u = data.user;
      }
      return u;
    },
    [syncSession]
  );

  const logout = useCallback(() => {
    setUser(null);
    void authClient.signOut().catch(() => {
      // The local state is already cleared; a stale cookie will be ignored or re-synced later.
    });
  }, []);

  const refreshUser = useCallback(async () => {
    const { data } = await api.get<{ user: User }>('/auth/me');
    setUser(data.user);
  }, []);

  const value = useMemo(
    () => ({ user, loading, login, register, loginWithGoogle, logout, refreshUser }),
    [user, loading, login, register, loginWithGoogle, logout, refreshUser]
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
