import {
	ActivityIndicator,
	Pressable,
	View,
	type StyleProp,
	type ViewStyle,
} from "react-native";
import { HugeiconsIcon, type IconSvgElement } from "@hugeicons/react-native";

import { AppText } from "@/components/ui/AppText";
import { useColors } from "@/theme";
import { cn } from "@/utils/cn";

type ButtonProps = {
	label: string;
	onPress: () => void;
	variant?: "primary" | "soft" | "outline" | "ghost";
	size?: "md" | "lg";
	icon?: IconSvgElement;
	iconRight?: IconSvgElement;
	disabled?: boolean;
	loading?: boolean;
	fullWidth?: boolean;
	style?: StyleProp<ViewStyle>;
	className?: string;
	accessibilityHint?: string;
	testID?: string;
};

const VARIANT_CLASS = {
	primary: "bg-primary",
	soft: "bg-primary-soft",
	outline: "border border-border",
	ghost: "",
} as const;

const LABEL_CLASS = {
	primary: "text-on-primary",
	soft: "text-primary",
	outline: "text-primary",
	ghost: "text-primary",
} as const;

export function Button({
	label,
	onPress,
	variant = "primary",
	size = "lg",
	icon: Icon,
	iconRight: IconRight,
	disabled,
	loading,
	fullWidth = true,
	style,
	className,
	accessibilityHint,
	testID,
}: ButtonProps) {
	const colors = useColors();
	const foreground =
		variant === "primary" ? colors.onPrimary : colors.primary;

	return (
		<Pressable
			onPress={onPress}
			disabled={disabled || loading}
			accessibilityRole="button"
			accessibilityLabel={label}
			accessibilityHint={accessibilityHint}
			accessibilityState={{
				disabled: !!disabled || !!loading,
				busy: !!loading,
			}}
			testID={testID}
			className={cn(
				"min-h-12 items-center justify-center rounded-full active:opacity-85",
				size === "lg" ? "py-4.5 px-6" : "py-3 px-4",
				fullWidth ? "self-stretch" : "self-start",
				VARIANT_CLASS[variant],
				disabled ? "opacity-50" : "",
				className,
			)}
			style={style}
		>
			{loading ? (
				<ActivityIndicator
					color={foreground}
					colorClassName={
						variant === "primary"
							? "accent-on-primary"
							: "accent-primary"
					}
					size="small"
				/>
			) : (
				<View className="flex-row items-center justify-center">
					{Icon ? (
						<HugeiconsIcon
							icon={Icon}
							size={18}
							color={foreground}
							strokeWidth={1.8}
						/>
					) : null}
					<AppText
						variant="bodyStrong"
						className={cn(LABEL_CLASS[variant], Icon ? "ml-2" : "")}
					>
						{label}
					</AppText>
					{IconRight ? (
						<HugeiconsIcon
							icon={IconRight}
							size={18}
							color={foreground}
							strokeWidth={1.8}
						/>
					) : null}
				</View>
			)}
		</Pressable>
	);
}
