import { create } from 'zustand';

export type AudioState = {
  key: string | null;
  title: string;
  artist: string;
  playing: boolean;
  volume: number;
  position: number;
  duration: number;
  rate: number;
  loop: boolean;
  isPlaceholder: boolean;
  sleepTimerEndsAt: number | null;
  error: string | null;
};

export const useAudioStore = create<AudioState>(() => ({
  key: null,
  title: '',
  artist: 'Breathe',
  playing: false,
  volume: 0.7,
  position: 0,
  duration: 0,
  rate: 1,
  loop: false,
  isPlaceholder: false,
  sleepTimerEndsAt: null,
  error: null,
}));
