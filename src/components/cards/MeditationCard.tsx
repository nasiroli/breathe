import { HugeiconsIcon } from "@hugeicons/react-native";
import { HeartIcon as Heart, PlayIcon as Play } from "@hugeicons/core-free-icons";
import { NatureArt, artVariant } from "@/components/illustrations/NatureArt";

import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import type { Meditation } from "@/types";
import { View } from "react-native";
import { cn } from "@/utils/cn";
import { useColors } from "@/theme";

type MeditationCardProps = {
	meditation: Meditation;
	onPress: () => void;
	onToggleFavorite: () => void;
	variant?: "list" | "wide";
};

export function MeditationCard({
	meditation,
	onPress,
	onToggleFavorite,
	variant = "list",
}: MeditationCardProps) {
	const colors = useColors();
	const wide = variant === "wide";
	return (
		<Card
			onPress={onPress}
			padded={false}
			radius="lg"
			accessibilityLabel={`${meditation.title}. ${meditation.duration} minutes. ${meditation.category}`}
			className={cn(
				"flex-row items-center overflow-hidden mb-3 min-h-24",
				wide && "flex-col items-stretch w-42 mr-3 p-2.5",
			)}
		>
			<View
				className={cn(
					"bg-primary-soft overflow-hidden rounded-2xl justify-end",
					wide ? "w-full h-33" : "w-20 h-20",
				)}
			>
				<NatureArt
					variant={artVariant(meditation.artwork)}
					idSuffix={`med-${meditation.id}`}
				/>
				{wide ? (
					<View className="absolute right-2.5 bottom-2.5 w-8 h-8 rounded-full bg-surface items-center justify-center">
						<HugeiconsIcon icon={Play}
							size={18}
							color={colors.primary}
							fill={colors.primary}
							strokeWidth={1.5}
						/>
					</View>
				) : null}
			</View>
			<View
				className={cn(
					"gap-1 py-2",
					wide ? "pl-0" : "pl-4 flex-1 shrink",
				)}
			>
				<AppText variant="bodyStrong" numberOfLines={2}>
					{meditation.title}
				</AppText>
				<AppText variant="small" tone="secondary" numberOfLines={1}>
					{meditation.category}
				</AppText>
				<View className="flex-row items-center">
					<AppText
						variant="caption"
						tone="muted"
					>{`${meditation.duration} min`}</AppText>
					{meditation.is_placeholder ? (
						<AppText variant="caption" tone="muted">
							{" "}
							· Placeholder audio
						</AppText>
					) : null}
				</View>
			</View>
			{!wide ? (
				<IconButton
					icon={Heart}
					label={
						meditation.is_favorite
							? "Remove from favorites"
							: "Add to favorites"
					}
					size={32}
					iconSize={16}
					tone="default"
					iconFill={
						meditation.is_favorite ? colors.primary : undefined
					}
					onPress={onToggleFavorite}
					className="mr-2"
				/>
			) : null}
		</Card>
	);
}
