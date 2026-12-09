import { Pressable, View } from 'react-native';
import type { BottomTabBarProps } from 'expo-router/js-tabs';
import { Activity, Flower2, House, NotebookPen, Wind } from 'lucide-react-native';
import type { LucideIcon } from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { useColors } from '@/theme';
import { cn } from '@/utils/cn';
import { feedback } from '@/utils/haptics';
import { useAppStore } from '@/stores/appStore';

const TAB_META: Record<string, { label: string; icon: LucideIcon }> = {
  index: { label: 'Home', icon: House },
  breathe: { label: 'Breathe', icon: Wind },
  meditate: { label: 'Meditate', icon: Flower2 },
  journal: { label: 'Journal', icon: NotebookPen },
  progress: { label: 'Progress', icon: Activity },
};

export function CustomTabBar({ state, emitter, navigateToTab, insets }: BottomTabBarProps) {
  const colors = useColors();
  const haptics = useAppStore((s) => s.settings.haptics);

  return (
    <View
      accessibilityRole="tablist"
      className="flex-row items-center justify-between rounded-t-[24px] border-t border-border bg-tab-bar px-4 pt-2"
      style={{ paddingBottom: Math.max(insets.bottom, 8) + 6 }}>
      {state.routes.map((route, index) => {
        const meta = TAB_META[route.name] ?? { label: route.name, icon: House };
        const focused = state.index === index;
        const Icon = meta.icon;
        return (
          <Pressable
            key={route.key}
            accessibilityRole="tab"
            accessibilityLabel={meta.label}
            accessibilityState={{ selected: focused }}
            onPress={() => {
              void feedback('selection', haptics);
              const event = emitter.emit({ type: 'tabPress', target: route.key, canPreventDefault: true });
              if (!focused && !event.defaultPrevented) navigateToTab(route.key);
            }}
            className={cn('flex-1 items-center justify-center gap-1 rounded-full py-2 min-h-13 active:opacity-75', focused ? 'bg-primary-soft' : '')}>
            <Icon size={21} color={focused ? colors.primary : colors.textMuted} strokeWidth={focused ? 2 : 1.7} />
            <AppText variant="caption" className={cn('text-[10.5px] tracking-normal', focused ? 'text-primary' : 'text-foreground-muted')}>
              {meta.label}
            </AppText>
          </Pressable>
        );
      })}
    </View>
  );
}
