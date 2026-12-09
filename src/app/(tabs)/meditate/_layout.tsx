import { Stack } from 'expo-router';

export default function MeditateStackLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="[meditationId]" />
    </Stack>
  );
}
