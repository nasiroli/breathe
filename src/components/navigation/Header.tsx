import { View } from 'react-native';
import { ArrowLeft01Icon as ArrowLeft } from "@hugeicons/core-free-icons";
import { router } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { cn } from '@/utils/cn';

type HeaderProps = {
  title?: string;
  onBack?: () => void;
  right?: React.ReactNode;
  transparent?: boolean;
};

export function Header({ title, onBack, right, transparent }: HeaderProps) {
  const insets = useSafeAreaInsets();
  return (
    <View className={cn('flex-row items-center gap-3 px-6 pb-3', transparent ? 'bg-transparent' : 'bg-background')} style={{ paddingTop: insets.top + 8 }}>
      <IconButton icon={ArrowLeft} label="Go back" onPress={onBack ?? (() => router.back())} className="bg-surface-soft" />
      {title ? <AppText variant="bodyStrong" numberOfLines={1} className="flex-1 text-center">{title}</AppText> : <View className="flex-1" />}
      <View className="w-11 items-end">{right}</View>
    </View>
  );
}
