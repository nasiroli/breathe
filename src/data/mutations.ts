import { useMutation, useQueryClient, type QueryClient } from '@tanstack/react-query';

import { getDatabase } from '@/database';
import {
  createCustomExercise,
  deleteCustomExercise,
  toggleFavorite,
  type FavoriteItemType,
} from '@/database/repositories/content';
import {
  addMoodEntry,
  createJournalEntry,
  deleteJournalEntry,
  updateJournalEntry,
  type JournalInput,
} from '@/database/repositories/journal';
import {
  createReminder,
  deleteReminder,
  listReminders,
  updateReminder,
  type ReminderInput,
} from '@/database/repositories/reminders';
import { syncReminders } from '@/services/notifications/reminderService';
import { useAppStore } from '@/stores/appStore';
import type { BreathStep, Mood } from '@/types';

/**
 * Everything is local, so after any write we simply mark all cached queries
 * stale. The screens that are mounted refetch immediately; the rest read fresh
 * data the next time they focus.
 */
export function invalidateLocalData(client: QueryClient) {
  return client.invalidateQueries();
}

export function useAddMoodMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ mood, note }: { mood: Mood; note: string | null }) => {
      const db = await getDatabase();
      return addMoodEntry(db, mood, note);
    },
    onSuccess: () => invalidateLocalData(client),
  });
}

export function useToggleFavoriteMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({
      itemType,
      itemId,
    }: {
      itemType: FavoriteItemType;
      itemId: number;
    }) => {
      const db = await getDatabase();
      return toggleFavorite(db, itemType, itemId);
    },
    onSuccess: () => invalidateLocalData(client),
  });
}

export function useSaveJournalEntryMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: number | null; input: JournalInput }) => {
      const db = await getDatabase();
      if (id) {
        await updateJournalEntry(db, id, input);
        return id;
      }
      return createJournalEntry(db, input);
    },
    onSuccess: () => invalidateLocalData(client),
  });
}

export function useDeleteJournalEntryMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const db = await getDatabase();
      await deleteJournalEntry(db, id);
      return id;
    },
    onSuccess: () => invalidateLocalData(client),
  });
}

export function useCreateExerciseMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (input: {
      name: string;
      description: string;
      pattern: BreathStep[];
      duration: number;
    }) => {
      const db = await getDatabase();
      return createCustomExercise(db, input);
    },
    onSuccess: () => invalidateLocalData(client),
  });
}

export function useDeleteExerciseMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const db = await getDatabase();
      await deleteCustomExercise(db, id);
      return id;
    },
    onSuccess: () => invalidateLocalData(client),
  });
}

export function useSaveReminderMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: number | null; input: ReminderInput }) => {
      const db = await getDatabase();
      if (id) await updateReminder(db, id, input);
      else await createReminder(db, input);
      await useAppStore.getState().updateSetting('remindersEnabled', true);
      await syncReminders();
      return id;
    },
    onSuccess: () => invalidateLocalData(client),
  });
}

export function useToggleReminderMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, input }: { id: number; input: ReminderInput }) => {
      const db = await getDatabase();
      await updateReminder(db, id, input);
      await syncReminders();
      return id;
    },
    onSuccess: () => invalidateLocalData(client),
  });
}

export function useDeleteReminderMutation() {
  const client = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const db = await getDatabase();
      await deleteReminder(db, id);
      await syncReminders();
      const remaining = await listReminders(db);
      if (remaining.length === 0) {
        await useAppStore.getState().updateSetting('remindersEnabled', false);
      }
      return id;
    },
    onSuccess: () => invalidateLocalData(client),
  });
}
