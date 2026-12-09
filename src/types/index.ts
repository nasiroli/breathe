import type { ThemeMode } from '@/theme/tokens';

export type BreathPhase = 'inhale' | 'hold_in' | 'exhale' | 'hold_out';

export type BreathStep = { phase: BreathPhase; seconds: number };

export type BreathingExercise = {
  id: number;
  name: string;
  slug: string;
  description: string;
  instructions: string;
  purpose: string;
  category: string;
  difficulty: string;
  pattern_json: string;
  recommended_duration: number;
  illustration: string;
  is_builtin: number;
  is_favorite: number;
  created_at: number;
  updated_at: number;
};

export type Meditation = {
  id: number;
  title: string;
  slug: string;
  description: string;
  category: string;
  duration: number;
  artwork: string;
  audio_asset: string | null;
  narrator: string | null;
  is_favorite: number;
  is_builtin: number;
  is_placeholder: number;
  created_at: number;
  updated_at: number;
};

export type AudioTrack = {
  id: number;
  slug: string;
  title: string;
  category: string;
  asset_path: string;
  duration: number;
  artwork: string;
  is_favorite: number;
};

export type SessionType = 'breathing' | 'meditation' | 'sleep';
export type SessionStatus = 'completed' | 'interrupted' | 'abandoned';

export type Session = {
  id: number;
  type: SessionType;
  reference_id: number | null;
  title: string;
  started_at: number;
  completed_at: number | null;
  duration_seconds: number;
  elapsed_seconds: number;
  status: SessionStatus;
  metadata_json: string | null;
};

export type Mood = 'great' | 'good' | 'okay' | 'low' | 'anxious';

export type MoodEntry = {
  id: number;
  mood: Mood;
  note: string | null;
  created_at: number;
};

export type JournalEntry = {
  id: number;
  title: string;
  content: string;
  mood: Mood | null;
  gratitude: string | null;
  reflection: string | null;
  session_id: number | null;
  created_at: number;
  updated_at: number;
};

export type DailyActivity = {
  id: number;
  activity_date: string;
  total_minutes: number;
  breathing_minutes: number;
  meditation_minutes: number;
  sleep_minutes: number;
  completed_sessions: number;
};

export type Reminder = {
  id: number;
  title: string;
  reminder_time: string;
  repeat_days: string;
  enabled: number;
  notification_id: string | null;
  created_at: number;
  updated_at: number;
};

export type Achievement = {
  id: number;
  achievement_key: string;
  title: string;
  description: string;
  unlocked_at: number;
};

export type AppSettings = {
  theme: ThemeMode;
  dailyGoalMinutes: number;
  defaultBreathingDuration: number;
  preferredDuration: number;
  haptics: boolean;
  voiceInstructions: boolean;
  ambience: boolean;
  defaultAmbientSound: string;
  volume: number;
  remindersEnabled: boolean;
  onboardingCompleted: boolean;
  interests: string[];
  onboardingSkipped: boolean;
};

export type ActiveSessionOptions = {
  haptics: boolean;
  voice: boolean;
  ambience: boolean;
  audioAsset?: string | null;
  trackTitle?: string;
  isSilent?: boolean;
};

export type ActiveSession = {
  kind: SessionType;
  referenceId: number | null;
  title: string;
  /** Planned duration in seconds. 0 = until stopped (sleep sounds). */
  durationSeconds: number;
  startedAt: number;
  /** Elapsed milliseconds excluding paused segments. */
  accumulatedMs: number;
  /** Timestamp of the currently running segment, null when paused. */
  segmentStartedAt: number | null;
  status: 'running' | 'paused';
  interrupted: boolean;
  pattern?: BreathStep[];
  options: ActiveSessionOptions;
  metadata: Record<string, unknown>;
};

export type Statistics = {
  totalBreathing: number;
  totalMeditation: number;
  totalSleep: number;
  totalMinutes: number;
  currentStreak: number;
  longestStreak: number;
  weekly: { date: string; minutes: number; sessions: number }[];
  monthly: { date: string; minutes: number; sessions: number }[];
  favoriteExercises: { title: string; count: number }[];
  topCategories: { title: string; count: number }[];
  moodHistory: { date: string; mood: Mood }[];
  achievements: Achievement[];
};
