import { describe, expect, it } from 'vitest';
import {
  applyMove,
  createGameState,
  isSolved,
  replayActions,
  type ArrowEntity,
  type Direction,
  type PlayerAction,
} from '@/game/core';

/** Deterministic LCG PRNG for reproducible property tests. */
function createPrng(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (1664525 * state + 1013904223) >>> 0;
    return state / 0x100000000;
  };
}

const DIRECTIONS: readonly Direction[] = ['up', 'down', 'left', 'right'];

function generateRandomBoard(seed: number, width = 5, height = 5, count = 8) {
  const rand = createPrng(seed);
  const occupied = new Set<string>();
  const arrows: ArrowEntity[] = [];

  for (let i = 0; i < count; i += 1) {
    const row = Math.floor(rand() * height);
    const col = Math.floor(rand() * width);
    const key = `${row},${col}`;
    if (occupied.has(key)) {
      continue;
    }
    occupied.add(key);
    const dirIndex = Math.floor(rand() * DIRECTIONS.length);
    const direction = DIRECTIONS[dirIndex] ?? 'up';
    arrows.push({
      id: `a${i}`,
      row,
      col,
      direction,
      length: 1,
      state: 'active',
    });
  }

  return createGameState({
    levelId: `prop-${seed}`,
    board: { width, height, blockers: [] },
    arrows,
  });
}

describe('game engine property invariants', () => {
  it('maintains determinism, immutability, and solved-state stability across 50 seeded boards', () => {
    for (let seed = 1; seed <= 50; seed += 1) {
      const initial = generateRandomBoard(seed);
      const snapshot = JSON.stringify(initial);
      const rand = createPrng(seed * 997);

      const actions: PlayerAction[] = [];
      for (let step = 0; step < 30; step += 1) {
        const idx = Math.floor(rand() * Math.max(1, initial.arrows.length));
        const arrow = initial.arrows[idx];
        if (arrow) {
          actions.push({ type: 'TAP_ARROW', arrowId: arrow.id });
        }
      }

      const finalA = replayActions(initial, actions);
      const finalB = replayActions(initial, actions);

      // Determinism
      expect(finalA).toEqual(finalB);
      // Immutability of initial state
      expect(JSON.stringify(initial)).toBe(snapshot);
      // Move count bounds
      expect(finalA.moveCount).toBeGreaterThanOrEqual(0);
      expect(finalA.moveCount).toBeLessThanOrEqual(initial.arrows.length);

      // Solved board remains solved on further taps
      if (isSolved(finalA)) {
        expect(finalA.status).toBe('won');
        const firstId = finalA.arrows[0]?.id ?? 'a0';
        const afterExtraTap = applyMove(finalA, { type: 'TAP_ARROW', arrowId: firstId }).state;
        expect(afterExtraTap.status).toBe('won');
        expect(afterExtraTap.moveCount).toBe(finalA.moveCount);
      }
    }
  });
});
