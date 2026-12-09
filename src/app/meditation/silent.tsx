import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { useCallback, useEffect, useRef, useState } from 'react';
import {AppState,  View} from 'react-native';
import { PauseIcon as Pause, PlayIcon as Play, Timer01Icon as Timer, Cancel01Icon as X } from "@hugeicons/core-free-icons";
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { NatureArt } from '@/components/illustrations/NatureArt';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { IconButton } from '@/components/ui/IconButton';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Screen } from '@/components/ui/Screen';
import { SettingRow } from '@/components/ui/SettingRow';
import { Stepper } from '@/components/ui/Stepper';
import { MEDITATION_DURATIONS } from '@/constants/app';
import { useSessionClock } from '@/hooks/useSessionClock';
import { pauseAudio, playTrack, resumeAudio, stopAudio } from '@/services/audio/audioService';
import { finishSession } from '@/services/sessions/sessionService';
import { useAppStore } from '@/stores/appStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useSummaryStore } from '@/stores/summaryStore';
import { useTheme } from '@/theme';
import { formatClock } from '@/utils/format';
import { feedback } from '@/utils/haptics';
import type { SessionStatus } from '@/types';
import { cn } from '@/utils/cn';

export default function SilentMeditationScreen() {
  const { colors, spacing } = useTheme();
  const insets = useSafeAreaInsets();
  const settings = useAppStore((s) => s.settings);
  const active = useSessionStore((s) => s.active);
  const pause = useSessionStore((s) => s.pause);
  const resume = useSessionStore((s) => s.resume);
  const elapsedMs = useSessionClock(active, 250);
  const [minutes, setMinutes] = useState(10);
  const [custom, setCustom] = useState(false);
  const [ambience, setAmbience] = useState(settings.ambience);
  const finishing = useRef(false);
  const [busy, setBusy] = useState(false);

  const isActiveSilent = !!active && active.kind === 'meditation' && active.options.isSilent;
  const elapsedSeconds = elapsedMs / 1000;
  const durationSeconds = active?.durationSeconds ?? minutes * 60;
  const finished = isActiveSilent && elapsedSeconds >= durationSeconds;

  const finish = useCallback(async (status: SessionStatus) => {
    if (finishing.current) return;
    finishing.current = true;
    stopAudio();
    const summary = await finishSession(status);
    useSummaryStore.getState().setLast(summary);
    router.replace('/meditation/summary');
  }, []);

  useEffect(() => {
    if (finished) void finish('completed');
  }, [finished, finish]);

  useEffect(() => {
    if (!isActiveSilent || active?.status !== 'running') return;
    void activateKeepAwakeAsync('silent-meditation');
    return () => { void deactivateKeepAwake('silent-meditation'); };
  }, [isActiveSilent, active?.status]);

  useEffect(() => {
    if (!isActiveSilent) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state !== 'active') {
        pause(true);
        pauseAudio();
      }
    });
    return () => subscription.remove();
  }, [isActiveSilent, pause]);

  useEffect(() => {
    if (!isActiveSilent || !active?.options.ambience) return;
    void playTrack({ key: settings.defaultAmbientSound, title: 'Silent meditation · ambience', loop: true, showControls: false });
    return () => stopAudio();
  }, [isActiveSilent, active?.options.ambience, settings.defaultAmbientSound]);

  useEffect(() => {
    if (!isActiveSilent || !active?.options.ambience) return;
    if (active.status === 'running') resumeAudio();
    else pauseAudio();
  }, [isActiveSilent, active?.status, active?.options.ambience]);

  const begin = () => {
    useSessionStore.getState().start({
      kind: 'meditation',
      referenceId: null,
      title: 'Silent meditation',
      durationSeconds: minutes * 60,
      options: { haptics: settings.haptics, voice: false, ambience, isSilent: true },
      metadata: { category: 'Silent Meditation', isSilent: true },
    });
    void feedback('soft', settings.haptics);
  };

  const endSession = async () => {
    if (busy) return;
    setBusy(true);
    await finish(elapsedSeconds < 10 ? 'abandoned' : 'interrupted');
  };

  if (!isActiveSilent || !active) {
    return (
      <>
        <Screen safeTop={false}>
          <View className="items-start" style={{ paddingTop: insets.top + spacing.md }}>
            <IconButton icon={X} label="Close" onPress={() => router.back()} tone="surface" />
          </View>
          <AppText variant="caption" tone="secondary" uppercase className="mt-8">Silent meditation</AppText>
          <AppText variant="display">Just sit</AppText>
          <AppText variant="body" tone="secondary" className="mt-2">
            No guidance, no narration. A gentle timer to keep space for yourself.
          </AppText>

          <Card tone="surface" radius="lg" className={cn("mt-5", "p-6")}>
            <AppText variant="bodyStrong">Choose your time</AppText>
            <View className={cn("flex-row flex-wrap", "gap-2 mt-4")}>
              {MEDITATION_DURATIONS.map((value) => (
                <Chip key={value} label={`${value} min`} selected={!custom && minutes === value} onPress={() => { setCustom(false); setMinutes(value); }} />
              ))}
              <Chip label="Custom" selected={custom} onPress={() => setCustom(true)} />
            </View>
            {custom ? (
              <View className="mt-4">
                <Stepper label="Minutes" value={minutes} min={1} max={90} suffix=" min" onChange={setMinutes} />
              </View>
            ) : null}
          </Card>

          <Card tone="soft" radius="lg" className={cn("mt-5", "px-6")}>
            <SettingRow label="Background ambience" description={`${settings.defaultAmbientSound.replace('_', ' ')} plays softly`} switchValue={ambience} onSwitchChange={setAmbience} />
          </Card>

          <Button label={`Begin ${minutes} minute sit`} icon={Timer} onPress={begin} className="mt-6" />
        </Screen>
      </>
    );
  }

  const paused = active.status === 'paused';
  const progress = durationSeconds > 0 ? Math.min(1, elapsedSeconds / durationSeconds) : 0;

  return (
    <View className={cn("flex-1", "bg-background")}>
      <LinearGradient colors={[colors.background, colors.surfaceMuted]} start={{ x: 0, y: 0 }} end={{ x: 0.7, y: 1 }} style={{ position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 }} />
      <View className={cn("flex-row items-center justify-between", "px-6")} style={{ paddingTop: insets.top + spacing.md }}>
        <View>
          <AppText variant="caption" tone="secondary" uppercase>Silent meditation</AppText>
          <AppText variant="bodyStrong">{formatClock(Math.max(0, durationSeconds - elapsedSeconds))} remaining</AppText>
        </View>
        <IconButton icon={X} label="End session" onPress={endSession} tone="surface" />
      </View>

      <View className="flex-1 items-center justify-center">
        <View className={cn("overflow-hidden opacity-90", "rounded-full bg-primary-soft")} style={{ width: 160, height: 160 }}>
          <NatureArt variant="rings" idSuffix="silent" />
        </View>
        <View className={cn("items-center", "mt-8")}>
          <ProgressRing progress={progress} size={140} strokeWidth={10} centerLabel={formatClock(Math.max(0, durationSeconds - elapsedSeconds))} centerCaption="remaining" />
        </View>
        <AppText variant="small" tone="secondary" align="center" className="mt-6" style={{ maxWidth: 260 }}>
          {paused ? 'Paused — return whenever you like.' : 'Let your attention rest on the breath.'}
        </AppText>
      </View>

      <View className={cn("items-stretch", "px-8")} style={{ paddingBottom: insets.bottom + spacing.xl }}>
        {paused ? (
          <Card tone="surface" radius="xl" className={cn("self-stretch", "p-6 gap-2")}>
            <AppText variant="subtitle" align="center">Take your time</AppText>
            <Button label="Resume" icon={Play} onPress={resume} />
            <Button label="End session" variant="ghost" size="md" onPress={endSession} />
          </Card>
        ) : (
          <View className="items-center">
            <IconButton icon={Pause} label="Pause session" size={64} iconSize={26} tone="primary" onPress={() => pause(false)} />
          </View>
        )}
      </View>
    </View>
  );
}

