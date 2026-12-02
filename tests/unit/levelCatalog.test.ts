import { describe, expect, it } from 'vitest';
import {
  ALL_LEVELS,
  getContinueLevelId,
  getLevelById,
  getNextLevel,
  getWorldForLevel,
  ORDERED_LEVEL_IDS,
  WORLDS,
} from '@/game/levels';
import { recordLevelCompletion } from '@/game/progression/progression';
import { createDefaultSaveData } from '@/persistence';

describe('level catalog and continue resolution', () => {
  it('exposes worlds and ordered levels with lookup helpers', () => {
    expect(WORLDS.length).toBeGreaterThanOrEqual(1);
    expect(ALL_LEVELS.length).toBe(5);
    expect(getLevelById('w1-l01')?.id).toBe('w1-l01');
    expect(getNextLevel('w1-l01')?.id).toBe('w1-l02');
    expect(getNextLevel(ORDERED_LEVEL_IDS[ORDERED_LEVEL_IDS.length - 1]!)).toBeUndefined();
    expect(getWorldForLevel('w1-l03')?.id).toBe('world-01');
  });

  it('selects the first uncompleted level for Continue', () => {
    let save = createDefaultSaveData();
    expect(getContinueLevelId(save)).toBe('w1-l01');

    save = recordLevelCompletion(save, {
      levelId: 'w1-l01',
      stars: 3,
      moveCount: 2,
      score: 1000,
      hintsUsed: 0,
      nextLevelId: 'w1-l02',
    });
    expect(getContinueLevelId(save)).toBe('w1-l02');

    // Complete all remaining levels -> falls back to first level
    for (const id of ORDERED_LEVEL_IDS.slice(1)) {
      save = recordLevelCompletion(save, {
        levelId: id,
        stars: 3,
        moveCount: 3,
        score: 1000,
        hintsUsed: 0,
      });
    }
    expect(getContinueLevelId(save)).toBe('w1-l01');
  });
});
