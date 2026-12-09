import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  TextInput,
  View,
} from "react-native";

import { PatternVisual } from "@/components/breathing/PatternVisual";
import { Header } from "@/components/navigation/Header";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stepper } from "@/components/ui/Stepper";
import { BREATHING_DURATIONS } from "@/constants/app";
import { getDatabase } from "@/database";
import { createCustomExercise } from "@/database/repositories/content";
import { useAppStore } from "@/stores/appStore";
import { useTheme } from "@/theme";
import type { BreathStep } from "@/types";
import { cn } from "@/utils/cn";
import { feedback } from "@/utils/haptics";
import { router } from "expo-router";
import { useState } from "react";

export default function CreateExerciseScreen() {
	const { colors, spacing } = useTheme();
	const haptics = useAppStore(s => s.settings.haptics);
	const [name, setName] = useState("");
	const [description, setDescription] = useState("");
	const [inhale, setInhale] = useState(4);
	const [holdIn, setHoldIn] = useState(0);
	const [exhale, setExhale] = useState(6);
	const [holdOut, setHoldOut] = useState(0);
	const [duration, setDuration] = useState(5);
	const [error, setError] = useState<string | null>(null);
	const [saving, setSaving] = useState(false);

	const pattern: BreathStep[] = [
		{ phase: "inhale", seconds: inhale },
		...(holdIn > 0 ? [{ phase: "hold_in" as const, seconds: holdIn }] : []),
		{ phase: "exhale", seconds: exhale },
		...(holdOut > 0
			? [{ phase: "hold_out" as const, seconds: holdOut }]
			: []),
	];

	const save = async () => {
		if (saving) return;
		if (!name.trim()) {
			setError("Give your exercise a name so you can find it again.");
			return;
		}
		if (inhale < 2 || exhale < 2) {
			setError("Inhale and exhale need at least 2 seconds.");
			return;
		}
		setSaving(true);
		setError(null);
		try {
			const db = await getDatabase();
			const id = await createCustomExercise(db, {
				name,
				description,
				pattern,
				duration,
			});
			void feedback("success", haptics);
			router.replace({
				pathname: "/(tabs)/breathe/[exerciseId]",
				params: { exerciseId: String(id) },
			});
		} catch {
			setError("We could not save your exercise. Please try again.");
			setSaving(false);
		}
	};

	return (
		<>
			<Header title="Your own pattern" />
			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : undefined}
				className="flex-1"
			>
				<ScrollView
					className="flex-1"
					contentContainerStyle={{
						paddingHorizontal: spacing.lg,
						paddingBottom: spacing.xxxl,
					}}
					keyboardShouldPersistTaps="handled"
					showsVerticalScrollIndicator={false}
				>
					<AppText variant="heading" className="mt-4">
						Create a rhythm
					</AppText>
					<AppText variant="body" tone="secondary" className="mt-2">
						Keep it comfortable. Short, gentle holds are plenty —
						you can stop any session at any time.
					</AppText>

					<Card
						tone="surface"
						radius="lg"
						className={cn("mt-5", "p-6")}
					>
						<AppText variant="bodyStrong">Name</AppText>
						<TextInput
							value={name}
							onChangeText={setName}
							placeholder="e.g. Evening unwind"
							placeholderTextColor={colors.textMuted}
							accessibilityLabel="Exercise name"
							maxLength={60}
							className={cn(
								"py-3 text-[15px]",
								"bg-surface-soft rounded-[18px] mt-2",
							)}
							style={{
								paddingHorizontal: 14,
								color: colors.text,
							}}
						/>
						<AppText variant="bodyStrong" className="mt-6">
							A short description (optional)
						</AppText>
						<TextInput
							value={description}
							onChangeText={setDescription}
							placeholder="What is this rhythm for?"
							placeholderTextColor={colors.textMuted}
							accessibilityLabel="Exercise description"
							multiline
							maxLength={200}
							className="px-3.5 py-3 text-[15px] min-h-18 rounded-[18px] text-foreground bg-surface-soft mt-2"
							style={{ textAlignVertical: "top" }}
						/>
					</Card>

					<Card
						tone="surface"
						radius="lg"
						className={cn("mt-5", "px-6 py-4")}
					>
						<AppText variant="bodyStrong" className="mb-2">
							Breathing pattern
						</AppText>
						<Stepper
							label="Inhale"
							value={inhale}
							min={2}
							max={12}
							suffix="s"
							onChange={setInhale}
						/>
						<Stepper
							label="Hold after inhale"
							value={holdIn}
							min={0}
							max={8}
							suffix="s"
							onChange={setHoldIn}
						/>
						<Stepper
							label="Exhale"
							value={exhale}
							min={2}
							max={14}
							suffix="s"
							onChange={setExhale}
						/>
						<Stepper
							label="Rest after exhale"
							value={holdOut}
							min={0}
							max={8}
							suffix="s"
							onChange={setHoldOut}
						/>
						<View className="mt-4">
							<PatternVisual pattern={pattern} />
						</View>
					</Card>

					<Card tone="soft" radius="lg" className={cn("mt-5", "p-6")}>
						<AppText variant="bodyStrong" className="mb-2">
							Recommended duration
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
					</Card>

					{error ? (
						<AppText variant="small" tone="danger" className="mt-4">
							{error}
						</AppText>
					) : null}
					<Button
						label="Save exercise"
						onPress={save}
						loading={saving}
					/>
					<Button
						label="Cancel"
						variant="ghost"
						onPress={() => router.back()}
					/>
				</ScrollView>
			</KeyboardAvoidingView>
		</>
	);
}
