import { env } from '@/config/env';

export function Logo({ compact }: { compact?: boolean }) {
  const [a, ...rest] = env.appName.split(' ');
  return (
    <div className="flex items-center gap-2.5">
      <div className="relative grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-electric-400 to-electric-700 shadow-[0_6px_24px_-6px_rgba(31,139,255,.8)]">
        <svg viewBox="0 0 24 24" className="h-5 w-5 text-white" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M3 17l5-5 4 3 8-9" /><path d="M15 6h5v5" />
        </svg>
        <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-amber-400 ring-2 ring-ink-900" />
      </div>
      {!compact && (
        <div className="leading-none">
          <p className="font-display text-lg font-bold tracking-tight text-white">{a}<span className="text-electric-400"> {rest.join(' ')}</span></p>
          <p className="mt-0.5 text-[9px] font-semibold uppercase tracking-[.25em] text-slate-500">Trading Intelligence</p>
        </div>
      )}
    </div>
  );
}
