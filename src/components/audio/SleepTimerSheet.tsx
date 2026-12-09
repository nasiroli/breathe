import { HugeiconsIcon } from "@hugeicons/react-native";
import { useEffect, useState } from "react";

import { AppText } from "@/components/ui/AppText";
import { Chip } from "@/components/ui/Chip";
import { Sheet } from "@/components/ui/Sheet";
import { setSleepTimer } from "@/services/audio/audioService";
import { useAudioStore } from "@/stores/audioStore";
import { useColors } from "@/theme";
import { formatClock } from "@/utils/format";
import { Timer01Icon as Timer } from "@hugeicons/core-free-icons";
import { View } from "react-native";

const PRESETS = [5, 10, 15, 30, 45, 60];

type SleepTimerSheetProps = {
	visible: boolean;
	onClose: () => void;
};

export function SleepTimerSheet({ visible, onClose }: SleepTimerSheetProps) {
	const colors = useColors();
	const endsAt = useAudioStore(s => s.sleepTimerEndsAt);
	const [tick, setTick] = useState(() => Date.now());
	useEffect(() => {
		if (!visible) return;
		const timer = setInterval(() => setTick(Date.now()), 1000);
		return () => clearInterval(timer);
	}, [visible]);
	const remaining = endsAt
		? Math.max(0, Math.ceil((endsAt - tick) / 1000))
		: 0;

	return (
		<Sheet
			visible={visible}
			title="Sleep timer"
			subtitle="Audio fades out when the timer ends"
			onClose={onClose}
		>
			{endsAt ? (
				<View className="flex-row items-center gap-3 rounded-2xl bg-primary-soft p-6 mb-6">
					<HugeiconsIcon icon={Timer} size={20} color={colors.primary} strokeWidth={1.7} />
					<View className="flex-1 shrink">
						<AppText variant="bodyStrong">
							{formatClock(remaining)} remaining
						</AppText>
						<AppText variant="small" tone="secondary">
							Playback will stop gently.
						</AppText>
					</View>
				</View>
			) : null}
			<View className="flex-row flex-wrap gap-2 mb-3">
				{PRESETS.map(minutes => (
					<Chip
						key={minutes}
						label={`${minutes} min`}
						onPress={() => {
							setSleepTimer(minutes);
							onClose();
						}}
					/>
				))}
			</View>
			<Chip
				label="Turn off timer"
				onPress={() => {
					setSleepTimer(null);
					onClose();
				}}
			/>
		</Sheet>
	);
}
