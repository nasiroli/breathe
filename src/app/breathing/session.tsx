import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useEffect, useRef, useState } from 'react';
import {AppState,  useWindowDimensions, View} from 'react-native';
import { PauseIcon as Pause, PlayIcon as Play, VolumeHighIcon as Volume2, VibrateIcon as Vibrate, Cancel01Icon as X, AudioLinesIcon as AudioLines } from "@hugeicons/core-free-icons";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BreathingOrb } from '@/components/breathing/BreathingOrb';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { pauseAudio, playTrack, resumeAudio, stopAudio } from '@/services/audio/audioService';
import { speak, stopVoice } from '@/services/audio/voiceService';
import { finishSession } from '@/services/sessions/sessionService';
import { useAppStore } from '@/stores/appStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useSummaryStore } from '@/stores/summaryStore';
import { spacing, useColors } from '@/theme';
import { getPhaseAt, PHASE_HINTS, PHASE_LABELS } from '@/utils/breathing';
import { formatClock } from '@/utils/format';
import { feedback } from '@/utils/haptics';
import { useReducedMotionPreference } from '@/hooks/useReducedMotionPreference';
import { cn } from '@/utils/cn';

export default function BreathingSessionScreen() {
  const colors = useColors();
  const { width } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const settings = useAppStore((s) => s.settings);
  const active = useSessionStore((s) => s.active);
  const pause = useSessionStore((s) => s.pause);
  const resume = useSessionStore((s) => s.resume);
  const reducedMotion = useReducedMotionPreference();
  const [now, setNow] = useState(() => Date.now());
  const completing = useRef(false);
  const lastPhase = useRef<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (active?.status !== 'running') return;
    const timer = setInterval(() => setNow(Date.now()), 100);
    return () => clearInterval(timer);
  }, [active?.status]);

  useEffect(() => {
    if (active?.status !== 'running') return;
    void activateKeepAwakeAsync('breathe-session');
    return () => {
      void deactivateKeepAwake('breathe-session');
    };
  }, [active?.status]);

  useEffect(() => {
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        pause(true);
        pauseAudio();
        stopVoice();
      }
    });
    return () => subscription.remove();
  }, [pause]);

  useEffect(() => {
    if (!active?.options.ambience) return;
    void playTrack({
      key: settings.defaultAmbientSound,
      title: `${active.title} · ambience`,
      loop: true,
      showControls: false,
    });
    return () => stopAudio();
  }, [active?.options.ambience, active?.title, settings.defaultAmbientSound]);

  useEffect(() => {
    if (!active?.options.ambience) return;
    if (active.status === 'running') resumeAudio();
    else pauseAudio();
  }, [active?.status, active?.options.ambience]);

  const elapsedMs = active
    ? active.accumulatedMs + (active.status === 'running' && active.segmentStartedAt ? Math.max(0, now - active.segmentStartedAt) : 0)
    : 0;
  const elapsedSeconds = elapsedMs / 1000;
  const phaseState = active?.pattern ? getPhaseAt(elapsedSeconds, active.pattern) : null;
  const stepKey = phaseState ? `${phaseState.cycleIndex}-${phaseState.index}` : 'none';
  const durationSeconds = active?.durationSeconds ?? 0;
  const finished = !!active && durationSeconds > 0 && elapsedSeconds >= durationSeconds;

  useEffect(() => {
    if (!phaseState || active?.status !== 'running' || lastPhase.current === stepKey) return;
    lastPhase.current = stepKey;
    void feedback('soft', active.options.haptics);
    if (active.options.voice) speak(PHASE_HINTS[phaseState.step.phase]);
  }, [stepKey, active?.status, active?.options.haptics, active?.options.voice, phaseState]);

  useEffect(() => {
    if (!finished || completing.current) return;
    completing.current = true;
    (async () => {
      stopVoice();
      stopAudio();
      const summary = await finishSession('completed');
      useSummaryStore.getState().setLast(summary);
      router.replace('/breathing/summary');
    })();
  }, [finished]);

  const endSession = async () => {
    if (busy) return;
    setBusy(true);
    stopVoice();
    stopAudio();
    const summary = await finishSession(elapsedSeconds < 10 ? 'abandoned' : 'interrupted');
    useSummaryStore.getState().setLast(summary);
    router.replace('/breathing/summary');
  };

  if (!active) {
    return (
      <View className={cn("flex-1", "bg-background")}>
        <EmptyState
          icon={Play}
          title="No active session"
          message="Choose a breathing exercise to begin."
          actionLabel="Browse exercises"
          onAction={() => router.replace('/(tabs)/breathe')}
        />
      </View>
    );
  }

  const orbSize = Math.min(270, Math.max(190, width * 0.62));
  const paused = active.status === 'paused';
  const remainingMs = phaseState ? phaseState.remaining * 1000 : 1000;
  const progress = durationSeconds > 0 ? Math.min(1, elapsedSeconds / durationSeconds) : 0;

  return (
    <View className={cn("flex-1", "bg-background")}>
      <LinearGradient colors={[colors.background, colors.surfaceMuted]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />

      <View className={cn("flex-row items-center justify-between", "px-6")} style={{ paddingTop: insets.top + spacing.md }}>
        <View className="gap-0.5">
          <AppText variant="caption" tone="secondary" uppercase>{active.title}</AppText>
          <AppText variant="small" tone="secondary">{formatClock(elapsedSeconds)} elapsed</AppText>
        </View>
        <IconButton icon={X} label="End session" onPress={endSession} tone="surface" />
      </View>

      <View className="flex-1 items-center justify-center">
        <AppText variant="caption" tone="primary" uppercase className="tracking-widest">
          {paused ? 'PAUSED' : phaseState ? PHASE_LABELS[phaseState.step.phase] : 'BREATHE'}
        </AppText>
        <AppText variant="small" tone="secondary" className="mt-1.5 mb-1">
          {paused ? 'Take your time' : phaseState ? PHASE_HINTS[phaseState.step.phase] : 'Follow your own rhythm'}
        </AppText>

        <BreathingOrb
          phase={phaseState?.step.phase ?? 'exhale'}
          stepKey={stepKey}
          remainingMs={paused ? 0 : remainingMs}
          progress={phaseState?.progress ?? 0}
          size={orbSize}
          reducedMotion={reducedMotion}
          paused={paused}
        />

        <AppText variant="display" className="mt-4.5">{paused ? '–' : phaseState ? String(Math.max(1, Math.ceil(phaseState.remaining))) : '0'}</AppText>
        <AppText variant="caption" tone="secondary" uppercase>seconds in this phase</AppText>
      </View>

      <View className={cn("items-stretch", "px-8")} style={{ paddingBottom: insets.bottom + spacing.xl }}>
        <ProgressBar progress={progress} className="w-100/100" />
        <View className={cn("flex-row justify-between w-100/100", "mt-2 mb-6")}>
          <AppText variant="small" tone="secondary">{formatClock(elapsedSeconds)}</AppText>
          <AppText variant="small" tone="secondary">{formatClock(durationSeconds)}</AppText>
        </View>

        {paused ? (
          <Card tone="surface" radius="xl" className={cn("self-stretch", "p-6 gap-2")}>
            <AppText variant="subtitle" align="center">Your session is paused</AppText>
            <AppText variant="small" tone="secondary" align="center">
              {active.interrupted ? 'It was paused when you stepped away. Resume whenever you are ready.' : 'Resume when you are ready — there is no rush.'}
            </AppText>
            <Button label="Resume" icon={Play} onPress={resume} className="mt-2" />
            <Button label="End session" variant="ghost" size="md" onPress={endSession} />
          </Card>
        ) : (
          <View className={cn("items-center justify-center", "gap-4")}>
            <IconButton icon={Pause} label="Pause session" size={64} iconSize={26} tone="primary" onPress={() => { pause(false); stopVoice(); }} />
          </View>
        )}

        <View className={cn("flex-row items-center justify-center", "mt-6 gap-6 rounded-full")}>
          <OptionDot icon={Vibrate} label="Haptics" active={active.options.haptics} />
          <OptionDot icon={AudioLines} label="Voice" active={active.options.voice} />
          <OptionDot icon={Volume2} label="Ambience" active={active.options.ambience} />
        </View>
      </View>
    </View>
  );
}

function OptionDot({ icon: Icon, label, active }: { icon: IconSvgElement; label: string; active: boolean }) {
  const colors = useColors();
  return (
    <View className="flex-row items-center" style={{ gap: 5 }} accessibilityLabel={`${label} ${active ? 'on' : 'off'}`}>
      <HugeiconsIcon icon={Icon} size={15} color={active ? colors.primary : colors.textMuted} strokeWidth={1.7} />
      <AppText variant="caption" tone={active ? 'primary' : 'muted'} uppercase={false} className="text-xs tracking-normal">{label}</AppText>
    </View>
  );
}

