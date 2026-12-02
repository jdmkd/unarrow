import { levelToGameState } from '../levels/toGameState';
import type { LevelDefinition } from '../levels/types';
import { getValidArrowIds } from '../movement/validateMove';
import { applyMove, isSolved } from '../rules/engine';
import type { GameState } from '../types';

export interface SolveLevelOptions {
  readonly maxStates?: number;
}

export type SolveLevelResult =
  | {
      readonly solvable: true;
      readonly solution: readonly string[];
      readonly minMoves: number;
      readonly statesExplored: number;
    }
  | {
      readonly solvable: false;
      readonly reason: 'deadlock' | 'search_limit_exceeded';
      readonly statesExplored: number;
    };

function stateSignature(state: GameState): string {
  return state.arrows.map((arrow) => (arrow.state === 'cleared' ? '0' : '1')).join('');
}

/**
 * Deterministically checks whether a structurally valid level is solvable
 * using bounded DFS with visited-state memoization.
 */
export function solveLevel(
  level: LevelDefinition,
  options: SolveLevelOptions = {},
): SolveLevelResult {
  const maxStates = options.maxStates ?? 10_000;
  const initialState = levelToGameState(level);
  const visited = new Set<string>();
  let statesExplored = 0;

  function dfs(state: GameState, path: string[]): SolveLevelResult | null {
    if (isSolved(state)) {
      return {
        solvable: true,
        solution: path,
        minMoves: path.length,
        statesExplored,
      };
    }

    if (statesExplored >= maxStates) {
      return {
        solvable: false,
        reason: 'search_limit_exceeded',
        statesExplored,
      };
    }

    const sig = stateSignature(state);
    if (visited.has(sig)) {
      return null;
    }
    visited.add(sig);
    statesExplored += 1;

    const validIds = getValidArrowIds(state);
    for (const arrowId of validIds) {
      const next = applyMove(state, { type: 'TAP_ARROW', arrowId }).state;
      const result = dfs(next, [...path, arrowId]);
      if (result) {
        return result;
      }
    }

    return null;
  }

  const found = dfs(initialState, []);
  if (found) {
    return found;
  }

  return {
    solvable: false,
    reason: 'deadlock',
    statesExplored,
  };
}
