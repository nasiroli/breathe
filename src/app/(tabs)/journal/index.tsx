import {
	BookOpen01Icon as BookOpen,
	LockKeyholeIcon as LockKeyhole,
	PenLineIcon as PenLine,
	SmileIcon as Smile,
} from "@hugeicons/core-free-icons";
import { Platform, TextInput, View } from "react-native";
import { Stack, router } from "expo-router";
import { useMemo, useState } from "react";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { JournalEntryCard } from "@/components/journal/JournalEntryCard";
import { MOODS } from "@/constants/app";
import type { Mood } from "@/types";
import { MoodHistory } from "@/components/charts/MoodHistory";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/utils/cn";
import { format } from "date-fns";
import { useColors } from "@/theme";
import { useJournalHomeQuery } from "@/data/queries";
import { useRefreshOnFocus } from "@/data/useRefreshOnFocus";

export default function JournalScreen() {
	const colors = useColors();
	const { data } = useJournalHomeQuery();
	useRefreshOnFocus();
	const entries = useMemo(() => data?.entries ?? [], [data]);
	const moods = useMemo(() => data?.moods ?? [], [data]);
	const todayMood = data?.todayMood ?? null;
	const [search, setSearch] = useState("");
	const [moodFilter, setMoodFilter] = useState<Mood | null>(null);

	const filtered = useMemo(() => {
		const query = search.trim().toLowerCase();
		return entries.filter(entry => {
			if (moodFilter && entry.mood !== moodFilter) return false;
			if (!query) return true;
			return `${entry.title} ${entry.content} ${entry.gratitude ?? ""}`
				.toLowerCase()
				.includes(query);
		});
	}, [entries, search, moodFilter]);

	return (
		<>
			{Platform.OS === "ios" && (
				<Stack.SearchBar
					placeholder="Search entries"
					onChangeText={e => setSearch(e.nativeEvent.text)}
					tintColor={colors.textMuted}
				/>
			)}
			
			<Screen bottomInset={24} safeTop={false}>
				<AppText variant="caption" tone="secondary" uppercase>
					Private & local
				</AppText>
				<AppText variant="body" tone="secondary" className="mt-2">
					A quiet place to notice how things are going.
				</AppText>

				<Card
					tone="soft"
					radius="lg"
					className={cn("flex-row items-center", "p-4 mt-6")}
					style={{ gap: 10 }}
				>
					<HugeiconsIcon
						icon={LockKeyhole}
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
					{todayMood ? (
						<>
							<AppText
								variant="caption"
								tone="secondary"
								uppercase
							>
								Today&apos;s check-in
							</AppText>
							<View
								className={cn("flex-row items-center", "mt-2")}
								style={{ gap: 14 }}
							>
								<AppText className="text-3xl">
									{
										MOODS.find(
											m => m.key === todayMood?.mood,
										)?.emoji
									}
								</AppText>
								<View className="flex-1 shrink">
									<AppText variant="subtitle">
										{
											MOODS.find(
												m => m.key === todayMood?.mood,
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
							<HugeiconsIcon
								icon={Smile}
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
						label={todayMood ? "Check in again" : "Check in"}
						variant="soft"
						size="md"
						fullWidth={false}
						onPress={() => router.push("/(tabs)/journal/mood")}
						className="mt-4 px-6"
					/>
				</Card>

				{moods.length ? (
					<>
						<SectionHeader title="Recent moods" />
						<MoodHistory
							history={moods.map(m => ({
								date: format(
									new Date(m.created_at),
									"yyyy-MM-dd",
								),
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
						"flex-row items-center ios:hidden",
						"bg-surface rounded-full px-4 gap-2.5 h-12",
					)}
				>
					<HugeiconsIcon
						icon={BookOpen}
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
						className="flex-1 text-base p-0"
						style={{ color: colors.text }}
					/>
				</View>
				<View className="flex-row flex-wrap gap-2 mt-4">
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
				</View>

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
		</>
	);
}
