import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TextInput,
    View,
} from "react-native";

import { PatternVisual } from "@/components/breathing/PatternVisual";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { Stepper } from "@/components/ui/Stepper";
import { BREATHING_DURATIONS } from "@/constants/app";
import { useCreateExerciseMutation } from "@/data/mutations";
import { useAppStore } from "@/stores/appStore";
import { useColors } from "@/theme";
import type { BreathStep } from "@/types";
import { feedback } from "@/utils/haptics";
import { toast } from "@backpackapp-io/react-native-toast";
import { useForm } from "@tanstack/react-form";
import { router } from "expo-router";

function buildPattern(values: {
	inhale: number;
	holdIn: number;
	exhale: number;
	holdOut: number;
}): BreathStep[] {
	return [
		{ phase: "inhale", seconds: values.inhale },
		...(values.holdIn > 0
			? [{ phase: "hold_in" as const, seconds: values.holdIn }]
			: []),
		{ phase: "exhale", seconds: values.exhale },
		...(values.holdOut > 0
			? [{ phase: "hold_out" as const, seconds: values.holdOut }]
			: []),
	];
}

export default function CreateExerciseScreen() {
	const colors = useColors();
	const haptics = useAppStore(s => s.settings.haptics);
	const createExercise = useCreateExerciseMutation();

	const form = useForm({
		defaultValues: {
			name: "",
			description: "",
			inhale: 4,
			holdIn: 0,
			exhale: 6,
			holdOut: 0,
			duration: 5,
		},
		validators: {
			onSubmit: ({ value }) => {
				if (!value.name.trim()) {
					return "Give your exercise a name so you can find it again.";
				}
				if (value.inhale < 2 || value.exhale < 2) {
					return "Inhale and exhale need at least 2 seconds.";
				}
				return undefined;
			},
		},
		onSubmit: async ({ value }) => {
			const pattern = buildPattern(value);
			const id = toast.promise(
				createExercise.mutateAsync({
					name: value.name,
					description: value.description,
					pattern,
					duration: value.duration,
				}),
				{
					loading: "Saving your rhythm…",
					success: "Exercise saved",
					error: "We could not save your exercise. Please try again.",
				},
			);
			void feedback("success", haptics);
			router.dismissTo({
				pathname: "/(tabs)/breathe/[exerciseId]",
				params: { exerciseId: String(id) },
			});
		},
	});

	return (
		<>
			<KeyboardAvoidingView
				behavior={Platform.OS === "ios" ? "padding" : undefined}
				className="flex-1"
			>
				<ScrollView
					className="flex-1"
					contentContainerClassName="px-6 pb-16"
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

					<Card tone="surface" radius="lg" className="mt-5 p-6">
						<AppText variant="bodyStrong">Name</AppText>
						<form.Field name="name">
							{field => (
								<TextInput
									value={field.state.value}
									onChangeText={field.handleChange}
									onBlur={field.handleBlur}
									placeholder="e.g. Evening unwind"
									placeholderTextColor={colors.textMuted}
									accessibilityLabel="Exercise name"
									maxLength={60}
									className="text-base bg-surface-soft rounded-2xl mt-2 p-3.5 text-foreground"
								/>
							)}
						</form.Field>
						<AppText variant="bodyStrong" className="mt-6">
							A short description (optional)
						</AppText>
						<form.Field name="description">
							{field => (
								<TextInput
									value={field.state.value}
									onChangeText={field.handleChange}
									onBlur={field.handleBlur}
									placeholder="What is this rhythm for?"
									placeholderTextColor={colors.textMuted}
									accessibilityLabel="Exercise description"
									multiline
									maxLength={200}
									className="px-3.5 py-3 text-base min-h-18 rounded-2xl text-foreground bg-surface-soft mt-2"
									style={{ textAlignVertical: "top" }}
								/>
							)}
						</form.Field>
					</Card>

					<Card tone="surface" radius="lg" className="mt-5 px-6 py-4">
						<AppText variant="bodyStrong" className="mb-2">
							Breathing pattern
						</AppText>
						<form.Field name="inhale">
							{field => (
								<Stepper
									label="Inhale"
									value={field.state.value}
									min={2}
									max={12}
									suffix="s"
									onChange={field.handleChange}
								/>
							)}
						</form.Field>
						<form.Field name="holdIn">
							{field => (
								<Stepper
									label="Hold after inhale"
									value={field.state.value}
									min={0}
									max={8}
									suffix="s"
									onChange={field.handleChange}
								/>
							)}
						</form.Field>
						<form.Field name="exhale">
							{field => (
								<Stepper
									label="Exhale"
									value={field.state.value}
									min={2}
									max={14}
									suffix="s"
									onChange={field.handleChange}
								/>
							)}
						</form.Field>
						<form.Field name="holdOut">
							{field => (
								<Stepper
									label="Rest after exhale"
									value={field.state.value}
									min={0}
									max={8}
									suffix="s"
									onChange={field.handleChange}
								/>
							)}
						</form.Field>
						<form.Subscribe selector={state => state.values}>
							{values => (
								<View className="mt-4">
									<PatternVisual
										pattern={buildPattern(values)}
									/>
								</View>
							)}
						</form.Subscribe>
					</Card>

					<Card tone="soft" radius="lg" className="mt-5 p-6">
						<AppText variant="bodyStrong" className="mb-2">
							Recommended duration
						</AppText>
						<form.Field name="duration">
							{field => (
								<View className="flex-row flex-wrap gap-2">
									{BREATHING_DURATIONS.map(minutes => (
										<Chip
											key={minutes}
											label={`${minutes} min`}
											selected={
												field.state.value === minutes
											}
											onPress={() =>
												field.handleChange(minutes)
											}
										/>
									))}
								</View>
							)}
						</form.Field>
					</Card>

					<form.Subscribe selector={state => state.errors}>
						{errors =>
							errors.length ? (
								<AppText
									variant="small"
									tone="danger"
									className="mt-4"
								>
									{errors
										.map(error => String(error))
										.join(" ")}
								</AppText>
							) : null
						}
					</form.Subscribe>
					<form.Subscribe selector={state => state.isSubmitting}>
						{isSubmitting => (
							<Button
								label="Save exercise"
								onPress={() => void form.handleSubmit()}
								loading={
									isSubmitting || createExercise.isPending
								}
							/>
						)}
					</form.Subscribe>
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
