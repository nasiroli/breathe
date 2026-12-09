import { GRATITUDE_PROMPTS, REFLECTION_PROMPTS } from "@/constants/app";
import type { JournalEntry, Mood, Session } from "@/types";
import {
    Link02Icon as Link2,
    LockKeyholeIcon as LockKeyhole,
} from "@hugeicons/core-free-icons";
import { router, useLocalSearchParams } from "expo-router";
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    TextInput,
    View,
} from "react-native";

import { MoodSelector } from "@/components/journal/MoodSelector";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { LoadingState } from "@/components/ui/LoadingState";
import { useSaveJournalEntryMutation } from "@/data/mutations";
import { useJournalEditorQuery } from "@/data/queries";
import type { JournalInput } from "@/database/repositories/journal";
import { useColors } from "@/theme";
import { friendlyDate } from "@/utils/format";
import { toast } from "@backpackapp-io/react-native-toast";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { useForm } from "@tanstack/react-form";

export default function JournalEditorScreen() {
	const params = useLocalSearchParams<{ entryId?: string }>();
	const entryId = params.entryId ? Number(params.entryId) : null;
	const { data, isPending } = useJournalEditorQuery(entryId);

	return (
		<>
			{isPending ? (
				<LoadingState message="Opening your entry…" />
			) : (
				<JournalForm
					entryId={entryId}
					entry={data?.entry ?? null}
					sessions={data?.sessions ?? []}
				/>
			)}
		</>
	);
}

