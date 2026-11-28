import { Link } from 'react-router-dom';
import { ArrowRight, Brain, Lock, ShieldCheck, Sparkles, Zap, LineChart, BellRing, Cpu } from 'lucide-react';
import { Logo } from '@/components/layout/Logo';
import { AIIntelligenceCard } from '@/components/signals/SignalCards';
import { Button, PairIcon } from '@/components/ui';
import { Sparkline } from '@/components/charts';
import { PAIRS, type SignalPreview } from '@/types';
import { useMarketOverview } from '@/hooks/useData';
import { formatPct, formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';

// Public teaser uses PREVIEW shape only — no locked values exist here.
const TEASER: SignalPreview = {
  access: 'preview', id: 'teaser_gbpusd', pair: 'GBP/USD', direction: 'BUY', timeframe: 'H4', marketPrice: 1.2718, confidence: 87,
  createdAt: new Date(Date.now() - 18 * 60000).toISOString(), status: 'Active', trendStrength: 'Strong', takeProfitCount: 3,
  trendPreview: 'Sterling is printing a clean sequence of higher highs and higher lows on the H4 chart after reclaiming the 50-period EMA. Buyers defended…',
  explanationPreview: 'The AI ensemble combines order-flow imbalance, multi-timeframe trend alignment and macro sentiment. UK services PMI…',
};

export default function LandingPage() {
  const { data } = useMarketOverview(5000);
  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <div className="grid-bg pointer-events-none absolute inset-x-0 top-0 h-[900px] opacity-50 [mask-image:radial-gradient(ellipse_at_top,black,transparent_70%)]" />
      <header className="relative z-10 mx-auto flex max-w-7xl items-center justify-between px-4 py-5 sm:px-6">
        <Logo />
        <div className="flex items-center gap-2">
          <Link to="/login" className="rounded-xl px-3 py-2 text-sm font-semibold text-slate-300 hover:text-white">Sign in</Link>
          <Link to="/register"><Button size="sm">Get started</Button></Link>
        </div>
      </header>

      {/* ticker */}
      <div className="relative z-10 overflow-hidden border-y border-white/5 bg-ink-900/50 py-2.5 backdrop-blur">
        <div className="flex w-max animate-ticker gap-10">
          {[0, 1].map((k) => (
            <div key={k} className="flex gap-10">
              {(data?.quotes ?? []).map((q) => (
                <div key={q.pair + k} className="flex items-center gap-2 text-xs">
                  <span className="font-semibold text-slate-300">{q.pair}</span>
                  <span className="num text-white">{formatPrice(q.pair, q.price)}</span>
                  <span className={cn('num', q.changePct >= 0 ? 'text-bull' : 'text-bear')}>{formatPct(q.changePct)}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>

      <section className="relative z-10 mx-auto grid max-w-7xl items-center gap-12 px-4 pb-16 pt-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:pt-20">
        <div className="pointer-events-none absolute left-0 top-20 h-96 w-96 animate-glow rounded-full bg-electric-600/20 blur-3xl" />
        <div className="relative">
          <span className="inline-flex items-center gap-2 rounded-full bg-electric-500/10 px-3 py-1 text-xs font-semibold text-electric-300 ring-1 ring-electric-500/30">
            <Cpu className="h-3.5 w-3.5" /> Multi-model AI market intelligence
          </span>
          <h1 className="mt-5 font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
            <span className="text-gradient">Trade with institutional-grade</span><br /><span className="text-white">AI intelligence.</span>
          </h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-400 sm:text-lg">
            AI-generated signals, market structure analysis and sentiment for Forex, Gold and Bitcoin — with precise entries, stop losses and multi-target take profits for premium members.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <Link to="/register"><Button size="lg" className="w-full sm:w-auto" icon={<Sparkles className="h-4 w-4" />}>Start free — see AI previews</Button></Link>
            <Link to="/login"><Button size="lg" variant="secondary" className="w-full sm:w-auto">Sign in <ArrowRight className="h-4 w-4" /></Button></Link>
          </div>
          <div className="mt-8 flex flex-wrap gap-2">
            {PAIRS.map((p) => <span key={p} className="flex items-center gap-2 rounded-full bg-white/[.03] py-1 pl-1 pr-3 text-xs text-slate-300 ring-1 ring-white/10"><PairIcon pair={p} size={22} />{p}</span>)}
          </div>
        </div>
        <div className="relative">
          <AIIntelligenceCard signal={TEASER} />
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-4 py-16 sm:px-6">
        <h2 className="text-center font-display text-3xl font-bold text-white">An AI desk working for you, 24/5</h2>
        <p className="mx-auto mt-2 max-w-xl text-center text-slate-400">Every signal is backed by a transparent breakdown of trend, structure, indicators and macro context.</p>
        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { i: Zap, t: 'Precision signals', d: 'Entry, stop loss and up to three take-profit targets per setup.' },
            { i: Brain, t: 'Explainable AI', d: 'Understand why the model took a position — not just what.' },
            { i: LineChart, t: 'Market structure', d: 'Support, resistance, price action and technical confluence.' },
            { i: BellRing, t: 'Real-time alerts', d: 'Get notified the moment a high-confidence setup appears.' },
          ].map((f) => (
            <div key={f.t} className="glass rounded-2xl p-5 transition hover:-translate-y-1">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-electric-500/10 text-electric-400 ring-1 ring-electric-500/25"><f.i className="h-5 w-5" /></div>
              <p className="mt-4 font-semibold text-white">{f.t}</p>
              <p className="mt-1 text-sm text-slate-400">{f.d}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="relative z-10 mx-auto max-w-7xl px-4 pb-16 sm:px-6">
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {(data?.quotes ?? []).map((q) => (
            <div key={q.pair} className="glass flex items-center gap-4 rounded-2xl p-4">
              <PairIcon pair={q.pair} size={38} />
              <div className="min-w-0 flex-1"><p className="font-semibold text-white">{q.pair}</p><p className="num text-sm text-slate-300">{formatPrice(q.pair, q.price)}</p></div>
              <div className="w-24"><Sparkline data={q.sparkline} height={32} /></div>
            </div>
          ))}
        </div>
        <p className="mt-3 text-center text-[11px] text-slate-500">Demonstration market data shown until the live data backend is connected.</p>
      </section>

      <section className="relative z-10 mx-auto max-w-4xl px-4 pb-20 sm:px-6">
        <div className="border-gradient relative overflow-hidden rounded-3xl bg-gradient-to-br from-electric-600/15 via-ink-900 to-amber-500/10 p-8 text-center sm:p-12">
          <div className="pointer-events-none absolute left-1/2 top-0 h-40 w-80 -translate-x-1/2 animate-glow rounded-full bg-electric-500/25 blur-3xl" />
          <Lock className="relative mx-auto h-8 w-8 text-amber-300" />
          <h2 className="relative mt-4 font-display text-3xl font-bold text-white">Your next trading opportunity is waiting.</h2>
          <p className="relative mx-auto mt-3 max-w-lg text-slate-400">Create a free account to see AI previews today. Upgrade to unlock entry prices, stop losses and take-profit levels.</p>
          <Link to="/register" className="relative mt-7 inline-block"><Button size="lg" variant="premium">CREATE FREE ACCOUNT</Button></Link>
          <p className="relative mt-5 flex items-center justify-center gap-1.5 text-xs text-slate-500"><ShieldCheck className="h-3.5 w-3.5" /> Premium data is delivered only after server-side subscription verification.</p>
        </div>
      </section>

      <footer className="relative z-10 border-t border-white/5 px-4 py-8 text-center text-[11px] leading-relaxed text-slate-500 sm:px-6">
        <p className="mx-auto max-w-3xl"><b className="text-slate-400">Risk disclosure:</b> Trading foreign exchange, commodities and cryptocurrencies on margin carries a high level of risk and may not be suitable for all investors. AI-generated signals are informational and do not constitute financial advice. Past or demonstration performance is not indicative of future results.</p>
        <p className="mt-3">© {new Date().getFullYear()} QuantEdge AI</p>
      </footer>
    </div>
  );
}
