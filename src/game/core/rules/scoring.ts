import type { GameState, ScoreResult } from '../types';

const BASE_CLEAR_SCORE = 1000;
const EXTRA_MOVE_PENALTY = 50;
const INVALID_TAP_PENALTY = 25;
const HINT_PENALTY = 150;
const MIN_SCORE = 100;

/**
 * Calculates the 1-to-3 star rating for a solved level.
 * - 3 stars: solved within `parMoves` and without hints
 * - 2 stars: solved within `parMoves + 2` (or with at most 1 hint)
 * - 1 star: solved otherwise
 */
export function calculateStars(moveCount: number, parMoves: number, hintsUsed: number): 1 | 2 | 3 {
  if (moveCount <= parMoves && hintsUsed === 0) {
    return 3;
  }
  if (moveCount <= parMoves + 2 && hintsUsed <= 1) {
    return 2;
  }
  return 1;
}

/**
 * Calculates the deterministic completion score and star rating from a solved `GameState`.
 */
export function calculateScore(
  state: Pick<GameState, 'moveCount' | 'parMoves' | 'invalidTapCount' | 'hintsUsed'>,
): ScoreResult {
  const extraMoves = Math.max(0, state.moveCount - state.parMoves);
  const rawScore =
    BASE_CLEAR_SCORE -
    extraMoves * EXTRA_MOVE_PENALTY -
    state.invalidTapCount * INVALID_TAP_PENALTY -
    state.hintsUsed * HINT_PENALTY;

  return {
    score: Math.max(MIN_SCORE, rawScore),
    stars: calculateStars(state.moveCount, state.parMoves, state.hintsUsed),
  };
}
