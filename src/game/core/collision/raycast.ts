import { stepCoord } from '../arrows/direction';
import { buildOccupancyGrid, coordKey, isInsideBoard } from '../board/board';
import type { ArrowEntity, Board, Coord } from '../types';

export type RaycastResult =
  | {
      readonly clear: true;
      readonly traversedCells: readonly Coord[];
      readonly exitCoord: Coord;
    }
  | {
      readonly clear: false;
      readonly traversedCells: readonly Coord[];
      readonly blockedById: string;
      readonly blockedAt: Coord;
    };

/**
 * Traces the forward path of an active arrow from its head `(arrow.row, arrow.col)`
 * along `arrow.direction` until it exits the board or collides with an obstacle.
 */
export function traceArrowPath(
  board: Board,
  arrows: readonly ArrowEntity[],
  arrow: ArrowEntity,
): RaycastResult {
  const occupancy = buildOccupancyGrid(board, arrows);
  const traversedCells: Coord[] = [];
  let cursor = stepCoord({ row: arrow.row, col: arrow.col }, arrow.direction, 1);

  while (isInsideBoard(board, cursor)) {
    const occupant = occupancy.get(coordKey(cursor));
    if (occupant && occupant.id !== arrow.id) {
      return {
        clear: false,
        traversedCells,
        blockedById: occupant.id,
        blockedAt: cursor,
      };
    }

    traversedCells.push(cursor);
    cursor = stepCoord(cursor, arrow.direction, 1);
  }

  return {
    clear: true,
    traversedCells,
    exitCoord: cursor,
  };
}
