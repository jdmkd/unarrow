import { getArrowCells } from '../arrows/direction';
import type { ArrowEntity, Board, Coord } from '../types';

export type OccupancyEntry =
  | { readonly kind: 'arrow'; readonly id: string }
  | { readonly kind: 'blocker'; readonly id: string };

/**
 * Canonical string key for a board coordinate.
 */
export function coordKey(coord: Coord): string {
  return `${coord.row},${coord.col}`;
}

/**
 * Returns true if `coord` lies within the board bounds `[0, width) x [0, height)`.
 */
export function isInsideBoard(board: Pick<Board, 'width' | 'height'>, coord: Coord): boolean {
  return coord.row >= 0 && coord.row < board.height && coord.col >= 0 && coord.col < board.width;
}

/**
 * Builds an immutable O(1) lookup map of all currently occupied board cells
 * (static blockers + active arrows).
 */
export function buildOccupancyGrid(
  board: Board,
  arrows: readonly ArrowEntity[],
): ReadonlyMap<string, OccupancyEntry> {
  const grid = new Map<string, OccupancyEntry>();

  for (const blocker of board.blockers) {
    grid.set(coordKey({ row: blocker.row, col: blocker.col }), {
      kind: 'blocker',
      id: blocker.id,
    });
  }

  for (const arrow of arrows) {
    if (arrow.state !== 'active') {
      continue;
    }
    for (const cell of getArrowCells(arrow)) {
      grid.set(coordKey(cell), { kind: 'arrow', id: arrow.id });
    }
  }

  return grid;
}
