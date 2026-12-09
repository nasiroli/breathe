import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Image, Pressable, View, type ImageSourcePropType } from 'react-native';

import { AppText } from '@/components/ui/AppText';
import { useColors } from '@/theme';
import { cn } from '@/utils/cn';
import { feedback } from '@/utils/haptics';
import { useAppStore } from '@/stores/appStore';

// Hugeicons artwork rendered to template PNGs by `bun run tabs:icons`.
const TAB_ICONS: Record<string, ImageSourcePropType> = {
  '(home)': require('@/assets/images/tabIcons/home.png'),
  breathe: require('@/assets/images/tabIcons/breathe.png'),
  meditate: require('@/assets/images/tabIcons/meditate.png'),
  journal: require('@/assets/images/tabIcons/journal.png'),
  progress: require('@/assets/images/tabIcons/progress.png'),
};

const TAB_LABELS: Record<string, string> = {
  '(home)': 'Home',
  breathe: 'Breathe',
  meditate: 'Meditate',
  journal: 'Journal',
  progress: 'Progress',
};

export function CustomTabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const colors = useColors();
  const haptics = useAppStore((s) => s.settings.haptics);

  return (
    <View
      accessibilityRole="tablist"
      className="flex-row items-center justify-between rounded-t-3xl border-t border-border bg-tab-bar px-4 pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 8) + 6 }}>
      {state.routes.map((route, index) => {
        const baseName = route.name.split('/')[0];
        const label = TAB_LABELS[baseName] ?? route.name;
        const source = TAB_ICONS[baseName] ?? TAB_ICONS['(home)'];
        const focused = state.index === index;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={label}
            accessibilityState={{ selected: focused }}
            onPress={() => {
              void feedback('selection', haptics);
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            className={cn('flex-1 items-center justify-center gap-1 rounded-full py-2 min-h-13 active:opacity-75', focused ? 'bg-primary-soft' : '')}>
            <Image
              source={source}
              resizeMode="contain"
              style={[{ width: 22, height: 22, tintColor: focused ? colors.primary : colors.textMuted }]}
            />
            <AppText variant="caption" className={cn('text-xs tracking-normal', focused ? 'text-primary' : 'text-foreground-muted')}>
              {label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
