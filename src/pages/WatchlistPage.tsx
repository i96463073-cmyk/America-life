import { Link } from 'react-router-dom';
import { Plus, Star, Trash2, Brain } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { useMarketOverview, useSignals } from '@/hooks/useData';
import { watchlistApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { Sparkline } from '@/components/charts';
import { Badge, Button, Card, DirectionBadge, EmptyState, ErrorState, LoadingState, PairIcon, SectionHeader } from '@/components/ui';
import { PAIRS, type Pair } from '@/types';
import { formatPct, formatPrice, pairSlug } from '@/utils/format';
import { cn } from '@/utils/cn';

export default function WatchlistPage() {
  const toast = useToast();
  const wl = useAsync(() => watchlistApi.get(), []);
  const market = useMarketOverview(3000);
  const signals = useSignals();
  const list = wl.data ?? [];

  const update = async (next: Pair[], msg: string) => {
    const prev = wl.data;
    wl.setData(next); // optimistic
    try { await watchlistApi.set(next); toast('success', msg); }
    catch { wl.setData(prev ?? []); toast('error', 'Could not update watchlist'); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Watchlist</h1><p className="mt-1 text-sm text-slate-400">Track your favourite instruments and their latest AI signals.</p></div>

      {wl.loading && !wl.data ? <LoadingState rows={3} /> : wl.error ? <ErrorState onRetry={wl.reload} /> : list.length === 0 ? (
        <EmptyState icon={<Star className="h-6 w-6" />} title="Your watchlist is empty" message="Add instruments below to monitor prices and AI signals in one place." />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {list.map((p) => {
            const q = market.data?.quotes.find((x) => x.pair === p);
            const sig = signals.data?.find((s) => s.pair === p && (s.status === 'Active' || s.status === 'Pending'));
            return (
              <Card key={p} className="p-5">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3"><PairIcon pair={p} size={42} /><div><p className="font-display text-lg font-bold text-white">{p}</p>{q && <p className="num text-sm text-slate-300">{formatPrice(p, q.price)} <span className={cn(q.changePct >= 0 ? 'text-bull' : 'text-bear')}>{formatPct(q.changePct)}</span></p>}</div></div>
                  <button onClick={() => update(list.filter((x) => x !== p), `${p} removed`)} className="rounded-lg p-2 text-slate-500 hover:bg-bear/10 hover:text-bear" aria-label={`Remove ${p} from watchlist`}><Trash2 className="h-4 w-4" /></button>
                </div>
                {q && <div className="mt-3"><Sparkline data={q.sparkline} height={44} /></div>}
                <div className="mt-3 flex items-center justify-between rounded-xl bg-white/[.03] p-3 ring-1 ring-white/5">
                  {sig ? (<><div className="flex items-center gap-2"><DirectionBadge d={sig.direction} size="sm" /><span className="text-xs text-slate-400">AI signal · {sig.confidence}%</span></div><Link to={`/signals/${sig.id}`} className="text-xs font-semibold text-electric-300">View →</Link></>) : <span className="text-xs text-slate-500">No active AI signal</span>}
                </div>
                <div className="mt-3 flex items-center justify-between">
                  {q && <Badge tone={q.sentiment === 'Bullish' ? 'bull' : q.sentiment === 'Bearish' ? 'bear' : 'neutral'}>{q.sentiment}</Badge>}
                  <Link to={`/analysis?pair=${pairSlug(p)}`} className="inline-flex items-center gap-1 text-xs font-semibold text-electric-300"><Brain className="h-3.5 w-3.5" />Analysis</Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      <Card className="p-5">
        <SectionHeader title="Add instruments" icon={<Plus className="h-4 w-4" />} />
        <div className="flex flex-wrap gap-2">
          {PAIRS.filter((p) => !list.includes(p)).map((p) => (
            <Button key={p} variant="secondary" size="sm" onClick={() => update([...list, p], `${p} added to watchlist`)}><PairIcon pair={p} size={20} />{p}<Plus className="h-3.5 w-3.5" /></Button>
          ))}
          {PAIRS.every((p) => list.includes(p)) && <p className="text-sm text-slate-400">All supported instruments are on your watchlist.</p>}
        </div>
      </Card>
    </div>
  );
}
