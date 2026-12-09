import { format, subDays } from 'date-fns';

import { getDatabase } from '@/database';
import { listMoodEntries } from '@/database/repositories/journal';
import {
  getAchievements,
  getDailyActivitySince,
  getSessionCounts,
  getTopCategories,
  getTopExercises,
} from '@/database/repositories/sessions';
import { computeStreaks } from '@/services/sessions/sessionService';
import type { DailyActivity, Statistics } from '@/types';

function activitySeries(days: DailyActivity[], count: number) {
  const byDate = new Map(days.map((d) => [d.activity_date, d]));
  const today = new Date();
  return Array.from({ length: count }, (_, index) => {
    const date = subDays(today, count - 1 - index);
    const key = format(date, 'yyyy-MM-dd');
    const row = byDate.get(key);
    return { date: key, minutes: row?.total_minutes ?? 0, sessions: row?.completed_sessions ?? 0 };
  });
}

export async function getStatistics(): Promise<Statistics> {
  const db = await getDatabase();
  const [counts, activity, exercises, categories, moods, achievements] = await Promise.all([
    getSessionCounts(db),
    getDailyActivitySince(db, format(subDays(new Date(), 60), 'yyyy-MM-dd')),
    getTopExercises(db),
    getTopCategories(db),
    listMoodEntries(db, 60),
    getAchievements(db),
  ]);
  const streaks = computeStreaks(activity.filter((d) => d.total_minutes > 0).map((d) => d.activity_date));
  return {
    totalBreathing: counts.totalBreathing,
    totalMeditation: counts.totalMeditation,
    totalSleep: counts.totalSleep,
    totalMinutes: counts.totalMinutes,
    currentStreak: streaks.current,
    longestStreak: streaks.longest,
    weekly: activitySeries(activity, 7),
    monthly: activitySeries(activity, 30),
    favoriteExercises: exercises,
    topCategories: categories,
    moodHistory: [...moods].reverse().map((m) => ({ date: format(new Date(m.created_at), 'yyyy-MM-dd'), mood: m.mood })),
    achievements,
  };
}
