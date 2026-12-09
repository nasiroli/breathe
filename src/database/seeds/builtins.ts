import type { BreathStep } from '@/types';

export type ExerciseSeed = {
  slug: string;
  name: string;
  description: string;
  instructions: string;
  purpose: string;
  category: string;
  difficulty: 'Beginner' | 'Intermediate';
  pattern: BreathStep[];
  recommendedDuration: number;
  illustration: string;
};

/** Built-in breathing exercises. Patterns are gentle — no aggressive breath holds. */
export const EXERCISE_SEEDS: ExerciseSeed[] = [
  {
    slug: 'box-breathing',
    name: 'Box Breathing',
    description: 'A steady, four-sided rhythm that gives a busy mind something simple to follow.',
    instructions:
      'Sit comfortably and let your shoulders soften. Inhale through your nose for 4 seconds, hold gently for 4, exhale slowly for 4, then hold for 4 before the next breath. Never strain — if a hold feels uncomfortable, shorten it or simply breathe naturally.',
    purpose: 'Settling the mind and finding a steady rhythm',
    category: 'Focus',
    difficulty: 'Beginner',
    pattern: [
      { phase: 'inhale', seconds: 4 },
      { phase: 'hold_in', seconds: 4 },
      { phase: 'exhale', seconds: 4 },
      { phase: 'hold_out', seconds: 4 },
    ],
    recommendedDuration: 5,
    illustration: 'rings',
  },
  {
    slug: '4-7-8-breathing',
    name: '4-7-8 Breathing',
    description: 'A long, soothing exhale traditionally used to wind down before rest.',
    instructions:
      'Rest the tip of your tongue behind your upper teeth. Inhale quietly for 4 seconds, hold comfortably for 7, then exhale fully for 8 with a soft whoosh. Keep holds gentle; stop whenever you need to and return to natural breathing.',
    purpose: 'Winding down and preparing for sleep',
    category: 'Sleep',
    difficulty: 'Intermediate',
    pattern: [
      { phase: 'inhale', seconds: 4 },
      { phase: 'hold_in', seconds: 7 },
      { phase: 'exhale', seconds: 8 },
    ],
    recommendedDuration: 5,
    illustration: 'moon',
  },
  {
    slug: 'calm-breathing',
    name: 'Calm Breathing',
    description: 'A longer out-breath that invites the body to slow down, one cycle at a time.',
    instructions:
      'Breathe in gently for 4 seconds, then let the air fall away for 6 seconds. Let the exhale be easy rather than forced. Stay seated or lying down and relax your jaw.',
    purpose: 'Everyday calm and gentle relaxation',
    category: 'Relax',
    difficulty: 'Beginner',
    pattern: [
      { phase: 'inhale', seconds: 4 },
      { phase: 'exhale', seconds: 6 },
    ],
    recommendedDuration: 5,
    illustration: 'waves',
  },
  {
    slug: 'equal-breathing',
    name: 'Equal Breathing',
    description: 'Balance inhale and exhale at an unhurried five-count pace.',
    instructions:
      'Count slowly to five as you breathe in, then count to five as you breathe out. Let the counts be comfortable, not exact. If counting feels distracting, follow the orb instead.',
    purpose: 'Balance and quiet attention',
    category: 'Relax',
    difficulty: 'Beginner',
    pattern: [
      { phase: 'inhale', seconds: 5 },
      { phase: 'exhale', seconds: 5 },
    ],
    recommendedDuration: 5,
    illustration: 'hills',
  },
  {
    slug: 'deep-breathing',
    name: 'Deep Breathing',
    description: 'A fuller breath with brief pauses and a long, releasing exhale.',
    instructions:
      'Inhale deeply but comfortably for 4 seconds, pause for 2, exhale for 6, then rest for 2. Let your belly expand softly. Keep every part of the pattern easy and stop if you feel light-headed.',
    purpose: 'Releasing tension and settling the body',
    category: 'Relax',
    difficulty: 'Beginner',
    pattern: [
      { phase: 'inhale', seconds: 4 },
      { phase: 'hold_in', seconds: 2 },
      { phase: 'exhale', seconds: 6 },
      { phase: 'hold_out', seconds: 2 },
    ],
    recommendedDuration: 5,
    illustration: 'leaves',
  },
  {
    slug: 'energizing-breath',
    name: 'Energizing Breath',
    description: 'A light, slightly quicker rhythm for a gentle midday lift.',
    instructions:
      'Sit tall. Breathe in for 3 seconds and out for 3 seconds at a comfortable, even pace. This exercise is about a fresh, easy rhythm — avoid over-breathing or forcing the breath, and slow down if you feel dizzy.',
    purpose: 'A gentle reset and renewed alertness',
    category: 'Energy',
    difficulty: 'Beginner',
    pattern: [
      { phase: 'inhale', seconds: 3 },
      { phase: 'exhale', seconds: 3 },
    ],
    recommendedDuration: 3,
    illustration: 'sun',
  },
];

