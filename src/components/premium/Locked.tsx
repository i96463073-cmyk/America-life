import type { ReactNode } from 'react';
import { Crown, Lock, Sparkles, ShieldCheck } from 'lucide-react';
import { cn } from '@/utils/cn';
import { Button } from '@/components/ui';
import { useAccess } from '@/context/AccessContext';

/**
 * SECURITY NOTE
 * These components NEVER receive the real locked value as a prop.
 * They render a decorative placeholder string that has no relation to
 * actual data — so nothing sensitive exists in the DOM, JS state or
 * network payload for unentitled users.
 */

const PLACEHOLDER_PATTERNS = ['8.8888', '88.888', '8,888.8', '0.0000', '888.88'];
export function placeholderFor(seed: string) {
  let h = 0; for (const ch of seed) h = (h * 31 + ch.charCodeAt(0)) | 0;
  return PLACEHOLDER_PATTERNS[Math.abs(h) % PLACEHOLDER_PATTERNS.length];
}

export function PremiumBadge({ className, label = 'PREMIUM' }: { className?: string; label?: string }) {
  return (
    <span className={cn('inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-300/20 to-amber-500/20 px-2 py-0.5 text-[10px] font-bold tracking-[.14em] text-amber-300 ring-1 ring-inset ring-amber-400/40', className)}>
      <Crown className="h-3 w-3" /> {label}
    </span>
  );
}

/** A single locked metric (e.g. Entry price). */
export function LockedValue({ label, seed, onUnlock, size = 'md', accent = 'neutral' }: { label: string; seed: string; onUnlock?: () => void; size?: 'sm' | 'md' | 'lg'; accent?: 'neutral' | 'bull' | 'bear' | 'blue' }) {
  return (
    <button type="button" onClick={onUnlock} aria-label={`${label}: locked — premium subscribers only`}
      className={cn('group relative w-full overflow-hidden rounded-xl text-left ring-1 ring-inset transition hover:ring-amber-400/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-400',
        'bg-gradient-to-b from-white/[.04] to-white/[.01] ring-white/10', size === 'sm' ? 'p-2.5' : 'p-3.5')}>
      <div className={cn('pointer-events-none absolute -inset-4 opacity-40 blur-2xl transition group-hover:opacity-70',
        accent === 'bull' && 'bg-bull/20', accent === 'bear' && 'bg-bear/20', accent === 'blue' && 'bg-electric-500/20', accent === 'neutral' && 'bg-amber-400/10')} />
      <div className="relative flex items-center justify-between gap-2">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">{label}</span>
        <Lock className="h-3 w-3 text-amber-300/80" />
      </div>
      <div className="relative mt-1.5 flex items-center gap-2">
        <span aria-hidden className={cn('num select-none font-bold text-white/90 blur-[6px]', size === 'lg' ? 'text-2xl' : size === 'md' ? 'text-lg' : 'text-sm')}>
          {placeholderFor(seed + label)}
        </span>
      </div>
      <div className="absolute inset-0 grid place-items-center opacity-0 transition group-hover:opacity-100">
        <span className="rounded-full bg-ink-950/80 px-2.5 py-1 text-[10px] font-bold tracking-wider text-amber-300 ring-1 ring-amber-400/40">UNLOCK</span>
      </div>
    </button>
  );
}

/** Visible preview text followed by blurred placeholder lines (no real text). */
export function LockedTextBlock({ preview, lines = 3, onUnlock, className }: { preview: string; lines?: number; onUnlock?: () => void; className?: string }) {
  const widths = ['w-full', 'w-11/12', 'w-4/5', 'w-10/12', 'w-3/5'];
  return (
    <div className={cn('relative', className)}>
      <p className="text-sm leading-relaxed text-slate-300">{preview}</p>
      <div className="relative mt-2.5 space-y-2" aria-hidden>
        {Array.from({ length: lines }).map((_, i) => (
          <div key={i} className={cn('h-2.5 rounded-full bg-gradient-to-r from-slate-400/30 via-slate-300/20 to-slate-400/10 blur-[2px]', widths[i % widths.length])} />
        ))}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-ink-900/30 to-ink-900/70" />
      </div>
      <button type="button" onClick={onUnlock} className="relative mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-amber-300 hover:text-amber-200">
        <Lock className="h-3.5 w-3.5" /> Continue reading with Premium
      </button>
    </div>
  );
}

