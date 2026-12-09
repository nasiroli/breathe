import * as Speech from 'expo-speech';

/** Optional, on-device voice guidance. No network or external voice service. */
export function speak(text: string): void {
  try {
    Speech.stop();
    Speech.speak(text, { language: 'en', rate: 0.72, pitch: 1.0, volume: 0.65 });
  } catch {
    // Text-to-speech is not available on every simulator / web target.
  }
}

export function stopVoice(): void {
  try {
    Speech.stop();
  } catch {
    // Ignore.
  }
}
