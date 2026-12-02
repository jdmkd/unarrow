import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { FeedbackProvider, useFeedback } from '@/audio';
import {
  Button,
  GameText,
  IconButton,
  Screen,
  Surface,
  ThemeProvider,
  useTheme,
} from '@/design-system';
import { calculateScore, parseLevel, type LevelDefinition } from '@/game/core';
import { ProgressionProvider, useProgression } from '@/game/progression';
import { PuzzleBoard } from '@/game/rendering';
import { useGameSession } from '@/game/simulation';
import level01Json from '../../../content/levels/world-01/level-01.json';
import level02Json from '../../../content/levels/world-01/level-02.json';
import level03Json from '../../../content/levels/world-01/level-03.json';
import level04Json from '../../../content/levels/world-01/level-04.json';
import level05Json from '../../../content/levels/world-01/level-05.json';

function loadValidatedLevels(): LevelDefinition[] {
  const rawList: unknown[] = [level01Json, level02Json, level03Json, level04Json, level05Json];
  return rawList.map((raw, index) => {
    const parsed = parseLevel(raw);
    if (!parsed.ok) {
      throw new Error(`Bundled test level ${index + 1} failed schema validation`);
    }
    return parsed.level;
  });
}

const VALIDATED_LEVELS = loadValidatedLevels();

