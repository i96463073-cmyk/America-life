/* DEMONSTRATION DATA ONLY */
import type { Account, AnalysisFull, AnalysisPreview, AppNotification, IndicatorReading, Pair, PerformanceSummary, Plan } from '@/types';
import { BASE } from './marketData';

const dec = (p: Pair) => (p.includes('JPY') ? 3 : p === 'XAU/USD' ? 2 : p === 'BTC/USD' ? 1 : 5);
const r = (p: Pair, v: number) => Number(v.toFixed(dec(p)));
function truncate(text: string, chars: number) {
  if (text.length <= chars) return text;
  const cut = text.slice(0, chars);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

const PROFILE: Record<Pair, { trend: AnalysisFull['trend']; score: number; conf: number; structure: string; price: string; news: string; expl: string }> = {
  'EUR/USD': {
    trend: 'Uptrend', score: 58, conf: 74,
    structure: 'Daily structure remains bullish with a sequence of higher lows since the March swing. The H4 is consolidating in a symmetrical triangle above the weekly pivot, with the most recent break of structure to the upside still valid. A close below the last higher low would neutralise the bias.',
    price: 'Repeated rejection wicks at the lower trendline show buyers absorbing supply. Inside bars are forming on H1, signalling compression. A decisive breakout candle with above-average volume is the trigger the model is waiting for.',
    news: 'ECB speakers have pushed back against aggressive cut pricing, while US data has softened. The rate-differential narrative is slowly shifting in favour of the Euro. Upcoming Eurozone CPI flash is the key catalyst this week.',
    expl: 'The AI model sees a moderately bullish environment for EUR/USD driven by narrowing rate differentials and constructive technical structure. Confidence is moderate because price is compressing ahead of high-impact data, so a confirmed breakout is required. The preferred scenario is a breakout continuation toward the upper resistance cluster, while a breakdown beneath support would flip the bias neutral.',
  },
  'GBP/USD': {
    trend: 'Uptrend', score: 64, conf: 87,
    structure: 'Strong bullish market structure across H1, H4 and Daily. Price has reclaimed the 50-EMA and flipped prior resistance into support. Liquidity pools rest above the weekly high, which the model expects to be targeted.',
    price: 'Bullish engulfing on H4 at the retest zone, followed by a higher low on H1. Momentum has reset without any structural break, which is a classic continuation signature.',
    news: 'UK services PMI beat expectations and wage growth remains sticky, delaying BoE cut expectations. US Treasury yields softened after a weaker ISM print. Net effect is GBP-positive.',
    expl: 'GBP/USD shows the strongest multi-timeframe alignment of the monitored pairs. The AI ensemble scores order-flow, macro divergence and positioning all in favour of further upside. Elevated speculative shorts add squeeze potential. Risk management remains essential around US CPI later this week.',
  },
  'GBP/JPY': {
    trend: 'Range', score: 41, conf: 74,
    structure: 'Price is capped beneath a multi-year resistance band. A rising wedge on H4 suggests exhaustion. Daily structure is still technically bullish, but momentum divergence is building.',
    price: 'Successive upper wicks and declining volume on pushes higher. A bearish pin bar formed at resistance during the Tokyo session.',
    news: 'BoJ normalisation chatter and rising JGB yields reduce carry-trade appeal. Risk sentiment is fragile ahead of global PMI data.',
    expl: 'The model expects a corrective move lower in GBP/JPY as momentum fades beneath major resistance. A mean-reversion setup is favoured, though the higher-timeframe trend argues for conservative position sizing.',
  },
  'USD/JPY': {
    trend: 'Downtrend', score: 37, conf: 78,
    structure: 'H4 market structure has shifted bearish with a confirmed lower high beneath 152.00. Triple-top formation visible on H1.',
    price: 'Long upper wicks at the psychological 152.00 level, bearish RSI divergence and a break of the ascending micro-trendline.',
    news: 'Japanese Ministry of Finance has escalated verbal intervention. US labour data softened, pulling yields lower.',
    expl: 'Intervention risk and softer US data give the AI a bearish tilt on USD/JPY. The preferred scenario is a rotation towards the prior demand zone. Upside is capped as long as price remains beneath the triple-top highs.',
  },
  'XAU/USD': {
    trend: 'Uptrend', score: 72, conf: 91,
    structure: 'Ascending channel intact since the start of the month. Higher highs and higher lows on every timeframe from H1 to Weekly.',
    price: 'Bullish engulfing at channel midline, 20/50 EMA crossover holding, and strong closes near session highs.',
    news: 'Central-bank gold buying remains robust and real yields continue to decline. Geopolitical risk indices are elevated, supporting safe-haven demand.',
    expl: 'Gold has the highest AI confidence score today. Structural demand from central banks combined with falling real yields gives a strong bullish backdrop. Expect volatility around US CPI; the model prefers buying dips toward channel support.',
  },
  'BTC/USD': {
    trend: 'Uptrend', score: 61, conf: 69,
    structure: 'Consolidation above the prior all-time-high region, which has flipped to support. Daily structure constructive but momentum neutral.',
    price: 'Tight range with decreasing volatility. Bollinger Band squeeze on the daily chart indicates an expansion is approaching.',
    news: 'Spot ETF net inflows turned positive again; funding rates normalised. Regulatory headlines remain a wildcard.',
    expl: 'The AI sees a cautiously bullish setup for Bitcoin, contingent on holding the reclaimed support zone. Confidence is moderate due to macro event risk and crypto-specific volatility.',
  },
};

function indicators(pair: Pair): IndicatorReading[] {
  const s = PROFILE[pair].score;
  const bull = s >= 55, bear = s <= 45;
  const sig = bull ? 'Bullish' : bear ? 'Bearish' : 'Neutral';
  return [
    { name: 'RSI (14)', value: String(Math.round(s * 0.9 + 5)), signal: sig },
    { name: 'MACD (12,26,9)', value: bull ? 'Above signal' : bear ? 'Below signal' : 'Flat', signal: sig },
    { name: 'EMA 50 / 200', value: bull ? 'Golden alignment' : bear ? 'Death alignment' : 'Converging', signal: sig },
    { name: 'Stochastic', value: String(Math.round(s * 1.1)), signal: s > 70 ? 'Bearish' : sig },
    { name: 'ADX (14)', value: String(Math.round(18 + Math.abs(s - 50) * 0.9)), signal: 'Neutral' },
    { name: 'Ichimoku Cloud', value: bull ? 'Price above cloud' : bear ? 'Price below cloud' : 'Inside cloud', signal: sig },
    { name: 'Bollinger Bands', value: 'Squeeze', signal: 'Neutral' },
    { name: 'ATR (14)', value: (BASE[pair].vol * 1.3).toFixed(dec(pair)), signal: 'Neutral' },
  ];
}

const NEWS = [
  { title: 'US CPI (YoY)', impact: 'High' as const, time: 'Wed 12:30 UTC' },
  { title: 'FOMC Member Speech', impact: 'Medium' as const, time: 'Thu 15:00 UTC' },
  { title: 'Retail Sales (MoM)', impact: 'Medium' as const, time: 'Fri 12:30 UTC' },
];

export function buildAnalysisPreview(pair: Pair): AnalysisPreview {
  const p = PROFILE[pair];
  const ind = indicators(pair);
  return {
    access: 'preview', pair, timeframe: 'H4', trend: p.trend,
    sentiment: p.score >= 55 ? 'Bullish' : p.score <= 45 ? 'Bearish' : 'Neutral',
    sentimentScore: p.score, confidence: p.conf, updatedAt: new Date().toISOString(),
    marketStructurePreview: truncate(p.structure, 110),
    explanationPreview: truncate(p.expl, 160),
    newsPreview: NEWS.slice(0, 2),
    // First 3 indicators free; the rest are locked (server never sends the values).
    indicators: [...ind.slice(0, 3), ...ind.slice(3).map((i) => ({ name: i.name, locked: true as const }))],
    supportLevelsCount: 3, resistanceLevelsCount: 3,
  };
}

export function buildAnalysisFull(pair: Pair): AnalysisFull {
  const p = PROFILE[pair];
  const b = BASE[pair];
  return {
    access: 'full', pair, timeframe: 'H4', trend: p.trend,
    sentiment: p.score >= 55 ? 'Bullish' : p.score <= 45 ? 'Bearish' : 'Neutral',
    sentimentScore: p.score, confidence: p.conf, updatedAt: new Date().toISOString(),
    marketStructurePreview: truncate(p.structure, 110), explanationPreview: truncate(p.expl, 160),
    newsPreview: NEWS, indicators: indicators(pair),
    support: [r(pair, b.price - b.vol * 1.2), r(pair, b.price - b.vol * 2.6), r(pair, b.price - b.vol * 4.4)],
    resistance: [r(pair, b.price + b.vol * 1.4), r(pair, b.price + b.vol * 2.9), r(pair, b.price + b.vol * 4.8)],
    marketStructure: p.structure, priceAction: p.price, newsAnalysis: p.news, explanation: p.expl,
  };
}

export const demoAccount: Account = {
  id: 'usr_demo_001', name: 'Alex Morgan', email: 'alex.morgan@example.com', avatarInitials: 'AM',
  country: 'United Kingdom', timezone: 'Europe/London', memberSince: '2024-11-02T00:00:00Z',
  phone: '+44 7700 900123', experience: 'Intermediate',
};

export const demoNotifications: AppNotification[] = [
  { id: 'n1', type: 'signal', title: 'New AI signal: XAU/USD', body: 'A high-confidence BUY setup was generated on the H1 timeframe.', createdAt: new Date(Date.now() - 42 * 60000).toISOString(), read: false },
  { id: 'n2', type: 'signal', title: 'New AI signal: GBP/USD', body: 'Strong multi-timeframe alignment detected. Confidence 87%.', createdAt: new Date(Date.now() - 18 * 60000).toISOString(), read: false },
  { id: 'n3', type: 'analysis', title: 'Weekly market outlook ready', body: 'The AI has published its outlook ahead of US CPI.', createdAt: new Date(Date.now() - 5 * 3.6e6).toISOString(), read: false },
  { id: 'n4', type: 'signal', title: 'EUR/USD signal hit TP1', body: 'Demo signal sig_eurusd_00 reached its first take-profit.', createdAt: new Date(Date.now() - 9 * 3.6e6).toISOString(), read: true },
  { id: 'n5', type: 'account', title: 'Welcome to QuantEdge AI', body: 'Complete your profile to personalise your AI insights.', createdAt: new Date(Date.now() - 50 * 3.6e6).toISOString(), read: true },
  { id: 'n6', type: 'system', title: 'Scheduled maintenance', body: 'Brief maintenance window on Sunday 02:00–02:30 UTC.', createdAt: new Date(Date.now() - 80 * 3.6e6).toISOString(), read: true },
];

export const demoPlans: Plan[] = [
  { id: 'free', name: 'Free', priceLabel: '$0', period: 'forever', features: ['AI signal previews (direction & confidence)', 'Market overview & sentiment', 'Partial AI analysis', 'Watchlist', 'Delayed notifications'] },
  { id: 'premium', name: 'Premium', priceLabel: '$—', period: 'per month', highlight: true, features: ['Full AI signals: entry, SL, TP1–TP3', 'Risk-to-reward on every signal', 'Complete AI market analysis', 'Support & resistance levels', 'Full signal history', 'Real-time alerts'] },
  { id: 'elite', name: 'Elite', priceLabel: '$—', period: 'per month', features: ['Everything in Premium', 'All instruments & timeframes', 'Priority AI analysis queue', 'Advanced news intelligence', 'Priority support'] },
];

export const demoPerformance: PerformanceSummary = {
  verified: false,
  sourceLabel: 'Demonstration data — not verified trading results',
  periodLabel: 'Last 30 days (demo)',
  totalSignals: 48, winRate: 0, avgRR: 0, netPips: 0,
  equityCurve: [0, 12, 8, 25, 31, 27, 44, 52, 49, 61, 70, 66, 79, 88, 84, 96, 104, 99, 112, 121, 118, 130, 138, 133, 146, 155, 151, 163, 170, 176],
  byPair: [
    { pair: 'XAU/USD', winRate: 0, signals: 9 }, { pair: 'GBP/USD', winRate: 0, signals: 10 }, { pair: 'EUR/USD', winRate: 0, signals: 11 },
    { pair: 'USD/JPY', winRate: 0, signals: 7 }, { pair: 'GBP/JPY', winRate: 0, signals: 6 }, { pair: 'BTC/USD', winRate: 0, signals: 5 },
  ],
};
// Illustrative metrics (clearly labelled demo in UI)
demoPerformance.winRate = 64.6; demoPerformance.avgRR = 1.9; demoPerformance.netPips = 1176;
demoPerformance.byPair = demoPerformance.byPair.map((b, i) => ({ ...b, winRate: [71, 68, 61, 63, 58, 55][i] }));
