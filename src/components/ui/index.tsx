import { forwardRef, useEffect, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes } from 'react';
import { AlertTriangle, Inbox, Loader2, RefreshCw, X, FlaskConical } from 'lucide-react';
import { cn } from '@/utils/cn';
import { PAIR_META } from '@/utils/format';
import type { Direction, Pair, SignalStatus } from '@/types';

/* ---------------- Card ---------------- */
export function Card({ className, children, glow, as: As = 'div', ...rest }: { className?: string; children: ReactNode; glow?: boolean; as?: 'div' | 'section' | 'article' } & React.HTMLAttributes<HTMLElement>) {
  return (
    <As className={cn('glass relative rounded-2xl', glow && 'shadow-[0_0_60px_-20px_rgba(31,139,255,.45)]', className)} {...rest}>
      {children}
    </As>
  );
}

export function SectionHeader({ title, subtitle, icon, action, className }: { title: string; subtitle?: string; icon?: ReactNode; action?: ReactNode; className?: string }) {
  return (
    <div className={cn('mb-4 flex items-start justify-between gap-3', className)}>
      <div className="flex min-w-0 items-center gap-3">
        {icon && <div className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-electric-500/10 text-electric-400 ring-1 ring-electric-500/20">{icon}</div>}
        <div className="min-w-0">
          <h2 className="truncate font-display text-base font-semibold text-white sm:text-lg">{title}</h2>
          {subtitle && <p className="truncate text-xs text-slate-400">{subtitle}</p>}
        </div>
      </div>
      {action}
    </div>
  );
}

/* ---------------- Button ---------------- */
type Variant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'premium' | 'outline';
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: Variant; size?: 'sm' | 'md' | 'lg'; loading?: boolean; icon?: ReactNode }
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button({ variant = 'primary', size = 'md', loading, icon, className, children, disabled, ...rest }, ref) {
  return (
    <button
      ref={ref}
      disabled={disabled || loading}
      className={cn(
        'inline-flex select-none items-center justify-center gap-2 rounded-xl font-semibold transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-400 focus-visible:ring-offset-2 focus-visible:ring-offset-ink-950 disabled:cursor-not-allowed disabled:opacity-50 active:scale-[.98]',
        size === 'sm' && 'h-8 px-3 text-xs',
        size === 'md' && 'h-10 px-4 text-sm',
        size === 'lg' && 'h-12 px-6 text-sm sm:text-base',
        variant === 'primary' && 'bg-gradient-to-b from-electric-500 to-electric-600 text-white shadow-[0_8px_24px_-8px_rgba(31,139,255,.7)] hover:from-electric-400 hover:to-electric-500',
        variant === 'secondary' && 'bg-white/5 text-slate-100 ring-1 ring-white/10 hover:bg-white/10',
        variant === 'outline' && 'text-electric-300 ring-1 ring-electric-500/40 hover:bg-electric-500/10',
        variant === 'ghost' && 'text-slate-300 hover:bg-white/5 hover:text-white',
        variant === 'danger' && 'bg-bear/15 text-bear ring-1 ring-bear/30 hover:bg-bear/25',
        variant === 'premium' && 'cta-glow bg-gradient-to-r from-amber-400 via-amber-300 to-amber-500 text-ink-950 tracking-wide hover:brightness-110',
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
      {children}
    </button>
  );
});

/* ---------------- Badges ---------------- */
export function Badge({ children, tone = 'neutral', className }: { children: ReactNode; tone?: 'neutral' | 'blue' | 'bull' | 'bear' | 'gold' | 'warn'; className?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 whitespace-nowrap rounded-full px-2 py-0.5 text-[11px] font-semibold ring-1 ring-inset',
      tone === 'neutral' && 'bg-white/5 text-slate-300 ring-white/10',
      tone === 'blue' && 'bg-electric-500/10 text-electric-300 ring-electric-500/30',
      tone === 'bull' && 'bg-bull/10 text-bull ring-bull/30',
      tone === 'bear' && 'bg-bear/10 text-bear ring-bear/30',
      tone === 'gold' && 'bg-amber-400/10 text-amber-300 ring-amber-400/30',
      tone === 'warn' && 'bg-orange-500/10 text-orange-300 ring-orange-500/30',
      className)}>
      {children}
    </span>
  );
}

export function DemoBadge({ className, label = 'Demo data' }: { className?: string; label?: string }) {
  return (
    <span title="Demonstration data — will be replaced by live backend data" className={cn('inline-flex items-center gap-1 rounded-full bg-fuchsia-500/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-fuchsia-300 ring-1 ring-inset ring-fuchsia-500/30', className)}>
      <FlaskConical className="h-3 w-3" /> {label}
    </span>
  );
}

