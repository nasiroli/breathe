/**
 * Static JS-side design constants for Breathe.
 * Theme colors live in `global.css` as Uniwind CSS variables — never hard-code colors here.
 * Use `useCSSVariable()` (or the `useTheme().colors` compatibility shim) when a JS value is
 * needed for SVG artwork, icon props, gradients or native color props.
 */

export const palette = {
  forest: '#315F52',
  forestDeep: '#264B41',
  sage: '#DCEBE5',
  cream: '#F4F0E8',
  sand: '#D9BCA7',
  ink: '#263B38',
  secondary: '#7C8981',
  white: '#FFFFFF',
  darkBg: '#172522',
  darkSurface: '#22332F',
  darkPrimary: '#A5C8B7',
  darkText: '#F0F3EF',
  darkSecondary: '#A0ADA5',
} as const;

export type ThemeMode = 'system' | 'forest' | 'night' | 'sand' | 'ocean';

export const THEME_NAMES = ['forest', 'night', 'sand', 'ocean'] as const;
export type ThemeName = (typeof THEME_NAMES)[number];

export const THEME_LABELS: Record<ThemeMode, string> = {
  system: 'System',
  forest: 'Forest',
  night: 'Night',
  sand: 'Sand',
  ocean: 'Ocean',
};

export const THEME_DESCRIPTIONS: Record<ThemeMode, string> = {
  system: 'Follow your device',
  forest: 'Warm cream and sage',
  night: 'Deep, restful green',
  sand: 'Soft linen and terracotta',
  ocean: 'Cool mist and teal',
};

export const DARK_THEMES = new Set(['night', 'dark']);

/** Shape of the JS color object returned by the compatibility hook. */
export type SemanticColors = {
  background: string;
  surface: string;
  surfaceSoft: string;
  surfaceMuted: string;
  primary: string;
  primaryStrong: string;
  onPrimary: string;
  primarySoft: string;
  text: string;
  textSecondary: string;
  textMuted: string;
  border: string;
  accent: string;
  accentSoft: string;
  sage: string;
  overlay: string;
  success: string;
  warning: string;
  danger: string;
  tabBar: string;
};

export const CSS_COLOR_VARS = [
  '--color-background',
  '--color-surface',
  '--color-surface-soft',
  '--color-surface-muted',
  '--color-primary',
  '--color-primary-strong',
  '--color-on-primary',
  '--color-primary-soft',
  '--color-foreground',
  '--color-foreground-secondary',
  '--color-foreground-muted',
  '--color-border',
  '--color-accent',
  '--color-accent-soft',
  '--color-sage',
  '--color-overlay',
  '--color-success',
  '--color-warning',
  '--color-danger',
  '--color-tab-bar',
] as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const radius = {
  sm: 12,
  md: 18,
  lg: 24,
  xl: 32,
  pill: 999,
} as const;

/** Platform-native typefaces: friendly sans + native serif for selected headings. */
export const fontFamilies = {
  sans: 'system-ui',
  serif: 'ui-serif',
  rounded: 'ui-rounded',
  mono: 'ui-monospace',
};

export const typography = {
  display: { fontFamily: fontFamilies.serif, fontSize: 38, lineHeight: 46, fontWeight: '400' as const, letterSpacing: -0.4 },
  heading: { fontFamily: fontFamilies.serif, fontSize: 28, lineHeight: 36, fontWeight: '400' as const, letterSpacing: -0.2 },
  title: { fontFamily: fontFamilies.sans, fontSize: 22, lineHeight: 30, fontWeight: '600' as const },
  subtitle: { fontFamily: fontFamilies.sans, fontSize: 18, lineHeight: 26, fontWeight: '600' as const },
  body: { fontFamily: fontFamilies.sans, fontSize: 15, lineHeight: 23, fontWeight: '400' as const },
  bodyStrong: { fontFamily: fontFamilies.sans, fontSize: 15, lineHeight: 23, fontWeight: '600' as const },
  small: { fontFamily: fontFamilies.sans, fontSize: 13, lineHeight: 19, fontWeight: '400' as const },
  smallStrong: { fontFamily: fontFamilies.sans, fontSize: 13, lineHeight: 19, fontWeight: '600' as const },
  caption: { fontFamily: fontFamilies.sans, fontSize: 11, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.8 },
  number: { fontFamily: fontFamilies.serif, fontSize: 34, lineHeight: 40, fontWeight: '400' as const },
};

export const motion = {
  fast: 180,
  normal: 320,
  slow: 600,
};
