import type { SQLiteDatabase } from 'expo-sqlite';

import type { JournalEntry, Mood, MoodEntry } from '@/types';

export type JournalQuery = { search?: string; mood?: Mood | null; limit?: number };

export async function listJournalEntries(db: SQLiteDatabase, query: JournalQuery = {}): Promise<JournalEntry[]> {
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (query.search?.trim()) {
    clauses.push('(title LIKE ? OR content LIKE ? OR COALESCE(gratitude, \'\') LIKE ? OR COALESCE(reflection, \'\') LIKE ?)');
    const like = `%${query.search.trim()}%`;
    params.push(like, like, like, like);
  }
  if (query.mood) {
    clauses.push('mood = ?');
    params.push(query.mood);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const limit = query.limit ?? 500;
  return db.getAllAsync<JournalEntry>(
    `SELECT * FROM journal_entries ${where} ORDER BY created_at DESC LIMIT ?`,
    ...params,
    limit,
  );
}

export async function getJournalEntry(db: SQLiteDatabase, id: number): Promise<JournalEntry | null> {
  return db.getFirstAsync<JournalEntry>('SELECT * FROM journal_entries WHERE id = ?', id);
}

export type JournalInput = {
  title: string;
  content: string;
  mood: Mood | null;
  gratitude: string | null;
  reflection: string | null;
  sessionId: number | null;
};

export async function createJournalEntry(db: SQLiteDatabase, input: JournalInput): Promise<number> {
  const now = Date.now();
  const result = await db.runAsync(
    `INSERT INTO journal_entries (title, content, mood, gratitude, reflection, session_id, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    input.title,
    input.content,
    input.mood,
    input.gratitude,
    input.reflection,
    input.sessionId,
    now,
    now,
  );
  return result.lastInsertRowId;
}

export async function updateJournalEntry(db: SQLiteDatabase, id: number, input: JournalInput): Promise<void> {
  await db.runAsync(
    `UPDATE journal_entries SET title = ?, content = ?, mood = ?, gratitude = ?, reflection = ?,
     session_id = ?, updated_at = ? WHERE id = ?`,
    input.title,
    input.content,
    input.mood,
    input.gratitude,
    input.reflection,
    input.sessionId,
    Date.now(),
    id,
  );
}

export async function deleteJournalEntry(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM journal_entries WHERE id = ?', id);
}

export async function listMoodEntries(db: SQLiteDatabase, limit = 90): Promise<MoodEntry[]> {
  return db.getAllAsync<MoodEntry>('SELECT * FROM mood_entries ORDER BY created_at DESC LIMIT ?', limit);
}

export async function addMoodEntry(db: SQLiteDatabase, mood: Mood, note: string | null): Promise<number> {
  const result = await db.runAsync(
    'INSERT INTO mood_entries (mood, note, created_at) VALUES (?, ?, ?)',
    mood,
    note,
    Date.now(),
  );
  return result.lastInsertRowId;
}

export async function getLatestMood(db: SQLiteDatabase): Promise<MoodEntry | null> {
  return db.getFirstAsync<MoodEntry>('SELECT * FROM mood_entries ORDER BY created_at DESC LIMIT 1');
}
