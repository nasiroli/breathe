import type { BreathPhase, BreathStep } from '@/types';

export const PHASE_LABELS: Record<BreathPhase, string> = {
  inhale: 'INHALE',
  hold_in: 'HOLD',
  exhale: 'EXHALE',
  hold_out: 'REST',
};

export const PHASE_HINTS: Record<BreathPhase, string> = {
  inhale: 'Breathe in slowly',
  hold_in: 'Hold gently',
  exhale: 'Let it go',
  hold_out: 'Rest before the next breath',
};

export type PhaseState = {
  step: BreathStep;
  index: number;
  /** Seconds remaining in the current phase. */
  remaining: number;
  /** Progress through the current phase, 0..1. */
  progress: number;
  cycleDuration: number;
  cycleIndex: number;
};

export function cycleDuration(pattern: BreathStep[]): number {
  return pattern.reduce((sum, step) => sum + step.seconds, 0);
}

/** Timestamp-derived phase calculation — no accumulating counters, no drift. */
export function getPhaseAt(elapsedSeconds: number, pattern: BreathStep[]): PhaseState | null {
  if (pattern.length === 0) return null;
  const total = cycleDuration(pattern);
  if (total <= 0) return null;
  const clamped = Math.max(0, elapsedSeconds);
  const cycleIndex = Math.floor(clamped / total);
  let withinCycle = clamped % total;
  for (let i = 0; i < pattern.length; i += 1) {
    const step = pattern[i];
    if (withinCycle < step.seconds || i === pattern.length - 1) {
      return {
        step,
        index: i,
        remaining: Math.max(0, step.seconds - withinCycle),
        progress: Math.min(1, withinCycle / step.seconds),
        cycleDuration: total,
        cycleIndex,
      };
    }
    withinCycle -= step.seconds;
  }
  return null;
}

export function parsePattern(json: string): BreathStep[] {
  try {
    const value: unknown = JSON.parse(json);
    if (!Array.isArray(value)) return [];
    return value.filter(
      (step): step is BreathStep =>
        typeof step === 'object' &&
        step !== null &&
        ['inhale', 'hold_in', 'exhale', 'hold_out'].includes((step as BreathStep).phase) &&
        typeof (step as BreathStep).seconds === 'number' &&
        (step as BreathStep).seconds > 0,
    );
  } catch {
    return [];
  }
}

export function patternSummary(pattern: BreathStep[]): string {
  return pattern
    .map((step) => `${step.seconds}s ${step.phase === 'hold_in' ? 'hold' : step.phase === 'hold_out' ? 'rest' : step.phase}`)
    .join(' · ');
}

/** Target orb scale at the start/end of each phase. */
export const ORB_MIN = 0.58;
export const ORB_MAX = 1;

export function phaseTargetScale(phase: BreathPhase): number {
  switch (phase) {
    case 'inhale':
      return ORB_MAX;
    case 'hold_in':
      return ORB_MAX;
    case 'exhale':
    case 'hold_out':
      return ORB_MIN;
  }
}

export function phaseStartingScale(phase: BreathPhase): number {
  switch (phase) {
    case 'inhale':
      return ORB_MIN;
    case 'hold_in':
      return ORB_MAX;
    case 'exhale':
      return ORB_MAX;
    case 'hold_out':
      return ORB_MIN;
  }
}
