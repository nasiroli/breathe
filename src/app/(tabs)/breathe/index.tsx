import {
	CirclePlusIcon as CirclePlus,
	HeartIcon as Heart,
	Search01Icon as Search,
	WindIcon as Wind,
} from "@hugeicons/core-free-icons";
import { Platform, Pressable, TextInput, View } from "react-native";
import { Stack, router, Link } from "expo-router";
import { useMemo, useState } from "react";

import { AppText } from "@/components/ui/AppText";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { EXERCISE_CATEGORIES } from "@/constants/app";
import { EmptyState } from "@/components/ui/EmptyState";
import { ExerciseCard } from "@/components/cards/ExerciseCard";
import { HugeiconsIcon } from "@hugeicons/react-native";
import { Screen } from "@/components/ui/Screen";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { cn } from "@/utils/cn";
import { feedback } from "@/utils/haptics";
import { useAppStore } from "@/stores/appStore";
import { useExercisesQuery } from "@/data/queries";
import { useRefreshOnFocus } from "@/data/useRefreshOnFocus";
import { useTheme } from "@/theme";
import { useToggleFavoriteMutation } from "@/data/mutations";
import { largeTitleOptions } from "@/theme/nativeHeader";

export default function BreatheLibraryScreen() {
	const { colors, isDark } = useTheme();
	const headerInk = isDark ? colors.background : colors.primaryStrong;
	const headerRight = () => (
		<Link href={{ pathname: "/breathing/create" }} asChild>
			<Pressable
				accessibilityRole="button"
				accessibilityLabel="Create a custom exercise"
				className="p-1.5 active:opacity-70">
				<HugeiconsIcon icon={CirclePlus} size={20} color={headerInk} strokeWidth={2} />
			</Pressable>
		</Link>
	);

	const { data: exercises = [] } = useExercisesQuery();
	useRefreshOnFocus();
	const toggleFavorite = useToggleFavoriteMutation();
	const haptics = useAppStore(s => s.settings.haptics);
	const [search, setSearch] = useState("");
	const [category, setCategory] = useState<string>("All");
	const [favoritesOnly, setFavoritesOnly] = useState(false);

	const filtered = useMemo(() => {
		const query = search.trim().toLowerCase();
		return exercises.filter(exercise => {
			if (favoritesOnly && !exercise.is_favorite) return false;
			if (category !== "All" && exercise.category !== category)
				return false;
			if (!query) return true;
			return `${exercise.name} ${exercise.description} ${exercise.category} ${exercise.purpose}`
				.toLowerCase()
				.includes(query);
		});
	}, [exercises, search, category, favoritesOnly]);

	const featured =
		exercises.find(e => e.is_favorite && e.is_builtin) ??
		exercises.find(e => e.slug === "box-breathing");
	const recommended = exercises
		.filter(e => !e.is_favorite && e.is_builtin)
		.slice(0, 3);
	const custom = exercises.filter(e => !e.is_builtin);
	// Custom exercises get their own section in the unfiltered view, so keep them out of
	// the main list there to avoid showing the same card twice.
	const unfiltered = category === "All" && !favoritesOnly && !search.trim();
	const mainList = unfiltered ? filtered.filter(e => e.is_builtin) : filtered;

	const toggle = (id: number) => {
		void feedback("selection", haptics);
		toggleFavorite.mutate({ itemType: "exercise", itemId: id });
	};

	const open = (id: number) =>
		router.push({
			pathname: "/(tabs)/breathe/[exerciseId]",
			params: { exerciseId: String(id) },
		});

	return (
		<>
			<Stack.Screen options={{ ...largeTitleOptions("Breathe"), headerRight }} />

			{Platform.OS === "ios" && (
				<Stack.SearchBar
					placeholder="Search exercises"
					onChangeText={e => setSearch(e.nativeEvent.text)}
					tintColor={colors.textMuted}
				/>
			)}

			<Screen bottomInset={24} safeTop={false}>
				<View className="flex-1 gap-1">
					<AppText variant="body" tone="secondary">
						Gentle patterns for however you feel.
					</AppText>
				</View>

				<View
					className={cn(
						"flex-row items-center h-12 ios:hidden",
						"bg-surface rounded-full px-4 mt-8",
					)}
					style={{ gap: 10 }}
				>
					<HugeiconsIcon
						icon={Search}
						size={19}
						color={colors.textMuted}
						strokeWidth={1.7}
					/>
					<TextInput
						value={search}
						onChangeText={setSearch}
						placeholder="Search exercises"
						placeholderTextColor={colors.textMuted}
						accessibilityLabel="Search breathing exercises"
						returnKeyType="search"
						className="flex-1 text-base p-0"
						style={{ color: colors.text }}
					/>
				</View>

				<View className="flex-row flex-wrap gap-2 mt-4">
					{EXERCISE_CATEGORIES.map(item => (
						<Chip
							key={item}
							label={item}
							selected={category === item}
							onPress={() => setCategory(item)}
						/>
					))}
					<Chip
						label="♡ Favorites"
						selected={favoritesOnly}
						onPress={() => setFavoritesOnly(v => !v)}
					/>
				</View>

				{!favoritesOnly &&
				category === "All" &&
				!search.trim() &&
				featured ? (
					<>
						<SectionHeader
							title="Featured"
							subtitle="A good place to begin"
						/>
						<ExerciseCard
							exercise={featured}
							variant="featured"
							onPress={() => open(featured.id)}
							onToggleFavorite={() => toggle(featured.id)}
						/>
					</>
				) : null}

				<SectionHeader
					title={favoritesOnly ? "Your favorites" : "All exercises"}
					subtitle={
						mainList.length
							? `${mainList.length} ${mainList.length === 1 ? "exercise" : "exercises"}`
							: undefined
					}
				/>
				{mainList.length ? (
					mainList.map(exercise => (
						<ExerciseCard
							key={exercise.id}
							exercise={exercise}
							onPress={() => open(exercise.id)}
							onToggleFavorite={() => toggle(exercise.id)}
						/>
					))
				) : (
					<EmptyState
						icon={Wind}
						title="Nothing here yet"
						message="Try a different search or category, or create a rhythm of your own."
						actionLabel="Create exercise"
						onAction={() => router.push("/breathing/create")}
					/>
				)}

				{!favoritesOnly &&
				category === "All" &&
				!search.trim() &&
				recommended.length ? (
					<>
						<SectionHeader title="You might also like" />
						{recommended.slice(0, 2).map(exercise => (
							<ExerciseCard
								key={`rec-${exercise.id}`}
								exercise={exercise}
								onPress={() => open(exercise.id)}
								onToggleFavorite={() => toggle(exercise.id)}
							/>
						))}
					</>
				) : null}

				{unfiltered ? (
					<>
						<SectionHeader title="Your own patterns" />
						{custom.length ? (
							custom.map(exercise => (
								<ExerciseCard
									key={`custom-${exercise.id}`}
									exercise={exercise}
									onPress={() => open(exercise.id)}
									onToggleFavorite={() => toggle(exercise.id)}
								/>
							))
						) : (
							<Card
								tone="soft"
								radius="lg"
								className={cn("p-5", "gap-2")}
							>
								<HugeiconsIcon
									icon={Heart}
									size={22}
									color={colors.primary}
									strokeWidth={1.6}
								/>
								<AppText variant="bodyStrong">
									Make it yours
								</AppText>
								<AppText variant="small" tone="secondary">
									Set your own inhale, hold and exhale times.
								</AppText>
								<Button
									label="Create an exercise"
									variant="soft"
									size="md"
									fullWidth={false}
									onPress={() =>
										router.push("/breathing/create")
									}
									className="mt-2"
								/>
							</Card>
						)}
					</>
				) : null}
			</Screen>
		</>
	);
}
