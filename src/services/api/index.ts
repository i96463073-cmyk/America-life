/**
 * Public API surface for the whole app.
 * Components/hooks ONLY import from here — never call fetch directly.
 *
 * When VITE_USE_MOCK_API=false, every call goes to the real backend via
 * apiRequest(), and the mock module is removed from the bundle.
 */
import { USE_MOCK_API } from '@/config/env';
import { apiRequest, tokenStore } from './client';
import { ENDPOINTS } from './endpoints';
import type {
  Account, Analysis, AppNotification, AuthSession, Candle, HistoryRow, MarketOverview, Pair,
  PerformanceSummary, Plan, PlanTier, SignalPreview, SignalUnlocked, SubscriptionStatus,
} from '@/types';

const mock = () => import('@/services/mock/handlers');
const t = () => tokenStore.get();

export const authApi = {
  async login(email: string, password: string): Promise<AuthSession> {
    if (USE_MOCK_API) return (await mock()).login(email, password);
    return apiRequest(ENDPOINTS.auth.login, { method: 'POST', body: { email, password } });
  },
  async register(name: string, email: string, password: string): Promise<AuthSession> {
    if (USE_MOCK_API) return (await mock()).register(name, email, password);
    return apiRequest(ENDPOINTS.auth.register, { method: 'POST', body: { name, email, password } });
  },
  async forgotPassword(email: string): Promise<{ ok: true }> {
    if (USE_MOCK_API) return (await mock()).forgotPassword(email);
    return apiRequest(ENDPOINTS.auth.forgotPassword, { method: 'POST', body: { email } });
  },
  async logout(): Promise<void> {
    if (USE_MOCK_API) return;
    await apiRequest(ENDPOINTS.auth.logout, { method: 'POST' }).catch(() => undefined);
  },
};

export const marketApi = {
  async overview(): Promise<MarketOverview> {
    if (USE_MOCK_API) return (await mock()).getMarketOverview();
    return apiRequest(ENDPOINTS.marketOverview);
  },
  async candles(pair: Pair, tf: string): Promise<Candle[]> {
    if (USE_MOCK_API) return (await mock()).getCandles(pair, tf);
    return apiRequest(ENDPOINTS.marketCandles(pair, tf));
  },
  async performance(): Promise<PerformanceSummary> {
    if (USE_MOCK_API) return (await mock()).getPerformance();
    return apiRequest(ENDPOINTS.performance);
  },
};

export const signalsApi = {
  /** Free-tier payload: locked fields are never included by the server. */
  async preview(): Promise<SignalPreview[]> {
    if (USE_MOCK_API) return (await mock()).getSignalsPreview();
    return apiRequest(ENDPOINTS.signalsPreview);
  },
  /** Premium payload. Server must return 403 if the token lacks `signals.full`. */
  async unlocked(): Promise<SignalUnlocked[]> {
    if (USE_MOCK_API) return (await mock()).getSignalsUnlocked(t());
    return apiRequest(ENDPOINTS.signalsUnlocked);
  },
  async history(): Promise<HistoryRow[]> {
    if (USE_MOCK_API) return (await mock()).getSignalHistory(t());
    return apiRequest(ENDPOINTS.signalHistory);
  },
};

export const analysisApi = {
  /** Server decides preview vs full based on the bearer token. */
  async get(pair: Pair): Promise<Analysis> {
    if (USE_MOCK_API) return (await mock()).getAnalysis(t(), pair);
    return apiRequest(ENDPOINTS.analysis(pair));
  },
};

export const accountApi = {
  async get(): Promise<Account> {
    if (USE_MOCK_API) return (await mock()).getAccount(t());
    return apiRequest(ENDPOINTS.account);
  },
  async update(patch: Partial<Account>): Promise<Account> {
    if (USE_MOCK_API) return (await mock()).updateAccount(t(), patch);
    return apiRequest(ENDPOINTS.account, { method: 'PATCH', body: patch });
  },
};

export const subscriptionApi = {
  async status(): Promise<SubscriptionStatus> {
    if (USE_MOCK_API) return (await mock()).getSubscriptionStatus(t());
    return apiRequest(ENDPOINTS.subscriptionStatus);
  },
  async plans(): Promise<Plan[]> {
    if (USE_MOCK_API) return (await mock()).getPlans();
    return apiRequest(ENDPOINTS.plans);
  },
  /** DEMO ONLY: switches the simulated server-side tier. No-op against a real backend. */
  async setDemoTier(tier: PlanTier): Promise<void> {
    if (USE_MOCK_API) (await mock()).setDemoTier(tier);
  },
};

export const notificationsApi = {
  async list(): Promise<AppNotification[]> {
    if (USE_MOCK_API) return (await mock()).getNotifications(t());
    return apiRequest(ENDPOINTS.notifications);
  },
  async markRead(ids: string[] | 'all'): Promise<AppNotification[]> {
    if (USE_MOCK_API) return (await mock()).markNotificationsRead(t(), ids);
    return apiRequest(ENDPOINTS.notificationsRead, { method: 'POST', body: { ids } });
  },
  async remove(id: string): Promise<AppNotification[]> {
    if (USE_MOCK_API) return (await mock()).deleteNotification(t(), id);
    return apiRequest(`${ENDPOINTS.notifications}/${id}`, { method: 'DELETE' });
  },
};

export const watchlistApi = {
  async get(): Promise<Pair[]> {
    if (USE_MOCK_API) return (await mock()).getWatchlist(t());
    return apiRequest(ENDPOINTS.watchlist);
  },
  async set(pairs: Pair[]): Promise<Pair[]> {
    if (USE_MOCK_API) return (await mock()).setWatchlist(t(), pairs);
    return apiRequest(ENDPOINTS.watchlist, { method: 'PUT', body: { pairs } });
  },
};

export const supportApi = {
  async submit(payload: { subject: string; message: string; category: string }): Promise<{ id: string }> {
    if (USE_MOCK_API) return (await mock()).submitTicket(t(), payload);
    return apiRequest(ENDPOINTS.support, { method: 'POST', body: payload });
  },
};

export { ApiError, tokenStore } from './client';
