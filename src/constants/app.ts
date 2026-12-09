import type { ThemeMode } from '@/theme/tokens';
import type { AppSettings, Mood } from '@/types';

export const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  dailyGoalMinutes: 10,
  defaultBreathingDuration: 5,
  preferredDuration: 10,
  haptics: true,
  voiceInstructions: false,
  ambience: false,
  defaultAmbientSound: 'rain',
  volume: 0.7,
  remindersEnabled: false,
  onboardingCompleted: false,
  interests: [],
  onboardingSkipped: false,
};

/** The four Uniwind palettes + System. */
export const THEME_CHOICES: { key: ThemeMode; label: string; description: string }[] = [
  { key: 'system', label: 'System', description: 'Follow your device' },
  { key: 'forest', label: 'Forest', description: 'Warm cream and sage' },
  { key: 'night', label: 'Night', description: 'Deep, restful green' },
  { key: 'sand', label: 'Sand', description: 'Soft linen and terracotta' },
  { key: 'ocean', label: 'Ocean', description: 'Cool mist and teal' },
];

export const MOODS: { key: Mood; label: string; emoji: string; color: string; note: string }[] = [
  { key: 'great', label: 'Great', emoji: '☀️', color: '#E2C98F', note: 'Bright and energised' },
  { key: 'good', label: 'Good', emoji: '🌿', color: '#A5C8B7', note: 'Calm and steady' },
  { key: 'okay', label: 'Okay', emoji: '☁️', color: '#C2CFC7', note: 'Somewhere in the middle' },
  { key: 'low', label: 'Low', emoji: '🌧️', color: '#A9B8C6', note: 'A little heavy today' },
  { key: 'anxious', label: 'Anxious', emoji: '🌀', color: '#D9BCA7', note: 'A busy mind' },
];

export const moodByKey = (key: Mood) => MOODS.find((m) => m.key === key) ?? MOODS[2];

export const EXERCISE_CATEGORIES = ['All', 'Relax', 'Focus', 'Sleep', 'Energy', 'Custom'] as const;

export const MEDITATION_CATEGORIES = [
  'All',
  'Guided Meditation',
  'Mindfulness',
  'Body Scan',
  'Gratitude',
  'Stress Relief',
  'Focus',
  'Self Compassion',
  'Sleep Meditation',
  'Silent Meditation',
] as const;

export const BREATHING_DURATIONS = [2, 3, 5, 10, 15] as const;
export const MEDITATION_DURATIONS = [5, 10, 15, 20, 30] as const;

export const INTERESTS = [
  { key: 'calm', label: 'Feeling calmer', icon: 'leaf' },
  { key: 'sleep', label: 'Sleeping better', icon: 'moon' },
  { key: 'focus', label: 'Sharper focus', icon: 'target' },
  { key: 'stress', label: 'Less stress', icon: 'waves' },
  { key: 'mindfulness', label: 'Daily mindfulness', icon: 'sun' },
] as const;

export const QUOTES = [
  { text: 'You are allowed to be both a masterpiece and a work in progress.', author: 'Sophia Bush' },
  { text: 'Almost everything will work again if you unplug it for a few minutes, including you.', author: 'Anne Lamott' },
  { text: 'Breathe in. Let go. Begin again.', author: 'Breathe' },
  { text: 'The quieter you become, the more you are able to hear.', author: 'Rumi' },
  { text: 'Wherever you are, be there fully.', author: 'Eckhart Tolle' },
  { text: 'Rest is not idleness. It is how we gather ourselves.', author: 'Breathe' },
  { text: 'Feelings come and go like clouds in a windy sky.', author: 'Thich Nhat Hanh' },
] as const;

export const ACHIEVEMENTS = [
  { key: 'first_breath', title: 'First breath', description: 'Complete your first breathing session', threshold: 1, field: 'breathing' },
  { key: 'first_meditation', title: 'A quiet moment', description: 'Complete your first meditation', threshold: 1, field: 'meditation' },
  { key: 'five_sessions', title: 'Finding your rhythm', description: 'Complete 5 sessions of any kind', threshold: 5, field: 'total' },
  { key: 'twenty_sessions', title: 'A gentle habit', description: 'Complete 20 sessions of any kind', threshold: 20, field: 'total' },
  { key: 'hundred_minutes', title: 'Time well spent', description: 'Practice for 100 minutes in total', threshold: 100, field: 'minutes' },
  { key: 'streak_three', title: 'Three days of care', description: 'Practice on 3 days in a row', threshold: 3, field: 'streak' },
] as const;

export const MILESTONE_MESSAGES = [
  'Every moment of calm counts. Welcome back.',
  'Small, steady steps are the kindest kind of progress.',
  'Your practice is growing quietly, just like you.',
  'You are making room for yourself. That matters.',
];

export const AMBIENT_SOUND_CATEGORIES = ['Rain', 'Ocean Waves', 'Forest', 'Wind', 'Fireplace', 'White Noise'] as const;

export const GRATITUDE_PROMPTS = [
  'What is one small thing you appreciated today?',
  'Who made your day a little lighter?',
  'What did your body let you do today?',
  'What is something beautiful you noticed?',
];

export const REFLECTION_PROMPTS = [
  'What would you like to leave behind today?',
  'How did you take care of yourself today?',
  'What is taking up the most space in your mind?',
  'What would a kind inner voice say to you right now?',
];
