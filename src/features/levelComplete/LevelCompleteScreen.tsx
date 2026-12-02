import { StyleSheet, View } from 'react-native';
import { useFeedback } from '@/audio';
import { Button, Divider, GameIcon, GameText, Screen, Surface, useTheme } from '@/design-system';
import { getLevelById, getNextLevel } from '@/game/levels';
import { useProgression } from '@/game/progression';

export interface LevelCompleteScreenProps {
  readonly levelId: string;
  readonly stars: 1 | 2 | 3;
  readonly moveCount: number;
  readonly score: number;
  readonly xpEarned: number;
  readonly onNextLevel: (nextLevelId: string) => void;
  readonly onReplay: () => void;
  readonly onOpenLevels: () => void;
}

export function LevelCompleteScreen({
  levelId,
  stars,
  moveCount,
  score,
  xpEarned,
  onNextLevel,
  onReplay,
  onOpenLevels,
}: LevelCompleteScreenProps) {
  const { theme } = useTheme();
  const { playSound } = useFeedback();
  const { playerLevel } = useProgression();

  const level = getLevelById(levelId);
  const nextLevel = getNextLevel(levelId);

  return (
    <Screen
      centered
      footer={
        <View style={[styles.footerStack, { gap: theme.spacing.sm }]}>
          {nextLevel ? (
            <Button
              label="Next Level"
              icon="arrow-right"
              variant="primary"
              size="lg"
              fullWidth
              onPress={() => {
                playSound('button');
                onNextLevel(nextLevel.id);
              }}
            />
          ) : null}
          <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
            <View style={styles.flex}>
              <Button
                label="Replay"
                icon="restart"
                variant="secondary"
                fullWidth
                onPress={() => {
                  playSound('button');
                  onReplay();
                }}
              />
            </View>
            <View style={styles.flex}>
              <Button
                label="Levels"
                variant="secondary"
                fullWidth
                onPress={() => {
                  playSound('button');
                  onOpenLevels();
                }}
              />
            </View>
          </View>
        </View>
      }
    >
      <Surface variant="card" padding="lg" radius="lg" style={styles.card}>
        <GameText variant="caption" tone="success" align="center">
          LEVEL CLEARED
        </GameText>
        <GameText variant="h1" align="center" style={{ marginTop: theme.spacing.xxs }}>
          {level?.metadata?.title ?? levelId}
        </GameText>

        <View style={[styles.starsRow, { marginTop: theme.spacing.lg, gap: theme.spacing.md }]}>
          {[1, 2, 3].map((idx) => (
            <GameIcon
              key={idx}
              name={stars >= idx ? 'star' : 'star-outline'}
              size={34}
              color={stars >= idx ? theme.colors.starActive : theme.colors.starInactive}
            />
          ))}
        </View>

        <Divider style={{ marginVertical: theme.spacing.lg }} />

        <View style={styles.metricsRow}>
          <View style={styles.metricCell}>
            <GameText variant="caption" tone="muted">
              MOVES
            </GameText>
            <GameText variant="mono" tone="primary">
              {moveCount}
            </GameText>
          </View>
          <View style={styles.metricCell}>
            <GameText variant="caption" tone="muted">
              SCORE
            </GameText>
            <GameText variant="mono" tone="primary">
              {score}
            </GameText>
          </View>
          <View style={styles.metricCell}>
            <GameText variant="caption" tone="muted">
              XP
            </GameText>
            <GameText variant="mono" tone="accent">
              +{xpEarned}
            </GameText>
          </View>
        </View>

        <GameText
          variant="caption"
          tone="muted"
          align="center"
          style={{ marginTop: theme.spacing.md }}
        >
          RANK {playerLevel.level} • {playerLevel.currentLevelXp}/{playerLevel.nextLevelXp} XP
        </GameText>
      </Surface>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '100%',
    alignItems: 'center',
  },
  starsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  metricsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-around',
  },
  metricCell: {
    alignItems: 'center',
    gap: 4,
  },
  footerStack: {
    width: '100%',
  },
  footerRow: {
    flexDirection: 'row',
    width: '100%',
  },
  flex: {
    flex: 1,
  },
});
