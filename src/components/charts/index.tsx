import { useId, useMemo, useRef, useState } from 'react';
import type { Candle } from '@/types';
import { cn } from '@/utils/cn';

/* ---------------- Sparkline ---------------- */
export function Sparkline({ data, width = 120, height = 36, positive, className }: { data: number[]; width?: number; height?: number; positive?: boolean; className?: string }) {
  const id = useId();
  if (data.length < 2) return null;
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
  const pts = data.map((v, i) => [(i / (data.length - 1)) * width, height - ((v - min) / span) * (height - 4) - 2]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
  const up = positive ?? data[data.length - 1] >= data[0];
  const color = up ? '#22d3a0' : '#ff4d6d';
  return (
    <svg viewBox={`0 0 ${width} ${height}`} className={cn('overflow-visible', className)} width="100%" height={height} preserveAspectRatio="none" aria-hidden>
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity=".35" />
          <stop offset="100%" stopColor={color} stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d={`${d}L${width},${height}L0,${height}Z`} fill={`url(#${id})`} />
      <path d={d} fill="none" stroke={color} strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
    </svg>
  );
}

/* ---------------- Area chart ---------------- */
export function AreaChart({ data, height = 200, color = '#1f8bff', format = (v: number) => v.toFixed(0), labels }: { data: number[]; height?: number; color?: string; format?: (v: number) => string; labels?: string[] }) {
  const id = useId();
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const W = 600, H = height, P = 8;
  const min = Math.min(...data), max = Math.max(...data), span = max - min || 1;
  const pts = data.map((v, i) => [P + (i / (data.length - 1)) * (W - P * 2), H - 18 - ((v - min) / span) * (H - 40)]);
  const d = pts.map((p, i) => `${i ? 'L' : 'M'}${p[0]},${p[1]}`).join('');
  const onMove = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    setHover(Math.max(0, Math.min(data.length - 1, Math.round(((x - P) / (W - P * 2)) * (data.length - 1)))));
  };
  return (
    <div className="relative">
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" onPointerMove={onMove} onPointerLeave={() => setHover(null)} className="touch-none" role="img" aria-label="Area chart">
        <defs>
          <linearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={color} stopOpacity=".45" />
            <stop offset="100%" stopColor={color} stopOpacity="0" />
          </linearGradient>
        </defs>
        {[0.25, 0.5, 0.75].map((g) => <line key={g} x1="0" x2={W} y1={H * g} y2={H * g} stroke="rgba(124,196,255,.06)" strokeDasharray="4 6" />)}
        <path d={`${d}L${W - P},${H}L${P},${H}Z`} fill={`url(#${id})`} />
        <path d={d} fill="none" stroke={color} strokeWidth="2.2" vectorEffect="non-scaling-stroke" style={{ filter: `drop-shadow(0 0 8px ${color}99)` }} />
        {hover !== null && (
          <>
            <line x1={pts[hover][0]} x2={pts[hover][0]} y1="0" y2={H} stroke="rgba(255,255,255,.2)" vectorEffect="non-scaling-stroke" />
            <circle cx={pts[hover][0]} cy={pts[hover][1]} r="4" fill={color} stroke="#fff" strokeWidth="1.5" vectorEffect="non-scaling-stroke" />
          </>
        )}
      </svg>
      {hover !== null && (
        <div className="glass-strong pointer-events-none absolute top-1 rounded-lg px-2 py-1 text-xs" style={{ left: `clamp(0px, calc(${(pts[hover][0] / W) * 100}% - 40px), calc(100% - 90px))` }}>
          <span className="num font-semibold text-white">{format(data[hover])}</span>
          {labels?.[hover] && <span className="ml-1 text-slate-400">{labels[hover]}</span>}
        </div>
      )}
    </div>
  );
}

