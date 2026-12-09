import { ACHIEVEMENTS, MILESTONE_MESSAGES } from "@/constants/app";
import { Activity01Icon as Activity, Award01Icon as Award, Calendar01Icon as CalendarDays, FlameIcon as Flame, HeartIcon as Heart, SparklesIcon as Sparkles, WindIcon as Wind } from "@hugeicons/core-free-icons";

import { AppText } from "@/components/ui/AppText";
import { BarChart } from "@/components/charts/BarChart";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { ErrorState } from "@/components/ui/ErrorState";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { MoodHistory } from "@/components/charts/MoodHistory";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import type { Statistics } from "@/types";
import { View } from "react-native";
import { cn } from "@/utils/cn";
import { router } from "expo-router";
import { useColors } from "@/theme";
import { useRefreshOnFocus } from "@/data/useRefreshOnFocus";
import { useStatisticsQuery } from "@/data/queries";

const EMPTY: Statistics = {
	totalBreathing: 0,
	totalMeditation: 0,
	totalSleep: 0,
	totalMinutes: 0,
	currentStreak: 0,
	longestStreak: 0,
	weekly: [],
	monthly: [],
	favoriteExercises: [],
	topCategories: [],
	moodHistory: [],
	achievements: [],
};

export default function ProgressScreen() {
	const colors = useColors();
	const { data = EMPTY, isLoading, error, refetch } = useStatisticsQuery();
	useRefreshOnFocus();
	const hasSessions =
		data.totalBreathing + data.totalMeditation + data.totalSleep > 0;
	const unlocked = new Set(data.achievements.map(a => a.achievement_key));

	return (
		<Screen bottomInset={24} safeTop={false}>
			<AppText variant="caption" tone="secondary" uppercase>
				Your journey, gently measured
			</AppText>
			<AppText variant="body" tone="secondary" className="mt-2">
				A quiet look at the care you have given yourself.
			</AppText>

			{error ? (
				<ErrorState message={error?.message ?? "Could not load your progress."} onRetry={() => void refetch()} />
			) : null}

			{!hasSessions && !isLoading ? (
				<EmptyState
					icon={Sparkles}
					title="Your story starts here"
					message="Complete a breathing or meditation session and your own local insights will appear."
					actionLabel="Start breathing"
					onAction={() => router.push("/(tabs)/breathe")}
				/>
			) : null}

			<View
				className={cn(
					"flex-row flex-wrap justify-between",
					"gap-4 mt-8",
				)}
			>
				<StatCard
					icon={Wind}
					value={String(data.totalBreathing)}
					label="Breathing sessions"
				/>
				<StatCard
					icon={Activity}
					value={String(data.totalMeditation)}
					label="Meditations"
				/>
				<StatCard
					icon={CalendarDays}
					value={String(data.totalMinutes)}
					label="Wellness minutes"
				/>
				<StatCard
					icon={Flame}
					value={String(data.currentStreak)}
					label="Current streak (days)"
				/>
			</View>

			<Card
				tone="soft"
				radius="lg"
				className={cn("flex-row items-center", "p-6 mt-4")}
				style={{ gap: 14 }}
			>
				<HugeiconsIcon icon={Award} size={22} color={colors.primary} strokeWidth={1.7} />
				<View className="flex-1 shrink">
					<AppText variant="bodyStrong">
						Longest streak: {data.longestStreak}{" "}
						{data.longestStreak === 1 ? "day" : "days"}
					</AppText>
					<AppText variant="small" tone="secondary">
						{
							MILESTONE_MESSAGES[
								data.totalMinutes % MILESTONE_MESSAGES.length
							]
						}
					</AppText>
				</View>
			</Card>

			{data.weekly.length ? (
				<>
					<SectionHeader
						title="This week"
						subtitle="Minutes of practice, day by day"
					/>
					<Card
						tone="surface"
						radius="lg"
						className={cn("pb-8", "p-6")}
					>
						<BarChart data={data.weekly} />
						<AppText
							variant="caption"
							tone="muted"
							uppercase={false}
							className="tracking-normal"
							style={{ marginTop: 26 }}
						>
							{data.weekly.reduce(
								(sum, d) => sum + d.sessions,
								0,
							)}{" "}
							sessions this week
						</AppText>
					</Card>
				</>
			) : null}

			{data.monthly.length ? (
				<>
					<SectionHeader
						title="The last 30 days"
						subtitle="Your own rhythm, no targets"
					/>
					<Card
						tone="surface"
						radius="lg"
						className={cn("pb-8", "p-6")}
					>
						<BarChart data={data.monthly} labelEvery={5} />
					</Card>
				</>
			) : null}

			{data.favoriteExercises.length ? (
				<>
					<SectionHeader title="Favourite exercises" />
					<Card
						tone="surface"
						radius="lg"
						className={cn("self-stretch", "p-6")}
					>
						{data.favoriteExercises.map((item, index) => (
							<View
								key={item.title}
								className={cn("flex-row items-center", "py-2")}
								style={{ gap: 10 }}
							>
								<AppText
									variant="caption"
									tone="muted"
									className="w-5.5"
								>
									{String(index + 1).padStart(2, "0")}
								</AppText>
								<AppText
									variant="body"
									className="flex-1 shrink"
								>
									{item.title}
								</AppText>
								<AppText variant="small" tone="secondary">
									{item.count}×
								</AppText>
							</View>
						))}
					</Card>
				</>
			) : null}

			{data.topCategories.length ? (
				<>
					<SectionHeader title="Meditation themes" />
					<Card
						tone="surface"
						radius="lg"
						className={cn("self-stretch", "p-6")}
					>
						{data.topCategories.map(item => (
							<View
								key={item.title}
								className={cn("flex-row items-center", "py-2")}
								style={{ gap: 10 }}
							>
								<HugeiconsIcon icon={Heart}
									size={15}
									color={colors.primary}
									strokeWidth={1.7}
								/>
								<AppText
									variant="body"
									className="flex-1 shrink"
								>
									{item.title}
								</AppText>
								<AppText variant="small" tone="secondary">
									{item.count}×
								</AppText>
							</View>
						))}
					</Card>
				</>
			) : null}

			{data.moodHistory.length ? (
				<>
					<SectionHeader
						title="Mood history"
						subtitle="How you have been feeling"
					/>
					<Card
						tone="surface"
						radius="lg"
						className={cn("pb-8", "p-6")}
					>
						<MoodHistory history={data.moodHistory} />
					</Card>
				</>
			) : null}

			<SectionHeader
				title="Milestones"
				subtitle="Little marks of consistency"
			/>
			<Card
				tone="surface"
				radius="lg"
				className={cn("self-stretch", "p-6")}
			>
				{ACHIEVEMENTS.map(achievement => {
					const done = unlocked.has(achievement.key);
					return (
						<View
							key={achievement.key}
							className={cn(
								"flex-row items-center",
								"py-2 gap-4",
							)}
						>
							<View
								className={cn(
									"items-center justify-center",
									"rounded-full",
								)}
								style={{
									width: 34,
									height: 34,
									backgroundColor: done
										? colors.primarySoft
										: colors.surfaceMuted,
								}}
							>
								{done ? (
									<HugeiconsIcon icon={Award}
										size={17}
										color={colors.primary}
										strokeWidth={1.7}
									/>
								) : (
									<HugeiconsIcon icon={Sparkles}
										size={17}
										color={colors.textMuted}
										strokeWidth={1.7}
									/>
								)}
							</View>
							<View className="flex-1 shrink">
								<AppText
									variant="bodyStrong"
									tone={done ? "default" : "secondary"}
								>
									{achievement.title}
								</AppText>
								<AppText variant="small" tone="secondary">
									{achievement.description}
								</AppText>
							</View>
						</View>
					);
				})}
			</Card>

			<Button
				label="Browse exercises"
				variant="soft"
				onPress={() => router.push("/(tabs)/breathe")}
				className="mt-8"
			/>
		</Screen>
	);
}

function StatCard({
	icon: Icon,
	value,
	label,
}: {
	icon: typeof Wind;
	value: string;
	label: string;
}) {
	const colors = useColors();
	return (
		<View
			className="bg-surface rounded-3xl p-6"
			style={{ gap: 6, width: "47%" }}
		>
			<HugeiconsIcon icon={Icon} size={19} color={colors.primary} strokeWidth={1.7} />
			<AppText variant="number" className="mt-1">
				{value}
			</AppText>
			<AppText
				variant="caption"
				tone="secondary"
				uppercase={false}
				className="tracking-normal"
			>
				{label}
			</AppText>
		</View>
	);
}
