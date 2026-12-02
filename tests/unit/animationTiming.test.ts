import { describe, expect, it } from 'vitest';
import {
  ANIMATION_TIMING,
  computeArrowExitOffset,
  computeBlockedNudgeVector,
} from '@/animation/timing';

describe('animation timing and motion math', () => {
  it('defines consistent, non-blocking animation durations', () => {
    expect(ANIMATION_TIMING.tapFeedbackMs).toBeGreaterThanOrEqual(80);
    expect(ANIMATION_TIMING.tapFeedbackMs).toBeLessThanOrEqual(140);
    expect(ANIMATION_TIMING.arrowExitMs).toBeGreaterThanOrEqual(150);
    expect(ANIMATION_TIMING.arrowExitMs).toBeLessThanOrEqual(300);
    expect(ANIMATION_TIMING.levelCompleteMs).toBeGreaterThanOrEqual(400);
    expect(ANIMATION_TIMING.levelCompleteMs).toBeLessThanOrEqual(800);
    expect(ANIMATION_TIMING.levelTransitionMs).toBeGreaterThanOrEqual(150);
    expect(ANIMATION_TIMING.levelTransitionMs).toBeLessThanOrEqual(250);
  });

  it('computes directional exit offsets across all 4 cardinal directions', () => {
    expect(computeArrowExitOffset('right', 2, 50, 8)).toEqual({ dx: 174, dy: 0 });
    expect(computeArrowExitOffset('left', 1, 50, 8)).toEqual({ dx: -116, dy: 0 });
    expect(computeArrowExitOffset('up', 0, 50, 8)).toEqual({ dx: 0, dy: -58 });
    expect(computeArrowExitOffset('down', 3, 50, 8)).toEqual({ dx: 0, dy: 232 });
  });

  it('computes directional blocked-tap nudge vectors', () => {
    expect(computeBlockedNudgeVector('right', 6)).toEqual({ dx: 6, dy: 0 });
    expect(computeBlockedNudgeVector('left', 6)).toEqual({ dx: -6, dy: 0 });
    expect(computeBlockedNudgeVector('up', 6)).toEqual({ dx: 0, dy: -6 });
    expect(computeBlockedNudgeVector('down', 6)).toEqual({ dx: 0, dy: 6 });
  });
});
