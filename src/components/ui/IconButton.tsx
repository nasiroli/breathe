import { Pressable, type StyleProp, type ViewStyle } from 'react-native';
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";

import { useColors } from '@/theme';
import { cn } from '@/utils/cn';
import { feedback } from '@/utils/haptics';

type IconButtonProps = {
  icon: IconSvgElement;
  onPress: () => void;
  label: string;
  size?: number;
  tone?: 'default' | 'soft' | 'surface' | 'primary';
  iconSize?: number;
  style?: StyleProp<ViewStyle>;
  className?: string;
  disabled?: boolean;
  haptic?: boolean;
  iconFill?: string;
};

const TONE_CLASS = {
  default: '',
  soft: 'bg-surface-soft',
  surface: 'bg-surface',
  primary: 'bg-primary',
} as const;

export function IconButton({
  icon: Icon,
  onPress,
  label,
  size = 44,
  tone = 'soft',
  iconSize = 20,
  style,
  className,
  disabled,
  haptic = true,
  iconFill,
}: IconButtonProps) {
  const colors = useColors();
  const color = tone === 'primary' ? colors.onPrimary : colors.text;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={() => {
        if (haptic) void feedback('selection');
        onPress();
      }}
      className={cn('items-center justify-center rounded-full active:opacity-70', TONE_CLASS[tone], disabled ? 'opacity-60' : '', className)}
      style={[{ width: size, height: size }, style]}>
      <HugeiconsIcon icon={Icon} size={iconSize} color={color} fill={iconFill ?? "none"} strokeWidth={1.8} />
    </Pressable>
  );
}
