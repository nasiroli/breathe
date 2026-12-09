import { router, useLocalSearchParams } from "expo-router";
import { Link2, LockKeyhole } from "lucide-react-native";
import { useEffect, useState } from "react";
import {
	KeyboardAvoidingView,
	Platform,
	ScrollView,
	TextInput,
	View,
} from "react-native";

import { MoodSelector } from "@/components/journal/MoodSelector";
import { Header } from "@/components/navigation/Header";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { GRATITUDE_PROMPTS, REFLECTION_PROMPTS } from "@/constants/app";
import { getDatabase } from "@/database";
import {
	createJournalEntry,
	getJournalEntry,
	updateJournalEntry,
	type JournalInput,
} from "@/database/repositories/journal";
import { getRecentSessions } from "@/database/repositories/sessions";
import { useTheme } from "@/theme";
import type { Mood, Session } from "@/types";
import { cn } from "@/utils/cn";
import { friendlyDate } from "@/utils/format";

export default function JournalEditorScreen() {
	const params = useLocalSearchParams<{ entryId?: string }>();
	const entryId = params.entryId ? Number(params.entryId) : null;
	const { colors, spacing } = useTheme();
	const [title, setTitle] = useState("");
	const [content, setContent] = useState("");
	const [mood, setMood] = useState<Mood | null>(null);
	const [gratitude, setGratitude] = useState("");
	const [reflection, setReflection] = useState("");
	const [sessionId, setSessionId] = useState<number | null>(null);
	const [sessions, setSessions] = useState<Session[]>([]);
	const [loaded, setLoaded] = useState(!entryId);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState<string | null>(null);

	useEffect(() => {
		let cancelled = false;
		(async () => {
			const db = await getDatabase();
			const [entry, recent] = await Promise.all([
				entryId ? getJournalEntry(db, entryId) : Promise.resolve(null),
				getRecentSessions(db, 6),
			]);
			if (cancelled) return;
			setSessions(recent);
			if (entry) {
				setTitle(entry.title);
				setContent(entry.content);
				setMood(entry.mood);
				setGratitude(entry.gratitude ?? "");
				setReflection(entry.reflection ?? "");
				setSessionId(entry.session_id);
			}
			setLoaded(true);
		})();
		return () => {
			cancelled = true;
		};
	}, [entryId]);

	const save = async () => {
		if (saving) return;
		if (!title.trim() && !content.trim()) {
			setError("Add a title or a few words before saving.");
			return;
		}
		setSaving(true);
		setError(null);
		const input: JournalInput = {
			title: title.trim() || "A note to myself",
			content: content.trim(),
			mood,
			gratitude: gratitude.trim() || null,
			reflection: reflection.trim() || null,
			sessionId,
		};
		const db = await getDatabase();
		const id = entryId ? entryId : await createJournalEntry(db, input);
		if (entryId) await updateJournalEntry(db, entryId, input);
		router.replace({
			pathname: "/journal/[entryId]",
			params: { entryId: String(id) },
		});
	};

	const gratitudePrompt =
		GRATITUDE_PROMPTS[new Date().getDate() % GRATITUDE_PROMPTS.length];
	const reflectionPrompt =
		REFLECTION_PROMPTS[new Date().getDate() % REFLECTION_PROMPTS.length];

	return (
		<>
			<Header title={entryId ? "Edit entry" : "New entry"} />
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
					<AppText variant="heading">
						{entryId ? "Edit your note" : "A note to yourself"}
					</AppText>
					<AppText variant="body" tone="secondary" className="mt-2">
						Write freely. Nothing leaves this device.
					</AppText>

					{loaded ? (
						<>
							<Card
								tone="surface"
								radius="lg"
								className={cn("mt-5", "p-6")}
							>
								<AppText variant="bodyStrong">Title</AppText>
								<TextInput
									value={title}
									onChangeText={setTitle}
									placeholder="Give this moment a name"
									placeholderTextColor={colors.textMuted}
									accessibilityLabel="Entry title"
									maxLength={100}
									className={cn(
										"text-[15px]",
										"bg-surface-soft rounded-[18px] mt-2",
									)}
									style={{ padding: 14, color: colors.text }}
								/>
								<AppText variant="bodyStrong" className="mt-6">
									Your thoughts
								</AppText>
								<TextInput
									value={content}
									onChangeText={setContent}
									placeholder="What is on your mind?"
									placeholderTextColor={colors.textMuted}
									accessibilityLabel="Entry content"
									multiline
									className="px-3.5 py-3 text-[15px] min-h-18 rounded-[18px] text-foreground bg-surface-soft mt-2"
									style={{ textAlignVertical: "top" }}
								/>
							</Card>

							<Card
								tone="surface"
								radius="lg"
								className={cn("mt-5", "p-6")}
							>
								<AppText variant="bodyStrong">
									Mood for this entry
								</AppText>
								<View className="mt-6">
									<MoodSelector
										value={mood}
										onChange={setMood}
										compact
									/>
								</View>
							</Card>

							<Card
								tone="soft"
								radius="lg"
								className={cn("mt-5", "p-6")}
							>
								<AppText variant="bodyStrong">
									Gratitude
								</AppText>
								<AppText
									variant="small"
									tone="secondary"
									className="mt-1"
								>
									{gratitudePrompt}
								</AppText>
								<TextInput
									value={gratitude}
									onChangeText={setGratitude}
									placeholder="Your answer (optional)"
									placeholderTextColor={colors.textMuted}
									accessibilityLabel="Gratitude answer"
									multiline
									className="p-3.5 text-[15px] min-h-17 rounded-[18px] text-foreground bg-surface mt-2"
									style={{ textAlignVertical: "top" }}
								/>
								<AppText variant="bodyStrong" className="mt-6">
									Reflection
								</AppText>
								<AppText
									variant="small"
									tone="secondary"
									className="mt-1"
								>
									{reflectionPrompt}
								</AppText>
								<TextInput
									value={reflection}
									onChangeText={setReflection}
									placeholder="Your answer (optional)"
									placeholderTextColor={colors.textMuted}
									accessibilityLabel="Reflection answer"
									multiline
									className="p-3.5 text-[15px] min-h-17 rounded-[18px] text-foreground bg-surface mt-2"
									style={{ textAlignVertical: "top" }}
								/>
							</Card>

							{sessions.length ? (
								<Card
									tone="surface"
									radius="lg"
									className={cn("mt-5", "p-6")}
								>
									<View className="flex-row items-center gap-2">
										<Link2
											size={18}
											color={colors.primary}
											strokeWidth={1.7}
										/>
										<AppText
											variant="bodyStrong"
											className="shrink"
										>
											Link to a session (optional)
										</AppText>
									</View>
									<View
										className={cn(
											"flex-row flex-wrap",
											"gap-2 mt-4",
										)}
									>
										<Chip
											label="None"
											selected={sessionId === null}
											onPress={() => setSessionId(null)}
										/>
										{sessions.map(session => (
											<Chip
												key={session.id}
												label={`${session.title} · ${friendlyDate(session.started_at)}`}
												selected={
													sessionId === session.id
												}
												onPress={() =>
													setSessionId(session.id)
												}
											/>
										))}
									</View>
								</Card>
							) : null}

							<View
								className={cn("flex-row items-center", "mt-6")}
								style={{ gap: 6 }}
							>
								<LockKeyhole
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

							{error ? (
								<AppText
									variant="small"
									tone="danger"
									className="mt-4"
								>
									{error}
								</AppText>
							) : null}
							<Button
								label={entryId ? "Save changes" : "Save entry"}
								onPress={save}
								loading={saving}
								className="mt-6"
							/>
							<Button
								label="Cancel"
								variant="ghost"
								size="md"
								onPress={() => router.back()}
							/>
						</>
					) : (
						<AppText variant="small" tone="secondary">
							Loading your entry…
						</AppText>
					)}
				</ScrollView>
			</KeyboardAvoidingView>
		</>
	);
}
