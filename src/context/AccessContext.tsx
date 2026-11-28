import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, Crown, Lock, Sparkles } from 'lucide-react';
import { subscriptionApi } from '@/services/api';
import { workerApi } from '@/services/worker';
import { USE_MOCK_API } from '@/config/env';
import type { Entitlement, PlanTier, SubscriptionStatus } from '@/types';
import { useAuth } from './AuthContext';
import { Button, Modal } from '@/components/ui';

/**
 * CENTRAL ACCESS-CONTROL LAYER
 * ----------------------------
 * The UI asks `can('signals.full')` etc. The answer comes ONLY from the
 * server-issued SubscriptionStatus.entitlements. IMPORTANT: this decides
 * which endpoint to call and which UI to show — it is NOT a security boundary.
 * The backend must independently enforce entitlements on every premium endpoint.
 */
interface AccessCtx {
  status: SubscriptionStatus | null;
  loading: boolean;
  tier: PlanTier;
  isPremium: boolean;
  daysRemaining: number | null;
  /** Bumps whenever the status changes so data hooks can re-fetch */
  version: number;
  can: (e: Entitlement) => boolean;
  refresh: () => Promise<void>;
  openUpgrade: (reason?: string) => void;
  /** Demo-only access simulator (mock API mode) */
  demoMode: boolean;
  setDemoTier: (t: PlanTier) => Promise<void>;
}

const Ctx = createContext<AccessCtx | null>(null);

export function AccessProvider({ children }: { children: ReactNode }) {
  const { isAuthenticated } = useAuth();
  const [status, setStatus] = useState<SubscriptionStatus | null>(null);
  const [loading, setLoading] = useState(false);
  const [version, setVersion] = useState(0);
  const [upgrade, setUpgrade] = useState<{ open: boolean; reason?: string }>({ open: false });
  const navigate = useNavigate();

  const refresh = useCallback(async () => {
    if (!isAuthenticated) { setStatus(null); return; }
    setLoading(true);
    try {
      // Prefer the live Cloudflare Worker (real subscription record); fall back to local/mock
      const live = await workerApi.subscriptionStatus();
      if (live && typeof live.tier === 'string' && !('message' in live)) setStatus(live);
      else setStatus(await subscriptionApi.status());
    } catch {
      // Fail closed: no entitlements if the status cannot be verified.
      setStatus({ tier: 'free', state: 'none', entitlements: [], currentPeriodEnd: null, cancelAtPeriodEnd: false, planName: 'Free' });
    } finally {
      setLoading(false);
      setVersion((v) => v + 1);
    }
  }, [isAuthenticated]);

  useEffect(() => { refresh(); }, [refresh]);

  const value = useMemo<AccessCtx>(() => {
    const active = status?.state === 'active' || status?.state === 'trialing';
    const tier = status?.tier ?? 'free';
    const end = status?.currentPeriodEnd ? new Date(status.currentPeriodEnd).getTime() : null;
    return {
      status, loading, tier, version,
      isPremium: active && tier !== 'free',
      daysRemaining: end ? Math.max(0, Math.ceil((end - Date.now()) / 864e5)) : null,
      can: (e) => !!active && !!status?.entitlements.includes(e),
      refresh,
      openUpgrade: (reason) => setUpgrade({ open: true, reason }),
      demoMode: USE_MOCK_API,
      setDemoTier: async (t) => { await subscriptionApi.setDemoTier(t); await refresh(); },
    };
  }, [status, loading, version, refresh]);

  return (
    <Ctx.Provider value={value}>
      {children}
      <UpgradeModal open={upgrade.open} reason={upgrade.reason} onClose={() => setUpgrade({ open: false })} onPlans={() => { setUpgrade({ open: false }); navigate(isAuthenticated ? '/subscription' : '/register'); }} />
    </Ctx.Provider>
  );
}

export function useAccess() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useAccess must be used within AccessProvider');
  return c;
}

function UpgradeModal({ open, onClose, onPlans, reason }: { open: boolean; onClose: () => void; onPlans: () => void; reason?: string }) {
  const perks = ['Exact entry prices', 'Stop loss & TP1 – TP3 levels', 'Risk-to-reward on every signal', 'Full AI reasoning & market analysis', 'Support / resistance & all indicators', 'Real-time signal alerts'];
  return (
    <Modal open={open} onClose={onClose} labelledBy="upgrade-title" className="overflow-hidden">
      <div className="pointer-events-none absolute -top-24 left-1/2 h-56 w-56 -translate-x-1/2 animate-glow rounded-full bg-amber-400/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -right-10 h-56 w-56 rounded-full bg-electric-500/25 blur-3xl" />
      <div className="relative">
        <div className="mx-auto grid h-16 w-16 animate-float place-items-center rounded-2xl bg-gradient-to-br from-amber-300 to-amber-600 shadow-[0_10px_40px_-8px_rgba(245,158,11,.7)]">
          <Crown className="h-8 w-8 text-ink-950" />
        </div>
        <h2 id="upgrade-title" className="mt-5 text-center font-display text-2xl font-bold text-white">
          Unlock the full power of <span className="text-gradient-gold">AI trading intelligence</span>
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-center text-sm text-slate-400">
          {reason ?? 'Your next trading opportunity is waiting. Subscribe to access complete AI analysis, entry prices, stop loss and take profit levels.'}
        </p>
        <ul className="mt-6 grid gap-2 sm:grid-cols-2">
          {perks.map((p) => (
            <li key={p} className="flex items-center gap-2 rounded-xl bg-white/[.03] px-3 py-2 text-sm text-slate-200 ring-1 ring-white/5">
              <Check className="h-4 w-4 shrink-0 text-amber-300" /> {p}
            </li>
          ))}
        </ul>
        <Button variant="premium" size="lg" className="mt-6 w-full" icon={<Sparkles className="h-4 w-4" />} onClick={onPlans}>
          VIEW PREMIUM PLANS
        </Button>
        <p className="mt-3 flex items-center justify-center gap-1.5 text-center text-[11px] text-slate-500">
          <Lock className="h-3 w-3" /> Premium data is only delivered by our servers after your subscription is verified.
        </p>
      </div>
    </Modal>
  );
}