/* ---------------- Candlestick chart ---------------- */
export function CandleChart({ candles, height = 320, decimals = 5, levels = [] }: { candles: Candle[]; height?: number; decimals?: number; levels?: { price: number; label: string; tone: 'bull' | 'bear' | 'blue' }[] }) {
  const ref = useRef<SVGSVGElement>(null);
  const [hover, setHover] = useState<number | null>(null);
  const W = 800, H = height, AX = 64, VOL = 40;
  const { min, max } = useMemo(() => {
    const ps = candles.flatMap((c) => [c.h, c.l]).concat(levels.map((l) => l.price));
    const mn = Math.min(...ps), mx = Math.max(...ps), pad = (mx - mn) * 0.06;
    return { min: mn - pad, max: mx + pad };
  }, [candles, levels]);
  const maxV = Math.max(...candles.map((c) => c.v));
  const plotH = H - VOL - 8;
  const y = (p: number) => ((max - p) / (max - min)) * plotH;
  const cw = (W - AX) / candles.length;
  const ticks = Array.from({ length: 5 }, (_, i) => min + ((max - min) * (i + 0.5)) / 5);
  const last = candles[candles.length - 1];
  const hc = hover !== null ? candles[hover] : null;

  const onMove = (e: React.PointerEvent) => {
    const r = ref.current!.getBoundingClientRect();
    const x = ((e.clientX - r.left) / r.width) * W;
    const i = Math.floor(x / cw);
    setHover(i >= 0 && i < candles.length ? i : null);
  };

  return (
    <div className="relative">
      {hc && (
        <div className="num absolute left-2 top-2 z-10 flex flex-wrap gap-x-3 gap-y-0.5 rounded-lg bg-ink-900/80 px-2 py-1 text-[11px] text-slate-300 backdrop-blur">
          <span>O <b className="text-white">{hc.o.toFixed(decimals)}</b></span>
          <span>H <b className="text-bull">{hc.h.toFixed(decimals)}</b></span>
          <span>L <b className="text-bear">{hc.l.toFixed(decimals)}</b></span>
          <span>C <b className="text-white">{hc.c.toFixed(decimals)}</b></span>
        </div>
      )}
      <svg ref={ref} viewBox={`0 0 ${W} ${H}`} width="100%" height={H} preserveAspectRatio="none" onPointerMove={onMove} onPointerLeave={() => setHover(null)} className="touch-none select-none" role="img" aria-label="Candlestick price chart">
        {ticks.map((t) => (
          <g key={t}>
            <line x1="0" x2={W - AX} y1={y(t)} y2={y(t)} stroke="rgba(124,196,255,.06)" />
            <text x={W - AX + 6} y={y(t) + 3} fontSize="10" fill="#64748b" fontFamily="JetBrains Mono">{t.toFixed(decimals)}</text>
          </g>
        ))}
        {levels.map((l) => {
          const col = l.tone === 'bull' ? '#22d3a0' : l.tone === 'bear' ? '#ff4d6d' : '#4aa8ff';
          return (
            <g key={l.label + l.price}>
              <line x1="0" x2={W - AX} y1={y(l.price)} y2={y(l.price)} stroke={col} strokeDasharray="6 5" strokeOpacity=".7" vectorEffect="non-scaling-stroke" />
              <rect x={W - AX} y={y(l.price) - 8} width={AX} height="16" fill={col} fillOpacity=".18" />
              <text x={W - AX + 4} y={y(l.price) + 3} fontSize="9.5" fill={col} fontFamily="JetBrains Mono">{l.label}</text>
            </g>
          );
        })}
        {candles.map((c, i) => {
          const up = c.c >= c.o, x = i * cw + cw / 2, col = up ? '#22d3a0' : '#ff4d6d';
          const bt = y(Math.max(c.o, c.c)), bh = Math.max(1, Math.abs(y(c.o) - y(c.c)));
          return (
            <g key={c.t} opacity={hover === null || hover === i ? 1 : 0.55}>
              <line x1={x} x2={x} y1={y(c.h)} y2={y(c.l)} stroke={col} strokeWidth="1" vectorEffect="non-scaling-stroke" />
              <rect x={x - cw * 0.32} y={bt} width={cw * 0.64} height={bh} fill={up ? col : col} fillOpacity={up ? 0.9 : 0.9} rx="1" />
              <rect x={x - cw * 0.32} y={H - (c.v / maxV) * VOL} width={cw * 0.64} height={(c.v / maxV) * VOL} fill={col} fillOpacity=".18" />
            </g>
          );
        })}
        <line x1="0" x2={W - AX} y1={y(last.c)} y2={y(last.c)} stroke="#4aa8ff" strokeDasharray="2 3" vectorEffect="non-scaling-stroke" />
        <rect x={W - AX} y={y(last.c) - 9} width={AX} height="18" fill="#1f8bff" rx="3" />
        <text x={W - AX + 5} y={y(last.c) + 3.5} fontSize="10" fill="#fff" fontWeight="600" fontFamily="JetBrains Mono">{last.c.toFixed(decimals)}</text>
        {hover !== null && <line x1={hover * cw + cw / 2} x2={hover * cw + cw / 2} y1="0" y2={H} stroke="rgba(255,255,255,.18)" strokeDasharray="3 3" vectorEffect="non-scaling-stroke" />}
      </svg>
    </div>
  );
}

/* ---------------- Sentiment gauge ---------------- */
export function SentimentGauge({ value, size = 200, label }: { value: number; size?: number; label?: string }) {
  const id = useId();
  const r = size / 2 - 14, cx = size / 2, cy = size / 2;
  const ang = Math.PI * (1 - value / 100);
  const nx = cx + Math.cos(ang) * (r - 14), ny = cy - Math.sin(ang) * (r - 14);
  const arc = `M ${cx - r} ${cy} A ${r} ${r} 0 0 1 ${cx + r} ${cy}`;
  return (
    <svg viewBox={`0 0 ${size} ${size / 2 + 20}`} width="100%" style={{ maxWidth: size }} role="img" aria-label={`Market sentiment ${value}% bullish`}>
      <defs>
        <linearGradient id={id} x1="0" x2="1">
          <stop offset="0%" stopColor="#ff4d6d" />
          <stop offset="50%" stopColor="#64748b" />
          <stop offset="100%" stopColor="#22d3a0" />
        </linearGradient>
      </defs>
      <path d={arc} stroke="rgba(255,255,255,.06)" strokeWidth="14" fill="none" strokeLinecap="round" />
      <path d={arc} stroke={`url(#${id})`} strokeWidth="14" fill="none" strokeLinecap="round" strokeDasharray={Math.PI * r} strokeDashoffset={0} opacity=".9" />
      <line x1={cx} y1={cy} x2={nx} y2={ny} stroke="#fff" strokeWidth="3" strokeLinecap="round" style={{ transition: 'all 1s ease' }} />
      <circle cx={cx} cy={cy} r="7" fill="#1f8bff" stroke="#fff" strokeWidth="2" />
      <text x={cx} y={cy + 20} textAnchor="middle" fontSize="11" fill="#94a3b8">{label}</text>
    </svg>
  );
}
