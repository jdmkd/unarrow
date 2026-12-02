import {
  createDefaultSaveData,
  SAVE_SCHEMA_VERSION,
  type LevelProgressRecord,
  type PersistedThemePreference,
  type PlayerSettings,
  type PlayerStats,
  type SaveDataV1,
} from './schema';

export type MigrationResult =
  | { readonly ok: true; readonly data: SaveDataV1; readonly migrated: boolean }
  | { readonly ok: false; readonly data: SaveDataV1; readonly reason: string };

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function toStringArray(value: unknown, fallback: readonly string[]): readonly string[] {
  if (!Array.isArray(value)) return fallback;
  const filtered = value.filter(
    (item): item is string => typeof item === 'string' && item.length > 0,
  );
  return filtered.length > 0 ? Array.from(new Set(filtered)) : fallback;
}

function clampStars(value: unknown): 1 | 2 | 3 {
  if (value === 3) return 3;
  if (value === 2) return 2;
  return 1;
}

function sanitizeLevelProgress(raw: unknown): Readonly<Record<string, LevelProgressRecord>> {
  if (!isPlainObject(raw)) return {};
  const result: Record<string, LevelProgressRecord> = {};

  for (const [levelId, entry] of Object.entries(raw)) {
    if (!isPlainObject(entry) || levelId.trim().length === 0) continue;
    const bestMoves =
      typeof entry.bestMoves === 'number' &&
      Number.isInteger(entry.bestMoves) &&
      entry.bestMoves > 0
        ? entry.bestMoves
        : 1;
    const bestScore =
      typeof entry.bestScore === 'number' &&
      Number.isFinite(entry.bestScore) &&
      entry.bestScore >= 0
        ? Math.round(entry.bestScore)
        : 100;
    const completions =
      typeof entry.completions === 'number' &&
      Number.isInteger(entry.completions) &&
      entry.completions > 0
        ? entry.completions
        : 1;

    result[levelId] = {
      levelId,
      completed: Boolean(entry.completed),
      bestStars: clampStars(entry.bestStars),
      bestMoves,
      bestScore,
      completions,
    };
  }

  return result;
}

function sanitizeSettings(raw: unknown, defaults: PlayerSettings): PlayerSettings {
  if (!isPlainObject(raw)) return defaults;
  const themePref: PersistedThemePreference =
    raw.themePreference === 'dark' ||
    raw.themePreference === 'light' ||
    raw.themePreference === 'system'
      ? raw.themePreference
      : defaults.themePreference;

  return {
    audioMuted: typeof raw.audioMuted === 'boolean' ? raw.audioMuted : defaults.audioMuted,
    hapticsEnabled:
      typeof raw.hapticsEnabled === 'boolean' ? raw.hapticsEnabled : defaults.hapticsEnabled,
    themePreference: themePref,
  };
}

function nonNegativeInt(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 ? value : fallback;
}

function sanitizeStats(raw: unknown, defaults: PlayerStats): PlayerStats {
  if (!isPlainObject(raw)) return defaults;
  return {
    totalLevelsCleared: nonNegativeInt(raw.totalLevelsCleared, defaults.totalLevelsCleared),
    totalMoves: nonNegativeInt(raw.totalMoves, defaults.totalMoves),
    totalHintsUsed: nonNegativeInt(raw.totalHintsUsed, defaults.totalHintsUsed),
    xp: nonNegativeInt(raw.xp, defaults.xp),
  };
}

/**
 * Migrates legacy unversioned (v0) save payloads to `SaveDataV1`.
 */
function migrateV0ToV1(raw: Record<string, unknown>, defaults: SaveDataV1): SaveDataV1 {
  const levelProgress: Record<string, LevelProgressRecord> = {};
  const legacyStars = isPlainObject(raw.stars) ? raw.stars : {};
  const legacyCompleted = Array.isArray(raw.completedLevels) ? raw.completedLevels : [];

  for (const id of legacyCompleted) {
    if (typeof id !== 'string' || id.length === 0) continue;
    levelProgress[id] = {
      levelId: id,
      completed: true,
      bestStars: clampStars(legacyStars[id]),
      bestMoves: 1,
      bestScore: 100,
      completions: 1,
    };
  }

  const unlocked = toStringArray(raw.unlockedLevelIds, defaults.unlockedLevelIds);
  const completedCount = Object.keys(levelProgress).length;

  return {
    ...defaults,
    unlockedLevelIds: unlocked,
    levelProgress,
    stats: {
      ...defaults.stats,
      totalLevelsCleared: completedCount,
      xp: completedCount * 150,
    },
  };
}

/**
 * Validates and migrates an unknown persisted payload into `SaveDataV1`.
 * Never throws; falls back to defaults on corrupt or incompatible future data.
 */
export function migrateSaveData(raw: unknown): MigrationResult {
  const defaults = createDefaultSaveData();

  if (!isPlainObject(raw)) {
    return { ok: false, data: defaults, reason: 'invalid_root' };
  }

  if (raw.schemaVersion === undefined) {
    return {
      ok: true,
      data: migrateV0ToV1(raw, defaults),
      migrated: true,
    };
  }

  if (typeof raw.schemaVersion !== 'number' || raw.schemaVersion > SAVE_SCHEMA_VERSION) {
    return { ok: false, data: defaults, reason: 'unsupported_future_version' };
  }

  if (raw.schemaVersion !== SAVE_SCHEMA_VERSION) {
    return { ok: false, data: defaults, reason: 'unknown_version' };
  }

  return {
    ok: true,
    migrated: false,
    data: {
      schemaVersion: SAVE_SCHEMA_VERSION,
      updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : defaults.updatedAt,
      unlockedWorldIds: toStringArray(raw.unlockedWorldIds, defaults.unlockedWorldIds),
      unlockedLevelIds: toStringArray(raw.unlockedLevelIds, defaults.unlockedLevelIds),
      levelProgress: sanitizeLevelProgress(raw.levelProgress),
      settings: sanitizeSettings(raw.settings, defaults.settings),
      stats: sanitizeStats(raw.stats, defaults.stats),
    },
  };
}
