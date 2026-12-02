import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  createDefaultSaveData,
  createSaveRepository,
  type PlayerSettings,
  type SaveDataV1,
} from '@/persistence';
import { createPlatformStorageAdapter } from '@/platform/storageAdapter';
import {
  calculatePlayerLevel,
  getTotalStars,
  recordLevelCompletion,
  updatePersistedSettings,
  type LevelCompletionInput,
  type PlayerLevelInfo,
} from './progression';

interface ProgressionContextValue {
  readonly isLoaded: boolean;
  readonly save: SaveDataV1;
  readonly totalStars: number;
  readonly playerLevel: PlayerLevelInfo;
  readonly completeLevel: (input: LevelCompletionInput) => void;
  readonly updateSettings: (patch: Partial<PlayerSettings>) => void;
  readonly resetProgress: () => void;
}

const ProgressionContext = createContext<ProgressionContextValue | null>(null);

export function ProgressionProvider({ children }: { readonly children: ReactNode }) {
  const [repository] = useState(() => createSaveRepository(createPlatformStorageAdapter()));
  const [save, setSave] = useState<SaveDataV1>(() => createDefaultSaveData());
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    repository.load().then((loaded) => {
      if (active) {
        setSave(loaded);
        setIsLoaded(true);
      }
    });
    return () => {
      active = false;
    };
  }, [repository]);

  const completeLevel = useCallback(
    (input: LevelCompletionInput) => {
      setSave((prev) => {
        const next = recordLevelCompletion(prev, input);
        repository.save(next).catch(() => undefined);
        return next;
      });
    },
    [repository],
  );

  const updateSettings = useCallback(
    (patch: Partial<PlayerSettings>) => {
      setSave((prev) => {
        const next = updatePersistedSettings(prev, patch);
        repository.save(next).catch(() => undefined);
        return next;
      });
    },
    [repository],
  );

  const resetProgress = useCallback(() => {
    repository.reset().then((fresh) => {
      setSave(fresh);
    });
  }, [repository]);

  const totalStars = useMemo(() => getTotalStars(save), [save]);
  const playerLevel = useMemo(() => calculatePlayerLevel(save.stats.xp), [save.stats.xp]);

  const value = useMemo<ProgressionContextValue>(
    () => ({
      isLoaded,
      save,
      totalStars,
      playerLevel,
      completeLevel,
      updateSettings,
      resetProgress,
    }),
    [isLoaded, save, totalStars, playerLevel, completeLevel, updateSettings, resetProgress],
  );

  return <ProgressionContext.Provider value={value}>{children}</ProgressionContext.Provider>;
}

export function useProgression(): ProgressionContextValue {
  const ctx = useContext(ProgressionContext);
  if (!ctx) {
    throw new Error('useProgression must be used within a ProgressionProvider');
  }
  return ctx;
}
