import { format } from 'date-fns';
import type { SQLiteDatabase } from 'expo-sqlite';

import type { Achievement, DailyActivity, Session, SessionStatus, SessionType } from '@/types';

export type SaveSessionInput = {
  type: SessionType;
  referenceId: number | null;
  title: string;
  startedAt: number;
  completedAt: number;
  durationSeconds: number;
  elapsedSeconds: number;
  status: SessionStatus;
  metadata?: Record<string, unknown>;
};

const MINUTE_COLUMN: Record<SessionType, string> = {
  breathing: 'breathing_minutes',
  meditation: 'meditation_minutes',
  sleep: 'sleep_minutes',
};

/** Persist a session and its daily-activity aggregation in one transaction. */
export async function saveSession(db: SQLiteDatabase, input: SaveSessionInput): Promise<number> {
  let sessionId = 0;
  await db.withTransactionAsync(async () => {
    const result = await db.runAsync(
      `INSERT INTO sessions
        (type, reference_id, title, started_at, completed_at, duration_seconds, elapsed_seconds, status, metadata_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      input.type,
      input.referenceId,
      input.title,
      input.startedAt,
      input.completedAt,
      input.durationSeconds,
      input.elapsedSeconds,
      input.status,
      input.metadata ? JSON.stringify(input.metadata) : null,
    );
    sessionId = result.lastInsertRowId;

    const minutes = Math.max(0, input.elapsedSeconds) / 60;
    if (minutes > 0) {
      const column = MINUTE_COLUMN[input.type];
      const date = format(new Date(input.completedAt), 'yyyy-MM-dd');
      const sessionsCount = input.status === 'completed' ? 1 : 0;
      await db.runAsync(
        `INSERT INTO daily_activity (activity_date, total_minutes, ${column}, completed_sessions)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(activity_date) DO UPDATE SET
           total_minutes = total_minutes + excluded.total_minutes,
           ${column} = ${column} + excluded.${column},
           completed_sessions = completed_sessions + excluded.completed_sessions`,
        date,
        minutes,
        minutes,
        sessionsCount,
      );
    }
  });
  return sessionId;
}

export async function getRecentSessions(db: SQLiteDatabase, limit = 20): Promise<Session[]> {
  return db.getAllAsync<Session>(
    'SELECT * FROM sessions WHERE elapsed_seconds > 0 ORDER BY started_at DESC LIMIT ?',
    limit,
  );
}

export async function getSession(db: SQLiteDatabase, id: number): Promise<Session | null> {
  return db.getFirstAsync<Session>('SELECT * FROM sessions WHERE id = ?', id);
}

export async function getSessionsSince(db: SQLiteDatabase, since: number): Promise<Session[]> {
  return db.getAllAsync<Session>('SELECT * FROM sessions WHERE started_at >= ? ORDER BY started_at', since);
}

export async function getDailyActivitySince(db: SQLiteDatabase, date: string): Promise<DailyActivity[]> {
  return db.getAllAsync<DailyActivity>(
    'SELECT * FROM daily_activity WHERE activity_date >= ? ORDER BY activity_date',
    date,
  );
}

export async function getSessionCounts(db: SQLiteDatabase): Promise<{
  totalBreathing: number;
  totalMeditation: number;
  totalSleep: number;
  totalMinutes: number;
  totalSessions: number;
}> {
  const row = await db.getFirstAsync<{
    breathing: number;
    meditation: number;
    sleep: number;
    minutes: number;
    sessions: number;
  }>(`SELECT
      COALESCE(SUM(CASE WHEN type = 'breathing' THEN 1 ELSE 0 END), 0) AS breathing,
      COALESCE(SUM(CASE WHEN type = 'meditation' THEN 1 ELSE 0 END), 0) AS meditation,
      COALESCE(SUM(CASE WHEN type = 'sleep' THEN 1 ELSE 0 END), 0) AS sleep,
      COALESCE(SUM(elapsed_seconds), 0) / 60.0 AS minutes,
      COUNT(*) AS sessions
    FROM sessions WHERE status != 'abandoned'`);
  return {
    totalBreathing: row?.breathing ?? 0,
    totalMeditation: row?.meditation ?? 0,
    totalSleep: row?.sleep ?? 0,
    totalMinutes: Math.round(row?.minutes ?? 0),
    totalSessions: row?.sessions ?? 0,
  };
}

export async function getTopExercises(db: SQLiteDatabase): Promise<{ title: string; count: number }[]> {
  return db.getAllAsync<{ title: string; count: number }>(
    `SELECT title, COUNT(*) AS count FROM sessions
     WHERE type = 'breathing' AND status != 'abandoned'
     GROUP BY title ORDER BY count DESC, title LIMIT 3`,
  );
}

export async function getTopCategories(db: SQLiteDatabase): Promise<{ title: string; count: number }[]> {
  return db.getAllAsync<{ title: string; count: number }>(
    `SELECT COALESCE(m.category, 'Silent Meditation') AS title, COUNT(*) AS count
     FROM sessions s LEFT JOIN meditations m ON s.reference_id = m.id
     WHERE s.type = 'meditation' AND s.status != 'abandoned'
     GROUP BY title ORDER BY count DESC, title LIMIT 4`,
  );
}

export async function getAchievements(db: SQLiteDatabase): Promise<Achievement[]> {
  return db.getAllAsync<Achievement>('SELECT * FROM achievements ORDER BY unlocked_at DESC');
}

export async function unlockAchievement(
  db: SQLiteDatabase,
  key: string,
  title: string,
  description: string,
): Promise<boolean> {
  const result = await db.runAsync(
    'INSERT OR IGNORE INTO achievements (achievement_key, title, description, unlocked_at) VALUES (?, ?, ?, ?)',
    key,
    title,
    description,
    Date.now(),
  );
  return result.changes > 0;
}
