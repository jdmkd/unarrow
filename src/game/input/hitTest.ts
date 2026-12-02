import type { PlayerAction } from '@/game/core';
import {
  pointToCell,
  type ArrowRenderItem,
  type BoardRenderModel,
} from '@/game/rendering/boardLayout';

/**
 * Hit-tests a local board coordinate `(x, y)` against active arrows.
 * Checks direct arrow bounding rects first (forgiving across multi-cell gaps),
 * then falls back to logical cell coordinate lookup.
 */
export function hitTestArrow(
  model: BoardRenderModel,
  x: number,
  y: number,
): ArrowRenderItem | null {
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }

  for (const arrow of model.arrows) {
    const withinX = x >= arrow.x && x <= arrow.x + arrow.width;
    const withinY = y >= arrow.y && y <= arrow.y + arrow.height;
    if (withinX && withinY) {
      return arrow;
    }
  }

  const cell = pointToCell(model, x, y);
  if (!cell) {
    return null;
  }

  for (const arrow of model.arrows) {
    if (arrow.occupiedCells.some((c) => c.row === cell.row && c.col === cell.col)) {
      return arrow;
    }
  }

  return null;
}

/**
 * Converts a board tap at `(x, y)` into a `PlayerAction`, or `null` if no active arrow was hit.
 */
export function buildTapAction(model: BoardRenderModel, x: number, y: number): PlayerAction | null {
  const arrow = hitTestArrow(model, x, y);
  if (!arrow) {
    return null;
  }
  return { type: 'TAP_ARROW', arrowId: arrow.id };
}
