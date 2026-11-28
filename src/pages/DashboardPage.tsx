import { Link } from 'react-router-dom';
import { Bell, Brain, ChevronRight, Clock, Globe2, Settings, Sparkles, User, Zap, Shield, LifeBuoy, Star } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAccess } from '@/context/AccessContext';
import { useAnalysis, useMarketOverview, useSignals } from '@/hooks/useData';
import { useAsync } from '@/hooks/useAsync';
import { accountApi, notificationsApi } from '@/services/api';
import { MarketOverviewGrid, PerformanceCard, SentimentPanel, SubscriptionStatusCard } from '@/components/dashboard/Widgets';
import { AIIntelligenceCard, SignalRow } from '@/components/signals/SignalCards';
import { Badge, Button, Card, ConfidenceRing, EmptyState, ErrorState, LoadingState, SectionHeader, Skeleton } from '@/components/ui';
import { LockedTextBlock, PremiumBadge, UnlockCTA } from '@/components/premium/Locked';
import { formatDate, timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';

function greeting() {
  const h = new Date().getHours();
  return h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { isPremium, openUpgrade } = useAccess();
  const market = useMarketOverview();
  const signals = useSignals();
  const analysis = useAnalysis('GBP/USD');
  const account = useAsync(() => accountApi.get(), []);
  const notifs = useAsync(() => notificationsApi.list(), []);

  const active = (signals.data ?? []).filter((s) => s.status === 'Active' || s.status === 'Pending');
  const featured = [...active].sort((a, b) => b.confidence - a.confidence)[0];

  return (
    <div className="space-y-6">
      {/* Welcome */}
      <section className="relative overflow-hidden rounded-3xl border border-white/5 bg-gradient-to-br from-electric-600/20 via-ink-900/80 to-ink-900/60 p-5 sm:p-7">
        <div className="grid-bg pointer-events-none absolute inset-0 opacity-50 [mask-image:linear-gradient(to_left,black,transparent)]" />
        <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 animate-glow rounded-full bg-electric-500/25 blur-3xl" />
        <div className="relative flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="flex items-center gap-2 text-xs text-electric-300"><Globe2 className="h-3.5 w-3.5" />{market.data?.session ?? 'Markets'} · {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}</p>
            <h1 className="mt-2 font-display text-2xl font-bold text-white sm:text-3xl">{greeting()}, {user?.name.split(' ')[0]}</h1>
            <p className="mt-1 max-w-lg text-sm text-slate-400">
              The AI is tracking <b className="text-white">{active.length || '—'} active setups</b> across 6 instruments.
              {!isPremium && ' Upgrade to see exact entries and targets.'}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link to="/signals"><Button icon={<Zap className="h-4 w-4" />}>View signals</Button></Link>
            <Link to="/analysis"><Button variant="secondary" icon={<Brain className="h-4 w-4" />}>AI analysis</Button></Link>
            {!isPremium && <Button variant="premium" icon={<Sparkles className="h-4 w-4" />} onClick={() => openUpgrade()}>Unlock</Button>}
          </div>
        </div>
      </section>

      <MarketOverviewGrid data={market.data} loading={market.loading} error={market.error} onRetry={market.reload} />

      {/* Featured AI intelligence + side panels */}
      <div className="grid gap-6 xl:grid-cols-[1.45fr_1fr]">
        <div>
          <SectionHeader title="Top AI opportunity" subtitle="Highest-confidence active setup" icon={<Sparkles className="h-4 w-4" />} action={<Link to="/signals" className="text-xs font-semibold text-electric-300">All signals →</Link>} />
          {signals.loading && !signals.data ? <Skeleton className="h-[640px] rounded-3xl" /> : signals.error ? <ErrorState message={signals.error.message} onRetry={signals.reload} /> : featured ? <AIIntelligenceCard signal={featured} /> : <EmptyState title="No active signals" message="The AI hasn't published any active setups yet. You'll be notified when one appears." />}
        </div>
        <div className="space-y-6">
          <SentimentPanel data={market.data} />
          <SubscriptionStatusCard />
        </div>
      </div>

      {/* AI analysis + recent signals */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="p-5">
          <SectionHeader title="AI market analysis" subtitle="GBP/USD · H4" icon={<Brain className="h-4 w-4" />} action={<Link to="/analysis?pair=gbp-usd" className="text-xs font-semibold text-electric-300">Full analysis →</Link>} />
          {analysis.loading && !analysis.data ? <LoadingState rows={3} /> : analysis.error || !analysis.data ? <ErrorState onRetry={analysis.reload} /> : (
            <div>
              <div className="flex items-center gap-4">
                <ConfidenceRing value={analysis.data.confidence} size={68} />
                <div className="grid flex-1 grid-cols-2 gap-2">
                  <div className="rounded-xl bg-white/[.03] p-2.5 ring-1 ring-white/5"><p className="text-[10px] uppercase tracking-wider text-slate-500">Trend</p><p className="mt-0.5 font-semibold text-white">{analysis.data.trend}</p></div>
                  <div className="rounded-xl bg-white/[.03] p-2.5 ring-1 ring-white/5"><p className="text-[10px] uppercase tracking-wider text-slate-500">Sentiment</p><p className={cn('mt-0.5 font-semibold', analysis.data.sentiment === 'Bullish' ? 'text-bull' : analysis.data.sentiment === 'Bearish' ? 'text-bear' : 'text-slate-300')}>{analysis.data.sentiment}</p></div>
                </div>
              </div>
              <div className="mt-4">
                {analysis.data.access === 'full' ? <p className="text-sm leading-relaxed text-slate-300">{analysis.data.explanation}</p> : <LockedTextBlock preview={analysis.data.explanationPreview} lines={3} onUnlock={() => openUpgrade()} />}
              </div>
            </div>
          )}
        </Card>
        <Card className="p-5">
          <SectionHeader title="Recent signals" subtitle="Latest AI-generated setups" icon={<Clock className="h-4 w-4" />} action={<Link to="/history" className="text-xs font-semibold text-electric-300">History →</Link>} />
          {signals.loading && !signals.data ? <LoadingState rows={4} /> : (signals.data ?? []).length === 0 ? <EmptyState title="No signals yet" /> : (
            <div className="-mx-2 divide-y divide-white/5">{(signals.data ?? []).slice(0, 5).map((s) => <SignalRow key={s.id} signal={s} />)}</div>
          )}
        </Card>
      </div>

      {!isPremium && <UnlockCTA />}

      {/* Performance + profile + notifications */}
      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <PerformanceCard compact />
        <div className="space-y-6">
          <Card className="p-5">
            <SectionHeader title="Account profile" icon={<User className="h-4 w-4" />} action={<Link to="/profile" className="text-xs font-semibold text-electric-300">Edit →</Link>} />
            {account.loading ? <Skeleton className="h-20" /> : account.data && (
              <div className="flex items-center gap-4">
                <div className="grid h-14 w-14 place-items-center rounded-2xl bg-gradient-to-br from-electric-400 to-electric-700 text-lg font-bold text-white">{user?.avatarInitials}</div>
                <div className="min-w-0 flex-1">
                  <p className="flex items-center gap-2 truncate font-semibold text-white">{account.data.name} {isPremium ? <PremiumBadge /> : <Badge>FREE</Badge>}</p>
                  <p className="truncate text-xs text-slate-400">{account.data.email}</p>
                  <p className="mt-0.5 text-[11px] text-slate-500">Member since {formatDate(account.data.memberSince)} · {account.data.experience}</p>
                </div>
              </div>
            )}
          </Card>
          <Card className="p-5">
            <SectionHeader title="Notifications" icon={<Bell className="h-4 w-4" />} action={<Link to="/notifications" className="text-xs font-semibold text-electric-300">View all →</Link>} />
            {notifs.loading ? <LoadingState rows={2} /> : (
              <ul className="space-y-1">
                {(notifs.data ?? []).slice(0, 3).map((n) => (
                  <li key={n.id} className="flex items-start gap-3 rounded-xl p-2">
                    <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-slate-600' : 'bg-electric-400 shadow-[0_0_8px_#4aa8ff]')} />
                    <div className="min-w-0"><p className="truncate text-sm text-white">{n.title}</p><p className="text-[11px] text-slate-500">{timeAgo(n.createdAt)}</p></div>
                  </li>
                ))}
              </ul>
            )}
          </Card>
        </div>
      </div>

      {/* Quick settings */}
      <Card className="p-5">
        <SectionHeader title="Account settings" subtitle="Quick access" icon={<Settings className="h-4 w-4" />} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {[
            { to: '/profile', l: 'Profile', i: User }, { to: '/settings', l: 'Preferences', i: Settings }, { to: '/settings#security', l: 'Security', i: Shield },
            { to: '/watchlist', l: 'Watchlist', i: Star }, { to: '/notifications', l: 'Alerts', i: Bell }, { to: '/support', l: 'Support', i: LifeBuoy },
          ].map((x) => (
            <Link key={x.l} to={x.to} className="group flex items-center gap-2.5 rounded-xl bg-white/[.03] p-3 text-sm text-slate-300 ring-1 ring-white/5 transition hover:bg-white/[.06] hover:text-white">
              <x.i className="h-4 w-4 text-electric-400" /><span className="flex-1">{x.l}</span><ChevronRight className="h-3.5 w-3.5 opacity-0 transition group-hover:opacity-100" />
            </Link>
          ))}
        </div>
      </Card>
    </div>
  );
}
