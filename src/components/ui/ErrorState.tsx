import { HugeiconsIcon } from "@hugeicons/react-native";
import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useColors } from "@/theme";
import { AlertCircleIcon as CircleExclamationPoint } from "@hugeicons/core-free-icons";
import { View } from "react-native";

type ErrorStateProps = {
	message: string;
	onRetry: () => void;
};

export function ErrorState({ message, onRetry }: ErrorStateProps) {
	const colors = useColors();
	return (
		<Card tone="soft" radius="lg" className="self-stretch p-6 gap-2">
			<View className="flex-row items-center gap-2.5">
				<HugeiconsIcon icon={CircleExclamationPoint}
					size={20}
					color={colors.danger}
					strokeWidth={1.7}
				/>
				<AppText variant="bodyStrong" className="shrink">
					Couldn&apos;t load your local data
				</AppText>
			</View>
			<AppText variant="small" tone="secondary">
				{message}
			</AppText>
			<Button
				label="Try again"
				variant="soft"
				size="md"
				fullWidth={false}
				onPress={onRetry}
				className="mt-2 px-6"
			/>
		</Card>
	);
}
