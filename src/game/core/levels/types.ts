import type { BlockerKind, Direction } from '../types';

export const SUPPORTED_LEVEL_VERSION = 1 as const;
export const MIN_BOARD_SIZE = 2;
export const MAX_BOARD_SIZE = 12;
export const MIN_DIFFICULTY = 1;
export const MAX_DIFFICULTY = 10;

export interface LevelArrowDefinition {
  readonly id: string;
  readonly row: number;
  readonly col: number;
  readonly direction: Direction;
  readonly length?: number;
}

export interface LevelBlockerDefinition {
  readonly id: string;
  readonly row: number;
  readonly col: number;
  readonly kind: BlockerKind;
}

export interface LevelMetadata {
  readonly title?: string;
  readonly parMoves?: number;
  readonly hint?: string;
  readonly author?: string;
}

export interface LevelDefinition {
  readonly id: string;
  readonly version: typeof SUPPORTED_LEVEL_VERSION;
  readonly worldId: string;
  readonly difficulty: number;
  readonly width: number;
  readonly height: number;
  readonly arrows: readonly LevelArrowDefinition[];
  readonly blockers?: readonly LevelBlockerDefinition[];
  readonly metadata?: LevelMetadata;
}

export type ValidationStage = 'schema' | 'structure' | 'solvability' | 'pack';

export interface ValidationIssue {
  readonly stage: ValidationStage;
  readonly code: string;
  readonly message: string;
  readonly path?: string;
}
