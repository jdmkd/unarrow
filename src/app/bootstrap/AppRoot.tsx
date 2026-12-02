import { useMemo } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { APP_IDENTITY } from '@/constants/appIdentity';
import {
  Button,
  GameText,
  IconButton,
  Screen,
  Surface,
  ThemeProvider,
  useTheme,
} from '@/design-system';
import { levelToGameState, parseLevel } from '@/game/core';
import { PuzzleBoard } from '@/game/rendering';
import sampleLevelJson from '../../../content/levels/world-01/level-04.json';

function RendererPreview() {
  const { theme, setPreference } = useTheme();
  const nextMode = theme.mode === 'light' ? 'dark' : 'light';

  const initialState = useMemo(() => {
    const parsed = parseLevel(sampleLevelJson);
    if (!parsed.ok) {
      throw new Error('Sample level failed schema validation');
    }
    return levelToGameState(parsed.level);
  }, []);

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
                04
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

        <View style={[styles.boardWrap, { marginTop: theme.spacing.lg }]}>
          <PuzzleBoard state={initialState} highlightedArrowId="a1" />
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
      <ThemeProvider initialPreference="light">
        <RendererPreview />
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
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  titleBlock: {
    alignItems: 'center',
  },
  subtitle: {
    letterSpacing: 3,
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
