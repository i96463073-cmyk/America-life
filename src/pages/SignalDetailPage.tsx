import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, CandlestickChart, Share2, Star } from 'lucide-react';
import { useSignals } from '@/hooks/useData';
import { useAsync } from '@/hooks/useAsync';
import { marketApi, watchlistApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { AIIntelligenceCard, SignalRow } from '@/components/signals/SignalCards';
import { CandleChart } from '@/components/charts';
import { Button, Card, EmptyState, ErrorState, SectionHeader, Skeleton } from '@/components/ui';
import { isUnlocked } from '@/types';
import { pairDecimals, pairSlug } from '@/utils/format';

export default function SignalDetailPage() {
  const { id } = useParams();
  const toast = useToast();
  const signals = useSignals();
  const signal = signals.data?.find((s) => s.id === id);
  const candles = useAsync(() => (signal ? marketApi.candles(signal.pair, signal.timeframe) : Promise.resolve([])), [signal?.pair, signal?.timeframe]);

  if (signals.loading && !signals.data) return <Skeleton className="h-[80vh] rounded-3xl" />;
  if (signals.error) return <ErrorState message={signals.error.message} onRetry={signals.reload} />;
  if (!signal) return <EmptyState title="Signal not found" message="This signal may have expired or been removed." action={<Link to="/signals"><Button variant="secondary" size="sm">Back to signals</Button></Link>} />;

  // Chart level overlays only exist when the server sent unlocked data.
  const levels = isUnlocked(signal)
    ? [
        { price: signal.entry, label: 'ENTRY', tone: 'blue' as const },
        { price: signal.stopLoss, label: 'SL', tone: 'bear' as const },
        ...signal.takeProfits.map((p, i) => ({ price: p, label: `TP${i + 1}`, tone: 'bull' as const })),
      ]
    : [];

  const addWatch = async () => {
    try {
      const cur = await watchlistApi.get();
      if (cur.includes(signal.pair)) return toast('info', `${signal.pair} is already on your watchlist`);
      await watchlistApi.set([...cur, signal.pair]);
      toast('success', `${signal.pair} added to watchlist`);
    } catch { toast('error', 'Could not update watchlist'); }
  };
  const share = async () => {
    const text = `${signal.pair} ${signal.direction} — AI confidence ${signal.confidence}%`;
    try {
      if (navigator.share) await navigator.share({ title: 'AI Signal', text });
      else { await navigator.clipboard.writeText(text); toast('success', 'Signal summary copied', 'Only public preview data is shared.'); }
    } catch { /* user cancelled */ }
  };

  return (
    <div className="space-y-6">
      <h1 className="sr-only">{signal.pair} {signal.direction} AI signal</h1>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link to="/signals" className="inline-flex items-center gap-1.5 text-sm text-slate-400 hover:text-white"><ArrowLeft className="h-4 w-4" />All signals</Link>
        <div className="flex gap-2">
          <Button variant="secondary" size="sm" icon={<Star className="h-3.5 w-3.5" />} onClick={addWatch}>Watch</Button>
          <Button variant="secondary" size="sm" icon={<Share2 className="h-3.5 w-3.5" />} onClick={share}>Share</Button>
        </div>
      </div>
      <div className="grid gap-6 xl:grid-cols-[1.2fr_1fr]">
        <AIIntelligenceCard signal={signal} />
        <div className="space-y-6">
          <Card className="p-5">
            <SectionHeader title={`${signal.pair} chart`} subtitle={`${signal.timeframe} · demo candles${levels.length ? ' · signal levels overlaid' : ''}`} icon={<CandlestickChart className="h-4 w-4" />}
              action={<Link to={`/analysis?pair=${pairSlug(signal.pair)}`} className="text-xs font-semibold text-electric-300">Analysis →</Link>} />
            {candles.loading ? <Skeleton className="h-72" /> : candles.data && candles.data.length > 0 ? <CandleChart candles={candles.data} height={300} decimals={pairDecimals(signal.pair)} levels={levels} /> : <ErrorState onRetry={candles.reload} />}
            {!levels.length && <p className="mt-2 text-[11px] text-slate-500">Entry, SL and TP overlays appear here for premium members.</p>}
          </Card>
          <Card className="p-5">
            <SectionHeader title="Other active signals" />
            <div className="-mx-2">{signals.data!.filter((s) => s.id !== signal.id).slice(0, 4).map((s) => <SignalRow key={s.id} signal={s} />)}</div>
          </Card>
        </div>
      </div>
    </div>
  );
}
