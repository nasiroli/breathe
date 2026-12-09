import type { SQLiteDatabase } from 'expo-sqlite';

const EXPORT_TABLES = [
  'settings',
  'breathing_exercises',
  'meditations',
  'audio_tracks',
  'sessions',
  'mood_entries',
  'journal_entries',
  'daily_activity',
  'reminders',
  'achievements',
  'favorites',
] as const;

/** Local-only JSON export of every stored record. */
export async function exportAllData(db: SQLiteDatabase): Promise<string> {
  const tables: Record<string, unknown[]> = {};
  for (const table of EXPORT_TABLES) {
    tables[table] = await db.getAllAsync<unknown>(`SELECT * FROM ${table}`);
  }
  return JSON.stringify(
    { app: 'Breathe', version: 1, exported_at: new Date().toISOString(), tables },
    null,
    2,
  );
}

/** Destructive reset. Built-in content is re-seeded afterwards by the caller. */
export async function clearAllData(db: SQLiteDatabase): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.execAsync(`
      DELETE FROM journal_entries;
      DELETE FROM mood_entries;
      DELETE FROM sessions;
      DELETE FROM daily_activity;
      DELETE FROM achievements;
      DELETE FROM favorites;
      DELETE FROM reminders;
      DELETE FROM settings;
      DELETE FROM breathing_exercises WHERE is_builtin = 0;
      UPDATE breathing_exercises SET is_favorite = 0;
      UPDATE meditations SET is_favorite = 0;
      UPDATE audio_tracks SET is_favorite = 0;
    `);
  });
}
