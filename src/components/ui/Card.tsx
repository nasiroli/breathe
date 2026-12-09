import { Pressable, View, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';

import { radiusClass, toneClass } from '@/theme/classes';
import { cn } from '@/utils/cn';

export type CardTone = keyof typeof toneClass;

type CardProps = {
  children: React.ReactNode;
  tone?: CardTone;
  radius?: keyof typeof radiusClass;
  padded?: boolean | number;
  style?: StyleProp<ViewStyle>;
  className?: string;
  onPress?: PressableProps['onPress'];
  accessibilityLabel?: string;
  accessibilityRole?: PressableProps['accessibilityRole'];
  testID?: string;
};

export function Card({
  children,
  tone = 'surface',
  radius = 'lg',
  padded = true,
  style,
  className,
  onPress,
  accessibilityLabel,
  accessibilityRole,
  testID,
}: CardProps) {
  const classes = cn(toneClass[tone], radiusClass[radius], typeof padded === 'number' ? '' : padded ? 'p-6' : '', className);
  const dynamicStyle: StyleProp<ViewStyle> = typeof padded === 'number' ? [{ padding: padded }, style] : style;

  if (onPress) {
    return (
      <Pressable
        onPress={onPress}
        accessibilityLabel={accessibilityLabel}
        accessibilityRole={accessibilityRole ?? 'button'}
        testID={testID}
        className={cn(classes, 'active:opacity-90')}
        style={dynamicStyle}>
        {children}
      </Pressable>
    );
  }
  return (
    <View accessibilityLabel={accessibilityLabel} testID={testID} className={classes} style={dynamicStyle}>
      {children}
    </View>
  );
}
