import { useEffect, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Zap, Brain, LineChart, History, Star, Bell, User, Settings, Crown, LifeBuoy, LogOut, Menu, X, Search, MoreHorizontal,
} from 'lucide-react';
import { cn } from '@/utils/cn';
import { useAuth } from '@/context/AuthContext';
import { useAccess } from '@/context/AccessContext';
import { useAsync } from '@/hooks/useAsync';
import { notificationsApi } from '@/services/api';
import { Logo } from './Logo';
import { PremiumBadge } from '@/components/premium/Locked';
import { Badge } from '@/components/ui';
import { USE_MOCK_API } from '@/config/env';

const NAV = [
  { to: '/', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/signals', label: 'AI Signals', icon: Zap },
  { to: '/analysis', label: 'AI Analysis', icon: Brain },
  { to: '/markets', label: 'Markets', icon: LineChart },
  { to: '/history', label: 'Signal History', icon: History },
  { to: '/watchlist', label: 'Watchlist', icon: Star },
];
const NAV2 = [
  { to: '/notifications', label: 'Notifications', icon: Bell },
  { to: '/subscription', label: 'Subscription', icon: Crown },
  { to: '/profile', label: 'Profile', icon: User },
  { to: '/settings', label: 'Settings', icon: Settings },
  { to: '/support', label: 'Support & FAQ', icon: LifeBuoy },
];
const MOBILE = [
  { to: '/', label: 'Home', icon: LayoutDashboard, end: true },
  { to: '/signals', label: 'Signals', icon: Zap },
  { to: '/analysis', label: 'Analysis', icon: Brain },
  { to: '/markets', label: 'Markets', icon: LineChart },
];

export function AppLayout() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  useEffect(() => { setOpen(false); window.scrollTo({ top: 0 }); }, [loc.pathname]);
  const notifs = useAsync(() => notificationsApi.list(), [loc.pathname]);
  const unread = notifs.data?.filter((n) => !n.read).length ?? 0;

  return (
    <div className="min-h-screen">
      {/* Desktop sidebar */}
      <aside className="fixed bottom-0 left-0 top-0 z-30 hidden w-64 flex-col border-r border-white/5 bg-ink-900/70 backdrop-blur-xl lg:flex">
        <SidebarContent unread={unread} />
      </aside>

      {/* Mobile drawer */}
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={() => setOpen(false)} />
          <aside className="absolute bottom-0 left-0 top-0 flex w-72 animate-fade-up flex-col border-r border-white/10 bg-ink-900">
            <button onClick={() => setOpen(false)} aria-label="Close menu" className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/5"><X className="h-5 w-5" /></button>
            <SidebarContent unread={unread} />
          </aside>
        </div>
      )}

      <div className="lg:pl-64">
        {USE_MOCK_API && (
          <div className="bg-gradient-to-r from-fuchsia-600/20 via-electric-600/20 to-fuchsia-600/20 px-4 py-1.5 text-center text-[11px] text-slate-300 ring-1 ring-white/5">
            <b className="text-fuchsia-300">Demo mode</b> — all market data, signals and metrics are demonstration data. AI backend not yet connected.
          </div>
        )}
        <Topbar onMenu={() => setOpen(true)} unread={unread} />
        <main className="mx-auto max-w-7xl px-4 pb-28 pt-4 sm:px-6 lg:px-8 lg:pb-12">
          <div key={loc.pathname} className="animate-fade-up"><Outlet /></div>
        </main>
      </div>

      {/* Mobile bottom navigation */}
      <nav aria-label="Primary" className="glass-strong pb-safe fixed inset-x-0 bottom-0 z-40 border-t border-white/10 lg:hidden">
        <div className="mx-auto grid max-w-md grid-cols-5">
          {MOBILE.map((n) => (
            <NavLink key={n.to} to={n.to} end={n.end} className={({ isActive }) => cn('relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition', isActive ? 'text-electric-300' : 'text-slate-500')}>
              {({ isActive }) => (<>
                {isActive && <span className="absolute top-0 h-0.5 w-8 rounded-full bg-electric-400 shadow-[0_0_12px_#4aa8ff]" />}
                <n.icon className="h-5 w-5" />{n.label}
              </>)}
            </NavLink>
          ))}
          <button onClick={() => setOpen(true)} className="relative flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium text-slate-500" aria-label="More navigation">
            <MoreHorizontal className="h-5 w-5" />More
            {unread > 0 && <span className="absolute right-5 top-2 h-2 w-2 rounded-full bg-bear" />}
          </button>
        </div>
      </nav>
    </div>
  );
}

