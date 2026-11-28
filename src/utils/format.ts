import type { Pair } from '@/types';

export const pairDecimals = (p: Pair) => (p.includes('JPY') ? 3 : p === 'XAU/USD' ? 2 : p === 'BTC/USD' ? 1 : 5);

export function formatPrice(pair: Pair, v: number) {
  const d = pairDecimals(pair);
  return v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
}
export const formatPct = (v: number, digits = 2) => `${v >= 0 ? '+' : ''}${v.toFixed(digits)}%`;

export function timeAgo(iso: string) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60); if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60); if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24); return `${d}d ago`;
}
export const formatDate = (iso: string, opts: Intl.DateTimeFormatOptions = { day: 'numeric', month: 'short', year: 'numeric' }) =>
  new Date(iso).toLocaleDateString('en-GB', opts);
export const formatDateTime = (iso: string) =>
  new Date(iso).toLocaleString('en-GB', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

export const PAIR_META: Record<Pair, { base: string; quote: string; color: string; label: string }> = {
  'EUR/USD': { base: '€', quote: '$', color: 'from-sky-500 to-blue-700', label: 'Euro' },
  'GBP/USD': { base: '£', quote: '$', color: 'from-indigo-500 to-blue-700', label: 'Cable' },
  'GBP/JPY': { base: '£', quote: '¥', color: 'from-violet-500 to-indigo-700', label: 'Guppy' },
  'USD/JPY': { base: '$', quote: '¥', color: 'from-cyan-500 to-sky-700', label: 'Gopher' },
  'XAU/USD': { base: 'Au', quote: '$', color: 'from-amber-400 to-yellow-700', label: 'Gold' },
  'BTC/USD': { base: '₿', quote: '$', color: 'from-orange-400 to-amber-700', label: 'Bitcoin' },
};

export const pairSlug = (p: Pair) => p.replace('/', '-').toLowerCase();
export const pairFromSlug = (s?: string): Pair | undefined => {
  if (!s) return undefined;
  const up = s.toUpperCase().replace('-', '/');
  return (['EUR/USD', 'GBP/USD', 'GBP/JPY', 'USD/JPY', 'XAU/USD', 'BTC/USD'] as Pair[]).find((p) => p === up);
};
