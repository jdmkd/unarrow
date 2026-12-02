import { describe, expect, it } from 'vitest';
import { levelToGameState, type LevelDefinition } from '@/game/core';
import { buildTapAction, hitTestArrow } from '@/game/input';
import { computeBoardLayout } from '@/game/rendering/boardLayout';
import { createSessionState, sessionReducer } from '@/game/simulation/sessionReducer';

const TEST_LEVEL: LevelDefinition = {
  id: 'touch-test',
  version: 1,
  worldId: 'world-01',
  difficulty: 1,
  width: 4,
  height: 4,
  arrows: [
    { id: 'a1', row: 2, col: 1, direction: 'right', length: 2 }, // occupies (2,1) & (2,0)
    { id: 'a2', row: 2, col: 3, direction: 'up', length: 1 }, // blocks a1 until cleared
  ],
  blockers: [{ id: 'w1', row: 0, col: 0, kind: 'wall' }],
};

describe('hitTestArrow and buildTapAction', () => {
  const state = levelToGameState(TEST_LEVEL);
  const model = computeBoardLayout(state, 360, 360);

  it('hits single-cell and multi-cell arrows including across cell gaps', () => {
    const headCell = model.cells.find((c) => c.row === 2 && c.col === 1)!;
    const tailCell = model.cells.find((c) => c.row === 2 && c.col === 0)!;

    // Hit center of head cell
    expect(
      hitTestArrow(model, headCell.x + headCell.size / 2, headCell.y + headCell.size / 2)?.id,
    ).toBe('a1');

    // Hit the gap between tail (2,0) and head (2,1) of multi-cell arrow a1
    const gapX = tailCell.x + tailCell.size + model.cellGap / 2;
    const gapY = tailCell.y + tailCell.size / 2;
    expect(buildTapAction(model, gapX, gapY)).toEqual({ type: 'TAP_ARROW', arrowId: 'a1' });
  });

  it('returns null for empty cells, wall blockers, and non-finite coordinates', () => {
    const wallCell = model.cells.find((c) => c.row === 0 && c.col === 0)!;
    const emptyCell = model.cells.find((c) => c.row === 1 && c.col === 1)!;

    expect(
      hitTestArrow(model, wallCell.x + wallCell.size / 2, wallCell.y + wallCell.size / 2),
    ).toBeNull();
    expect(
      buildTapAction(model, emptyCell.x + emptyCell.size / 2, emptyCell.y + emptyCell.size / 2),
    ).toBeNull();
    expect(hitTestArrow(model, Number.NaN, 10)).toBeNull();
  });
});

describe('sessionReducer rapid taps, locking, and feedback', () => {
  it('locks on valid tap to prevent rapid-tap double moves until UNLOCK', () => {
    const s0 = createSessionState(TEST_LEVEL);

    // Tap clear arrow a2 -> clears and locks
    const s1 = sessionReducer(s0, { type: 'TAP_ARROW', arrowId: 'a2' });
    expect(s1.isLocked).toBe(true);
    expect(s1.gameState.moveCount).toBe(1);

    // Rapid tap on a1 while locked -> ignored
    const s2 = sessionReducer(s1, { type: 'TAP_ARROW', arrowId: 'a1' });
    expect(s2).toBe(s1);

    // Unlock -> tap a1 succeeds and wins
    const s3 = sessionReducer(s2, { type: 'UNLOCK' });
    expect(s3.isLocked).toBe(false);

    const s4 = sessionReducer(s3, { type: 'TAP_ARROW', arrowId: 'a1' });
    expect(s4.gameState.status).toBe('won');
    expect(s4.gameState.moveCount).toBe(2);
  });

  it('tracks blocked tap feedback, hints, and clean restarts', () => {
    const s0 = createSessionState(TEST_LEVEL);

    // Tap blocked arrow a1 -> rejectedArrowId set, not locked
    const s1 = sessionReducer(s0, { type: 'TAP_ARROW', arrowId: 'a1' });
    expect(s1.rejectedArrowId).toBe('a1');
    expect(s1.isLocked).toBe(false);
    expect(s1.gameState.invalidTapCount).toBe(1);

    const s2 = sessionReducer(s1, { type: 'CLEAR_REJECTED' });
    expect(s2.rejectedArrowId).toBeNull();

    // Request hint -> highlights valid arrow a2
    const s3 = sessionReducer(s2, { type: 'REQUEST_HINT' });
    expect(s3.hintArrowId).toBe('a2');
    expect(s3.gameState.hintsUsed).toBe(1);

    // Restart -> resets everything
    const s4 = sessionReducer(s3, { type: 'RESTART' });
    expect(s4.gameState.moveCount).toBe(0);
    expect(s4.gameState.invalidTapCount).toBe(0);
    expect(s4.gameState.hintsUsed).toBe(0);
    expect(s4.hintArrowId).toBeNull();
  });
});
