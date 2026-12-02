import { getArrowCells } from '../arrows/direction';
import { coordKey, isInsideBoard } from '../board/board';
import type { LevelDefinition, ValidationIssue } from '../levels/types';

/**
 * Validates structural invariants of a parsed `LevelDefinition`:
 * - unique entity IDs across arrows and blockers
 * - all occupied cells inside board bounds
 * - no overlapping cells between arrows and/or blockers
 * - metadata.parMoves >= arrows.length when specified
 */
export function validateLevelStructure(level: LevelDefinition): readonly ValidationIssue[] {
  const errors: ValidationIssue[] = [];
  const seenIds = new Set<string>();
  const occupiedCells = new Map<string, string>();
  const board = { width: level.width, height: level.height };

  level.arrows.forEach((arrow, index) => {
    const path = `arrows[${index}]`;
    if (seenIds.has(arrow.id)) {
      errors.push({
        stage: 'structure',
        code: 'DUPLICATE_ENTITY_ID',
        message: `Duplicate entity id "${arrow.id}".`,
        path: `${path}.id`,
      });
    } else {
      seenIds.add(arrow.id);
    }

    const cells = getArrowCells({
      row: arrow.row,
      col: arrow.col,
      direction: arrow.direction,
      length: arrow.length ?? 1,
    });

    for (const cell of cells) {
      if (!isInsideBoard(board, cell)) {
        errors.push({
          stage: 'structure',
          code: 'OUT_OF_BOUNDS',
          message: `Arrow "${arrow.id}" occupies out-of-bounds cell (${cell.row}, ${cell.col}).`,
          path,
        });
        continue;
      }

      const key = coordKey(cell);
      const existingOwner = occupiedCells.get(key);
      if (existingOwner) {
        errors.push({
          stage: 'structure',
          code: 'OVERLAPPING_ENTITIES',
          message: `Cell (${cell.row}, ${cell.col}) is occupied by both "${existingOwner}" and "${arrow.id}".`,
          path,
        });
      } else {
        occupiedCells.set(key, arrow.id);
      }
    }
  });

  (level.blockers ?? []).forEach((blocker, index) => {
    const path = `blockers[${index}]`;
    if (seenIds.has(blocker.id)) {
      errors.push({
        stage: 'structure',
        code: 'DUPLICATE_ENTITY_ID',
        message: `Duplicate entity id "${blocker.id}".`,
        path: `${path}.id`,
      });
    } else {
      seenIds.add(blocker.id);
    }

    const cell = { row: blocker.row, col: blocker.col };
    if (!isInsideBoard(board, cell)) {
      errors.push({
        stage: 'structure',
        code: 'OUT_OF_BOUNDS',
        message: `Blocker "${blocker.id}" is out of bounds at (${cell.row}, ${cell.col}).`,
        path,
      });
      return;
    }

    const key = coordKey(cell);
    const existingOwner = occupiedCells.get(key);
    if (existingOwner) {
      errors.push({
        stage: 'structure',
        code: 'OVERLAPPING_ENTITIES',
        message: `Cell (${cell.row}, ${cell.col}) is occupied by both "${existingOwner}" and "${blocker.id}".`,
        path,
      });
    } else {
      occupiedCells.set(key, blocker.id);
    }
  });

  if (level.metadata?.parMoves !== undefined && level.metadata.parMoves < level.arrows.length) {
    errors.push({
      stage: 'structure',
      code: 'IMPOSSIBLE_PAR_MOVES',
      message: `metadata.parMoves (${level.metadata.parMoves}) cannot be less than arrow count (${level.arrows.length}).`,
      path: 'metadata.parMoves',
    });
  }

  return errors;
}
