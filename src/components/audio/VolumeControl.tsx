import { HugeiconsIcon } from "@hugeicons/react-native";
import { View } from 'react-native';
import { VolumeHighIcon as Volume2, VolumeOffIcon as VolumeX, MinusIcon as Minus, PlusIcon as Plus } from "@hugeicons/core-free-icons";

import { AppText } from '@/components/ui/AppText';
import { IconButton } from '@/components/ui/IconButton';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { setVolume } from '@/services/audio/audioService';
import { useAudioStore } from '@/stores/audioStore';
import { useColors } from '@/theme';

export function VolumeControl() {
  const colors = useColors();
  const volume = useAudioStore((s) => s.volume);
  return (
    <View className="self-stretch gap-4">
      <View className="flex-row items-center gap-2">
        {volume === 0 ? <HugeiconsIcon icon={VolumeX} size={18} color={colors.primary} strokeWidth={1.7} /> : <HugeiconsIcon icon={Volume2} size={18} color={colors.primary} strokeWidth={1.7} />}
        <AppText variant="bodyStrong">Volume</AppText>
        <AppText variant="small" tone="secondary" className="ml-auto">{`${Math.round(volume * 100)}%`}</AppText>
      </View>
      <View className="flex-row items-center gap-2">
        <IconButton icon={Minus} label="Lower volume" size={36} iconSize={16} onPress={() => setVolume(volume - 0.1)} disabled={volume <= 0} />
        <ProgressBar progress={volume} className="flex-1 h-2" />
        <IconButton icon={Plus} label="Raise volume" size={36} iconSize={16} onPress={() => setVolume(volume + 0.1)} disabled={volume >= 1} />
      </View>
    </View>
  );
}
