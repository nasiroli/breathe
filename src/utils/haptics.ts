import * as Haptics from 'expo-haptics';

export type FeedbackStyle = 'soft' | 'light' | 'success' | 'selection';

/** Haptics are always best-effort and never block the UI. */
export async function feedback(style: FeedbackStyle = 'soft', enabled = true): Promise<void> {
  if (!enabled) return;
  try {
    switch (style) {
      case 'soft':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Soft);
        break;
      case 'light':
        await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
        break;
      case 'success':
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
        break;
      case 'selection':
        await Haptics.selectionAsync();
        break;
    }
  } catch {
    // Some simulators / web targets do not support haptics.
  }
}
