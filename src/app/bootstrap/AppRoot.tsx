import { StyleSheet, View } from 'react-native';
import { APP_IDENTITY } from '@/constants/appIdentity';
import {
  Button,
  Divider,
  GameIcon,
  GameText,
  IconButton,
  Screen,
  Surface,
  ThemeProvider,
  useTheme,
} from '@/design-system';

function DesignSystemShowcase() {
  const { theme, setPreference } = useTheme();
  const nextMode = theme.mode === 'dark' ? 'light' : 'dark';

  return (
    <Screen
      scrollable
      header={
        <View style={styles.headerRow}>
          <IconButton icon="back" accessibilityLabel="Back" onPress={() => undefined} />
          <View style={styles.headerCenter}>
            <GameText variant="caption" tone="muted">
              PHASE 1 • DESIGN SYSTEM
            </GameText>
            <GameText variant="title">{APP_IDENTITY.brandName}</GameText>
          </View>
          <IconButton
            icon="settings"
            accessibilityLabel={`Switch to ${nextMode} theme`}
            onPress={() => setPreference(nextMode)}
          />
        </View>
      }
      footer={
        <View style={[styles.footerRow, { gap: theme.spacing.sm }]}>
          <IconButton
            icon="hint"
            accessibilityLabel="Hint"
            variant="subtle"
            onPress={() => undefined}
          />
          <View style={styles.footerMain}>
            <Button
              label={`Theme: ${theme.mode.toUpperCase()}`}
              variant="secondary"
              fullWidth
              onPress={() => setPreference(nextMode)}
            />
          </View>
          <IconButton
            icon="restart"
            accessibilityLabel="Restart"
            variant="subtle"
            onPress={() => undefined}
          />
        </View>
      }
    >
      <View style={[styles.stack, { gap: theme.spacing.md }]}>
        <Surface variant="board" padding="lg" radius="lg">
          <GameText variant="display" align="center">
            {APP_IDENTITY.brandName}
          </GameText>
          <GameText variant="caption" tone="muted" align="center" style={{ marginTop: 4 }}>
            {APP_IDENTITY.subtitle}
          </GameText>
          <View style={[styles.arrowRow, { marginTop: theme.spacing.lg, gap: theme.spacing.md }]}>
            <Surface variant="card" padding="sm" radius="sm">
              <GameIcon name="arrow-up" size={24} color={theme.colors.accentPrimary} />
            </Surface>
            <Surface variant="card" padding="sm" radius="sm">
              <GameIcon name="arrow-right" size={24} color={theme.colors.success} />
            </Surface>
            <Surface variant="card" padding="sm" radius="sm">
              <GameIcon name="arrow-down" size={24} color={theme.colors.warning} />
            </Surface>
            <Surface variant="card" padding="sm" radius="sm">
              <GameIcon name="arrow-left" size={24} color={theme.colors.danger} />
            </Surface>
          </View>
        </Surface>

        <Surface variant="card" padding="md" radius="md">
          <GameText variant="title">Typography & Metrics</GameText>
          <Divider style={{ marginVertical: theme.spacing.sm }} />
          <View style={{ gap: theme.spacing.xs }}>
            <GameText variant="h2">Calm Visual Hierarchy</GameText>
            <GameText variant="body" tone="secondary">
              Board-first layout with 48dp touch targets and crisp contrast.
            </GameText>
            <View style={styles.metaRow}>
              <GameText variant="caption" tone="muted">
                MOVES
              </GameText>
              <GameText variant="mono" tone="accent">
                00 / 12
              </GameText>
            </View>
          </View>
        </Surface>

        <Surface variant="elevated" padding="md" radius="md">
          <GameText variant="title" style={{ marginBottom: theme.spacing.sm }}>
            Buttons & Icons
          </GameText>
          <View style={{ gap: theme.spacing.sm }}>
            <Button label="Play Level" icon="play" variant="primary" onPress={() => undefined} />
            <Button label="Pause Game" icon="pause" variant="secondary" onPress={() => undefined} />
            <Button
              label="Reset Progress"
              icon="close"
              variant="danger"
              onPress={() => undefined}
            />
            <Button label="Skip Tutorial" variant="ghost" onPress={() => undefined} />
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
    <ThemeProvider initialPreference="dark">
      <DesignSystemShowcase />
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerCenter: {
    alignItems: 'center',
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  footerMain: {
    flex: 1,
  },
  stack: {
    paddingVertical: 8,
  },
  arrowRow: {
    flexDirection: 'row',
    justifyContent: 'center',
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 4,
  },
});
