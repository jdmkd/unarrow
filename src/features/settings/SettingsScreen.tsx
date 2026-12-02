import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFeedback } from '@/audio';
import {
  Button,
  Divider,
  GameText,
  IconButton,
  Screen,
  Surface,
  useTheme,
  type ThemePreference,
} from '@/design-system';
import { MIN_TOUCH_TARGET } from '@/design-system/tokens/spacing';
import { useProgression } from '@/game/progression';

export interface SettingsScreenProps {
  readonly onBack: () => void;
}

const THEME_OPTIONS: readonly ThemePreference[] = ['light', 'dark', 'system'];

export function SettingsScreen({ onBack }: SettingsScreenProps) {
  const { theme, preference, setPreference } = useTheme();
  const { audioMuted, setAudioMuted, hapticsEnabled, setHapticsEnabled, playSound } = useFeedback();
  const { updateSettings, resetProgress } = useProgression();
  const [confirmReset, setConfirmReset] = useState(false);

  return (
    <Screen
      scrollable
      header={
        <View style={styles.headerRow}>
          <IconButton
            icon="back"
            accessibilityLabel="Back"
            onPress={() => {
              playSound('button');
              onBack();
            }}
          />
          <GameText variant="title">Settings</GameText>
          <View style={styles.headerSpacer} />
        </View>
      }
    >
      <View style={[styles.stack, { gap: theme.spacing.md }]}>
        <Surface variant="card" padding="md" radius="md">
          <GameText variant="title">Feedback</GameText>
          <Divider style={{ marginVertical: theme.spacing.sm }} />

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <GameText variant="body">Sound Effects</GameText>
              <GameText variant="caption" tone="muted">
                Tactile clicks and completion chimes
              </GameText>
            </View>
            <Button
              label={audioMuted ? 'Off' : 'On'}
              variant={audioMuted ? 'secondary' : 'primary'}
              size="sm"
              onPress={() => {
                const nextMuted = !audioMuted;
                setAudioMuted(nextMuted);
                updateSettings({ audioMuted: nextMuted });
                if (!nextMuted) playSound('button');
              }}
            />
          </View>

          <Divider style={{ marginVertical: theme.spacing.sm }} />

          <View style={styles.settingRow}>
            <View style={styles.settingText}>
              <GameText variant="body">Haptics</GameText>
              <GameText variant="caption" tone="muted">
                Subtle vibration on moves (mobile)
              </GameText>
            </View>
            <Button
              label={hapticsEnabled ? 'On' : 'Off'}
              variant={hapticsEnabled ? 'primary' : 'secondary'}
              size="sm"
              onPress={() => {
                const nextEnabled = !hapticsEnabled;
                setHapticsEnabled(nextEnabled);
                updateSettings({ hapticsEnabled: nextEnabled });
                playSound('button');
              }}
            />
          </View>
        </Surface>

        <Surface variant="card" padding="md" radius="md">
          <GameText variant="title">Appearance</GameText>
          <Divider style={{ marginVertical: theme.spacing.sm }} />
          <View style={[styles.themeRow, { gap: theme.spacing.xs }]}>
            {THEME_OPTIONS.map((opt) => (
              <View key={opt} style={styles.flex}>
                <Button
                  label={opt.charAt(0).toUpperCase() + opt.slice(1)}
                  variant={preference === opt ? 'primary' : 'secondary'}
                  size="sm"
                  fullWidth
                  onPress={() => {
                    playSound('button');
                    setPreference(opt);
                    updateSettings({ themePreference: opt });
                  }}
                />
              </View>
            ))}
          </View>
        </Surface>

        <Surface variant="card" padding="md" radius="md">
          <GameText variant="title">Data</GameText>
          <Divider style={{ marginVertical: theme.spacing.sm }} />
          {!confirmReset ? (
            <Button
              label="Reset Progress"
              variant="secondary"
              fullWidth
              onPress={() => {
                playSound('button');
                setConfirmReset(true);
              }}
            />
          ) : (
            <View style={{ gap: theme.spacing.sm }}>
              <GameText variant="caption" tone="danger">
                This clears all saved stars, XP, and unlocked levels.
              </GameText>
              <View style={[styles.themeRow, { gap: theme.spacing.sm }]}>
                <View style={styles.flex}>
                  <Button
                    label="Cancel"
                    variant="secondary"
                    size="sm"
                    fullWidth
                    onPress={() => setConfirmReset(false)}
                  />
                </View>
                <View style={styles.flex}>
                  <Button
                    label="Confirm Reset"
                    variant="danger"
                    size="sm"
                    fullWidth
                    onPress={() => {
                      playSound('button');
                      resetProgress();
                      setConfirmReset(false);
                    }}
                  />
                </View>
              </View>
            </View>
          )}
        </Surface>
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
  settingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  settingText: {
    flex: 1,
    gap: 2,
  },
  themeRow: {
    flexDirection: 'row',
  },
  flex: {
    flex: 1,
  },
});
