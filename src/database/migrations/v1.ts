import type { SQLiteDatabase } from 'expo-sqlite';

/** Version 1 — initial schema. Keep this file immutable; add new migrations as v2, v3, ... */
export async function migrationV1(db: SQLiteDatabase): Promise<void> {
  await db.execAsync(`
CREATE TABLE IF NOT EXISTS settings (
  id INTEGER PRIMARY KEY NOT NULL,
  key TEXT NOT NULL UNIQUE,
  value TEXT NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS breathing_exercises (
  id INTEGER PRIMARY KEY NOT NULL,
  name TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  instructions TEXT NOT NULL,
  purpose TEXT NOT NULL,
  category TEXT NOT NULL,
  difficulty TEXT NOT NULL,
  pattern_json TEXT NOT NULL,
  recommended_duration INTEGER NOT NULL,
  illustration TEXT NOT NULL DEFAULT 'rings',
  is_builtin INTEGER NOT NULL DEFAULT 0,
  is_favorite INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS meditations (
  id INTEGER PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  description TEXT NOT NULL,
  category TEXT NOT NULL,
  duration INTEGER NOT NULL,
  artwork TEXT NOT NULL DEFAULT 'hills',
  audio_asset TEXT,
  narrator TEXT,
  is_favorite INTEGER NOT NULL DEFAULT 0,
  is_builtin INTEGER NOT NULL DEFAULT 1,
  is_placeholder INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS audio_tracks (
  id INTEGER PRIMARY KEY NOT NULL,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  category TEXT NOT NULL,
  asset_path TEXT NOT NULL,
  duration INTEGER NOT NULL DEFAULT 0,
  artwork TEXT NOT NULL DEFAULT 'waves',
  is_favorite INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS sessions (
  id INTEGER PRIMARY KEY NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('breathing', 'meditation', 'sleep')),
  reference_id INTEGER,
  title TEXT NOT NULL,
  started_at INTEGER NOT NULL,
  completed_at INTEGER,
  duration_seconds INTEGER NOT NULL DEFAULT 0,
  elapsed_seconds INTEGER NOT NULL DEFAULT 0,
  status TEXT NOT NULL CHECK (status IN ('completed', 'interrupted', 'abandoned')),
  metadata_json TEXT
);

CREATE TABLE IF NOT EXISTS mood_entries (
  id INTEGER PRIMARY KEY NOT NULL,
  mood TEXT NOT NULL,
  note TEXT,
  created_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS journal_entries (
  id INTEGER PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  content TEXT NOT NULL,
  mood TEXT,
  gratitude TEXT,
  reflection TEXT,
  session_id INTEGER REFERENCES sessions(id) ON DELETE SET NULL,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS daily_activity (
  id INTEGER PRIMARY KEY NOT NULL,
  activity_date TEXT NOT NULL UNIQUE,
  total_minutes REAL NOT NULL DEFAULT 0,
  breathing_minutes REAL NOT NULL DEFAULT 0,
  meditation_minutes REAL NOT NULL DEFAULT 0,
  sleep_minutes REAL NOT NULL DEFAULT 0,
  completed_sessions INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS reminders (
  id INTEGER PRIMARY KEY NOT NULL,
  title TEXT NOT NULL,
  reminder_time TEXT NOT NULL,
  repeat_days TEXT NOT NULL DEFAULT '[0,1,2,3,4,5,6]',
  enabled INTEGER NOT NULL DEFAULT 1,
  notification_id TEXT,
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS achievements (
  id INTEGER PRIMARY KEY NOT NULL,
  achievement_key TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  unlocked_at INTEGER NOT NULL
);

CREATE TABLE IF NOT EXISTS favorites (
  id INTEGER PRIMARY KEY NOT NULL,
  item_type TEXT NOT NULL,
  item_id INTEGER NOT NULL,
  created_at INTEGER NOT NULL,
  UNIQUE (item_type, item_id)
);

CREATE INDEX IF NOT EXISTS idx_sessions_started_at ON sessions(started_at);
CREATE INDEX IF NOT EXISTS idx_sessions_type ON sessions(type);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);
CREATE INDEX IF NOT EXISTS idx_mood_created_at ON mood_entries(created_at);
CREATE INDEX IF NOT EXISTS idx_journal_created_at ON journal_entries(created_at);
CREATE INDEX IF NOT EXISTS idx_favorites_item ON favorites(item_type, item_id);
CREATE INDEX IF NOT EXISTS idx_exercises_category ON breathing_exercises(category);
CREATE INDEX IF NOT EXISTS idx_meditations_category ON meditations(category);
`);
}
