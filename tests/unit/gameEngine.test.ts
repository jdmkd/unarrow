import { describe, expect, it } from 'vitest';
import {
  applyMove,
  calculateScore,
  calculateStars,
  createGameState,
  getArrowCells,
  getValidArrowIds,
  hasAnyValidMove,
  isSolved,
  replayActions,
  validateMove,
  type ArrowEntity,
  type Board,
} from '@/game/core';

function makeBoard(width = 4, height = 4, blockers: Board['blockers'] = []): Board {
  return { width, height, blockers };
}

function makeArrow(
  id: string,
  row: number,
  col: number,
  direction: ArrowEntity['direction'],
  length = 1,
): ArrowEntity {
  return { id, row, col, direction, length, state: 'active' };
}

describe('arrow geometry', () => {
  it('computes occupied cells for single and multi-cell arrows', () => {
    expect(getArrowCells(makeArrow('a1', 1, 2, 'right', 1))).toEqual([{ row: 1, col: 2 }]);
    expect(getArrowCells(makeArrow('a2', 1, 2, 'right', 3))).toEqual([
      { row: 1, col: 2 },
      { row: 1, col: 1 },
      { row: 1, col: 0 },
    ]);
    expect(getArrowCells(makeArrow('a3', 0, 1, 'up', 2))).toEqual([
      { row: 0, col: 1 },
      { row: 1, col: 1 },
    ]);
  });
});

describe('move validation and collision', () => {
  it('allows an unblocked arrow to exit in any cardinal direction', () => {
    const state = createGameState({
      levelId: 'test-1',
      board: makeBoard(4, 4),
      arrows: [
        makeArrow('up', 1, 0, 'up'),
        makeArrow('right', 0, 2, 'right'),
        makeArrow('down', 2, 3, 'down'),
        makeArrow('left', 3, 1, 'left'),
      ],
    });

    const upRes = validateMove(state, 'up');
    expect(upRes.valid).toBe(true);
    if (upRes.valid) {
      expect(upRes.traversedCells).toEqual([{ row: 0, col: 0 }]);
      expect(upRes.exitCoord).toEqual({ row: -1, col: 0 });
    }

    expect(validateMove(state, 'right').valid).toBe(true);
    expect(validateMove(state, 'down').valid).toBe(true);
    expect(validateMove(state, 'left').valid).toBe(true);
  });

  it('rejects moves blocked by another arrow body or a wall blocker', () => {
    const state = createGameState({
      levelId: 'test-blocked',
      board: makeBoard(4, 4, [{ id: 'w1', row: 2, col: 3, kind: 'wall' }]),
      arrows: [
        makeArrow('blocker', 1, 2, 'down', 2), // occupies (1,2) and (0,2)
        makeArrow('target1', 0, 0, 'right'), // blocked at (0,2) by blocker's tail
        makeArrow('target2', 2, 1, 'right'), // blocked at (2,3) by wall w1
      ],
    });

    const r1 = validateMove(state, 'target1');
    expect(r1).toEqual({
      valid: false,
      arrowId: 'target1',
      reason: 'blocked',
      blockedById: 'blocker',
      blockedAt: { row: 0, col: 2 },
    });

    const r2 = validateMove(state, 'target2');
    expect(r2).toEqual({
      valid: false,
      arrowId: 'target2',
      reason: 'blocked',
      blockedById: 'w1',
      blockedAt: { row: 2, col: 3 },
    });
  });

  it('rejects unknown or already-cleared arrow IDs', () => {
    const initial = createGameState({
      levelId: 'test-reasons',
      board: makeBoard(3, 3),
      arrows: [makeArrow('a1', 0, 0, 'up'), makeArrow('a2', 2, 2, 'down')],
    });

    expect(validateMove(initial, 'missing').valid).toBe(false);
    const missing = validateMove(initial, 'missing');
    if (!missing.valid) {
      expect(missing.reason).toBe('not_found');
    }

    const after = applyMove(initial, { type: 'TAP_ARROW', arrowId: 'a1' }).state;
    const cleared = validateMove(after, 'a1');
    expect(cleared.valid).toBe(false);
    if (!cleared.valid) {
      expect(cleared.reason).toBe('already_cleared');
    }
  });
});

