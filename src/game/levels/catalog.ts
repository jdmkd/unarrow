import { parseLevel, type LevelDefinition } from '@/game/core';
import type { SaveDataV1 } from '@/persistence';
import level01Json from '../../../content/levels/world-01/level-01.json';
import level02Json from '../../../content/levels/world-01/level-02.json';
import level03Json from '../../../content/levels/world-01/level-03.json';
import level04Json from '../../../content/levels/world-01/level-04.json';
import level05Json from '../../../content/levels/world-01/level-05.json';

export interface WorldDefinition {
  readonly id: string;
  readonly number: number;
  readonly title: string;
  readonly subtitle: string;
  readonly levels: readonly LevelDefinition[];
}

function parseBundledLevels(rawList: readonly unknown[]): readonly LevelDefinition[] {
  return rawList.map((raw, index) => {
    const parsed = parseLevel(raw);
    if (!parsed.ok) {
      throw new Error(`Bundled level ${index + 1} failed schema validation`);
    }
    return parsed.level;
  });
}

export const WORLDS: readonly WorldDefinition[] = [
  {
    id: 'world-01',
    number: 1,
    title: 'Foundations',
    subtitle: 'Clear paths, chains, and stone corners',
    levels: parseBundledLevels([level01Json, level02Json, level03Json, level04Json, level05Json]),
  },
];

export const ALL_LEVELS: readonly LevelDefinition[] = WORLDS.flatMap((w) => w.levels);
export const ORDERED_LEVEL_IDS: readonly string[] = ALL_LEVELS.map((l) => l.id);

export function getLevelById(levelId: string): LevelDefinition | undefined {
  return ALL_LEVELS.find((l) => l.id === levelId);
}

export function getNextLevel(levelId: string): LevelDefinition | undefined {
  const idx = ALL_LEVELS.findIndex((l) => l.id === levelId);
  if (idx < 0 || idx >= ALL_LEVELS.length - 1) {
    return undefined;
  }
  return ALL_LEVELS[idx + 1];
}

export function getWorldForLevel(levelId: string): WorldDefinition | undefined {
  return WORLDS.find((w) => w.levels.some((l) => l.id === levelId));
}

/**
 * Returns the next unlocked uncompleted level ID for "Continue",
 * or falls back to the first level if all are completed or none started.
 */
export function getContinueLevelId(
  save: SaveDataV1,
  orderedIds: readonly string[] = ORDERED_LEVEL_IDS,
): string {
  for (const id of orderedIds) {
    if (!save.levelProgress[id]?.completed) {
      return id;
    }
  }
  return orderedIds[0] ?? 'w1-l01';
}
