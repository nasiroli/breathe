import Storage from 'expo-sqlite/kv-store';
import { create } from 'zustand';

import type { ActiveSession, ActiveSessionOptions, BreathStep, SessionType } from '@/types';

const ACTIVE_SESSION_KEY = 'breathe.active_session';

export type StartSessionConfig = {
  kind: SessionType;
  referenceId: number | null;
  title: string;
  durationSeconds: number;
  pattern?: BreathStep[];
  options?: Partial<ActiveSessionOptions>;
  metadata?: Record<string, unknown>;
};

type SessionStore = {
  active: ActiveSession | null;
  /** True when the active session was recovered after an app restart/interruption. */
  recoverable: boolean;
  hydrated: boolean;
  hydrate: () => void;
  start: (config: StartSessionConfig) => void;
  pause: (interrupted?: boolean) => void;
  resume: () => void;
  clear: () => void;
  /** Elapsed milliseconds computed from timestamps — never from an accumulating interval. */
  elapsedMs: (now?: number) => number;
};

function persist(active: ActiveSession | null) {
  try {
    if (active) Storage.setItemSync(ACTIVE_SESSION_KEY, JSON.stringify(active));
    else Storage.removeItemSync(ACTIVE_SESSION_KEY);
  } catch {
    // Recovery is best-effort; a session still lives in memory.
  }
}

export const DEFAULT_SESSION_OPTIONS: ActiveSessionOptions = {
  haptics: true,
  voice: false,
  ambience: false,
};

export const useSessionStore = create<SessionStore>((set, get) => ({
  active: null,
  recoverable: false,
  hydrated: false,
  hydrate: () => {
    try {
      const raw = Storage.getItemSync(ACTIVE_SESSION_KEY);
      if (!raw) {
        set({ hydrated: true });
        return;
      }
      const parsed = JSON.parse(raw) as ActiveSession;
      const recovered: ActiveSession = {
        ...parsed,
        status: 'paused',
        interrupted: true,
        segmentStartedAt: null,
      };
      persist(recovered);
      set({ active: recovered, recoverable: true, hydrated: true });
    } catch {
      Storage.removeItemSync(ACTIVE_SESSION_KEY);
      set({ hydrated: true });
    }
  },
  start: (config) => {
    const now = Date.now();
    const active: ActiveSession = {
      kind: config.kind,
      referenceId: config.referenceId,
      title: config.title,
      durationSeconds: config.durationSeconds,
      startedAt: now,
      accumulatedMs: 0,
      segmentStartedAt: now,
      status: 'running',
      interrupted: false,
      pattern: config.pattern,
      options: { ...DEFAULT_SESSION_OPTIONS, ...config.options },
      metadata: config.metadata ?? {},
    };
    persist(active);
    set({ active, recoverable: false });
  },
  pause: (interrupted = false) => {
    const active = get().active;
    if (!active || active.status !== 'running') return;
    const now = Date.now();
    const next: ActiveSession = {
      ...active,
      accumulatedMs: active.accumulatedMs + Math.max(0, now - (active.segmentStartedAt ?? now)),
      segmentStartedAt: null,
      status: 'paused',
      interrupted: interrupted || active.interrupted,
    };
    persist(next);
    set({ active: next });
  },
  resume: () => {
    const active = get().active;
    if (!active) return;
    const next: ActiveSession = {
      ...active,
      segmentStartedAt: Date.now(),
      status: 'running',
      interrupted: false,
    };
    persist(next);
    set({ active: next, recoverable: false });
  },
  clear: () => {
    persist(null);
    set({ active: null, recoverable: false });
  },
  elapsedMs: (now = Date.now()) => {
    const active = get().active;
    if (!active) return 0;
    const running = active.status === 'running' && active.segmentStartedAt !== null
      ? Math.max(0, now - active.segmentStartedAt)
      : 0;
    return active.accumulatedMs + running;
  },
}));
