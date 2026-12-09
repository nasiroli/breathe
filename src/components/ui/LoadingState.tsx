import { ActivityIndicator, View } from 'react-native';

import { useColors } from '@/theme';

import { AppText } from './AppText';

export function LoadingState({ message = 'Loading…' }: { message?: string }) {
  const colors = useColors();
  return (
    <View className="items-center justify-center gap-3 py-20">
      <ActivityIndicator color={colors.primary} />
      <AppText variant="small" tone="secondary">
        {message}
      </AppText>
    </View>
  );
}
