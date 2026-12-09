import { View } from 'react-native';
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";

import { AppText } from '@/components/ui/AppText';
import { Button } from '@/components/ui/Button';
import { useColors } from '@/theme';

type EmptyStateProps = {
  icon: IconSvgElement;
  title: string;
  message: string;
  actionLabel?: string;
  onAction?: () => void;
};

export function EmptyState({ icon: Icon, title, message, actionLabel, onAction }: EmptyStateProps) {
  const colors = useColors();
  return (
    <View className="items-center py-10 gap-2">
      <View className="w-16 h-16 rounded-full bg-primary-soft items-center justify-center mb-2">
        <HugeiconsIcon icon={Icon} size={26} color={colors.primary} strokeWidth={1.5} />
      </View>
      <AppText variant="subtitle" align="center">{title}</AppText>
      <AppText variant="small" tone="secondary" align="center" className="max-w-70">{message}</AppText>
      {actionLabel && onAction ? (
        <Button label={actionLabel} onPress={onAction} size="md" fullWidth={false} className="mt-3 px-7" />
      ) : null}
    </View>
  );
}
