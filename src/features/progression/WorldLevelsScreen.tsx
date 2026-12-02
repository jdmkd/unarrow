import { Pressable, StyleSheet, View } from 'react-native';
import { useFeedback } from '@/audio';
import { GameIcon, GameText, IconButton, Screen, Surface, useTheme } from '@/design-system';
import { getContinueLevelId, ORDERED_LEVEL_IDS, WORLDS } from '@/game/levels';
import { isLevelUnlocked, useProgression } from '@/game/progression';
import { MIN_TOUCH_TARGET } from '@/design-system/tokens/spacing';

export interface WorldLevelsScreenProps {
  readonly onBack: () => void;
  readonly onSelectLevel: (levelId: string) => void;
}

export function WorldLevelsScreen({ onBack, onSelectLevel }: WorldLevelsScreenProps) {
  const { theme } = useTheme();
  const { playSound } = useFeedback();
  const { save } = useProgression();
  const continueId = getContinueLevelId(save);

  return (
    <Screen
      scrollable
      header={
        <View style={styles.headerRow}>
          <IconButton
            icon="back"
            accessibilityLabel="Back to home"
            onPress={() => {
              playSound('button');
              onBack();
            }}
          />
          <GameText variant="title">Chapters</GameText>
          <View style={styles.headerSpacer} />
        </View>
      }
    >
      <View style={[styles.stack, { gap: theme.spacing.lg }]}>
        {WORLDS.map((world) => {
          const earnedStars = world.levels.reduce((acc, lvl) => {
            const rec = save.levelProgress[lvl.id];
            return acc + (rec?.completed ? rec.bestStars : 0);
          }, 0);
          const maxStars = world.levels.length * 3;

          return (
            <Surface key={world.id} variant="card" padding="md" radius="lg">
              <View style={styles.worldHeader}>
                <View style={styles.worldTitleWrap}>
                  <GameText variant="caption" tone="muted">
                    CHAPTER {String(world.number).padStart(2, '0')}
                  </GameText>
                  <GameText variant="h2">{world.title}</GameText>
                  <GameText variant="caption" tone="secondary">
                    {world.subtitle}
                  </GameText>
                </View>
                <Surface variant="pill" padding="xs" radius="pill" bordered={false}>
                  <View style={styles.starBadge}>
                    <GameIcon name="star" size={14} color={theme.colors.starActive} />
                    <GameText variant="mono" tone="primary">
                      {earnedStars}/{maxStars}
                    </GameText>
                  </View>
                </Surface>
              </View>

              <View style={[styles.grid, { marginTop: theme.spacing.md, gap: theme.spacing.sm }]}>
                {world.levels.map((level, index) => {
                  const unlocked = isLevelUnlocked(save, level.id, ORDERED_LEVEL_IDS);
                  const record = save.levelProgress[level.id];
                  const isCurrent = unlocked && level.id === continueId && !record?.completed;

                  return (
                    <Pressable
                      key={level.id}
                      disabled={!unlocked}
                      accessibilityRole="button"
                      accessibilityLabel={`Level ${index + 1}${unlocked ? '' : ', locked'}`}
                      onPress={() => {
                        playSound('button');
                        onSelectLevel(level.id);
                      }}
                      style={({ pressed }) => [
                        styles.levelTile,
                        {
                          minWidth: 76,
                          minHeight: 76,
                          borderRadius: theme.radii.sm,
                          backgroundColor: !unlocked
                            ? theme.colors.surfaceBoard
                            : isCurrent
                              ? theme.colors.accentSubtle
                              : pressed
                                ? theme.colors.surfaceBoard
                                : theme.colors.surfaceElevated,
                          borderColor: isCurrent
                            ? theme.colors.accentPrimary
                            : theme.colors.borderStrong,
                          borderWidth: isCurrent ? 1.5 : 1,
                          borderBottomWidth: unlocked ? (pressed ? 1 : 3) : 1,
                          opacity: unlocked ? 1 : 0.55,
                          transform: [{ translateY: unlocked && pressed ? 2 : 0 }],
                        },
                      ]}
                    >
                      <GameText
                        variant="mono"
                        tone={isCurrent ? 'accent' : unlocked ? 'primary' : 'muted'}
                      >
                        {String(index + 1).padStart(2, '0')}
                      </GameText>

                      {!unlocked ? (
                        <GameIcon name="lock" size={14} color={theme.colors.textMuted} />
                      ) : (
                        <View style={styles.starsRow}>
                          {[1, 2, 3].map((s) => (
                            <GameIcon
                              key={s}
                              name={record && record.bestStars >= s ? 'star' : 'star-outline'}
                              size={12}
                              color={
                                record && record.bestStars >= s
                                  ? theme.colors.starActive
                                  : theme.colors.starInactive
                              }
                            />
                          ))}
                        </View>
                      )}
                    </Pressable>
                  );
                })}
              </View>
            </Surface>
          );
        })}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSpacer: {
    width: MIN_TOUCH_TARGET,
  },
  stack: {
    paddingVertical: 8,
  },
  worldHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  worldTitleWrap: {
    flex: 1,
  },
  starBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 6,
    gap: 4,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  levelTile: {
    alignItems: 'center',
    justifyContent: 'center',
    padding: 8,
    gap: 6,
  },
  starsRow: {
    flexDirection: 'row',
    gap: 2,
  },
});
