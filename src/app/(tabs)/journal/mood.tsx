import { useHideTabBar } from "@/components/navigation/TabBarContext";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TextInput,
    View,
} from "react-native";

import { MoodHistory } from "@/components/charts/MoodHistory";
import { MoodSelector } from "@/components/journal/MoodSelector";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { MOODS } from "@/constants/app";
import { useAddMoodMutation } from "@/data/mutations";
import { useMoodsQuery } from "@/data/queries";
import { useRefreshOnFocus } from "@/data/useRefreshOnFocus";
import { useAppStore } from "@/stores/appStore";
import { useColors } from "@/theme";
import type { Mood } from "@/types";
import { feedback } from "@/utils/haptics";
import { toast } from "@backpackapp-io/react-native-toast";
import { useForm } from "@tanstack/react-form";
import { format } from "date-fns";
import { router } from "expo-router";
import { useState } from "react";

export default function MoodCheckInScreen() {
	useHideTabBar();
	const colors = useColors();
	const haptics = useAppStore(s => s.settings.haptics);
	const { data: moods = [] } = useMoodsQuery(30);
	useRefreshOnFocus();
	const addMood = useAddMoodMutation();
	const [savedMood, setSavedMood] = useState<Mood | null>(null);

	const form = useForm({
		defaultValues: { mood: null as Mood | null, note: "" },
		onSubmit: async ({ value }) => {
			if (!value.mood) return;
			const mood = value.mood;
			toast.promise(
				addMood.mutateAsync({ mood, note: value.note.trim() || null }),
				{
					loading: "Saving your check-in…",
					success: "Check-in saved",
					error: "Could not save your check-in",
				},
			);
			void feedback("success", haptics);
			setSavedMood(mood);
			form.reset();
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
					<AppText variant="heading" className="mt-3">
						How are you, really?
					</AppText>
					<AppText variant="body" tone="secondary" className="mt-2">
						Pick what feels closest. Moods are simply information,
						not a score.
					</AppText>

					<form.Field name="mood">
						{field => (
							<Card
								tone="surface"
								radius="xl"
								className="mt-5 p-6"
							>
								<MoodSelector
									value={field.state.value}
									onChange={value => {
										field.handleChange(value);
										setSavedMood(null);
									}}
								/>
							</Card>
						)}
					</form.Field>

					<form.Field name="note">
						{field => (
							<Card tone="soft" radius="lg" className="mt-5 p-6">
								<AppText variant="bodyStrong">
									Anything to add? (optional)
								</AppText>
								<TextInput
									value={field.state.value}
									onChangeText={field.handleChange}
									onBlur={field.handleBlur}
									placeholder="A word or two about today…"
									placeholderTextColor={colors.textMuted}
									accessibilityLabel="Mood note"
									multiline
									maxLength={300}
									className="text-base min-h-20 bg-surface rounded-2xl mt-2 p-3.5 text-foreground"
									style={{ textAlignVertical: "top" }}
								/>
							</Card>
						)}
					</form.Field>

					{savedMood ? (
						<Card tone="muted" radius="lg" className="mt-5 p-6">
							<AppText variant="bodyStrong">
								Saved on this device
							</AppText>
							<AppText
								variant="small"
								tone="secondary"
								className="mt-1"
							>
								{MOODS.find(m => m.key === savedMood)?.note}.
								Thank you for noticing.
							</AppText>
						</Card>
					) : null}

					<form.Subscribe selector={state => state.values.mood}>
						{mood => (
							<Button
								label={
									savedMood
										? "Check in again"
										: "Save check-in"
								}
								onPress={() => void form.handleSubmit()}
								disabled={!mood}
								loading={addMood.isPending}
								className="mt-6"
							/>
						)}
					</form.Subscribe>
					<Button
						label="Write a journal entry"
						variant="soft"
						onPress={() => router.push("/journal/create")}
						className="mt-2"
					/>

					{moods.length ? (
						<View className="mt-8">
							<AppText variant="subtitle">
								Recent check-ins
							</AppText>
							<View className="mt-4">
								<MoodHistory
									history={moods.map(m => ({
										date: format(
											new Date(m.created_at),
											"yyyy-MM-dd",
										),
										mood: m.mood,
									}))}
								/>
							</View>
						</View>
					) : null}
				</ScrollView>
			</KeyboardAvoidingView>
		</>
	);
}
