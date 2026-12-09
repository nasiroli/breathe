import {
  AndroidImportance,
  IosAuthorizationStatus,
  SchedulableTriggerInputTypes,
  cancelAllScheduledNotificationsAsync,
  getPermissionsAsync,
  requestPermissionsAsync,
  scheduleNotificationAsync,
  setNotificationChannelAsync,
  setNotificationHandler,
  type SchedulableNotificationTriggerInput,
} from 'expo-notifications';
import { Platform } from 'react-native';

import { getDatabase } from '@/database';
import { listReminders, setReminderNotificationId } from '@/database/repositories/reminders';
import { parseRepeatDays, parseTime } from '@/utils/format';
import type { Reminder } from '@/types';

const CHANNEL_ID = 'breathe-reminders';
const REMINDER_BODIES = [
  'A gentle moment for yourself is waiting.',
  'Take a slow breath whenever you are ready.',
  'Your practice is here, at your own pace.',
  'A small pause can change the shape of a day.',
];

export async function configureNotifications(): Promise<void> {
  if (Platform.OS === 'web') return;
  setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
  if (Platform.OS === 'android') {
    await setNotificationChannelAsync(CHANNEL_ID, {
      name: 'Practice reminders',
      importance: AndroidImportance.DEFAULT,
      vibrationPattern: [0, 150, 150, 150],
      lightColor: '#315F52',
    });
  }
}

/** Permission is requested only when the user explicitly enables reminders. */
export async function requestReminderPermission(): Promise<boolean> {
  if (Platform.OS === 'web') return false;
  const existing = await getPermissionsAsync();
  if (existing.granted || existing.ios?.status === IosAuthorizationStatus.PROVISIONAL) return true;
  const result = await requestPermissionsAsync({
    ios: { allowAlert: true, allowBadge: false, allowSound: false },
  });
  return result.granted || result.ios?.status === IosAuthorizationStatus.PROVISIONAL;
}

function triggersFor(reminder: Reminder): SchedulableNotificationTriggerInput[] {
  const { hour, minute } = parseTime(reminder.reminder_time);
  const days = parseRepeatDays(reminder.repeat_days);
  const channelId = Platform.OS === 'android' ? CHANNEL_ID : undefined;
  if (days.length === 0 || days.length === 7) {
    return [{ type: SchedulableTriggerInputTypes.DAILY, hour, minute, channelId }];
  }
  return days.map((day) => ({
    type: SchedulableTriggerInputTypes.WEEKLY,
    weekday: day + 1, // JS Sunday = 0, expo-notifications Sunday = 1
    hour,
    minute,
    channelId,
  }));
}

/** Re-schedules every enabled local reminder. No remote or push notifications are used. */
export async function syncReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  await configureNotifications();
  const db = await getDatabase();
  const reminders = await listReminders(db);
  await cancelAllScheduledNotificationsAsync();
  for (const [index, reminder] of reminders.entries()) {
    if (!reminder.enabled) {
      await setReminderNotificationId(db, reminder.id, null);
      continue;
    }
    const ids: string[] = [];
    for (const trigger of triggersFor(reminder)) {
      const id = await scheduleNotificationAsync({
        content: {
          title: reminder.title,
          body: REMINDER_BODIES[index % REMINDER_BODIES.length],
          data: { url: '/(tabs)/breathe', reminderId: reminder.id },
          ...(Platform.OS === 'android' ? { channelId: CHANNEL_ID } : {}),
        },
        trigger,
      });
      ids.push(id);
    }
    await setReminderNotificationId(db, reminder.id, JSON.stringify(ids));
  }
}

export async function cancelAllReminders(): Promise<void> {
  if (Platform.OS === 'web') return;
  await cancelAllScheduledNotificationsAsync();
}
