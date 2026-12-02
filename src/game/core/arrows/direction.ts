import type { ArrowEntity, Coord, Direction } from '../types';

export const DIRECTION_DELTAS: Record<Direction, Coord> = {
  up: { row: -1, col: 0 },
  down: { row: 1, col: 0 },
  left: { row: 0, col: -1 },
  right: { row: 0, col: 1 },
};

const OPPOSITE_DIRECTIONS: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

/**
 * Returns the opposite cardinal direction.
 */
export function oppositeDirection(direction: Direction): Direction {
  return OPPOSITE_DIRECTIONS[direction];
}

/**
 * Advances a board coordinate by `steps` cells in the given direction.
 */
export function stepCoord(coord: Coord, direction: Direction, steps = 1): Coord {
  const delta = DIRECTION_DELTAS[direction];
  return {
    row: coord.row + delta.row * steps,
    col: coord.col + delta.col * steps,
  };
}

/**
 * Returns all logical board cells occupied by an arrow.
 * `(arrow.row, arrow.col)` is the frontmost head cell; any additional length
 * extends backward opposite to `arrow.direction`.
 */
export function getArrowCells(
  arrow: Pick<ArrowEntity, 'row' | 'col' | 'direction' | 'length'>,
): Coord[] {
  const backDir = oppositeDirection(arrow.direction);
  const length = Math.max(1, arrow.length);
  const cells: Coord[] = [];

  for (let i = 0; i < length; i += 1) {
    cells.push(stepCoord({ row: arrow.row, col: arrow.col }, backDir, i));
  }

  return cells;
}
