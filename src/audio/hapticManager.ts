import type { HapticBackend, HapticController, HapticFeedbackKind } from './types';

export interface HapticControllerOptions {
  readonly initialEnabled?: boolean;
  readonly minIntervalMs?: number;
  readonly now?: () => number;
}

/**
 * Creates a rate-limited haptic controller with enable/disable setting
 * and safe no-op fallback if device haptics fail.
 */
export function createHapticController(
  backend: HapticBackend,
  options: HapticControllerOptions = {},
): HapticController {
  let enabled = options.initialEnabled ?? true;
  const minIntervalMs = options.minIntervalMs ?? 60;
  const now = options.now ?? (() => Date.now());
  let lastTriggeredAt = -Infinity;

  return {
    trigger(kind: HapticFeedbackKind) {
      if (!enabled) {
        return;
      }

      const timestamp = now();
      if (timestamp - lastTriggeredAt < minIntervalMs) {
        return;
      }
      lastTriggeredAt = timestamp;

      try {
        backend.trigger(kind);
      } catch {
        // Haptic errors must never interrupt gameplay.
      }
    },

    isEnabled() {
      return enabled;
    },

    setEnabled(nextEnabled: boolean) {
      enabled = nextEnabled;
    },
  };
}
