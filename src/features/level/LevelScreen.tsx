import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFeedback } from '@/audio';
import { Button, GameText, IconButton, Screen, StarIcon, Surface, useTheme } from '@/design-system';
import { calculateScore, type LevelDefinition } from '@/game/core';
import { getNextLevel, getWorldForLevel } from '@/game/levels';
import { calculateLevelXp, useProgression } from '@/game/progression';
import { PuzzleBoard } from '@/game/rendering';
import { useGameSession } from '@/game/simulation';

export interface LevelScreenProps {
  readonly level: LevelDefinition;
  readonly onBack: () => void;
  readonly onOpenSettings: () => void;
  readonly onComplete: (result: {
    readonly levelId: string;
    readonly stars: 1 | 2 | 3;
    readonly moveCount: number;
    readonly score: number;
    readonly xpEarned: number;
    readonly isFirstClear: boolean;
  }) => void;
}

export function LevelScreen({ level, onBack, onOpenSettings, onComplete }: LevelScreenProps) {
  const { theme } = useTheme();
  const { playSound, handleEngineEvents } = useFeedback();
  const { save, completeLevel } = useProgression();

  const { session, tapArrow, requestHint, restart, loadLevel } = useGameSession(level);
  const { gameState, isLocked, rejectedArrowId, hintArrowId, lastEvents } = session;

  const world = getWorldForLevel(level.id);
  const levelNum = world ? world.levels.findIndex((l) => l.id === level.id) + 1 : 1;

  const completedHandledRef = useRef<string | null>(null);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const latestRef = useRef({
    onComplete,
    completeLevel,
    hintsUsed: gameState.hintsUsed,
    alreadyCompleted: Boolean(save.levelProgress[level.id]?.completed),
    previousBestStars: save.levelProgress[level.id]?.completed
      ? save.levelProgress[level.id]!.bestStars
      : 0,
  });

  useEffect(() => {
    latestRef.current = {
      onComplete,
      completeLevel,
      hintsUsed: gameState.hintsUsed,
      alreadyCompleted: Boolean(save.levelProgress[level.id]?.completed),
      previousBestStars: save.levelProgress[level.id]?.completed
        ? save.levelProgress[level.id]!.bestStars
        : 0,
    };
  });

  useEffect(() => {
    return () => {
      if (completeTimerRef.current) {
        clearTimeout(completeTimerRef.current);
        completeTimerRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    completedHandledRef.current = null;
    if (completeTimerRef.current) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    loadLevel(level);
  }, [level, loadLevel]);

  useEffect(() => {
    if (lastEvents.length === 0) return;
    handleEngineEvents(lastEvents);

    const solvedEvent = lastEvents.find((e) => e.type === 'LEVEL_SOLVED');
    if (
      solvedEvent &&
      solvedEvent.type === 'LEVEL_SOLVED' &&
      completedHandledRef.current !== level.id
    ) {
      completedHandledRef.current = level.id;
      const stars = solvedEvent.stars as 1 | 2 | 3;
      const isFirstClear = !latestRef.current.alreadyCompleted;
      const xpEarned = calculateLevelXp(stars, isFirstClear, latestRef.current.previousBestStars);
      const nextLevel = getNextLevel(level.id);

      latestRef.current.completeLevel({
        levelId: level.id,
        stars,
        moveCount: solvedEvent.moveCount,
        score: solvedEvent.score,
        hintsUsed: latestRef.current.hintsUsed,
        nextLevelId: nextLevel?.id,
      });

      completeTimerRef.current = setTimeout(() => {
        completeTimerRef.current = null;
        latestRef.current.onComplete({
          levelId: level.id,
          stars,
          moveCount: solvedEvent.moveCount,
          score: solvedEvent.score,
          xpEarned,
          isFirstClear,
        });
      }, 420);
    }
  }, [lastEvents, handleEngineEvents, level.id]);

  const isWon = gameState.status === 'won';
  const isStuck = gameState.status === 'stuck';
  const livePace = calculateScore(gameState);

  return (
    <Screen
      centered
      header={
        <View style={[styles.headerStack, { gap: theme.spacing.sm }]}>
          <View style={styles.headerRow}>
            <IconButton
              icon="back"
              accessibilityLabel="Back"
              onPress={() => {
                playSound('button');
                onBack();
              }}
            />

            <Surface variant="pill" padding="xs" radius="pill" bordered={false}>
              <View style={styles.pillInner}>
                <GameText variant="caption" tone="secondary">
                  CH {String(world?.number ?? 1).padStart(2, '0')}
                </GameText>
                <GameText variant="mono" tone="muted">
                  •
                </GameText>
                <GameText variant="mono" tone="primary">
                  {String(levelNum).padStart(2, '0')}
                </GameText>
              </View>
            </Surface>

            <IconButton
              icon="settings"
              accessibilityLabel="Settings"
              onPress={() => {
                playSound('button');
                onOpenSettings();
              }}
            />
          </View>

          <Surface variant="card" padding="sm" radius="md" style={styles.hudBar}>
            <View style={styles.hudCell}>
              <GameText variant="caption" tone="muted">
                MOVES
              </GameText>
              <GameText variant="mono" tone="primary">
                {String(gameState.moveCount).padStart(2, '0')} /{' '}
                {String(gameState.parMoves).padStart(2, '0')}
              </GameText>
            </View>

            <View style={styles.hudStars}>
              {[1, 2, 3].map((s) => (
                <StarIcon key={s} filled={livePace.stars >= s} size={18} />
              ))}
            </View>

            <View style={[styles.hudCell, styles.hudRight]}>
              <GameText variant="caption" tone="muted">
                SCORE
              </GameText>
              <GameText variant="mono" tone="accent">
                {livePace.score}
              </GameText>
            </View>
          </Surface>
        </View>
      }
      footer={
        <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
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
        </View>
      }
    >
      <View style={styles.center}>
        <GameText variant="h2" align="center">
          {level.metadata?.title ?? level.id}
        </GameText>
        <GameText
          variant="caption"
          tone={isStuck ? 'danger' : 'muted'}
          align="center"
          style={{ marginTop: theme.spacing.xxs }}
        >
          {isStuck ? 'NO VALID MOVES — TAP RESTART' : 'TAP AN ARROW WITH A CLEAR PATH'}
        </GameText>

        <View style={[styles.boardWrap, { marginTop: theme.spacing.lg }]}>
          <PuzzleBoard
            levelId={level.id}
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

const styles = StyleSheet.create({
  headerStack: {
    width: '100%',
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  pillInner: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    gap: 6,
  },
  center: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  boardWrap: {
    width: '100%',
    alignItems: 'center',
  },
  footerStack: {
    width: '100%',
  },
  hudBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 3,
  },
  hudCell: {
    gap: 2,
  },
  hudRight: {
    alignItems: 'flex-end',
  },
  hudStars: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerSecondary: {
    flex: 1,
  },
});
