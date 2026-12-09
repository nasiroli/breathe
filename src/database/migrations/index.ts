import type { SQLiteDatabase } from 'expo-sqlite';

import { migrationV1 } from '@/database/migrations/v1';

type Migration = { version: number; up: (db: SQLiteDatabase) => Promise<void> };

export const MIGRATIONS: Migration[] = [{ version: 1, up: migrationV1 }];
export const LATEST_VERSION = MIGRATIONS[MIGRATIONS.length - 1].version;

/**
 * Versioned, transactional migrations driven by PRAGMA user_version.
 * Existing rows are never dropped; a failed migration rolls back both schema
 * changes and the version bump.
 */
export async function runMigrations(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  if (row === null) throw new Error('Unable to read database version');
  let version = row.user_version;
  if (version > LATEST_VERSION) {
    throw new Error(`Database version ${version} is newer than this app supports (${LATEST_VERSION})`);
  }

  for (const migration of MIGRATIONS) {
    if (migration.version <= version) continue;
    await db.withTransactionAsync(async () => {
      await migration.up(db);
      await db.execAsync(`PRAGMA user_version = ${migration.version}`);
    });
    version = migration.version;
  }
}
