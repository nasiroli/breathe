import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { MOODS } from "@/constants/app";
import type { JournalEntry } from "@/types";
import { friendlyDate } from "@/utils/format";
import { View } from "react-native";

export function JournalEntryCard({
	entry,
	onPress,
}: {
	entry: JournalEntry;
	onPress: () => void;
}) {
	const mood = MOODS.find(m => m.key === entry.mood);
	const preview =
		entry.content.trim().split("\n")[0] || "A quiet note to yourself";
	return (
		<Card
			tone="surface"
			radius="lg"
			onPress={onPress}
			accessibilityLabel={`Journal entry: ${entry.title}`}
			className="p-6 mb-4 min-h-24"
		>
			<View className="flex-row items-center gap-3">
				<View
					className="w-10 h-10 rounded-full items-center justify-center"
					style={{ backgroundColor: mood?.color ?? undefined }}
				>
					<AppText className="text-[17px]">
						{mood?.emoji ?? "✎"}
					</AppText>
				</View>
				<View className="flex-1 shrink">
					<AppText variant="bodyStrong" numberOfLines={1}>
						{entry.title || "Untitled entry"}
					</AppText>
					<AppText
						variant="caption"
						tone="secondary"
						uppercase={false}
						className="tracking-normal mt-0.5"
					>
						{friendlyDate(entry.created_at)}
					</AppText>
				</View>
			</View>
			<AppText
				variant="small"
				tone="secondary"
				numberOfLines={2}
				className="mt-3"
			>
				{preview}
			</AppText>
			{entry.gratitude ? (
				<AppText
					variant="caption"
					tone="muted"
					uppercase={false}
					numberOfLines={1}
					className="tracking-normal mt-2"
				>
					Grateful for: {entry.gratitude}
				</AppText>
			) : null}
		</Card>
	);
}
