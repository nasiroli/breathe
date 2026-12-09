import { View, type StyleProp, type ViewStyle } from 'react-native';

import { cn } from '@/utils/cn';

type ProgressBarProps = {
  progress: number;
  height?: number;
  trackColor?: string;
  fillColor?: string;
  style?: StyleProp<ViewStyle>;
  className?: string;
};

export function ProgressBar({ progress, height = 6, trackColor, fillColor, style, className }: ProgressBarProps) {
  const clamped = Math.min(1, Math.max(0, progress));
  return (
    <View
      accessibilityRole="progressbar"
      accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}
      className={cn('rounded-full overflow-hidden bg-surface-muted', className)}
      style={[{ height, backgroundColor: trackColor }, style]}>
      <View className="rounded-full bg-primary" style={{ height, width: `${clamped * 100}%`, backgroundColor: fillColor }} />
    </View>
  );
}
