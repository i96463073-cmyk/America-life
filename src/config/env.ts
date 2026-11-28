/**
 * Central environment configuration.
 * The backend URL is ONLY read here — never hardcode URLs elsewhere.
 */
export const USE_MOCK_API: boolean = import.meta.env.VITE_USE_MOCK_API !== 'false';

export const env = {
  apiBaseUrl: (import.meta.env.VITE_API_BASE_URL as string | undefined)?.replace(/\/$/, '') ?? '',
  useMockApi: USE_MOCK_API,
  timeoutMs: Number(import.meta.env.VITE_API_TIMEOUT_MS ?? 15000),
  appName: (import.meta.env.VITE_APP_NAME as string | undefined) ?? 'QuantEdge AI',
  supportEmail: (import.meta.env.VITE_SUPPORT_EMAIL as string | undefined) ?? 'support@quantedge.ai',
} as const;
