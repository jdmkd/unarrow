import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import type { EngineEvent } from '@/game/core';
import { createPlatformAudioBackend } from '@/platform/audioBackend';
import { createPlatformHapticBackend } from '@/platform/hapticBackend';
import { createAudioController } from './audioManager';
import { createHapticController } from './hapticManager';
import type { HapticFeedbackKind, SoundEffectId } from './types';

interface FeedbackContextValue {
  readonly audioMuted: boolean;
  readonly setAudioMuted: (muted: boolean) => void;
  readonly hapticsEnabled: boolean;
  readonly setHapticsEnabled: (enabled: boolean) => void;
  readonly playSound: (sound: SoundEffectId) => void;
  readonly triggerHaptic: (kind: HapticFeedbackKind) => void;
  readonly handleEngineEvents: (events: readonly EngineEvent[]) => void;
}

const FeedbackContext = createContext<FeedbackContextValue | null>(null);

export function FeedbackProvider({ children }: { readonly children: ReactNode }) {
  const [audioMuted, setAudioMutedState] = useState(false);
  const [hapticsEnabled, setHapticsEnabledState] = useState(true);

  const [audioController] = useState(() => createAudioController(createPlatformAudioBackend()));
  const [hapticController] = useState(() => createHapticController(createPlatformHapticBackend()));

  useEffect(() => {
    return () => {
      audioController.dispose();
    };
  }, [audioController]);

  const setAudioMuted = useCallback(
    (muted: boolean) => {
      audioController.setMuted(muted);
      setAudioMutedState(muted);
    },
    [audioController],
  );

  const setHapticsEnabled = useCallback(
    (enabled: boolean) => {
      hapticController.setEnabled(enabled);
      setHapticsEnabledState(enabled);
    },
    [hapticController],
  );

  const playSound = useCallback(
    (sound: SoundEffectId) => {
      audioController.play(sound);
    },
    [audioController],
  );

  const triggerHaptic = useCallback(
    (kind: HapticFeedbackKind) => {
      hapticController.trigger(kind);
    },
    [hapticController],
  );

  const handleEngineEvents = useCallback(
    (events: readonly EngineEvent[]) => {
      for (const evt of events) {
        switch (evt.type) {
          case 'ARROW_CLEARED':
            audioController.play('validMove');
            hapticController.trigger('validMove');
            break;
          case 'MOVE_REJECTED':
            if (evt.reason === 'blocked') {
              audioController.play('invalidMove');
              hapticController.trigger('invalidMove');
            }
            break;
          case 'LEVEL_SOLVED':
            audioController.play('completion');
            hapticController.trigger('completion');
            break;
          case 'HINT_RECORDED':
            audioController.play('tap');
            break;
          case 'BOARD_STUCK':
            audioController.play('invalidMove');
            break;
        }
      }
    },
    [audioController, hapticController],
  );

  const value = useMemo<FeedbackContextValue>(
    () => ({
      audioMuted,
      setAudioMuted,
      hapticsEnabled,
      setHapticsEnabled,
      playSound,
      triggerHaptic,
      handleEngineEvents,
    }),
    [
      audioMuted,
      setAudioMuted,
      hapticsEnabled,
      setHapticsEnabled,
      playSound,
      triggerHaptic,
      handleEngineEvents,
    ],
  );

  return <FeedbackContext.Provider value={value}>{children}</FeedbackContext.Provider>;
}

export function useFeedback(): FeedbackContextValue {
  const ctx = useContext(FeedbackContext);
  if (!ctx) {
    throw new Error('useFeedback must be used within a FeedbackProvider');
  }
  return ctx;
}
