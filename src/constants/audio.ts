import type { AudioSource } from 'expo-audio';

/**
 * Bundled audio assets. All files are original, locally synthesised loops
 * (see scripts/generate-audio.py) and are shipped inside the app binary.
 * No network streaming is used anywhere in the app.
 */
export const AUDIO_ASSETS = {
  rain: require('../assets/audio/rain.mp3'),
  ocean: require('../assets/audio/ocean.mp3'),
  forest: require('../assets/audio/forest.mp3'),
  wind: require('../assets/audio/wind.mp3'),
  fireplace: require('../assets/audio/fireplace.mp3'),
  white_noise: require('../assets/audio/white_noise.mp3'),
  meditation_placeholder: require('../assets/audio/meditation_placeholder.mp3'),
} satisfies Record<string, AudioSource>;

export type AudioAssetKey = keyof typeof AUDIO_ASSETS;

export function getAudioSource(key: string | null | undefined): AudioSource | null {
  if (!key) return null;
  return (AUDIO_ASSETS as Record<string, AudioSource>)[key] ?? null;
}
