import { friendlyDate, minutesLabel } from "@/utils/format";
import { ChartNoAxesCombinedIcon as ChartNoAxesCombined, Moon01Icon as Moon, WindIcon as Wind } from "@hugeicons/core-free-icons";

import { AppText } from "@/components/ui/AppText";
import { Card } from "@/components/ui/Card";
import { useColors } from "@/theme";
import type { Session } from "@/types";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";
import { View } from "react-native";

const ICONS: Record<Session["type"], IconSvgElement> = {
	breathing: Wind,
	meditation: ChartNoAxesCombined,
	sleep: Moon,
};

export function SessionCard({ session }: { session: Session }) {
	const colors = useColors();
	const Icon = ICONS[session.type];
	return (
		<Card
			tone="surface"
			padded={false}
			radius="lg"
			className="flex-row items-center p-3.5 mb-2.5"
		>
			<View className="w-10 h-10 rounded-full bg-primary-soft items-center justify-center mr-4">
				<HugeiconsIcon icon={Icon} size={19} color={colors.primary} strokeWidth={1.7} />
			</View>
			<View className="flex-1 shrink">
				<AppText variant="bodyStrong" numberOfLines={1}>
					{session.title}
				</AppText>
				<AppText variant="small" tone="secondary" numberOfLines={1}>
					{friendlyDate(session.started_at)}
				</AppText>
			</View>
			<AppText variant="smallStrong" tone="primary">
				{minutesLabel(session.elapsed_seconds / 60)}
			</AppText>
		</Card>
	);
}
