import { View } from 'react-native';
import { Heart, Pause, Play } from 'lucide-react-native';

import { AppText } from '@/components/ui/AppText';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { NatureArt, artVariant } from '@/components/illustrations/NatureArt';
import { useColors } from '@/theme';
import type { AudioTrack } from '@/types';

type SoundCardProps = {
  track: AudioTrack;
  playing?: boolean;
  onPress: () => void;
  onToggleFavorite: () => void;
};

export function SoundCard({ track, playing, onPress, onToggleFavorite }: SoundCardProps) {
  const colors = useColors();
  return (
    <Card
      onPress={onPress}
      padded={false}
      radius="lg"
      accessibilityLabel={`${track.title} sound. ${playing ? 'Playing' : 'Play'}`}
      className="w-[48%] mb-3.5">
      <View className="w-full h-[120px] overflow-hidden rounded-[18px] bg-primary-soft">
        <NatureArt variant={artVariant(track.artwork)} idSuffix={`track-${track.id}`} />
        <View className="absolute left-2.5 bottom-2.5 w-[30px] h-[30px] rounded-full bg-surface items-center justify-center">
          {playing ? <Pause size={16} color={colors.primary} fill={colors.primary} /> : <Play size={16} color={colors.primary} fill={colors.primary} />}
        </View>
      </View>
      <View className="gap-0.5 pt-2 px-1 pb-2">
        <AppText variant="bodyStrong" numberOfLines={1}>{track.title}</AppText>
        <AppText variant="small" tone="secondary" numberOfLines={1}>{track.category}</AppText>
      </View>
      <IconButton
        icon={Heart}
        label={track.is_favorite ? `Remove ${track.title} from favorites` : `Add ${track.title} to favorites`}
        size={30}
        iconSize={15}
        tone="default"
        iconFill={track.is_favorite ? colors.primary : undefined}
        onPress={onToggleFavorite}
        className="absolute top-2 right-2"
      />
    </Card>
  );
}
