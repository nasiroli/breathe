import {
	BellIcon as Bell,
	PlusIcon as Plus,
	TrashIcon as Trash2,
} from "@hugeicons/core-free-icons";
import { TextInput, View } from "react-native";
import { formatTime, parseRepeatDays, parseTime } from "@/utils/format";
import {
	useDeleteReminderMutation,
	useSaveReminderMutation,
	useToggleReminderMutation,
} from "@/data/mutations";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import type { Reminder } from "@/types";
import type { ReminderInput } from "@/database/repositories/reminders";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { Sheet } from "@/components/ui/Sheet";
import { Stepper } from "@/components/ui/Stepper";
import { cn } from "@/utils/cn";
import { requestReminderPermission } from "@/services/notifications/reminderService";
import { router } from "expo-router";
import { toast } from "@backpackapp-io/react-native-toast";
import { useColors } from "@/theme";
import { useForm } from "@tanstack/react-form";
import { useRefreshOnFocus } from "@/data/useRefreshOnFocus";
import { useRemindersQuery } from "@/data/queries";
import { useState } from "react";

const DAY_LABELS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function RemindersScreen() {
	const { data: reminders = [] } = useRemindersQuery();
	useRefreshOnFocus();
	const toggleReminder = useToggleReminderMutation();
	const deleteReminder = useDeleteReminderMutation();
	const [sheetOpen, setSheetOpen] = useState(false);
	const [editing, setEditing] = useState<Reminder | null>(null);
	const [deleteId, setDeleteId] = useState<number | null>(null);

	const openSheet = (reminder: Reminder | null) => {
		setEditing(reminder);
		setSheetOpen(true);
	};

	const toggleEnabled = async (reminder: Reminder, value: boolean) => {
		if (value) {
			const granted = await requestReminderPermission();
			if (!granted) {
				toast.error(
					"Notification permission is off in your device settings.",
				);
				return;
			}
		}
		const input: ReminderInput = {
			title: reminder.title,
			reminderTime: reminder.reminder_time,
			repeatDays: parseRepeatDays(reminder.repeat_days),
			enabled: value,
		};

		toast.promise(toggleReminder.mutateAsync({ id: reminder.id, input }), {
			loading: "Updating your reminder…",
			success: value ? "Reminder turned on" : "Reminder turned off",
			error: "Could not update this reminder",
		});
	};

	const remove = async () => {
		if (deleteId === null) return;
		toast.promise(deleteReminder.mutateAsync(deleteId), {
			loading: "Removing your reminder…",
			success: "Reminder deleted",
			error: "Could not delete this reminder",
		});
		setDeleteId(null);
	};

	return (
		<>
			<Screen safeTop={false} bottomInset={24}>
				<AppText variant="heading">A gentle nudge</AppText>
				<AppText variant="body" tone="secondary" className="mt-2">
					Reminders are local notifications. Nothing is sent to a
					server, and permission is only requested when you turn them
					on.
				</AppText>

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
								className="self-stretch mb-3 p-6"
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
										className={cn(
											"px-3 py-1.5 rounded-full",
											reminder.enabled
												? "bg-primary-soft"
												: "bg-surface-muted",
										)}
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
								<View className="flex-row items-center gap-2 mt-4">
									<Button
										label="Edit"
										variant="soft"
										size="md"
										fullWidth={false}
										onPress={() => openSheet(reminder)}
										className="px-5"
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
											void toggleEnabled(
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
				{sheetOpen ? (
					<ReminderForm
						key={editing?.id ?? "new"}
						editing={editing}
						onSaved={() => setSheetOpen(false)}
					/>
				) : null}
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

function ReminderForm({
	editing,
	onSaved,
}: {
	editing: Reminder | null;
	onSaved: () => void;
}) {
	const colors = useColors();
	const saveReminder = useSaveReminderMutation();
	const initialTime = parseTime(editing?.reminder_time ?? "08:00");

	const form = useForm({
		defaultValues: {
			title: editing?.title ?? "A moment for you",
			hour: initialTime.hour,
			minute: initialTime.minute,
			days: editing
				? parseRepeatDays(editing.repeat_days)
				: [0, 1, 2, 3, 4, 5, 6],
		},
		validators: {
			onSubmit: ({ value }) =>
				value.days.length === 0
					? "Choose at least one day for the reminder."
					: undefined,
		},
		onSubmit: async ({ value }) => {
			const granted = await requestReminderPermission();
			if (!granted) {
				toast.error(
					"Notification permission is off in your device settings.",
				);
				return;
			}
			const input: ReminderInput = {
				title: value.title.trim() || "A moment for you",
				reminderTime: `${String(value.hour).padStart(2, "0")}:${String(
					value.minute,
				).padStart(2, "0")}`,
				repeatDays: value.days,
				enabled: editing ? !!editing.enabled : true,
			};
			toast.promise(
				saveReminder.mutateAsync({ id: editing?.id ?? null, input }),
				{
					loading: "Saving your reminder…",
					success: editing ? "Reminder updated" : "Reminder added",
					error: "Could not save this reminder",
				},
			);
			onSaved();
		},
	});

	return (
		<>
			<Card tone="surface" radius="lg" className="self-stretch mb-3 p-6">
				<AppText variant="bodyStrong">Reminder title</AppText>
				<form.Field name="title">
					{field => (
						<TextInput
							value={field.state.value}
							onChangeText={field.handleChange}
							onBlur={field.handleBlur}
							placeholder="A moment for you"
							placeholderTextColor={colors.textMuted}
							accessibilityLabel="Reminder title"
							maxLength={60}
							className="text-base bg-primary-soft rounded-2xl mt-2 p-3.5 text-foreground"
						/>
					)}
				</form.Field>
				<View className="mt-4">
					<form.Field name="hour">
						{field => (
							<Stepper
								label="Hour"
								value={field.state.value}
								min={0}
								max={23}
								onChange={field.handleChange}
							/>
						)}
					</form.Field>
					<form.Field name="minute">
						{field => (
							<Stepper
								label="Minute"
								value={field.state.value}
								min={0}
								max={55}
								step={5}
								onChange={field.handleChange}
							/>
						)}
					</form.Field>
				</View>
			</Card>
			<Card tone="surface" radius="lg" className="self-stretch mb-3 p-6">
				<AppText variant="bodyStrong">Repeat on</AppText>
				<form.Field name="days">
					{field => (
						<View className="flex-row flex-wrap gap-2 mt-4">
							{DAY_LABELS.map((label, index) => (
								<Chip
									key={label}
									label={label}
									selected={field.state.value.includes(index)}
									onPress={() =>
										field.handleChange(
											field.state.value.includes(index)
												? field.state.value.filter(
														d => d !== index,
													)
												: [
														...field.state.value,
														index,
													].sort((a, b) => a - b),
										)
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
						<AppText variant="small" tone="danger" className="mb-3">
							{errors.map(error => String(error)).join(" ")}
						</AppText>
					) : null
				}
			</form.Subscribe>
			<form.Subscribe selector={state => state.isSubmitting}>
				{isSubmitting => (
					<Button
						label="Save reminder"
						onPress={() => void form.handleSubmit()}
						loading={isSubmitting || saveReminder.isPending}
						className="mt-6"
					/>
				)}
			</form.Subscribe>
		</>
	);
}
