import { useState, type FormEvent } from 'react';
import { ChevronDown, LifeBuoy, Mail, MessageSquare, Send, BookOpen, Clock } from 'lucide-react';
import { supportApi, ApiError } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { useAuth } from '@/context/AuthContext';
import { Button, Card, Field, Input, SectionHeader, Select } from '@/components/ui';
import { env } from '@/config/env';
import { cn } from '@/utils/cn';

const FAQ = [
  { q: 'How are the AI signals generated?', a: 'Our AI engine combines multi-timeframe technical analysis, market structure detection, sentiment and macro-economic data. Each signal includes a confidence score reflecting how strongly the models agree.' },
  { q: 'What can I see on the free plan?', a: 'Free members see signal direction (BUY/SELL), AI confidence, market price, trend strength and partial AI analysis. Exact entry prices, stop losses, take-profit levels, risk-to-reward ratios and full AI reasoning are reserved for premium members.' },
  { q: 'Why can\'t I just inspect the page to see locked values?', a: 'Locked values are never sent to your device unless our servers verify an active subscription. The blurred fields you see are decorative placeholders, not hidden data.' },
  { q: 'Which instruments are covered?', a: 'EUR/USD, GBP/USD, GBP/JPY, USD/JPY, XAU/USD (Gold) and BTC/USD, with more instruments planned.' },
  { q: 'Are the performance figures real?', a: 'While the platform is in demonstration mode, all performance figures are clearly labelled demo data. Only results explicitly marked "Verified" will reflect audited live performance. Past performance never guarantees future results.' },
  { q: 'Is this financial advice?', a: 'No. AI signals and analysis are informational tools. Trading leveraged products carries substantial risk and you should only trade with capital you can afford to lose.' },
  { q: 'How do I cancel my subscription?', a: 'Once billing is live, you can manage or cancel your plan anytime from the Subscription page. Access continues until the end of the paid period.' },
];

export default function SupportPage() {
  const toast = useToast();
  const { user } = useAuth();
  const [open, setOpen] = useState<number | null>(0);
  const [f, setF] = useState({ subject: '', category: 'Signals', message: '' });
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(null);
    if (f.subject.trim().length < 3) return setErr('Please enter a subject.');
    setBusy(true);
    try {
      const r = await supportApi.submit(f);
      toast('success', `Ticket ${r.id} created`, 'Our team will reply to your registered email.');
      setF({ subject: '', category: 'Signals', message: '' });
    } catch (e) { setErr(e instanceof ApiError ? e.message : 'Could not submit ticket.'); }
    finally { setBusy(false); }
  };

  return (
    <div className="space-y-6">
      <div><h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Support & FAQ</h1><p className="mt-1 text-sm text-slate-400">We're here to help, {user?.name.split(' ')[0]}.</p></div>

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { i: Mail, t: 'Email support', d: env.supportEmail, a: () => (window.location.href = `mailto:${env.supportEmail}`) },
          { i: MessageSquare, t: 'Live chat', d: 'Available when support backend is connected', a: () => toast('info', 'Live chat', 'Live chat will be enabled once the support system is integrated.') },
          { i: BookOpen, t: 'Trading guide', d: 'Learn how to read AI signals', a: () => setOpen(1) },
        ].map((c) => (
          <button key={c.t} onClick={c.a} className="glass flex items-start gap-3 rounded-2xl p-4 text-left transition hover:-translate-y-0.5">
            <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-electric-500/10 text-electric-400 ring-1 ring-electric-500/25"><c.i className="h-5 w-5" /></div>
            <div className="min-w-0"><p className="font-semibold text-white">{c.t}</p><p className="truncate text-xs text-slate-400">{c.d}</p></div>
          </button>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
        <Card className="p-5">
          <SectionHeader title="Frequently asked questions" icon={<LifeBuoy className="h-4 w-4" />} />
          <div className="space-y-2">
            {FAQ.map((x, i) => (
              <div key={x.q} className="overflow-hidden rounded-xl bg-white/[.03] ring-1 ring-white/5">
                <button onClick={() => setOpen(open === i ? null : i)} aria-expanded={open === i} aria-controls={`faq-${i}`} className="flex w-full items-center justify-between gap-3 p-4 text-left text-sm font-medium text-white">
                  {x.q}<ChevronDown className={cn('h-4 w-4 shrink-0 text-slate-400 transition', open === i && 'rotate-180')} />
                </button>
                {open === i && <p id={`faq-${i}`} className="animate-fade-up px-4 pb-4 text-sm leading-relaxed text-slate-400">{x.a}</p>}
              </div>
            ))}
          </div>
        </Card>
        <Card className="p-5">
          <SectionHeader title="Contact support" subtitle="Average response: under 24h" icon={<Clock className="h-4 w-4" />} />
          <form onSubmit={submit} className="space-y-4" noValidate>
            <Field label="Subject" htmlFor="s-subj"><Input id="s-subj" value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })} placeholder="How can we help?" /></Field>
            <Field label="Category" htmlFor="s-cat"><Select id="s-cat" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{['Signals', 'AI analysis', 'Account', 'Subscription & billing', 'Technical issue', 'Other'].map((c) => <option key={c}>{c}</option>)}</Select></Field>
            <Field label="Message" htmlFor="s-msg">
              <textarea id="s-msg" rows={5} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} placeholder="Describe your question or issue…" className="w-full rounded-xl border border-white/10 bg-ink-900/70 p-3.5 text-sm text-white placeholder:text-slate-500 focus:border-electric-500/60 focus:outline-none focus:ring-2 focus:ring-electric-500/30" />
            </Field>
            {err && <p role="alert" className="rounded-xl bg-bear/10 px-3 py-2 text-xs text-bear ring-1 ring-bear/30">{err}</p>}
            <Button type="submit" className="w-full" loading={busy} icon={<Send className="h-4 w-4" />}>Send message</Button>
          </form>
        </Card>
      </div>
    </div>
  );
}
