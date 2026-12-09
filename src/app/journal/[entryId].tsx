import {
    Link02Icon as Link2,
    PenLineIcon as Pencil,
} from "@hugeicons/core-free-icons";
import { router, Stack, useLocalSearchParams, Link } from "expo-router";
import { useState } from "react";
import { Pressable, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { EmptyState } from "@/components/ui/EmptyState";
import { LoadingState } from "@/components/ui/LoadingState";
import { Screen } from "@/components/ui/Screen";
import { MOODS } from "@/constants/app";
import { useDeleteJournalEntryMutation } from "@/data/mutations";
import { useJournalEntryQuery } from "@/data/queries";
import { useTheme } from "@/theme";
import { cn } from "@/utils/cn";
import { friendlyDate } from "@/utils/format";
import { toast } from "@backpackapp-io/react-native-toast";
import { HugeiconsIcon } from "@hugeicons/react-native";

export default function JournalEntryScreen() {
	const params = useLocalSearchParams<"/journal/[entryId]">();
	const id = Number(params.entryId);
	const { colors, isDark } = useTheme();
	const { data, isPending } = useJournalEntryQuery(id);
	const deleteEntry = useDeleteJournalEntryMutation();
	const [confirmDelete, setConfirmDelete] = useState(false);
	const headerInk = isDark ? colors.background : colors.primaryStrong;
	const entryId = data?.entry?.id;
	const headerRight = () =>
		entryId ? (
			<Link
				href={{
					pathname: "/journal/create",
					params: { entryId: String(entryId) },
				}}
				asChild>
				<Pressable
					accessibilityRole="button"
					accessibilityLabel="Edit entry"
					className="active:opacity-60 py-1">
					<AppText variant="bodyStrong" style={{ color: headerInk }}>
						Edit
					</AppText>
				</Pressable>
			</Link>
		) : null;

	if (isPending) {
		return (
			<>
				<Stack.Screen options={{ headerRight }} />
				<Screen safeTop={false}>
					<LoadingState message="Opening your entry…" />
				</Screen>
			</>
		);
	}

	if (!data?.entry) {
		return (
			<>
				<Stack.Screen options={{ headerRight }} />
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
		toast.promise(deleteEntry.mutateAsync(entry.id), {
			loading: "Deleting your entry…",
			success: "Entry deleted",
			error: "Could not delete this entry",
		});
		setConfirmDelete(false);
		router.back();
	};

	return (
		<>
			<Stack.Screen options={{ headerRight }} />
			<Screen safeTop={false} bottomInset={24}>
				<AppText variant="caption" tone="secondary" uppercase>
					{friendlyDate(entry.created_at)}
				</AppText>
				<AppText variant="display" className="mt-1.5">
					{entry.title || "A note to myself"}
				</AppText>

				{mood ? (
					<View
						className={cn(
							"flex-row items-center gap-3",
							"bg-primary-soft rounded-3xl p-4 mt-6",
						)}
					>
						<AppText className="text-2xl">{mood.emoji}</AppText>
						<AppText variant="bodyStrong">
							Feeling {mood.label.toLowerCase()}
						</AppText>
					</View>
				) : null}

				{entry.content ? (
					<AppText
						variant="body"
						className="mt-6 leading-relaxed"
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
						<HugeiconsIcon
							icon={Link2}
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
