import type { AudioTrack, BreathingExercise, Meditation } from "@/types";
import { Heart, Moon, Pause, Play, Wind } from "lucide-react-native";
import { ScrollView, View } from "react-native";
import {
	listExercises,
	listMeditations,
	listTracks,
	toggleFavorite,
} from "@/database/repositories/content";
import { pauseAudio, resumeAudio } from "@/services/audio/audioService";
import { useEffect, useMemo, useState } from "react";

import { AMBIENT_SOUND_CATEGORIES } from "@/constants/app";
import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExerciseCard } from "@/components/cards/ExerciseCard";
import { Header } from "@/components/navigation/Header";
import { MeditationCard } from "@/components/cards/MeditationCard";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { SoundCard } from "@/components/cards/SoundCard";
import { cn } from "@/utils/cn";
import { getDatabase } from "@/database";
import { router } from "expo-router";
import { useAudioStore } from "@/stores/audioStore";
import { useLocalData } from "@/hooks/useLocalData";
import { useSessionStore } from "@/stores/sessionStore";
import { useTheme } from "@/theme";

type SleepData = {
	tracks: AudioTrack[];
	exercises: BreathingExercise[];
	meditations: Meditation[];
};
const EMPTY: SleepData = { tracks: [], exercises: [], meditations: [] };

async function loadSleep(): Promise<SleepData> {
	const db = await getDatabase();
	const [tracks, exercises, meditations] = await Promise.all([
		listTracks(db),
		listExercises(db),
		listMeditations(db),
	]);
	return {
		tracks,
		exercises: exercises.filter(e => e.category === "Sleep"),
		meditations: meditations.filter(m => m.category === "Sleep Meditation"),
	};
}