function PlayableBoardPreview() {
  const { theme, setPreference } = useTheme();
  const { audioMuted, setAudioMuted, setHapticsEnabled, playSound, handleEngineEvents } =
    useFeedback();
  const { isLoaded, save, totalStars, playerLevel, completeLevel, updateSettings } =
    useProgression();
  const nextMode = theme.mode === 'light' ? 'dark' : 'light';

  const levels = VALIDATED_LEVELS;
  const [levelIndex, setLevelIndex] = useState(0);
  const currentLevel = levels[levelIndex]!;

  const { session, tapArrow, requestHint, restart, loadLevel } = useGameSession(currentLevel);
  const { gameState, isLocked, rejectedArrowId, hintArrowId, lastEvents } = session;

  const syncedSettingsRef = useRef(false);
  useEffect(() => {
    if (!isLoaded || syncedSettingsRef.current) return;
    syncedSettingsRef.current = true;
    setPreference(save.settings.themePreference);
    setAudioMuted(save.settings.audioMuted);
    setHapticsEnabled(save.settings.hapticsEnabled);
  }, [isLoaded, save.settings, setPreference, setAudioMuted, setHapticsEnabled]);

  useEffect(() => {
    if (lastEvents.length === 0) return;
    handleEngineEvents(lastEvents);

    const solvedEvent = lastEvents.find((e) => e.type === 'LEVEL_SOLVED');
    if (solvedEvent && solvedEvent.type === 'LEVEL_SOLVED') {
      const nextLevel = levels[levelIndex + 1];
      completeLevel({
        levelId: currentLevel.id,
        stars: solvedEvent.stars as 1 | 2 | 3,
        moveCount: solvedEvent.moveCount,
        score: solvedEvent.score,
        hintsUsed: gameState.hintsUsed,
        nextLevelId: nextLevel?.id,
      });
    }
  }, [
    lastEvents,
    handleEngineEvents,
    completeLevel,
    currentLevel.id,
    gameState.hintsUsed,
    levelIndex,
    levels,
  ]);

  const isWon = gameState.status === 'won';
  const isStuck = gameState.status === 'stuck';
  const hasNext = levelIndex < levels.length - 1;
  const savedRecord = save.levelProgress[currentLevel.id];

  const scoreInfo = isWon ? calculateScore(gameState) : null;

  const handleSelectLevel = (nextIndex: number) => {
    const target = levels[nextIndex];
    if (!target) return;
    playSound('button');
    setLevelIndex(nextIndex);
    loadLevel(target);
  };

  return (
    <Screen
      centered
      header={
        <View style={styles.headerRow}>
          <Surface variant="pill" padding="xs" radius="pill" bordered={false}>
            <View style={styles.pillInner}>
              <GameText variant="caption" tone="secondary">
                LV {String(levelIndex + 1).padStart(2, '0')}/
                {String(levels.length).padStart(2, '0')}
              </GameText>
              <GameText variant="mono" tone="muted">
                •
              </GameText>
              <GameText variant="mono" tone="primary">
                {totalStars}★
              </GameText>
            </View>
          </Surface>

          <View style={styles.movesBadge}>
            <GameText variant="caption" tone="muted">
              MOVES{' '}
            </GameText>
            <GameText variant="mono" tone="primary">
              {String(gameState.moveCount).padStart(2, '0')}
            </GameText>
          </View>

          <View style={[styles.headerActions, { gap: theme.spacing.xs }]}>
            <IconButton
              icon={audioMuted ? 'volume-mute' : 'volume-high'}
              accessibilityLabel={audioMuted ? 'Unmute sound' : 'Mute sound'}
              onPress={() => {
                const nextMuted = !audioMuted;
                setAudioMuted(nextMuted);
                updateSettings({ audioMuted: nextMuted });
              }}
            />
            <IconButton
              icon={theme.mode === 'light' ? 'moon' : 'sun'}
              accessibilityLabel={`Switch to ${nextMode} theme`}
              onPress={() => {
                playSound('button');
                setPreference(nextMode);
                updateSettings({ themePreference: nextMode });
              }}
            />
          </View>
        </View>
      }
      footer={
        <View style={[styles.footerStack, { gap: theme.spacing.sm }]}>
          {isWon ? (
            <Button
              label={hasNext ? 'Next Level' : 'Play Again'}
              icon={hasNext ? 'arrow-right' : 'restart'}
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => {
                if (hasNext) {
                  handleSelectLevel(levelIndex + 1);
                } else {
                  playSound('button');
                  restart();
                }
              }}
            />
          ) : null}

          <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
            <IconButton
              icon="back"
              accessibilityLabel="Previous level"
              disabled={levelIndex === 0}
              onPress={() => handleSelectLevel(levelIndex - 1)}
            />
            <View style={styles.footerSecondary}>
              <Button
                label="Restart"
                icon="restart"
                variant="secondary"
                fullWidth
                onPress={() => {
                  playSound('button');
                  restart();
                }}
              />
            </View>
            <IconButton
              icon="hint"
              accessibilityLabel="Hint"
              disabled={isWon || isStuck}
              onPress={requestHint}
            />
            <IconButton
              icon="arrow-right"
              accessibilityLabel="Next level"
              disabled={!hasNext}
              onPress={() => handleSelectLevel(levelIndex + 1)}
            />
          </View>
        </View>
      }
    >
      <View style={styles.centerContent}>
        <View style={styles.titleBlock}>
          <GameText variant="h2" align="center">
            {currentLevel.metadata?.title ?? currentLevel.id}
          </GameText>
          <GameText
            variant="caption"
            tone={isWon ? 'success' : isStuck ? 'danger' : 'muted'}
            align="center"
            style={{ marginTop: theme.spacing.xxs }}
          >
            {isWon && scoreInfo
              ? `CLEARED • ${scoreInfo.stars}★ • ${scoreInfo.score} PTS`
              : isStuck
                ? 'NO VALID MOVES — TAP RESTART'
                : savedRecord?.completed
                  ? `BEST ${savedRecord.bestStars}★ • RANK ${playerLevel.level} (${save.stats.xp} XP)`
                  : `RANK ${playerLevel.level} • ${save.stats.xp} XP`}
          </GameText>
        </View>

        <View style={[styles.boardWrap, { marginTop: theme.spacing.lg }]}>
          <PuzzleBoard
            levelId={currentLevel.id}
            state={gameState}
            lastEvents={lastEvents}
            isWon={isWon}
            highlightedArrowId={hintArrowId}
            rejectedArrowId={rejectedArrowId}
            disabled={isLocked || isWon}
            onArrowTap={tapArrow}
          />
        </View>
      </View>
    </Screen>
  );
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
            <PlayableBoardPreview />
          </FeedbackProvider>
        </ThemeProvider>
      </ProgressionProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  pillInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 6,
  },
  movesBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  centerContent: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  boardWrap: {
    width: '100%',
    alignItems: 'center',
  },
  footerStack: {
    width: '100%',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerSecondary: {
    flex: 1,
  },
});
