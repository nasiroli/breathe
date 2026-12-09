import type { SQLiteDatabase } from 'expo-sqlite';

import { EXERCISE_SEEDS, MEDITATION_SEEDS, TRACK_SEEDS } from '@/database/seeds/builtins';

/**
 * Idempotent seed: UNIQUE slugs + INSERT OR IGNORE guarantee built-in records
 * are never duplicated on subsequent launches, while user edits (e.g. favorites)
 * are preserved.
 */
export async function seedDatabase(db: SQLiteDatabase): Promise<void> {
  const now = Date.now();

  await db.withTransactionAsync(async () => {
    const exerciseStatement = await db.prepareAsync(`
      INSERT OR IGNORE INTO breathing_exercises
        (name, slug, description, instructions, purpose, category, difficulty,
         pattern_json, recommended_duration, illustration, is_builtin, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?)`);
    try {
      for (const e of EXERCISE_SEEDS) {
        await exerciseStatement.executeAsync([
          e.name, e.slug, e.description, e.instructions, e.purpose, e.category,
          e.difficulty, JSON.stringify(e.pattern), e.recommendedDuration, e.illustration, now, now,
        ]);
      }
    } finally {
      await exerciseStatement.finalizeAsync();
    }

    const meditationStatement = await db.prepareAsync(`
      INSERT OR IGNORE INTO meditations
        (title, slug, description, category, duration, artwork, audio_asset, narrator,
         is_builtin, is_placeholder, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1, ?, ?, ?)`);
    try {
      for (const m of MEDITATION_SEEDS) {
        await meditationStatement.executeAsync([
          m.title, m.slug, m.description, m.category, m.duration, m.artwork,
          m.audioAsset, m.narrator, m.isPlaceholder, now, now,
        ]);
      }
    } finally {
      await meditationStatement.finalizeAsync();
    }

    const trackStatement = await db.prepareAsync(`
      INSERT OR IGNORE INTO audio_tracks (slug, title, category, asset_path, duration, artwork)
      VALUES (?, ?, ?, ?, ?, ?)`);
    try {
      for (const t of TRACK_SEEDS) {
        await trackStatement.executeAsync([t.slug, t.title, t.category, t.assetPath, t.duration, t.artwork]);
      }
    } finally {
      await trackStatement.finalizeAsync();
    }
  });
}
