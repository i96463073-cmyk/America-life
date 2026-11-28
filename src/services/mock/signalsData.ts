/* DEMONSTRATION DATA ONLY — illustrative signals, not live or verified results. */
import type { Direction, HistoryRowBase, HistoryRowFull, HistoryRowPreview, Pair, SignalPreview, SignalStatus, SignalUnlocked, Timeframe } from '@/types';
import { BASE } from './marketData';

interface DemoSignalSeed {
  id: string; pair: Pair; direction: Direction; timeframe: Timeframe; confidence: number;
  minutesAgo: number; status: SignalStatus; trendStrength: 'Weak' | 'Moderate' | 'Strong';
  trend: string; explanation: string;
  /** Offsets in "vol units" — used only by the unlocked builder. */
  entryOff: number; slUnits: number; tpUnits: number[];
}

const SEEDS: DemoSignalSeed[] = [
  {
    id: 'sig_gbpusd_01', pair: 'GBP/USD', direction: 'BUY', timeframe: 'H4', confidence: 87, minutesAgo: 18, status: 'Active', trendStrength: 'Strong',
    trend: 'Sterling is printing a clean sequence of higher highs and higher lows on the H4 chart after reclaiming the 50-period EMA. Buyers defended the prior breakout zone twice during the Asian session, and momentum oscillators have reset from overbought without breaking structure. The model identifies a continuation pattern with liquidity resting above the weekly high, targeting a measured move once the London session confirms volume expansion.',
    explanation: 'The AI ensemble combines order-flow imbalance, multi-timeframe trend alignment and macro sentiment. UK services PMI surprised to the upside while US yields softened, widening the rate-expectation spread in favour of GBP. Positioning data shows speculative shorts still elevated, creating fuel for a squeeze. The invalidation level sits below the most recent swing low where the bullish structure would be broken. Partial profits are recommended at the first target, with the stop moved to break-even.',
    entryOff: -0.15, slUnits: 1.6, tpUnits: [1.4, 2.6, 4.1],
  },
  {
    id: 'sig_xauusd_01', pair: 'XAU/USD', direction: 'BUY', timeframe: 'H1', confidence: 91, minutesAgo: 42, status: 'Active', trendStrength: 'Strong',
    trend: 'Gold continues to respect an ascending channel that has held since the start of the month. A bullish engulfing candle formed precisely at the channel midline, and the 20/50 EMA crossover remains intact. Safe-haven flows are building into the US CPI release, and the model sees asymmetric upside towards the upper channel boundary with clear invalidation beneath the session low.',
    explanation: 'Central bank accumulation and declining real yields remain the dominant drivers. The model weights the falling DXY and rising geopolitical risk index as supportive. Volatility-adjusted position sizing is recommended given expected CPI-driven spikes. Scaling out at each take-profit level protects gains if the release surprises hawkishly.',
    entryOff: -0.2, slUnits: 2.0, tpUnits: [1.8, 3.2, 5.0],
  },
  {
    id: 'sig_usdjpy_01', pair: 'USD/JPY', direction: 'SELL', timeframe: 'H4', confidence: 78, minutesAgo: 95, status: 'Active', trendStrength: 'Moderate',
    trend: 'USD/JPY rejected the 152.00 psychological area for the third time, leaving long upper wicks and a bearish divergence on the RSI. The H4 market structure has shifted with a lower high now confirmed, and intervention risk from Japanese authorities caps upside. The model expects a rotation back towards the prior demand zone as yields ease.',
    explanation: 'Verbal intervention rhetoric from the Ministry of Finance has intensified, historically preceding sharp yen rallies. Combined with softer US labour data, the AI assigns elevated probability to a corrective leg. Risk is defined above the triple-top rejection highs.',
    entryOff: 0.1, slUnits: 1.5, tpUnits: [1.3, 2.4, 3.6],
  },
  {
    id: 'sig_eurusd_01', pair: 'EUR/USD', direction: 'BUY', timeframe: 'H1', confidence: 72, minutesAgo: 130, status: 'Pending', trendStrength: 'Moderate',
    trend: 'EUR/USD is compressing inside a symmetrical triangle just above the daily pivot. Volume is contracting into the apex, typically preceding expansion. The model leans bullish because the higher-timeframe trend is up and the pair has absorbed several selling attempts at the lower trendline.',
    explanation: 'This is a pending breakout signal: the order should only trigger if price closes above the triangle resistance. ECB commentary has been less dovish than expected, and Euro-area inflation expectations ticked higher. If the breakout fails, the signal expires automatically.',
    entryOff: 0.35, slUnits: 1.4, tpUnits: [1.2, 2.2, 3.3],
  },
  {
    id: 'sig_gbpjpy_01', pair: 'GBP/JPY', direction: 'SELL', timeframe: 'H4', confidence: 74, minutesAgo: 210, status: 'Active', trendStrength: 'Moderate',
    trend: 'GBP/JPY has stalled beneath a multi-year resistance band with momentum fading across H4 and Daily charts. A rising wedge pattern is nearing completion and the most recent push higher came on declining volume, a classic exhaustion signal. The model forecasts a mean-reversion move towards the 20-day moving average.',
    explanation: 'Cross-yen pairs are vulnerable to risk-off flows and potential BoJ policy normalisation. The AI notes a sharp drop in carry-trade attractiveness as Japanese yields rise. Stops are placed above the wedge highs; targets align with prior consolidation zones.',
    entryOff: 0.12, slUnits: 1.7, tpUnits: [1.5, 2.8, 4.2],
  },
  {
    id: 'sig_btcusd_01', pair: 'BTC/USD', direction: 'BUY', timeframe: 'D1', confidence: 69, minutesAgo: 320, status: 'Active', trendStrength: 'Weak',
    trend: 'Bitcoin is consolidating above its prior all-time-high region, which has now flipped to support. On-chain metrics indicate long-term holder accumulation while exchange reserves continue to fall. The daily structure remains constructive, although momentum is neutral and the model expects a choppy grind before the next impulse.',
    explanation: 'ETF net flows turned positive again this week and funding rates have normalised, reducing liquidation risk. The confidence score is moderate because of macro event risk. A wider stop is used to account for crypto volatility; position sizing should be reduced accordingly.',
    entryOff: -0.3, slUnits: 2.4, tpUnits: [2.0, 3.6, 5.6],
  },
  {
    id: 'sig_eurusd_00', pair: 'EUR/USD', direction: 'SELL', timeframe: 'M15', confidence: 66, minutesAgo: 600, status: 'TP Hit', trendStrength: 'Weak',
    trend: 'Short-term intraday fade from the session high following a liquidity grab above Asian range highs.',
    explanation: 'Scalp setup targeting the session VWAP after a stop-run. Closed at target one.',
    entryOff: 0.4, slUnits: 1.0, tpUnits: [1.0, 1.8, 2.6],
  },
];

