import { useEffect, useState, type FormEvent } from 'react';
import { Camera, Mail, MapPin, Phone, Save, User } from 'lucide-react';
import { useAsync } from '@/hooks/useAsync';
import { accountApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useAccess } from '@/context/AccessContext';
import { useToast } from '@/context/ToastContext';
import { SubscriptionStatusCard } from '@/components/dashboard/Widgets';
import { Badge, Button, Card, ErrorState, Field, Input, SectionHeader, Select, Skeleton } from '@/components/ui';
import { PremiumBadge } from '@/components/premium/Locked';
import type { Account } from '@/types';
import { formatDate } from '@/utils/format';

export default function ProfilePage() {
  const { updateUser } = useAuth();
  const { isPremium, status } = useAccess();
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => accountApi.get(), []);
  const [form, setForm] = useState<Account | null>(null);
  const [saving, setSaving] = useState(false);
  useEffect(() => { if (data) setForm(data); }, [data]);

  const save = async (e: FormEvent) => {
    e.preventDefault();
    if (!form) return;
    if (form.name.trim().length < 2) return toast('error', 'Please enter your name');
    setSaving(true);
    try {
      const initials = form.name.trim().split(/\s+/).map((s) => s[0]).join('').slice(0, 2).toUpperCase();
      const next = await accountApi.update({ ...form, avatarInitials: initials });
      setData(next); updateUser({ name: next.name, avatarInitials: initials });
      toast('success', 'Profile updated');
    } catch { toast('error', 'Could not save profile'); }
    finally { setSaving(false); }
  };

  if (loading && !data) return <Skeleton className="h-96 rounded-3xl" />;
  if (error || !form) return <ErrorState onRetry={reload} message={error?.message} />;
  const dirty = JSON.stringify(form) !== JSON.stringify(data);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden p-0">
        <div className="relative h-28 bg-gradient-to-r from-electric-700/50 via-electric-500/30 to-amber-500/20"><div className="grid-bg absolute inset-0 opacity-50" /></div>
        <div className="flex flex-col gap-4 px-5 pb-5 sm:flex-row sm:items-end">
          <div className="relative -mt-12">
            <div className="grid h-24 w-24 place-items-center rounded-3xl bg-gradient-to-br from-electric-400 to-electric-700 text-3xl font-bold text-white ring-4 ring-ink-900">{form.avatarInitials}</div>
            <button type="button" onClick={() => toast('info', 'Avatar upload', 'Image upload will be enabled when the account backend is connected.')} className="absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-xl bg-ink-700 text-slate-300 ring-2 ring-ink-900 hover:text-white" aria-label="Change avatar"><Camera className="h-4 w-4" /></button>
          </div>
          <div className="flex-1">
            <h1 className="flex flex-wrap items-center gap-2 font-display text-2xl font-bold text-white">{data!.name} {isPremium ? <PremiumBadge label={status?.planName.toUpperCase()} /> : <Badge>FREE</Badge>}</h1>
            <p className="text-sm text-slate-400">{data!.email} · Member since {formatDate(data!.memberSince)}</p>
          </div>
        </div>
      </Card>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        <Card className="p-5">
          <SectionHeader title="Personal information" icon={<User className="h-4 w-4" />} />
          <form onSubmit={save} className="grid gap-4 sm:grid-cols-2">
            <Field label="Full name" htmlFor="p-name"><Input id="p-name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} leftIcon={<User className="h-4 w-4" />} /></Field>
            <Field label="Email" htmlFor="p-email" hint="Email changes require verification via the backend."><Input id="p-email" value={form.email} disabled leftIcon={<Mail className="h-4 w-4" />} /></Field>
            <Field label="Phone" htmlFor="p-phone"><Input id="p-phone" value={form.phone ?? ''} onChange={(e) => setForm({ ...form, phone: e.target.value })} leftIcon={<Phone className="h-4 w-4" />} /></Field>
            <Field label="Country" htmlFor="p-country"><Input id="p-country" value={form.country} onChange={(e) => setForm({ ...form, country: e.target.value })} leftIcon={<MapPin className="h-4 w-4" />} /></Field>
            <Field label="Timezone" htmlFor="p-tz">
              <Select id="p-tz" value={form.timezone} onChange={(e) => setForm({ ...form, timezone: e.target.value })}>
                {['Europe/London', 'Europe/Berlin', 'America/New_York', 'America/Chicago', 'Asia/Dubai', 'Asia/Singapore', 'Asia/Tokyo', 'Africa/Lagos', 'Africa/Johannesburg', 'Australia/Sydney'].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </Field>
            <Field label="Trading experience" htmlFor="p-exp">
              <Select id="p-exp" value={form.experience} onChange={(e) => setForm({ ...form, experience: e.target.value as Account['experience'] })}>
                {['Beginner', 'Intermediate', 'Advanced', 'Professional'].map((t) => <option key={t}>{t}</option>)}
              </Select>
            </Field>
            <div className="flex gap-2 sm:col-span-2">
              <Button type="submit" loading={saving} disabled={!dirty} icon={<Save className="h-4 w-4" />}>Save changes</Button>
              <Button type="button" variant="ghost" disabled={!dirty} onClick={() => setForm(data)}>Discard</Button>
            </div>
          </form>
        </Card>
        <SubscriptionStatusCard />
      </div>
    </div>
  );
}
