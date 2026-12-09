import '../../global.css';

import * as Notifications from 'expo-notifications';
import { Redirect, Stack, router, type Href } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { initializeApp } from '@/database';
import { configureAudio, setSleepTimerExpiryHandler, setVolume } from '@/services/audio/audioService';
import { configureNotifications, syncReminders } from '@/services/notifications/reminderService';
import { finishSession } from '@/services/sessions/sessionService';
import { useAppStore } from '@/stores/appStore';
import { useSessionStore } from '@/stores/sessionStore';
import { useSummaryStore } from '@/stores/summaryStore';
import { ThemeProvider, useTheme } from '@/theme';

SplashScreen.preventAutoHideAsync();

function useNotificationObserver() {
  useEffect(() => {
    const open = (url: unknown) => {
      if (typeof url === 'string') router.push(url as Href);
    };
    const last = Notifications.getLastNotificationResponse();
    if (last?.notification.request.content.data?.url) {
      open(last.notification.request.content.data.url);
      Notifications.clearLastNotificationResponse();
    }
    const subscription = Notifications.addNotificationResponseReceivedListener((response) => {
      open(response.notification.request.content.data?.url);
    });
    return () => subscription.remove();
  }, []);
}

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppRoot />
    </ThemeProvider>
  );
}

function AppRoot() {
  const { colors } = useTheme();
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [attempt, setAttempt] = useState(0);
  const [error, setError] = useState('Something went wrong while opening your local data.');
  const onboardingCompleted = useAppStore((s) => s.settings.onboardingCompleted);
  const hydrated = useAppStore((s) => s.hydrated);
  useNotificationObserver();

  // The sleep timer lives in the audio service; keep session persistence global so it
  // also works when the player screen is not mounted (background playback).
  useEffect(() => {
    setSleepTimerExpiryHandler(async () => {
      const active = useSessionStore.getState().active;
      if (!active) return;
      const summary = await finishSession(active.kind === 'sleep' ? 'completed' : 'interrupted');
      useSummaryStore.getState().setLast(summary);
    });
    return () => setSleepTimerExpiryHandler(null);
  }, []);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        await initializeApp();
        await useAppStore.getState().hydrate();
        useSessionStore.getState().hydrate();
        setVolume(useAppStore.getState().settings.volume);
        void configureAudio();
        void configureNotifications();
        if (useAppStore.getState().settings.remindersEnabled) void syncReminders();
        if (!cancelled) setStatus('ready');
        await SplashScreen.hideAsync();
      } catch (e) {
        if (!cancelled) {
          setError(e instanceof Error ? e.message : 'Unable to open your local data.');
          setStatus('error');
        }
        await SplashScreen.hideAsync();
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [attempt]);

  if (status === 'loading') {
    return (
      <View className="flex-1 items-center justify-center bg-background gap-4">
        <ActivityIndicator color={colors.primary} colorClassName="accent-primary" />
        <AppText variant="small" tone="secondary">Preparing your quiet space…</AppText>
      </View>
    );
  }

  if (status === 'error') {
    return (
      <View className="flex-1 items-center justify-center bg-background p-8 gap-4">
        <AppText variant="heading" align="center">We could not open Breathe</AppText>
        <AppText variant="body" tone="secondary" align="center">{error}</AppText>
        <Button label="Try again" onPress={() => { setStatus('loading'); setAttempt((a) => a + 1); }} />
      </View>
    );
  }

  if (hydrated && !onboardingCompleted) return <Redirect href="/onboarding" />;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background }, animation: 'fade' }}>
      <Stack.Screen name="(tabs)" />
      <Stack.Screen name="onboarding" options={{ gestureEnabled: false }} />
      <Stack.Screen name="settings/index" />
      <Stack.Screen name="settings/reminders" />
      <Stack.Screen name="breathing/create" />
      <Stack.Screen name="breathing/session" options={{ gestureEnabled: false, animation: 'fade' }} />
      <Stack.Screen name="breathing/summary" />
      <Stack.Screen name="meditation/player" options={{ gestureEnabled: false }} />
      <Stack.Screen name="meditation/silent" options={{ gestureEnabled: false }} />
      <Stack.Screen name="meditation/summary" />
      <Stack.Screen name="sleep/index" />
      <Stack.Screen name="sleep/player" />
      <Stack.Screen name="sleep/summary" />
      <Stack.Screen name="journal/create" />
      <Stack.Screen name="journal/[entryId]" />
    </Stack>
  );
}