function decimals(pair: Pair) {
  return pair.includes('JPY') ? 3 : pair === 'XAU/USD' ? 2 : pair === 'BTC/USD' ? 1 : 5;
}
const round = (pair: Pair, v: number) => Number(v.toFixed(decimals(pair)));

/** Server-side style truncation: only the first N characters ever leave the "server". */
function truncate(text: string, chars: number) {
  if (text.length <= chars) return text;
  const cut = text.slice(0, chars);
  return cut.slice(0, cut.lastIndexOf(' ')) + '…';
}

/**
 * PREVIEW builder — intentionally has NO access to entry/SL/TP math.
 * This mirrors what /api/signals/preview must do on the real backend.
 */
export function buildPreviewSignals(priceOf: (p: Pair) => number): SignalPreview[] {
  return SEEDS.map((s) => ({
    access: 'preview',
    id: s.id, pair: s.pair, direction: s.direction, timeframe: s.timeframe,
    marketPrice: round(s.pair, priceOf(s.pair)), confidence: s.confidence,
    createdAt: new Date(Date.now() - s.minutesAgo * 60000).toISOString(),
    status: s.status, trendStrength: s.trendStrength,
    trendPreview: truncate(s.trend, 150),
    explanationPreview: truncate(s.explanation, 120),
    takeProfitCount: s.tpUnits.length,
  }));
}

/**
 * UNLOCKED builder — only invoked by the mock handler AFTER the
 * entitlement check passes (mirrors server-side authorization).
 */
