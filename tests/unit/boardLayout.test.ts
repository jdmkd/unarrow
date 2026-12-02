import { describe, expect, it } from 'vitest';
import { createGameState } from '@/game/core';
import { computeBoardLayout, pointToCell } from '@/game/rendering/boardLayout';

describe('boardLayout projection and hit testing', () => {
  const sampleState = createGameState({
    levelId: 'layout-test',
    board: {
      width: 4,
      height: 4,
      blockers: [{ id: 'w1', row: 0, col: 3, kind: 'wall' }],
    },
    arrows: [
      { id: 'a1', row: 2, col: 1, direction: 'right', length: 2, state: 'active' },
      { id: 'a2', row: 0, col: 0, direction: 'up', length: 1, state: 'cleared' },
    ],
  });

  it('scales cell sizes responsively for small phones and large viewports', () => {
    const small = computeBoardLayout(sampleState, 240, 240);
    const large = computeBoardLayout(sampleState, 600, 600);

    expect(small.cellSize).toBeGreaterThanOrEqual(28);
    expect(large.cellSize).toBeLessThanOrEqual(72);
    expect(large.cellSize).toBeGreaterThan(small.cellSize);
    expect(small.pixelWidth).toBeLessThanOrEqual(240);
  });

  it('spans multi-cell arrows across cell gaps and excludes cleared arrows', () => {
    const model = computeBoardLayout(sampleState, 360, 360);

    expect(model.arrows).toHaveLength(1);
    const arrow = model.arrows[0];
    expect(arrow?.id).toBe('a1');
    expect(arrow?.width).toBe(model.cellSize * 2 + model.cellGap);
    expect(arrow?.height).toBe(model.cellSize);
    expect(model.blockers).toHaveLength(1);
  });

  it('maps board coordinates back to logical cells via pointToCell', () => {
    const model = computeBoardLayout(sampleState, 360, 360);

    // Outside tray padding
    expect(pointToCell(model, 2, 2)).toBeNull();

    // Center of cell (1, 2)
    const targetCell = model.cells.find((c) => c.row === 1 && c.col === 2);
    expect(targetCell).toBeDefined();
    if (targetCell) {
      const hit = pointToCell(
        model,
        targetCell.x + targetCell.size / 2,
        targetCell.y + targetCell.size / 2,
      );
      expect(hit).toEqual({ row: 1, col: 2 });

      // Gap between col 2 and col 3
      const inGap = pointToCell(
        model,
        targetCell.x + targetCell.size + model.cellGap / 2,
        targetCell.y + targetCell.size / 2,
      );
      expect(inGap).toBeNull();
    }
  });
});
