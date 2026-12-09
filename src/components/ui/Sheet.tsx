import { Modal, Pressable, View } from "react-native";

import { AppText } from "@/components/ui/AppText";
import { IconButton } from "@/components/ui/IconButton";
import { Cancel01Icon as X } from "@hugeicons/core-free-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type SheetProps = {
	visible: boolean;
	title: string;
	subtitle?: string;
	onClose: () => void;
	children: React.ReactNode;
};

export function Sheet({
	visible,
	title,
	subtitle,
	onClose,
	children,
}: SheetProps) {
	const insets = useSafeAreaInsets();
	return (
		<Modal
			visible={visible}
			transparent
			animationType="slide"
			onRequestClose={onClose}
			accessibilityViewIsModal
		>
			<View className="flex-1 justify-end bg-overlay">
				<Pressable
					className="absolute inset-0"
					onPress={onClose}
					accessibilityLabel="Close sheet"
				/>
				<View
					className="rounded-t-4xl bg-background px-6 pt-5 max-h-5/6"
					style={{ paddingBottom: insets.bottom + 32 }}
				>
					<View className="flex-row items-start justify-between gap-3 mb-5">
						<View className="shrink gap-1">
							<AppText variant="title" accessibilityRole="header">
								{title}
							</AppText>
							{subtitle ? (
								<AppText variant="small" tone="secondary">
									{subtitle}
								</AppText>
							) : null}
						</View>
						<IconButton icon={X} label="Close" onPress={onClose} />
					</View>
					{children}
				</View>
			</View>
		</Modal>
	);
}
