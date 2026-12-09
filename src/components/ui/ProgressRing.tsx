import { View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

import { AppText } from '@/components/ui/AppText';
import { useColors } from '@/theme';

type ProgressRingProps = {
  progress: number;
  size?: number;
  strokeWidth?: number;
  centerLabel?: string;
  centerCaption?: string;
};

/** Quiet, minimal ring used for the daily practice goal. */
export function ProgressRing({ progress, size = 92, strokeWidth = 8, centerLabel, centerCaption }: ProgressRingProps) {
  const colors = useColors();
  const clamped = Math.min(1, Math.max(0, progress));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }} accessibilityRole="progressbar" accessibilityValue={{ min: 0, max: 100, now: Math.round(clamped * 100) }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke={colors.surfaceMuted} strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colors.primary}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference * clamped} ${circumference}`}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
          fill="none"
        />
      </Svg>
      {centerLabel ? <AppText variant="smallStrong" align="center">{centerLabel}</AppText> : null}
      {centerCaption ? <AppText variant="caption" tone="secondary" align="center">{centerCaption}</AppText> : null}
    </View>
  );
}
