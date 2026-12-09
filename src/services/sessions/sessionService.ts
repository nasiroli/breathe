import type { SQLiteDatabase } from 'expo-sqlite';

import { ACHIEVEMENTS } from '@/constants/app';
import { getDatabase } from '@/database';
import {
  getAchievements,
  getDailyActivitySince,
  getSessionCounts,
  saveSession,
  unlockAchievement,
} from '@/database/repositories/sessions';
import { useSessionStore } from '@/stores/sessionStore';
import type { SessionStatus } from '@/types';

export type FinishedSession = {
  id: number;
  elapsedSeconds: number;
  durationSeconds: number;
  status: SessionStatus;
  title: string;
  newAchievements: string[];
};

function computeStreaks(dates: string[]): { current: number; longest: number } {
  const unique = [...new Set(dates)].sort();
  let longest = 0;
  let run = 0;
  let previous: Date | null = null;
  for (const value of unique) {
    const date = new Date(`${value}T12:00:00`);
    if (previous && Math.round((date.getTime() - previous.getTime()) / 86_400_000) === 1) run += 1;
    else run = 1;
    longest = Math.max(longest, run);
    previous = date;
  }
  const today = new Date();
  today.setHours(12, 0, 0, 0);
  const set = new Set(unique);
  const key = (d: Date) => `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
  let cursor = new Date(today);
  if (!set.has(key(cursor))) cursor.setDate(cursor.getDate() - 1);
  let current = 0;
  while (set.has(key(cursor))) {
    current += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return { current, longest };
}

export async function evaluateAchievements(db: SQLiteDatabase | Promise<SQLiteDatabase> = getDatabase()): Promise<string[]> {
  const database = await db;
  const counts = await getSessionCounts(database);
  const activity = await getDailyActivitySince(database, '1970-01-01');
  const streaks = computeStreaks(activity.filter((day) => day.total_minutes > 0).map((day) => day.activity_date));
  const values: Record<string, number> = {
    breathing: counts.totalBreathing,
    meditation: counts.totalMeditation,
    total: counts.totalSessions,
    minutes: counts.totalMinutes,
    streak: streaks.current,
  };
  const unlocked: string[] = [];
  for (const achievement of ACHIEVEMENTS) {
    if (values[achievement.field] >= achievement.threshold) {
      if (await unlockAchievement(database, achievement.key, achievement.title, achievement.description)) {
        unlocked.push(achievement.title);
      }
    }
  }
  return unlocked;
}

/** Persist the active session, aggregate daily activity, check milestones, then clear state. */
export async function finishSession(status: SessionStatus): Promise<FinishedSession | null> {
  const store = useSessionStore.getState();
  const active = store.active;
  if (!active) return null;
  const now = Date.now();
  const elapsedSeconds = Math.max(0, Math.round(store.elapsedMs(now) / 1000));
  const db = await getDatabase();
  const id = await saveSession(db, {
    type: active.kind,
    referenceId: active.referenceId,
    title: active.title,
    startedAt: active.startedAt,
    completedAt: now,
    durationSeconds: active.durationSeconds,
    elapsedSeconds,
    status,
    metadata: active.metadata,
  });
  const newAchievements = status === 'abandoned' ? [] : await evaluateAchievements(db);
  store.clear();
  return {
    id,
    elapsedSeconds,
    durationSeconds: active.durationSeconds,
    status,
    title: active.title,
    newAchievements,
  };
}

/** End without saving (e.g. dismissing a recovered session). */
export function discardSession(): void {
  useSessionStore.getState().clear();
}

export async function listUnlockedAchievements() {
  const db = await getDatabase();
  return getAchievements(db);
}

export { computeStreaks };
