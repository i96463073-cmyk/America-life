import { Link } from 'react-router-dom';
import { Activity, CalendarClock, Crown, Gauge, ShieldCheck, Sparkles, TrendingUp, AlertTriangle, BadgeCheck } from 'lucide-react';
import type { MarketOverview, MarketQuote, PerformanceSummary } from '@/types';
import { AreaChart, SentimentGauge, Sparkline } from '@/components/charts';
import { Badge, Button, Card, DemoBadge, PairIcon, ProgressBar, SectionHeader, Skeleton, ErrorState } from '@/components/ui';
import { PremiumBadge } from '@/components/premium/Locked';
import { useAccess } from '@/context/AccessContext';
import { formatDate, formatPct, formatPrice, pairSlug } from '@/utils/format';
import { cn } from '@/utils/cn';
import { useAsync } from '@/hooks/useAsync';
import { marketApi } from '@/services/api';

export function QuoteCard({ q, onClick, active }: { q: MarketQuote; onClick?: () => void; active?: boolean }) {
  const up = q.changePct >= 0;
  const Comp = onClick ? 'button' : 'div';
  return (
    <Comp onClick={onClick} className={cn('glass group w-full rounded-2xl p-4 text-left transition hover:-translate-y-0.5', active && 'ring-1 ring-electric-500/60 shadow-[0_0_40px_-12px_rgba(31,139,255,.6)]')}>
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2.5">
          <PairIcon pair={q.pair} size={32} />
          <div className="min-w-0"><p className="truncate text-sm font-semibold text-white">{q.pair}</p><p className="truncate text-[10px] text-slate-500">{q.name}</p></div>
        </div>
        <span className={cn('num rounded-md px-1.5 py-0.5 text-[11px] font-semibold', up ? 'bg-bull/10 text-bull' : 'bg-bear/10 text-bear')}>{formatPct(q.changePct)}</span>
      </div>
      <p className="num mt-3 text-xl font-bold text-white transition-colors">{formatPrice(q.pair, q.price)}</p>
      <div className="mt-2"><Sparkline data={q.sparkline} height={34} /></div>
      <div className="mt-2 flex items-center justify-between text-[10px] text-slate-500">
        <span>H <span className="num text-slate-400">{formatPrice(q.pair, q.high)}</span></span>
        <span>L <span className="num text-slate-400">{formatPrice(q.pair, q.low)}</span></span>
      </div>
    </Comp>
  );
}

export function MarketOverviewGrid({ data, loading, error, onRetry }: { data: MarketOverview | null; loading: boolean; error: unknown; onRetry: () => void }) {
  return (
    <section>
      <SectionHeader title="Market overview" subtitle={data ? `${data.session} · live demo feed` : 'Loading markets…'} icon={<Activity className="h-4 w-4" />}
        action={<Link to="/markets" className="text-xs font-semibold text-electric-300 hover:text-electric-200">All markets →</Link>} />
      {error && !data ? <ErrorState onRetry={onRetry} /> : (
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {loading && !data ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40" />) : data!.quotes.map((q) => (
            <Link key={q.pair} to={`/analysis?pair=${pairSlug(q.pair)}`}><QuoteCard q={q} /></Link>
          ))}
        </div>
      )}
    </section>
  );
}

export function SentimentPanel({ data }: { data: MarketOverview | null }) {
  if (!data) return <Card className="p-5"><Skeleton className="h-64" /></Card>;
  const g = data.globalSentiment;
  return (
    <Card className="p-5">
      <SectionHeader title="Live market sentiment" subtitle="AI-aggregated positioning" icon={<Gauge className="h-4 w-4" />} action={<DemoBadge />} />
      <div className="flex flex-col items-center">
        <SentimentGauge value={g.bullish} size={220} label={`${g.label} · ${g.bullish}% bullish`} />
        <div className="mt-2 grid w-full grid-cols-3 gap-2 text-center">
          <div className="rounded-xl bg-bear/10 p-2 ring-1 ring-bear/20"><p className="num text-lg font-bold text-bear">{g.bearish}%</p><p className="text-[10px] text-slate-400">Bearish</p></div>
          <div className="rounded-xl bg-white/5 p-2 ring-1 ring-white/10"><p className="num text-lg font-bold text-slate-300">{g.neutral}%</p><p className="text-[10px] text-slate-400">Neutral</p></div>
          <div className="rounded-xl bg-bull/10 p-2 ring-1 ring-bull/20"><p className="num text-lg font-bold text-bull">{g.bullish}%</p><p className="text-[10px] text-slate-400">Bullish</p></div>
        </div>
      </div>
      <div className="mt-5 space-y-2.5">
        {data.quotes.map((q) => (
          <div key={q.pair} className="flex items-center gap-3">
            <span className="w-16 text-xs font-medium text-slate-300">{q.pair}</span>
            <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-bear/30">
              <div className="absolute inset-y-0 left-0 rounded-full bg-gradient-to-r from-bull/70 to-bull transition-all duration-700" style={{ width: `${q.sentimentScore}%` }} />
            </div>
            <span className={cn('num w-10 text-right text-xs font-semibold', q.sentimentScore >= 55 ? 'text-bull' : q.sentimentScore <= 45 ? 'text-bear' : 'text-slate-400')}>{q.sentimentScore}%</span>
          </div>
        ))}
      </div>
      <div className="mt-4 flex items-center justify-between rounded-xl bg-white/[.03] px-3 py-2 text-xs ring-1 ring-white/5">
        <span className="text-slate-400">Volatility index</span><span className="num font-semibold text-white">{data.volatilityIndex}</span>
      </div>
    </Card>
  );
}

