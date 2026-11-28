import { Link } from 'react-router-dom';
import { Brain, Clock, Crown, Gauge, Sparkles, Target, TrendingUp, ShieldAlert, ArrowRight, Activity } from 'lucide-react';
import { cn } from '@/utils/cn';
import { formatPrice, timeAgo } from '@/utils/format';
import { isUnlocked, type Signal, type SignalUnlocked } from '@/types';
import { Badge, Button, ConfidenceRing, DemoBadge, DirectionBadge, PairIcon, ProgressBar, StatusBadge } from '@/components/ui';
import { LockedTextBlock, LockedValue, PremiumBadge } from '@/components/premium/Locked';
import { useAccess } from '@/context/AccessContext';

/* ========================================================================
 * FLAGSHIP: AI MARKET INTELLIGENCE CARD
 * ======================================================================== */
export function AIIntelligenceCard({ signal, className }: { signal: Signal; className?: string }) {
  const { openUpgrade } = useAccess();
  const unlocked = isUnlocked(signal);
  const unlock = () => openUpgrade(`Unlock the full ${signal.pair} signal — entry, stop loss, three take-profit targets and the complete AI reasoning.`);
  const buy = signal.direction === 'BUY';

  return (
    <article className={cn('border-gradient relative overflow-hidden rounded-3xl bg-gradient-to-b from-ink-800/90 to-ink-900/95 shadow-[0_30px_80px_-30px_rgba(31,139,255,.45)]', className)}>
      {/* ambient glows */}
      <div className="pointer-events-none absolute -left-24 -top-24 h-72 w-72 rounded-full bg-electric-500/20 blur-3xl" />
      <div className={cn('pointer-events-none absolute -right-20 top-40 h-72 w-72 animate-glow rounded-full blur-3xl', unlocked ? 'bg-bull/10' : 'bg-amber-400/15')} />
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-40 [mask-image:linear-gradient(to_bottom,black,transparent_70%)]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 animate-scan bg-gradient-to-b from-transparent via-electric-400/[.07] to-transparent" />

      <div className="relative p-5 sm:p-7">
        {/* header */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-electric-400 opacity-75" /><span className="relative inline-flex h-2 w-2 rounded-full bg-electric-400" /></span>
            <span className="font-display text-[11px] font-bold tracking-[.22em] text-electric-300">AI MARKET INTELLIGENCE</span>
          </div>
          <div className="flex items-center gap-2">
            <DemoBadge />
            {unlocked ? <Badge tone="bull"><Sparkles className="h-3 w-3" /> UNLOCKED</Badge> : <PremiumBadge />}
          </div>
        </div>

        {/* pair + direction */}
        <div className="mt-5 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <PairIcon pair={signal.pair} size={52} />
            <div>
              <h3 className="font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">{signal.pair}</h3>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                <Badge>{signal.timeframe}</Badge><StatusBadge s={signal.status} />
                <span className="inline-flex items-center gap-1"><Clock className="h-3 w-3" />{timeAgo(signal.createdAt)}</span>
              </div>
            </div>
          </div>
          <ConfidenceRing value={signal.confidence} size={76} />
        </div>

        {/* visible metrics */}
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3">
          <div className={cn('rounded-2xl p-4 ring-1 ring-inset', buy ? 'bg-bull/[.07] ring-bull/25' : 'bg-bear/[.07] ring-bear/25')}>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Market direction</p>
            <p className={cn('mt-1 flex items-center gap-1.5 font-display text-2xl font-bold', buy ? 'text-bull' : 'text-bear')}>{buy ? '▲' : '▼'} {signal.direction}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">{buy ? 'Bullish bias' : 'Bearish bias'}</p>
          </div>
          <div className="rounded-2xl bg-white/[.03] p-4 ring-1 ring-inset ring-white/10">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">AI confidence</p>
            <p className="num mt-1 text-2xl font-bold text-white">{signal.confidence}<span className="text-base text-slate-400">%</span></p>
            <ProgressBar value={signal.confidence} className="mt-2" tone={signal.confidence >= 80 ? 'bull' : 'blue'} />
          </div>
          <div className="col-span-2 rounded-2xl bg-white/[.03] p-4 ring-1 ring-inset ring-white/10 sm:col-span-1">
            <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Market price</p>
            <p className="num mt-1 text-2xl font-bold text-white">{formatPrice(signal.pair, signal.marketPrice)}</p>
            <p className="mt-0.5 text-[11px] text-slate-400">Trend strength: <span className="text-electric-300">{signal.trendStrength}</span></p>
          </div>
        </div>

        {/* trend analysis */}
        <section className="mt-6">
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400"><TrendingUp className="h-3.5 w-3.5 text-electric-400" /> Trend analysis</h4>
          {unlocked ? <p className="text-sm leading-relaxed text-slate-300">{signal.trendAnalysis}</p> : <LockedTextBlock preview={signal.trendPreview} lines={3} onUnlock={unlock} />}
        </section>

        {/* trade levels */}
        <section className="relative mt-6">
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400"><Target className="h-3.5 w-3.5 text-electric-400" /> Trade levels</h4>
          {unlocked ? <UnlockedLevels s={signal} /> : (
            <div className="relative">
              <div className="pointer-events-none absolute inset-0 -m-2 rounded-3xl bg-gradient-to-r from-amber-400/10 via-electric-500/10 to-amber-400/10 blur-xl" />
              <div className="relative grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                <LockedValue label="Entry price" seed={signal.id} onUnlock={unlock} accent="blue" />
                <LockedValue label="Stop loss" seed={signal.id + 's'} onUnlock={unlock} accent="bear" />
                <LockedValue label="Risk : reward" seed={signal.id + 'r'} onUnlock={unlock} />
                {Array.from({ length: signal.takeProfitCount }).map((_, i) => (
                  <LockedValue key={i} label={`Take profit ${i + 1}`} seed={signal.id + i} onUnlock={unlock} accent="bull" />
                ))}
              </div>
            </div>
          )}
        </section>

        {/* AI explanation */}
        <section className="mt-6">
          <h4 className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400"><Brain className="h-3.5 w-3.5 text-electric-400" /> AI explanation</h4>
          {unlocked ? <p className="text-sm leading-relaxed text-slate-300">{signal.explanation}</p> : <LockedTextBlock preview={signal.explanationPreview} lines={4} onUnlock={unlock} />}
        </section>

        {/* CTA */}
        {!unlocked && (
          <div className="relative mt-7 overflow-hidden rounded-2xl bg-gradient-to-r from-amber-500/10 via-ink-900 to-electric-600/15 p-5 text-center ring-1 ring-amber-400/25">
            <div className="pointer-events-none absolute left-1/2 top-0 h-24 w-64 -translate-x-1/2 animate-glow rounded-full bg-amber-400/20 blur-3xl" />
            <p className="relative font-display text-lg font-bold text-white">Unlock the full power of <span className="text-gradient-gold">AI trading intelligence.</span></p>
            <p className="relative mx-auto mt-1 max-w-md text-xs text-slate-400">Your next trading opportunity is waiting. Subscribe to access complete AI analysis, entry prices, stop loss and take profit levels.</p>
            <Button variant="premium" size="lg" className="relative mt-4 w-full sm:w-auto" icon={<Crown className="h-4 w-4" />} onClick={unlock}>UNLOCK FULL SIGNAL</Button>
          </div>
        )}
        <p className="mt-4 text-[10px] leading-relaxed text-slate-500">Demonstration signal for interface preview only. Not financial advice. Trading involves substantial risk of loss.</p>
      </div>
    </article>
  );
}

function UnlockedLevels({ s }: { s: SignalUnlocked }) {
  return (
    <div className="grid gap-4 md:grid-cols-[1fr_200px]">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
        <Level label="Entry price" value={formatPrice(s.pair, s.entry)} tone="blue" />
        <Level label="Stop loss" value={formatPrice(s.pair, s.stopLoss)} tone="bear" />
        <Level label="Risk : reward" value={`1 : ${s.riskReward}`} tone="neutral" />
        {s.takeProfits.map((tp, i) => <Level key={i} label={`Take profit ${i + 1}`} value={formatPrice(s.pair, tp)} tone="bull" />)}
      </div>
      <PriceLadder s={s} />
    </div>
  );
}
function Level({ label, value, tone }: { label: string; value: string; tone: 'blue' | 'bear' | 'bull' | 'neutral' }) {
  return (
    <div className={cn('rounded-xl p-3.5 ring-1 ring-inset', tone === 'blue' && 'bg-electric-500/[.08] ring-electric-500/30', tone === 'bear' && 'bg-bear/[.08] ring-bear/30', tone === 'bull' && 'bg-bull/[.08] ring-bull/30', tone === 'neutral' && 'bg-white/[.04] ring-white/10')}>
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={cn('num mt-1.5 text-lg font-bold', tone === 'blue' && 'text-electric-300', tone === 'bear' && 'text-bear', tone === 'bull' && 'text-bull', tone === 'neutral' && 'text-white')}>{value}</p>
    </div>
  );
}

export function PriceLadder({ s }: { s: SignalUnlocked }) {
  const pts = [...s.takeProfits.map((v, i) => ({ v, l: `TP${i + 1}`, c: '#22d3a0' })), { v: s.entry, l: 'Entry', c: '#4aa8ff' }, { v: s.stopLoss, l: 'SL', c: '#ff4d6d' }, { v: s.marketPrice, l: 'Mkt', c: '#e2e8f0' }];
  const min = Math.min(...pts.map((p) => p.v)), max = Math.max(...pts.map((p) => p.v));
  const pos = (v: number) => 100 - ((v - min) / (max - min || 1)) * 100;
  return (
    <div className="relative h-56 rounded-xl bg-white/[.02] p-3 ring-1 ring-white/5" aria-label="Price ladder">
      <div className="absolute bottom-3 left-12 top-3 w-1 rounded-full bg-gradient-to-b from-bull/60 via-electric-500/60 to-bear/60" />
      <div className="absolute inset-x-3 bottom-3 top-3">
        {pts.map((p) => (
          <div key={p.l} className="absolute left-0 right-0 flex -translate-y-1/2 items-center gap-2" style={{ top: `${pos(p.v)}%` }}>
            <span className="w-8 text-right text-[10px] font-bold" style={{ color: p.c }}>{p.l}</span>
            <span className="h-2.5 w-2.5 rounded-full ring-2 ring-ink-900" style={{ background: p.c }} />
            <span className="num text-[11px] text-slate-300">{formatPrice(s.pair, p.v)}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ========================================================================
 * COMPACT SIGNAL CARD (signals grid)
 * ======================================================================== */
export function SignalCard({ signal }: { signal: Signal }) {
  const { openUpgrade } = useAccess();
  const u = isUnlocked(signal);
  const unlock = () => openUpgrade(`Unlock entry, stop loss and take-profit levels for ${signal.pair}.`);
  return (
    <article className="glass group relative flex flex-col overflow-hidden rounded-2xl p-4 transition hover:-translate-y-0.5 hover:shadow-[0_20px_50px_-20px_rgba(31,139,255,.5)] sm:p-5">
      <div className={cn('pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-3xl', signal.direction === 'BUY' ? 'bg-bull/10' : 'bg-bear/10')} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <PairIcon pair={signal.pair} size={42} />
          <div>
            <p className="font-display text-lg font-bold text-white">{signal.pair}</p>
            <p className="flex items-center gap-1 text-[11px] text-slate-400"><Clock className="h-3 w-3" /> {timeAgo(signal.createdAt)} · {signal.timeframe}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <DirectionBadge d={signal.direction} />
          <StatusBadge s={signal.status} />
        </div>
      </div>

      <div className="relative mt-4 grid grid-cols-3 gap-2 text-center">
        <div className="rounded-xl bg-white/[.03] p-2 ring-1 ring-white/5">
          <p className="text-[9px] uppercase tracking-wider text-slate-500">Market</p>
          <p className="num mt-0.5 text-sm font-semibold text-white">{formatPrice(signal.pair, signal.marketPrice)}</p>
        </div>
        <div className="rounded-xl bg-white/[.03] p-2 ring-1 ring-white/5">
          <p className="flex items-center justify-center gap-1 text-[9px] uppercase tracking-wider text-slate-500"><Gauge className="h-2.5 w-2.5" />Conf.</p>
          <p className="num mt-0.5 text-sm font-semibold text-white">{signal.confidence}%</p>
        </div>
        <div className="rounded-xl bg-white/[.03] p-2 ring-1 ring-white/5">
          <p className="text-[9px] uppercase tracking-wider text-slate-500">R : R</p>
          {u ? <p className="num mt-0.5 text-sm font-semibold text-white">1:{signal.riskReward}</p> : <p aria-label="locked" className="num mt-0.5 select-none text-sm font-semibold text-white blur-[5px]">1:8.8</p>}
        </div>
      </div>

      <div className="relative mt-3 grid grid-cols-2 gap-2">
        {u ? (
          <>
            <MiniLevel label="Entry" value={formatPrice(signal.pair, signal.entry)} tone="text-electric-300" />
            <MiniLevel label="Stop loss" value={formatPrice(signal.pair, signal.stopLoss)} tone="text-bear" />
            {signal.takeProfits.map((tp, i) => <MiniLevel key={i} label={`TP${i + 1}`} value={formatPrice(signal.pair, tp)} tone="text-bull" />)}
          </>
        ) : (
          <>
            <LockedValue size="sm" label="Entry" seed={signal.id} onUnlock={unlock} accent="blue" />
            <LockedValue size="sm" label="Stop loss" seed={signal.id + 's'} onUnlock={unlock} accent="bear" />
            {Array.from({ length: signal.takeProfitCount }).map((_, i) => <LockedValue key={i} size="sm" label={`TP${i + 1}`} seed={signal.id + i} onUnlock={unlock} accent="bull" />)}
          </>
        )}
      </div>

      <div className="relative mt-4 flex items-center gap-2 pt-1">
        <Link to={`/signals/${signal.id}`} className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-xl bg-white/5 text-xs font-semibold text-slate-200 ring-1 ring-white/10 transition hover:bg-white/10">
          <Activity className="h-3.5 w-3.5" /> View analysis <ArrowRight className="h-3.5 w-3.5 transition group-hover:translate-x-0.5" />
        </Link>
        {!u && <Button variant="premium" size="sm" className="h-9" onClick={unlock} icon={<Crown className="h-3.5 w-3.5" />}>Unlock</Button>}
      </div>
    </article>
  );
}
function MiniLevel({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-xl bg-white/[.03] p-2.5 ring-1 ring-white/5">
      <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</p>
      <p className={cn('num mt-1 text-sm font-bold', tone)}>{value}</p>
    </div>
  );
}

/* Small row used in "Recent signals" lists */
export function SignalRow({ signal }: { signal: Signal }) {
  return (
    <Link to={`/signals/${signal.id}`} className="flex items-center gap-3 rounded-xl p-2.5 transition hover:bg-white/[.04]">
      <PairIcon pair={signal.pair} size={34} />
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2"><span className="font-semibold text-white">{signal.pair}</span><DirectionBadge d={signal.direction} size="sm" /></div>
        <p className="text-[11px] text-slate-500">{timeAgo(signal.createdAt)} · {signal.timeframe}</p>
      </div>
      <div className="text-right">
        <p className="num text-sm font-semibold text-white">{signal.confidence}%</p>
        {isUnlocked(signal) ? <p className="num text-[11px] text-electric-300">@ {formatPrice(signal.pair, signal.entry)}</p> : <p className="flex items-center justify-end gap-1 text-[11px] text-amber-300/80"><ShieldAlert className="h-3 w-3" />Locked</p>}
      </div>
    </Link>
  );
}
