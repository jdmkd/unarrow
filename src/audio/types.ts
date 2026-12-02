export type SoundEffectId = 'tap' | 'validMove' | 'invalidMove' | 'completion' | 'button';

export type HapticFeedbackKind = 'validMove' | 'invalidMove' | 'completion';

export interface AudioBackend {
  play(sound: SoundEffectId, volume: number): void;
  dispose(): void;
}

export interface HapticBackend {
  trigger(kind: HapticFeedbackKind): void;
}

export interface AudioController {
  play(sound: SoundEffectId): void;
  isMuted(): boolean;
  setMuted(muted: boolean): void;
  getVolume(): number;
  setVolume(volume: number): void;
  dispose(): void;
}

export interface HapticController {
  trigger(kind: HapticFeedbackKind): void;
  isEnabled(): boolean;
  setEnabled(enabled: boolean): void;
}
