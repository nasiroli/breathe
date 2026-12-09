import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { PHASE_LABELS } from '@/utils/breathing';
import type { BreathStep } from '@/types';

export function PatternVisual({ pattern }: { pattern: BreathStep[] }) {
  return (
    <View className="flex-row flex-wrap gap-2">
      {pattern.map((step, index) => (
        <View key={`${step.phase}-${index}`} className="flex-1 min-w-[68px] items-center bg-primary-soft rounded-[18px] py-4">
          <AppText variant="caption" tone="primary" align="center">{PHASE_LABELS[step.phase]}</AppText>
          <AppText variant="title" align="center" className="mt-1">{step.seconds}s</AppText>
        </View>
      ))}
    </View>
  );
}
