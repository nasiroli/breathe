import { format, parseISO } from 'date-fns';
import { View } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { cn } from '@/utils/cn';

export type ChartDatum = { date: string; minutes: number; sessions: number };

type BarChartProps = {
  data: ChartDatum[];
  labelEvery?: number;
};

/** Minimal local-data chart: no axes, no competition, just gentle rhythm. */
export function BarChart({ data, labelEvery = 1 }: BarChartProps) {
  const max = Math.max(1, ...data.map((d) => d.minutes));
  return (
    <View className="flex-row items-end h-24 gap-1" accessibilityRole="image" accessibilityLabel="Wellness activity chart">
      {data.map((d) => (
        <View key={d.date} className="flex-1 h-[88px] justify-end items-center">
          <View
            className={cn('w-full rounded-xl', d.minutes > 0 ? 'bg-primary opacity-85' : 'bg-surface-muted opacity-70')}
            style={{ height: Math.max(4, (d.minutes / max) * 88) }}
          />
        </View>
      ))}
      <View className="flex-row absolute bottom-[-22px] left-0 right-0 mt-2">
        {data.map((d, index) => (
          <View key={`${d.date}-label`} className="flex-1 items-center">
            {labelEvery > 0 && index % labelEvery === 0 ? (
              <AppText variant="caption" tone="muted" align="center" className="text-[10px] tracking-normal">
                {format(parseISO(d.date), data.length > 7 ? 'd' : 'EEE')}
              </AppText>
            ) : null}
          </View>
        ))}
      </View>
    </View>
  );
}
