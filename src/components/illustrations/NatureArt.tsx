import { Circle, Defs, Ellipse, G, Line, LinearGradient, Path, Svg, Stop } from 'react-native-svg';

import { useTheme } from '@/theme';

export type ArtVariant = 'rings' | 'hills' | 'waves' | 'leaves' | 'moon' | 'sun';

const VARIANTS: ArtVariant[] = ['rings', 'hills', 'waves', 'leaves', 'moon', 'sun'];

/** Deterministic artwork choice for seeded content. */
export function artVariant(key: string | null | undefined): ArtVariant {
  if (!key) return 'rings';
  if (VARIANTS.includes(key as ArtVariant)) return key as ArtVariant;
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) hash = (hash * 31 + key.charCodeAt(i)) % 997;
  return VARIANTS[hash % VARIANTS.length];
}

type NatureArtProps = {
  variant?: ArtVariant;
  /** Softness of the artwork, 0..1. */
  opacity?: number;
  idSuffix?: string;
};

/** Fills its parent: put it inside a View with an explicit size and overflow hidden. */
export function NatureArt({ variant = 'rings', opacity = 1, idSuffix = '' }: NatureArtProps) {
  const { colors } = useTheme();
  const primary = colors.primary;
  const sage = colors.sage;
  const sand = colors.accent;
  const cream = colors.background;
  const gradientId = `nature-gradient-${variant}-${idSuffix}`;

  return (
    <Svg viewBox="0 0 200 200" width="100%" height="100%" preserveAspectRatio="xMidYMid slice" opacity={opacity}>
      <Defs>
        <LinearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
          <Stop offset="0" stopColor={sage} stopOpacity="0.85" />
          <Stop offset="1" stopColor={sand} stopOpacity="0.55" />
        </LinearGradient>
      </Defs>

      {variant === 'rings' && (
        <G>
          <Circle cx="100" cy="100" r="82" fill={`url(#${gradientId})`} />
          <Circle cx="100" cy="100" r="62" fill="none" stroke={cream} strokeOpacity="0.55" strokeWidth="1.5" />
          <Circle cx="100" cy="100" r="44" fill="none" stroke={cream} strokeOpacity="0.55" strokeWidth="1.5" />
          <Circle cx="100" cy="100" r="26" fill={primary} fillOpacity="0.32" />
          <Circle cx="100" cy="100" r="10" fill={cream} fillOpacity="0.8" />
        </G>
      )}

      {variant === 'hills' && (
        <G>
          <Circle cx="146" cy="52" r="24" fill={sand} fillOpacity="0.85" />
          <Path d="M-10 140 C 35 96, 78 104, 120 142 C 155 172, 190 160, 215 130 L 215 210 L -10 210 Z" fill={primary} fillOpacity="0.22" />
          <Path d="M-10 166 C 45 130, 88 142, 130 166 C 165 186, 195 180, 215 164 L 215 210 L -10 210 Z" fill={primary} fillOpacity="0.42" />
          <Path d="M-10 190 C 40 172, 92 176, 140 192 L 215 210 L -10 210 Z" fill={primary} fillOpacity="0.7" />
        </G>
      )}

      {variant === 'waves' && (
        <G>
          <Circle cx="100" cy="100" r="90" fill={`url(#${gradientId})`} />
          <Path d="M-10 72 C 30 52, 60 92, 100 72 C 140 52, 170 92, 215 72" fill="none" stroke={cream} strokeOpacity="0.7" strokeWidth="3" />
          <Path d="M-10 104 C 30 84, 60 124, 100 104 C 140 84, 170 124, 215 104" fill="none" stroke={cream} strokeOpacity="0.75" strokeWidth="3" />
          <Path d="M-10 136 C 30 116, 60 156, 100 136 C 140 116, 170 156, 215 136" fill="none" stroke={cream} strokeOpacity="0.8" strokeWidth="3" />
          <Path d="M-10 168 C 30 148, 60 188, 100 168 C 140 148, 170 188, 215 168" fill="none" stroke={cream} strokeOpacity="0.6" strokeWidth="3" />
        </G>
      )}

      {variant === 'leaves' && (
        <G>
          <Circle cx="100" cy="100" r="90" fill={`url(#${gradientId})`} />
          <Path d="M100 186 C 96 138, 98 92, 108 44" fill="none" stroke={primary} strokeOpacity="0.55" strokeWidth="3" />
          <Ellipse cx="72" cy="86" rx="28" ry="14" transform="rotate(-32 72 86)" fill={primary} fillOpacity="0.42" />
          <Ellipse cx="132" cy="68" rx="28" ry="14" transform="rotate(30 132 68)" fill={primary} fillOpacity="0.32" />
          <Ellipse cx="74" cy="132" rx="26" ry="13" transform="rotate(-24 74 132)" fill={primary} fillOpacity="0.28" />
          <Ellipse cx="136" cy="124" rx="26" ry="13" transform="rotate(26 136 124)" fill={primary} fillOpacity="0.5" />
        </G>
      )}

      {variant === 'moon' && (
        <G>
          <Circle cx="100" cy="100" r="90" fill={primary} fillOpacity="0.18" />
          <Path d="M118 34 A 62 62 0 1 0 118 166 A 48 48 0 1 1 118 34 Z" fill={sand} fillOpacity="0.95" />
          <Circle cx="42" cy="48" r="3" fill={cream} />
          <Circle cx="62" cy="30" r="2" fill={cream} />
          <Circle cx="156" cy="56" r="2.5" fill={cream} />
          <Circle cx="46" cy="150" r="2.5" fill={cream} />
          <Circle cx="160" cy="146" r="3" fill={cream} />
          <Line x1="30" y1="176" x2="170" y2="176" stroke={cream} strokeOpacity="0.4" strokeWidth="2" />
        </G>
      )}

      {variant === 'sun' && (
        <G>
          <Circle cx="100" cy="86" r="40" fill={sand} fillOpacity="0.9" />
          {Array.from({ length: 12 }, (_, i) => {
            const angle = (i * Math.PI) / 6;
            return (
              <Line
                key={i}
                x1={100 + Math.cos(angle) * 52}
                y1={86 + Math.sin(angle) * 52}
                x2={100 + Math.cos(angle) * 68}
                y2={86 + Math.sin(angle) * 68}
                stroke={sand}
                strokeOpacity="0.55"
                strokeWidth="3"
                strokeLinecap="round"
              />
            );
          })}
          <Path d="M-10 164 C 40 138, 86 152, 128 170 C 165 186, 195 176, 215 158 L 215 210 L -10 210 Z" fill={primary} fillOpacity="0.5" />
        </G>
      )}
    </Svg>
  );
}
