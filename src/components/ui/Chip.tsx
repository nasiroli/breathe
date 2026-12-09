import { Pressable } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { cn } from '@/utils/cn';

type ChipProps = {
  label: string;
  selected?: boolean;
  onPress: () => void;
  accessibilityHint?: string;
  className?: string;
};

export function Chip({ label, selected, onPress, accessibilityHint, className }: ChipProps) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ selected }}
      className={cn(
        'h-9 rounded-full border px-4 items-center justify-center active:opacity-80',
        selected ? 'bg-primary border-primary' : 'bg-surface border-border',
        className,
      )}>
      <AppText variant="smallStrong" className={selected ? 'text-on-primary' : 'text-foreground-secondary'}>
        {label}
      </AppText>
    </Pressable>
  );
}
