import { useState, type FormEvent, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Eye, EyeOff, Lock, Mail, User, CheckCircle2, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { authApi, ApiError } from '@/services/api';
import { Button, Field, Input } from '@/components/ui';
import { Logo } from '@/components/layout/Logo';
import { USE_MOCK_API } from '@/config/env';

function AuthShell({ title, subtitle, children, footer }: { title: string; subtitle: string; children: ReactNode; footer?: ReactNode }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden px-4 py-10">
      <div className="grid-bg pointer-events-none absolute inset-0 opacity-60 [mask-image:radial-gradient(ellipse_at_center,black,transparent_70%)]" />
      <div className="pointer-events-none absolute left-1/2 top-1/4 h-80 w-80 -translate-x-1/2 animate-glow rounded-full bg-electric-500/20 blur-3xl" />
      <div className="relative w-full max-w-md">
        <Link to="/welcome" className="mb-8 flex justify-center"><Logo /></Link>
        <div className="glass-strong rounded-3xl p-6 shadow-2xl sm:p-8">
          <h1 className="font-display text-2xl font-bold text-white">{title}</h1>
          <p className="mt-1 text-sm text-slate-400">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
        {footer && <div className="mt-6 text-center text-sm text-slate-400">{footer}</div>}
        {USE_MOCK_API && (
          <p className="mt-4 flex items-start justify-center gap-1.5 text-center text-[11px] text-slate-500">
            <ShieldAlert className="mt-px h-3.5 w-3.5 shrink-0 text-fuchsia-400" />
            Demo mode: authentication is simulated locally and is not secure. Connect the auth backend before going live.
          </p>
        )}
      </div>
    </div>
  );
}

