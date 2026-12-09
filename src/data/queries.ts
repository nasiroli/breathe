import { useQuery } from '@tanstack/react-query';
import { format, isToday, startOfDay } from 'date-fns';

import { getDatabase } from '@/database';
import {
  getExercise,
  getMeditation,
  getTrack,
  listExercises,
  listMeditations,
  listTracks,
} from '@/database/repositories/content';
import {
  getJournalEntry,
  getLatestMood,
  listJournalEntries,
  listMoodEntries,
} from '@/database/repositories/journal';
import { listReminders } from '@/database/repositories/reminders';
import {
  getDailyActivitySince,
  getRecentSessions,
  getSession,
} from '@/database/repositories/sessions';
import { getStatistics } from '@/services/statistics/statisticsService';
import type {
  AudioTrack,
  BreathingExercise,
  JournalEntry,
  Meditation,
  MoodEntry,
  Session,
  Statistics,
} from '@/types';

import { queryKeys } from './keys';

/* -------------------------------------------------------------------------- */
/*                                   Content                                  */
/* -------------------------------------------------------------------------- */

export function useExercisesQuery() {
  return useQuery({
    queryKey: queryKeys.exercises,
    queryFn: async (): Promise<BreathingExercise[]> => listExercises(await getDatabase()),
  });
}

export function useExerciseQuery(id: number) {
  return useQuery({
    queryKey: queryKeys.exercise(id),
    queryFn: async (): Promise<BreathingExercise | null> => getExercise(await getDatabase(), id),
    enabled: Number.isFinite(id),
  });
}

export function useMeditationsQuery() {
  return useQuery({
    queryKey: queryKeys.meditations,
    queryFn: async (): Promise<Meditation[]> => listMeditations(await getDatabase()),
  });
}

export function useMeditationQuery(id: number) {
  return useQuery({
    queryKey: queryKeys.meditation(id),
    queryFn: async (): Promise<Meditation | null> => getMeditation(await getDatabase(), id),
    enabled: Number.isFinite(id),
  });
}

export function useTracksQuery() {
  return useQuery({
    queryKey: queryKeys.tracks,
    queryFn: async (): Promise<AudioTrack[]> => listTracks(await getDatabase()),
  });
}

export function useTrackQuery(slug: string | null | undefined) {
  return useQuery({
    queryKey: queryKeys.track(slug ?? 'none'),
    queryFn: async (): Promise<AudioTrack | null> =>
      slug ? getTrack(await getDatabase(), slug) : null,
    enabled: !!slug,
  });
}

/* -------------------------------------------------------------------------- */
/*                                    Home                                    */
/* -------------------------------------------------------------------------- */

export type HomeData = {
  exercises: BreathingExercise[];
  meditations: Meditation[];
  sessions: Session[];
  latestMood: MoodEntry | null;
  todayMinutes: number;
  todaySessions: number;
};

export async function loadHome(): Promise<HomeData> {
  const db = await getDatabase();
  const [exercises, meditations, sessions, latestMood, activity] = await Promise.all([
    listExercises(db),
    listMeditations(db),
    getRecentSessions(db, 8),
    getLatestMood(db),
    getDailyActivitySince(db, format(startOfDay(new Date()), 'yyyy-MM-dd')),
  ]);
  const today = activity.find((a) => a.activity_date === format(new Date(), 'yyyy-MM-dd'));
  return {
    exercises,
    meditations,
    sessions,
    latestMood,
    todayMinutes: today?.total_minutes ?? 0,
    todaySessions: today?.completed_sessions ?? 0,
  };
}

export function useHomeQuery() {
  return useQuery({ queryKey: queryKeys.home, queryFn: loadHome });
}

/* -------------------------------------------------------------------------- */
/*                                    Sleep                                   */
/* -------------------------------------------------------------------------- */

export type SleepData = {
  tracks: AudioTrack[];
  exercises: BreathingExercise[];
  meditations: Meditation[];
};

export async function loadSleep(): Promise<SleepData> {
  const db = await getDatabase();
  const [tracks, exercises, meditations] = await Promise.all([
    listTracks(db),
    listExercises(db),
    listMeditations(db),
  ]);
  return {
    tracks,
    exercises: exercises.filter((e) => e.category === 'Sleep'),
    meditations: meditations.filter((m) => m.category === 'Sleep Meditation'),
  };
}

export function useSleepQuery() {
  return useQuery({ queryKey: queryKeys.sleep, queryFn: loadSleep });
}

/* -------------------------------------------------------------------------- */
/*                                   Journal                                  */
/* -------------------------------------------------------------------------- */

export type JournalHomeData = {
  entries: JournalEntry[];
  moods: MoodEntry[];
  todayMood: MoodEntry | null;
};

export async function loadJournalHome(): Promise<JournalHomeData> {
  const db = await getDatabase();
  const [entries, moods, latestMood] = await Promise.all([
    listJournalEntries(db, { limit: 8 }),
    listMoodEntries(db, 14),
    getLatestMood(db),
  ]);
  return {
    entries,
    moods,
    todayMood: latestMood && isToday(new Date(latestMood.created_at)) ? latestMood : null,
  };
}

export function useJournalHomeQuery() {
  return useQuery({ queryKey: queryKeys.journalHome, queryFn: loadJournalHome });
}

export function useJournalEntriesQuery() {
  return useQuery({
    queryKey: queryKeys.journalEntries,
    queryFn: async (): Promise<JournalEntry[]> => listJournalEntries(await getDatabase()),
  });
}

export type JournalEntryData = { entry: JournalEntry | null; session: Session | null };

export function useJournalEntryQuery(id: number) {
  return useQuery({
    queryKey: queryKeys.journalEntry(id),
    queryFn: async (): Promise<JournalEntryData> => {
      const db = await getDatabase();
      const entry = await getJournalEntry(db, id);
      const session = entry?.session_id ? await getSession(db, entry.session_id) : null;
      return { entry, session };
    },
    enabled: Number.isFinite(id),
  });
}

export type JournalEditorData = { entry: JournalEntry | null; sessions: Session[] };

export function useJournalEditorQuery(id: number | null) {
  return useQuery({
    queryKey: queryKeys.journalEditor(id),
    queryFn: async (): Promise<JournalEditorData> => {
      const db = await getDatabase();
      const [entry, sessions] = await Promise.all([
        id ? getJournalEntry(db, id) : Promise.resolve(null),
        getRecentSessions(db, 6),
      ]);
      return { entry, sessions };
    },
    enabled: id === null || Number.isFinite(id),
  });
}

export function useMoodsQuery(limit = 30) {
  return useQuery({
    queryKey: queryKeys.moods(limit),
    queryFn: async (): Promise<MoodEntry[]> => listMoodEntries(await getDatabase(), limit),
  });
}

/* -------------------------------------------------------------------------- */
/*                                  Progress                                  */
/* -------------------------------------------------------------------------- */

export function useStatisticsQuery() {
  return useQuery<Statistics>({
    queryKey: queryKeys.statistics,
    queryFn: getStatistics,
  });
}

/* -------------------------------------------------------------------------- */
/*                                  Settings                                  */
/* -------------------------------------------------------------------------- */

export function useRemindersQuery() {
  return useQuery({
    queryKey: queryKeys.reminders,
    queryFn: async () => listReminders(await getDatabase()),
  });
}
