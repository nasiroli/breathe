import { Pressable, View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { MOODS } from '@/constants/app';
import { useAppStore } from '@/stores/appStore';
import { cn } from '@/utils/cn';
import { feedback } from '@/utils/haptics';
import type { Mood } from '@/types';

type MoodSelectorProps = {
  value: Mood | null;
  onChange: (mood: Mood) => void;
  compact?: boolean;
};

export function MoodSelector({ value, onChange, compact }: MoodSelectorProps) {
  const haptics = useAppStore((s) => s.settings.haptics);
  return (
    <View className={cn('flex-row items-start justify-between', compact ? 'gap-2' : 'gap-4')}>
      {MOODS.map((mood) => {
        const selected = value === mood.key;
        return (
          <Pressable
            key={mood.key}
            onPress={() => {
              void feedback('selection', haptics);
              onChange(mood.key);
            }}
            accessibilityRole="button"
            accessibilityLabel={`${mood.label} mood`}
            accessibilityState={{ selected }}
            className="flex-1 items-center gap-1.5 active:opacity-75">
            <View
              className={cn('items-center justify-center rounded-full', selected ? 'border-[2.5px] border-primary' : '')}
              style={{ backgroundColor: mood.color, width: compact ? 44 : 52, height: compact ? 44 : 52 }}>
              <AppText className={compact ? 'text-[20px]' : 'text-[24px]'}>{mood.emoji}</AppText>
            </View>
            <AppText variant="caption" tone={selected ? 'primary' : 'secondary'} className="text-[12px] tracking-normal">
              {mood.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