function PasswordInput({ id, value, onChange, invalid, autoComplete }: { id: string; value: string; onChange: (v: string) => void; invalid?: boolean; autoComplete: string }) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Input id={id} type={show ? 'text' : 'password'} value={value} onChange={(e) => onChange(e.target.value)} invalid={invalid} autoComplete={autoComplete} leftIcon={<Lock className="h-4 w-4" />} className="pr-11" required />
      <button type="button" onClick={() => setShow(!show)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white" aria-label={show ? 'Hide password' : 'Show password'}>
        {show ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

export function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const loc = useLocation() as { state?: { from?: string } };
  const [email, setEmail] = useState('');
  const [pw, setPw] = useState('');
  const [remember, setRemember] = useState(true);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(null);
    if (!/^\S+@\S+\.\S+$/.test(email)) return setErr('Please enter a valid email address.');
    if (pw.length < 6) return setErr('Password must be at least 6 characters.');
    setBusy(true);
    try { await login(email, pw, remember); toast('success', 'Welcome back'); nav(loc.state?.from ?? '/', { replace: true }); }
    catch (e) { setErr(e instanceof ApiError ? e.message : 'Sign in failed.'); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Sign in" subtitle="Access your AI trading intelligence dashboard." footer={<>New to the platform? <Link to="/register" className="font-semibold text-electric-300 hover:text-electric-200">Create an account</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Email address" htmlFor="email"><Input id="email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} leftIcon={<Mail className="h-4 w-4" />} placeholder="you@example.com" required /></Field>
        <Field label="Password" htmlFor="password"><PasswordInput id="password" value={pw} onChange={setPw} autoComplete="current-password" /></Field>
        <div className="flex items-center justify-between text-xs">
          <label className="flex cursor-pointer items-center gap-2 text-slate-400"><input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} className="h-4 w-4 rounded accent-electric-500" /> Remember me</label>
          <Link to="/forgot-password" className="font-medium text-electric-300 hover:text-electric-200">Forgot password?</Link>
        </div>
        {err && <p role="alert" className="rounded-xl bg-bear/10 px-3 py-2 text-xs text-bear ring-1 ring-bear/30">{err}</p>}
        <Button type="submit" size="lg" className="w-full" loading={busy}>Sign in</Button>
        {USE_MOCK_API && <Button type="button" variant="secondary" className="w-full" onClick={() => { setEmail('alex.morgan@example.com'); setPw('demo1234'); }}>Fill demo credentials</Button>}
      </form>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', pw: '', pw2: '', terms: false });
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [busy, setBusy] = useState(false);
  const strength = [/.{8,}/, /[A-Z]/, /[0-9]/, /[^A-Za-z0-9]/].filter((r) => r.test(f.pw)).length;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (f.name.trim().length < 2) er.name = 'Please enter your full name.';
    if (!/^\S+@\S+\.\S+$/.test(f.email)) er.email = 'Please enter a valid email address.';
    if (f.pw.length < 8) er.pw = 'Use at least 8 characters.';
    if (f.pw !== f.pw2) er.pw2 = 'Passwords do not match.';
    if (!f.terms) er.terms = 'You must accept the terms and risk disclosure.';
    setErrors(er);
    if (Object.keys(er).length) return;
    setBusy(true);
    try { await register(f.name.trim(), f.email, f.pw); toast('success', 'Account created', 'Welcome to QuantEdge AI.'); nav('/', { replace: true }); }
    catch (e) { setErrors({ form: e instanceof ApiError ? e.message : 'Registration failed.' }); }
    finally { setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" subtitle="Start with free AI signal previews. Upgrade anytime." footer={<>Already have an account? <Link to="/login" className="font-semibold text-electric-300 hover:text-electric-200">Sign in</Link></>}>
      <form onSubmit={submit} className="space-y-4" noValidate>
        <Field label="Full name" htmlFor="name" error={errors.name}><Input id="name" autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} invalid={!!errors.name} leftIcon={<User className="h-4 w-4" />} /></Field>
        <Field label="Email address" htmlFor="remail" error={errors.email}><Input id="remail" type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} invalid={!!errors.email} leftIcon={<Mail className="h-4 w-4" />} /></Field>
        <Field label="Password" htmlFor="rpw" error={errors.pw}>
          <PasswordInput id="rpw" value={f.pw} onChange={(v) => setF({ ...f, pw: v })} invalid={!!errors.pw} autoComplete="new-password" />
          <div className="mt-2 flex gap-1" aria-label={`Password strength ${strength} of 4`}>
            {[0, 1, 2, 3].map((i) => <span key={i} className={`h-1 flex-1 rounded-full ${i < strength ? (strength >= 3 ? 'bg-bull' : 'bg-amber-400') : 'bg-white/10'}`} />)}
          </div>
        </Field>
        <Field label="Confirm password" htmlFor="rpw2" error={errors.pw2}><PasswordInput id="rpw2" value={f.pw2} onChange={(v) => setF({ ...f, pw2: v })} invalid={!!errors.pw2} autoComplete="new-password" /></Field>
        <div>
          <label className="flex cursor-pointer items-start gap-2 text-xs text-slate-400">
            <input type="checkbox" checked={f.terms} onChange={(e) => setF({ ...f, terms: e.target.checked })} className="mt-0.5 h-4 w-4 accent-electric-500" />
            I agree to the Terms of Service and understand that trading carries a high level of risk and AI signals are not financial advice.
          </label>
          {errors.terms && <p className="mt-1 text-xs text-bear">{errors.terms}</p>}
        </div>
        {errors.form && <p role="alert" className="rounded-xl bg-bear/10 px-3 py-2 text-xs text-bear ring-1 ring-bear/30">{errors.form}</p>}
        <Button type="submit" size="lg" className="w-full" loading={busy}>Create free account</Button>
      </form>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [err, setErr] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const submit = async (e: FormEvent) => {
    e.preventDefault(); setErr(null); setBusy(true);
    try { await authApi.forgotPassword(email); setSent(true); }
    catch (e) { setErr(e instanceof ApiError ? e.message : 'Request failed.'); }
    finally { setBusy(false); }
  };
  return (
    <AuthShell title="Reset your password" subtitle="We'll email you a secure link to reset your password." footer={<Link to="/login" className="inline-flex items-center gap-1 font-semibold text-electric-300"><ArrowLeft className="h-4 w-4" /> Back to sign in</Link>}>
      {sent ? (
        <div className="text-center">
          <CheckCircle2 className="mx-auto h-12 w-12 text-bull" />
          <p className="mt-3 font-semibold text-white">Check your inbox</p>
          <p className="mt-1 text-sm text-slate-400">If an account exists for <b className="text-slate-200">{email}</b>, a reset link has been sent.</p>
          {USE_MOCK_API && <p className="mt-3 text-[11px] text-fuchsia-300">Demo mode: no email is actually sent.</p>}
          <Button variant="secondary" className="mt-5" onClick={() => setSent(false)}>Use a different email</Button>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4" noValidate>
          <Field label="Email address" htmlFor="femail"><Input id="femail" type="email" value={email} onChange={(e) => setEmail(e.target.value)} leftIcon={<Mail className="h-4 w-4" />} autoComplete="email" required /></Field>
          {err && <p role="alert" className="rounded-xl bg-bear/10 px-3 py-2 text-xs text-bear ring-1 ring-bear/30">{err}</p>}
          <Button type="submit" size="lg" className="w-full" loading={busy}>Send reset link</Button>
        </form>
      )}
    </AuthShell>
  );
}