export default function SleepScreen() {
	const { colors } = useTheme();
	const { data, refresh } = useLocalData(loadSleep, EMPTY);
	const [category, setCategory] = useState<string>("All");
	const [favoritesOnly, setFavoritesOnly] = useState(false);
	const playing = useAudioStore(s => s.playing);
	const audioKey = useAudioStore(s => s.key);
	const audioTitle = useAudioStore(s => s.title);
	const timerEndsAt = useAudioStore(s => s.sleepTimerEndsAt);
	const active = useSessionStore(s => s.active);

	const visible = useMemo(
		() =>
			data.tracks.filter(
				t =>
					(category === "All" || t.category === category) &&
					(!favoritesOnly || !!t.is_favorite),
			),
		[data.tracks, category, favoritesOnly],
	);

	const toggleTrackFavorite = async (id: number) => {
		await toggleFavorite(await getDatabase(), "track", id);
		await refresh();
	};

	const startSound = (track: AudioTrack) => {
		useSessionStore.getState().start({
			kind: "sleep",
			referenceId: track.id,
			title: track.title,
			durationSeconds: 0,
			options: {
				haptics: false,
				voice: false,
				ambience: true,
				audioAsset: track.asset_path,
			},
			metadata: {
				category: track.category,
				asset_path: track.asset_path,
			},
		});
		router.push("/sleep/player");
	};

	const toggleNowPlaying = () => {
		if (playing) pauseAudio();
		else resumeAudio();
	};

	// Keep session state in sync if the user toggles from the mini player.
	useEffect(() => {
		if (!active || active.kind !== "sleep") return;
		if (playing && active.status === "paused")
			useSessionStore.getState().resume();
		if (!playing && active.status === "running" && audioKey)
			useSessionStore.getState().pause(false);
	}, [playing, audioKey, active]);

	return (
		<>
			<Header title="Sleep & relaxation" />
			<Screen safeTop={false} bottomInset={24}>
				<AppText variant="caption" tone="secondary" uppercase>
					Wind down
				</AppText>
				<AppText variant="display">Rest easy</AppText>
				<AppText variant="body" tone="secondary" className="mt-2">
					Soft sounds that play until you drift off. Everything is
					stored on your device.
				</AppText>

				{audioKey && active?.kind === "sleep" ? (
					<Card
						tone="primary"
						radius="lg"
						className={cn("flex-row items-center", "p-6 mt-8")}
					>
						<View className="flex-1" style={{ gap: 2 }}>
							<AppText
								variant="caption"
								className="text-on-primary opacity-80"
								uppercase
							>
								Now playing
							</AppText>
							<AppText
								variant="subtitle"
								className="text-on-primary"
							>
								{audioTitle}
							</AppText>
							{timerEndsAt ? (
								<AppText
									variant="small"
									className="text-on-primary opacity-85"
								>
									Sleep timer is on
								</AppText>
							) : null}
						</View>
						<Card
							tone="surface"
							radius="xl"
							padded={false}
							onPress={toggleNowPlaying}
							accessibilityLabel={
								playing ? "Pause sound" : "Play sound"
							}
							className={cn(
								"w-11 h-11 items-center justify-center",
								"rounded-[22px]",
							)}
						>
							{playing ? (
								<Pause
									size={18}
									color={colors.primary}
									fill={colors.primary}
								/>
							) : (
								<Play
									size={18}
									color={colors.primary}
									fill={colors.primary}
								/>
							)}
						</Card>
					</Card>
				) : null}

				<SectionHeader
					title="Ambient sounds"
					subtitle="Choose one and let it play"
				/>
				<ScrollView
					horizontal
					showsHorizontalScrollIndicator={false}
					contentContainerClassName="pr-2 gap-2"
				>
					<Chip
						label="All"
						selected={category === "All"}
						onPress={() => setCategory("All")}
					/>
					<Chip
						label="♡ Favorites"
						selected={favoritesOnly}
						onPress={() => setFavoritesOnly(v => !v)}
					/>
					{AMBIENT_SOUND_CATEGORIES.map(item => (
						<Chip
							key={item}
							label={item}
							selected={category === item}
							onPress={() => setCategory(item)}
						/>
					))}
				</ScrollView>

				<View
					className={cn(
						"flex-row flex-wrap justify-between",
						"mt-4 gap-4",
					)}
				>
					{visible.map(track => (
						<SoundCard
							key={track.id}
							track={track}
							playing={playing && audioKey === track.asset_path}
							onPress={() => startSound(track)}
							onToggleFavorite={() =>
								toggleTrackFavorite(track.id)
							}
						/>
					))}
				</View>
				{visible.length === 0 ? (
					<EmptyState
						icon={Heart}
						title="No sounds here"
						message="Try another category or add a favorite."
					/>
				) : null}

				<Card
					tone="soft"
					radius="lg"
					className="p-6 gap-2"
					style={{ marginTop: 10 }}
				>
					<Moon size={20} color={colors.primary} strokeWidth={1.7} />
					<AppText variant="bodyStrong">
						Play through the night
					</AppText>
					<AppText variant="small" tone="secondary">
						Sounds keep playing in the background and on the lock
						screen. Set a sleep timer to stop them gently.
					</AppText>
				</Card>

				{data.exercises.length ? (
					<>
						<SectionHeader
							title="Breathing for sleep"
							subtitle="Slow the breath before bed"
						/>
						{data.exercises.map(exercise => (
							<ExerciseCard
								key={exercise.id}
								exercise={exercise}
								onPress={() =>
									router.push({
										pathname:
											"/(tabs)/breathe/[exerciseId]",
										params: {
											exerciseId: String(exercise.id),
										},
									})
								}
								onToggleFavorite={async () => {
									await toggleFavorite(
										await getDatabase(),
										"exercise",
										exercise.id,
									);
									await refresh();
								}}
							/>
						))}
					</>
				) : null}

				{data.meditations.length ? (
					<>
						<SectionHeader title="Sleep meditations" />
						{data.meditations.map(meditation => (
							<MeditationCard
								key={meditation.id}
								meditation={meditation}
								onPress={() =>
									router.push({
										pathname:
											"/(tabs)/meditate/[meditationId]",
										params: {
											meditationId: String(meditation.id),
										},
									})
								}
								onToggleFavorite={async () => {
									await toggleFavorite(
										await getDatabase(),
										"meditation",
										meditation.id,
									);
									await refresh();
								}}
							/>
						))}
					</>
				) : null}

				<View
					className={cn("mt-7", "bg-primary-soft rounded-3xl p-6")}
					style={{ gap: 6 }}
				>
					<Wind size={20} color={colors.primary} strokeWidth={1.7} />
					<AppText variant="bodyStrong">No rush, no pressure</AppText>
					<AppText variant="small" tone="secondary">
						If sleep does not come, resting quietly still counts.
					</AppText>
				</View>
			</Screen>
		</>
	);
}
