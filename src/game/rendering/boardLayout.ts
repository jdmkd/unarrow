import {
  getArrowCells,
  type ArrowEntity,
  type BlockerKind,
  type Coord,
  type Direction,
  type GameState,
} from '@/game/core';

export interface BoardLayoutOptions {
  readonly trayPadding?: number;
  readonly cellGap?: number;
  readonly minCellSize?: number;
  readonly maxCellSize?: number;
}

export interface GridCellRect {
  readonly row: number;
  readonly col: number;
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

export interface ArrowRenderItem {
  readonly id: string;
  readonly direction: Direction;
  readonly length: number;
  readonly x: number;
  readonly y: number;
  readonly width: number;
  readonly height: number;
  readonly headCenterX: number;
  readonly headCenterY: number;
  readonly cellSize: number;
  readonly occupiedCells: readonly Coord[];
}

export interface BlockerRenderItem {
  readonly id: string;
  readonly kind: BlockerKind;
  readonly x: number;
  readonly y: number;
  readonly size: number;
}

export interface BoardRenderModel {
  readonly boardWidth: number;
  readonly boardHeight: number;
  readonly trayPadding: number;
  readonly cellGap: number;
  readonly cellSize: number;
  readonly pixelWidth: number;
  readonly pixelHeight: number;
  readonly cells: readonly GridCellRect[];
  readonly arrows: readonly ArrowRenderItem[];
  readonly blockers: readonly BlockerRenderItem[];
}

function cellOrigin(index: number, cellSize: number, cellGap: number, trayPadding: number): number {
  return trayPadding + index * (cellSize + cellGap);
}

function buildArrowRenderItem(
  arrow: ArrowEntity,
  cellSize: number,
  cellGap: number,
  trayPadding: number,
): ArrowRenderItem {
  const occupiedCells = getArrowCells(arrow);
  let minRow = arrow.row;
  let maxRow = arrow.row;
  let minCol = arrow.col;
  let maxCol = arrow.col;

  for (const cell of occupiedCells) {
    if (cell.row < minRow) minRow = cell.row;
    if (cell.row > maxRow) maxRow = cell.row;
    if (cell.col < minCol) minCol = cell.col;
    if (cell.col > maxCol) maxCol = cell.col;
  }

  const x = cellOrigin(minCol, cellSize, cellGap, trayPadding);
  const y = cellOrigin(minRow, cellSize, cellGap, trayPadding);
  const spanCols = maxCol - minCol + 1;
  const spanRows = maxRow - minRow + 1;

  const width = spanCols * cellSize + (spanCols - 1) * cellGap;
  const height = spanRows * cellSize + (spanRows - 1) * cellGap;

  const headX = cellOrigin(arrow.col, cellSize, cellGap, trayPadding);
  const headY = cellOrigin(arrow.row, cellSize, cellGap, trayPadding);

  return {
    id: arrow.id,
    direction: arrow.direction,
    length: arrow.length,
    x,
    y,
    width,
    height,
    headCenterX: headX + cellSize / 2,
    headCenterY: headY + cellSize / 2,
    cellSize,
    occupiedCells,
  };
}

/**
 * Projects a logical `GameState` into device-independent pixel geometry
 * sized responsively to fit `(viewportWidth, viewportHeight)`.
 */
export function computeBoardLayout(
  state: Pick<GameState, 'board' | 'arrows'>,
  viewportWidth: number,
  viewportHeight: number,
  options: BoardLayoutOptions = {},
): BoardRenderModel {
  const trayPadding = options.trayPadding ?? 12;
  const cellGap = options.cellGap ?? 8;
  const minCellSize = options.minCellSize ?? 28;
  const maxCellSize = options.maxCellSize ?? 72;

  const cols = Math.max(1, state.board.width);
  const rows = Math.max(1, state.board.height);

  const usableW = Math.max(0, viewportWidth - trayPadding * 2 - (cols - 1) * cellGap);
  const usableH = Math.max(0, viewportHeight - trayPadding * 2 - (rows - 1) * cellGap);

  const rawCellSize = Math.floor(Math.min(usableW / cols, usableH / rows));
  const cellSize = Math.max(minCellSize, Math.min(maxCellSize, rawCellSize));

  const pixelWidth = trayPadding * 2 + cols * cellSize + (cols - 1) * cellGap;
  const pixelHeight = trayPadding * 2 + rows * cellSize + (rows - 1) * cellGap;

  const cells: GridCellRect[] = [];
  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      cells.push({
        row,
        col,
        x: cellOrigin(col, cellSize, cellGap, trayPadding),
        y: cellOrigin(row, cellSize, cellGap, trayPadding),
        size: cellSize,
      });
    }
  }

  const arrows: ArrowRenderItem[] = [];
  for (const arrow of state.arrows) {
    if (arrow.state !== 'active') {
      continue;
    }
    arrows.push(buildArrowRenderItem(arrow, cellSize, cellGap, trayPadding));
  }

  const blockers: BlockerRenderItem[] = state.board.blockers.map((blocker) => ({
    id: blocker.id,
    kind: blocker.kind,
    x: cellOrigin(blocker.col, cellSize, cellGap, trayPadding),
    y: cellOrigin(blocker.row, cellSize, cellGap, trayPadding),
    size: cellSize,
  }));

  return {
    boardWidth: cols,
    boardHeight: rows,
    trayPadding,
    cellGap,
    cellSize,
    pixelWidth,
    pixelHeight,
    cells,
    arrows,
    blockers,
  };
}

/**
 * Maps a local board coordinate `(x, y)` back to a logical `{ row, col }` cell,
 * or `null` if outside the grid.
 */
export function pointToCell(
  model: Pick<
    BoardRenderModel,
    'boardWidth' | 'boardHeight' | 'trayPadding' | 'cellGap' | 'cellSize'
  >,
  x: number,
  y: number,
): Coord | null {
  const step = model.cellSize + model.cellGap;
  const relX = x - model.trayPadding;
  const relY = y - model.trayPadding;

  if (relX < 0 || relY < 0) {
    return null;
  }

  const col = Math.floor(relX / step);
  const row = Math.floor(relY / step);

  if (col < 0 || col >= model.boardWidth || row < 0 || row >= model.boardHeight) {
    return null;
  }

  const offsetInCellX = relX - col * step;
  const offsetInCellY = relY - row * step;
  if (offsetInCellX > model.cellSize || offsetInCellY > model.cellSize) {
    return null;
  }

  return { row, col };
}
