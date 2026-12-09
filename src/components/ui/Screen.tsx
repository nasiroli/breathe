import { ScrollView, View, type ScrollViewProps, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { cn } from '@/utils/cn';

type ScreenProps = {
  children: React.ReactNode;
  /** Set false for immersive / custom-scroll screens. */
  scroll?: boolean;
  /** Extra bottom padding (e.g. under a floating tab bar). */
  bottomInset?: number;
  padded?: boolean;
  /** Set false when the screen renders its own safe-area-aware header. */
  safeTop?: boolean;
  style?: StyleProp<ViewStyle>;
  className?: string;
  contentContainerStyle?: StyleProp<ViewStyle>;
  contentContainerClassName?: string;
  scrollProps?: Omit<ScrollViewProps, 'children' | 'style' | 'contentContainerStyle'>;
};

export function Screen({
  children,
  scroll = true,
  bottomInset = 0,
  padded = true,
  safeTop = true,
  style,
  className,
  contentContainerStyle,
  contentContainerClassName,
  scrollProps,
}: ScreenProps) {
  const insets = useSafeAreaInsets();
  const containerStyle: StyleProp<ViewStyle> = [
    {
      paddingTop: (safeTop ? insets.top : 0) + 8,
      paddingLeft: Math.max(insets.left, padded ? 24 : 0),
      paddingRight: Math.max(insets.right, padded ? 24 : 0),
      paddingBottom: insets.bottom + bottomInset + 32,
    },
    contentContainerStyle,
  ];

  const classes = cn('flex-1 bg-background', className);

  if (!scroll) {
    return (
      <View className={classes} style={[{ paddingTop: safeTop ? insets.top : 0 }, style]}>
        {children}
      </View>
    );
  }
  return (
    <ScrollView
      className={classes}
      contentContainerClassName={cn(padded ? '' : 'px-0', contentContainerClassName)}
      contentContainerStyle={containerStyle}
      showsVerticalScrollIndicator={false}
      contentInsetAdjustmentBehavior="automatic"
      keyboardShouldPersistTaps="handled"
      style={style}
      {...scrollProps}>
      {children}
    </ScrollView>
  );
}