function SidebarContent({ unread }: { unread: number }) {
  const { logout, user } = useAuth();
  const { isPremium, tier, openUpgrade } = useAccess();
  const navigate = useNavigate();
  const item = (n: (typeof NAV)[number]) => (
    <NavLink key={n.to} to={n.to} end={'end' in n ? n.end : false}
      className={({ isActive }) => cn('group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
        isActive ? 'bg-gradient-to-r from-electric-500/20 to-transparent text-white ring-1 ring-inset ring-electric-500/25' : 'text-slate-400 hover:bg-white/[.04] hover:text-white')}>
      <n.icon className="h-[18px] w-[18px]" /> <span className="flex-1">{n.label}</span>
      {n.to === '/notifications' && unread > 0 && <span className="num rounded-full bg-bear px-1.5 text-[10px] font-bold text-white">{unread}</span>}
    </NavLink>
  );
  return (
    <>
      <div className="px-5 py-5"><Link to="/"><Logo /></Link></div>
      <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto px-3">
        <p className="px-3 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-600">Trading</p>
        {NAV.map(item)}
        <p className="px-3 pb-1 pt-5 text-[10px] font-semibold uppercase tracking-[.18em] text-slate-600">Account</p>
        {NAV2.map(item)}
      </nav>
      <div className="space-y-3 p-4">
        {!isPremium ? (
          <button onClick={() => openUpgrade()} className="border-gradient relative w-full overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/15 to-electric-600/15 p-4 text-left">
            <div className="pointer-events-none absolute -right-6 -top-6 h-20 w-20 animate-glow rounded-full bg-amber-400/30 blur-2xl" />
            <Crown className="h-5 w-5 text-amber-300" />
            <p className="mt-2 text-sm font-semibold text-white">Go Premium</p>
            <p className="text-[11px] text-slate-400">Unlock full AI signals & analysis</p>
          </button>
        ) : (
          <div className="rounded-2xl bg-white/[.03] p-3 ring-1 ring-white/5"><PremiumBadge label={tier.toUpperCase()} /><p className="mt-1.5 text-[11px] text-slate-400">Full access active</p></div>
        )}
        <div className="flex items-center gap-3 rounded-xl p-2">
          <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-electric-400 to-electric-700 text-xs font-bold text-white">{user?.avatarInitials}</div>
          <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium text-white">{user?.name}</p><p className="truncate text-[11px] text-slate-500">{user?.email}</p></div>
          <button onClick={async () => { await logout(); navigate('/welcome'); }} aria-label="Sign out" className="rounded-lg p-2 text-slate-400 hover:bg-white/5 hover:text-bear"><LogOut className="h-4 w-4" /></button>
        </div>
      </div>
    </>
  );
}

function Topbar({ onMenu, unread }: { onMenu: () => void; unread: number }) {
  const { user } = useAuth();
  const { isPremium, tier, openUpgrade } = useAccess();
  const navigate = useNavigate();
  const [q, setQ] = useState('');
  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const s = q.trim().toUpperCase().replace(/\s/g, '');
    const map: Record<string, string> = { EURUSD: 'eur-usd', GBPUSD: 'gbp-usd', GBPJPY: 'gbp-jpy', USDJPY: 'usd-jpy', XAUUSD: 'xau-usd', GOLD: 'xau-usd', BTCUSD: 'btc-usd', BTC: 'btc-usd', BITCOIN: 'btc-usd' };
    const hit = map[s.replace('/', '')];
    navigate(hit ? `/analysis?pair=${hit}` : '/markets');
    setQ('');
  };
  return (
    <header className="sticky top-0 z-20 border-b border-white/5 bg-ink-950/70 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-3 px-4 sm:px-6 lg:px-8">
        <button onClick={onMenu} className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden" aria-label="Open menu"><Menu className="h-5 w-5" /></button>
        <div className="lg:hidden"><Logo compact /></div>
        <form onSubmit={search} className="relative hidden max-w-sm flex-1 md:block" role="search">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pair (e.g. XAUUSD, GBPUSD)…" aria-label="Search trading pair"
            className="h-10 w-full rounded-xl border border-white/5 bg-white/[.03] pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-electric-500/50 focus:outline-none" />
        </form>
        <div className="ml-auto flex items-center gap-2">
          {isPremium ? <PremiumBadge label={tier.toUpperCase()} className="hidden sm:inline-flex" /> : (
            <>
              <Badge className="hidden sm:inline-flex">FREE PLAN</Badge>
              <button onClick={() => openUpgrade()} className="cta-glow hidden rounded-xl bg-gradient-to-r from-amber-400 to-amber-500 px-3 py-1.5 text-xs font-bold text-ink-950 sm:inline-flex">Upgrade</button>
            </>
          )}
          <Link to="/notifications" className="relative rounded-xl p-2.5 text-slate-300 hover:bg-white/5" aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`}>
            <Bell className="h-5 w-5" />
            {unread > 0 && <span className="num absolute right-1 top-1 grid h-4 min-w-4 place-items-center rounded-full bg-bear px-1 text-[9px] font-bold text-white">{unread}</span>}
          </Link>
          <Link to="/profile" className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-electric-400 to-electric-700 text-xs font-bold text-white ring-2 ring-electric-500/30" aria-label="Profile">{user?.avatarInitials}</Link>
        </div>
      </div>
    </header>
  );
}
