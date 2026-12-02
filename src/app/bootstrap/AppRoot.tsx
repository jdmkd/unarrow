import { useEffect, useRef } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useAppNavigation } from '@/app/navigation/useAppNavigation';
import { FeedbackProvider, useFeedback } from '@/audio';
import { ThemeProvider, useTheme } from '@/design-system';
import { HomeScreen } from '@/features/home/HomeScreen';
import { LevelScreen } from '@/features/level/LevelScreen';
import { LevelCompleteScreen } from '@/features/levelComplete/LevelCompleteScreen';
import { WorldLevelsScreen } from '@/features/progression/WorldLevelsScreen';
import { SettingsScreen } from '@/features/settings/SettingsScreen';
import { ALL_LEVELS, getLevelById } from '@/game/levels';
import { ProgressionProvider, useProgression } from '@/game/progression';

function AppShell() {
  const { setPreference } = useTheme();
  const { setAudioMuted, setHapticsEnabled } = useFeedback();
  const { isLoaded, save } = useProgression();
  const { route, navigate, replace, goBack, resetTo } = useAppNavigation({ name: 'home' });

  const syncedRef = useRef(false);
  useEffect(() => {
    if (!isLoaded || syncedRef.current) return;
    syncedRef.current = true;
    setPreference(save.settings.themePreference);
    setAudioMuted(save.settings.audioMuted);
    setHapticsEnabled(save.settings.hapticsEnabled);
  }, [isLoaded, save.settings, setPreference, setAudioMuted, setHapticsEnabled]);

  switch (route.name) {
    case 'home':
      return (
        <HomeScreen
          onContinue={(levelId) => navigate({ name: 'level', levelId })}
          onOpenWorlds={() => navigate({ name: 'worlds' })}
          onOpenSettings={() => navigate({ name: 'settings' })}
        />
      );

    case 'worlds':
      return (
        <WorldLevelsScreen
          onBack={goBack}
          onSelectLevel={(levelId) => navigate({ name: 'level', levelId })}
        />
      );

    case 'level': {
      const level = getLevelById(route.levelId) ?? ALL_LEVELS[0]!;
      return (
        <LevelScreen
          level={level}
          onBack={goBack}
          onOpenSettings={() => navigate({ name: 'settings' })}
          onComplete={(result) => replace({ name: 'levelComplete', ...result })}
        />
      );
    }

    case 'levelComplete':
      return (
        <LevelCompleteScreen
          levelId={route.levelId}
          stars={route.stars}
          moveCount={route.moveCount}
          score={route.score}
          xpEarned={route.xpEarned}
          isFirstClear={route.isFirstClear}
          onBack={goBack}
          onOpenSettings={() => navigate({ name: 'settings' })}
          onNextLevel={(nextLevelId) => replace({ name: 'level', levelId: nextLevelId })}
          onReplay={() => replace({ name: 'level', levelId: route.levelId })}
          onOpenLevels={() => resetTo({ name: 'worlds' })}
        />
      );

    case 'settings':
      return <SettingsScreen onBack={goBack} />;
  }
}

/**
 * Root application shell for UNARROW: THE LAST MOVE.
 */
export function AppRoot() {
  return (
    <SafeAreaProvider>
      <ProgressionProvider>
        <ThemeProvider initialPreference="light">
          <FeedbackProvider>
            <AppShell />
          </FeedbackProvider>
        </ThemeProvider>
      </ProgressionProvider>
    </SafeAreaProvider>
  );
}
