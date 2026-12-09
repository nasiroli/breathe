import { Pressable, View } from "react-native";

import { AppText } from "@/components/ui/AppText";

type SectionHeaderProps = {
	title: string;
	subtitle?: string;
	actionLabel?: string;
	onAction?: () => void;
};

export function SectionHeader({
	title,
	subtitle,
	actionLabel,
	onAction,
}: SectionHeaderProps) {
	return (
		<View className="mt-8 mb-4 flex-row items-end justify-between gap-3">
			<View className="shrink">
				<AppText variant="subtitle" accessibilityRole="header">
					{title}
				</AppText>
				{subtitle ? (
					<AppText
						variant="small"
						tone="secondary"
						className="mt-0.5"
					>
						{subtitle}
					</AppText>
				) : null}
			</View>
			{actionLabel && onAction ? (
				<Pressable
					onPress={onAction}
					accessibilityRole="button"
					accessibilityLabel={actionLabel}
					hitSlop={8}
				>
					<AppText variant="smallStrong" tone="primary">
						{actionLabel}
					</AppText>
				</Pressable>
			) : null}
		</View>
	);
}
