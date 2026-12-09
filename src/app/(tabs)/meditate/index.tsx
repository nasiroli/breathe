import { Flower01Icon as Flower2, Moon01Icon as Moon, Search01Icon as Search, Timer01Icon as Timer } from "@hugeicons/core-free-icons";
import {ScrollView, TextInput, View} from 'react-native';
import { useMemo, useState } from 'react';

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { HugeiconsIcon } from "@hugeicons/react-native";
import { MEDITATION_CATEGORIES } from '@/constants/app';
import { MeditationCard } from '@/components/cards/MeditationCard';
import { Screen } from '@/components/ui/Screen';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { cn } from '@/utils/cn';
import { router } from 'expo-router';
import { useColors } from '@/theme';
import { useMeditationsQuery } from '@/data/queries';
import { useRefreshOnFocus } from '@/data/useRefreshOnFocus';
import { useToggleFavoriteMutation } from '@/data/mutations';

const DURATION_FILTERS = [
  { label: 'Any length', max: Infinity },
  { label: '5 min', max: 5 },
  { label: '10 min', max: 10 },
  { label: '20 min', max: 20 },
];

export default function MeditationLibraryScreen() {
  const colors = useColors();
  const { data: meditations = [] } = useMeditationsQuery();
  useRefreshOnFocus();
  const toggleFavorite = useToggleFavoriteMutation();
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<string>('All');
  const [maxDuration, setMaxDuration] = useState<number>(Infinity);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [showDuration, setShowDuration] = useState(false);

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return meditations.filter((m) => {
      if (favoritesOnly && !m.is_favorite) return false;
      if (category !== 'All' && m.category !== category) return false;
      if (m.duration > maxDuration) return false;
      if (!query) return true;
      return `${m.title} ${m.description} ${m.category} ${m.narrator ?? ''}`.toLowerCase().includes(query);
    });
  }, [meditations, search, category, maxDuration, favoritesOnly]);

  const recommended = meditations.filter((m) => m.category === 'Sleep Meditation' || m.category === 'Stress Relief').slice(0, 4);

  const toggle = (id: number) => {
    toggleFavorite.mutate({ itemType: 'meditation', itemId: id });
  };

  const open = (id: number) => router.push({ pathname: '/(tabs)/meditate/[meditationId]', params: { meditationId: String(id) } });

  return (
    <Screen bottomInset={24} safeTop={false}>
      <AppText variant="caption" tone="secondary" uppercase>Meditation</AppText>
      <AppText variant="body" tone="secondary" className="mt-2">Guided, silent and gentle practices for any moment.</AppText>

      <View className={cn("flex-row items-center h-12", "bg-surface rounded-full px-4 mt-8")} style={{ gap: 10 }}>
        <HugeiconsIcon icon={Search} size={19} color={colors.textMuted} strokeWidth={1.7} />
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Search meditations"
          placeholderTextColor={colors.textMuted}
          accessibilityLabel="Search meditations"
          returnKeyType="search"
          className="flex-1 text-base p-0" style={{ color: colors.text }}
        />
      </View>

      <View className="flex-row flex-wrap gap-2 mt-4">
        <Chip label="Duration" selected={showDuration} onPress={() => setShowDuration((v) => !v)} />
        <Chip label="♡ Favorites" selected={favoritesOnly} onPress={() => setFavoritesOnly((v) => !v)} />
        {MEDITATION_CATEGORIES.map((item) => (
          <Chip key={item} label={item} selected={category === item} onPress={() => setCategory(item)} />
        ))}
      </View>

      {showDuration ? (
        <View className="flex-row flex-wrap gap-2 mt-2">
          {DURATION_FILTERS.map((filter) => (
            <Chip key={filter.label} label={filter.label} selected={maxDuration === filter.max} onPress={() => setMaxDuration(filter.max)} />
          ))}
        </View>
      ) : null}

      <View className={cn("flex-row", "gap-2 mt-8")}>
        <Card tone="soft" radius="lg" className="flex-1 p-4 gap-1" onPress={() => router.push('/meditation/silent')} accessibilityLabel="Start a silent meditation timer">
          <HugeiconsIcon icon={Timer} size={22} color={colors.primary} strokeWidth={1.7} />
          <AppText variant="bodyStrong" className="mt-1.5">Silent timer</AppText>
          <AppText variant="small" tone="secondary">Just you and the time</AppText>
        </Card>
        <Card tone="muted" radius="lg" className="flex-1 p-4 gap-1" onPress={() => router.push('/sleep')} accessibilityLabel="Open sleep and relaxation">
          <HugeiconsIcon icon={Moon} size={22} color={colors.primary} strokeWidth={1.7} />
          <AppText variant="bodyStrong" className="mt-1.5">Sleep sounds</AppText>
          <AppText variant="small" tone="secondary">Drift off gently</AppText>
        </Card>
      </View>

      {!favoritesOnly && category === 'All' && maxDuration === Infinity && !search.trim() && recommended.length ? (
        <>
          <SectionHeader title="Wind-down favourites" />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerClassName="pr-6">
            {recommended.map((meditation) => (
              <MeditationCard key={`rec-${meditation.id}`} meditation={meditation} variant="wide" onPress={() => open(meditation.id)} onToggleFavorite={() => toggle(meditation.id)} />
            ))}
          </ScrollView>
        </>
      ) : null}

      <SectionHeader title={favoritesOnly ? 'Your favorites' : 'All practices'} subtitle={`${filtered.length} ${filtered.length === 1 ? 'practice' : 'practices'}`} />
      {filtered.length ? filtered.map((meditation) => (
        <MeditationCard key={meditation.id} meditation={meditation} onPress={() => open(meditation.id)} onToggleFavorite={() => toggle(meditation.id)} />
      )) : (
        <EmptyState
          icon={Flower2}
          title="No practices found"
          message="Try another category or length — or use the silent timer whenever you like."
          actionLabel="Silent timer"
          onAction={() => router.push('/meditation/silent')}
        />
      )}
      <Button label="Start a silent timer" variant="soft" icon={Timer} onPress={() => router.push('/meditation/silent')} className="mt-2" />
    </Screen>
  );
}

