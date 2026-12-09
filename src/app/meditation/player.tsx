import { NatureArt, artVariant } from '@/components/illustrations/NatureArt';
import { PauseIcon as Pause, PlayIcon as Play, SkipBackIcon as SkipBack, SkipForwardIcon as SkipForward, Timer01Icon as Timer, Cancel01Icon as X } from "@hugeicons/core-free-icons";
import { pauseAudio, playTrack, resumeAudio, seekBy, setPlaybackRate, stopAudio } from '@/services/audio/audioService';
import { useCallback, useEffect, useRef, useState } from 'react';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { LinearGradient } from 'expo-linear-gradient';
import { ProgressBar } from '@/components/ui/ProgressBar';
import type { SessionStatus } from '@/types';
import { SleepTimerSheet } from '@/components/audio/SleepTimerSheet';
import {View} from 'react-native';
import { VolumeControl } from '@/components/audio/VolumeControl';
import { cn } from '@/utils/cn';
import { finishSession } from '@/services/sessions/sessionService';
import { formatClock } from '@/utils/format';
import { router } from 'expo-router';
import { useAudioStore } from '@/stores/audioStore';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useSessionClock } from '@/hooks/useSessionClock';
import { useSessionStore } from '@/stores/sessionStore';
import { useSummaryStore } from '@/stores/summaryStore';
import { useTheme } from '@/theme';

const RATES = [0.75, 1, 1.25, 1.5];

export default function MeditationPlayerScreen() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const active = useSessionStore((s) => s.active);
  const pause = useSessionStore((s) => s.pause);
  const resume = useSessionStore((s) => s.resume);
  const audioPosition = useAudioStore((s) => s.position);
  const audioDuration = useAudioStore((s) => s.duration);
  const audioRate = useAudioStore((s) => s.rate);
  const audioError = useAudioStore((s) => s.error);
  const timerEndsAt = useAudioStore((s) => s.sleepTimerEndsAt);
  const elapsedMs = useSessionClock(active, 250);
  const [timerVisible, setTimerVisible] = useState(false);
  const [busy, setBusy] = useState(false);
  const finishing = useRef(false);
  const hadActive = useRef(false);

  const elapsedSeconds = elapsedMs / 1000;
  const durationSeconds = active?.durationSeconds ?? 0;
  const finished = !!active && durationSeconds > 0 && elapsedSeconds >= durationSeconds;
  const looping = !!active?.metadata.placeholder;
  const position = looping ? elapsedSeconds : audioPosition;
  const total = looping ? durationSeconds : audioDuration || durationSeconds;

  const finish = useCallback(async (status: SessionStatus) => {
    if (finishing.current) return;
    finishing.current = true;
    stopAudio();
    const summary = await finishSession(status);
    useSummaryStore.getState().setLast(summary);
    router.replace('/meditation/summary');
  }, []);

  const asset = active?.options.audioAsset ?? null;
  const trackTitle = active?.title ?? '';
  const placeholder = !!active?.metadata.placeholder;
  const hasSession = !!active;
  const sessionKey = active?.startedAt ?? 0;

  useEffect(() => {
    if (!hasSession || !asset) return;
    void playTrack({
      key: asset,
      title: trackTitle,
      artist: 'Breathe · Meditation',
      loop: placeholder,
      isPlaceholder: placeholder,
      showControls: true,
    });
    return () => stopAudio();
  }, [hasSession, sessionKey, asset, trackTitle, placeholder]);

  useEffect(() => {
    if (finished) void finish('completed');
  }, [finished, finish]);

  useEffect(() => {
    if (active) hadActive.current = true;
    else if (hadActive.current && !finishing.current) router.replace('/meditation/summary');
  }, [active]);

  const endSession = async () => {
    if (busy) return;
    setBusy(true);
    await finish(elapsedSeconds < 10 ? 'abandoned' : 'interrupted');
  };

  const toggle = () => {
    if (!active) return;
    if (active.status === 'running') {
      pause(false);
      pauseAudio();
    } else {
      resume();
      resumeAudio();
    }
  };

  if (!active) {
    return (
      <View className={cn("flex-1", "bg-background")}>
        <EmptyState icon={Play} title="No active meditation" message="Choose a practice to begin." actionLabel="Browse meditations" onAction={() => router.replace('/(tabs)/meditate')} />
      </View>
    );
  }

  return (
    <View className={cn("flex-1", "bg-background")}>
      <LinearGradient colors={[colors.surfaceMuted, colors.background]} start={{ x: 0, y: 0 }} end={{ x: 0.6, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <View className={cn("flex-row items-center justify-between", "px-6")} style={{ paddingTop: insets.top + spacing.md }}>
        <View>
          <AppText variant="caption" tone="secondary" uppercase>Now playing</AppText>
          <AppText variant="bodyStrong">{active.title}</AppText>
        </View>
        <IconButton icon={X} label="End meditation" onPress={endSession} tone="surface" />
      </View>

      <View className={cn("flex-1 justify-center py-4", "px-8")}>
        <View className={cn("overflow-hidden", "bg-primary-soft rounded-4xl w-100/100")} style={{ maxHeight: 300, aspectRatio: 1 }}>
          <NatureArt variant={artVariant(String(active.metadata.category ?? 'hills'))} idSuffix="player" />
        </View>
      </View>

      <View className={cn("items-stretch", "px-8")} style={{ paddingBottom: insets.bottom + spacing.xl }}>
        {active.metadata.placeholder ? (
          <AppText variant="caption" tone="secondary" align="center" className="mb-3">Placeholder audio · locally bundled ambience</AppText>
        ) : null}

        <ProgressBar progress={total > 0 ? Math.min(1, position / total) : 0} className="w-100/100" />
        <View className={cn("flex-row justify-between w-100/100", "mt-2")}>
          <AppText variant="small" tone="secondary">{formatClock(position)}</AppText>
          <AppText variant="small" tone="secondary">{formatClock(total)}</AppText>
        </View>

        <View className={cn("flex-row items-center justify-center", "gap-8")} style={{ marginVertical: spacing.lg }}>
          <IconButton icon={SkipBack} label="Back 15 seconds" size={48} tone="surface" onPress={() => seekBy(-15)} />
          <IconButton icon={active.status === 'running' ? Pause : Play} label={active.status === 'running' ? 'Pause' : 'Play'} size={70} iconSize={28} tone="primary" onPress={toggle} />
          <IconButton icon={SkipForward} label="Forward 15 seconds" size={48} tone="surface" onPress={() => seekBy(15)} />
        </View>

        {audioError ? <AppText variant="small" tone="danger" align="center" className="mb-2">Playback was interrupted. Tap play to continue.</AppText> : null}

        <Card tone="surface" radius="lg" className={cn("self-stretch", "p-6 gap-4")}>
          <VolumeControl />
          <View className="flex-row items-center justify-between flex-wrap gap-2">
            <AppText variant="bodyStrong">Speed</AppText>
            <View className={cn("flex-row flex-wrap", "gap-2")}>
              {RATES.map((rate) => (
                <Chip key={rate} label={`${rate}×`} selected={audioRate === rate} onPress={() => setPlaybackRate(rate)} />
              ))}
            </View>
          </View>
          <Button
            label={timerEndsAt ? 'Sleep timer on' : 'Sleep timer'}
            icon={Timer}
            variant="soft"
            size="md"
            onPress={() => setTimerVisible(true)}
          />
        </Card>
      </View>

      <SleepTimerSheet visible={timerVisible} onClose={() => setTimerVisible(false)} />
    </View>
  );
}

