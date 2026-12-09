import { format, parseISO, subDays } from 'date-fns';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { MOODS } from '@/constants/app';
import type { Mood } from '@/types';
import { cn } from '@/utils/cn';

const DAYS = 14;

export function MoodHistory({ history }: { history: { date: string; mood: Mood }[] }) {
  const byDate = new Map(history.map((item) => [item.date, item.mood]));
  const today = format(new Date(), 'yyyy-MM-dd');
  const days = Array.from({ length: DAYS }, (_, index) => {
    const date = format(subDays(new Date(), DAYS - 1 - index), 'yyyy-MM-dd');
    return { date, mood: byDate.get(date) ?? null };
  });
  const checkIns = days.filter((day) => day.mood).length;

  return (
    <View className="gap-5">
      <View className="flex-row items-start justify-between">
        {days.map((day) => {
          const mood = MOODS.find((m) => m.key === day.mood);
          return (
            <View key={day.date} className="items-center gap-2">
              <View
                accessibilityLabel={`${day.date}: ${mood?.label ?? 'no check-in'}`}
                className={cn('w-4 h-4 rounded-full', !mood && 'bg-surface-muted')}
                style={mood ? { backgroundColor: mood.color } : undefined}
              />
              <AppText
                variant="caption"
                tone={day.date === today ? 'secondary' : 'muted'}
                className="text-xs tracking-normal"
              >
                {format(parseISO(day.date), 'EEEEE')}
              </AppText>
            </View>
          );
        })}
      </View>
      <View className="flex-row flex-wrap">
        {MOODS.map((mood) => (
          <View key={mood.key} className="flex-row items-center gap-1.5 mr-4 mb-1.5">
            <View className="w-2 h-2 rounded-full" style={{ backgroundColor: mood.color }} />
            <AppText variant="caption" tone="secondary" className="text-xs tracking-normal">{mood.label}</AppText>
          </View>
        ))}
      </View>
      <AppText variant="small" tone="secondary">
        {checkIns === 0
          ? 'No check-ins in the last two weeks.'
          : `${checkIns} check-in${checkIns === 1 ? '' : 's'} in the last two weeks.`}
      </AppText>
    </View>
  );
}
