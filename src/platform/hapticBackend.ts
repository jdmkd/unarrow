import * as ExpoHaptics from 'expo-haptics';
import { Platform } from 'react-native';
import type { HapticBackend } from '@/audio/types';

/**
 * Creates a platform-appropriate haptic backend (`expo-haptics` on Android/iOS,
 * safe no-op on Web).
 */
export function createPlatformHapticBackend(): HapticBackend {
  if (Platform.OS === 'web') {
    return {
      trigger() {
        // No-op on desktop web
      },
    };
  }

  return {
    trigger(kind) {
      switch (kind) {
        case 'validMove':
          ExpoHaptics.impactAsync(ExpoHaptics.ImpactFeedbackStyle.Light).catch(() => undefined);
          break;
        case 'invalidMove':
          ExpoHaptics.notificationAsync(ExpoHaptics.NotificationFeedbackType.Error).catch(
            () => undefined,
          );
          break;
        case 'completion':
          ExpoHaptics.notificationAsync(ExpoHaptics.NotificationFeedbackType.Success).catch(
            () => undefined,
          );
          break;
      }
    },
  };
}
