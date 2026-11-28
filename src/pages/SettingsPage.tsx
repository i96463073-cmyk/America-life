import { useEffect, useState, type FormEvent } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Bell, FlaskConical, KeyRound, LogOut, Shield, SlidersHorizontal, Crown, Lock } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useAccess } from '@/context/AccessContext';
import { useToast } from '@/context/ToastContext';
import { Button, Card, Field, Input, SectionHeader, Select, Toggle } from '@/components/ui';
import { PAIRS, type PlanTier } from '@/types';
import { cn } from '@/utils/cn';

const PREFS_KEY = 'qe.prefs';
interface Prefs { pushSignals: boolean; emailSignals: boolean; analysisDigest: boolean; tpSlAlerts: boolean; marketing: boolean; minConfidence: number; riskProfile: string; defaultPair: string; compact: boolean }
const DEFAULT: Prefs = { pushSignals: true, emailSignals: true, analysisDigest: true, tpSlAlerts: true, marketing: false, minConfidence: 70, riskProfile: 'Balanced', defaultPair: 'GBP/USD', compact: false };

export default function SettingsPage() {
  const toast = useToast();
  const { logout } = useAuth();
  const { demoMode, tier, setDemoTier, status } = useAccess();
  const nav = useNavigate();
  const loc = useLocation();
  const [prefs, setPrefs] = useState<Prefs>(() => { try { return { ...DEFAULT, ...JSON.parse(localStorage.getItem(PREFS_KEY) ?? '{}') }; } catch { return DEFAULT; } });
  const [pw, setPw] = useState({ cur: '', next: '', confirm: '' });
  const [switching, setSwitching] = useState<PlanTier | null>(null);

  useEffect(() => { if (loc.hash === '#security') document.getElementById('security')?.scrollIntoView({ behavior: 'smooth' }); }, [loc.hash]);

  const set = <K extends keyof Prefs>(k: K, v: Prefs[K]) => {
    const next = { ...prefs, [k]: v };
    setPrefs(next);
    try { localStorage.setItem(PREFS_KEY, JSON.stringify(next)); } catch { /* ignore */ }
  };
  const savePrefs = () => toast('success', 'Preferences saved', 'Stored on this device until the backend sync is connected.');
  const changePw = (e: FormEvent) => {
    e.preventDefault();
    if (pw.next.length < 8) return toast('error', 'New password must be at least 8 characters');
    if (pw.next !== pw.confirm) return toast('error', 'Passwords do not match');
    setPw({ cur: '', next: '', confirm: '' });
    toast('info', 'Password change requested', 'This form will call the auth backend once connected.');
  };
  const simulate = async (t: PlanTier) => {
    setSwitching(t);
    await setDemoTier(t);
    setSwitching(null);
    toast('success', `Demo access: ${t.toUpperCase()}`, t === 'free' ? 'Locked previews are now shown.' : 'The mock server now returns unlocked data.');
  };

  const rows: { k: keyof Prefs; l: string; d: string }[] = [
    { k: 'pushSignals', l: 'New signal alerts', d: 'Push notification when the AI publishes a new signal' },
    { k: 'tpSlAlerts', l: 'TP / SL hit alerts', d: 'Get notified when a signal reaches a target or stop' },
    { k: 'emailSignals', l: 'Email signal summaries', d: 'Daily email recap of AI signals' },
    { k: 'analysisDigest', l: 'Weekly AI outlook', d: 'Weekly market analysis digest' },
    { k: 'marketing', l: 'Product updates', d: 'News about features and offers' },
  ];

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div><h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Settings</h1><p className="mt-1 text-sm text-slate-400">Manage notifications, trading preferences and security.</p></div>

      {demoMode && (
        <Card className="border-gradient overflow-hidden p-5">
          <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-fuchsia-500/15 blur-3xl" />
          <SectionHeader title="Demo access simulator" subtitle="Development only — preview locked vs. unlocked states" icon={<FlaskConical className="h-4 w-4" />} />
          <p className="mb-4 text-xs leading-relaxed text-slate-400">
            This switches the <b className="text-slate-200">simulated server-side subscription record</b> in the mock API. It is not a payment and does not exist when <code className="rounded bg-white/5 px-1 text-electric-300">VITE_USE_MOCK_API=false</code> — in production, access is decided solely by your subscription backend.
          </p>
          <div className="grid gap-2 sm:grid-cols-3">
            {(['free', 'premium', 'elite'] as PlanTier[]).map((t) => (
              <button key={t} onClick={() => simulate(t)} disabled={!!switching} aria-pressed={tier === t}
                className={cn('flex items-center gap-3 rounded-xl p-3 text-left ring-1 transition', tier === t ? 'bg-electric-500/15 ring-electric-500/50' : 'bg-white/[.03] ring-white/10 hover:bg-white/[.06]')}>
                {t === 'free' ? <Lock className="h-4 w-4 text-slate-400" /> : <Crown className="h-4 w-4 text-amber-300" />}
                <div><p className="text-sm font-semibold capitalize text-white">{t}</p><p className="text-[11px] text-slate-500">{switching === t ? 'Switching…' : tier === t ? 'Current' : 'Simulate'}</p></div>
              </button>
            ))}
          </div>
          <p className="mt-3 text-[11px] text-slate-500">Server entitlements: <span className="num text-slate-300">{status?.entitlements.length ? status.entitlements.join(', ') : 'none'}</span></p>
        </Card>
      )}

      <Card className="p-5">
        <SectionHeader title="Notification preferences" icon={<Bell className="h-4 w-4" />} />
        <div className="divide-y divide-white/5">
          {rows.map((r) => (
            <div key={r.k} className="flex items-center justify-between gap-4 py-3">
              <label htmlFor={`t-${r.k}`} className="cursor-pointer"><p className="text-sm font-medium text-white">{r.l}</p><p className="text-xs text-slate-500">{r.d}</p></label>
              <Toggle id={`t-${r.k}`} label={r.l} checked={prefs[r.k] as boolean} onChange={(v) => set(r.k, v as never)} />
            </div>
          ))}
        </div>
      </Card>

      <Card className="p-5">
        <SectionHeader title="Trading preferences" icon={<SlidersHorizontal className="h-4 w-4" />} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label={`Minimum AI confidence for alerts: ${prefs.minConfidence}%`} htmlFor="minconf">
            <input id="minconf" type="range" min={50} max={95} step={5} value={prefs.minConfidence} onChange={(e) => set('minConfidence', Number(e.target.value))} className="w-full accent-electric-500" />
          </Field>
          <Field label="Risk profile" htmlFor="risk"><Select id="risk" value={prefs.riskProfile} onChange={(e) => set('riskProfile', e.target.value)}>{['Conservative', 'Balanced', 'Aggressive'].map((x) => <option key={x}>{x}</option>)}</Select></Field>
          <Field label="Default analysis pair" htmlFor="dpair"><Select id="dpair" value={prefs.defaultPair} onChange={(e) => set('defaultPair', e.target.value)}>{PAIRS.map((x) => <option key={x}>{x}</option>)}</Select></Field>
          <div className="flex items-center justify-between rounded-xl bg-white/[.03] px-3 ring-1 ring-white/5">
            <label htmlFor="t-compact" className="text-sm text-white">Compact signal cards</label>
            <Toggle id="t-compact" label="Compact signal cards" checked={prefs.compact} onChange={(v) => set('compact', v)} />
          </div>
        </div>
        <Button className="mt-4" onClick={savePrefs}>Save preferences</Button>
      </Card>

      <Card className="p-5" id="security">
        <SectionHeader title="Security" icon={<Shield className="h-4 w-4" />} />
        <form onSubmit={changePw} className="grid gap-4 sm:grid-cols-3">
          <Field label="Current password" htmlFor="cpw"><Input id="cpw" type="password" autoComplete="current-password" value={pw.cur} onChange={(e) => setPw({ ...pw, cur: e.target.value })} /></Field>
          <Field label="New password" htmlFor="npw"><Input id="npw" type="password" autoComplete="new-password" value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} /></Field>
          <Field label="Confirm new password" htmlFor="cnpw"><Input id="cnpw" type="password" autoComplete="new-password" value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} /></Field>
          <div className="sm:col-span-3"><Button type="submit" variant="secondary" icon={<KeyRound className="h-4 w-4" />}>Update password</Button></div>
        </form>
        <div className="mt-5 flex flex-wrap gap-2 border-t border-white/5 pt-5">
          <Button variant="secondary" onClick={() => toast('info', 'Two-factor authentication', 'Will be available when the auth backend is connected.')}>Enable 2FA</Button>
          <Button variant="danger" icon={<LogOut className="h-4 w-4" />} onClick={async () => { await logout(); nav('/welcome'); }}>Sign out</Button>
        </div>
      </Card>
    </div>
  );
}
