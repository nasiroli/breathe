import type { SemanticColors } from "@/theme/tokens";

/**
 * Native stack headers: platform back control on a bar that matches the app
 * background. Screens opt into a large title with `largeTitleOptions`.
 */
export function nativeHeaderOptions(colors: SemanticColors) {
  return {
    headerShown: true,
    headerTitle: "",
    headerLargeTitleEnabled: false,
    headerBackTitle: "",
    headerBackButtonDisplayMode: "minimal" as const,
    headerTintColor: colors.text,
    headerTitleStyle: { color: colors.text },
    headerBlurEffect: "none" as const,
    headerLargeStyle: { backgroundColor: 'transparent' },
    headerLargeTitleStyle: { color: colors.text, fontWeight: '600' as const },
    headerLargeTitleShadowVisible: false,
    headerShadowVisible: false,
  };
}

/** iOS large title for the main hub screens. */
export function largeTitleOptions(title: string) {
  return {
    title,
    headerTitle: title,
    headerLargeTitleEnabled: true,
    headerLargeTitleShadowVisible: false,
  };
}