describe('deterministic state transitions and solved detection', () => {
  it('clears a chain of arrows in order without mutating prior state', () => {
    const initial = createGameState({
      levelId: 'chain-1',
      board: makeBoard(3, 3),
      arrows: [
        makeArrow('a1', 1, 0, 'right'), // blocked by a2 at (1,2)
        makeArrow('a2', 1, 2, 'up'), // clear upward
      ],
    });

    expect(getValidArrowIds(initial)).toEqual(['a2']);
    expect(hasAnyValidMove(initial)).toBe(true);

    // Invalid tap on a1 preserves arrow state and increments invalidTapCount
    const invalidStep = applyMove(initial, { type: 'TAP_ARROW', arrowId: 'a1' });
    expect(invalidStep.state.moveCount).toBe(0);
    expect(invalidStep.state.invalidTapCount).toBe(1);
    expect(invalidStep.events[0]?.type).toBe('MOVE_REJECTED');
    expect(initial.invalidTapCount).toBe(0);

    // Clear a2 -> unblocks a1
    const step1 = applyMove(invalidStep.state, { type: 'TAP_ARROW', arrowId: 'a2' });
    expect(step1.state.moveCount).toBe(1);
    expect(step1.state.status).toBe('playing');
    expect(step1.events[0]?.type).toBe('ARROW_CLEARED');
    expect(getValidArrowIds(step1.state)).toEqual(['a1']);

    // Clear a1 -> solves the level
    const step2 = applyMove(step1.state, { type: 'TAP_ARROW', arrowId: 'a1' });
    expect(step2.state.moveCount).toBe(2);
    expect(step2.state.status).toBe('won');
    expect(isSolved(step2.state)).toBe(true);
    expect(step2.events.map((e) => e.type)).toEqual(['ARROW_CLEARED', 'LEVEL_SOLVED']);
    expect(step2.state.history).toEqual([
      { arrowId: 'a2', moveNumber: 1 },
      { arrowId: 'a1', moveNumber: 2 },
    ]);
  });

  it('detects stuck boards when no valid moves remain', () => {
    const deadlock = createGameState({
      levelId: 'deadlock',
      board: makeBoard(3, 1),
      arrows: [makeArrow('leftFacing', 0, 2, 'left'), makeArrow('rightFacing', 0, 0, 'right')],
    });

    expect(deadlock.status).toBe('stuck');
    expect(hasAnyValidMove(deadlock)).toBe(false);
  });

  it('produces identical state on deterministic replay', () => {
    const initial = createGameState({
      levelId: 'replay-1',
      board: makeBoard(3, 3),
      arrows: [makeArrow('a1', 0, 0, 'up'), makeArrow('a2', 2, 2, 'right')],
    });
    const actions = [
      { type: 'USE_HINT' as const },
      { type: 'TAP_ARROW' as const, arrowId: 'a1' },
      { type: 'TAP_ARROW' as const, arrowId: 'a2' },
    ];

    const run1 = replayActions(initial, actions);
    const run2 = replayActions(initial, actions);
    expect(run1).toEqual(run2);
    expect(run1.hintsUsed).toBe(1);
    expect(run1.status).toBe('won');
  });
});

describe('scoring and star calculation', () => {
  it('awards 3, 2, or 1 stars deterministically based on par and hints', () => {
    expect(calculateStars(4, 4, 0)).toBe(3);
    expect(calculateStars(5, 4, 0)).toBe(2);
    expect(calculateStars(4, 4, 1)).toBe(2);
    expect(calculateStars(8, 4, 0)).toBe(1);
    expect(calculateStars(4, 4, 2)).toBe(1);

    const perfect = calculateScore({ moveCount: 4, parMoves: 4, invalidTapCount: 0, hintsUsed: 0 });
    expect(perfect).toEqual({ score: 1000, stars: 3 });

    const floored = calculateScore({
      moveCount: 30,
      parMoves: 4,
      invalidTapCount: 20,
      hintsUsed: 5,
    });
    expect(floored.score).toBe(100);
    expect(floored.stars).toBe(1);
  });
});
