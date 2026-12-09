import { useHideTabBar } from "@/components/navigation/TabBarContext";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { NatureArt, artVariant } from "@/components/illustrations/NatureArt";
import { router, Stack, useLocalSearchParams } from "expo-router";
import { HeartIcon as Heart, PlayIcon as Play } from "@hugeicons/core-free-icons";

import { PatternVisual } from "@/components/breathing/PatternVisual";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Screen } from "@/components/ui/Screen";
import { SettingRow } from "@/components/ui/SettingRow";
import { BREATHING_DURATIONS } from "@/constants/app";
import { useDeleteExerciseMutation, useToggleFavoriteMutation } from "@/data/mutations";
import { useExerciseQuery } from "@/data/queries";
import { useAppStore } from "@/stores/appStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useTheme } from "@/theme";
import { parsePattern } from "@/utils/breathing";
import { cn } from "@/utils/cn";
import { useState } from "react";
import { Pressable, View } from "react-native";

export default function ExerciseDetailScreen() {
	useHideTabBar();
	const params = useLocalSearchParams<"/(tabs)/breathe/[exerciseId]">();
	const id = Number(params.exerciseId);
	const { colors, isDark } = useTheme();
	const settings = useAppStore(s => s.settings);
	const { data: exercise, isPending } = useExerciseQuery(id);
	const toggleFavorite = useToggleFavoriteMutation();
	const deleteExercise = useDeleteExerciseMutation();
	const [duration, setDuration] = useState(
		() => settings.defaultBreathingDuration,
	);
	const [haptics, setHaptics] = useState(() => settings.haptics);
	const [voice, setVoice] = useState(() => settings.voiceInstructions);
	const [ambience, setAmbience] = useState(() => settings.ambience);
	const [confirmDelete, setConfirmDelete] = useState(false);
	const headerInk = isDark ? colors.background : colors.primaryStrong;
	const headerRight = () =>
		exercise ? (
			<Pressable
				accessibilityRole="button"
				accessibilityLabel={
					exercise.is_favorite
						? "Remove from favorites"
						: "Add to favorites"
				}
				onPress={() =>
					toggleFavorite.mutate({
						itemType: "exercise",
						itemId: exercise.id,
					})
				}
				className="p-1.5 active:opacity-70">
				<HugeiconsIcon
					icon={Heart}
					size={20}
					color={headerInk}
					strokeWidth={2}
					fill={exercise.is_favorite ? headerInk : "none"}
				/>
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

	if (!exercise) {
		return (
			<>
				<Stack.Screen options={{ headerRight }} />
				<EmptyState
					icon={Heart}
					title="Exercise not found"
					message="This exercise may have been removed."
					actionLabel="Go back"
					onAction={() => router.back()}
				/>
			</>
		);
	}

	const pattern = parsePattern(exercise.pattern_json);

	const start = () => {
		useSessionStore.getState().start({
			kind: "breathing",
			referenceId: exercise.id,
			title: exercise.name,
			durationSeconds: duration * 60,
			pattern,
			options: { haptics, voice, ambience },
			metadata: {
				category: exercise.category,
				pattern: exercise.pattern_json,
			},
		});
		router.push("/breathing/session");
	};

	const remove = () => {
		deleteExercise.mutate(exercise.id, {
			onSuccess: () => {
				setConfirmDelete(false);
				router.back();
			},
		});
	};

	return (
		<>
			<Stack.Screen options={{ headerRight }} />
			<Screen bottomInset={24} safeTop={false}>
				<View
					className={cn(
						"overflow-hidden",
						"bg-primary-soft rounded-4xl",
					)}
					style={{ height: 220 }}
				>
					<NatureArt
						variant={artVariant(exercise.illustration)}
						idSuffix={`detail-${exercise.id}`}
					/>
				</View>
				<AppText
					variant="caption"
					tone="primary"
					uppercase
					className="mt-8"
				>{`${exercise.category} · ${exercise.difficulty}`}</AppText>
				<AppText
					variant="display"
					className="mt-1.5"
				>
					{exercise.name}
				</AppText>
				<AppText
					variant="body"
					tone="secondary"
					className="mt-2.5"
				>
					{exercise.description}
				</AppText>

				<Card tone="surface" radius="lg" className={cn("mt-5", "p-6")}>
					<AppText variant="bodyStrong">The pattern</AppText>
					<AppText
						variant="small"
						tone="secondary"
						className="mt-1 mb-4"
					>
						Follow the orb; it will guide each breath.
					</AppText>
					<PatternVisual pattern={pattern} />
				</Card>

				<Card tone="surface" radius="lg" className={cn("mt-5", "p-6")}>
					<AppText variant="bodyStrong">How to practice</AppText>
					<AppText variant="body" tone="secondary" className="mt-2">
						{exercise.instructions}
					</AppText>
					<AppText variant="small" tone="muted" className="mt-4">
						Breathing exercises are for general wellbeing, not
						medical treatment. Always breathe comfortably and stop
						if you feel unwell.
					</AppText>
				</Card>

				<Card tone="soft" radius="lg" className={cn("mt-5", "px-6")}>
					<AppText variant="bodyStrong" className="mb-2">
						Session length
					</AppText>
					<View className={cn("flex-row flex-wrap", "gap-2")}>
						{BREATHING_DURATIONS.map(minutes => (
							<Chip
								key={minutes}
								label={`${minutes} min`}
								selected={duration === minutes}
								onPress={() => setDuration(minutes)}
							/>
						))}
					</View>
					<View className="mt-4">
						<SettingRow
							label="Gentle haptics"
							description="A soft cue at each phase"
							switchValue={haptics}
							onSwitchChange={setHaptics}
						/>
						<SettingRow
							label="Voice guidance"
							description="Spoken phase cues"
							switchValue={voice}
							onSwitchChange={setVoice}
						/>
						<SettingRow
							label="Background ambience"
							description={`Plays ${settings.defaultAmbientSound.replace("_", " ")} softly`}
							switchValue={ambience}
							onSwitchChange={setAmbience}
						/>
					</View>
				</Card>

				<Button
					label={`Begin ${duration} minute session`}
					icon={Play}
					onPress={start}
					className="mt-4"
				/>

				{!exercise.is_builtin ? (
					<Button
						label="Delete this exercise"
						variant="ghost"
						size="md"
						onPress={() => setConfirmDelete(true)}
						className="mt-2"
					/>
				) : null}
			</Screen>

			<ConfirmDialog
				visible={confirmDelete}
				title="Delete this exercise?"
				message="Your custom breathing pattern will be removed from this device. Completed sessions stay in your history."
				confirmLabel="Delete"
				destructive
				onConfirm={remove}
				onCancel={() => setConfirmDelete(false)}
			/>
		</>
	);
}
