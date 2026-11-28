import { useEffect, useState } from 'react';
import { Check, Crown, KeyRound, Lock, Minus, PlugZap, Receipt, ShieldCheck, Sparkles } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { subscriptionApi } from '@/services/api';
import { useAccess } from '@/context/AccessContext';
import { SubscriptionStatusCard } from '@/components/dashboard/Widgets';
import { Badge, Button, Card, EmptyState, ErrorState, Modal, SectionHeader, Skeleton } from '@/components/ui';
import { workerApi } from '@/services/worker';
import { useToast } from '@/context/ToastContext';
import { useAccess as useAccessCheckout } from '@/context/AccessContext';
import { useSearchParams } from 'react-router-dom';
import { PremiumBadge } from '@/components/premium/Locked';
import type { Entitlement, Plan } from '@/types';
import { cn } from '@/utils/cn';

const MATRIX: { label: string; free: boolean | string; premium: boolean | string; elite: boolean | string; ent?: Entitlement }[] = [
  { label: 'Signal direction & AI confidence', free: true, premium: true, elite: true },
  { label: 'Market overview & sentiment', free: true, premium: true, elite: true },
  { label: 'Entry price, stop loss, TP1–TP3', free: false, premium: true, elite: true, ent: 'signals.full' },
  { label: 'Risk-to-reward ratio', free: false, premium: true, elite: true, ent: 'signals.full' },
  { label: 'Full AI analysis & explanation', free: 'Partial', premium: true, elite: true, ent: 'analysis.full' },
  { label: 'Support & resistance levels', free: false, premium: true, elite: true, ent: 'analysis.full' },
  { label: 'Full signal history & export', free: 'Results only', premium: true, elite: true, ent: 'signals.history.full' },
  { label: 'Real-time alerts', free: 'Delayed', premium: true, elite: true, ent: 'alerts.realtime' },
  { label: 'All instruments & timeframes', free: false, premium: false, elite: true, ent: 'pairs.all' },
];

