import { useState } from 'react';
import { Bell, Brain, CheckCheck, Settings2, Trash2, User, Zap, Server } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAsync } from '@/hooks/useAsync';
import { notificationsApi } from '@/services/api';
import { useToast } from '@/context/ToastContext';
import { Button, Card, EmptyState, ErrorState, LoadingState, Tabs } from '@/components/ui';
import type { AppNotification } from '@/types';
import { timeAgo } from '@/utils/format';
import { cn } from '@/utils/cn';

const ICON = { signal: Zap, analysis: Brain, account: User, system: Server };
type F = 'all' | 'unread' | AppNotification['type'];

export default function NotificationsPage() {
  const toast = useToast();
  const { data, loading, error, reload, setData } = useAsync(() => notificationsApi.list(), []);
  const [filter, setFilter] = useState<F>('all');
  const list = (data ?? []).filter((n) => filter === 'all' || (filter === 'unread' ? !n.read : n.type === filter));
  const unread = (data ?? []).filter((n) => !n.read).length;

  const markAll = async () => { setData(await notificationsApi.markRead('all')); toast('success', 'All notifications marked as read'); };
  const markOne = async (id: string) => setData(await notificationsApi.markRead([id]));
  const remove = async (id: string) => { setData(await notificationsApi.remove(id)); toast('info', 'Notification deleted'); };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div><h1 className="font-display text-2xl font-bold text-white sm:text-3xl">Notification center</h1><p className="mt-1 text-sm text-slate-400">{unread} unread notification{unread === 1 ? '' : 's'}</p></div>
        <div className="flex gap-2">
          <Link to="/settings"><Button variant="ghost" size="sm" icon={<Settings2 className="h-3.5 w-3.5" />}>Preferences</Button></Link>
          <Button variant="secondary" size="sm" icon={<CheckCheck className="h-3.5 w-3.5" />} onClick={markAll} disabled={!unread}>Mark all read</Button>
        </div>
      </div>
      <Tabs<F> value={filter} onChange={setFilter} options={[{ value: 'all', label: 'All' }, { value: 'unread', label: `Unread (${unread})` }, { value: 'signal', label: 'Signals' }, { value: 'analysis', label: 'Analysis' }, { value: 'account', label: 'Account' }, { value: 'system', label: 'System' }]} />
      {loading && !data ? <LoadingState rows={5} /> : error ? <ErrorState onRetry={reload} /> : list.length === 0 ? <EmptyState icon={<Bell className="h-6 w-6" />} title="You're all caught up" message="New AI signals and account updates will appear here." /> : (
        <Card className="divide-y divide-white/5 p-2">
          {list.map((n) => {
            const I = ICON[n.type];
            return (
              <div key={n.id} className={cn('group flex items-start gap-3 rounded-xl p-3 transition hover:bg-white/[.03]', !n.read && 'bg-electric-500/[.04]')}>
                <div className={cn('grid h-10 w-10 shrink-0 place-items-center rounded-xl ring-1', n.type === 'signal' ? 'bg-electric-500/10 text-electric-400 ring-electric-500/25' : 'bg-white/5 text-slate-400 ring-white/10')}><I className="h-4 w-4" /></div>
                <button className="min-w-0 flex-1 text-left" onClick={() => !n.read && markOne(n.id)}>
                  <p className="flex items-center gap-2 text-sm font-semibold text-white">{n.title}{!n.read && <span className="h-2 w-2 rounded-full bg-electric-400 shadow-[0_0_8px_#4aa8ff]" aria-label="Unread" />}</p>
                  <p className="mt-0.5 text-sm text-slate-400">{n.body}</p>
                  <p className="mt-1 text-[11px] text-slate-500">{timeAgo(n.createdAt)}</p>
                </button>
                <button onClick={() => remove(n.id)} className="rounded-lg p-2 text-slate-500 opacity-100 transition hover:bg-bear/10 hover:text-bear sm:opacity-0 sm:group-hover:opacity-100" aria-label={`Delete notification: ${n.title}`}><Trash2 className="h-4 w-4" /></button>
              </div>
            );
          })}
        </Card>
      )}
    </div>
  );
}
