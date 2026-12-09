import { NatureArt, artVariant } from "@/components/illustrations/NatureArt";
import {
    deleteCustomExercise,
    getExercise,
    toggleFavorite,
} from "@/database/repositories/content";
import { router, useLocalSearchParams } from "expo-router";
import { Heart, Play } from "lucide-react-native";

import { PatternVisual } from "@/components/breathing/PatternVisual";
import { Header } from "@/components/navigation/Header";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Screen } from "@/components/ui/Screen";
import { SettingRow } from "@/components/ui/SettingRow";
import { BREATHING_DURATIONS } from "@/constants/app";
import { getDatabase } from "@/database";
import { useLocalData } from "@/hooks/useLocalData";
import { useAppStore } from "@/stores/appStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useColors } from "@/theme";
import type { BreathingExercise } from "@/types";
import { parsePattern } from "@/utils/breathing";
import { cn } from "@/utils/cn";
import { useState } from "react";
import { View } from "react-native";

export default function ExerciseDetailScreen() {
	const params = useLocalSearchParams<"/(tabs)/breathe/[exerciseId]">();
	const id = Number(params.exerciseId);
	const colors = useColors();
	const settings = useAppStore(s => s.settings);
	const { data: exercise, refresh } = useLocalData<BreathingExercise | null>(
		() => getDatabase().then(db => getExercise(db, id)),
		null,
	);
	const [duration, setDuration] = useState(
		() => settings.defaultBreathingDuration,
	);
	const [haptics, setHaptics] = useState(() => settings.haptics);
	const [voice, setVoice] = useState(() => settings.voiceInstructions);
	const [ambience, setAmbience] = useState(() => settings.ambience);
	const [confirmDelete, setConfirmDelete] = useState(false);

	if (!exercise) {
		return (
			<>
				<Header title="Exercise" />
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

	const toggle = async () => {
		await toggleFavorite(await getDatabase(), "exercise", exercise.id);
		await refresh();
	};

	const remove = async () => {
		await deleteCustomExercise(await getDatabase(), exercise.id);
		setConfirmDelete(false);
		router.back();
	};

	return (
		<>
			<Header
				right={
					<IconButton
						icon={Heart}
						label={
							exercise.is_favorite
								? "Remove from favorites"
								: "Add to favorites"
						}
						iconFill={
							exercise.is_favorite ? colors.primary : undefined
						}
						onPress={toggle}
					/>
				}
			/>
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
					className=""
					style={{ marginTop: 6 }}
				>
					{exercise.name}
				</AppText>
				<AppText
					variant="body"
					tone="secondary"
					className=""
					style={{ marginTop: 10 }}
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
