import { useHideTabBar } from "@/components/navigation/TabBarContext";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { NatureArt, artVariant } from "@/components/illustrations/NatureArt";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { HeartIcon as Heart, InfoIcon as Info, PlayIcon as Play, Timer01Icon as Timer } from "@hugeicons/core-free-icons";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Screen } from "@/components/ui/Screen";
import { Stepper } from "@/components/ui/Stepper";
import { MEDITATION_DURATIONS } from "@/constants/app";
import { useToggleFavoriteMutation } from "@/data/mutations";
import { useMeditationQuery } from "@/data/queries";
import { useAppStore } from "@/stores/appStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useTheme } from "@/theme";
import { cn } from "@/utils/cn";
import { useState } from "react";
import { Pressable, View } from "react-native";

export default function MeditationDetailScreen() {
	useHideTabBar();
	const params = useLocalSearchParams<"/(tabs)/meditate/[meditationId]">();
	const id = Number(params.meditationId);
	const { colors, isDark } = useTheme();
	const settings = useAppStore(s => s.settings);
	const { data: meditation, isPending } = useMeditationQuery(id);
	const toggleFavorite = useToggleFavoriteMutation();
	const [duration, setDuration] = useState<number | null>(null);
	const [custom, setCustom] = useState(false);
	const headerInk = isDark ? colors.background : colors.primaryStrong;
	const headerRight = () =>
		meditation ? (
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={
					meditation.is_favorite
						? "Remove from favorites"
						: "Add to favorites"
				}
				onPress={() =>
					toggleFavorite.mutate({
						itemType: "meditation",
						itemId: meditation.id,
					})
				}
				className="p-1.5 active:opacity-70">
				<HugeiconsIcon icon={Heart} size={20} color={headerInk} strokeWidth={2} fill={meditation.is_favorite ? headerInk : "none"} />
			</Pressable>
		) : null;

	if (isPending) {
		return (
			<>
				<Stack.Screen options={{ headerRight }} />
				<Screen safeTop={false}>
					<LoadingState message="Opening this practice…" />
				</Screen>
			</>
		);
	}

	if (!meditation) {
		return (
			<>
				<Stack.Screen options={{ headerRight }} />
				<EmptyState
					icon={Timer}
					title="Practice not found"
					message="This meditation is no longer available."
					actionLabel="Go back"
					onAction={() => router.back()}
				/>
			</>
		);
	}

	const minutes = duration ?? meditation.duration;
	const isSilent = !meditation.audio_asset;

	const start = () => {
		useSessionStore.getState().start({
			kind: "meditation",
			referenceId: meditation.id,
			title: meditation.title,
			durationSeconds: minutes * 60,
			options: {
				haptics: settings.haptics,
				voice: false,
				ambience: settings.ambience,
				audioAsset: meditation.audio_asset,
				isSilent,
			},
			metadata: {
				category: meditation.category,
				placeholder: !!meditation.is_placeholder,
				audio_asset: meditation.audio_asset,
				isSilent,
			},
		});
		router.push(isSilent ? "/meditation/silent" : "/meditation/player");
	};

	return (
		<>
			<Stack.Screen options={{ headerRight }} />
			<Screen safeTop={false} bottomInset={24}>
				<View
					className={cn(
						"overflow-hidden",
						"bg-primary-soft rounded-4xl",
					)}
					style={{ height: 230 }}
				>
					<NatureArt
						variant={artVariant(meditation.artwork)}
						idSuffix={`med-detail-${meditation.id}`}
					/>
				</View>
				<AppText
					variant="caption"
					tone="primary"
					uppercase
					className="mt-8"
				>
					{meditation.category}
				</AppText>
				<AppText
					variant="display"
					className="mt-1.5"
				>
					{meditation.title}
				</AppText>
				<AppText
					variant="body"
					tone="secondary"
					className="mt-2.5"
				>
					{meditation.description}
				</AppText>

				<View className={cn("flex-row flex-wrap", "gap-2 mt-6")}>
					<Meta label="Length" value={`${minutes} min`} />
					<Meta
						label="Style"
						value={isSilent ? "Silent" : "Guided"}
					/>
					{meditation.narrator ? (
						<Meta label="Narrator" value={meditation.narrator} />
					) : null}
				</View>

				{meditation.is_placeholder ? (
					<Card
						tone="soft"
						radius="lg"
						className={cn("mt-5", "p-6 gap-2")}
					>
						<HugeiconsIcon icon={Info}
							size={19}
							color={colors.primary}
							strokeWidth={1.7}
						/>
						<AppText variant="small" tone="secondary">
							Placeholder audio during development: this practice
							plays a locally bundled ambient loop. No narration
							or remote audio is used.
						</AppText>
					</Card>
				) : null}

				<Card tone="surface" radius="lg" className={cn("mt-5", "p-6")}>
					<AppText variant="bodyStrong">
						How long would you like to sit?
					</AppText>
					<AppText
						variant="small"
						tone="secondary"
						className="mt-1 mb-4"
					>
						You can always finish early.
					</AppText>
					<View className={cn("flex-row flex-wrap", "gap-2")}>
						{MEDITATION_DURATIONS.map(value => (
							<Chip
								key={value}
								label={`${value} min`}
								selected={!custom && minutes === value}
								onPress={() => {
									setCustom(false);
									setDuration(value);
								}}
							/>
						))}
						<Chip
							label="Custom"
							selected={custom}
							onPress={() => setCustom(true)}
						/>
					</View>
					{custom ? (
						<View className="mt-4">
							<Stepper
								label="Minutes"
								value={minutes}
								min={1}
								max={90}
								suffix=" min"
								onChange={v => setDuration(v)}
							/>
						</View>
					) : null}
				</Card>

				<Button
					label={
						isSilent
							? `Start ${minutes} min silent timer`
							: `Start ${minutes} min meditation`
					}
					icon={Play}
					onPress={start}
					className="mt-4"
				/>
			</Screen>
		</>
	);
}

function Meta({ label, value }: { label: string; value: string }) {
	return (
		<View
			className={cn("gap-1", "bg-surface rounded-2xl p-4")}
			style={{ minWidth: 90 }}
		>
			<AppText variant="caption" tone="secondary" uppercase>
				{label}
			</AppText>
			<AppText variant="smallStrong">{value}</AppText>
		</View>
	);
}
