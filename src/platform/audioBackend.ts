import { createAudioPlayer, type AudioPlayer, type AudioSource } from 'expo-audio';
import { Platform } from 'react-native';
import type { AudioBackend, SoundEffectId } from '@/audio/types';

import completionAsset from '../../assets/audio/completion.wav';
import invalidMoveAsset from '../../assets/audio/invalidMove.wav';
import tapAsset from '../../assets/audio/tap.wav';
import validMoveAsset from '../../assets/audio/validMove.wav';

const SOUND_ASSETS: Record<SoundEffectId, AudioSource> = {
  tap: tapAsset as AudioSource,
  button: tapAsset as AudioSource,
  validMove: validMoveAsset as AudioSource,
  invalidMove: invalidMoveAsset as AudioSource,
  completion: completionAsset as AudioSource,
};

function createWebAudioBackend(): AudioBackend {
  let ctx: AudioContext | null = null;

  const getContext = (): AudioContext | null => {
    if (typeof window === 'undefined') return null;
    if (!ctx) {
      const AudioCtx =
        window.AudioContext ??
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      ctx = new AudioCtx();
    }
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => undefined);
    }
    return ctx;
  };

  const playTone = (
    context: AudioContext,
    startFreq: number,
    endFreq: number,
    durationSec: number,
    gainLevel: number,
    delaySec = 0,
  ) => {
    const startTime = context.currentTime + delaySec;
    const osc = context.createOscillator();
    const gain = context.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(startFreq, startTime);
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), startTime + durationSec);

    gain.gain.setValueAtTime(0.0001, startTime);
    gain.gain.linearRampToValueAtTime(gainLevel, startTime + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.0001, startTime + durationSec);

    osc.connect(gain);
    gain.connect(context.destination);
    osc.start(startTime);
    osc.stop(startTime + durationSec + 0.01);
  };

  return {
    play(sound, volume) {
      const context = getContext();
      if (!context) return;

      const v = Math.max(0, Math.min(1, volume)) * 0.16;
      switch (sound) {
        case 'tap':
        case 'button':
          playTone(context, 520, 320, 0.045, v);
          break;
        case 'validMove':
          playTone(context, 440, 660, 0.09, v);
          break;
        case 'invalidMove':
          playTone(context, 175, 115, 0.095, v * 1.15);
          break;
        case 'completion':
          playTone(context, 523.25, 523.25, 0.14, v);
          playTone(context, 783.99, 783.99, 0.18, v, 0.07);
          break;
      }
    },

    dispose() {
      if (ctx) {
        ctx.close().catch(() => undefined);
        ctx = null;
      }
    },
  };
}

function createNativeAudioBackend(): AudioBackend {
  const players = new Map<SoundEffectId, AudioPlayer>();

  const getPlayer = (sound: SoundEffectId): AudioPlayer | null => {
    const existing = players.get(sound);
    if (existing) return existing;

    try {
      const player = createAudioPlayer(SOUND_ASSETS[sound]);
      players.set(sound, player);
      return player;
    } catch {
      return null;
    }
  };

  // Preload core gameplay sounds
  (['tap', 'validMove', 'invalidMove', 'completion'] as const).forEach((id) => {
    getPlayer(id);
  });

  return {
    play(sound, volume) {
      const player = getPlayer(sound);
      if (!player) return;

      player.volume = volume;
      player.seekTo(0).catch(() => undefined);
      player.play();
    },

    dispose() {
      for (const player of players.values()) {
        try {
          player.remove();
        } catch {
          // Ignore disposal errors
        }
      }
      players.clear();
    },
  };
}

/**
 * Creates a platform-appropriate audio backend (Web Audio API on Web,
 * preloaded local WAVs via `expo-audio` on Android/iOS).
 */
export function createPlatformAudioBackend(): AudioBackend {
  if (Platform.OS === 'web') {
    return createWebAudioBackend();
  }
  return createNativeAudioBackend();
}
