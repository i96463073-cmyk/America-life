import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button } from '@/components/ui';

export default function NotFoundPage() {
  return (
    <div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
      <div className="grid h-16 w-16 place-items-center rounded-2xl bg-electric-500/10 text-electric-400 ring-1 ring-electric-500/25"><Compass className="h-8 w-8" /></div>
      <h1 className="mt-5 font-display text-3xl font-bold text-white">Page not found</h1>
      <p className="mt-2 text-sm text-slate-400">The page you're looking for doesn't exist or has moved.</p>
      <Link to="/" className="mt-6"><Button>Back to dashboard</Button></Link>
    </div>
  );
}
