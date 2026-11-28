/** Single source of truth for backend routes. */
export const ENDPOINTS = {
  auth: {
    login: '/api/auth/login',
    register: '/api/auth/register',
    forgotPassword: '/api/auth/forgot-password',
    logout: '/api/auth/logout',
  },
  marketOverview: '/api/market-overview',
  marketCandles: (pair: string, tf: string) => `/api/market/candles?pair=${encodeURIComponent(pair)}&tf=${tf}`,
  signals: '/api/signals',
  /** Free tier — server strips entry/SL/TP/RR before responding */
  signalsPreview: '/api/signals/preview',
  /** Premium — server MUST verify subscription before responding (403 otherwise) */
  signalsUnlocked: '/api/signals/unlocked',
  signalHistory: '/api/signals/history',
  analysis: (pair: string) => `/api/analysis?pair=${encodeURIComponent(pair)}`,
  performance: '/api/performance',
  account: '/api/account',
  subscriptionStatus: '/api/subscription/status',
  plans: '/api/subscription/plans',
  notifications: '/api/notifications',
  notificationsRead: '/api/notifications/read',
  watchlist: '/api/watchlist',
  support: '/api/support/tickets',
} as const;
