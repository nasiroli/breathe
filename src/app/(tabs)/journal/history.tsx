import { useHideTabBar } from "@/components/navigation/TabBarContext";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { TextInput, View } from 'react-native';
import { PenLineIcon as PenLine, Search01Icon as Search } from "@hugeicons/core-free-icons";

import { JournalEntryCard } from '@/components/journal/JournalEntryCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Screen } from '@/components/ui/Screen';
import { MOODS } from '@/constants/app';
import { useJournalEntriesQuery } from '@/data/queries';
import { useRefreshOnFocus } from '@/data/useRefreshOnFocus';
import { useColors } from '@/theme';
import type { Mood } from '@/types';
import { cn } from '@/utils/cn';

export default function JournalHistoryScreen() {
	useHideTabBar();
  const colors = useColors();
  const { data: entries = [] } = useJournalEntriesQuery();
  useRefreshOnFocus();
  const [search, setSearch] = useState('');
  const [moodFilter, setMoodFilter] = useState<Mood | null>(null);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return entries.filter((entry) => {
      if (moodFilter && entry.mood !== moodFilter) return false;
      if (!query) return true;
      return `${entry.title} ${entry.content} ${entry.gratitude ?? ''} ${entry.reflection ?? ''}`.toLowerCase().includes(query);
    });
  }, [entries, search, moodFilter]);

  return (
    <>
      <Screen safeTop={false} bottomInset={24}>
        <View className={cn("flex-row items-center", "bg-surface rounded-full px-4")} style={{ gap: 10, height: 46 }}>
          <HugeiconsIcon icon={Search} size={18} color={colors.textMuted} strokeWidth={1.7} />
          <TextInput
            value={search}
            onChangeText={setSearch}
            placeholder="Search your entries"
            placeholderTextColor={colors.textMuted}
            accessibilityLabel="Search journal history"
            className="flex-1 text-base p-0" style={{ color: colors.text }}
          />
        </View>
        <View className="flex-row flex-wrap gap-2 mt-4">
          <Chip label="All" selected={moodFilter === null} onPress={() => setMoodFilter(null)} />
          {MOODS.map((mood) => (
            <Chip key={mood.key} label={mood.label} selected={moodFilter === mood.key} onPress={() => setMoodFilter(mood.key)} />
          ))}
        </View>

        <AppText variant="caption" tone="secondary" uppercase className="mt-6 mb-4">
          {filtered.length} {filtered.length === 1 ? 'entry' : 'entries'} · on this device
        </AppText>

        {filtered.length ? filtered.map((entry) => (
          <JournalEntryCard
            key={entry.id}
            entry={entry}
            onPress={() => router.push({ pathname: '/journal/[entryId]', params: { entryId: String(entry.id) } })}
          />
        )) : (
          <EmptyState
            icon={PenLine}
            title="Nothing here yet"
            message={search || moodFilter ? 'Try a different search or mood.' : 'Your entries will appear here as you write them.'}
            actionLabel="Write an entry"
            onAction={() => router.push('/journal/create')}
          />
        )}
        <Button label="New entry" icon={PenLine} onPress={() => router.push('/journal/create')} />
      </Screen>
    </>
  );
}

