import { HugeiconsIcon } from "@hugeicons/react-native";
import { toast } from "@backpackapp-io/react-native-toast";
import { useAddMoodMutation, useToggleFavoriteMutation } from "@/data/mutations";
import { useHomeQuery, type HomeData } from "@/data/queries";
import { useRefreshOnFocus } from "@/data/useRefreshOnFocus";
import { greeting, minutesLabel } from "@/utils/format";
import { isToday } from "date-fns";
import { ArrowRight01Icon as ArrowRight, Flower01Icon as Flower2, Moon01Icon as Moon, QuoteIcon as Quote, Settings02Icon as Settings2, SparklesIcon as Sparkles, WindIcon as Wind } from "@hugeicons/core-free-icons";
import { Pressable, View } from "react-native";

import { ExerciseCard } from "@/components/cards/ExerciseCard";
import { NatureArt, artVariant } from "@/components/illustrations/NatureArt";
import { MeditationCard } from "@/components/cards/MeditationCard";
import { SessionCard } from "@/components/cards/SessionCard";
import { MoodSelector } from "@/components/journal/MoodSelector";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ErrorState } from "@/components/ui/ErrorState";
import { IconButton } from "@/components/ui/IconButton";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { ProgressRing } from "@/components/ui/ProgressRing";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { QUOTES } from "@/constants/app";
import { discardSession } from "@/services/sessions/sessionService";
import { useAppStore } from "@/stores/appStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useColors, useTheme } from "@/theme";
import { feedback } from "@/utils/haptics";
import { router, Stack, Link } from "expo-router";
import type { Mood } from "@/types";
import { largeTitleOptions } from "@/theme/nativeHeader";

const EMPTY: HomeData = {
	exercises: [],
	meditations: [],
	sessions: [],
	latestMood: null,
	todayMinutes: 0,
	todaySessions: 0,
};

