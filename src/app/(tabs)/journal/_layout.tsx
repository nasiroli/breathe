import { largeTitleOptions, nativeHeaderOptions } from '@/theme/nativeHeader';

import { Stack } from 'expo-router';
import { useTheme } from '@/theme';

export default function JournalStackLayout() {
  const { colors } = useTheme();
  return (
    <Stack screenOptions={{ ...nativeHeaderOptions(colors), animation: 'slide_from_right' }}>
      <Stack.Screen name="index" options={largeTitleOptions('Your journal')} />
      <Stack.Screen name="mood" options={largeTitleOptions('Mood check-in')} />
      <Stack.Screen name="history" options={largeTitleOptions('History')} />
    </Stack>
  );
}
