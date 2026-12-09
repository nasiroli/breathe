import { StatusBar } from 'expo-status-bar';
import * as SystemUI from 'expo-system-ui';
import { createContext, useContext, useEffect, useMemo, type PropsWithChildren } from 'react';
import { Uniwind, useCSSVariable, useUniwind } from 'uniwind';

import { useAppStore } from '@/stores/appStore';
import {
  CSS_COLOR_VARS,
  DARK_THEMES,
  motion,
  radius,
  spacing,
  typography,
  type SemanticColors,
  type ThemeMode,
} from '@/theme/tokens';

const COLOR_VARS: string[] = [...CSS_COLOR_VARS];

type AppTheme = {
  /** JS color values resolved from the active Uniwind theme (for SVG, icons, native props). */
  colors: SemanticColors;
  scheme: string;
  mode: ThemeMode;
  isDark: boolean;
  spacing: typeof spacing;
  radius: typeof radius;
  typography: typeof typography;
  motion: typeof motion;
};

const ThemeContext = createContext<AppTheme | null>(null);

export function ThemeProvider({ children }: PropsWithChildren) {
  const mode = useAppStore((state) => state.settings.theme);
  const { theme } = useUniwind();
  const variables = useCSSVariable(COLOR_VARS) as (string | number | undefined)[];

  useEffect(() => {
    Uniwind.setTheme(mode === 'system' ? 'system' : mode);
  }, [mode]);

  const colors = useMemo<SemanticColors>(() => {
    const v = (index: number, fallback: string) => (variables[index] === undefined ? fallback : String(variables[index]));
    return {
      background: v(0, '#F4F0E8'),
      surface: v(1, '#FFFFFF'),
      surfaceSoft: v(2, '#FAF8F3'),
      surfaceMuted: v(3, '#E9F1EC'),
      primary: v(4, '#315F52'),
      primaryStrong: v(5, '#264B41'),
      onPrimary: v(6, '#FFFFFF'),
      primarySoft: v(7, '#E6F0EB'),
      text: v(8, '#263B38'),
      textSecondary: v(9, '#7C8981'),
      textMuted: v(10, '#9AA79F'),
      border: v(11, '#E8E4DA'),
      accent: v(12, '#D9BCA7'),
      accentSoft: v(13, '#F3E8DD'),
      sage: v(14, '#DCEBE5'),
      overlay: v(15, 'rgba(38, 59, 56, 0.42)'),
      success: v(16, '#4E8A6B'),
      warning: v(17, '#C79055'),
      danger: v(18, '#B85C50'),
      tabBar: v(19, 'rgba(255, 255, 255, 0.96)'),
    };
  }, [variables]);

  const isDark = DARK_THEMES.has(theme);

  useEffect(() => {
    SystemUI.setBackgroundColorAsync(colors.background).catch(() => {});
  }, [colors.background]);

  const value = useMemo<AppTheme>(
    () => ({ colors, scheme: theme, mode, isDark, spacing, radius, typography, motion }),
    [colors, theme, mode, isDark],
  );

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme(): AppTheme {
  const theme = useContext(ThemeContext);
  if (!theme) throw new Error('useTheme must be used inside ThemeProvider');
  return theme;
}

/** Convenience for components that only need JS color values. */
export function useColors(): SemanticColors {
  return useTheme().colors;
}
