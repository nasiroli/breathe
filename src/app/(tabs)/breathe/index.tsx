import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import {ScrollView,  TextInput, View} from 'react-native';
import { CirclePlus, Heart, Search, Wind } from 'lucide-react-native';

import { ExerciseCard } from '@/components/cards/ExerciseCard';
import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { IconButton } from '@/components/ui/IconButton';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { EXERCISE_CATEGORIES } from '@/constants/app';
import { getDatabase } from '@/database';
import { listExercises, toggleFavorite } from '@/database/repositories/content';
import { useLocalData } from '@/hooks/useLocalData';
import { useAppStore } from '@/stores/appStore';
import { useTheme } from '@/theme';
import { feedback } from '@/utils/haptics';
import type { BreathingExercise } from '@/types';
import { cn } from '@/utils/cn';

export default function BreatheLibraryScreen() {
  const { colors } = useTheme();
  const { data: exercises, refresh } = useLocalData<BreathingExercise[]>(async () => listExercises(await getDatabase()), []);
  const haptics = useAppStore((s) => s.settings.haptics);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return exercises.filter((exercise) => {
      if (favoritesOnly && !exercise.is_favorite) return false;
      if (category !== 'All' && exercise.category !== category) return false;
      if (!query) return true;
      return `${exercise.name} ${exercise.description} ${exercise.category} ${exercise.purpose}`.toLowerCase().includes(query);
    });
  }, [exercises, search, category, favoritesOnly]);

  const featured = exercises.find((e) => e.is_favorite && e.is_builtin) ?? exercises.find((e) => e.slug === 'box-breathing');
  const recommended = exercises.filter((e) => !e.is_favorite && e.is_builtin).slice(0, 3);
  const custom = exercises.filter((e) => !e.is_builtin);

  const toggle = async (id: number) => {
    await toggleFavorite(await getDatabase(), 'exercise', id);
    void feedback('selection', haptics);
    await refresh();
  };

  const open = (id: number) => router.push({ pathname: '/(tabs)/breathe/[exerciseId]', params: { exerciseId: String(id) } });

  return (
    <Screen bottomInset={24}>
      <View className="flex-row items-start justify-between gap-3">
        <View className="flex-1 gap-1">
          <AppText variant="caption" tone="secondary" uppercase>Your breathing library</AppText>
          <AppText variant="display">Find your rhythm</AppText>
          <AppText variant="body" tone="secondary">Gentle patterns for however you feel.</AppText>
        </View>
        <IconButton icon={CirclePlus} label="Create a custom exercise" onPress={() => router.push('/breathing/create')} />
      </View>

      <View className={cn("flex-row items-center h-12", "bg-surface rounded-full px-4 mt-8")} style={{ gap: 10 }}>
        <Search size={19} color={colors.textMuted} strokeWidth={1.7} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search exercises"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Search breathing exercises"
          returnKeyType="search"
          className="flex-1 text-[15px] p-0" style={{ color: colors.text }}
        />
      </View>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="pr-2 gap-2 mt-4">
        {EXERCISE_CATEGORIES.map((item) => (
          <Chip key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />
        ))}
        <Chip label="♡ Favorites" selected={favoritesOnly} onPress={() => setFavoritesOnly((v) => !v)} />
      </ScrollView>

      {!favoritesOnly && category === 'All' && !search.trim() && featured ? (
        <>
          <SectionHeader title="Featured" subtitle="A good place to begin" />
          <ExerciseCard exercise={featured} variant="featured" onPress={() => open(featured.id)} onToggleFavorite={() => toggle(featured.id)} />
        </>
      ) : null}

      <SectionHeader
        title={favoritesOnly ? 'Your favorites' : 'All exercises'}
        subtitle={filtered.length ? `${filtered.length} ${filtered.length === 1 ? 'exercise' : 'exercises'}` : undefined}
      />
      {filtered.length ? (
        filtered.map((exercise) => (
          <ExerciseCard key={exercise.id} exercise={exercise} onPress={() => open(exercise.id)} onToggleFavorite={() => toggle(exercise.id)} />
        ))
      ) : (
        <EmptyState
          icon={Wind}
          title="Nothing here yet"
          message="Try a different search or category, or create a rhythm of your own."
          actionLabel="Create exercise"
          onAction={() => router.push('/breathing/create')}
        />
      )}

      {!favoritesOnly && category === 'All' && !search.trim() && recommended.length ? (
        <>
          <SectionHeader title="You might also like" />
          {recommended.slice(0, 2).map((exercise) => (
            <ExerciseCard key={`rec-${exercise.id}`} exercise={exercise} onPress={() => open(exercise.id)} onToggleFavorite={() => toggle(exercise.id)} />
          ))}
        </>
      ) : null}

      <SectionHeader title="Your own patterns" />
      {custom.length ? custom.map((exercise) => (
        <ExerciseCard key={`custom-${exercise.id}`} exercise={exercise} onPress={() => open(exercise.id)} onToggleFavorite={() => toggle(exercise.id)} />
      )) : (
        <Card tone="soft" radius="lg" className={cn("p-5", "gap-2")}>
          <Heart size={22} color={colors.primary} strokeWidth={1.6} />
          <AppText variant="bodyStrong">Make it yours</AppText>
          <AppText variant="small" tone="secondary">Set your own inhale, hold and exhale times.</AppText>
          <Button label="Create an exercise" variant="soft" size="md" fullWidth={false} onPress={() => router.push('/breathing/create')} className="mt-2" />
        </Card>
      )}
    </Screen>
  );
}

