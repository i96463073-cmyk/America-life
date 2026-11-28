/**
 * MOCK BACKEND — emulates the future API, including SERVER-SIDE authorization.
 * Only loaded when VITE_USE_MOCK_API !== 'false'. In production builds with the
 * real backend this module is tree-shaken out.
 */
import { ApiError } from '@/services/api/client';
import type {
  Account, Analysis, AppNotification, AuthSession, Candle, Entitlement, HistoryRow, MarketOverview,
  Pair, PerformanceSummary, Plan, PlanTier, SignalPreview, SignalUnlocked, SubscriptionStatus,
} from '@/types';
import { buildCandles, buildOverview, livePrice } from './marketData';
import { buildHistory, buildPreviewSignals, buildUnlockedSignals } from './signalsData';
import { buildAnalysisFull, buildAnalysisPreview, demoAccount, demoNotifications, demoPerformance, demoPlans } from './miscData';

const DEMO_TIER_KEY = 'qe.demo.tier';
const WATCH_KEY = 'qe.demo.watchlist';
const NOTIF_KEY = 'qe.demo.notifications';
const ACCOUNT_KEY = 'qe.demo.account';

const delay = (ms = 450) => new Promise((r) => setTimeout(r, ms + Math.random() * 250));
const read = <T,>(k: string, fallback: T): T => { try { const v = localStorage.getItem(k); return v ? (JSON.parse(v) as T) : fallback; } catch { return fallback; } };
const write = (k: string, v: unknown) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } };

/* ---- simulated server-side subscription record ---- */
function serverTier(): PlanTier { return read<PlanTier>(DEMO_TIER_KEY, 'free'); }
export function setDemoTier(t: PlanTier) { write(DEMO_TIER_KEY, t); }

const ENTITLEMENTS: Record<PlanTier, Entitlement[]> = {
  free: [],
  premium: ['signals.full', 'analysis.full', 'signals.history.full', 'alerts.realtime'],
  elite: ['signals.full', 'analysis.full', 'signals.history.full', 'alerts.realtime', 'pairs.all'],
};
function serverHas(e: Entitlement) { return ENTITLEMENTS[serverTier()].includes(e); }
function requireAuth(token: string | null) { if (!token) throw new ApiError('Not authenticated', 401, 'UNAUTHENTICATED'); }

/* ---- auth (demo only: NO real security) ---- */
export async function login(email: string, password: string): Promise<AuthSession> {
  await delay(700);
  if (!email.includes('@') || password.length < 6) throw new ApiError('Invalid email or password.', 401);
  const name = email.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
  const initials = name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase() || 'U';
  const acc = { ...demoAccount, ...read<Partial<Account>>(ACCOUNT_KEY, {}), name: read<Partial<Account>>(ACCOUNT_KEY, {}).name ?? name, email, avatarInitials: initials };
  write(ACCOUNT_KEY, acc);
  return { token: `demo.${btoa(email)}.${Date.now()}`, user: { id: acc.id, name: acc.name, email, avatarInitials: acc.avatarInitials } };
}
export async function register(name: string, email: string, password: string): Promise<AuthSession> {
  await delay(800);
  if (password.length < 8) throw new ApiError('Password must be at least 8 characters.', 422);
  const initials = name.split(' ').map((s) => s[0]).join('').slice(0, 2).toUpperCase();
  write(ACCOUNT_KEY, { ...demoAccount, name, email, avatarInitials: initials, memberSince: new Date().toISOString() });
  setDemoTier('free');
  return { token: `demo.${btoa(email)}.${Date.now()}`, user: { id: demoAccount.id, name, email, avatarInitials: initials } };
}
export async function forgotPassword(email: string): Promise<{ ok: true }> {
  await delay(700);
  if (!email.includes('@')) throw new ApiError('Please enter a valid email address.', 422);
  return { ok: true };
}

/* ---- market ---- */
export async function getMarketOverview(): Promise<MarketOverview> { await delay(300); return buildOverview(); }
export async function getCandles(pair: Pair, tf: string): Promise<Candle[]> { await delay(350); return buildCandles(pair, tf); }

