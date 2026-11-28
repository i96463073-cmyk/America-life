import { useMemo, useState } from 'react';
import { Filter, RefreshCw, Search, Zap, LayoutGrid, Rows3 } from 'lucide-react';
import { useSignals } from '@/hooks/useData';
import { useAccess } from '@/context/AccessContext';
import { AIIntelligenceCard, SignalCard } from '@/components/signals/SignalCards';
import { Button, DemoBadge, EmptyState, ErrorState, Select, Skeleton, Tabs } from '@/components/ui';
import { PremiumBadge, UnlockCTA } from '@/components/premium/Locked';
import { PAIRS, type Pair } from '@/types';

type View = 'grid' | 'detailed';

export default function SignalsPage() {
  const { data, loading, error, reload } = useSignals();
  const { isPremium } = useAccess();
  const [pair, setPair] = useState<Pair | 'ALL'>('ALL');
  const [dir, setDir] = useState<'ALL' | 'BUY' | 'SELL'>('ALL');
  const [status, setStatus] = useState('ALL');
  const [sort, setSort] = useState<'newest' | 'confidence'>('newest');
  const [q, setQ] = useState('');
  const [view, setView] = useState<View>('grid');

  const list = useMemo(() => {
    let l = [...(data ?? [])];
    if (pair !== 'ALL') l = l.filter((s) => s.pair === pair);
    if (dir !== 'ALL') l = l.filter((s) => s.direction === dir);
    if (status !== 'ALL') l = l.filter((s) => s.status === status);
    if (q.trim()) l = l.filter((s) => s.pair.toLowerCase().replace('/', '').includes(q.toLowerCase().replace('/', '').trim()));
    l.sort((a, b) => (sort === 'confidence' ? b.confidence - a.confidence : +new Date(b.createdAt) - +new Date(a.createdAt)));
    return l;
  }, [data, pair, dir, status, sort, q]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="flex items-center gap-2"><h1 className="font-display text-2xl font-bold text-white sm:text-3xl">AI Trading Signals</h1><DemoBadge /></div>
          <p className="mt-1 text-sm text-slate-400">Machine-generated setups across Forex, Gold and Bitcoin. {isPremium ? <span className="text-bull">Full access enabled.</span> : 'Free plan: previews only.'}</p>
        </div>
        <div className="flex items-center gap-2">
          {isPremium && <PremiumBadge />}
          <Tabs<View> value={view} onChange={setView} options={[{ value: 'grid', label: <span className="flex items-center gap-1"><LayoutGrid className="h-3.5 w-3.5" />Grid</span> }, { value: 'detailed', label: <span className="flex items-center gap-1"><Rows3 className="h-3.5 w-3.5" />Detailed</span> }]} />
          <Button variant="secondary" size="sm" onClick={reload} aria-label="Refresh signals" icon={<RefreshCw className="h-3.5 w-3.5" />}><span className="hidden sm:inline">Refresh</span></Button>
        </div>
      </div>

      <Tabs<Pair | 'ALL'> value={pair} onChange={setPair} options={[{ value: 'ALL', label: 'All pairs' }, ...PAIRS.map((p) => ({ value: p, label: p }))]} className="w-full sm:w-auto" />

      <div className="glass grid grid-cols-2 gap-2 rounded-2xl p-3 sm:grid-cols-4">
        <div className="relative col-span-2 sm:col-span-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
          <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search pair…" aria-label="Search signals" className="h-11 w-full rounded-xl border border-white/10 bg-ink-900/70 pl-9 pr-3 text-sm text-white placeholder:text-slate-500 focus:border-electric-500/60 focus:outline-none" />
        </div>
        <Select aria-label="Direction" value={dir} onChange={(e) => setDir(e.target.value as typeof dir)}><option value="ALL">All directions</option><option value="BUY">Buy only</option><option value="SELL">Sell only</option></Select>
        <Select aria-label="Status" value={status} onChange={(e) => setStatus(e.target.value)}>{['ALL', 'Active', 'Pending', 'TP Hit', 'SL Hit'].map((s) => <option key={s} value={s}>{s === 'ALL' ? 'All statuses' : s}</option>)}</Select>
        <Select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)}><option value="newest">Newest first</option><option value="confidence">Highest confidence</option></Select>
      </div>

      {!isPremium && <UnlockCTA />}

      {loading && !data ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-80 rounded-2xl" />)}</div>
      ) : error ? <ErrorState message={error.message} onRetry={reload} /> : list.length === 0 ? (
        <EmptyState icon={<Filter className="h-6 w-6" />} title="No signals match your filters" message="Try a different pair, direction or status." action={<Button variant="secondary" size="sm" onClick={() => { setPair('ALL'); setDir('ALL'); setStatus('ALL'); setQ(''); }}>Reset filters</Button>} />
      ) : view === 'grid' ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{list.map((s) => <SignalCard key={s.id} signal={s} />)}</div>
      ) : (
        <div className="grid gap-6 xl:grid-cols-2">{list.map((s) => <AIIntelligenceCard key={s.id} signal={s} />)}</div>
      )}

      <p className="flex items-start gap-2 text-[11px] leading-relaxed text-slate-500"><Zap className="mt-0.5 h-3.5 w-3.5 shrink-0 text-electric-400" />Signals shown are demonstration data until the AI backend is connected. AI signals are informational only and not financial advice.</p>
    </div>
  );
}
