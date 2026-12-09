import { largeTitleOptions, nativeHeaderOptions } from '@/theme/nativeHeader';

import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

export default function MeditateStackLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ ...nativeHeaderOptions(colors), animation: 'slide_from_right' }}>
      <Stack.Screen name="index" options={largeTitleOptions('Sit for a while')} />
      <Stack.Screen name="[meditationId]" />
    </Stack>
  );
}
