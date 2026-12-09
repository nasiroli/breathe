import { toast } from "@backpackapp-io/react-native-toast";
import {
    ArrowLeft01Icon as ArrowLeft,
    BellIcon as Bell,
    CheckIcon as Check,
    Moon01Icon as Moon,
    SmartphoneIcon as Smartphone,
    SproutIcon as Sprout,
    Sun01Icon as Sun,
    WavesIcon as Waves,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";
import { useForm } from "@tanstack/react-form";
import { router } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, View } from "react-native";

import { NatureArt } from "@/components/illustrations/NatureArt";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { IconButton } from "@/components/ui/IconButton";
import { Screen } from "@/components/ui/Screen";
import { SettingRow } from "@/components/ui/SettingRow";
import {
    INTERESTS,
    MEDITATION_DURATIONS,
    THEME_CHOICES,
} from "@/constants/app";
import { getDatabase } from "@/database";
import { createReminder } from "@/database/repositories/reminders";
import {
    requestReminderPermission,
    syncReminders,
} from "@/services/notifications/reminderService";
import { useAppStore } from "@/stores/appStore";
import { useColors, type ThemeMode } from "@/theme";

const STEPS = ["Welcome", "Interests", "Time", "Reminders", "Theme", "Ready"];
const THEME_ICONS: Record<ThemeMode, IconSvgElement> = {
	system: Smartphone,
	forest: Sprout,
	night: Moon,
	sand: Sun,
	ocean: Waves,
};

type OnboardingValues = {
	interests: string[];
	duration: number;
	reminders: boolean;
	reminderTime: string;
	theme: ThemeMode;
};

