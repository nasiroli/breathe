import { Modal, Pressable, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { cn } from "@/utils/cn";

type ConfirmDialogProps = {
	visible: boolean;
	title: string;
	message: string;
	confirmLabel?: string;
	cancelLabel?: string;
	destructive?: boolean;
	onConfirm: () => void;
	onCancel: () => void;
};

export function ConfirmDialog({
	visible,
	title,
	message,
	confirmLabel = "Confirm",
	cancelLabel = "Cancel",
	destructive,
	onConfirm,
	onCancel,
}: ConfirmDialogProps) {
	return (
		<Modal
			visible={visible}
			transparent
			animationType="fade"
			onRequestClose={onCancel}
			accessibilityViewIsModal
			className="flex-1"
		>
			<View className="flex-1 items-center justify-center p-6 bg-overlay">
				<Pressable
					className="absolute inset-0"
					onPress={onCancel}
					accessibilityLabel="Dismiss dialog"
				/>
				<View className="w-full max-w-[380px] gap-2 rounded-4xl bg-surface p-6">
					<AppText variant="title" accessibilityRole="header">
						{title}
					</AppText>
					<AppText variant="body" tone="secondary" className="mb-4">
						{message}
					</AppText>
					<Button
						label={confirmLabel}
						onPress={onConfirm}
						className={cn(destructive ? "bg-danger" : "")}
					/>
					<Button
						label={cancelLabel}
						onPress={onCancel}
						variant="ghost"
						size="md"
					/>
				</View>
			</View>
		</Modal>
	);
}
