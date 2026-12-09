import { Stack } from 'expo-router';

import { useTheme } from '@/theme';
import { largeTitleOptions, nativeHeaderOptions } from '@/theme/nativeHeader';

export default function ProgressStackLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ ...nativeHeaderOptions(colors), animation: 'fade' }}>
      <Stack.Screen name="index" options={largeTitleOptions('Progress')} />
    </Stack>
  );
}
