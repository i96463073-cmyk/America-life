import { useMemo, useState } from 'react';
import { Download, History as HistoryIcon, Lock } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { signalsApi } from '@/services/api';
import { useAccess } from '@/context/AccessContext';
import { useToast } from '@/context/ToastContext';
import { PerformanceCard } from '@/components/dashboard/Widgets';
import { Button, Card, DemoBadge, DirectionBadge, EmptyState, ErrorState, LoadingState, PairIcon, Select, StatusBadge } from '@/components/ui';
import { UnlockCTA, placeholderFor } from '@/components/premium/Locked';
import { PAIRS, type HistoryRow } from '@/types';
import { formatDateTime, formatPrice } from '@/utils/format';
import { cn } from '@/utils/cn';

export default function HistoryPage() {
  const { version, can, openUpgrade } = useAccess();
  const toast = useToast();
  const { data, loading, error, reload } = useAsync<HistoryRow[]>(() => signalsApi.history(), [version]);
  const [pair, setPair] = useState('ALL');
  const [result, setResult] = useState('ALL');
  const full = can('signals.history.full');

  const rows = useMemo(() => (data ?? []).filter((r) => (pair === 'ALL' || r.pair === pair) && (result === 'ALL' || r.status === result)), [data, pair, result]);

  const exportCsv = () => {
    if (!full) return openUpgrade('Export your complete signal history with entry and exit prices.');
    const lines = ['pair,direction,status,entry,exit,pips,opened,closed', ...rows.map((r) => [r.pair, r.direction, r.status, r.access === 'full' ? r.entry : '', r.access === 'full' ? r.exit : '', r.pips, r.openedAt, r.closedAt].join(','))];
    const url = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' }));
    const a = document.createElement('a'); a.href = url; a.download = 'signal-history-demo.csv'; a.click(); URL.revokeObjectURL(url);
    toast('success', 'History exported', 'Demo data CSV downloaded.');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div><div className="flex items-center gap-2"><h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Signal History</h1><DemoBadge /></div><p className="mt-1 text-sm text-slate-400">Closed and expired AI signals.</p></div>
        <Button variant="secondary" size="sm" icon={full ? <Download className="h-3.5 w-3.5" /> : <Lock className="h-3.5 w-3.5" />} onClick={exportCsv}>Export CSV</Button>
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.6fr_1fr]">
        <Card className="overflow-hidden p-0">
          <div className="flex flex-wrap gap-2 p-4">
            <Select aria-label="Filter by pair" value={pair} onChange={(e) => setPair(e.target.value)} className="h-9 w-auto text-xs"><option value="ALL">All pairs</option>{PAIRS.map((p) => <option key={p}>{p}</option>)}</Select>
            <Select aria-label="Filter by result" value={result} onChange={(e) => setResult(e.target.value)} className="h-9 w-auto text-xs">{['ALL', 'TP Hit', 'SL Hit', 'Closed', 'Expired'].map((s) => <option key={s} value={s}>{s === 'ALL' ? 'All results' : s}</option>)}</Select>
          </div>
          {loading && !data ? <LoadingState className="p-4" rows={6} /> : error ? <ErrorState className="m-4" onRetry={reload} message={error.message} /> : rows.length === 0 ? <EmptyState className="m-4" icon={<HistoryIcon className="h-6 w-6" />} title="No history found" message="No closed signals match these filters." /> : (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[700px] text-sm">
                <thead><tr className="border-y border-white/5 text-left text-[11px] uppercase tracking-wider text-slate-500"><th className="px-4 py-2.5 font-medium">Signal</th><th className="px-3 font-medium">Entry</th><th className="px-3 font-medium">Exit</th><th className="px-3 font-medium">Result</th><th className="px-3 font-medium">Pips</th><th className="px-4 font-medium">Closed</th></tr></thead>
                <tbody>
                  {rows.map((r) => (
                    <tr key={r.id} className="border-b border-white/5 hover:bg-white/[.02]">
                      <td className="px-4 py-3"><div className="flex items-center gap-2.5"><PairIcon pair={r.pair} size={28} /><div><p className="font-semibold text-white">{r.pair}</p><div className="mt-0.5 flex items-center gap-1.5"><DirectionBadge d={r.direction} size="sm" /><span className="text-[10px] text-slate-500">{r.timeframe}</span></div></div></div></td>
                      {r.access === 'full' ? (<>
                        <td className="num px-3 text-slate-200">{formatPrice(r.pair, r.entry)}</td>
                        <td className="num px-3 text-slate-200">{formatPrice(r.pair, r.exit)}</td>
                      </>) : (<>
                        <td className="px-3"><button onClick={() => openUpgrade()} className="flex items-center gap-1.5" aria-label="Entry locked"><span aria-hidden className="num select-none text-white blur-[5px]">{placeholderFor(r.id)}</span><Lock className="h-3 w-3 text-amber-300" /></button></td>
                        <td className="px-3"><button onClick={() => openUpgrade()} className="flex items-center gap-1.5" aria-label="Exit locked"><span aria-hidden className="num select-none text-white blur-[5px]">{placeholderFor(r.id + 'x')}</span><Lock className="h-3 w-3 text-amber-300" /></button></td>
                      </>)}
                      <td className="px-3"><StatusBadge s={r.status} /></td>
                      <td className={cn('num px-3 font-semibold', r.pips > 0 ? 'text-bull' : r.pips < 0 ? 'text-bear' : 'text-slate-400')}>{r.pips > 0 ? '+' : ''}{r.pips}</td>
                      <td className="px-4 text-xs text-slate-400">{formatDateTime(r.closedAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Card>
        <div className="space-y-6">
          <PerformanceCard />
          {!full && <UnlockCTA compact title="Unlock full signal history" message="See exact entry and exit prices for every past AI signal and export your history." buttonLabel="UNLOCK HISTORY" />}
        </div>
      </div>
    </div>
  );
}
