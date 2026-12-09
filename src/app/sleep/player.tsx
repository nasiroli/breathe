import { NatureArt, artVariant } from "@/components/illustrations/NatureArt";
import {
    pauseAudio,
    playTrack,
    resumeAudio,
    stopAudio,
} from "@/services/audio/audioService";
import type { SessionStatus } from "@/types";
import { HeartIcon as Heart, Moon01Icon as Moon, PauseIcon as Pause, PlayIcon as Play, Timer01Icon as Timer, Cancel01Icon as X } from "@hugeicons/core-free-icons";
import { useCallback, useEffect, useRef, useState } from "react";

import { SleepTimerSheet } from "@/components/audio/SleepTimerSheet";
import { VolumeControl } from "@/components/audio/VolumeControl";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { EmptyState } from "@/components/ui/EmptyState";
import { IconButton } from "@/components/ui/IconButton";
import { Screen } from "@/components/ui/Screen";
import { useToggleFavoriteMutation } from "@/data/mutations";
import { useTrackQuery } from "@/data/queries";
import { useSessionClock } from "@/hooks/useSessionClock";
import { finishSession } from "@/services/sessions/sessionService";
import { useAudioStore } from "@/stores/audioStore";
import { useSessionStore } from "@/stores/sessionStore";
import { useSummaryStore } from "@/stores/summaryStore";
import { useTheme } from "@/theme";
import { cn } from "@/utils/cn";
import { formatClock } from "@/utils/format";
import { LinearGradient } from "expo-linear-gradient";
import { router } from "expo-router";
import { ScrollView, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function SleepPlayerScreen() {
	const { colors, spacing } = useTheme();
	const insets = useSafeAreaInsets();
	const active = useSessionStore(s => s.active);
	const pause = useSessionStore(s => s.pause);
	const resume = useSessionStore(s => s.resume);
	const playing = useAudioStore(s => s.playing);
	const timerEndsAt = useAudioStore(s => s.sleepTimerEndsAt);
	const elapsedMs = useSessionClock(active, 1000);
	const [timerVisible, setTimerVisible] = useState(false);
	const [nowMs, setNowMs] = useState(() => Date.now());
	const [busy, setBusy] = useState(false);
	const finishing = useRef(false);
	const hadActive = useRef(false);
	const startedRef = useRef(0);
	const sessionKey = active?.startedAt ?? 0;
	const isSleep = !!active && active.kind === "sleep";
	const trackSlug = active?.options.audioAsset ?? null;
	const { data: track } = useTrackQuery(trackSlug);
	const toggleFavorite = useToggleFavoriteMutation();

	const finish = useCallback(async (status: SessionStatus) => {
		if (finishing.current) return;
		finishing.current = true;
		stopAudio();
		const summary = await finishSession(status);
		useSummaryStore.getState().setLast(summary);
		router.replace("/sleep/summary");
	}, []);

	useEffect(() => {
		if (
			!isSleep ||
			!active?.options.audioAsset ||
			startedRef.current === sessionKey
		)
			return;
		startedRef.current = sessionKey;
		void playTrack({
			key: active.options.audioAsset,
			title: active.title,
			artist: "Breathe · Sleep",
			loop: true,
			showControls: true,
		});
		if (active.status === "paused") resume();
		// No cleanup stop here: playback intentionally continues when leaving this screen.
	}, [
		isSleep,
		sessionKey,
		active?.options.audioAsset,
		active?.title,
		active?.status,
		resume,
		active,
	]);

	useEffect(() => {
		if (active) hadActive.current = true;
		else if (hadActive.current && !finishing.current)
			router.replace("/sleep/summary");
	}, [active]);

	useEffect(() => {
		if (!timerEndsAt) return;
		const id = setInterval(() => setNowMs(Date.now()), 1000);
		return () => clearInterval(id);
	}, [timerEndsAt]);

	const toggle = () => {
		if (!active) return;
		if (playing) {
			pauseAudio();
			pause(false);
		} else {
			resumeAudio();
			resume();
		}
	};

	const end = async () => {
		if (busy) return;
		setBusy(true);
		await finish(elapsedMs < 10_000 ? "abandoned" : "interrupted");
	};

	const toggleFavoriteSound = async () => {
		if (!active?.referenceId) return;
		toggleFavorite.mutate({ itemType: "track", itemId: active.referenceId });
	};

	if (!isSleep || !active) {
		return (
			<>
				<Screen safeTop={false}>
					<View style={{ paddingTop: insets.top + spacing.md }}>
						<IconButton
							icon={X}
							label="Close"
							onPress={() => router.back()}
							tone="surface"
						/>
					</View>
					<EmptyState
						icon={Moon}
						title="No sound playing"
						message="Choose an ambient sound to settle in for the night."
						actionLabel="Browse sounds"
						onAction={() => router.replace("/sleep")}
					/>
				</Screen>
			</>
		);
	}

	return (
		<View className={cn("flex-1", "bg-background")}>
			<LinearGradient
				colors={[colors.background, colors.surfaceMuted]}
				start={{ x: 0, y: 0 }}
				end={{ x: 0.6, y: 1 }}
				style={{
					position: "absolute",
					top: 0,
					left: 0,
					right: 0,
					bottom: 0,
				}}
			/>
			<View
				className={cn("flex-row items-center justify-between", "px-6")}
				style={{ paddingTop: insets.top + spacing.md }}
			>
				<View>
					<AppText variant="caption" tone="secondary" uppercase>
						Playing for sleep
					</AppText>
					<AppText variant="bodyStrong">{active.title}</AppText>
				</View>
				<IconButton
					icon={X}
					label="End sound"
					onPress={end}
					tone="surface"
				/>
			</View>

			<ScrollView
				className="flex-1"
				contentContainerClassName={cn("grow justify-center", "px-8 py-1")}
				showsVerticalScrollIndicator={false}
			>
				<View
					className={cn(
						"self-center overflow-hidden aspect-square w-3/4",
						"bg-primary-soft rounded-4xl",
					)}
				>
					<NatureArt
						variant={artVariant(track?.artwork ?? "moon")}
						idSuffix="sleep-player"
					/>
				</View>
				<View className={cn("items-center", "mt-6")}>
					<AppText variant="heading" align="center">
						{active.title}
					</AppText>
					<AppText
						variant="small"
						tone="secondary"
						align="center"
						className="mt-1.5"
					>
						{playing
							? "Playing gently until your timer ends"
							: "Paused — resume whenever you like"}
					</AppText>
					<AppText
						variant="caption"
						tone="muted"
						uppercase
						className="mt-2"
					>
						{timerEndsAt
							? `Fades out in ${formatClock(Math.max(0, (timerEndsAt - nowMs) / 1000))}`
							: `${formatClock(elapsedMs / 1000)} playing`}
					</AppText>
				</View>
			</ScrollView>

			<View
				className={cn("items-stretch", "px-8")}
				style={{ paddingBottom: insets.bottom + spacing.xl }}
			>
				<Card
					tone="surface"
					radius="lg"
					className={cn("self-stretch", "p-6 gap-4")}
				>
					<VolumeControl />
					<Button
						label={
							timerEndsAt ? "Sleep timer on" : "Set a sleep timer"
						}
						icon={Timer}
						variant="soft"
						size="md"
						onPress={() => setTimerVisible(true)}
					/>
				</Card>
				<View
					className={cn(
						"flex-row items-center justify-center",
						"gap-6 mt-6",
					)}
				>
					<IconButton
						icon={Heart}
						label={
							track?.is_favorite
								? "Remove from favorites"
								: "Add to favorites"
						}
						size={48}
						tone="surface"
						iconFill={
							track?.is_favorite ? colors.primary : undefined
						}
						onPress={toggleFavoriteSound}
					/>
					<IconButton
						icon={playing ? Pause : Play}
						label={playing ? "Pause sound" : "Play sound"}
						size={70}
						iconSize={28}
						tone="primary"
						onPress={toggle}
					/>
					<View className="w-12" />
				</View>
				<AppText
					variant="caption"
					tone="muted"
					align="center"
					uppercase
					className="mt-4"
				>
					Plays in the background · on-device audio
				</AppText>
			</View>

			<SleepTimerSheet
				visible={timerVisible}
				onClose={() => setTimerVisible(false)}
			/>
		</View>
	);
}