export default function HomeScreen() {
	const { colors, isDark } = useTheme();
	const { data, error, refetch } = useHomeQuery();
	useRefreshOnFocus();
	const addMood = useAddMoodMutation();
	const toggleFavorite = useToggleFavoriteMutation();
	const settings = useAppStore(s => s.settings);
	const activeSession = useSessionStore(s => s.active);
	const recoverable = useSessionStore(s => s.recoverable);
	const home = data ?? EMPTY;
	const headerInk = isDark ? colors.background : colors.primaryStrong;
	const headerRight = () => (
		<Link href={{ pathname: "/settings" }} asChild>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Open settings"
				className="p-1.5 active:opacity-70">
				<HugeiconsIcon icon={Settings2} size={20} color={headerInk} strokeWidth={2} />
			</Pressable>
		</Link>
	);

	const featured =
		home.exercises.find(e => e.slug === "box-breathing") ??
		home.exercises[0];
	const recommended =
		home.meditations.find(m => m.category === "Sleep Meditation") ??
		home.meditations[0];
	const checkedInToday =
		home.latestMood && isToday(new Date(home.latestMood.created_at));
	const goalProgress = Math.min(
		1,
		home.todayMinutes / Math.max(1, settings.dailyGoalMinutes),
	);
	const quote = QUOTES[new Date().getDate() % QUOTES.length];
	const lastSession = home.sessions[0];

	const chooseMood = (mood: Mood) => {
		if (addMood.isPending) return;
		void toast.promise(addMood.mutateAsync({ mood, note: null }), {
			loading: "Saving your check-in…",
			success: "Check-in saved",
			error: "Could not save your check-in",
		});
	};

	const toggleExerciseFavorite = (id: number) => {
		void feedback("selection", settings.haptics);
		toggleFavorite.mutate({ itemType: "exercise", itemId: id });
	};

	const toggleMeditationFavorite = (id: number) => {
		toggleFavorite.mutate({ itemType: "meditation", itemId: id });
	};

	const resumeSession = () => {
		if (!activeSession) return;
		if (activeSession.kind === "breathing")
			router.push("/breathing/session");
		else if (activeSession.kind === "meditation")
			router.push("/meditation/player");
		else router.push("/sleep/player");
	};

	const continueLast = () => {
		if (!lastSession) return;
		if (lastSession.type === "breathing" && lastSession.reference_id) {
			router.push({
				pathname: "/(tabs)/breathe/[exerciseId]",
				params: { exerciseId: String(lastSession.reference_id) },
			});
		} else if (
			lastSession.type === "meditation" &&
			lastSession.reference_id
		) {
			router.push({
				pathname: "/(tabs)/meditate/[meditationId]",
				params: { meditationId: String(lastSession.reference_id) },
			});
		} else {
			router.push("/(tabs)/breathe");
		}
	};

	return (
		<>
		<Stack.Screen options={{ ...largeTitleOptions(greeting()), headerRight }} />

		<Screen bottomInset={24} safeTop={false}>
			<View className="flex-1 gap-1">
				<AppText variant="body" tone="secondary">
					A little space to breathe today.
				</AppText>
			</View>

			{error ? (
				<ErrorState message={error?.message ?? "Could not load your practice."} onRetry={() => void refetch()} />
			) : null}

			{recoverable && activeSession ? (
				<Card tone="primary" radius="xl" className="p-5 mt-8">
					<AppText variant="caption" tone="inverse" uppercase>
						Interrupted session
					</AppText>
					<AppText variant="title" tone="inverse" className="mt-1.5">
						{activeSession.title}
					</AppText>
					<AppText
						variant="small"
						tone="inverse"
						className="mt-1 opacity-85"
					>
						Your practice is paused and ready when you are.
					</AppText>
					<View className="flex-row items-center gap-2 mt-4">
						<Button
							label="Resume"
							onPress={resumeSession}
							variant="soft"
							size="md"
							fullWidth={false}
							className="px-6"
						/>
						<Pressable
							onPress={() => discardSession()}
							accessibilityRole="button"
							accessibilityLabel="Discard paused session"
							className="px-3 py-2.5"
						>
							<AppText variant="smallStrong" tone="inverse">
								End
							</AppText>
						</Pressable>
					</View>
				</Card>
			) : null}

			<Card tone="surface" radius="xl" className="mt-8 p-6">
				{checkedInToday ? (
					<View className="flex-row items-center gap-3">
						<View className="w-11 h-11 rounded-full bg-primary-soft items-center justify-center">
							<HugeiconsIcon icon={Sparkles}
								size={20}
								color={colors.primary}
								strokeWidth={1.7}
							/>
						</View>
						<View className="flex-1 shrink">
							<AppText variant="bodyStrong">
								Checked in today
							</AppText>
							<AppText variant="small" tone="secondary">
								Noticing how you feel is enough.
							</AppText>
						</View>
						<IconButton
							icon={ArrowRight}
							label="Open mood check-in"
							tone="soft"
							onPress={() => router.push("/(tabs)/journal/mood")}
							iconSize={18}
						/>
					</View>
				) : (
					<>
						<AppText variant="subtitle">
							How are you feeling?
						</AppText>
						<AppText
							variant="small"
							tone="secondary"
							className="mt-1 mb-6"
						>
							There is no right answer — just notice.
						</AppText>
						<MoodSelector
							value={null}
							onChange={chooseMood}
							compact
						/>
					</>
				)}
			</Card>

			{featured ? (
				<>
					<SectionHeader
						title="A breath for you"
						actionLabel="See all"
						onAction={() => router.push("/(tabs)/breathe")}
					/>
					<ExerciseCard
						exercise={featured}
						variant="featured"
						onPress={() =>
							router.push({
								pathname: "/(tabs)/breathe/[exerciseId]",
								params: { exerciseId: String(featured.id) },
							})
						}
						onToggleFavorite={() =>
							toggleExerciseFavorite(featured.id)
						}
					/>
					<Button
						label="Begin breathing"
						icon={Wind}
						onPress={() =>
							router.push({
								pathname: "/(tabs)/breathe/[exerciseId]",
								params: { exerciseId: String(featured.id) },
							})
						}
						className="mt-4"
					/>
				</>
			) : null}

			<SectionHeader
				title="Quick moments"
				subtitle="Choose what you need right now"
			/>
			<View className="flex-row gap-2">
				<QuickAction
					icon={Wind}
					label="Breathe"
					onPress={() => router.push("/(tabs)/breathe")}
				/>
				<QuickAction
					icon={Flower2}
					label="Meditate"
					onPress={() => router.push("/(tabs)/meditate")}
				/>
				<QuickAction
					icon={Moon}
					label="Sleep"
					onPress={() => router.push("/sleep")}
				/>
			</View>

			<SectionHeader
				title="Today's practice"
				subtitle="Small moments add up"
			/>
			<Card
				tone="surface"
				radius="xl"
				className="flex-row items-center gap-6 p-5"
			>
				<ProgressRing
					progress={goalProgress}
					centerLabel={`${Math.round(home.todayMinutes)}m`}
					centerCaption={`of ${settings.dailyGoalMinutes}m`}
				/>
				<View className="flex-1 shrink">
					<AppText variant="title">
						{home.todayMinutes >= settings.dailyGoalMinutes
							? "Goal reached"
							: "Your daily goal"}
					</AppText>
					<AppText variant="small" tone="secondary" className="mt-1">
						{home.todayMinutes >= settings.dailyGoalMinutes
							? "Wonderful. Anything more is a gift to yourself."
							: `${Math.max(0, Math.ceil(settings.dailyGoalMinutes - home.todayMinutes))} minutes left, at your own pace.`}
					</AppText>
					<ProgressBar progress={goalProgress} className="mt-4" />
					<AppText variant="caption" tone="muted" className="mt-2">
						{`${home.todaySessions} ${home.todaySessions === 1 ? "session" : "sessions"} · ${minutesLabel(home.todayMinutes)} today`}
					</AppText>
				</View>
			</Card>

			{recommended ? (
				<>
					<SectionHeader
						title="Recommended for you"
						actionLabel="Explore"
						onAction={() => router.push("/(tabs)/meditate")}
					/>
					<MeditationCard
						meditation={recommended}
						onPress={() =>
							router.push({
								pathname: "/(tabs)/meditate/[meditationId]",
								params: {
									meditationId: String(recommended.id),
								},
							})
						}
						onToggleFavorite={() =>
							toggleMeditationFavorite(recommended.id)
						}
					/>
				</>
			) : null}

			<SectionHeader title="A thought for today" />
			<Card tone="muted" radius="xl" className="p-6 overflow-hidden">
				<View
					className="absolute rounded-2xl"
					style={{
						right: -30,
						top: -30,
						width: 150,
						height: 150,
						opacity: 0.55,
					}}
				>
					<NatureArt variant={artVariant("hills")} idSuffix="quote" />
				</View>
				<HugeiconsIcon icon={Quote}
					size={22}
					color={colors.primary}
					strokeWidth={1.5}
					className="mb-2"
				/>
				<AppText variant="subtitle" className="font-serif">
					“{quote.text}”
				</AppText>
				<AppText
					variant="caption"
					tone="secondary"
					uppercase
					className="mt-4"
				>
					{quote.author}
				</AppText>
			</Card>

			{lastSession ? (
				<>
					<SectionHeader title="Continue your practice" />
					<Card
						onPress={continueLast}
						tone="soft"
						radius="lg"
						className="flex-row items-center p-4"
					>
						<View className="flex-1 shrink">
							<AppText variant="bodyStrong">
								{lastSession.title}
							</AppText>
							<AppText variant="small" tone="secondary">
								Last time ·{" "}
								{minutesLabel(lastSession.elapsed_seconds / 60)}
							</AppText>
						</View>
						<HugeiconsIcon icon={ArrowRight}
							size={20}
							color={colors.primary}
							strokeWidth={1.7}
						/>
					</Card>
				</>
			) : null}

			{home.sessions.length > 0 ? (
				<>
					<SectionHeader
						title="Recently completed"
						actionLabel="Progress"
						onAction={() => router.push("/(tabs)/progress")}
					/>
					{home.sessions.slice(0, 3).map(session => (
						<SessionCard key={session.id} session={session} />
					))}
				</>
			) : null}
		</Screen>
		</>
	);
}

function QuickAction({
	icon: Icon,
	label,
	onPress,
}: {
	icon: typeof Wind;
	label: string;
	onPress: () => void;
}) {
	const colors = useColors();
	return (
		<Pressable
			onPress={onPress}
			accessibilityRole="button"
			accessibilityLabel={label}
			className="flex-1 items-center rounded-3xl bg-surface py-6 active:opacity-85"
		>
			<View className="w-11 h-11 rounded-full bg-primary-soft items-center justify-center">
				<HugeiconsIcon icon={Icon} size={22} color={colors.primary} strokeWidth={1.7} />
			</View>
			<AppText variant="smallStrong" className="mt-2">
				{label}
			</AppText>
		</Pressable>
	);
}
