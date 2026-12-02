import { DIRECTION_DELTAS, type Direction } from '@/game/core';

export const ANIMATION_TIMING = {
  tapFeedbackMs: 110,
  arrowExitMs: 220,
  invalidShakeMs: 240,
  levelCompleteMs: 420,
  levelTransitionMs: 200,
} as const;

export interface MotionOffset {
  readonly dx: number;
  readonly dy: number;
}

/**
 * Computes the pixel translation needed for a cleared arrow to glide
 * smoothly past the board boundary along its `direction`.
 */
export function computeArrowExitOffset(
  direction: Direction,
  traversedCellCount: number,
  cellSize: number,
  cellGap: number,
): MotionOffset {
  const delta = DIRECTION_DELTAS[direction];
  const steps = Math.max(1, traversedCellCount + 1);
  const distance = steps * (cellSize + cellGap);
  return {
    dx: delta.col * distance,
    dy: delta.row * distance,
  };
}

/**
 * Computes a short directional nudge vector when an arrow is blocked.
 */
export function computeBlockedNudgeVector(direction: Direction, distancePx = 6): MotionOffset {
  const delta = DIRECTION_DELTAS[direction];
  return {
    dx: delta.col * distancePx,
    dy: delta.row * distancePx,
  };
}
