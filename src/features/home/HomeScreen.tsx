import { StyleSheet, View } from 'react-native';
import { useFeedback } from '@/audio';
import { APP_IDENTITY } from '@/constants/appIdentity';
import { Button, GameIcon, GameText, IconButton, Screen, Surface, useTheme } from '@/design-system';
import { ALL_LEVELS, getContinueLevelId } from '@/game/levels';
import { useProgression } from '@/game/progression';

export interface HomeScreenProps {
  readonly onContinue: (levelId: string) => void;
  readonly onOpenWorlds: () => void;
  readonly onOpenSettings: () => void;
}

export function HomeScreen({ onContinue, onOpenWorlds, onOpenSettings }: HomeScreenProps) {
  const { theme, setPreference } = useTheme();
  const { playSound } = useFeedback();
  const { save, totalStars, playerLevel, updateSettings } = useProgression();

  const nextMode = theme.mode === 'light' ? 'dark' : 'light';
  const continueId = getContinueLevelId(save);
  const clearedCount = save.stats.totalLevelsCleared;
  const maxStars = ALL_LEVELS.length * 3;
  const hasStarted = clearedCount > 0 || save.stats.totalMoves > 0;

  return (
    <Screen
      centered
      header={
        <View style={styles.headerRow}>
          <Surface variant="pill" padding="xs" radius="pill" bordered={false}>
            <View style={styles.pillInner}>
              <GameIcon name="star" size={14} color={theme.colors.starActive} />
              <GameText variant="mono" tone="primary">
                {totalStars}/{maxStars}
              </GameText>
              <GameText variant="mono" tone="muted">
                •
              </GameText>
              <GameText variant="caption" tone="secondary">
                RANK {playerLevel.level}
              </GameText>
            </View>
          </Surface>

          <View style={[styles.headerActions, { gap: theme.spacing.xs }]}>
            <IconButton
              icon={theme.mode === 'light' ? 'moon' : 'sun'}
              accessibilityLabel={`Switch to ${nextMode} theme`}
              onPress={() => {
                playSound('button');
                setPreference(nextMode);
                updateSettings({ themePreference: nextMode });
              }}
            />
            <IconButton
              icon="settings"
              accessibilityLabel="Settings"
              onPress={() => {
                playSound('button');
                onOpenSettings();
              }}
            />
          </View>
        </View>
      }
      footer={
        <View style={[styles.footerStack, { gap: theme.spacing.sm }]}>
          <Button
            label={hasStarted ? 'Continue' : 'Play'}
            icon="play"
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => {
              playSound('button');
              onContinue(continueId);
            }}
          />
          <Button
            label="Chapters & Levels"
            variant="secondary"
            fullWidth
            onPress={() => {
              playSound('button');
              onOpenWorlds();
            }}
          />
        </View>
      }
    >
      <View style={styles.center}>
        <GameText variant="display" align="center">
          {APP_IDENTITY.brandName}
        </GameText>
        <GameText
          variant="caption"
          tone="muted"
          align="center"
          style={[styles.subtitle, { marginTop: theme.spacing.xxs }]}
        >
          {APP_IDENTITY.subtitle.toUpperCase()}
        </GameText>

        <Surface
          variant="board"
          padding="lg"
          radius="lg"
          style={[styles.emblemTray, { marginTop: theme.spacing.xl }]}
        >
          <View style={[styles.emblemGrid, { gap: theme.spacing.xs }]}>
            <View
              style={[
                styles.emblemTile,
                {
                  borderRadius: theme.radii.sm,
                  backgroundColor: theme.colors.surfaceCard,
                  borderColor: theme.colors.borderStrong,
                },
              ]}
            >
              <GameIcon name="arrow-right" size={22} color={theme.colors.textPrimary} />
            </View>
            <View
              style={[
                styles.emblemTile,
                {
                  borderRadius: theme.radii.sm,
                  backgroundColor: theme.colors.accentPrimary,
                  borderColor: theme.colors.accentPrimaryLip,
                },
              ]}
            >
              <GameIcon name="arrow-up" size={22} color={theme.colors.textOnAccent} />
            </View>
            <View
              style={[
                styles.emblemTile,
                {
                  borderRadius: theme.radii.sm,
                  backgroundColor: theme.colors.surfaceCard,
                  borderColor: theme.colors.borderStrong,
                },
              ]}
            >
              <GameIcon name="arrow-left" size={22} color={theme.colors.textPrimary} />
            </View>
          </View>
        </Surface>

        <GameText
          variant="caption"
          tone="muted"
          align="center"
          style={{ marginTop: theme.spacing.lg }}
        >
          {clearedCount}/{ALL_LEVELS.length} LEVELS CLEARED • {save.stats.xp} XP
        </GameText>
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
  center: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtitle: {
    letterSpacing: 3,
  },
  emblemTray: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  emblemGrid: {
    flexDirection: 'row',
  },
  emblemTile: {
    width: 56,
    height: 56,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderBottomWidth: 3,
  },
  footerStack: {
    width: '100%',
  },
});
