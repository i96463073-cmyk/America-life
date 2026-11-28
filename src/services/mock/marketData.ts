/* DEMONSTRATION DATA ONLY — not live prices, not trading advice. */
import type { Candle, MarketOverview, MarketQuote, Pair, Sentiment } from '@/types';

export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const BASE: Record<Pair, { price: number; vol: number; name: string }> = {
  'EUR/USD': { price: 1.0862, vol: 0.0009, name: 'Euro / US Dollar' },
  'GBP/USD': { price: 1.2718, vol: 0.0012, name: 'British Pound / US Dollar' },
  'GBP/JPY': { price: 192.45, vol: 0.22, name: 'British Pound / Japanese Yen' },
  'USD/JPY': { price: 151.32, vol: 0.15, name: 'US Dollar / Japanese Yen' },
  'XAU/USD': { price: 2348.6, vol: 4.2, name: 'Gold / US Dollar' },
  'BTC/USD': { price: 67420, vol: 380, name: 'Bitcoin / US Dollar' },
};

const SENT: Record<Pair, number> = { 'EUR/USD': 58, 'GBP/USD': 64, 'GBP/JPY': 41, 'USD/JPY': 37, 'XAU/USD': 72, 'BTC/USD': 61 };

// live tick state for demo realism
const live: Record<string, number> = {};
let tickRand = seeded(Date.now() % 100000);

export function livePrice(pair: Pair): number {
  const b = BASE[pair];
  const cur = live[pair] ?? b.price;
  const next = cur + (tickRand() - 0.5) * b.vol * 0.35 + (b.price - cur) * 0.02;
  live[pair] = next;
  return next;
}
export function resetTicks() { tickRand = seeded(Date.now() % 100000); }

function sentimentLabel(score: number): Sentiment {
  return score >= 55 ? 'Bullish' : score <= 45 ? 'Bearish' : 'Neutral';
}

function sparkline(pair: Pair, n = 32): number[] {
  const r = seeded(pair.charCodeAt(0) * 97 + pair.charCodeAt(4) * 13);
  const b = BASE[pair];
  let p = b.price - b.vol * 2;
  const drift = (SENT[pair] - 50) / 50;
  return Array.from({ length: n }, () => (p += (r() - 0.5 + drift * 0.15) * b.vol * 0.6));
}

export function buildOverview(): MarketOverview {
  const quotes: MarketQuote[] = (Object.keys(BASE) as Pair[]).map((pair) => {
    const b = BASE[pair];
    const spark = sparkline(pair);
    const price = livePrice(pair);
    spark[spark.length - 1] = price;
    const open = spark[0];
    const change = price - open;
    const s = SENT[pair] + Math.round((tickRand() - 0.5) * 4);
    return {
      pair, name: b.name, price, change, changePct: (change / open) * 100,
      high: Math.max(...spark) + b.vol * 0.2, low: Math.min(...spark) - b.vol * 0.2,
      sparkline: spark, sentiment: sentimentLabel(s), sentimentScore: s,
    };
  });
  const bull = Math.round(quotes.reduce((a, q) => a + q.sentimentScore, 0) / quotes.length);
  return {
    quotes,
    globalSentiment: { bullish: bull, bearish: Math.max(0, 100 - bull - 12), neutral: 12, label: sentimentLabel(bull) },
    volatilityIndex: 42 + Math.round(tickRand() * 6),
    session: currentSession(),
    updatedAt: new Date().toISOString(),
  };
}

export function currentSession(): string {
  const h = new Date().getUTCHours();
  if (h >= 7 && h < 12) return 'London Session';
  if (h >= 12 && h < 16) return 'London / New York Overlap';
  if (h >= 16 && h < 21) return 'New York Session';
  if (h >= 21 || h < 0) return 'Sydney Session';
  return 'Tokyo Session';
}

export function buildCandles(pair: Pair, tf: string, n = 80): Candle[] {
  const r = seeded(pair.length * 1000 + tf.charCodeAt(1) * 31 + pair.charCodeAt(0));
  const b = BASE[pair];
  const step = tf === 'M15' ? 9e5 : tf === 'H1' ? 3.6e6 : tf === 'H4' ? 1.44e7 : 8.64e7;
  const mult = tf === 'M15' ? 0.4 : tf === 'H1' ? 0.8 : tf === 'H4' ? 1.4 : 2.6;
  const drift = (SENT[pair] - 50) / 50;
  let p = b.price - b.vol * mult * n * 0.05 * drift;
  const now = Date.now();
  const out: Candle[] = [];
  for (let i = 0; i < n; i++) {
    const o = p;
    const wave = Math.sin(i / 7) * 0.25;
    const c = o + (r() - 0.5 + drift * 0.12 + wave * 0.3) * b.vol * mult;
    const h = Math.max(o, c) + r() * b.vol * mult * 0.45;
    const l = Math.min(o, c) - r() * b.vol * mult * 0.45;
    out.push({ t: now - (n - i) * step, o, h, l, c, v: 200 + r() * 800 });
    p = c;
  }
  // anchor last close near base price
  const shift = b.price - out[out.length - 1].c;
  return out.map((k) => ({ ...k, o: k.o + shift, h: k.h + shift, l: k.l + shift, c: k.c + shift }));
}
