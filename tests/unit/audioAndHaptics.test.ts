import { describe, expect, it, vi } from 'vitest';
import { createAudioController } from '@/audio/audioManager';
import { createHapticController } from '@/audio/hapticManager';

describe('createAudioController', () => {
  it('respects mute, volume clamping, and per-sound rate limiting', () => {
    let clock = 1000;
    const playMock = vi.fn();
    const disposeMock = vi.fn();
    const controller = createAudioController(
      { play: playMock, dispose: disposeMock },
      { initialVolume: 0.75, minIntervalMs: 50, now: () => clock },
    );

    controller.play('validMove');
    expect(playMock).toHaveBeenCalledTimes(1);
    expect(playMock).toHaveBeenLastCalledWith('validMove', 0.75);

    // Rate-limited within 50ms
    clock += 20;
    controller.play('validMove');
    expect(playMock).toHaveBeenCalledTimes(1);

    // Different sound is allowed
    controller.play('invalidMove');
    expect(playMock).toHaveBeenCalledTimes(2);

    // After interval passes, same sound plays again
    clock += 40;
    controller.play('validMove');
    expect(playMock).toHaveBeenCalledTimes(3);

    // Mute suppresses playback
    controller.setMuted(true);
    expect(controller.isMuted()).toBe(true);
    clock += 100;
    controller.play('completion');
    expect(playMock).toHaveBeenCalledTimes(3);

    // Volume clamping
    controller.setMuted(false);
    controller.setVolume(2.5);
    expect(controller.getVolume()).toBe(1);
    controller.setVolume(-1);
    expect(controller.getVolume()).toBe(0);
    controller.play('tap');
    expect(playMock).toHaveBeenCalledTimes(3);

    controller.dispose();
    expect(disposeMock).toHaveBeenCalledTimes(1);
  });

  it('falls back silently if audio backend throws', () => {
    const controller = createAudioController({
      play() {
        throw new Error('Audio device unavailable');
      },
      dispose() {
        throw new Error('Dispose failed');
      },
    });

    expect(() => controller.play('tap')).not.toThrow();
    expect(() => controller.dispose()).not.toThrow();
  });
});

describe('createHapticController', () => {
  it('respects enable setting, rate limiting, and error fallback', () => {
    let clock = 500;
    const triggerMock = vi.fn();
    const haptics = createHapticController(
      { trigger: triggerMock },
      { initialEnabled: true, minIntervalMs: 60, now: () => clock },
    );

    haptics.trigger('validMove');
    expect(triggerMock).toHaveBeenCalledTimes(1);

    clock += 30;
    haptics.trigger('invalidMove');
    expect(triggerMock).toHaveBeenCalledTimes(1);

    clock += 40;
    haptics.trigger('completion');
    expect(triggerMock).toHaveBeenCalledTimes(2);

    haptics.setEnabled(false);
    expect(haptics.isEnabled()).toBe(false);
    clock += 100;
    haptics.trigger('validMove');
    expect(triggerMock).toHaveBeenCalledTimes(2);

    const faulty = createHapticController({
      trigger() {
        throw new Error('Haptic hardware missing');
      },
    });
    expect(() => faulty.trigger('validMove')).not.toThrow();
  });
});