export function PerformanceCard({ compact }: { compact?: boolean }) {
  const { data, loading, error, reload } = useAsync<PerformanceSummary>(() => marketApi.performance(), []);
  return (
    <Card className="p-5">
      <SectionHeader title="Performance overview" subtitle={data?.periodLabel ?? 'Signal performance'} icon={<TrendingUp className="h-4 w-4" />}
        action={data && (data.verified ? <Badge tone="bull"><BadgeCheck className="h-3 w-3" />Verified</Badge> : <Badge tone="warn"><AlertTriangle className="h-3 w-3" />Unverified demo</Badge>)} />
      {loading ? <Skeleton className="h-56" /> : error || !data ? <ErrorState onRetry={reload} /> : (
        <>
          {!data.verified && (
            <p className="mb-4 rounded-xl bg-orange-500/[.07] px-3 py-2 text-[11px] leading-relaxed text-orange-200/90 ring-1 ring-orange-500/20">
              {data.sourceLabel}. Figures are illustrative placeholders for interface design and must not be interpreted as real or expected returns.
            </p>
          )}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {[['Signals', String(data.totalSignals)], ['Win rate', `${data.winRate}%`], ['Avg R:R', `1:${data.avgRR}`], ['Net pips', `+${data.netPips}`]].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-white/[.03] p-3 ring-1 ring-white/5"><p className="text-[10px] uppercase tracking-wider text-slate-500">{k}</p><p className="num mt-1 text-lg font-bold text-white">{v}</p></div>
            ))}
          </div>
          <div className="mt-4"><AreaChart data={data.equityCurve} height={compact ? 140 : 190} format={(v) => `${v} pips`} labels={data.equityCurve.map((_, i) => `Day ${i + 1}`)} /></div>
          {!compact && (
            <div className="mt-4 space-y-2">
              {data.byPair.map((b) => (
                <div key={b.pair} className="flex items-center gap-3 text-xs">
                  <span className="w-16 font-medium text-slate-300">{b.pair}</span>
                  <ProgressBar value={b.winRate} className="flex-1" />
                  <span className="num w-20 text-right text-slate-400">{b.winRate}% · {b.signals}</span>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </Card>
  );
}

export function SubscriptionStatusCard() {
  const { status, isPremium, daysRemaining, openUpgrade, loading } = useAccess();
  if (loading && !status) return <Card className="p-5"><Skeleton className="h-36" /></Card>;
  return (
    <Card className={cn('overflow-hidden p-5', !isPremium && 'border-gradient')}>
      <div className={cn('pointer-events-none absolute -right-10 -top-10 h-36 w-36 rounded-full blur-3xl', isPremium ? 'bg-bull/15' : 'bg-amber-400/15')} />
      <SectionHeader title="Subscription" subtitle="Plan & access status" icon={<Crown className="h-4 w-4" />} action={isPremium ? <PremiumBadge label={status?.planName.toUpperCase()} /> : <Badge>FREE</Badge>} />
      <div className="relative space-y-3">
        <div className="flex items-center justify-between text-sm"><span className="text-slate-400">Current plan</span><span className="font-semibold text-white">{status?.planName ?? 'Free'}</span></div>
        <div className="flex items-center justify-between text-sm"><span className="text-slate-400">Status</span>
          <span className={cn('inline-flex items-center gap-1.5 font-semibold capitalize', isPremium ? 'text-bull' : 'text-slate-300')}><span className={cn('h-1.5 w-1.5 rounded-full', isPremium ? 'bg-bull' : 'bg-slate-500')} />{status?.state === 'none' ? 'Preview access' : status?.state.replace('_', ' ')}</span>
        </div>
        {isPremium && status?.currentPeriodEnd ? (
          <>
            <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-1.5 text-slate-400"><CalendarClock className="h-3.5 w-3.5" />Renews / expires</span><span className="font-semibold text-white">{formatDate(status.currentPeriodEnd)}</span></div>
            <ProgressBar value={((30 - (daysRemaining ?? 0)) / 30) * 100} tone="bull" />
            <p className="text-[11px] text-slate-500">{daysRemaining} days remaining in current period</p>
          </>
        ) : (
          <>
            <div className="rounded-xl bg-white/[.03] p-3 text-xs text-slate-400 ring-1 ring-white/5">
              <p className="flex items-center gap-1.5"><ShieldCheck className="h-3.5 w-3.5 text-electric-400" />Access: direction, confidence, partial analysis</p>
              <p className="mt-1 flex items-center gap-1.5"><Crown className="h-3.5 w-3.5 text-amber-300" />Locked: entries, SL, TP1–3, R:R, full AI reasoning</p>
            </div>
            <Button variant="premium" className="w-full" icon={<Sparkles className="h-4 w-4" />} onClick={() => openUpgrade()}>Upgrade to Premium</Button>
          </>
        )}
        <Link to="/subscription" className="block text-center text-xs font-semibold text-electric-300 hover:text-electric-200">Manage subscription →</Link>
      </div>
    </Card>
  );
}
