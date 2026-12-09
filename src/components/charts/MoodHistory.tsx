import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { MOODS } from '@/constants/app';
import type { Mood } from '@/types';

export function MoodHistory({ history }: { history: { date: string; mood: Mood }[] }) {
  const recent = history.slice(-14);
  return (
    <View className="gap-4">
      <View className="flex-row flex-wrap gap-2">
        {recent.map((item, index) => {
          const mood = MOODS.find((m) => m.key === item.mood) ?? MOODS[2];
          return (
            <View
              key={`${item.date}-${index}`}
              accessibilityLabel={`${item.date}: ${mood.label}`}
              className="w-5 h-5 rounded-full opacity-90"
              style={{ backgroundColor: mood.color }}
            />
          );
        })}
      </View>
      <View className="flex-row flex-wrap">
        {MOODS.map((mood) => (
          <View key={mood.key} className="flex-row items-center gap-1.5 mr-4 mb-1.5">
            <View className="w-2 h-2 rounded-full" style={{ backgroundColor: mood.color }} />
            <AppText variant="caption" tone="secondary" className="text-[11px] tracking-normal">{mood.label}</AppText>
          </View>
        ))}
      </View>
    </View>
  );
}
