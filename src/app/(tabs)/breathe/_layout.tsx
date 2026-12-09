import { largeTitleOptions, nativeHeaderOptions } from '@/theme/nativeHeader';

import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

export default function BreatheStackLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ ...nativeHeaderOptions(colors), animation: 'slide_from_right' }}>
      <Stack.Screen name="index" options={largeTitleOptions('Find your rhythm')} />
      <Stack.Screen name="[exerciseId]" />
    </Stack>
  );
}
