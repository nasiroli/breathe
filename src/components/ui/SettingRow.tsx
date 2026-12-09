import { HugeiconsIcon } from "@hugeicons/react-native";
import { Pressable, Switch, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { useColors } from "@/theme";
import { ChevronRightIcon as ChevronRight } from "@hugeicons/core-free-icons";

type SettingRowProps = {
	label: string;
	description?: string;
	value?: string;
	switchValue?: boolean;
	onSwitchChange?: (value: boolean) => void;
	onPress?: () => void;
	destructive?: boolean;
};

export function SettingRow({
	label,
	description,
	value,
	switchValue,
	onSwitchChange,
	onPress,
	destructive,
}: SettingRowProps) {
	const colors = useColors();
	const content = (
		<View className="flex-row items-center gap-3 py-4">
			<View className="flex-1 shrink">
				<AppText
					variant="bodyStrong"
					className={destructive ? "text-danger" : ""}
				>
					{label}
				</AppText>
				{description ? (
					<AppText
						variant="small"
						tone="secondary"
						className="mt-0.5"
					>
						{description}
					</AppText>
				) : null}
			</View>
			{switchValue !== undefined && onSwitchChange ? (
				<Switch
					value={switchValue}
					onValueChange={onSwitchChange}
					accessibilityRole="switch"
					accessibilityLabel={label}
					thumbColorClassName="accent-surface"
					trackColorOnClassName="accent-primary"
					trackColorOffClassName="accent-surface-muted"
				/>
			) : value ? (
				<AppText variant="small" tone="secondary">
					{value}
				</AppText>
			) : null}
			{onPress && switchValue === undefined ? (
				<HugeiconsIcon icon={ChevronRight}
					size={18}
					color={colors.textMuted}
					strokeWidth={1.7}
				/>
			) : null}
		</View>
	);

	if (onPress && switchValue === undefined) {
		return (
			<Pressable
				onPress={onPress}
				accessibilityRole="button"
				accessibilityLabel={label}
				className="active:opacity-65"
			>
				{content}
			</Pressable>
		);
	}
	return content;
}
