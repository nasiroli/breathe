import type { SQLiteDatabase } from 'expo-sqlite';

import type { Reminder } from '@/types';

export async function listReminders(db: SQLiteDatabase): Promise<Reminder[]> {
  return db.getAllAsync<Reminder>('SELECT * FROM reminders ORDER BY reminder_time');
}

export type ReminderInput = {
  title: string;
  reminderTime: string;
  repeatDays: number[];
  enabled: boolean;
};

export async function createReminder(db: SQLiteDatabase, input: ReminderInput): Promise<number> {
  const now = Date.now();
  const result = await db.runAsync(
    `INSERT INTO reminders (title, reminder_time, repeat_days, enabled, created_at, updated_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    input.title,
    input.reminderTime,
    JSON.stringify(input.repeatDays),
    input.enabled ? 1 : 0,
    now,
    now,
  );
  return result.lastInsertRowId;
}

export async function updateReminder(db: SQLiteDatabase, id: number, input: ReminderInput): Promise<void> {
  await db.runAsync(
    `UPDATE reminders SET title = ?, reminder_time = ?, repeat_days = ?, enabled = ?, updated_at = ?
     WHERE id = ?`,
    input.title,
    input.reminderTime,
    JSON.stringify(input.repeatDays),
    input.enabled ? 1 : 0,
    Date.now(),
    id,
  );
}

export async function setReminderNotificationId(
  db: SQLiteDatabase,
  id: number,
  notificationId: string | null,
): Promise<void> {
  await db.runAsync('UPDATE reminders SET notification_id = ?, updated_at = ? WHERE id = ?', notificationId, Date.now(), id);
}

export async function deleteReminder(db: SQLiteDatabase, id: number): Promise<void> {
  await db.runAsync('DELETE FROM reminders WHERE id = ?', id);
}
