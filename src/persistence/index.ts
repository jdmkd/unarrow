export { migrateSaveData, type MigrationResult } from './migrations';
export { createSaveRepository, type SaveRepository } from './saveRepository';
export {
  createDefaultSaveData,
  DEFAULT_FIRST_LEVEL_ID,
  DEFAULT_WORLD_ID,
  SAVE_SCHEMA_VERSION,
  SAVE_STORAGE_KEY,
  type LevelProgressRecord,
  type PersistedThemePreference,
  type PlayerSettings,
  type PlayerStats,
  type SaveDataV1,
} from './schema';
export type { StorageAdapter } from './types';
