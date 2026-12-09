import { HugeiconsIcon } from "@hugeicons/react-native";
import { NatureArt, artVariant } from "@/components/illustrations/NatureArt";
import { parsePattern, patternSummary } from "@/utils/breathing";
import { Clock01Icon as Clock3, HeartIcon as Heart } from "@hugeicons/core-free-icons";

import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { IconButton } from "@/components/ui/IconButton";
import { useColors } from "@/theme";
import type { BreathingExercise } from "@/types";
import { cn } from "@/utils/cn";
import { View } from "react-native";

type ExerciseCardProps = {
	exercise: BreathingExercise;
	onPress: () => void;
	onToggleFavorite: () => void;
	variant?: "featured" | "list";
};

export function ExerciseCard({
	exercise,
	onPress,
	onToggleFavorite,
	variant = "list",
}: ExerciseCardProps) {
	const colors = useColors();
	const featured = variant === "featured";
	const pattern = parsePattern(exercise.pattern_json);

	return (
		<Card
			onPress={onPress}
			padded={false}
			radius={featured ? "xl" : "lg"}
			accessibilityLabel={`${exercise.name}. ${exercise.description}`}
			className={cn(
				"overflow-hidden",
				featured ? "mb-1" : "flex-row min-h-26 mb-3",
			)}
		>
			<View
				className={cn(
					"bg-primary-soft overflow-hidden",
					featured ? "w-full h-38" : "w-24 h-28",
				)}
			>
				<NatureArt
					variant={artVariant(exercise.illustration)}
					idSuffix={`ex-${exercise.id}`}
				/>
			</View>
			<View
				className={cn(
					"justify-center p-4",
					featured ? "gap-1.5" : "gap-1 flex-1",
				)}
			>
				<View className="flex-row items-center justify-between">
					<AppText
						variant="subtitle"
						numberOfLines={1}
						className="shrink"
					>
						{exercise.name}
					</AppText>
					<IconButton
						icon={Heart}
						label={
							exercise.is_favorite
								? `Remove ${exercise.name} from favorites`
								: `Add ${exercise.name} to favorites`
						}
						size={32}
						iconSize={17}
						tone="default"
						iconFill={
							exercise.is_favorite ? colors.primary : undefined
						}
						onPress={onToggleFavorite}
						className="-mr-1.5"
					/>
				</View>
				<AppText
					variant="small"
					tone="secondary"
					numberOfLines={featured ? 3 : 2}
				>
					{exercise.description}
				</AppText>
				<View className="flex-row items-center gap-1.5 mt-0.5">
					<HugeiconsIcon icon={Clock3}
						size={13}
						color={colors.textMuted}
						strokeWidth={1.7}
					/>
					<AppText
						variant="caption"
						tone="muted"
					>{`${exercise.recommended_duration} min · ${exercise.category}`}</AppText>
				</View>
				{featured ? (
					<AppText variant="caption" tone="primary" numberOfLines={1}>
						{patternSummary(pattern)}
					</AppText>
				) : null}
			</View>
			{!featured ? (
				<View className="w-1 bg-primary-soft rounded-r-3xl" />
			) : null}
		</Card>
	);
}