function JournalForm({
	entryId,
	entry,
	sessions,
}: {
	entryId: number | null;
	entry: JournalEntry | null;
	sessions: Session[];
}) {
	const colors = useColors();
	const saveEntry = useSaveJournalEntryMutation();

	const form = useForm({
		defaultValues: {
			title: entry?.title ?? "",
			content: entry?.content ?? "",
			mood: entry?.mood ?? (null as Mood | null),
			gratitude: entry?.gratitude ?? "",
			reflection: entry?.reflection ?? "",
			sessionId: entry?.session_id ?? (null as number | null),
		},
		validators: {
			onSubmit: ({ value }) =>
				!value.title.trim() && !value.content.trim()
					? "Add a title or a few words before saving."
					: undefined,
		},
		onSubmit: async ({ value }) => {
			const input: JournalInput = {
				title: value.title.trim() || "A note to myself",
				content: value.content.trim(),
				mood: value.mood,
				gratitude: value.gratitude.trim() || null,
				reflection: value.reflection.trim() || null,
				sessionId: value.sessionId,
			};
			const id = toast.promise(
				saveEntry.mutateAsync({ id: entryId, input }),
				{
					loading: "Saving your note…",
					success: entryId ? "Changes saved" : "Entry saved",
					error: "We could not save your entry. Please try again.",
				},
			);
			router.replace({
				pathname: "/journal/[entryId]",
				params: { entryId: String(id) },
			});
		},
	});

	const gratitudePrompt =
		GRATITUDE_PROMPTS[new Date().getDate() % GRATITUDE_PROMPTS.length];
	const reflectionPrompt =
		REFLECTION_PROMPTS[new Date().getDate() % REFLECTION_PROMPTS.length];

	return (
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
				<AppText variant="heading">
					{entryId ? "Edit your note" : "A note to yourself"}
				</AppText>
				<AppText variant="body" tone="secondary" className="mt-2">
					Write freely. Nothing leaves this device.
				</AppText>

				<Card tone="surface" radius="lg" className="mt-5 p-6">
					<AppText variant="bodyStrong">Title</AppText>
					<form.Field name="title">
						{field => (
							<TextInput
								value={field.state.value}
								onChangeText={field.handleChange}
								onBlur={field.handleBlur}
								placeholder="Give this moment a name"
								placeholderTextColor={colors.textMuted}
								accessibilityLabel="Entry title"
								maxLength={100}
								className="text-base bg-surface-soft rounded-2xl mt-2 p-3.5 text-foreground"
							/>
						)}
					</form.Field>
					<AppText variant="bodyStrong" className="mt-6">
						Your thoughts
					</AppText>
					<form.Field name="content">
						{field => (
							<TextInput
								value={field.state.value}
								onChangeText={field.handleChange}
								onBlur={field.handleBlur}
								placeholder="What is on your mind?"
								placeholderTextColor={colors.textMuted}
								accessibilityLabel="Entry content"
								multiline
								className="px-3.5 py-3 text-base min-h-18 rounded-2xl text-foreground bg-surface-soft mt-2"
								style={{ textAlignVertical: "top" }}
							/>
						)}
					</form.Field>
				</Card>

				<Card tone="surface" radius="lg" className="mt-5 p-6">
					<AppText variant="bodyStrong">Mood for this entry</AppText>
					<form.Field name="mood">
						{field => (
							<View className="mt-6">
								<MoodSelector
									value={field.state.value}
									onChange={field.handleChange}
									compact
								/>
							</View>
						)}
					</form.Field>
				</Card>

				<Card tone="soft" radius="lg" className="mt-5 p-6">
					<AppText variant="bodyStrong">Gratitude</AppText>
					<AppText variant="small" tone="secondary" className="mt-1">
						{gratitudePrompt}
					</AppText>
					<form.Field name="gratitude">
						{field => (
							<TextInput
								value={field.state.value}
								onChangeText={field.handleChange}
								onBlur={field.handleBlur}
								placeholder="Your answer (optional)"
								placeholderTextColor={colors.textMuted}
								accessibilityLabel="Gratitude answer"
								multiline
								className="p-3.5 text-base min-h-17 rounded-2xl text-foreground bg-surface mt-2"
								style={{ textAlignVertical: "top" }}
							/>
						)}
					</form.Field>
					<AppText variant="bodyStrong" className="mt-6">
						Reflection
					</AppText>
					<AppText variant="small" tone="secondary" className="mt-1">
						{reflectionPrompt}
					</AppText>
					<form.Field name="reflection">
						{field => (
							<TextInput
								value={field.state.value}
								onChangeText={field.handleChange}
								onBlur={field.handleBlur}
								placeholder="Your answer (optional)"
								placeholderTextColor={colors.textMuted}
								accessibilityLabel="Reflection answer"
								multiline
								className="p-3.5 text-base min-h-17 rounded-2xl text-foreground bg-surface mt-2"
								style={{ textAlignVertical: "top" }}
							/>
						)}
					</form.Field>
				</Card>

				{sessions.length ? (
					<Card tone="surface" radius="lg" className="mt-5 p-6">
						<View className="flex-row items-center gap-2">
							<HugeiconsIcon
								icon={Link2}
								size={18}
								color={colors.primary}
								strokeWidth={1.7}
							/>
							<AppText variant="bodyStrong" className="shrink">
								Link to a session (optional)
							</AppText>
						</View>
						<form.Field name="sessionId">
							{field => (
								<View className="flex-row flex-wrap gap-2 mt-4">
									<Chip
										label="None"
										selected={field.state.value === null}
										onPress={() => field.handleChange(null)}
									/>
									{sessions.map(session => (
										<Chip
											key={session.id}
											label={`${session.title} · ${friendlyDate(session.started_at)}`}
											selected={
												field.state.value === session.id
											}
											onPress={() =>
												field.handleChange(session.id)
											}
										/>
									))}
								</View>
							)}
						</form.Field>
					</Card>
				) : null}

				<View className="flex-row items-center mt-6 gap-1.5">
					<HugeiconsIcon
						icon={LockKeyhole}
						size={15}
						color={colors.textMuted}
						strokeWidth={1.7}
					/>
					<AppText
						variant="caption"
						tone="muted"
						uppercase={false}
						className="tracking-normal"
					>
						Saved locally on your device only.
					</AppText>
				</View>

				<form.Subscribe selector={state => state.errors}>
					{errors =>
						errors.length ? (
							<AppText
								variant="small"
								tone="danger"
								className="mt-4"
							>
								{errors.map(error => String(error)).join(" ")}
							</AppText>
						) : null
					}
				</form.Subscribe>
				<form.Subscribe selector={state => state.isSubmitting}>
					{isSubmitting => (
						<Button
							label={entryId ? "Save changes" : "Save entry"}
							onPress={() => void form.handleSubmit()}
							loading={isSubmitting || saveEntry.isPending}
							className="mt-6"
						/>
					)}
				</form.Subscribe>
				<Button
					label="Cancel"
					variant="ghost"
					size="md"
					onPress={() => router.back()}
				/>
			</ScrollView>
		</KeyboardAvoidingView>
	);
}
