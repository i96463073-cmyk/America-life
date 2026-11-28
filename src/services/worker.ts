/**
 * Same-origin Cloudflare Worker endpoints (checkout + subscription status).
 * Each function returns null when the worker isn't reachable or isn't
 * configured, so callers can fall back to the local/mock layer.
 * Base URL: always same origin (""), so it works on any domain without config.
 */
import type { AuthSession, SubscriptionStatus } from '@/types';

async function call<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T | null> {
  try {
    const res = await fetch(path, {
      method: opts.method ?? (opts.body ? 'POST' : 'GET'),
      headers: (() => {
        const h: Record<string, string> = {};
        if (opts.body) h['Content-Type'] = 'application/json';
        try { const t = localStorage.getItem('qe.session.token'); if (t) h.Authorization = `Bearer ${t}`; } catch { /* ignore */ }
        return h;
      })(),
      body: opts.body ? JSON.stringify(opts.body) : undefined,
      credentials: 'include',
    });
    const text = await res.text();
    let data: unknown = null;
    try { data = text ? JSON.parse(text) : null; } catch { return null; }
    if (!res.ok) return { ...(data as object ?? {}), __status: res.status } as T;
    return data as T;
  } catch {
    return null; // worker not present (e.g. local dev) — caller falls back
  }
}

export type WorkerLogin = AuthSession & { __status?: number };

export const workerApi = {
  login: (email: string, password: string) =>
    call<WorkerLogin>('/api/auth/login', { body: { email, password } }),
  register: (name: string, email: string, password: string) =>
    call<WorkerLogin>('/api/auth/register', { body: { name, email, password } }),
  subscriptionStatus: () => call<SubscriptionStatus>('/api/subscription/status'),

  /** Create a Pesapal order. Returns the redirect URL to send the user to. */
  checkout: (planId: 'premium' | 'elite', phone?: string) =>
    call<{ redirectUrl?: string; message?: string; __status?: number }>('/api/checkout/pesapal', { body: { planId, phone } }),
};
