import { describe, expect, it } from 'vitest';
import {
  calculatePlayerLevel,
  getTotalStars,
  isLevelUnlocked,
  recordLevelCompletion,
  updatePersistedSettings,
} from '@/game/progression/progression';
import {
  createDefaultSaveData,
  createSaveRepository,
  migrateSaveData,
  SAVE_SCHEMA_VERSION,
  type StorageAdapter,
} from '@/persistence';

function createMemoryAdapter(initial: Record<string, string> = {}): StorageAdapter {
  const store = new Map<string, string>(Object.entries(initial));
  return {
    async getItem(key) {
      return store.get(key) ?? null;
    },
    async setItem(key, value) {
      store.set(key, value);
    },
    async removeItem(key) {
      store.delete(key);
    },
  };
}

describe('save schema migration and repository', () => {
  it('migrates legacy v0 save data to v1', () => {
    const res = migrateSaveData({
      completedLevels: ['w1-l01', 'w1-l02'],
      stars: { 'w1-l01': 3, 'w1-l02': 2 },
      unlockedLevelIds: ['w1-l01', 'w1-l02', 'w1-l03'],
    });

    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.migrated).toBe(true);
      expect(res.data.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
      expect(res.data.levelProgress['w1-l01']?.bestStars).toBe(3);
      expect(res.data.levelProgress['w1-l02']?.bestStars).toBe(2);
      expect(res.data.stats.totalLevelsCleared).toBe(2);
    }
  });

  it('recovers safely from corrupt or unsupported future save data', async () => {
    const future = migrateSaveData({ schemaVersion: 99 });
    expect(future.ok).toBe(false);
    expect(future.data.schemaVersion).toBe(SAVE_SCHEMA_VERSION);

    const corruptRepo = createSaveRepository(
      createMemoryAdapter({ 'unarrow.save.v1': '{broken-json' }),
    );
    const loaded = await corruptRepo.load();
    expect(loaded.schemaVersion).toBe(SAVE_SCHEMA_VERSION);
    expect(loaded.stats.xp).toBe(0);

    const failingRepo = createSaveRepository({
      async getItem() {
        throw new Error('Disk read failed');
      },
      async setItem() {
        throw new Error('Disk full');
      },
      async removeItem() {
        throw new Error('Remove failed');
      },
    });
    await expect(failingRepo.load()).resolves.toMatchObject({ schemaVersion: 1 });
    await expect(failingRepo.save(createDefaultSaveData())).resolves.toBe(false);
  });

  it('persists and reloads save data round-trip', async () => {
    const repo = createSaveRepository(createMemoryAdapter());
    const initial = await repo.load();
    const updated = recordLevelCompletion(initial, {
      levelId: 'w1-l01',
      stars: 3,
      moveCount: 2,
      score: 1000,
      hintsUsed: 0,
      nextLevelId: 'w1-l02',
    });

    expect(await repo.save(updated)).toBe(true);
    const reloaded = await repo.load();
    expect(reloaded.levelProgress['w1-l01']?.bestStars).toBe(3);
    expect(reloaded.unlockedLevelIds).toContain('w1-l02');
  });
});

describe('progression, stars, XP, and unlocks', () => {
  it('tracks best stars/moves/score, XP, and sequential unlocks', () => {
    const ordered = ['w1-l01', 'w1-l02', 'w1-l03'];
    let save = createDefaultSaveData('world-01', 'w1-l01');

    expect(isLevelUnlocked(save, 'w1-l01', ordered)).toBe(true);
    expect(isLevelUnlocked(save, 'w1-l02', ordered)).toBe(false);

    // First clear with 3 stars -> +250 XP (250/400 toward Rank 2)
    save = recordLevelCompletion(save, {
      levelId: 'w1-l01',
      stars: 3,
      moveCount: 2,
      score: 1000,
      hintsUsed: 0,
      nextLevelId: 'w1-l02',
    });

    expect(getTotalStars(save)).toBe(3);
    expect(save.stats.totalLevelsCleared).toBe(1);
    expect(save.stats.xp).toBe(250);
    expect(calculatePlayerLevel(save.stats.xp)).toEqual({
      level: 1,
      currentLevelXp: 250,
      nextLevelXp: 400,
      progressRatio: 250 / 400,
    });
    expect(calculatePlayerLevel(400).level).toBe(2);
    expect(isLevelUnlocked(save, 'w1-l02', ordered)).toBe(true);

    // Replay w1-l01 with 1 star -> bestStars remains 3, totalLevelsCleared stays 1, XP does not inflate
    const xpAfterFirstClear = save.stats.xp;
    save = recordLevelCompletion(save, {
      levelId: 'w1-l01',
      stars: 1,
      moveCount: 4,
      score: 800,
      hintsUsed: 1,
    });
    expect(save.levelProgress['w1-l01']?.bestStars).toBe(3);
    expect(save.levelProgress['w1-l01']?.bestMoves).toBe(2);
    expect(save.levelProgress['w1-l01']?.completions).toBe(2);
    expect(save.stats.totalLevelsCleared).toBe(1);
    expect(save.stats.xp).toBe(xpAfterFirstClear);

    // Improving w1-l02 from 1 star -> 3 stars awards +100 XP delta (2 * 50)
    save = recordLevelCompletion(save, {
      levelId: 'w1-l02',
      stars: 1,
      moveCount: 5,
      score: 800,
      hintsUsed: 0,
    });
    expect(save.stats.xp).toBe(xpAfterFirstClear + 150);
    save = recordLevelCompletion(save, {
      levelId: 'w1-l02',
      stars: 3,
      moveCount: 3,
      score: 1000,
      hintsUsed: 0,
    });
    expect(save.stats.xp).toBe(xpAfterFirstClear + 250);

    // Update settings immutably
    const withSettings = updatePersistedSettings(save, {
      audioMuted: true,
      themePreference: 'dark',
    });
    expect(withSettings.settings.audioMuted).toBe(true);
    expect(withSettings.settings.themePreference).toBe('dark');
    expect(save.settings.audioMuted).toBe(false);
  });
});
