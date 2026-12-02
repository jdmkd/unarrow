export { DIRECTION_DELTAS, getArrowCells, oppositeDirection, stepCoord } from './arrows/direction';
export { buildOccupancyGrid, coordKey, isInsideBoard, type OccupancyEntry } from './board/board';
export { traceArrowPath, type RaycastResult } from './collision/raycast';
export { levelToGameState } from './levels/toGameState';
export {
  MAX_BOARD_SIZE,
  MAX_DIFFICULTY,
  MIN_BOARD_SIZE,
  MIN_DIFFICULTY,
  SUPPORTED_LEVEL_VERSION,
  type LevelArrowDefinition,
  type LevelBlockerDefinition,
  type LevelDefinition,
  type LevelMetadata,
  type ValidationIssue,
  type ValidationStage,
} from './levels/types';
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
export { solveLevel, type SolveLevelOptions, type SolveLevelResult } from './solver/solveLevel';
export { parseLevel, parseLevelJson, type ParseLevelResult } from './validation/parseLevel';
export {
  validateLevel,
  validateLevelPack,
  type LevelPackValidationResult,
  type LevelValidationResult,
} from './validation/validateLevel';
export { validateLevelStructure } from './validation/validateStructure';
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
