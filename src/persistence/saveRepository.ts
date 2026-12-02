import { migrateSaveData } from './migrations';
import { createDefaultSaveData, SAVE_STORAGE_KEY, type SaveDataV1 } from './schema';
import type { StorageAdapter } from './types';

export interface SaveRepository {
  load(): Promise<SaveDataV1>;
  save(data: SaveDataV1): Promise<boolean>;
  reset(): Promise<SaveDataV1>;
}

/**
 * Safe persistence repository with corrupt-data recovery and schema migration.
 * Never throws on storage I/O or JSON parsing failures.
 */
export function createSaveRepository(
  adapter: StorageAdapter,
  storageKey = SAVE_STORAGE_KEY,
): SaveRepository {
  return {
    async load() {
      try {
        const rawText = await adapter.getItem(storageKey);
        if (!rawText) {
          return createDefaultSaveData();
        }
        const parsed: unknown = JSON.parse(rawText);
        const migrated = migrateSaveData(parsed);
        if (migrated.ok && migrated.migrated) {
          await adapter.setItem(storageKey, JSON.stringify(migrated.data)).catch(() => undefined);
        }
        return migrated.data;
      } catch {
        return createDefaultSaveData();
      }
    },

    async save(data: SaveDataV1) {
      try {
        await adapter.setItem(storageKey, JSON.stringify(data));
        return true;
      } catch {
        return false;
      }
    },

    async reset() {
      const fresh = createDefaultSaveData();
      try {
        await adapter.removeItem(storageKey);
      } catch {
        // Ignore removal errors
      }
      return fresh;
    },
  };
}
