import {
    getLatestMood,
    listJournalEntries,
    listMoodEntries,
} from "@/database/repositories/journal";
import type { JournalEntry, Mood, MoodEntry } from "@/types";
import { format, isToday } from "date-fns";
import { BookOpen, LockKeyhole, PenLine, Smile } from "lucide-react-native";
import { useMemo, useState } from "react";
import { ScrollView, TextInput, View } from "react-native";

import { MoodHistory } from "@/components/charts/MoodHistory";
import { JournalEntryCard } from "@/components/journal/JournalEntryCard";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { MOODS } from "@/constants/app";
import { getDatabase } from "@/database";
import { useLocalData } from "@/hooks/useLocalData";
import { useTheme } from "@/theme";
import { cn } from "@/utils/cn";
import { router } from "expo-router";

type JournalData = {
	entries: JournalEntry[];
	moods: MoodEntry[];
	todayMood: MoodEntry | null;
};
const EMPTY: JournalData = { entries: [], moods: [], todayMood: null };

async function loadJournal(): Promise<JournalData> {
	const db = await getDatabase();
	const [entries, moods, todayMood] = await Promise.all([
		listJournalEntries(db, { limit: 8 }),
		listMoodEntries(db, 14),
		getLatestMood(db),
	]);
	return {
		entries,
		moods,
		todayMood:
			todayMood && isToday(new Date(todayMood.created_at))
				? todayMood
				: null,
	};
}

export default function JournalScreen() {
	const { colors } = useTheme();
	const { data } = useLocalData(loadJournal, EMPTY);
	const [search, setSearch] = useState("");
	const [moodFilter, setMoodFilter] = useState<Mood | null>(null);

	const filtered = useMemo(() => {
		const query = search.trim().toLowerCase();
		return data.entries.filter(entry => {
			if (moodFilter && entry.mood !== moodFilter) return false;
			if (!query) return true;
			return `${entry.title} ${entry.content} ${entry.gratitude ?? ""}`
				.toLowerCase()
				.includes(query);
		});
	}, [data.entries, search, moodFilter]);

	return (
		<Screen bottomInset={24}>
			<AppText variant="caption" tone="secondary" uppercase>
				Private & local
			</AppText>
			<AppText variant="display">Your journal</AppText>
			<AppText variant="body" tone="secondary" className="mt-2">
				A quiet place to notice how things are going.
			</AppText>

			<Card
				tone="soft"
				radius="lg"
				className={cn("flex-row items-center", "p-4 mt-6")}
				style={{ gap: 10 }}
			>
				<LockKeyhole
					size={17}
					color={colors.primary}
					strokeWidth={1.7}
				/>
				<AppText
					variant="small"
					tone="secondary"
					className="flex-1 shrink"
				>
					Everything you write is stored only on this device.
				</AppText>
			</Card>

			<Card
				tone="surface"
				radius="xl"
				className={cn("gap-1", "p-6 mt-4")}
			>
				{data.todayMood ? (
					<>
						<AppText variant="caption" tone="secondary" uppercase>
							Today&apos;s check-in
						</AppText>
						<View
							className={cn("flex-row items-center", "mt-2")}
							style={{ gap: 14 }}
						>
							<AppText className="text-[30px]">
								{
									MOODS.find(
										m => m.key === data.todayMood?.mood,
									)?.emoji
								}
							</AppText>
							<View className="flex-1 shrink">
								<AppText variant="subtitle">
									{
										MOODS.find(
											m => m.key === data.todayMood?.mood,
										)?.label
									}
								</AppText>
								<AppText variant="small" tone="secondary">
									Thank you for checking in.
								</AppText>
							</View>
						</View>
					</>
				) : (
					<>
						<Smile
							size={22}
							color={colors.primary}
							strokeWidth={1.6}
						/>
						<AppText variant="subtitle" className="mt-2">
							How are you today?
						</AppText>
						<AppText variant="small" tone="secondary">
							A quick check-in takes a second.
						</AppText>
					</>
				)}
				<Button
					label={data.todayMood ? "Check in again" : "Check in"}
					variant="soft"
					size="md"
					fullWidth={false}
					onPress={() => router.push("/(tabs)/journal/mood")}
					className="mt-4 px-6"
				/>
			</Card>

			{data.moods.length ? (
				<>
					<SectionHeader title="Recent moods" />
					<MoodHistory
						history={data.moods.map(m => ({
							date: format(new Date(m.created_at), "yyyy-MM-dd"),
							mood: m.mood,
						}))}
					/>
				</>
			) : null}

			<SectionHeader
				title="Your entries"
				actionLabel="History"
				onAction={() => router.push("/(tabs)/journal/history")}
			/>
			<View
				className={cn(
					"flex-row items-center",
					"bg-surface rounded-full px-4",
				)}
				style={{ gap: 10, height: 46 }}
			>
				<BookOpen
					size={18}
					color={colors.textMuted}
					strokeWidth={1.7}
				/>
				<TextInput
					value={search}
					onChangeText={setSearch}
					placeholder="Search entries"
					placeholderTextColor={colors.textMuted}
					accessibilityLabel="Search journal entries"
					className="flex-1 text-[15px] p-0"
					style={{ color: colors.text }}
				/>
			</View>
			<ScrollView
				horizontal
				showsHorizontalScrollIndicator={false}
				contentContainerClassName="pr-2 gap-2 mt-4"
			>
				<Chip
					label="All moods"
					selected={moodFilter === null}
					onPress={() => setMoodFilter(null)}
				/>
				{MOODS.map(mood => (
					<Chip
						key={mood.key}
						label={mood.label}
						selected={moodFilter === mood.key}
						onPress={() => setMoodFilter(mood.key)}
					/>
				))}
			</ScrollView>

			<View className="mt-4">
				{filtered.length ? (
					filtered.map(entry => (
						<JournalEntryCard
							key={entry.id}
							entry={entry}
							onPress={() =>
								router.push({
									pathname: "/journal/[entryId]",
									params: { entryId: String(entry.id) },
								})
							}
						/>
					))
				) : (
					<EmptyState
						icon={PenLine}
						title={
							search || moodFilter
								? "No matching entries"
								: "A blank page"
						}
						message={
							search || moodFilter
								? "Try another search or mood."
								: "Start with a sentence about today. There is no right way to journal."
						}
						actionLabel="Write an entry"
						onAction={() => router.push("/journal/create")}
					/>
				)}
			</View>
			<Button
				label="New entry"
				icon={PenLine}
				onPress={() => router.push("/journal/create")}
			/>
			<Button
				label="See all entries"
				variant="ghost"
				size="md"
				onPress={() => router.push("/(tabs)/journal/history")}
			/>
		</Screen>
	);
}
