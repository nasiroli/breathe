import { format } from 'date-fns';
import { router } from 'expo-router';
import { useState } from 'react';
import {KeyboardAvoidingView, Platform, ScrollView,  TextInput, View} from 'react-native';

import { MoodHistory } from '@/components/charts/MoodHistory';
import { MoodSelector } from '@/components/journal/MoodSelector';
import { Header } from '@/components/navigation/Header';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { MOODS } from '@/constants/app';
import { getDatabase } from '@/database';
import { addMoodEntry, listMoodEntries } from '@/database/repositories/journal';
import { useLocalData } from '@/hooks/useLocalData';
import { feedback } from '@/utils/haptics';
import { useAppStore } from '@/stores/appStore';
import { useTheme } from '@/theme';
import type { Mood, MoodEntry } from '@/types';
import { cn } from '@/utils/cn';

export default function MoodCheckInScreen() {
  const { colors, spacing } = useTheme();
  const haptics = useAppStore((s) => s.settings.haptics);
  const { data: moods, refresh } = useLocalData<MoodEntry[]>(async () => listMoodEntries(await getDatabase(), 30), []);
  const [mood, setMood] = useState<Mood | null>(null);
  const [note, setNote] = useState('');
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);

  const save = async () => {
    if (!mood || saving) return;
    setSaving(true);
    const db = await getDatabase();
    await addMoodEntry(db, mood, note.trim() || null);
    void feedback('success', haptics);
    await refresh();
    setSaved(true);
    setSaving(false);
  };

  return (
    <>
      <Header title="Mood check-in" />
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} className="flex-1">
        <ScrollView
          className="flex-1"
          contentContainerStyle={{ paddingHorizontal: spacing.lg, paddingBottom: spacing.xxxl }}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <AppText variant="heading" className="mt-3">How are you, really?</AppText>
          <AppText variant="body" tone="secondary" className="mt-2">
            Pick what feels closest. Moods are simply information, not a score.
          </AppText>

          <Card tone="surface" radius="xl" className={cn("mt-5", "p-6")}>
            <MoodSelector value={mood} onChange={(value) => { setMood(value); setSaved(false); }} />
          </Card>

          <Card tone="soft" radius="lg" className={cn("mt-5", "p-6")}>
            <AppText variant="bodyStrong">Anything to add? (optional)</AppText>
            <TextInput
              value={note}
              onChangeText={setNote}
              placeholder="A word or two about today…"
              placeholderTextColor={colors.textMuted}
              accessibilityLabel="Mood note"
              multiline
              maxLength={300}
              className={cn("text-[15px] min-h-20", "bg-surface rounded-[18px] mt-2")} style={{ padding: 14, textAlignVertical: 'top', color: colors.text }}
            />
          </Card>

          {saved ? (
            <Card tone="muted" radius="lg" className={cn("mt-5", "p-6")}>
              <AppText variant="bodyStrong">Saved on this device</AppText>
              <AppText variant="small" tone="secondary" className="mt-1">
                {MOODS.find((m) => m.key === mood)?.note}. Thank you for noticing.
              </AppText>
            </Card>
          ) : null}

          <Button label={saved ? 'Check in again' : 'Save check-in'} onPress={save} disabled={!mood} loading={saving} className="mt-6" />
          <Button label="Write a journal entry" variant="soft" onPress={() => router.push('/journal/create')} className="mt-2" />

          {moods.length ? (
            <View className="mt-8">
              <AppText variant="subtitle">Recent check-ins</AppText>
              <View className="mt-4">
                <MoodHistory history={moods.map((m) => ({ date: format(new Date(m.created_at), 'yyyy-MM-dd'), mood: m.mood }))} />
              </View>
            </View>
          ) : null}
        </ScrollView>
      </KeyboardAvoidingView>
    </>
  );
}

