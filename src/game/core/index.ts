export { DIRECTION_DELTAS, getArrowCells, oppositeDirection, stepCoord } from './arrows/direction';
export { buildOccupancyGrid, coordKey, isInsideBoard, type OccupancyEntry } from './board/board';
export { traceArrowPath, type RaycastResult } from './collision/raycast';
export { getValidArrowIds, hasAnyValidMove, validateMove } from './movement/validateMove';
export {
  applyMove,
  createGameState,
  isSolved,
  replayActions,
  type ApplyMoveResult,
  type CreateGameStateParams,
} from './rules/engine';
export { calculateScore, calculateStars } from './rules/scoring';
export type {
  ArrowEntity,
  ArrowState,
  BlockerEntity,
  BlockerKind,
  Board,
  Coord,
  Direction,
  EngineEvent,
  GameState,
  GameStatus,
  MoveRecord,
  MoveRejectionReason,
  MoveValidationResult,
  PlayerAction,
  ScoreResult,
} from './types';
