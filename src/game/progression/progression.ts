import type { LevelProgressRecord, PlayerSettings, SaveDataV1 } from '@/persistence/schema';

export interface LevelCompletionInput {
  readonly levelId: string;
  readonly stars: 1 | 2 | 3;
  readonly moveCount: number;
  readonly score: number;
  readonly hintsUsed: number;
  readonly nextLevelId?: string;
  readonly nextWorldId?: string;
  readonly nowIso?: string;
}

export interface PlayerLevelInfo {
  readonly level: number;
  readonly currentLevelXp: number;
  readonly nextLevelXp: number;
  readonly progressRatio: number;
}

const XP_PER_LEVEL = 400;

/**
 * Computes deterministic XP earned for completing a level.
 * Awards 100 XP on first clear plus 50 XP per *new* star earned above `previousBestStars`,
 * preventing infinite XP/rank farming by replaying already-mastered levels.
 */
export function calculateLevelXp(
  stars: 1 | 2 | 3,
  isFirstClear: boolean,
  previousBestStars = 0,
): number {
  const newStars = Math.max(0, stars - previousBestStars);
  return (isFirstClear ? 100 : 0) + newStars * 50;
}

/**
 * Derives player rank/level from total accumulated XP.
 */
export function calculatePlayerLevel(xp: number): PlayerLevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  const level = Math.floor(safeXp / XP_PER_LEVEL) + 1;
  const currentLevelXp = safeXp % XP_PER_LEVEL;
  return {
    level,
    currentLevelXp,
    nextLevelXp: XP_PER_LEVEL,
    progressRatio: currentLevelXp / XP_PER_LEVEL,
  };
}

/**
 * Sums the best stars earned across all completed levels.
 */
export function getTotalStars(save: SaveDataV1): number {
  let total = 0;
  for (const record of Object.values(save.levelProgress)) {
    if (record.completed) {
      total += record.bestStars;
    }
  }
  return total;
}

/**
 * Returns true if `levelId` is unlocked according to save state or sequential order.
 */
export function isLevelUnlocked(
  save: SaveDataV1,
  levelId: string,
  orderedLevelIds: readonly string[],
): boolean {
  if (orderedLevelIds[0] === levelId) {
    return true;
  }
  if (save.unlockedLevelIds.includes(levelId)) {
    return true;
  }
  const idx = orderedLevelIds.indexOf(levelId);
  if (idx > 0) {
    const prevId = orderedLevelIds[idx - 1];
    if (prevId && save.levelProgress[prevId]?.completed) {
      return true;
    }
  }
  return false;
}

/**
 * Pure immutable transition recording a level completion, best stars/moves/score,
 * XP reward, and next level/world unlocks.
 */
export function recordLevelCompletion(save: SaveDataV1, input: LevelCompletionInput): SaveDataV1 {
  const existing = save.levelProgress[input.levelId];
  const isFirstClear = !existing?.completed;
  const previousBestStars = existing?.completed ? existing.bestStars : 0;
  const xpEarned = calculateLevelXp(input.stars, isFirstClear, previousBestStars);

  const nextRecord: LevelProgressRecord = {
    levelId: input.levelId,
    completed: true,
    bestStars: existing ? (Math.max(existing.bestStars, input.stars) as 1 | 2 | 3) : input.stars,
    bestMoves: existing ? Math.min(existing.bestMoves, input.moveCount) : input.moveCount,
    bestScore: existing ? Math.max(existing.bestScore, input.score) : input.score,
    completions: existing ? existing.completions + 1 : 1,
  };

  const unlockedLevelIds = new Set(save.unlockedLevelIds);
  unlockedLevelIds.add(input.levelId);
  if (input.nextLevelId) {
    unlockedLevelIds.add(input.nextLevelId);
  }

  const unlockedWorldIds = new Set(save.unlockedWorldIds);
  if (input.nextWorldId) {
    unlockedWorldIds.add(input.nextWorldId);
  }

  return {
    ...save,
    updatedAt: input.nowIso ?? new Date().toISOString(),
    unlockedLevelIds: Array.from(unlockedLevelIds),
    unlockedWorldIds: Array.from(unlockedWorldIds),
    levelProgress: {
      ...save.levelProgress,
      [input.levelId]: nextRecord,
    },
    stats: {
      totalLevelsCleared: save.stats.totalLevelsCleared + (isFirstClear ? 1 : 0),
      totalMoves: save.stats.totalMoves + input.moveCount,
      totalHintsUsed: save.stats.totalHintsUsed + input.hintsUsed,
      xp: save.stats.xp + xpEarned,
    },
  };
}

/**
 * Pure immutable update for player settings.
 */
export function updatePersistedSettings(
  save: SaveDataV1,
  patch: Partial<PlayerSettings>,
  nowIso = new Date().toISOString(),
): SaveDataV1 {
  return {
    ...save,
    updatedAt: nowIso,
    settings: {
      ...save.settings,
      ...patch,
    },
  };
}
