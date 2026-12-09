import { LinearGradient } from 'expo-linear-gradient';
import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { cancelAnimation, Easing, useAnimatedStyle, useSharedValue, withRepeat, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { useTheme } from '@/theme';
import { ORB_MAX, ORB_MIN, phaseStartingScale, phaseTargetScale } from '@/utils/breathing';
import type { BreathPhase } from '@/types';

type BreathingOrbProps = {
  phase: BreathPhase;
  /** Changes only when the breathing step changes, so the UI-thread animation is not restarted every tick. */
  stepKey: string;
  remainingMs: number;
  progress: number;
  size: number;
  reducedMotion?: boolean;
  paused?: boolean;
};

/** Immersive orb: UI-thread timing transitions driven by timestamp-derived phase state. */
export function BreathingOrb({ phase, stepKey, remainingMs, progress, size, reducedMotion, paused }: BreathingOrbProps) {
  const { colors } = useTheme();
  const scale = useSharedValue(ORB_MIN);
  const halo = useSharedValue(0.2);
  const drift = useSharedValue(0);
  const lastStep = useRef<string | null>(null);

  useEffect(() => {
    if (reducedMotion) {
      drift.value = 0;
    } else {
      drift.value = withRepeat(withTiming(1, { duration: 7000, easing: Easing.inOut(Easing.sin) }), -1, true);
    }
  }, [reducedMotion, drift]);

  useEffect(() => {
    if (paused) {
      cancelAnimation(scale);
      cancelAnimation(halo);
      lastStep.current = null;
      return;
    }
    // Only restart the UI-thread timing when the breathing step actually changes.
    if (lastStep.current === stepKey) return;
    lastStep.current = stepKey;
    const target = phaseTargetScale(phase);
    const start = phaseStartingScale(phase);
    const from = start + (target - start) * Math.min(1, Math.max(0, progress));
    const duration = Math.max(0, remainingMs);
    const haloTarget = target === ORB_MAX ? 0.4 : 0.18;
    if (reducedMotion || duration < 80) {
      scale.value = target;
      halo.value = haloTarget;
    } else {
      scale.value = from;
      scale.value = withTiming(target, { duration, easing: Easing.inOut(Easing.sin) });
      halo.value = withTiming(haloTarget, { duration, easing: Easing.inOut(Easing.sin) });
    }
  }, [stepKey, phase, progress, remainingMs, reducedMotion, paused, scale, halo]);

  const orbStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const haloStyle = useAnimatedStyle(() => ({ opacity: halo.value, transform: [{ scale: 1 + drift.value * 0.02 }] }));

  return (
    <View style={[styles.container, { width: size * 1.5, height: size * 1.5 }]}>
      <Animated.View style={[styles.halo, { width: size * 1.45, height: size * 1.45, borderRadius: (size * 1.45) / 2, backgroundColor: colors.primary }, haloStyle]} />
      <Animated.View style={[styles.orb, { width: size, height: size, borderRadius: size / 2 }, orbStyle]}>
        <LinearGradient
          colors={[colors.primarySoft, colors.primary]}
          start={{ x: 0.2, y: 0 }}
          end={{ x: 0.8, y: 1 }}
          style={[styles.gradient, { borderRadius: size / 2 }]}>
          <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} style={StyleSheet.absoluteFill}>
            <Circle cx={size / 2} cy={size / 2} r={size * 0.38} stroke={colors.onPrimary} strokeOpacity={0.18} strokeWidth={1} fill="none" />
            <Circle cx={size / 2} cy={size / 2} r={size * 0.27} stroke={colors.onPrimary} strokeOpacity={0.14} strokeWidth={1} fill="none" />
            <Circle cx={size / 2} cy={size / 2} r={size * 0.15} fill={colors.onPrimary} fillOpacity={0.09} />
          </Svg>
        </LinearGradient>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  halo: { position: 'absolute', opacity: 0.2 },
  orb: { overflow: 'hidden' },
  gradient: { flex: 1 },
});
