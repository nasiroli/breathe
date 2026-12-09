import { router } from "expo-router";
import type { LucideIcon } from "lucide-react-native";
import {
    ArrowLeft,
    Bell,
    Check,
    Moon,
    Smartphone,
    Sprout,
    Sun,
    Waves,
} from "lucide-react-native";
import { useState } from "react";
import { Pressable, View } from "react-native";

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
import { cn } from "@/utils/cn";

const STEPS = ["Welcome", "Interests", "Time", "Reminders", "Theme", "Ready"];
const THEME_ICONS: Record<ThemeMode, LucideIcon> = {
	system: Smartphone,
	forest: Sprout,
	night: Moon,
	sand: Sun,
	ocean: Waves,
};

export default function OnboardingScreen() {
	const colors = useColors();
	const updateSettings = useAppStore(s => s.updateSettings);
	const currentTheme = useAppStore(s => s.settings.theme);
	const [step, setStep] = useState(0);
	const [interests, setInterests] = useState<string[]>([]);
	const [duration, setDuration] = useState(10);
	const [reminders, setReminders] = useState(false);
	const [reminderTime, setReminderTime] = useState("08:00");
	const [theme, setTheme] = useState<ThemeMode>(currentTheme);
	const [busy, setBusy] = useState(false);
	const [permissionNote, setPermissionNote] = useState<string | null>(null);

	const toggleInterest = (key: string) =>
		setInterests(prev =>
			prev.includes(key) ? prev.filter(i => i !== key) : [...prev, key],
		);

	const next = () => setStep(s => Math.min(STEPS.length - 1, s + 1));
	const back = () => setStep(s => Math.max(0, s - 1));

	const enableReminders = async (value: boolean) => {
		setReminders(value);
		setPermissionNote(null);
		if (value) {
			const granted = await requestReminderPermission();
			if (!granted) {
				setReminders(false);
				setPermissionNote(
					"Notifications are turned off in your device settings. You can enable them later in Settings.",
				);
			}
		}
	};

	const finish = async (skipped: boolean) => {
		if (busy) return;
		setBusy(true);
		await updateSettings({
			onboardingCompleted: true,
			onboardingSkipped: skipped,
			...(skipped
				? {}
				: {
						interests,
						preferredDuration: duration,
						dailyGoalMinutes: duration,
						defaultBreathingDuration: Math.min(
							15,
							Math.max(2, Math.round(duration / 2)),
						),
						theme,
						remindersEnabled: reminders,
					}),
		});
		if (!skipped && reminders) {
			const db = await getDatabase();
			await createReminder(db, {
				title: "A moment for you",
				reminderTime,
				repeatDays: [0, 1, 2, 3, 4, 5, 6],
				enabled: true,
			});
			await syncReminders();
		}
		router.replace("/(tabs)");
	};

	return (
		<Screen scroll={false} className="px-0">
			<View
				className={cn("flex-row items-center justify-between", "px-6")}
			>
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
					onPress={() => finish(true)}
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

			<View className={cn("flex-row mt-5", "px-6 gap-2")}>
				{STEPS.map((name, index) => (
					<View
						key={name}
						className="rounded-full"
						style={{
							height: 5,
							backgroundColor:
								index <= step
									? colors.primary
									: colors.surfaceMuted,
							flex: index === step ? 2.4 : 1,
						}}
					/>
				))}
			</View>

			<View className={cn("flex-1 pt-9", "px-6")}>
				{step === 0 ? (
					<View className="flex-1">
						<View
							className={cn(
								"overflow-hidden mb-7",
								"bg-primary-soft rounded-4xl",
							)}
							style={{ height: 220 }}
						>
							<NatureArt variant="hills" idSuffix="welcome" />
						</View>
						<AppText
							variant="caption"
							tone="primary"
							uppercase
							className="tracking-[1.4px]"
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
							A private, offline space for breathing, meditation,
							sleep and gentle reflection. No account, no pressure
							— just a little room to feel better.
						</AppText>
					</View>
				) : null}

				{step === 1 ? (
					<View className="flex-1">
						<AppText
							variant="caption"
							tone="primary"
							uppercase
							className="tracking-[1.4px]"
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
							Choose anything that feels true. You can change this
							later.
						</AppText>
						<View className={cn("self-stretch", "gap-4 mt-8")}>
							{INTERESTS.map(interest => (
								<Card
									key={interest.key}
									tone={
										interests.includes(interest.key)
											? "muted"
											: "surface"
									}
									radius="lg"
									onPress={() => toggleInterest(interest.key)}
									accessibilityLabel={interest.label}
									className={cn("self-stretch", "p-6")}
								>
									<View
										className="flex-row items-center"
										style={{ gap: 14 }}
									>
										<AppText variant="bodyStrong">
											{interest.label}
										</AppText>
										{interests.includes(interest.key) ? (
											<Check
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
							className="tracking-[1.4px]"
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
							A daily practice goal, always optional. Short
							sessions count just as much.
						</AppText>
						<View
							className={cn("flex-row flex-wrap", "gap-2 mt-8")}
						>
							{MEDITATION_DURATIONS.slice(0, 4).map(value => (
								<Chip
									key={value}
									label={`${value} min`}
									selected={duration === value}
									onPress={() => setDuration(value)}
								/>
							))}
						</View>
					</View>
				) : null}

				{step === 3 ? (
					<View className="flex-1">
						<AppText
							variant="caption"
							tone="primary"
							uppercase
							className="tracking-[1.4px]"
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
							Optional daily reminders, created locally on your
							device. We only ask for permission if you turn them
							on.
						</AppText>
						<Card
							tone="surface"
							radius="lg"
							className={cn("mt-6", "px-6")}
						>
							<SettingRow
								label="Daily reminder"
								description="A quiet notification at your chosen time"
								switchValue={reminders}
								onSwitchChange={enableReminders}
							/>
							{reminders ? (
								<View
									className={cn(
										"flex-row flex-wrap",
										"gap-2 pb-6",
									)}
								>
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
											selected={reminderTime === time}
											onPress={() =>
												setReminderTime(time)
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
							className="tracking-[1.4px]"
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
						<View className={cn("self-stretch", "gap-4 mt-8")}>
							{THEME_CHOICES.map(option => {
								const Icon = THEME_ICONS[option.key];
								return (
									<Card
										key={option.key}
										tone={
											theme === option.key
												? "muted"
												: "surface"
										}
										radius="lg"
										onPress={() => {
											setTheme(option.key);
											void updateSettings({
												theme: option.key,
											});
										}}
										accessibilityLabel={`${option.label} theme`}
										className={cn("self-stretch", "p-6")}
									>
										<View
											className="flex-row items-center"
											style={{ gap: 14 }}
										>
											<Icon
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
											{theme === option.key ? (
												<Check
													size={20}
													color={colors.primary}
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
						<View
							className={cn(
								"overflow-hidden mb-7",
								"bg-primary-soft rounded-4xl",
							)}
							style={{ height: 200 }}
						>
							<NatureArt variant="leaves" idSuffix="ready" />
						</View>
						<AppText
							variant="caption"
							tone="primary"
							uppercase
							className="tracking-[1.4px]"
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
							Everything you do stays on this device. Begin
							whenever you are ready — there is no streak to
							protect and no wrong place to start.
						</AppText>
						<View
							className={cn(
								"flex-row items-start",
								"bg-surface-muted rounded-3xl p-6 mt-6",
							)}
							style={{ gap: 6 }}
						>
							<Bell
								size={19}
								color={colors.primary}
								strokeWidth={1.7}
							/>
							<AppText
								variant="small"
								tone="secondary"
								className="flex-1"
							>
								{interests.length
									? `We will keep ${interests.length} ${interests.length === 1 ? "interest" : "interests"} in mind. `
									: ""}
								{`Daily goal: ${duration} min. `}
								{reminders
									? `Reminder at ${reminderTime}.`
									: "No reminders."}
							</AppText>
						</View>
					</View>
				) : null}
			</View>

			<View className={cn("pb-4", "px-6")} style={{ gap: 10 }}>
				<AppText
					variant="caption"
					tone="muted"
					align="center"
					uppercase
					className=""
					style={{ letterSpacing: 1 }}
				>{`${step + 1} of ${STEPS.length}`}</AppText>
				{step < STEPS.length - 1 ? (
					<Button label="Continue" onPress={next} />
				) : (
					<Button
						label="Start using Breathe"
						onPress={() => finish(false)}
						loading={busy}
					/>
				)}
			</View>
		</Screen>
	);
}
