import { signalsApi, analysisApi, marketApi, ApiError } from '@/services/api';
import { useAccess } from '@/context/AccessContext';
import { useAsync } from './useAsync';
import type { Pair, Signal } from '@/types';

/**
 * Loads signals from the correct endpoint for the current entitlement.
 * - Entitled  -> /api/signals/unlocked (server re-verifies; 403 => fall back)
 * - Otherwise -> /api/signals/preview (locked fields never transmitted)
 */
export function useSignals() {
  const { can, version, refresh } = useAccess();
  const full = can('signals.full');
  return useAsync<Signal[]>(async () => {
    if (full) {
      try { return await signalsApi.unlocked(); }
      catch (e) {
        if (e instanceof ApiError && (e.status === 403 || e.status === 401)) { refresh(); return signalsApi.preview(); }
        throw e;
      }
    }
    return signalsApi.preview();
  }, [full, version]);
}

export function useAnalysis(pair: Pair) {
  const { version } = useAccess();
  return useAsync(() => analysisApi.get(pair), [pair, version]);
}

export function useMarketOverview(pollMs = 4000) {
  return useAsync(() => marketApi.overview(), [], { pollMs });
}