/* ---- signals ---- */
export async function getSignalsPreview(): Promise<SignalPreview[]> {
  await delay();
  return buildPreviewSignals(livePrice);
}
export async function getSignalsUnlocked(token: string | null): Promise<SignalUnlocked[]> {
  await delay();
  requireAuth(token);
  // Server-side gate: locked values are never generated for unentitled sessions.
  if (!serverHas('signals.full')) throw new ApiError('An active subscription is required.', 403, 'SUBSCRIPTION_REQUIRED');
  return buildUnlockedSignals(livePrice);
}
export async function getSignalHistory(token: string | null): Promise<HistoryRow[]> {
  await delay();
  requireAuth(token);
  return buildHistory(serverHas('signals.history.full'));
}

/* ---- analysis ---- */
export async function getAnalysis(token: string | null, pair: Pair): Promise<Analysis> {
  await delay(550);
  return token && serverHas('analysis.full') ? buildAnalysisFull(pair) : buildAnalysisPreview(pair);
}
export async function getPerformance(): Promise<PerformanceSummary> { await delay(); return demoPerformance; }

/* ---- account ---- */
export async function getAccount(token: string | null): Promise<Account> {
  await delay(300); requireAuth(token);
  return { ...demoAccount, ...read<Partial<Account>>(ACCOUNT_KEY, {}) };
}
export async function updateAccount(token: string | null, patch: Partial<Account>): Promise<Account> {
  await delay(500); requireAuth(token);
  const next = { ...demoAccount, ...read<Partial<Account>>(ACCOUNT_KEY, {}), ...patch };
  write(ACCOUNT_KEY, next);
  return next;
}
export async function getSubscriptionStatus(token: string | null): Promise<SubscriptionStatus> {
  await delay(250); requireAuth(token);
  const tier = serverTier();
  const end = new Date(); end.setDate(end.getDate() + 23);
  return {
    tier, state: tier === 'free' ? 'none' : 'active', entitlements: ENTITLEMENTS[tier],
    currentPeriodEnd: tier === 'free' ? null : end.toISOString(), cancelAtPeriodEnd: false,
    planName: tier === 'free' ? 'Free' : tier === 'premium' ? 'Premium' : 'Elite',
  };
}
export async function getPlans(): Promise<Plan[]> { await delay(250); return demoPlans; }

/* ---- notifications ---- */
export async function getNotifications(token: string | null): Promise<AppNotification[]> {
  await delay(300); requireAuth(token);
  return read<AppNotification[]>(NOTIF_KEY, demoNotifications);
}
export async function markNotificationsRead(token: string | null, ids: string[] | 'all'): Promise<AppNotification[]> {
  await delay(150); requireAuth(token);
  const list = read<AppNotification[]>(NOTIF_KEY, demoNotifications).map((n) => (ids === 'all' || ids.includes(n.id) ? { ...n, read: true } : n));
  write(NOTIF_KEY, list); return list;
}
export async function deleteNotification(token: string | null, id: string): Promise<AppNotification[]> {
  await delay(150); requireAuth(token);
  const list = read<AppNotification[]>(NOTIF_KEY, demoNotifications).filter((n) => n.id !== id);
  write(NOTIF_KEY, list); return list;
}

/* ---- watchlist ---- */
export async function getWatchlist(token: string | null): Promise<Pair[]> {
  await delay(200); requireAuth(token);
  return read<Pair[]>(WATCH_KEY, ['GBP/USD', 'XAU/USD', 'EUR/USD']);
}
export async function setWatchlist(token: string | null, pairs: Pair[]): Promise<Pair[]> {
  await delay(150); requireAuth(token);
  write(WATCH_KEY, pairs); return pairs;
}

/* ---- support ---- */
export async function submitTicket(_token: string | null, payload: { subject: string; message: string; category: string }): Promise<{ id: string }> {
  await delay(800);
  if (payload.message.trim().length < 10) throw new ApiError('Please describe your issue in at least 10 characters.', 422);
  return { id: `TCK-${Math.floor(100000 + Math.random() * 900000)}` };
}
