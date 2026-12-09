import { Text, type StyleProp, type TextStyle } from 'react-native';

import { alignClass, textToneClass, typeClass } from '@/theme/classes';
import { cn } from '@/utils/cn';

export type TextVariant = keyof typeof typeClass;
export type TextTone = keyof typeof textToneClass;

export type AppTextProps = {
  variant?: TextVariant;
  tone?: TextTone;
  children?: React.ReactNode;
  style?: StyleProp<TextStyle>;
  className?: string;
  align?: keyof typeof alignClass;
  numberOfLines?: number;
  uppercase?: boolean;
  accessibilityRole?: 'header' | 'text' | 'link';
  testID?: string;
  onPress?: () => void;
};

export function AppText({
  variant = 'body',
  tone = 'default',
  style,
  className,
  align,
  uppercase,
  accessibilityRole,
  ...rest
}: AppTextProps) {
  return (
    <Text
      allowFontScaling
      maxFontSizeMultiplier={1.4}
      accessibilityRole={accessibilityRole}
      className={cn(
        typeClass[variant],
        textToneClass[tone],
        align ? alignClass[align] : '',
        uppercase ? 'uppercase tracking-[1.1px]' : '',
        className,
      )}
      style={style}
      {...rest}
    />
  );
}
