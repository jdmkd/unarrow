export const SAVE_SCHEMA_VERSION = 1 as const;
export const SAVE_STORAGE_KEY = 'unarrow.save.v1';

export type PersistedThemePreference = 'light' | 'dark' | 'system';

export interface LevelProgressRecord {
  readonly levelId: string;
  readonly completed: boolean;
  readonly bestStars: 1 | 2 | 3;
  readonly bestMoves: number;
  readonly bestScore: number;
  readonly completions: number;
}

export interface PlayerSettings {
  readonly audioMuted: boolean;
  readonly hapticsEnabled: boolean;
  readonly themePreference: PersistedThemePreference;
}

export interface PlayerStats {
  readonly totalLevelsCleared: number;
  readonly totalMoves: number;
  readonly totalHintsUsed: number;
  readonly xp: number;
}

export interface SaveDataV1 {
  readonly schemaVersion: typeof SAVE_SCHEMA_VERSION;
  readonly updatedAt: string;
  readonly unlockedWorldIds: readonly string[];
  readonly unlockedLevelIds: readonly string[];
  readonly levelProgress: Readonly<Record<string, LevelProgressRecord>>;
  readonly settings: PlayerSettings;
  readonly stats: PlayerStats;
}

export const DEFAULT_WORLD_ID = 'world-01';
export const DEFAULT_FIRST_LEVEL_ID = 'w1-l01';

export function createDefaultSaveData(
  initialWorldId = DEFAULT_WORLD_ID,
  initialLevelId = DEFAULT_FIRST_LEVEL_ID,
  nowIso = new Date().toISOString(),
): SaveDataV1 {
  return {
    schemaVersion: SAVE_SCHEMA_VERSION,
    updatedAt: nowIso,
    unlockedWorldIds: [initialWorldId],
    unlockedLevelIds: [initialLevelId],
    levelProgress: {},
    settings: {
      audioMuted: false,
      hapticsEnabled: true,
      themePreference: 'light',
    },
    stats: {
      totalLevelsCleared: 0,
      totalMoves: 0,
      totalHintsUsed: 0,
      xp: 0,
    },
  };
}