export function buildUnlockedSignals(priceOf: (p: Pair) => number): SignalUnlocked[] {
  return SEEDS.map((s) => {
    const v = BASE[s.pair].vol;
    const dir = s.direction === 'BUY' ? 1 : -1;
    const entry = BASE[s.pair].price + s.entryOff * v;
    const sl = entry - dir * s.slUnits * v;
    const tps = s.tpUnits.map((u) => round(s.pair, entry + dir * u * v));
    const rr = (s.tpUnits[s.tpUnits.length - 1] / s.slUnits);
    return {
      access: 'full',
      id: s.id, pair: s.pair, direction: s.direction, timeframe: s.timeframe,
      marketPrice: round(s.pair, priceOf(s.pair)), confidence: s.confidence,
      createdAt: new Date(Date.now() - s.minutesAgo * 60000).toISOString(),
      status: s.status, trendStrength: s.trendStrength,
      trendPreview: truncate(s.trend, 150), explanationPreview: truncate(s.explanation, 120),
      entry: round(s.pair, entry), stopLoss: round(s.pair, sl), takeProfits: tps,
      riskReward: Number(rr.toFixed(2)), trendAnalysis: s.trend, explanation: s.explanation,
    };
  });
}

/* ------------- History (closed demo signals) ------------- */

const HIST: { pair: Pair; d: Direction; st: SignalStatus; pips: number; h: number; tf: Timeframe }[] = [
  { pair: 'GBP/USD', d: 'BUY', st: 'TP Hit', pips: 64, h: 20, tf: 'H4' },
  { pair: 'XAU/USD', d: 'BUY', st: 'TP Hit', pips: 182, h: 30, tf: 'H1' },
  { pair: 'EUR/USD', d: 'SELL', st: 'SL Hit', pips: -28, h: 44, tf: 'H1' },
  { pair: 'USD/JPY', d: 'SELL', st: 'TP Hit', pips: 51, h: 52, tf: 'H4' },
  { pair: 'BTC/USD', d: 'BUY', st: 'Closed', pips: 410, h: 70, tf: 'D1' },
  { pair: 'GBP/JPY', d: 'BUY', st: 'SL Hit', pips: -45, h: 80, tf: 'H4' },
  { pair: 'EUR/USD', d: 'BUY', st: 'TP Hit', pips: 37, h: 96, tf: 'M15' },
  { pair: 'XAU/USD', d: 'SELL', st: 'TP Hit', pips: 120, h: 110, tf: 'H1' },
  { pair: 'GBP/USD', d: 'SELL', st: 'Expired', pips: 0, h: 130, tf: 'H1' },
  { pair: 'USD/JPY', d: 'BUY', st: 'TP Hit', pips: 42, h: 150, tf: 'H4' },
  { pair: 'GBP/JPY', d: 'SELL', st: 'TP Hit', pips: 88, h: 170, tf: 'H4' },
  { pair: 'BTC/USD', d: 'SELL', st: 'SL Hit', pips: -260, h: 200, tf: 'H4' },
  { pair: 'EUR/USD', d: 'SELL', st: 'TP Hit', pips: 31, h: 230, tf: 'H1' },
  { pair: 'XAU/USD', d: 'BUY', st: 'Closed', pips: 66, h: 260, tf: 'H4' },
];

export function buildHistory(full: boolean): (HistoryRowFull | HistoryRowPreview)[] {
  return HIST.map((r, i) => {
    const base: HistoryRowBase = {
      id: `hist_${i}`, pair: r.pair, direction: r.d, status: r.st, pips: r.pips, timeframe: r.tf,
      openedAt: new Date(Date.now() - r.h * 3.6e6).toISOString(),
      closedAt: new Date(Date.now() - (r.h - 6) * 3.6e6).toISOString(),
    };
    if (!full) return { ...base, access: 'preview' as const };
    const v = BASE[r.pair].vol;
    const entry = BASE[r.pair].price + ((i % 5) - 2) * v * 0.8;
    const pipSize = r.pair.includes('JPY') ? 0.01 : r.pair === 'XAU/USD' ? 0.1 : r.pair === 'BTC/USD' ? 1 : 0.0001;
    const exit = entry + (r.d === 'BUY' ? 1 : -1) * r.pips * pipSize;
    return { ...base, access: 'full' as const, entry: round(r.pair, entry), exit: round(r.pair, exit) };
  });
}
