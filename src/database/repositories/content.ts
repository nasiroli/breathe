import type { SQLiteDatabase } from 'expo-sqlite';

import type { AudioTrack, BreathingExercise, BreathStep, Meditation } from '@/types';

const FAVORITE_TABLES = {
  exercise: 'breathing_exercises',
  meditation: 'meditations',
  track: 'audio_tracks',
} as const;

export type FavoriteItemType = keyof typeof FAVORITE_TABLES;

export async function listExercises(db: SQLiteDatabase): Promise<BreathingExercise[]> {
  return db.getAllAsync<BreathingExercise>(
    'SELECT * FROM breathing_exercises ORDER BY is_builtin DESC, is_favorite DESC, name COLLATE NOCASE',
  );
}

export async function getExercise(db: SQLiteDatabase, id: number): Promise<BreathingExercise | null> {
  return db.getFirstAsync<BreathingExercise>('SELECT * FROM breathing_exercises WHERE id = ?', id);
}

export async function createCustomExercise(
  db: SQLiteDatabase,
  input: {
    name: string;
    description: string;
    pattern: BreathStep[];
    duration: number;
  },
): Promise<number> {
  const now = Date.now();
  const slug = `custom-${now}-${Math.random().toString(36).slice(2, 7)}`;
  const instructions =
    'Follow the orb as it expands and contracts. Keep every breath comfortable, and stop at any time if you feel light-headed or uneasy.';
  const result = await db.runAsync(
    `INSERT INTO breathing_exercises
      (name, slug, description, instructions, purpose, category, difficulty,
       pattern_json, recommended_duration, illustration, is_builtin, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, 'Custom', 'Beginner', ?, ?, 'rings', 0, ?, ?)`,
    input.name.trim(),
    slug,
    input.description.trim() || 'Your own gentle breathing rhythm.',
    instructions,
    'A personal rhythm that suits you',
    JSON.stringify(input.pattern),
    input.duration,
    now,
    now,
  );
  return result.lastInsertRowId;
}

export async function deleteCustomExercise(db: SQLiteDatabase, id: number): Promise<void> {
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM favorites WHERE item_type = ? AND item_id = ?', 'exercise', id);
    await db.runAsync('DELETE FROM breathing_exercises WHERE id = ? AND is_builtin = 0', id);
  });
}

export async function listMeditations(db: SQLiteDatabase): Promise<Meditation[]> {
  return db.getAllAsync<Meditation>(
    'SELECT * FROM meditations ORDER BY is_favorite DESC, duration, title COLLATE NOCASE',
  );
}

export async function getMeditation(db: SQLiteDatabase, id: number): Promise<Meditation | null> {
  return db.getFirstAsync<Meditation>('SELECT * FROM meditations WHERE id = ?', id);
}

export async function listTracks(db: SQLiteDatabase): Promise<AudioTrack[]> {
  return db.getAllAsync<AudioTrack>('SELECT * FROM audio_tracks ORDER BY id');
}

export async function getTrack(db: SQLiteDatabase, slug: string): Promise<AudioTrack | null> {
  return db.getFirstAsync<AudioTrack>('SELECT * FROM audio_tracks WHERE slug = ?', slug);
}

/** Favorite flag + favorites table are updated atomically. */
export async function toggleFavorite(
  db: SQLiteDatabase,
  itemType: FavoriteItemType,
  itemId: number,
): Promise<boolean> {
  const table = FAVORITE_TABLES[itemType];
  let next = false;
  await db.withTransactionAsync(async () => {
    const row = await db.getFirstAsync<{ is_favorite: number }>(
      `SELECT is_favorite FROM ${table} WHERE id = ?`,
      itemId,
    );
    next = !(row?.is_favorite === 1);
    await db.runAsync(`UPDATE ${table} SET is_favorite = ? WHERE id = ?`, next ? 1 : 0, itemId);
    if (next) {
      await db.runAsync(
        'INSERT OR IGNORE INTO favorites (item_type, item_id, created_at) VALUES (?, ?, ?)',
        itemType,
        itemId,
        Date.now(),
      );
    } else {
      await db.runAsync('DELETE FROM favorites WHERE item_type = ? AND item_id = ?', itemType, itemId);
    }
  });
  return next;
}

export async function listFavorites(db: SQLiteDatabase, itemType: FavoriteItemType): Promise<number[]> {
  const rows = await db.getAllAsync<{ item_id: number }>(
    'SELECT item_id FROM favorites WHERE item_type = ?',
    itemType,
  );
  return rows.map((r) => r.item_id);
}
