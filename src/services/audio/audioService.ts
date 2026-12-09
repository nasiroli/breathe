import {
  createAudioPlayer,
  setAudioModeAsync,
  type AudioPlayer,
  type AudioSource,
  type AudioStatus,
} from 'expo-audio';
import type { EventSubscription } from 'expo-modules-core';

import { getAudioSource } from '@/constants/audio';
import { useAudioStore } from '@/stores/audioStore';

let player: AudioPlayer | null = null;
let statusSubscription: EventSubscription | null = null;
let timerInterval: ReturnType<typeof setInterval> | null = null;
let sleepTimerHandler: (() => void) | null = null;

/** One player for the entire app — never create a competing instance. */
function getPlayer(): AudioPlayer {
  if (!player) {
    player = createAudioPlayer(null, { updateInterval: 250, keepAudioSessionActive: true });
    statusSubscription = player.addListener('playbackStatusUpdate', handleStatus);
  }
  return player;
}

function handleStatus(status: AudioStatus) {
  useAudioStore.setState((state) => ({
    playing: status.playing,
    position: status.currentTime,
    duration: status.duration,
    error: status.error ?? null,
    // A finished, non-looping track is no longer active.
    ...(status.didJustFinish && !state.loop ? { playing: false } : {}),
  }));
}

export async function configureAudio(): Promise<void> {
  try {
    await setAudioModeAsync({
      playsInSilentMode: true,
      shouldPlayInBackground: true,
      interruptionMode: 'doNotMix',
    });
  } catch {
    // Web / simulators may not support audio session configuration.
  }
}

export type PlayOptions = {
  key: string;
  title: string;
  artist?: string;
  loop?: boolean;
  isPlaceholder?: boolean;
  showControls?: boolean;
};

export async function playTrack(options: PlayOptions): Promise<boolean> {
  const source: AudioSource | null = getAudioSource(options.key);
  if (!source) return false;
  await configureAudio();
  const p = getPlayer();
  const volume = useAudioStore.getState().volume;
  p.replace(source);
  p.volume = volume;
  p.loop = options.loop ?? false;
  try {
    p.setPlaybackRate(1);
  } catch {
    // Playback rate is not supported on every web target.
  }
  // Lock-screen controls also keep Android's background foreground service alive.
  try {
    p.setActiveForLockScreen(
      true,
      { title: options.title, artist: options.artist ?? 'Breathe' },
      {
        showSeekForward: options.showControls ?? true,
        showSeekBackward: options.showControls ?? true,
        isLiveStream: options.loop ?? false,
      },
    );
  } catch {
    // Lock-screen media controls may be unavailable in Expo Go / on web.
  }
  p.play();
  useAudioStore.setState({
    key: options.key,
    title: options.title,
    artist: options.artist ?? 'Breathe',
    playing: true,
    position: 0,
    rate: 1,
    loop: options.loop ?? false,
    isPlaceholder: options.isPlaceholder ?? false,
    error: null,
  });
  return true;
}

export function togglePlay(): void {
  const p = getPlayer();
  if (useAudioStore.getState().playing) p.pause();
  else p.play();
}

export function pauseAudio(): void {
  getPlayer().pause();
  useAudioStore.setState({ playing: false });
}

export function resumeAudio(): void {
  getPlayer().play();
}

export function seekBy(seconds: number): void {
  const { position, duration } = useAudioStore.getState();
  if (duration <= 0) return;
  const target = Math.min(Math.max(0, position + seconds), Math.max(0, duration - 0.5));
  void getPlayer().seekTo(target);
}

export function seekTo(seconds: number): void {
  void getPlayer().seekTo(Math.max(0, seconds));
}

export function setVolume(volume: number): void {
  const clamped = Math.min(1, Math.max(0, volume));
  getPlayer().volume = clamped;
  useAudioStore.setState({ volume: clamped });
}

export function setPlaybackRate(rate: number): void {
  const clamped = Math.min(2, Math.max(0.5, rate));
  getPlayer().setPlaybackRate(clamped);
  useAudioStore.setState({ rate: clamped });
}

export function stopAudio(): void {
  const p = getPlayer();
  p.pause();
  try {
    p.setActiveForLockScreen(false);
  } catch {
    // Ignore unsupported lock-screen controls.
  }
  useAudioStore.setState({ playing: false, key: null, sleepTimerEndsAt: null });
  stopTimerLoop();
}

export function setSleepTimerExpiryHandler(handler: (() => void) | null): void {
  sleepTimerHandler = handler;
}

export function setSleepTimer(minutes: number | null): void {
  const endsAt = minutes && minutes > 0 ? Date.now() + minutes * 60_000 : null;
  useAudioStore.setState({ sleepTimerEndsAt: endsAt });
  if (endsAt) startTimerLoop();
  else stopTimerLoop();
}

export function sleepTimerRemainingSeconds(now = Date.now()): number {
  const endsAt = useAudioStore.getState().sleepTimerEndsAt;
  return endsAt ? Math.max(0, Math.ceil((endsAt - now) / 1000)) : 0;
}

function startTimerLoop() {
  if (timerInterval) return;
  timerInterval = setInterval(() => {
    const endsAt = useAudioStore.getState().sleepTimerEndsAt;
    if (!endsAt) {
      stopTimerLoop();
      return;
    }
    if (Date.now() >= endsAt) {
      stopAudio();
      const handler = sleepTimerHandler;
      sleepTimerHandler = null;
      handler?.();
    }
  }, 1000);
}

function stopTimerLoop() {
  if (timerInterval) clearInterval(timerInterval);
  timerInterval = null;
}

/** Used by the data-reset flow so no audio survives a clear. */
export function releaseAudio(): void {
  stopAudio();
  statusSubscription?.remove();
  statusSubscription = null;
  player?.remove();
  player = null;
}
