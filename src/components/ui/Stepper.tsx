import { MinusIcon as Minus, PlusIcon as Plus } from "@hugeicons/core-free-icons";

import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { View } from "react-native";

type StepperProps = {
	label: string;
	value: number;
	min?: number;
	max?: number;
	step?: number;
	suffix?: string;
	onChange: (value: number) => void;
};

export function Stepper({
	label,
	value,
	min = 0,
	max = 60,
	step = 1,
	suffix = "",
	onChange,
}: StepperProps) {
	const clamp = (v: number) => Math.min(max, Math.max(min, v));
	return (
		<View className="flex-row items-center justify-between py-2">
			<AppText variant="bodyStrong" className="shrink">
				{label}
			</AppText>
			<View className="flex-row items-center gap-3">
				<IconButton
					icon={Minus}
					label={`Decrease ${label}`}
					size={36}
					iconSize={16}
					onPress={() => onChange(clamp(value - step))}
					disabled={value <= min}
				/>
				<AppText
					variant="subtitle"
					className="min-w-13 text-center"
				>{`${value}${suffix}`}</AppText>
				<IconButton
					icon={Plus}
					label={`Increase ${label}`}
					size={36}
					iconSize={16}
					onPress={() => onChange(clamp(value + step))}
					disabled={value >= max}
				/>
			</View>
		</View>
	);
}