export default function SubscriptionPage() {
  const { tier, can, status } = useAccess();
  const plans = useAsync(() => subscriptionApi.plans(), []);
  const [checkout, setCheckout] = useState<Plan | null>(null);
  const [starting, setStarting] = useState(false);
  const toast = useToast();
  const access = useAccessCheckout();
  const [params, setParams] = useSearchParams();

  const startCheckout = async (plan: Plan) => {
    setStarting(true);
    const r = await workerApi.checkout(plan.id as 'premium' | 'elite');
    setStarting(false);
    if (r?.redirectUrl) { window.location.href = r.redirectUrl; return; }
    // Worker not reachable / not configured → show the integration notice modal
    if (r?.__status === 401) toast('error', 'Please sign in first');
    else setCheckout(plan);
  };

  useEffect(() => {
    if (params.get('paid') === '1') {
      toast('info', 'Payment received', 'Your plan activates automatically — Pesapal is confirming the payment (IPN).');
      access.refresh();
      const p = new URLSearchParams(params);
      p.delete('paid');
      setParams(p, { replace: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [params]);

  const cell = (v: boolean | string) => v === true ? <Check className="mx-auto h-4 w-4 text-bull" /> : v === false ? <Minus className="mx-auto h-4 w-4 text-slate-600" /> : <span className="text-[11px] text-slate-400">{v}</span>;

  return (
    <div className="space-y-8">
      <div className="text-center">
        <PremiumBadge className="mx-auto" label="MEMBERSHIP" />
        <h1 className="mt-3 font-display text-3xl font-bold text-white sm:text-4xl">Unlock the full power of <span className="text-gradient-gold">AI trading intelligence</span></h1>
        <p className="mx-auto mt-2 max-w-xl text-sm text-slate-400">Your next trading opportunity is waiting. Subscribe to access complete AI analysis, entry prices, stop loss and take profit levels.</p>
      </div>

      {plans.loading ? <div className="grid gap-4 md:grid-cols-3">{[0, 1, 2].map((i) => <Skeleton key={i} className="h-96 rounded-3xl" />)}</div> : plans.error || !plans.data ? <ErrorState onRetry={plans.reload} /> : (
        <div className="grid gap-4 md:grid-cols-3">
          {plans.data.map((p) => {
            const current = p.id === tier;
            return (
              <div key={p.id} className={cn('relative flex flex-col overflow-hidden rounded-3xl p-6', p.highlight ? 'border-gradient bg-gradient-to-b from-amber-500/10 via-ink-850 to-ink-900 shadow-[0_30px_80px_-30px_rgba(245,158,11,.4)]' : 'glass')}>
                {p.highlight && <div className="pointer-events-none absolute -top-16 left-1/2 h-32 w-48 -translate-x-1/2 animate-glow rounded-full bg-amber-400/25 blur-3xl" />}
                <div className="relative flex items-center justify-between">
                  <p className="font-display text-lg font-bold text-white">{p.name}</p>
                  {current ? <Badge tone="blue">Current plan</Badge> : p.highlight ? <Badge tone="gold">Most popular</Badge> : null}
                </div>
                <p className="relative mt-4"><span className="font-display text-4xl font-bold text-white">{p.priceLabel}</span> <span className="text-sm text-slate-400">{p.period}</span></p>
                {p.priceLabel.includes('—') && <p className="relative mt-1 text-[11px] text-slate-500">Pricing supplied by the subscription backend.</p>}
                <ul className="relative mt-5 flex-1 space-y-2.5">
                  {p.features.map((f) => <li key={f} className="flex items-start gap-2 text-sm text-slate-300"><Check className={cn('mt-0.5 h-4 w-4 shrink-0', p.highlight ? 'text-amber-300' : 'text-electric-400')} />{f}</li>)}
                </ul>
                <Button className="relative mt-6 w-full" variant={current ? 'secondary' : p.highlight ? 'premium' : p.id === 'free' ? 'ghost' : 'primary'} disabled={current || p.id === 'free'}
                  icon={!current && p.id !== 'free' ? <Sparkles className="h-4 w-4" /> : undefined} loading={starting} onClick={() => startCheckout(p)}>
                  {current ? 'Your plan' : p.id === 'free' ? 'Included' : `Choose ${p.name}`}
                </Button>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="p-5 pb-3"><SectionHeader title="Access control" subtitle="What each plan unlocks · your access is evaluated server-side" icon={<KeyRound className="h-4 w-4" />} className="mb-0" /></div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead><tr className="border-y border-white/5 text-[11px] uppercase tracking-wider text-slate-500"><th className="px-5 py-2.5 text-left font-medium">Feature</th><th className="px-3 font-medium">Free</th><th className="px-3 font-medium text-amber-300">Premium</th><th className="px-3 font-medium">Elite</th><th className="px-5 font-medium">You</th></tr></thead>
              <tbody>
                {MATRIX.map((r) => {
                  const has = r.ent ? can(r.ent) : true;
                  return (
                    <tr key={r.label} className="border-b border-white/5">
                      <td className="px-5 py-3 text-slate-200">{r.label}</td>
                      <td className="px-3 text-center">{cell(r.free)}</td>
                      <td className="bg-amber-400/[.03] px-3 text-center">{cell(r.premium)}</td>
                      <td className="px-3 text-center">{cell(r.elite)}</td>
                      <td className="px-5 text-center">{has ? <Badge tone="bull"><ShieldCheck className="h-3 w-3" />Access</Badge> : <Badge tone="gold"><Lock className="h-3 w-3" />Locked</Badge>}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
        <div className="space-y-6">
          <SubscriptionStatusCard />
          <Card className="p-5">
            <SectionHeader title="Billing history" icon={<Receipt className="h-4 w-4" />} />
            <EmptyState title="No invoices yet" message={status?.tier === 'free' ? 'Invoices will appear here after you subscribe.' : 'Invoices will be loaded from the billing backend once connected.'} />
          </Card>
        </div>
      </div>

      <Modal open={!!checkout} onClose={() => setCheckout(null)} labelledBy="checkout-title">
        <div className="text-center">
          <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-electric-500/15 ring-1 ring-electric-500/30"><PlugZap className="h-7 w-7 text-electric-300" /></div>
          <h2 id="checkout-title" className="mt-4 font-display text-xl font-bold text-white">Checkout for {checkout?.name}</h2>
          <p className="mt-2 text-sm text-slate-400">The secure payment engine is not connected yet. No payment has been taken and no access has been granted.</p>
          <div className="mt-4 rounded-xl bg-white/[.03] p-3 text-left text-xs leading-relaxed text-slate-400 ring-1 ring-white/5">
            <p className="font-semibold text-slate-200">Integration point</p>
            <p className="mt-1">When connected, this button will redirect to the hosted checkout returned by your subscription backend. After payment, the backend updates entitlements and <code className="text-electric-300">GET /api/subscription/status</code> unlocks premium content automatically.</p>
          </div>
          <Button className="mt-5 w-full" variant="secondary" onClick={() => setCheckout(null)} icon={<Crown className="h-4 w-4" />}>Got it</Button>
        </div>
      </Modal>
    </div>
  );
}
