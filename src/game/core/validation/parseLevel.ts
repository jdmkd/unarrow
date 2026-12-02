import {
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
} from '../levels/types';
import type { BlockerKind, Direction } from '../types';

const VALID_DIRECTIONS = new Set<string>(['up', 'down', 'left', 'right']);
const VALID_BLOCKER_KINDS = new Set<string>(['wall']);

export type ParseLevelResult =
  | { readonly ok: true; readonly level: LevelDefinition }
  | { readonly ok: false; readonly errors: readonly ValidationIssue[] };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === 'string' && value.trim().length > 0;
}

function isIntegerInRange(value: unknown, min: number, max: number): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= min && value <= max;
}

function pushSchemaError(
  errors: ValidationIssue[],
  code: string,
  message: string,
  path: string,
): void {
  errors.push({ stage: 'schema', code, message, path });
}

function parseArrow(
  raw: unknown,
  index: number,
  errors: ValidationIssue[],
): LevelArrowDefinition | null {
  const path = `arrows[${index}]`;
  if (!isPlainObject(raw)) {
    pushSchemaError(errors, 'INVALID_ARROW_OBJECT', 'Arrow entry must be an object.', path);
    return null;
  }

  if (!isNonEmptyString(raw.id)) {
    pushSchemaError(
      errors,
      'INVALID_ARROW_ID',
      'Arrow id must be a non-empty string.',
      `${path}.id`,
    );
  }
  if (typeof raw.row !== 'number' || !Number.isInteger(raw.row)) {
    pushSchemaError(errors, 'INVALID_ARROW_ROW', 'Arrow row must be an integer.', `${path}.row`);
  }
  if (typeof raw.col !== 'number' || !Number.isInteger(raw.col)) {
    pushSchemaError(errors, 'INVALID_ARROW_COL', 'Arrow col must be an integer.', `${path}.col`);
  }
  if (typeof raw.direction !== 'string' || !VALID_DIRECTIONS.has(raw.direction)) {
    pushSchemaError(
      errors,
      'INVALID_ARROW_DIRECTION',
      'Arrow direction must be one of up, down, left, right.',
      `${path}.direction`,
    );
  }
  if (raw.length !== undefined && (!Number.isInteger(raw.length) || (raw.length as number) < 1)) {
    pushSchemaError(
      errors,
      'INVALID_ARROW_LENGTH',
      'Arrow length must be an integer >= 1 when provided.',
      `${path}.length`,
    );
  }

  if (
    !isNonEmptyString(raw.id) ||
    typeof raw.row !== 'number' ||
    !Number.isInteger(raw.row) ||
    typeof raw.col !== 'number' ||
    !Number.isInteger(raw.col) ||
    typeof raw.direction !== 'string' ||
    !VALID_DIRECTIONS.has(raw.direction)
  ) {
    return null;
  }

  const arrow: LevelArrowDefinition = {
    id: raw.id,
    row: raw.row,
    col: raw.col,
    direction: raw.direction as Direction,
    ...(typeof raw.length === 'number' ? { length: raw.length } : {}),
  };

  return arrow;
}

function parseBlocker(
  raw: unknown,
  index: number,
  errors: ValidationIssue[],
): LevelBlockerDefinition | null {
  const path = `blockers[${index}]`;
  if (!isPlainObject(raw)) {
    pushSchemaError(errors, 'INVALID_BLOCKER_OBJECT', 'Blocker entry must be an object.', path);
    return null;
  }

  if (!isNonEmptyString(raw.id)) {
    pushSchemaError(
      errors,
      'INVALID_BLOCKER_ID',
      'Blocker id must be a non-empty string.',
      `${path}.id`,
    );
  }
  if (typeof raw.row !== 'number' || !Number.isInteger(raw.row)) {
    pushSchemaError(
      errors,
      'INVALID_BLOCKER_ROW',
      'Blocker row must be an integer.',
      `${path}.row`,
    );
  }
  if (typeof raw.col !== 'number' || !Number.isInteger(raw.col)) {
    pushSchemaError(
      errors,
      'INVALID_BLOCKER_COL',
      'Blocker col must be an integer.',
      `${path}.col`,
    );
  }
  if (typeof raw.kind !== 'string' || !VALID_BLOCKER_KINDS.has(raw.kind)) {
    pushSchemaError(
      errors,
      'UNSUPPORTED_BLOCKER_KIND',
      'Blocker kind must be "wall".',
      `${path}.kind`,
    );
  }

  if (
    !isNonEmptyString(raw.id) ||
    typeof raw.row !== 'number' ||
    !Number.isInteger(raw.row) ||
    typeof raw.col !== 'number' ||
    !Number.isInteger(raw.col) ||
    typeof raw.kind !== 'string' ||
    !VALID_BLOCKER_KINDS.has(raw.kind)
  ) {
    return null;
  }

  return {
    id: raw.id,
    row: raw.row,
    col: raw.col,
    kind: raw.kind as BlockerKind,
  };
}