export function DirectionBadge({ d, size = 'md' }: { d: Direction; size?: 'sm' | 'md' | 'lg' }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-lg font-bold tracking-wider ring-1 ring-inset',
      size === 'sm' && 'px-1.5 py-0.5 text-[10px]', size === 'md' && 'px-2.5 py-1 text-xs', size === 'lg' && 'px-3.5 py-1.5 text-sm',
      d === 'BUY' ? 'bg-bull/15 text-bull ring-bull/40' : 'bg-bear/15 text-bear ring-bear/40')}>
      {d === 'BUY' ? '▲' : '▼'} {d}
    </span>
  );
}

export function StatusBadge({ s }: { s: SignalStatus }) {
  const tone = s === 'Active' ? 'blue' : s === 'TP Hit' ? 'bull' : s === 'SL Hit' ? 'bear' : s === 'Pending' ? 'warn' : 'neutral';
  return <Badge tone={tone}>{s === 'Active' && <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-electric-400" />}{s}</Badge>;
}

export function PairIcon({ pair, size = 40 }: { pair: Pair; size?: number }) {
  const m = PAIR_META[pair];
  return (
    <div className="relative shrink-0" style={{ width: size, height: size }} aria-hidden>
      <div className={cn('absolute left-0 top-0 grid place-items-center rounded-full bg-gradient-to-br font-bold text-white ring-2 ring-ink-900', m.color)} style={{ width: size * 0.72, height: size * 0.72, fontSize: size * 0.28 }}>{m.base}</div>
      <div className="absolute bottom-0 right-0 grid place-items-center rounded-full bg-ink-600 font-bold text-slate-200 ring-2 ring-ink-900" style={{ width: size * 0.5, height: size * 0.5, fontSize: size * 0.2 }}>{m.quote}</div>
    </div>
  );
}

/* ---------------- Confidence ring ---------------- */
export function ConfidenceRing({ value, size = 64, stroke = 6, label = 'AI conf.' }: { value: number; size?: number; stroke?: number; label?: string }) {
  const r = (size - stroke) / 2, c = 2 * Math.PI * r;
  const color = value >= 80 ? '#22d3a0' : value >= 65 ? '#4aa8ff' : '#f59e0b';
  return (
    <div className="relative grid place-items-center" style={{ width: size, height: size }} role="img" aria-label={`AI confidence ${value}%`}>
      <svg width={size} height={size} className="-rotate-90">
        <circle cx={size / 2} cy={size / 2} r={r} stroke="rgba(255,255,255,.07)" strokeWidth={stroke} fill="none" />
        <circle cx={size / 2} cy={size / 2} r={r} stroke={color} strokeWidth={stroke} fill="none" strokeLinecap="round"
          strokeDasharray={c} strokeDashoffset={c - (value / 100) * c} style={{ transition: 'stroke-dashoffset 1s ease', filter: `drop-shadow(0 0 6px ${color}88)` }} />
      </svg>
      <div className="absolute text-center leading-none">
        <div className="num font-bold text-white" style={{ fontSize: size * 0.24 }}>{value}%</div>
        {size >= 60 && <div className="mt-0.5 text-[9px] uppercase tracking-wider text-slate-500">{label}</div>}
      </div>
    </div>
  );
}

export function ProgressBar({ value, tone = 'blue', className }: { value: number; tone?: 'blue' | 'bull' | 'bear' | 'gold'; className?: string }) {
  return (
    <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-white/5', className)} role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={100}>
      <div className={cn('h-full rounded-full transition-all duration-700',
        tone === 'blue' && 'bg-gradient-to-r from-electric-600 to-electric-300', tone === 'bull' && 'bg-bull', tone === 'bear' && 'bg-bear', tone === 'gold' && 'bg-gradient-to-r from-amber-500 to-amber-300')}
        style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

/* ---------------- States ---------------- */
export function Skeleton({ className }: { className?: string }) {
  return <div className={cn('shimmer-bg rounded-lg', className)} />;
}
export function LoadingState({ rows = 3, className }: { rows?: number; className?: string }) {
  return (
    <div className={cn('space-y-3', className)} aria-busy="true" aria-label="Loading">
      {Array.from({ length: rows }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
    </div>
  );
}
export function ErrorState({ message, onRetry, className }: { message?: string; onRetry?: () => void; className?: string }) {
  return (
    <div role="alert" className={cn('flex flex-col items-center gap-3 rounded-2xl border border-bear/20 bg-bear/5 p-6 text-center', className)}>
      <AlertTriangle className="h-7 w-7 text-bear" />
      <div>
        <p className="font-semibold text-white">Something went wrong</p>
        <p className="mt-1 text-sm text-slate-400">{message ?? 'We could not load this data.'}</p>
      </div>
      {onRetry && <Button variant="secondary" size="sm" icon={<RefreshCw className="h-3.5 w-3.5" />} onClick={onRetry}>Try again</Button>}
    </div>
  );
}
export function EmptyState({ title, message, action, icon, className }: { title: string; message?: string; action?: ReactNode; icon?: ReactNode; className?: string }) {
  return (
    <div className={cn('flex flex-col items-center gap-3 rounded-2xl border border-dashed border-white/10 p-8 text-center', className)}>
      <div className="grid h-12 w-12 place-items-center rounded-2xl bg-white/5 text-slate-400">{icon ?? <Inbox className="h-6 w-6" />}</div>
      <div>
        <p className="font-semibold text-white">{title}</p>
        {message && <p className="mt-1 max-w-sm text-sm text-slate-400">{message}</p>}
      </div>
      {action}
    </div>
  );
}

/* ---------------- Forms ---------------- */
export function Field({ label, htmlFor, hint, error, children }: { label: string; htmlFor: string; hint?: string; error?: string; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-medium text-slate-300">{label}</label>
      {children}
      {error ? <p className="text-xs text-bear" role="alert">{error}</p> : hint ? <p className="text-xs text-slate-500">{hint}</p> : null}
    </div>
  );
}
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean; leftIcon?: ReactNode }>(function Input({ className, invalid, leftIcon, ...rest }, ref) {
  return (
    <div className="relative">
      {leftIcon && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">{leftIcon}</span>}
      <input ref={ref} aria-invalid={invalid || undefined}
        className={cn('h-11 w-full rounded-xl border bg-ink-900/70 px-3.5 text-sm text-white placeholder:text-slate-500 transition focus:outline-none focus:ring-2',
          invalid ? 'border-bear/50 focus:ring-bear/40' : 'border-white/10 focus:border-electric-500/60 focus:ring-electric-500/30', leftIcon && 'pl-10', className)} {...rest} />
    </div>
  );
});
export function Select({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select className={cn('h-11 w-full rounded-xl border border-white/10 bg-ink-900/70 px-3 text-sm text-white focus:border-electric-500/60 focus:outline-none focus:ring-2 focus:ring-electric-500/30', className)} {...rest}>
      {children}
    </select>
  );
}
export function Toggle({ checked, onChange, label, id }: { checked: boolean; onChange: (v: boolean) => void; label: string; id: string }) {
  return (
    <button id={id} type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={cn('relative h-6 w-11 shrink-0 rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-electric-400', checked ? 'bg-electric-500' : 'bg-white/10')}>
      <span className={cn('absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all', checked ? 'left-[22px]' : 'left-0.5')} />
    </button>
  );
}

/* ---------------- Tabs (pill) ---------------- */
export function Tabs<T extends string>({ value, onChange, options, className }: { value: T; onChange: (v: T) => void; options: { value: T; label: ReactNode }[]; className?: string }) {
  return (
    <div role="tablist" className={cn('inline-flex max-w-full gap-1 overflow-x-auto rounded-xl bg-white/5 p-1 ring-1 ring-white/5', className)}>
      {options.map((o) => (
        <button key={o.value} role="tab" aria-selected={value === o.value} onClick={() => onChange(o.value)}
          className={cn('whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition', value === o.value ? 'bg-electric-500/20 text-white ring-1 ring-electric-500/40' : 'text-slate-400 hover:text-white')}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Modal ---------------- */
export function Modal({ open, onClose, children, className, labelledBy }: { open: boolean; onClose: () => void; children: ReactNode; className?: string; labelledBy?: string }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = prev; };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[90] flex items-end justify-center p-0 sm:items-center sm:p-4" role="dialog" aria-modal="true" aria-labelledby={labelledBy}>
      <div className="absolute inset-0 bg-ink-950/80 backdrop-blur-sm" onClick={onClose} />
      <div className={cn('glass-strong relative max-h-[92vh] w-full animate-fade-up overflow-y-auto rounded-t-3xl p-6 sm:max-w-lg sm:rounded-3xl', className)}>
        <button onClick={onClose} aria-label="Close dialog" className="absolute right-4 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white"><X className="h-5 w-5" /></button>
        {children}
      </div>
    </div>
  );
}
