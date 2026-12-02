import type { LevelDefinition, ValidationIssue } from '../levels/types';
import { solveLevel, type SolveLevelOptions } from '../solver/solveLevel';
import { parseLevel } from './parseLevel';
import { validateLevelStructure } from './validateStructure';

export type LevelValidationResult =
  | {
      readonly valid: true;
      readonly level: LevelDefinition;
      readonly solution: readonly string[];
      readonly minMoves: number;
    }
  | {
      readonly valid: false;
      readonly errors: readonly ValidationIssue[];
    };

export interface LevelPackValidationResult {
  readonly valid: boolean;
  readonly levels: readonly LevelDefinition[];
  readonly errors: readonly ValidationIssue[];
}

/**
 * Runs the full validation pipeline on an unknown level payload:
 * 1. Schema parsing (`parseLevel`)
 * 2. Structural checks (`validateLevelStructure`)
 * 3. Solvability check (`solveLevel`)
 */
export function validateLevel(
  raw: unknown,
  solverOptions: SolveLevelOptions = {},
): LevelValidationResult {
  const parsed = parseLevel(raw);
  if (!parsed.ok) {
    return { valid: false, errors: parsed.errors };
  }

  const structureErrors = validateLevelStructure(parsed.level);
  if (structureErrors.length > 0) {
    return { valid: false, errors: structureErrors };
  }

  const solved = solveLevel(parsed.level, solverOptions);
  if (!solved.solvable) {
    return {
      valid: false,
      errors: [
        {
          stage: 'solvability',
          code: solved.reason === 'deadlock' ? 'UNSOLVABLE_LEVEL' : 'SOLVER_LIMIT_EXCEEDED',
          message:
            solved.reason === 'deadlock'
              ? `Level "${parsed.level.id}" is unsolvable (deadlock).`
              : `Level "${parsed.level.id}" exceeded solver state limit.`,
          path: '$',
        },
      ],
    };
  }

  return {
    valid: true,
    level: parsed.level,
    solution: solved.solution,
    minMoves: solved.minMoves,
  };
}

/**
 * Validates an array of level payloads and detects duplicate level IDs.
 */
export function validateLevelPack(
  rawLevels: readonly unknown[],
  solverOptions: SolveLevelOptions = {},
): LevelPackValidationResult {
  const levels: LevelDefinition[] = [];
  const errors: ValidationIssue[] = [];
  const seenIds = new Set<string>();

  rawLevels.forEach((raw, index) => {
    const res = validateLevel(raw, solverOptions);
    if (!res.valid) {
      for (const err of res.errors) {
        errors.push({
          ...err,
          path: `levels[${index}]${err.path ? `.${err.path}` : ''}`,
        });
      }
      return;
    }

    if (seenIds.has(res.level.id)) {
      errors.push({
        stage: 'pack',
        code: 'DUPLICATE_LEVEL_ID',
        message: `Duplicate level id "${res.level.id}" in pack.`,
        path: `levels[${index}].id`,
      });
      return;
    }

    seenIds.add(res.level.id);
    levels.push(res.level);
  });

  return {
    valid: errors.length === 0,
    levels,
    errors,
  };
}