function parseMetadata(raw: unknown, errors: ValidationIssue[]): LevelMetadata | undefined {
  if (raw === undefined) {
    return undefined;
  }
  if (!isPlainObject(raw)) {
    pushSchemaError(errors, 'INVALID_METADATA', 'metadata must be an object.', 'metadata');
    return undefined;
  }

  if (raw.title !== undefined && typeof raw.title !== 'string') {
    pushSchemaError(
      errors,
      'INVALID_METADATA_TITLE',
      'metadata.title must be a string.',
      'metadata.title',
    );
  }
  if (
    raw.parMoves !== undefined &&
    (typeof raw.parMoves !== 'number' || !Number.isInteger(raw.parMoves) || raw.parMoves < 1)
  ) {
    pushSchemaError(
      errors,
      'INVALID_METADATA_PAR',
      'metadata.parMoves must be a positive integer.',
      'metadata.parMoves',
    );
  }
  if (raw.hint !== undefined && typeof raw.hint !== 'string') {
    pushSchemaError(
      errors,
      'INVALID_METADATA_HINT',
      'metadata.hint must be a string.',
      'metadata.hint',
    );
  }
  if (raw.author !== undefined && typeof raw.author !== 'string') {
    pushSchemaError(
      errors,
      'INVALID_METADATA_AUTHOR',
      'metadata.author must be a string.',
      'metadata.author',
    );
  }

  return {
    ...(typeof raw.title === 'string' ? { title: raw.title } : {}),
    ...(typeof raw.parMoves === 'number' ? { parMoves: raw.parMoves } : {}),
    ...(typeof raw.hint === 'string' ? { hint: raw.hint } : {}),
    ...(typeof raw.author === 'string' ? { author: raw.author } : {}),
  };
}

/**
 * Parses and schema-validates an unknown level payload.
 * Never throws on malformed input.
 */
export function parseLevel(raw: unknown): ParseLevelResult {
  const errors: ValidationIssue[] = [];

  if (!isPlainObject(raw)) {
    pushSchemaError(errors, 'INVALID_ROOT', 'Level payload must be a JSON object.', '$');
    return { ok: false, errors };
  }

  if (!isNonEmptyString(raw.id)) {
    pushSchemaError(errors, 'INVALID_ID', 'Level id must be a non-empty string.', 'id');
  }

  if (raw.version !== SUPPORTED_LEVEL_VERSION) {
    pushSchemaError(
      errors,
      'UNSUPPORTED_VERSION',
      `Unsupported level version. Expected ${SUPPORTED_LEVEL_VERSION}.`,
      'version',
    );
  }

  if (!isNonEmptyString(raw.worldId)) {
    pushSchemaError(errors, 'INVALID_WORLD_ID', 'worldId must be a non-empty string.', 'worldId');
  }

  if (!isIntegerInRange(raw.difficulty, MIN_DIFFICULTY, MAX_DIFFICULTY)) {
    pushSchemaError(
      errors,
      'INVALID_DIFFICULTY',
      `difficulty must be an integer between ${MIN_DIFFICULTY} and ${MAX_DIFFICULTY}.`,
      'difficulty',
    );
  }

  if (!isIntegerInRange(raw.width, MIN_BOARD_SIZE, MAX_BOARD_SIZE)) {
    pushSchemaError(
      errors,
      'INVALID_WIDTH',
      `width must be an integer between ${MIN_BOARD_SIZE} and ${MAX_BOARD_SIZE}.`,
      'width',
    );
  }

  if (!isIntegerInRange(raw.height, MIN_BOARD_SIZE, MAX_BOARD_SIZE)) {
    pushSchemaError(
      errors,
      'INVALID_HEIGHT',
      `height must be an integer between ${MIN_BOARD_SIZE} and ${MAX_BOARD_SIZE}.`,
      'height',
    );
  }

  const parsedArrows: LevelArrowDefinition[] = [];
  if (!Array.isArray(raw.arrows) || raw.arrows.length === 0) {
    pushSchemaError(
      errors,
      'INVALID_ARROWS',
      'arrows must be a non-empty array of arrow definitions.',
      'arrows',
    );
  } else {
    raw.arrows.forEach((entry, index) => {
      const parsed = parseArrow(entry, index, errors);
      if (parsed) {
        parsedArrows.push(parsed);
      }
    });
  }

  const parsedBlockers: LevelBlockerDefinition[] = [];
  if (raw.blockers !== undefined) {
    if (!Array.isArray(raw.blockers)) {
      pushSchemaError(
        errors,
        'INVALID_BLOCKERS',
        'blockers must be an array when provided.',
        'blockers',
      );
    } else {
      raw.blockers.forEach((entry, index) => {
        const parsed = parseBlocker(entry, index, errors);
        if (parsed) {
          parsedBlockers.push(parsed);
        }
      });
    }
  }

  const metadata = parseMetadata(raw.metadata, errors);

  if (errors.length > 0) {
    return { ok: false, errors };
  }

  const level: LevelDefinition = {
    id: raw.id as string,
    version: SUPPORTED_LEVEL_VERSION,
    worldId: raw.worldId as string,
    difficulty: raw.difficulty as number,
    width: raw.width as number,
    height: raw.height as number,
    arrows: parsedArrows,
    ...(raw.blockers !== undefined ? { blockers: parsedBlockers } : {}),
    ...(metadata !== undefined ? { metadata } : {}),
  };

  return { ok: true, level };
}

/**
 * Safely parses a raw JSON string into a `LevelDefinition`.
 */
export function parseLevelJson(json: string): ParseLevelResult {
  try {
    const parsed: unknown = JSON.parse(json);
    return parseLevel(parsed);
  } catch {
    return {
      ok: false,
      errors: [
        {
          stage: 'schema',
          code: 'INVALID_JSON',
          message: 'Input is not valid JSON.',
          path: '$',
        },
      ],
    };
  }
}