export type MeditationSeed = {
  slug: string;
  title: string;
  description: string;
  category: string;
  duration: number;
  artwork: string;
  audioAsset: string | null;
  narrator: string | null;
  isPlaceholder: number;
};

/** Sample metadata. Guided tracks use a bundled placeholder ambience, never remote URLs. */
export const MEDITATION_SEEDS: MeditationSeed[] = [
  { slug: 'morning-arrival', title: 'Morning Arrival', description: 'Ease into the day with a few unhurried minutes of awareness.', category: 'Guided Meditation', duration: 10, artwork: 'sun', audioAsset: 'meditation_placeholder', narrator: 'Breathe Studio', isPlaceholder: 1 },
  { slug: 'quiet-mind', title: 'A Quiet Mind', description: 'Notice thoughts as they pass, without needing to follow them.', category: 'Mindfulness', duration: 10, artwork: 'rings', audioAsset: 'meditation_placeholder', narrator: 'Breathe Studio', isPlaceholder: 1 },
  { slug: 'full-body-scan', title: 'Full Body Scan', description: 'Travel slowly through the body, softening what you can.', category: 'Body Scan', duration: 15, artwork: 'waves', audioAsset: 'meditation_placeholder', narrator: 'Breathe Studio', isPlaceholder: 1 },
  { slug: 'three-good-things', title: 'Three Good Things', description: 'Make room for the small things that went right today.', category: 'Gratitude', duration: 5, artwork: 'leaves', audioAsset: 'meditation_placeholder', narrator: 'Breathe Studio', isPlaceholder: 1 },
  { slug: 'unwind-the-day', title: 'Unwind the Day', description: 'Set down the day gently, one breath at a time.', category: 'Stress Relief', duration: 15, artwork: 'hills', audioAsset: 'meditation_placeholder', narrator: 'Breathe Studio', isPlaceholder: 1 },
  { slug: 'clear-focus', title: 'Clear Focus', description: 'A short reset before work, study or anything that needs your attention.', category: 'Focus', duration: 5, artwork: 'rings', audioAsset: null, narrator: null, isPlaceholder: 0 },
  { slug: 'kindness-to-self', title: 'Kindness to Self', description: 'Offer yourself the warmth you would offer a friend.', category: 'Self Compassion', duration: 20, artwork: 'leaves', audioAsset: 'meditation_placeholder', narrator: 'Breathe Studio', isPlaceholder: 1 },
  { slug: 'drift-to-sleep', title: 'Drift to Sleep', description: 'A soft, slow wind-down for the end of the day.', category: 'Sleep Meditation', duration: 20, artwork: 'moon', audioAsset: 'meditation_placeholder', narrator: 'Breathe Studio', isPlaceholder: 1 },
  { slug: 'open-silence', title: 'Open Silence', description: 'An unguided timer with nothing to follow but your own breath.', category: 'Silent Meditation', duration: 10, artwork: 'hills', audioAsset: null, narrator: null, isPlaceholder: 0 },
  { slug: 'breath-awareness', title: 'Breath Awareness', description: 'Rest attention on the natural rhythm of breathing.', category: 'Mindfulness', duration: 5, artwork: 'waves', audioAsset: null, narrator: null, isPlaceholder: 0 },
  { slug: 'evening-gratitude', title: 'Evening Gratitude', description: 'Close the day by noticing what you are thankful for.', category: 'Gratitude', duration: 10, artwork: 'sun', audioAsset: null, narrator: null, isPlaceholder: 0 },
  { slug: 'soft-landing', title: 'Soft Landing', description: 'A gentle pause between one thing and the next.', category: 'Guided Meditation', duration: 5, artwork: 'hills', audioAsset: 'meditation_placeholder', narrator: 'Breathe Studio', isPlaceholder: 1 },
];

export type TrackSeed = {
  slug: string;
  title: string;
  category: string;
  assetPath: string;
  duration: number;
  artwork: string;
};

export const TRACK_SEEDS: TrackSeed[] = [
  { slug: 'rain', title: 'Rain', category: 'Rain', assetPath: 'rain', duration: 16, artwork: 'waves' },
  { slug: 'ocean', title: 'Ocean Waves', category: 'Ocean Waves', assetPath: 'ocean', duration: 16, artwork: 'waves' },
  { slug: 'forest', title: 'Forest', category: 'Forest', assetPath: 'forest', duration: 16, artwork: 'leaves' },
  { slug: 'wind', title: 'Wind', category: 'Wind', assetPath: 'wind', duration: 16, artwork: 'hills' },
  { slug: 'fireplace', title: 'Fireplace', category: 'Fireplace', assetPath: 'fireplace', duration: 16, artwork: 'sun' },
  { slug: 'white_noise', title: 'White Noise', category: 'White Noise', assetPath: 'white_noise', duration: 16, artwork: 'rings' },
];
