import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { APP_IDENTITY } from '@/constants/appIdentity';
import {
  Button,
  GameIcon,
  GameText,
  IconButton,
  Screen,
  Surface,
  ThemeProvider,
  useTheme,
  type GameIconName,
} from '@/design-system';

type PreviewTile = {
  icon: GameIconName | null;
  accent?: boolean;
};

const PREVIEW_GRID: PreviewTile[] = [
  { icon: 'arrow-right' },
  { icon: 'arrow-down' },
  { icon: null },
  { icon: null },
  { icon: 'arrow-right', accent: true },
  { icon: 'arrow-up' },
  { icon: 'arrow-up' },
  { icon: 'arrow-left' },
  { icon: null },
];

function GameVisualPreview() {
  const { theme, setPreference } = useTheme();
  const nextMode = theme.mode === 'light' ? 'dark' : 'light';

  return (
    <Screen
      centered
      header={
        <View style={styles.headerRow}>
          <Surface variant="pill" padding="xs" radius="pill" bordered={false}>
            <View style={styles.pillInner}>
              <GameText variant="caption" tone="secondary">
                CHAPTER 01
              </GameText>
              <GameText variant="mono" tone="muted">
                •
              </GameText>
              <GameText variant="mono" tone="primary">
                01
              </GameText>
            </View>
          </Surface>
          <View style={[styles.headerActions, { gap: theme.spacing.xs }]}>
            <IconButton
              icon={theme.mode === 'light' ? 'moon' : 'sun'}
              accessibilityLabel={`Switch to ${nextMode} theme`}
              onPress={() => setPreference(nextMode)}
            />
            <IconButton icon="settings" accessibilityLabel="Settings" onPress={() => undefined} />
          </View>
        </View>
      }
      footer={
        <View style={[styles.footerStack, { gap: theme.spacing.sm }]}>
          <Button
            label="Play"
            icon="play"
            variant="primary"
            size="lg"
            fullWidth
            onPress={() => undefined}
          />
          <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
            <View style={styles.footerSecondary}>
              <Button label="Levels" variant="secondary" fullWidth onPress={() => undefined} />
            </View>
            <IconButton icon="hint" accessibilityLabel="Hint" onPress={() => undefined} />
            <IconButton icon="restart" accessibilityLabel="Restart" onPress={() => undefined} />
          </View>
        </View>
      }
    >
      <View style={styles.centerContent}>
        <View style={styles.titleBlock}>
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
        </View>

        <Surface
          variant="board"
          padding="md"
          radius="lg"
          style={[styles.boardTray, { marginTop: theme.spacing.xl }]}
        >
          <View style={[styles.grid, { gap: theme.spacing.xs }]}>
            {PREVIEW_GRID.map((tile, index) => (
              <View
                key={index}
                style={[
                  styles.tile,
                  {
                    borderRadius: theme.radii.sm,
                    backgroundColor: tile.accent
                      ? theme.colors.accentPrimary
                      : tile.icon
                        ? theme.colors.surfaceCard
                        : 'transparent',
                    borderColor: tile.accent
                      ? theme.colors.accentPrimaryLip
                      : tile.icon
                        ? theme.colors.borderStrong
                        : theme.colors.borderSubtle,
                    borderWidth: tile.icon ? 1 : 1,
                    borderBottomWidth: tile.icon ? 3 : 1,
                    borderStyle: tile.icon ? 'solid' : 'dashed',
                  },
                ]}
              >
                {tile.icon ? (
                  <GameIcon
                    name={tile.icon}
                    size={24}
                    color={tile.accent ? theme.colors.textOnAccent : theme.colors.textPrimary}
                  />
                ) : null}
              </View>
            ))}
          </View>
        </Surface>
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
      <ThemeProvider initialPreference="light">
        <GameVisualPreview />
      </ThemeProvider>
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
  centerContent: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  subtitle: {
    letterSpacing: 3,
  },
  boardTray: {
    width: 248,
    alignItems: 'center',
    justifyContent: 'center',
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    width: 212,
  },
  tile: {
    width: 65,
    height: 65,
    alignItems: 'center',
    justifyContent: 'center',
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
