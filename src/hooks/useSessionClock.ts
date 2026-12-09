import { useEffect, useMemo, useState } from 'react';

import type { ActiveSession } from '@/types';

/** Elapsed milliseconds derived from timestamps, ticked only for UI refresh. */
export function useSessionClock(active: ActiveSession | null, intervalMs = 250): number {
  const [now, setNow] = useState(() => Date.now());
  useEffect(() => {
    if (active?.status !== 'running') return;
    const timer = setInterval(() => setNow(Date.now()), intervalMs);
    return () => clearInterval(timer);
  }, [active?.status, intervalMs]);

  return useMemo(
    () =>
      active
        ? active.accumulatedMs +
          (active.status === 'running' && active.segmentStartedAt !== null ? Math.max(0, now - active.segmentStartedAt) : 0)
        : 0,
    [active, now],
  );
}
