import { describe, expect, it } from 'vitest';
import {
  parseLevel,
  parseLevelJson,
  solveLevel,
  validateLevel,
  validateLevelPack,
  validateLevelStructure,
  type LevelDefinition,
} from '@/game/core';

const VALID_LEVEL: LevelDefinition = {
  id: 'sample-01',
  version: 1,
  worldId: 'world-01',
  difficulty: 1,
  width: 3,
  height: 3,
  arrows: [
    { id: 'a1', row: 1, col: 0, direction: 'right' },
    { id: 'a2', row: 1, col: 2, direction: 'up' },
  ],
  metadata: {
    title: 'Sample',
    parMoves: 2,
  },
};

describe('level schema parser', () => {
  it('parses valid level payloads and JSON strings', () => {
    const res = parseLevel(VALID_LEVEL);
    expect(res.ok).toBe(true);

    const jsonRes = parseLevelJson(JSON.stringify(VALID_LEVEL));
    expect(jsonRes.ok).toBe(true);
  });

  it('rejects malformed JSON and invalid schema fields without throwing', () => {
    const badJson = parseLevelJson('{not json');
    expect(badJson.ok).toBe(false);
    if (!badJson.ok) {
      expect(badJson.errors[0]?.code).toBe('INVALID_JSON');
    }

    const badRoot = parseLevel(null);
    expect(badRoot.ok).toBe(false);

    const badFields = parseLevel({
      id: '',
      version: 99,
      worldId: 123,
      difficulty: 0,
      width: 1,
      height: 20,
      arrows: [{ id: 'a1', row: 0, col: 0, direction: 'diagonal', length: 0 }],
    });
    expect(badFields.ok).toBe(false);
    if (!badFields.ok) {
      const codes = badFields.errors.map((e) => e.code);
      expect(codes).toContain('INVALID_ID');
      expect(codes).toContain('UNSUPPORTED_VERSION');
      expect(codes).toContain('INVALID_WORLD_ID');
      expect(codes).toContain('INVALID_DIFFICULTY');
      expect(codes).toContain('INVALID_WIDTH');
      expect(codes).toContain('INVALID_HEIGHT');
      expect(codes).toContain('INVALID_ARROW_DIRECTION');
      expect(codes).toContain('INVALID_ARROW_LENGTH');
    }
  });
});

describe('level structural validation', () => {
  it('detects duplicate IDs, out-of-bounds cells, overlaps, and impossible parMoves', () => {
    const broken: LevelDefinition = {
      id: 'broken-01',
      version: 1,
      worldId: 'world-01',
      difficulty: 2,
      width: 3,
      height: 3,
      arrows: [
        { id: 'dup', row: 0, col: 0, direction: 'right', length: 2 }, // tail at (0,-1) OOB!
        { id: 'dup', row: 0, col: 0, direction: 'down' }, // overlaps (0,0) + duplicate id
      ],
      blockers: [{ id: 'w1', row: 5, col: 5, kind: 'wall' }], // OOB
      metadata: { parMoves: 1 }, // < 2 arrows
    };

    const issues = validateLevelStructure(broken);
    const codes = issues.map((i) => i.code);
    expect(codes).toContain('DUPLICATE_ENTITY_ID');
    expect(codes).toContain('OUT_OF_BOUNDS');
    expect(codes).toContain('OVERLAPPING_ENTITIES');
    expect(codes).toContain('IMPOSSIBLE_PAR_MOVES');
  });
});

describe('level solvability and pack validation', () => {
  it('solves valid levels and rejects deadlocked levels', () => {
    const solved = validateLevel(VALID_LEVEL);
    expect(solved.valid).toBe(true);
    if (solved.valid) {
      expect(solved.solution).toEqual(['a2', 'a1']);
      expect(solved.minMoves).toBe(2);
    }

    const deadlocked: LevelDefinition = {
      id: 'deadlock-01',
      version: 1,
      worldId: 'world-01',
      difficulty: 2,
      width: 3,
      height: 2,
      arrows: [
        { id: 'left', row: 0, col: 2, direction: 'left' },
        { id: 'right', row: 0, col: 0, direction: 'right' },
      ],
    };

    const solveRes = solveLevel(deadlocked);
    expect(solveRes.solvable).toBe(false);

    const validationRes = validateLevel(deadlocked);
    expect(validationRes.valid).toBe(false);
    if (!validationRes.valid) {
      expect(validationRes.errors[0]?.code).toBe('UNSOLVABLE_LEVEL');
    }
  });

  it('rejects duplicate level IDs within a pack', () => {
    const packRes = validateLevelPack([VALID_LEVEL, VALID_LEVEL]);
    expect(packRes.valid).toBe(false);
    expect(packRes.errors.some((e) => e.code === 'DUPLICATE_LEVEL_ID')).toBe(true);
  });
});
