/* =====================================================================
 * Domain types — these define the contract with the future backend.
 * Locked/premium fields are modelled as ABSENT from preview payloads,
 * so the frontend can never accidentally render a value it never got.
 * ===================================================================== */

export type Pair = 'EUR/USD' | 'GBP/USD' | 'GBP/JPY' | 'USD/JPY' | 'XAU/USD' | 'BTC/USD';
export const PAIRS: Pair[] = ['EUR/USD', 'GBP/USD', 'GBP/JPY', 'USD/JPY', 'XAU/USD', 'BTC/USD'];

export type Direction = 'BUY' | 'SELL';
export type Sentiment = 'Bullish' | 'Bearish' | 'Neutral';
export type SignalStatus = 'Active' | 'Pending' | 'TP Hit' | 'SL Hit' | 'Closed' | 'Expired';
export type Timeframe = 'M15' | 'H1' | 'H4' | 'D1';

/* ---------- Market ---------- */
export interface MarketQuote {
  pair: Pair;
  name: string;
  price: number;
  change: number;       // absolute
  changePct: number;    // percent
  high: number;
  low: number;
  sparkline: number[];
  sentiment: Sentiment;
  sentimentScore: number; // 0..100 (bullish %)
}

export interface MarketOverview {
  quotes: MarketQuote[];
  globalSentiment: { bullish: number; bearish: number; neutral: number; label: Sentiment };
  volatilityIndex: number;
  session: string;
  updatedAt: string;
}

export interface Candle { t: number; o: number; h: number; l: number; c: number; v: number }

/* ---------- Signals ---------- */
interface SignalBase {
  id: string;
  pair: Pair;
  direction: Direction;
  timeframe: Timeframe;
  marketPrice: number;
  confidence: number;       // 0..100 — AI model confidence (preview metric)
  createdAt: string;
  status: SignalStatus;
  trendStrength: 'Weak' | 'Moderate' | 'Strong';
  trendPreview: string;     // partial, server-truncated text
  explanationPreview: string; // partial, server-truncated text
}

/** What a FREE customer receives. Note: no entry/SL/TP/RR fields exist. */
export interface SignalPreview extends SignalBase {
  access: 'preview';
  /** Number of take-profit levels the full signal contains (safe metadata). */
  takeProfitCount: number;
}

/** What an ENTITLED customer receives — only from /api/signals/unlocked. */
export interface SignalUnlocked extends SignalBase {
  access: 'full';
  entry: number;
  stopLoss: number;
  takeProfits: number[];
  riskReward: number;
  trendAnalysis: string;
  explanation: string;
  pips?: number;
}

export type Signal = SignalPreview | SignalUnlocked;
export const isUnlocked = (s: Signal): s is SignalUnlocked => s.access === 'full';

/* ---------- Signal history ---------- */
export interface HistoryRowBase {
  id: string; pair: Pair; direction: Direction; status: SignalStatus; openedAt: string; closedAt: string; pips: number; timeframe: Timeframe;
}
/** Entry/exit only present for entitled users (signals.history.full). */
export interface HistoryRowFull extends HistoryRowBase { access: 'full'; entry: number; exit: number }
export interface HistoryRowPreview extends HistoryRowBase { access: 'preview' }
export type HistoryRow = HistoryRowFull | HistoryRowPreview;

/* ---------- Analysis ---------- */
export interface IndicatorReading {
  name: string;
  value: string;
  signal: Sentiment;
  locked?: false;
}
export interface LockedIndicator { name: string; locked: true }

interface AnalysisBase {
  pair: Pair;
  timeframe: Timeframe;
  trend: 'Uptrend' | 'Downtrend' | 'Range';
  sentiment: Sentiment;
  sentimentScore: number;
  confidence: number;
  updatedAt: string;
  marketStructurePreview: string;
  explanationPreview: string;
  newsPreview: { title: string; impact: 'High' | 'Medium' | 'Low'; time: string }[];
}

export interface AnalysisPreview extends AnalysisBase {
  access: 'preview';
  indicators: (IndicatorReading | LockedIndicator)[];
  supportLevelsCount: number;
  resistanceLevelsCount: number;
}

export interface AnalysisFull extends AnalysisBase {
  access: 'full';
  indicators: IndicatorReading[];
  support: number[];
  resistance: number[];
  marketStructure: string;
  priceAction: string;
  newsAnalysis: string;
  explanation: string;
}

export type Analysis = AnalysisPreview | AnalysisFull;

/* ---------- Performance (demo / backend-provided) ---------- */
export interface PerformanceSummary {
  verified: boolean;          // backend must set true only for audited results
  sourceLabel: string;
  periodLabel: string;
  totalSignals: number;
  winRate: number;
  avgRR: number;
  netPips: number;
  equityCurve: number[];
  byPair: { pair: Pair; winRate: number; signals: number }[];
}

/* ---------- Account / subscription ---------- */
export type PlanTier = 'free' | 'premium' | 'elite';
export type SubscriptionState = 'none' | 'active' | 'trialing' | 'past_due' | 'canceled' | 'expired';

/** Server-issued entitlement keys. The backend is the source of truth. */
export type Entitlement =
  | 'signals.full'
  | 'analysis.full'
  | 'signals.history.full'
  | 'alerts.realtime'
  | 'pairs.all';

export interface SubscriptionStatus {
  tier: PlanTier;
  state: SubscriptionState;
  entitlements: Entitlement[];
  currentPeriodEnd: string | null;
  cancelAtPeriodEnd: boolean;
  planName: string;
}

export interface Account {
  id: string;
  name: string;
  email: string;
  avatarInitials: string;
  country: string;
  timezone: string;
  memberSince: string;
  phone?: string;
  experience: 'Beginner' | 'Intermediate' | 'Advanced' | 'Professional';
}

export interface AppNotification {
  id: string;
  type: 'signal' | 'analysis' | 'account' | 'system';
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
}

export interface Plan {
  id: PlanTier;
  name: string;
  priceLabel: string;
  period: string;
  highlight?: boolean;
  features: string[];
}

export interface AuthSession {
  token: string;
  user: Pick<Account, 'id' | 'name' | 'email' | 'avatarInitials'>;
}
