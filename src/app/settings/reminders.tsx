import { router } from "expo-router";
import { Bell, Plus, Trash2 } from "lucide-react-native";
import { useEffect, useState } from "react";
import { TextInput, View } from "react-native";

import { Header } from "@/components/navigation/Header";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { Stepper } from "@/components/ui/Stepper";
import { getDatabase } from "@/database";
import {
    createReminder,
    deleteReminder,
    listReminders,
    updateReminder,
    type ReminderInput,
} from "@/database/repositories/reminders";
import { useLocalData } from "@/hooks/useLocalData";
import {
    requestReminderPermission,
    syncReminders,
} from "@/services/notifications/reminderService";
import { useAppStore } from "@/stores/appStore";
import { useColors } from "@/theme";
import type { Reminder } from "@/types";
import { cn } from "@/utils/cn";
import { formatTime, parseRepeatDays, parseTime } from "@/utils/format";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function RemindersScreen() {
	const colors = useColors();
	const updateSetting = useAppStore(s => s.updateSetting);
	const { data: reminders, refresh } = useLocalData<Reminder[]>(
		async () => listReminders(await getDatabase()),
		[],
	);
	const [sheetOpen, setSheetOpen] = useState(false);
	const [editing, setEditing] = useState<Reminder | null>(null);
	const [title, setTitle] = useState("A moment for you");
	const [hour, setHour] = useState(8);
	const [minute, setMinute] = useState(0);
	const [days, setDays] = useState<number[]>([0, 1, 2, 3, 4, 5, 6]);
	const [deleteId, setDeleteId] = useState<number | null>(null);
	const [notice, setNotice] = useState<string | null>(null);

	const openSheet = (reminder: Reminder | null) => {
		setEditing(reminder);
		setTitle(reminder?.title ?? "A moment for you");
		const time = parseTime(reminder?.reminder_time ?? "08:00");
		setHour(time.hour);
		setMinute(time.minute);
		setDays(
			reminder
				? parseRepeatDays(reminder.repeat_days)
				: [0, 1, 2, 3, 4, 5, 6],
		);
		setSheetOpen(true);
	};

	const toggleDay = (day: number) =>
		setDays(prev =>
			prev.includes(day)
				? prev.filter(d => d !== day)
				: [...prev, day].sort(),
		);

	const save = async () => {
		if (days.length === 0) {
			setNotice("Choose at least one day for the reminder.");
			return;
		}
		const granted = await requestReminderPermission();
		if (!granted) {
			setNotice(
				"Notification permission is off in your device settings.",
			);
			return;
		}
		const input: ReminderInput = {
			title: title.trim() || "A moment for you",
			reminderTime: `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}`,
			repeatDays: days,
			enabled: editing ? !!editing.enabled : true,
		};
		const db = await getDatabase();
		if (editing) await updateReminder(db, editing.id, input);
		else await createReminder(db, input);
		await updateSetting("remindersEnabled", true);
		await syncReminders();
		await refresh();
		setNotice(null);
		setSheetOpen(false);
	};

	const toggleEnabled = async (reminder: Reminder, value: boolean) => {
		if (value) {
			const granted = await requestReminderPermission();
			if (!granted) {
				setNotice(
					"Notification permission is off in your device settings.",
				);
				return;
			}
		}
		await updateReminder(await getDatabase(), reminder.id, {
			title: reminder.title,
			reminderTime: reminder.reminder_time,
			repeatDays: parseRepeatDays(reminder.repeat_days),
			enabled: value,
		});
		await syncReminders();
		await refresh();
	};

	const remove = async () => {
		if (deleteId === null) return;
		await deleteReminder(await getDatabase(), deleteId);
		await syncReminders();
		setDeleteId(null);
		await refresh();
	};

	// Keep the settings toggle in sync with the actual schedule.
	useEffect(() => {
		if (
			reminders.length === 0 &&
			useAppStore.getState().settings.remindersEnabled
		) {
			void updateSetting("remindersEnabled", false);
		}
	}, [reminders, updateSetting]);

	return (
		<>
			<Header title="Reminder schedule" />
			<Screen safeTop={false} bottomInset={24}>
				<AppText variant="heading">A gentle nudge</AppText>
				<AppText variant="body" tone="secondary" className="mt-2">
					Reminders are local notifications. Nothing is sent to a
					server, and permission is only requested when you turn them
					on.
				</AppText>

				{notice ? (
					<Card tone="soft" radius="lg" className={cn("mt-4", "p-6")}>
						<AppText variant="small" tone="secondary">
							{notice}
						</AppText>
					</Card>
				) : null}

				<SectionHeader title="Your reminders" />
				{reminders.length === 0 ? (
					<EmptyState
						icon={Bell}
						title="No reminders yet"
						message="Add a time that feels kind to you. You can always turn them off."
						actionLabel="Add a reminder"
						onAction={() => openSheet(null)}
					/>
				) : (
					reminders.map(reminder => {
						const time = parseTime(reminder.reminder_time);
						const repeat = parseRepeatDays(reminder.repeat_days);
						return (
							<Card
								key={reminder.id}
								tone="surface"
								radius="lg"
								className={cn("self-stretch mb-3", "p-6")}
							>
								<View className="flex-row items-center justify-between">
									<View className="shrink">
										<AppText variant="subtitle">
											{formatTime(time.hour, time.minute)}
										</AppText>
										<AppText
											variant="small"
											tone="secondary"
										>
											{reminder.title}
										</AppText>
									</View>
									<View
										className={cn("px-3", "rounded-full")}
										style={{
											paddingVertical: 6,
											backgroundColor: reminder.enabled
												? colors.primarySoft
												: colors.surfaceMuted,
										}}
									>
										<AppText
											variant="caption"
											tone={
												reminder.enabled
													? "primary"
													: "muted"
											}
											uppercase={false}
											className="tracking-normal"
										>
											{reminder.enabled ? "On" : "Off"}
										</AppText>
									</View>
								</View>
								<AppText
									variant="caption"
									tone="muted"
									uppercase={false}
									className="tracking-normal mt-2"
								>
									{repeat.length === 7
										? "Every day"
										: repeat
												.map(d => DAY_LABELS[d])
												.join(", ")}
								</AppText>
								<View
									className={cn(
										"flex-row items-center",
										"gap-2 mt-4",
									)}
								>
									<Button
										label="Edit"
										variant="soft"
										size="md"
										fullWidth={false}
										onPress={() => openSheet(reminder)}
										style={{ paddingHorizontal: 22 }}
									/>
									<IconButton
										icon={Trash2}
										label={`Delete ${reminder.title}`}
										onPress={() => setDeleteId(reminder.id)}
										tone="soft"
										iconSize={17}
									/>
									<View className="flex-1" />
									<Button
										label={
											reminder.enabled
												? "Turn off"
												: "Turn on"
										}
										variant="ghost"
										size="md"
										fullWidth={false}
										onPress={() =>
											toggleEnabled(
												reminder,
												!reminder.enabled,
											)
										}
										className="px-3"
									/>
								</View>
							</Card>
						);
					})
				)}

				<Button
					label="Add a reminder"
					icon={Plus}
					onPress={() => openSheet(null)}
					className="mt-4"
				/>
				<Button
					label="Done"
					variant="ghost"
					onPress={() => router.back()}
				/>
			</Screen>

			<Sheet
				visible={sheetOpen}
				title={editing ? "Edit reminder" : "New reminder"}
				subtitle="Choose a time and the days that suit you"
				onClose={() => setSheetOpen(false)}
			>
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch mb-3", "p-6")}
				>
					<AppText variant="bodyStrong">Reminder title</AppText>
					<TextInput
						value={title}
						onChangeText={setTitle}
						placeholder="A moment for you"
						placeholderTextColor={colors.textMuted}
						accessibilityLabel="Reminder title"
						maxLength={60}
						className={cn(
							"text-[15px]",
							"bg-primary-soft rounded-[18px] mt-2",
						)}
						style={{ padding: 14, color: colors.text }}
					/>
					<View className="mt-4">
						<Stepper
							label="Hour"
							value={hour}
							min={0}
							max={23}
							onChange={setHour}
						/>
						<Stepper
							label="Minute"
							value={minute}
							min={0}
							max={55}
							step={5}
							onChange={setMinute}
						/>
					</View>
				</Card>
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch mb-3", "p-6")}
				>
					<AppText variant="bodyStrong">Repeat on</AppText>
					<View className={cn("flex-row flex-wrap", "gap-2 mt-4")}>
						{DAY_LABELS.map((label, index) => (
							<Chip
								key={label}
								label={label}
								selected={days.includes(index)}
								onPress={() => toggleDay(index)}
							/>
						))}
					</View>
				</Card>
				<Button label="Save reminder" onPress={save} className="mt-6" />
			</Sheet>

			<ConfirmDialog
				visible={deleteId !== null}
				title="Delete this reminder?"
				message="The scheduled notification will be removed from your device."
				confirmLabel="Delete"
				destructive
				onConfirm={remove}
				onCancel={() => setDeleteId(null)}
			/>
		</>
	);
}
