import type { AudioBackend, AudioController, SoundEffectId } from './types';

export interface AudioControllerOptions {
  readonly initialMuted?: boolean;
  readonly initialVolume?: number;
  readonly minIntervalMs?: number;
  readonly now?: () => number;
}

function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 1;
  return Math.max(0, Math.min(1, value));
}

/**
 * Creates a deterministic, rate-limited audio controller with mute/volume controls
 * and safe silent-mode fallback if the underlying backend fails.
 */
export function createAudioController(
  backend: AudioBackend,
  options: AudioControllerOptions = {},
): AudioController {
  let muted = options.initialMuted ?? false;
  let volume = clampVolume(options.initialVolume ?? 0.8);
  const minIntervalMs = options.minIntervalMs ?? 45;
  const now = options.now ?? (() => Date.now());
  const lastPlayedAt = new Map<SoundEffectId, number>();

  return {
    play(sound: SoundEffectId) {
      if (muted || volume <= 0) {
        return;
      }

      const timestamp = now();
      const prev = lastPlayedAt.get(sound);
      if (prev !== undefined && timestamp - prev < minIntervalMs) {
        return;
      }
      lastPlayedAt.set(sound, timestamp);

      try {
        backend.play(sound, volume);
      } catch {
        // Silent fallback: audio errors must never interrupt gameplay.
      }
    },

    isMuted() {
      return muted;
    },

    setMuted(nextMuted: boolean) {
      muted = nextMuted;
    },

    getVolume() {
      return volume;
    },

    setVolume(nextVolume: number) {
      volume = clampVolume(nextVolume);
    },

    dispose() {
      try {
        backend.dispose();
      } catch {
        // Ignore cleanup failures.
      }
    },
  };
}
