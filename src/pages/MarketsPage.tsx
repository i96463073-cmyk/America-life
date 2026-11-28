import { useState } from 'react';
import { Link } from 'react-router-dom';
import { CandlestickChart, Brain, Star } from 'lucide-react';
import { useMarketOverview } from '@/hooks/useData';
import { useAsync } from '@/hooks/useAsync';
import { marketApi, watchlistApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { CandleChart } from '@/components/charts';
import { QuoteCard, SentimentPanel } from '@/components/dashboard/Widgets';
import { Badge, Button, Card, DemoBadge, ErrorState, PairIcon, SectionHeader, Skeleton, Tabs } from '@/components/ui';
import type { Pair, Timeframe } from '@/types';
import { formatPct, formatPrice, pairDecimals, pairSlug } from '@/utils/format';
import { cn } from '@/utils/cn';

export default function MarketsPage() {
  const market = useMarketOverview(3000);
  const toast = useToast();
  const [pair, setPair] = useState<Pair>('XAU/USD');
  const [tf, setTf] = useState<Timeframe>('H1');
  const candles = useAsync(() => marketApi.candles(pair, tf), [pair, tf]);
  const q = market.data?.quotes.find((x) => x.pair === pair);

  const watch = async () => {
    try {
      const cur = await watchlistApi.get();
      if (cur.includes(pair)) return toast('info', `${pair} is already on your watchlist`);
      await watchlistApi.set([...cur, pair]); toast('success', `${pair} added to watchlist`);
    } catch { toast('error', 'Could not update watchlist'); }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-2"><h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Markets</h1><DemoBadge label="Demo feed" /></div>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {market.loading && !market.data ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-40" />) : market.data?.quotes.map((x) => <QuoteCard key={x.pair} q={x} active={x.pair === pair} onClick={() => setPair(x.pair)} />)}
      </div>

      <div className="grid gap-6 xl:grid-cols-[1.7fr_1fr]">
        <Card className="p-4 sm:p-5">
          <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              <PairIcon pair={pair} size={42} />
              <div>
                <p className="font-display text-xl font-bold text-white">{pair}</p>
                {q && <p className="num text-sm"><span className="text-white">{formatPrice(pair, q.price)}</span> <span className={cn(q.changePct >= 0 ? 'text-bull' : 'text-bear')}>{formatPct(q.changePct)}</span></p>}
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Tabs<Timeframe> value={tf} onChange={setTf} options={(['M15', 'H1', 'H4', 'D1'] as Timeframe[]).map((t) => ({ value: t, label: t }))} />
              <Button variant="secondary" size="sm" icon={<Star className="h-3.5 w-3.5" />} onClick={watch}>Watch</Button>
              <Link to={`/analysis?pair=${pairSlug(pair)}`}><Button size="sm" icon={<Brain className="h-3.5 w-3.5" />}>AI analysis</Button></Link>
            </div>
          </div>
          {candles.loading ? <Skeleton className="h-[380px]" /> : candles.error || !candles.data ? <ErrorState onRetry={candles.reload} /> : <CandleChart candles={candles.data} height={380} decimals={pairDecimals(pair)} />}
          <p className="mt-2 flex items-center gap-1.5 text-[11px] text-slate-500"><CandlestickChart className="h-3.5 w-3.5" /> Hover or touch the chart to inspect candles. Demonstration price series.</p>
        </Card>
        <SentimentPanel data={market.data} />
      </div>

      <Card className="overflow-hidden p-0">
        <div className="p-5 pb-3"><SectionHeader title="Instrument table" subtitle="Live demo quotes" className="mb-0" /></div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead><tr className="border-y border-white/5 text-left text-[11px] uppercase tracking-wider text-slate-500"><th className="px-5 py-2.5 font-medium">Instrument</th><th className="px-3 font-medium">Price</th><th className="px-3 font-medium">Change</th><th className="px-3 font-medium">High</th><th className="px-3 font-medium">Low</th><th className="px-5 font-medium">Sentiment</th></tr></thead>
            <tbody>
              {market.data?.quotes.map((x) => (
                <tr key={x.pair} onClick={() => setPair(x.pair)} className={cn('cursor-pointer border-b border-white/5 transition hover:bg-white/[.03]', x.pair === pair && 'bg-electric-500/[.06]')}>
                  <td className="px-5 py-3"><div className="flex items-center gap-2.5"><PairIcon pair={x.pair} size={28} /><span className="font-semibold text-white">{x.pair}</span></div></td>
                  <td className="num px-3 text-white">{formatPrice(x.pair, x.price)}</td>
                  <td className={cn('num px-3', x.changePct >= 0 ? 'text-bull' : 'text-bear')}>{formatPct(x.changePct)}</td>
                  <td className="num px-3 text-slate-400">{formatPrice(x.pair, x.high)}</td>
                  <td className="num px-3 text-slate-400">{formatPrice(x.pair, x.low)}</td>
                  <td className="px-5"><Badge tone={x.sentiment === 'Bullish' ? 'bull' : x.sentiment === 'Bearish' ? 'bear' : 'neutral'}>{x.sentiment} · {x.sentimentScore}%</Badge></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