/** Wrap a whole section that is unavailable to free users. Children must be placeholder-only. */
export function LockedSection({ title, description, children, className, compact }: { title: string; description?: string; children?: ReactNode; className?: string; compact?: boolean }) {
  const { openUpgrade } = useAccess();
  return (
    <div className={cn('relative overflow-hidden rounded-2xl', className)}>
      <div aria-hidden className="pointer-events-none select-none blur-[7px] saturate-50">{children}</div>
      <div className="absolute inset-0 bg-gradient-to-b from-ink-950/30 via-ink-950/60 to-ink-950/85" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-40 w-40 -translate-x-1/2 -translate-y-1/2 animate-glow rounded-full bg-amber-400/15 blur-3xl" />
      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center">
        <div className="grid h-11 w-11 place-items-center rounded-2xl bg-gradient-to-br from-amber-300/25 to-amber-600/25 ring-1 ring-amber-400/40">
          <Lock className="h-5 w-5 text-amber-300" />
        </div>
        <p className="mt-3 font-display text-sm font-semibold text-white">{title}</p>
        {!compact && description && <p className="mt-1 max-w-xs text-xs text-slate-400">{description}</p>}
        <Button variant="premium" size="sm" className="mt-3" icon={<Sparkles className="h-3.5 w-3.5" />} onClick={() => openUpgrade()}>Unlock</Button>
      </div>
    </div>
  );
}

/** Large animated call-to-action banner. */
export function UnlockCTA({ className, compact, title, message, buttonLabel = 'UNLOCK FULL SIGNAL' }: { className?: string; compact?: boolean; title?: ReactNode; message?: string; buttonLabel?: string }) {
  const { openUpgrade } = useAccess();
  return (
    <div className={cn('border-gradient relative overflow-hidden rounded-2xl bg-gradient-to-br from-amber-500/[.08] via-ink-900/80 to-electric-600/[.12] p-5 sm:p-6', className)}>
      <div className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 animate-glow rounded-full bg-amber-400/20 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-20 -left-10 h-48 w-48 animate-glow rounded-full bg-electric-500/20 blur-3xl [animation-delay:1.5s]" />
      <div className={cn('relative flex flex-col gap-4', !compact && 'sm:flex-row sm:items-center sm:justify-between')}>
        <div className="flex items-start gap-3.5">
          <div className="grid h-11 w-11 shrink-0 animate-float place-items-center rounded-xl bg-gradient-to-br from-amber-300 to-amber-600 shadow-[0_8px_30px_-6px_rgba(245,158,11,.6)]">
            <Crown className="h-5 w-5 text-ink-950" />
          </div>
          <div>
            <p className="font-display text-base font-bold text-white sm:text-lg">{title ?? <>Unlock the full power of <span className="text-gradient-gold">AI trading intelligence.</span></>}</p>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-slate-400 sm:text-sm">
              {message ?? 'Your next trading opportunity is waiting. Subscribe to access complete AI analysis, entry prices, stop loss and take profit levels.'}
            </p>
          </div>
        </div>
        <Button variant="premium" size="lg" className={cn('shrink-0', compact && 'w-full')} icon={<Sparkles className="h-4 w-4" />} onClick={() => openUpgrade()}>
          {buttonLabel}
        </Button>
      </div>
      {!compact && (
        <p className="relative mt-4 flex items-center gap-1.5 text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-electric-400" /> Locked values are never sent to your device until your subscription is verified server-side.
        </p>
      )}
    </div>
  );
}
