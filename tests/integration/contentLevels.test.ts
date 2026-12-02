import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import {
  isSolved,
  levelToGameState,
  parseLevelJson,
  replayActions,
  validateLevel,
  validateLevelPack,
} from '@/game/core';

function collectJsonFiles(dir: string): string[] {
  if (!fs.existsSync(dir)) {
    return [];
  }
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...collectJsonFiles(fullPath));
    } else if (entry.isFile() && entry.name.endsWith('.json')) {
      results.push(fullPath);
    }
  }
  return results.sort();
}

describe('content/levels validation', () => {
  const levelsDir = path.resolve(__dirname, '../../content/levels');
  const levelFiles = collectJsonFiles(levelsDir);

  it('contains at least 5 test levels', () => {
    expect(levelFiles.length).toBeGreaterThanOrEqual(5);
  });

  it('validates every level file for schema, structure, solvability, and unique IDs', () => {
    const rawLevels: unknown[] = [];

    for (const filePath of levelFiles) {
      const content = fs.readFileSync(filePath, 'utf8');
      const parsed = parseLevelJson(content);
      expect(parsed.ok, `Failed to parse ${filePath}`).toBe(true);
      if (parsed.ok) {
        rawLevels.push(parsed.level);

        const validated = validateLevel(parsed.level);
        expect(validated.valid, `Failed to validate ${filePath}`).toBe(true);
        if (validated.valid) {
          const initial = levelToGameState(validated.level);
          const finalState = replayActions(
            initial,
            validated.solution.map((arrowId) => ({ type: 'TAP_ARROW', arrowId })),
          );
          expect(finalState.status).toBe('won');
          expect(isSolved(finalState)).toBe(true);
        }
      }
    }

    const packResult = validateLevelPack(rawLevels);
    expect(packResult.valid).toBe(true);
    expect(packResult.errors).toEqual([]);
  });
});
