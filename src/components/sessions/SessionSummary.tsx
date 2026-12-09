import { HugeiconsIcon } from "@hugeicons/react-native";
import { CheckIcon as Check, NotebookPenIcon as NotebookPen, SparklesIcon as Sparkles } from "@hugeicons/core-free-icons";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Screen } from "@/components/ui/Screen";
import type { FinishedSession } from "@/services/sessions/sessionService";
import { useColors } from "@/theme";
import { minutesLabel } from "@/utils/format";
import { View } from "react-native";

type SessionSummaryProps = {
	summary: FinishedSession | null;
	onDone: () => void;
	onJournal: () => void;
	doneLabel?: string;
};

export function SessionSummary({
	summary,
	onDone,
	onJournal,
	doneLabel = "Back to today",
}: SessionSummaryProps) {
	const colors = useColors();
	const seconds = summary?.elapsedSeconds ?? 0;
	const status = summary?.status;
	const headline =
		status === "completed"
			? "Beautiful work"
			: status === "interrupted"
				? "A moment is enough"
				: "Until next time";
	const message =
		status === "completed"
			? "You gave yourself a little time. Let it stay with you."
			: "Stopping when you need to is part of the practice.";

	return (
		<Screen scroll={false} padded={false}>
			<View className="flex-1 items-center justify-center px-6 pb-10">
				<View className="w-21 h-21 rounded-full bg-primary-soft items-center justify-center mb-8">
					<HugeiconsIcon icon={Check} size={34} color={colors.primary} strokeWidth={1.6} />
				</View>
				<AppText variant="caption" tone="secondary" uppercase>
					Session complete
				</AppText>
				<AppText variant="display" align="center" className="mt-2">
					{headline}
				</AppText>
				<AppText
					variant="body"
					tone="secondary"
					align="center"
					className="mt-2.5 max-w-75"
				>
					{message}
				</AppText>

				<Card
					tone="surface"
					radius="xl"
					className="flex-row items-center w-full p-6 mt-8"
				>
					<View className="flex-1 items-center gap-1.5">
						<AppText variant="number">
							{minutesLabel(seconds / 60)}
						</AppText>
						<AppText variant="caption" tone="secondary" uppercase>
							Time practiced
						</AppText>
					</View>
					<View className="w-px h-14 bg-border" />
					<View className="flex-1 items-center gap-1.5">
						<AppText
							variant="subtitle"
							align="center"
							numberOfLines={2}
						>
							{summary?.title ?? "Your practice"}
						</AppText>
						<AppText variant="caption" tone="secondary" uppercase>
							Session
						</AppText>
					</View>
				</Card>

				{summary?.newAchievements.length ? (
					<Card
						tone="muted"
						radius="lg"
						className="flex-row items-center gap-2 p-4 mt-3 self-stretch"
					>
						<HugeiconsIcon icon={Sparkles}
							size={20}
							color={colors.primary}
							strokeWidth={1.7}
						/>
						<View className="flex-1 shrink">
							<AppText variant="bodyStrong">
								A little milestone
							</AppText>
							<AppText variant="small" tone="secondary">
								{summary.newAchievements.join(" · ")}
							</AppText>
						</View>
					</Card>
				) : null}

				<View className="self-stretch gap-3 mt-8">
					<Button label={doneLabel} onPress={onDone} />
					<Button
						label="Write in journal"
						icon={NotebookPen}
						variant="soft"
						onPress={onJournal}
					/>
				</View>
			</View>
		</Screen>
	);
}
