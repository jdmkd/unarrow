import { traceArrowPath } from '../collision/raycast';
import type { GameState, MoveValidationResult } from '../types';

/**
 * Validates whether tapping `arrowId` is a legal move in the current `GameState`.
 */
export function validateMove(state: GameState, arrowId: string): MoveValidationResult {
  if (state.status !== 'playing') {
    return {
      valid: false,
      arrowId,
      reason: 'game_not_playing',
    };
  }

  const arrow = state.arrows.find((item) => item.id === arrowId);
  if (!arrow) {
    return {
      valid: false,
      arrowId,
      reason: 'not_found',
    };
  }

  if (arrow.state !== 'active') {
    return {
      valid: false,
      arrowId,
      reason: 'already_cleared',
    };
  }

  const ray = traceArrowPath(state.board, state.arrows, arrow);
  if (!ray.clear) {
    return {
      valid: false,
      arrowId,
      reason: 'blocked',
      blockedById: ray.blockedById,
      blockedAt: ray.blockedAt,
    };
  }

  return {
    valid: true,
    arrowId,
    traversedCells: ray.traversedCells,
    exitCoord: ray.exitCoord,
  };
}

/**
 * Returns the IDs of all active arrows that currently have a clear exit path.
 */
export function getValidArrowIds(state: GameState): string[] {
  if (state.status !== 'playing') {
    return [];
  }

  const validIds: string[] = [];
  for (const arrow of state.arrows) {
    if (arrow.state !== 'active') {
      continue;
    }
    const ray = traceArrowPath(state.board, state.arrows, arrow);
    if (ray.clear) {
      validIds.push(arrow.id);
    }
  }
  return validIds;
}

/**
 * Returns true if at least one active arrow can currently exit the board.
 */
export function hasAnyValidMove(state: GameState): boolean {
  if (state.status !== 'playing') {
    return false;
  }

  for (const arrow of state.arrows) {
    if (arrow.state !== 'active') {
      continue;
    }
    if (traceArrowPath(state.board, state.arrows, arrow).clear) {
      return true;
    }
  }

  return false;
}
