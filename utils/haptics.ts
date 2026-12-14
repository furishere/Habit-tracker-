import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

export async function triggerSelectionHaptic(enabled: boolean): Promise<void> {
  if (!enabled || Platform.OS === 'web') return;
  try {
    await Haptics.selectionAsync();
  } catch {
    // Ignore on unsupported devices
  }
}

export async function triggerImpactHaptic(
  enabled: boolean,
  style: Haptics.ImpactFeedbackStyle = Haptics.ImpactFeedbackStyle.Medium
): Promise<void> {
  if (!enabled || Platform.OS === 'web') return;
  try {
    await Haptics.impactAsync(style);
  } catch {
    // Ignore on unsupported devices
  }
}

export async function triggerSuccessHaptic(enabled: boolean): Promise<void> {
  if (!enabled || Platform.OS === 'web') return;
  try {
    await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
  } catch {
    // Ignore on unsupported devices
  }
}
