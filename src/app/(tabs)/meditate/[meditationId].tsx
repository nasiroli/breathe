import { NatureArt, artVariant } from "@/components/illustrations/NatureArt";
import { getMeditation, toggleFavorite } from "@/database/repositories/content";
import { router, useLocalSearchParams } from "expo-router";
import { Heart, Info, Play, Timer } from "lucide-react-native";

import { Header } from "@/components/navigation/Header";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Screen } from "@/components/ui/Screen";
import { Stepper } from "@/components/ui/Stepper";
import { MEDITATION_DURATIONS } from "@/constants/app";
import { getDatabase } from "@/database";
import { useLocalData } from "@/hooks/useLocalData";
import { useAppStore } from "@/stores/appStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useColors } from "@/theme";
import type { Meditation } from "@/types";
import { cn } from "@/utils/cn";
import { useState } from "react";
import { View } from "react-native";

export default function MeditationDetailScreen() {
	const params = useLocalSearchParams<"/(tabs)/meditate/[meditationId]">();
	const id = Number(params.meditationId);
	const colors = useColors();
	const settings = useAppStore(s => s.settings);
	const { data: meditation, refresh } = useLocalData<Meditation | null>(
		() => getDatabase().then(db => getMeditation(db, id)),
		null,
	);
	const [duration, setDuration] = useState<number | null>(null);
	const [custom, setCustom] = useState(false);

	if (!meditation) {
		return (
			<>
				<Header title="Meditation" />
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

	const toggle = async () => {
		await toggleFavorite(await getDatabase(), "meditation", meditation.id);
		await refresh();
	};

	return (
		<>
			<Header
				right={
					<IconButton
						icon={Heart}
						label={
							meditation.is_favorite
								? "Remove from favorites"
								: "Add to favorites"
						}
						iconFill={
							meditation.is_favorite ? colors.primary : undefined
						}
						onPress={toggle}
					/>
				}
			/>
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
					className=""
					style={{ marginTop: 6 }}
				>
					{meditation.title}
				</AppText>
				<AppText
					variant="body"
					tone="secondary"
					className=""
					style={{ marginTop: 10 }}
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
						<Info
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
			className={cn("gap-1", "bg-surface rounded-[18px] p-4")}
			style={{ minWidth: 90 }}
		>
			<AppText variant="caption" tone="secondary" uppercase>
				{label}
			</AppText>
			<AppText variant="smallStrong">{value}</AppText>
		</View>
	);
}
