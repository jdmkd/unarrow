import { parseLevel, type LevelDefinition } from '@/game/core';
import type { SaveDataV1 } from '@/persistence';
import worldsManifest from '../../../content/worlds/worlds.json';

import w1l01 from '../../../content/levels/world-01/level-01.json';
import w1l02 from '../../../content/levels/world-01/level-02.json';
import w1l03 from '../../../content/levels/world-01/level-03.json';
import w1l04 from '../../../content/levels/world-01/level-04.json';
import w1l05 from '../../../content/levels/world-01/level-05.json';
import w1l06 from '../../../content/levels/world-01/level-06.json';
import w1l07 from '../../../content/levels/world-01/level-07.json';
import w1l08 from '../../../content/levels/world-01/level-08.json';
import w1l09 from '../../../content/levels/world-01/level-09.json';
import w1l10 from '../../../content/levels/world-01/level-10.json';

import w2l01 from '../../../content/levels/world-02/level-01.json';
import w2l02 from '../../../content/levels/world-02/level-02.json';
import w2l03 from '../../../content/levels/world-02/level-03.json';
import w2l04 from '../../../content/levels/world-02/level-04.json';
import w2l05 from '../../../content/levels/world-02/level-05.json';
import w2l06 from '../../../content/levels/world-02/level-06.json';
import w2l07 from '../../../content/levels/world-02/level-07.json';
import w2l08 from '../../../content/levels/world-02/level-08.json';
import w2l09 from '../../../content/levels/world-02/level-09.json';
import w2l10 from '../../../content/levels/world-02/level-10.json';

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

const WORLD_LEVELS: Record<string, readonly LevelDefinition[]> = {
  'world-01': parseBundledLevels([
    w1l01,
    w1l02,
    w1l03,
    w1l04,
    w1l05,
    w1l06,
    w1l07,
    w1l08,
    w1l09,
    w1l10,
  ]),
  'world-02': parseBundledLevels([
    w2l01,
    w2l02,
    w2l03,
    w2l04,
    w2l05,
    w2l06,
    w2l07,
    w2l08,
    w2l09,
    w2l10,
  ]),
};

export const WORLDS: readonly WorldDefinition[] = worldsManifest.worlds.map((meta) => ({
  id: meta.id,
  number: meta.number,
  title: meta.title,
  subtitle: meta.subtitle,
  levels: WORLD_LEVELS[meta.id] ?? [],
}));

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
