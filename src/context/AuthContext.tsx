import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';
import { authApi, tokenStore } from '@/services/api';
import { workerApi } from '@/services/worker';
import type { AuthSession } from '@/types';

/**
 * Integration-ready auth state.
 * In mock mode ANY valid-looking credentials work — this is NOT real security.
 * When the backend is connected, authApi.login must return a server-signed token
 * which the backend verifies on every request (incl. premium content).
 */
interface AuthCtx {
  user: AuthSession['user'] | null;
  isAuthenticated: boolean;
  login: (email: string, password: string, remember?: boolean) => Promise<void>;
  register: (name: string, email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (u: Partial<AuthSession['user']>) => void;
}

const USER_KEY = 'qe.session.user';
const Ctx = createContext<AuthCtx | null>(null);

function loadUser(): AuthSession['user'] | null {
  if (!tokenStore.get()) return null;
  try { return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null'); } catch { return null; }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthSession['user'] | null>(loadUser);

  const persist = (s: AuthSession) => {
    tokenStore.set(s.token);
    try { localStorage.setItem(USER_KEY, JSON.stringify(s.user)); } catch { /* ignore */ }
    setUser(s.user);
  };

  const login = useCallback(async (email: string, password: string) => {
    const w = await workerApi.login(email, password);
    if (w && w.token && w.user) return persist(w);
    return persist(await authApi.login(email, password));
  }, []);
  const register = useCallback(async (name: string, email: string, password: string) => {
    const w = await workerApi.register(name, email, password);
    if (w && w.token && w.user) return persist(w);
    return persist(await authApi.register(name, email, password));
  }, []);
  const logout = useCallback(async () => {
    await authApi.logout();
    tokenStore.clear();
    try { localStorage.removeItem(USER_KEY); } catch { /* ignore */ }
    setUser(null);
  }, []);
  const updateUser = useCallback((u: Partial<AuthSession['user']>) => {
    setUser((prev) => {
      if (!prev) return prev;
      const next = { ...prev, ...u };
      try { localStorage.setItem(USER_KEY, JSON.stringify(next)); } catch { /* ignore */ }
      return next;
    });
  }, []);

  const value = useMemo(() => ({ user, isAuthenticated: !!user, login, register, logout, updateUser }), [user, login, register, logout, updateUser]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useAuth() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAuth must be used within AuthProvider');
  return c;
}
