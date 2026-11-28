import { useCallback, useEffect, useRef, useState } from 'react';
import { ApiError } from '@/services/api';

export interface AsyncState<T> {
  data: T | null;
  loading: boolean;
  error: ApiError | null;
  reload: () => void;
  setData: (d: T | null | ((prev: T | null) => T | null)) => void;
}

/**
 * Generic data loader with loading / error / reload handling.
 * Optional `pollMs` keeps data fresh (silent refresh — no loading flash).
 */
export function useAsync<T>(fn: () => Promise<T>, deps: unknown[] = [], opts: { pollMs?: number; enabled?: boolean } = {}): AsyncState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<ApiError | null>(null);
  const fnRef = useRef(fn);
  fnRef.current = fn;
  const reqId = useRef(0);
  const enabled = opts.enabled ?? true;

  const run = useCallback((silent = false) => {
    const id = ++reqId.current;
    if (!silent) { setLoading(true); setError(null); }
    fnRef.current()
      .then((d) => { if (id === reqId.current) { setData(d); setError(null); } })
      .catch((e) => { if (id === reqId.current) setError(e instanceof ApiError ? e : new ApiError(String(e?.message ?? e), 0)); })
      .finally(() => { if (id === reqId.current) setLoading(false); });
  }, []);

  useEffect(() => {
    if (!enabled) { setLoading(false); return; }
    run();
    if (!opts.pollMs) return;
    const iv = setInterval(() => run(true), opts.pollMs);
    return () => clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, enabled, opts.pollMs]);

  return { data, loading, error, reload: () => run(), setData };
}
