import {
    deleteJournalEntry,
    getJournalEntry,
} from "@/database/repositories/journal";
import type { JournalEntry, Session } from "@/types";
import { router, useLocalSearchParams } from "expo-router";
import { Link2, Pencil } from "lucide-react-native";

import { Header } from "@/components/navigation/Header";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { MOODS } from "@/constants/app";
import { getDatabase } from "@/database";
import { getSession } from "@/database/repositories/sessions";
import { useLocalData } from "@/hooks/useLocalData";
import { useColors } from "@/theme";
import { cn } from "@/utils/cn";
import { friendlyDate } from "@/utils/format";
import { useState } from "react";
import { View } from "react-native";

type EntryData = { entry: JournalEntry | null; session: Session | null };
const EMPTY: EntryData = { entry: null, session: null };

export default function JournalEntryScreen() {
	const params = useLocalSearchParams<"/journal/[entryId]">();
	const id = Number(params.entryId);
	const colors = useColors();
	const { data } = useLocalData<EntryData>(async () => {
		const db = await getDatabase();
		const entry = await getJournalEntry(db, id);
		const session = entry?.session_id
			? await getSession(db, entry.session_id)
			: null;
		return { entry, session };
	}, EMPTY);
	const [confirmDelete, setConfirmDelete] = useState(false);

	if (!data.entry) {
		return (
			<>
				<Header title="Entry" />
				<EmptyState
					icon={Pencil}
					title="Entry not found"
					message="This entry may have been removed."
					actionLabel="Back to journal"
					onAction={() => router.replace("/(tabs)/journal")}
				/>
			</>
		);
	}

	const entry = data.entry;
	const mood = MOODS.find(m => m.key === entry.mood);

	const remove = async () => {
		await deleteJournalEntry(await getDatabase(), entry.id);
		setConfirmDelete(false);
		router.back();
	};

	return (
		<>
			<Header
				title="Entry"
				right={
					<Button
						label="Edit"
						variant="ghost"
						size="md"
						fullWidth={false}
						onPress={() =>
							router.push({
								pathname: "/journal/create",
								params: { entryId: String(entry.id) },
							})
						}
						className="px-0"
					/>
				}
			/>
			<Screen safeTop={false} bottomInset={24}>
				<AppText variant="caption" tone="secondary" uppercase>
					{friendlyDate(entry.created_at)}
				</AppText>
				<AppText
					variant="display"
					className=""
					style={{ marginTop: 6 }}
				>
					{entry.title || "A note to myself"}
				</AppText>

				{mood ? (
					<View
						className={cn(
							"flex-row items-center gap-3",
							"bg-primary-soft rounded-3xl p-4 mt-6",
						)}
					>
						<AppText className="text-[24px]">{mood.emoji}</AppText>
						<AppText variant="bodyStrong">
							Feeling {mood.label.toLowerCase()}
						</AppText>
					</View>
				) : null}

				{entry.content ? (
					<AppText
						variant="body"
						className="mt-6 leading-[25px]"
						style={{ color: colors.text }}
					>
						{entry.content}
					</AppText>
				) : null}

				{entry.gratitude ? (
					<Card tone="soft" radius="lg" className={cn("mt-4", "p-6")}>
						<AppText variant="caption" tone="primary" uppercase>
							Gratitude
						</AppText>
						<AppText variant="body" className="mt-2">
							{entry.gratitude}
						</AppText>
					</Card>
				) : null}

				{entry.reflection ? (
					<Card
						tone="muted"
						radius="lg"
						className={cn("mt-4", "p-6")}
					>
						<AppText variant="caption" tone="primary" uppercase>
							Reflection
						</AppText>
						<AppText variant="body" className="mt-2">
							{entry.reflection}
						</AppText>
					</Card>
				) : null}

				{data.session ? (
					<View className={cn("flex-row items-center", "gap-2 mt-6")}>
						<Link2
							size={17}
							color={colors.textMuted}
							strokeWidth={1.7}
						/>
						<AppText variant="small" tone="secondary">
							Linked to {data.session.title} ·{" "}
							{friendlyDate(data.session.started_at)}
						</AppText>
					</View>
				) : null}

				<AppText
					variant="caption"
					tone="muted"
					uppercase={false}
					className="tracking-normal mt-7"
				>
					Stored only on this device.
				</AppText>
				<Button
					label="Edit this entry"
					icon={Pencil}
					variant="soft"
					onPress={() =>
						router.push({
							pathname: "/journal/create",
							params: { entryId: String(entry.id) },
						})
					}
					className="mt-8"
				/>
				<Button
					label="Delete entry"
					variant="ghost"
					size="md"
					onPress={() => setConfirmDelete(true)}
					className="mt-2"
				/>
			</Screen>

			<ConfirmDialog
				visible={confirmDelete}
				title="Delete this entry?"
				message="This note will be removed from your device. This cannot be undone."
				confirmLabel="Delete"
				destructive
				onConfirm={remove}
				onCancel={() => setConfirmDelete(false)}
			/>
		</>
	);
}
