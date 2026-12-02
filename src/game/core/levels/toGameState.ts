import { createGameState } from '../rules/engine';
import type { ArrowEntity, BlockerEntity, GameState } from '../types';
import type { LevelDefinition } from './types';

/**
 * Converts a validated `LevelDefinition` into an initial `GameState`.
 */
export function levelToGameState(level: LevelDefinition): GameState {
  const arrows: ArrowEntity[] = level.arrows.map((arrow) => ({
    id: arrow.id,
    row: arrow.row,
    col: arrow.col,
    direction: arrow.direction,
    length: arrow.length ?? 1,
    state: 'active',
  }));

  const blockers: BlockerEntity[] = (level.blockers ?? []).map((blocker) => ({
    id: blocker.id,
    row: blocker.row,
    col: blocker.col,
    kind: blocker.kind,
  }));

  return createGameState({
    levelId: level.id,
    board: {
      width: level.width,
      height: level.height,
      blockers,
    },
    arrows,
    parMoves: level.metadata?.parMoves ?? arrows.length,
  });
}
