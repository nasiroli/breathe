import * as SQLite from 'expo-sqlite';

import { runMigrations } from '@/database/migrations';
import { seedDatabase } from '@/database/seeds';

const DATABASE_NAME = 'breathe.db';

let databasePromise: Promise<SQLite.SQLiteDatabase> | null = null;
let appReadyPromise: Promise<void> | null = null;

/** One shared connection for the whole app, including non-React services. */
export function getDatabase(): Promise<SQLite.SQLiteDatabase> {
  if (!databasePromise) {
    databasePromise = (async () => {
      const db = await SQLite.openDatabaseAsync(DATABASE_NAME);
      await runMigrations(db);
      return db;
    })().catch((error) => {
      databasePromise = null;
      throw error;
    });
  }
  return databasePromise;
}

/** Called once from the root layout before rendering any screen. */
export function initializeApp(): Promise<void> {
  if (!appReadyPromise) {
    appReadyPromise = (async () => {
      const db = await getDatabase();
      await seedDatabase(db);
    })().catch((error) => {
      appReadyPromise = null;
      throw error;
    });
  }
  return appReadyPromise;
}

/** Used by the "clear all data" flow to reset the cached connection. */
export async function closeDatabase(): Promise<void> {
  if (databasePromise) {
    const db = await databasePromise;
    await db.closeAsync();
  }
  databasePromise = null;
  appReadyPromise = null;
}
