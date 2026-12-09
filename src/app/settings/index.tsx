import { BREATHING_DURATIONS, THEME_CHOICES } from "@/constants/app";
import {
  createReminder,
  listReminders,
  updateReminder,
} from "@/database/repositories/reminders";
import { exportData, resetAllData } from "@/services/data/dataService";
import {
  requestReminderPermission,
  syncReminders,
} from "@/services/notifications/reminderService";
import {
  Download01Icon as Download,
  InfoIcon as Info,
  ShieldCheckIcon as ShieldCheck,
  TrashIcon as Trash2,
} from "@hugeicons/core-free-icons";
import { Stack, router } from "expo-router";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SettingRow } from "@/components/ui/SettingRow";
import { Stepper } from "@/components/ui/Stepper";
import { useTracksQuery } from "@/data/queries";
import { useRefreshOnFocus } from "@/data/useRefreshOnFocus";
import { getDatabase } from "@/database";
import { setVolume } from "@/services/audio/audioService";
import { useAppStore } from "@/stores/appStore";
import { useColors } from "@/theme";
import { cn } from "@/utils/cn";
import { parseRepeatDays } from "@/utils/format";
import { toast } from "@backpackapp-io/react-native-toast";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { useState } from "react";
import { View } from "react-native";

export default function SettingsScreen() {
	const colors = useColors();
	const settings = useAppStore(s => s.settings);
	const updateSetting = useAppStore(s => s.updateSetting);
	const { data: tracks = [] } = useTracksQuery();
	useRefreshOnFocus();
	const [confirmClear, setConfirmClear] = useState(false);
	const [notice, setNotice] = useState<string | null>(null);
	const [busy, setBusy] = useState(false);

	const toggleReminders = async (value: boolean) => {
		if (value) {
			const granted = await requestReminderPermission();
			if (!granted) {
				setNotice(
					"Notification permission is off. Enable it in your device settings to use reminders.",
				);
				return;
			}
		}
		await updateSetting("remindersEnabled", value);
		const db = await getDatabase();
		const reminders = await listReminders(db);
		if (value && reminders.length === 0) {
			await createReminder(db, {
				title: "A moment for you",
				reminderTime: "08:00",
				repeatDays: [0, 1, 2, 3, 4, 5, 6],
				enabled: true,
			});
		} else if (!value) {
			for (const reminder of reminders) {
				await updateReminder(db, reminder.id, {
					title: reminder.title,
					reminderTime: reminder.reminder_time,
					repeatDays: parseRepeatDays(reminder.repeat_days),
					enabled: false,
				});
			}
		}
		await syncReminders();
		setNotice(
			value
				? "Reminders are on. You can fine-tune days and times in the schedule."
				: "Reminders are off.",
		);
	};

	const doExport = async () => {
		if (busy) return;
		setBusy(true);
		try {
			toast.promise(exportData(), {
				loading: "Preparing your export…",
				success: (result: Awaited<ReturnType<typeof exportData>>) =>
					result.shared
						? "Your JSON export is ready to save or share."
						: "Your JSON export was written to the app cache.",
				error: "We could not create the export. Please try again.",
			});
		} finally {
			setBusy(false);
		}
	};

	const doClear = async () => {
		setConfirmClear(false);
		toast.promise(resetAllData(), {
			loading: "Clearing your data…",
			success: "All local data cleared",
			error: "Could not clear your data",
		});
		router.replace("/");
	};

	return (
		<>
			<Stack.Screen
				options={{
					headerLargeTitleEnabled: true,
					title: "Settings",
					headerTitle: "Settings",
					headerTintColor: colors.text,
				}}
			/>

			<Screen safeTop={false} bottomInset={24}>
				<SectionHeader title="Appearance" />
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch", "p-6")}
				>
					<AppText variant="bodyStrong">Theme</AppText>
					<View className={cn("flex-row flex-wrap", "gap-2 mt-4")}>
						{THEME_CHOICES.map(theme => (
							<Chip
								key={theme.key}
								label={theme.label}
								selected={settings.theme === theme.key}
								onPress={() =>
									updateSetting("theme", theme.key)
								}
							/>
						))}
					</View>
					<View className="h-px bg-border my-3" />
					<Stepper
						label="Daily practice goal"
						value={settings.dailyGoalMinutes}
						min={1}
						max={60}
						suffix=" min"
						onChange={v => updateSetting("dailyGoalMinutes", v)}
					/>
				</Card>

				<SectionHeader title="Practice" />
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch", "p-6")}
				>
					<AppText variant="bodyStrong">
						Default breathing duration
					</AppText>
					<View
						className={cn("flex-row flex-wrap", "gap-2 mt-4 mb-2")}
					>
						{BREATHING_DURATIONS.map(value => (
							<Chip
								key={value}
								label={`${value} min`}
								selected={
									settings.defaultBreathingDuration === value
								}
								onPress={() =>
									updateSetting(
										"defaultBreathingDuration",
										value,
									)
								}
							/>
						))}
					</View>
					<SettingRow
						label="Haptic feedback"
						description="Soft cues during sessions"
						switchValue={settings.haptics}
						onSwitchChange={v => updateSetting("haptics", v)}
					/>
					<SettingRow
						label="Voice instructions"
						description="Spoken breathing cues"
						switchValue={settings.voiceInstructions}
						onSwitchChange={v =>
							updateSetting("voiceInstructions", v)
						}
					/>
				</Card>

				<SectionHeader title="Audio" />
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch", "p-6")}
				>
					<SettingRow
						label="Background ambience"
						description="Play a soft sound during sessions"
						switchValue={settings.ambience}
						onSwitchChange={v => updateSetting("ambience", v)}
					/>
					<Stepper
						label="Volume"
						value={Math.round(settings.volume * 100)}
						min={0}
						max={100}
						step={10}
						suffix="%"
						onChange={v => {
							void setVolume(v / 100);
							void updateSetting("volume", v / 100);
						}}
					/>
					<AppText variant="bodyStrong" className="mt-4">
						Default ambient sound
					</AppText>
					<View className="flex-row flex-wrap gap-2 mt-4">
						{tracks.map(track => (
							<Chip
								key={track.slug}
								label={track.title}
								selected={
									settings.defaultAmbientSound ===
									track.asset_path
								}
								onPress={() =>
									updateSetting(
										"defaultAmbientSound",
										track.asset_path,
									)
								}
							/>
						))}
					</View>
				</Card>

				<SectionHeader
					title="Reminders"
					subtitle="Local notifications only"
				/>
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch", "px-6")}
				>
					<SettingRow
						label="Practice reminders"
						description="Permission is only requested when you enable this"
						switchValue={settings.remindersEnabled}
						onSwitchChange={toggleReminders}
					/>
					<SettingRow
						label="Reminder schedule"
						description="Choose days and times"
						onPress={() => router.push("/settings/reminders")}
					/>
				</Card>

				<SectionHeader title="Your data" />
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch", "px-6")}
				>
					<SettingRow
						label="Export data"
						description="Save a JSON copy of your local data"
						onPress={doExport}
					/>
					<SettingRow
						label="Clear application data"
						description="Remove all entries, sessions and settings"
						onPress={() => setConfirmClear(true)}
						destructive
					/>
				</Card>
				{notice ? (
					<Card
						tone="muted"
						radius="lg"
						className={cn("self-stretch", "p-6")}
					>
						<AppText variant="small" tone="secondary">
							{notice}
						</AppText>
					</Card>
				) : null}
				<Button
					label="Export as JSON"
					icon={Download}
					variant="soft"
					onPress={doExport}
					loading={busy}
					className="mt-4"
				/>

				<SectionHeader title="Privacy" />
				<Card
					tone="soft"
					radius="lg"
					className={cn("self-stretch", "p-6 gap-2")}
				>
					<View className="flex-row items-center" style={{ gap: 10 }}>
						<HugeiconsIcon
							icon={ShieldCheck}
							size={20}
							color={colors.primary}
							strokeWidth={1.7}
						/>
						<AppText variant="bodyStrong">
							Private by design
						</AppText>
					</View>
					<AppText variant="small" tone="secondary">
						Breathe has no account, no backend and no network
						features. Your journal, moods, sessions and preferences
						live only in a local database on this device.
						Notifications are created locally and never sent
						anywhere.
					</AppText>
				</Card>

				<SectionHeader title="About Breathe" />
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch", "p-6 gap-2")}
				>
					<View className="flex-row items-center" style={{ gap: 10 }}>
						<HugeiconsIcon
							icon={Info}
							size={20}
							color={colors.primary}
							strokeWidth={1.7}
						/>
						<AppText variant="bodyStrong">
							Breathe · version 1.0.0
						</AppText>
					</View>
					<AppText variant="small" tone="secondary">
						Built for calm, offline-first wellbeing. Ambient audio
						is original and bundled with the app; guided audio is
						clearly marked as placeholder content during
						development.
					</AppText>
					<AppText variant="small" tone="muted" className="mt-2">
						Breathing exercises are for general wellbeing and are
						not medical treatment.
					</AppText>
				</Card>

				<Button
					label="Back to today"
					variant="ghost"
					onPress={() => router.back()}
					className="mt-8"
				/>
				<View
					className="flex-row items-center justify-center mt-4"
					style={{ gap: 6 }}
				>
					<HugeiconsIcon
						icon={Trash2}
						size={14}
						color={colors.textMuted}
						strokeWidth={1.6}
					/>
					<AppText
						variant="caption"
						tone="muted"
						uppercase={false}
						className="tracking-normal"
					>
						Clearing data cannot be undone
					</AppText>
				</View>
			</Screen>

			<ConfirmDialog
				visible={confirmClear}
				title="Clear all your data?"
				message="This removes journal entries, mood check-ins, sessions, achievements, reminders and settings from this device. Built-in exercises and meditations remain. Export first if you want a copy."
				confirmLabel="Clear everything"
				destructive
				onConfirm={doClear}
				onCancel={() => setConfirmClear(false)}
			/>
		</>
	);
}
