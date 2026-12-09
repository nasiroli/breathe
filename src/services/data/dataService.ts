import { File, Paths } from 'expo-file-system';
import { format } from 'date-fns';
import * as Sharing from 'expo-sharing';

import { getDatabase } from '@/database';
import { clearAllData, exportAllData } from '@/database/repositories/data';
import { seedDatabase } from '@/database/seeds';
import { releaseAudio } from '@/services/audio/audioService';
import { cancelAllReminders } from '@/services/notifications/reminderService';
import { useAppStore } from '@/stores/appStore';
import { useAudioStore } from '@/stores/audioStore';
import { useSessionStore } from '@/stores/sessionStore';

/** Writes a JSON file to the local cache and opens the system share sheet. */
export async function exportData(): Promise<{ shared: boolean }> {
  const db = await getDatabase();
  const json = await exportAllData(db);
  const name = `breathe-export-${format(new Date(), 'yyyy-MM-dd-HHmm')}.json`;
  const file = new File(Paths.cache, name);
  if (!file.exists) file.create();
  await file.write(json);
  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(file.uri, { mimeType: 'application/json', dialogTitle: 'Export your Breathe data' });
    return { shared: true };
  }
  return { shared: false };
}

/** Confirmation is handled by the UI before calling this. */
export async function resetAllData(): Promise<void> {
  releaseAudio();
  await cancelAllReminders();
  useSessionStore.getState().clear();
  const db = await getDatabase();
  await clearAllData(db);
  await seedDatabase(db);
  useAudioStore.setState({ key: null, title: '', playing: false, position: 0, duration: 0, sleepTimerEndsAt: null });
  await useAppStore.getState().hydrate();
}