export default function OnboardingScreen() {
	const colors = useColors();
	const updateSettings = useAppStore(s => s.updateSettings);
	const currentTheme = useAppStore(s => s.settings.theme);
	const [step, setStep] = useState(0);
	const [busy, setBusy] = useState(false);
	const [permissionNote, setPermissionNote] = useState<string | null>(null);

	const form = useForm({
		defaultValues: {
			interests: [] as string[],
			duration: 10,
			reminders: false,
			reminderTime: "08:00",
			theme: currentTheme,
		} as OnboardingValues,
		onSubmit: async ({ value }) => {
			await complete(false, value);
		},
	});

	const toggleInterest = (key: string) => {
		const selected = form.getFieldValue("interests");
		form.setFieldValue(
			"interests",
			selected.includes(key)
				? selected.filter(i => i !== key)
				: [...selected, key],
		);
	};

	const next = () => setStep(s => Math.min(STEPS.length - 1, s + 1));
	const back = () => setStep(s => Math.max(0, s - 1));

	const enableReminders = async (value: boolean) => {
		setPermissionNote(null);
		if (value) {
			const granted = await requestReminderPermission();
			if (!granted) {
				form.setFieldValue("reminders", false);
				setPermissionNote(
					"Notifications are turned off in your device settings. You can enable them later in Settings.",
				);
				return;
			}
		}
		form.setFieldValue("reminders", value);
	};

	const complete = async (skipped: boolean, values: OnboardingValues) => {
		if (busy) return;
		setBusy(true);
		try {
			toast.promise(
				(async () => {
					await updateSettings({
						onboardingCompleted: true,
						onboardingSkipped: skipped,
						...(skipped
							? {}
							: {
									interests: values.interests,
									preferredDuration: values.duration,
									dailyGoalMinutes: values.duration,
									defaultBreathingDuration: Math.min(
										15,
										Math.max(
											2,
											Math.round(values.duration / 2),
										),
									),
									theme: values.theme,
									remindersEnabled: values.reminders,
								}),
					});
					if (!skipped && values.reminders) {
						const db = await getDatabase();
						await createReminder(db, {
							title: "A moment for you",
							reminderTime: values.reminderTime,
							repeatDays: [0, 1, 2, 3, 4, 5, 6],
							enabled: true,
						});
						await syncReminders();
					}
				})(),
				{
					loading: "Setting up your quiet space…",
					success: "Welcome to Breathe",
					error: "We could not save your preferences. Please try again.",
				},
			);
			router.replace("/");
		} finally {
			setBusy(false);
		}
	};

	return (
		<form.Subscribe selector={state => state.values}>
			{values => (
				<Screen scroll={false} className="px-0">
					<View className="flex-row items-center justify-between px-6">
						{step > 0 ? (
							<IconButton
								icon={ArrowLeft}
								label="Previous step"
								onPress={back}
							/>
						) : (
							<View className="w-11" />
						)}
						<Pressable
							onPress={() => void complete(true, values)}
							accessibilityRole="button"
							accessibilityLabel="Skip onboarding"
							hitSlop={8}
							disabled={busy}
						>
							<AppText variant="smallStrong" tone="secondary">
								Skip
							</AppText>
						</Pressable>
					</View>

					<View className="flex-row mt-5 px-6 gap-2">
						{STEPS.map((name, index) => (
							<View
								key={name}
								className="rounded-full h-1.5"
								style={{
									backgroundColor:
										index <= step
											? colors.primary
											: colors.surfaceMuted,
									flex: index === step ? 2.4 : 1,
								}}
							/>
						))}
					</View>

					<ScrollView
						className="flex-1"
						contentContainerClassName="pt-9 px-6 pb-8 grow"
						showsVerticalScrollIndicator={false}
					>
						{step === 0 ? (
							<View className="flex-1">
								<View className="overflow-hidden mb-7 bg-primary-soft rounded-4xl h-55">
									<NatureArt
										variant="hills"
										idSuffix="welcome"
									/>
								</View>
								<AppText
									variant="caption"
									tone="primary"
									uppercase
									className="tracking-widest"
								>
									Welcome to
								</AppText>
								<AppText variant="display" className="mt-2">
									Breathe
								</AppText>
								<AppText
									variant="body"
									tone="secondary"
									className="mt-3"
								>
									A private, offline space for breathing,
									meditation, sleep and gentle reflection. No
									account, no pressure — just a little room to
									feel better.
								</AppText>
							</View>
						) : null}

						{step === 1 ? (
							<View className="flex-1">
								<AppText
									variant="caption"
									tone="primary"
									uppercase
									className="tracking-widest"
								>
									Step 2 of 6
								</AppText>
								<AppText variant="display" className="mt-2">
									What brings you here?
								</AppText>
								<AppText
									variant="body"
									tone="secondary"
									className="mt-3"
								>
									Choose anything that feels true. You can
									change this later.
								</AppText>
								<View className="self-stretch gap-4 mt-8">
									{INTERESTS.map(interest => (
										<Card
											key={interest.key}
											tone={
												values.interests.includes(
													interest.key,
												)
													? "muted"
													: "surface"
											}
											radius="lg"
											onPress={() =>
												toggleInterest(interest.key)
											}
											accessibilityLabel={interest.label}
											className="self-stretch p-6"
										>
											<View className="flex-row items-center gap-3.5">
												<AppText variant="bodyStrong">
													{interest.label}
												</AppText>
												{values.interests.includes(
													interest.key,
												) ? (
													<HugeiconsIcon
														icon={Check}
														size={20}
														color={colors.primary}
														strokeWidth={2}
													/>
												) : null}
											</View>
										</Card>
									))}
								</View>
							</View>
						) : null}

						{step === 2 ? (
							<View className="flex-1">
								<AppText
									variant="caption"
									tone="primary"
									uppercase
									className="tracking-widest"
								>
									Step 3 of 6
								</AppText>
								<AppText variant="display" className="mt-2">
									How much time?
								</AppText>
								<AppText
									variant="body"
									tone="secondary"
									className="mt-3"
								>
									A daily practice goal, always optional.
									Short sessions count just as much.
								</AppText>
								<View className="flex-row flex-wrap gap-2 mt-8">
									{MEDITATION_DURATIONS.slice(0, 4).map(
										value => (
											<Chip
												key={value}
												label={`${value} min`}
												selected={
													values.duration === value
												}
												onPress={() =>
													form.setFieldValue(
														"duration",
														value,
													)
												}
											/>
										),
									)}
								</View>
							</View>
						) : null}

						{step === 3 ? (
							<View className="flex-1">
								<AppText
									variant="caption"
									tone="primary"
									uppercase
									className="tracking-widest"
								>
									Step 4 of 6
								</AppText>
								<AppText variant="display" className="mt-2">
									A gentle nudge?
								</AppText>
								<AppText
									variant="body"
									tone="secondary"
									className="mt-3"
								>
									Optional daily reminders, created locally on
									your device. We only ask for permission if
									you turn them on.
								</AppText>
								<Card
									tone="surface"
									radius="lg"
									className="mt-6 px-6"
								>
									<SettingRow
										label="Daily reminder"
										description="A quiet notification at your chosen time"
										switchValue={values.reminders}
										onSwitchChange={enableReminders}
									/>
									{values.reminders ? (
										<View className="flex-row flex-wrap gap-2 pb-6">
											{[
												"07:00",
												"08:00",
												"12:30",
												"18:00",
												"21:00",
											].map(time => (
												<Chip
													key={time}
													label={time}
													selected={
														values.reminderTime ===
														time
													}
													onPress={() =>
														form.setFieldValue(
															"reminderTime",
															time,
														)
													}
												/>
											))}
										</View>
									) : null}
								</Card>
								{permissionNote ? (
									<AppText
										variant="small"
										tone="danger"
										className="mt-4"
									>
										{permissionNote}
									</AppText>
								) : null}
							</View>
						) : null}

						{step === 4 ? (
							<View className="flex-1">
								<AppText
									variant="caption"
									tone="primary"
									uppercase
									className="tracking-widest"
								>
									Step 5 of 6
								</AppText>
								<AppText variant="display" className="mt-2">
									Make it comfortable
								</AppText>
								<AppText
									variant="body"
									tone="secondary"
									className="mt-3"
								>
									Choose how Breathe looks on your device.
								</AppText>
								<View className="self-stretch gap-4 mt-8">
									{THEME_CHOICES.map(option => {
										const Icon = THEME_ICONS[option.key];
										return (
											<Card
												key={option.key}
												tone={
													values.theme === option.key
														? "muted"
														: "surface"
												}
												radius="lg"
												onPress={() => {
													form.setFieldValue(
														"theme",
														option.key,
													);
													void updateSettings({
														theme: option.key,
													});
												}}
												accessibilityLabel={`${option.label} theme`}
												className="self-stretch p-6"
											>
												<View className="flex-row items-center gap-3.5">
													<HugeiconsIcon
														icon={Icon}
														size={22}
														color={colors.primary}
														strokeWidth={1.7}
													/>
													<View className="flex-1 shrink">
														<AppText variant="bodyStrong">
															{option.label}
														</AppText>
														<AppText
															variant="small"
															tone="secondary"
														>
															{option.description}
														</AppText>
													</View>
													{values.theme ===
													option.key ? (
														<HugeiconsIcon
															icon={Check}
															size={20}
															color={
																colors.primary
															}
															strokeWidth={2}
														/>
													) : null}
												</View>
											</Card>
										);
									})}
								</View>
							</View>
						) : null}

						{step === 5 ? (
							<View className="flex-1">
								<View className="overflow-hidden mb-7 bg-primary-soft rounded-4xl h-50">
									<NatureArt
										variant="leaves"
										idSuffix="ready"
									/>
								</View>
								<AppText
									variant="caption"
									tone="primary"
									uppercase
									className="tracking-widest"
								>
									Step 6 of 6
								</AppText>
								<AppText variant="display" className="mt-2">
									You are all set
								</AppText>
								<AppText
									variant="body"
									tone="secondary"
									className="mt-3"
								>
									Everything you do stays on this device.
									Begin whenever you are ready — there is no
									streak to protect and no wrong place to
									start.
								</AppText>
								<View className="flex-row items-start bg-surface-muted rounded-3xl p-6 mt-6 gap-1.5">
									<HugeiconsIcon
										icon={Bell}
										size={19}
										color={colors.primary}
										strokeWidth={1.7}
									/>
									<AppText
										variant="small"
										tone="secondary"
										className="flex-1"
									>
										{values.interests.length
											? `We will keep ${values.interests.length} ${values.interests.length === 1 ? "interest" : "interests"} in mind. `
											: ""}
										{`Daily goal: ${values.duration} min. `}
										{values.reminders
											? `Reminder at ${values.reminderTime}.`
											: "No reminders."}
									</AppText>
								</View>
							</View>
						) : null}
					</ScrollView>

					<View className="pb-4 px-6 gap-2.5">
						<AppText
							variant="caption"
							tone="muted"
							align="center"
							uppercase
							className="tracking-widest"
						>{`${step + 1} of ${STEPS.length}`}</AppText>
						{step < STEPS.length - 1 ? (
							<Button label="Continue" onPress={next} />
						) : (
							<Button
								label="Start using Breathe"
								onPress={() => void form.handleSubmit()}
								loading={busy}
							/>
						)}
					</View>
				</Screen>
			)}
		</form.Subscribe>
	);
}
