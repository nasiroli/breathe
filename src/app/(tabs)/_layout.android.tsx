import { CustomTabBar } from "@/components/navigation/CustomTabBar";
import { Tabs } from "expo-router/js-tabs";

export default function TabsLayout() {
	return (
		<Tabs
			tabBar={props => <CustomTabBar {...props} />}
			screenOptions={{ headerShown: false }}
		>
			<Tabs.Screen name="(home)" options={{ title: "Home" }} />
			<Tabs.Screen name="breathe" options={{ title: "Breathe" }} />
			<Tabs.Screen name="meditate" options={{ title: "Meditate" }} />
			<Tabs.Screen name="journal" options={{ title: "Journal" }} />
			<Tabs.Screen name="progress" options={{ title: "Progress" }} />
		</Tabs>
	);
}
