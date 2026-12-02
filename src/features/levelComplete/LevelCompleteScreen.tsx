import { useEffect, useId, useState } from 'react';
import { Animated, Easing, Platform, StyleSheet, View } from 'react-native';
import Svg, { Defs, LinearGradient, Path, RadialGradient, Rect, Stop } from 'react-native-svg';
import { useReducedMotion } from '@/animation';
import { useFeedback } from '@/audio';
import { Button, GameText, IconButton, Screen, StarIcon, Surface, useTheme } from '@/design-system';
import { getLevelById, getNextLevel, getWorldForLevel } from '@/game/levels';
import { useProgression } from '@/game/progression';

export interface LevelCompleteScreenProps {
  readonly levelId: string;
  readonly stars: 1 | 2 | 3;
  readonly moveCount: number;
  readonly score: number;
  readonly xpEarned: number;
  readonly isFirstClear?: boolean;
  readonly onBack: () => void;
  readonly onOpenSettings: () => void;
  readonly onNextLevel: (nextLevelId: string) => void;
  readonly onReplay: () => void;
  readonly onOpenLevels: () => void;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

/**
 * Glossy 2D decorative ribbon following TOP-LEFT -> BOTTOM-RIGHT lighting
 * with dark outer outline and outlined high-contrast victory text.
 */
function VictoryRibbon({
  headline,
  subtitle,
  stars,
}: {
  readonly headline: string;
  readonly subtitle: string;
  readonly stars: 1 | 2 | 3;
}) {
  const { theme } = useTheme();
  const uid = useId().replace(/:/g, '');
  const gradId = `ribbonGrad-${uid}`;

  const ribbonTop = stars === 3 ? '#FFD13B' : theme.colors.accentPrimary;
  const ribbonBottom = stars === 3 ? '#E08200' : theme.colors.accentPrimaryPressed;
  const ribbonLip = stars === 3 ? '#8F4800' : theme.colors.accentPrimaryLip;

  return (
    <View style={styles.ribbonContainer}>
      <Svg width={276} height={58} viewBox="0 0 276 58" style={styles.ribbonSvg}>
        <Defs>
          <LinearGradient id={gradId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={ribbonTop} />
            <Stop offset="100%" stopColor={ribbonBottom} />
          </LinearGradient>
        </Defs>
        {/* Folded ribbon tails */}
        <Path d="M 6 14 L 30 14 L 30 48 L 6 48 L 16 31 Z" fill={ribbonLip} />
        <Path d="M 270 14 L 246 14 L 246 48 L 270 48 L 260 31 Z" fill={ribbonLip} />
        {/* Bottom bevel lip */}
        <Path
          d="M 24 8 Q 138 0 252 8 L 252 46 Q 138 38 24 46 Z"
          fill={ribbonLip}
          transform="translate(0, 4)"
        />
        {/* Main curved ribbon */}
        <Path
          d="M 24 8 Q 138 0 252 8 L 252 46 Q 138 38 24 46 Z"
          fill={`url(#${gradId})`}
          stroke={ribbonLip}
          strokeWidth={1.75}
        />
        {/* Top-left glossy highlight */}
        <Path d="M 28 10 Q 138 3 248 10 L 248 24 Q 138 19 28 24 Z" fill="#FFFFFF" opacity={0.3} />
      </Svg>
      <View style={styles.ribbonLabelWrap} pointerEvents="none">
        <GameText
          variant="h2"
          style={[
            styles.ribbonTitle,
            {
              color: '#FFFFFF',
              textShadowColor: ribbonLip,
            },
          ]}
        >
          {headline}
        </GameText>
      </View>
      <GameText variant="caption" tone="muted" align="center" style={{ marginTop: 4 }}>
        {subtitle}
      </GameText>
    </View>
  );
}

/**
 * Dimensional semi-matte modal panel backdrop with top-left -> bottom-right
 * directional gradient and subtle medal-tray glow.
 */
function ModalPanelBackdrop({ stars }: { readonly stars: 1 | 2 | 3 }) {
  const { theme } = useTheme();
  const uid = useId().replace(/:/g, '');
  const bgId = `panelBg-${uid}`;
  const rimId = `panelRim-${uid}`;
  const glowId = `panelGlow-${uid}`;

  const isDark = theme.mode === 'dark';
  const topLeftColor = isDark ? '#272B35' : '#FFFFFF';
  const bottomRightColor = isDark ? '#1A1C23' : '#EFE8DA';
  const glowColor = stars === 3 ? '#FFB703' : theme.colors.accentPrimary;

  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={bgId} x1="0" y1="0" x2="1" y2="1">
            <Stop offset="0%" stopColor={topLeftColor} />
            <Stop offset="100%" stopColor={bottomRightColor} />
          </LinearGradient>
          <LinearGradient id={rimId} x1="0" y1="0" x2="0.4" y2="1">
            <Stop offset="0%" stopColor="#FFFFFF" stopOpacity={isDark ? 0.08 : 0.45} />
            <Stop offset="100%" stopColor="#FFFFFF" stopOpacity={0} />
          </LinearGradient>
          <RadialGradient id={glowId} cx="50%" cy="38%" r="45%">
            <Stop offset="0%" stopColor={glowColor} stopOpacity={isDark ? 0.18 : 0.14} />
            <Stop offset="100%" stopColor={glowColor} stopOpacity={0} />
          </RadialGradient>
        </Defs>
        <Rect x={0} y={0} width={100} height={100} fill={`url(#${bgId})`} />
        <Rect x={0} y={0} width={100} height={100} fill={`url(#${glowId})`} />
        <Path d="M 0 0 L 100 0 L 100 28 Q 50 36 0 24 Z" fill={`url(#${rimId})`} />
      </Svg>
    </View>
  );
}

function AnimatedMedalStar({
  filled,
  delayMs,
  size,
  reducedMotion,
}: {
  readonly filled: boolean;
  readonly delayMs: number;
  readonly size: number;
  readonly reducedMotion: boolean;
}) {
  const [scale] = useState(() => new Animated.Value(filled && !reducedMotion ? 0.35 : 1));
  const [opacity] = useState(() => new Animated.Value(filled && !reducedMotion ? 0 : 1));

  useEffect(() => {
    if (!filled || reducedMotion) {
      scale.setValue(1);
      opacity.setValue(1);
      return;
    }

    const anim = Animated.sequence([
      Animated.delay(delayMs),
      Animated.parallel([
        Animated.timing(opacity, {
          toValue: 1,
          duration: 140,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.spring(scale, {
          toValue: 1,
          friction: 5,
          tension: 120,
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    ]);
    anim.start();
    return () => anim.stop();
  }, [filled, delayMs, reducedMotion, scale, opacity]);

  return (
    <Animated.View style={{ opacity, transform: [{ scale }] }}>
      <StarIcon filled={filled} size={size} />
    </Animated.View>
  );
}

export function LevelCompleteScreen({
  levelId,
  stars,
  moveCount,
  score,
  xpEarned,
  isFirstClear = false,
  onBack,
  onOpenSettings,
  onNextLevel,
  onReplay,
  onOpenLevels,
}: LevelCompleteScreenProps) {
  const { theme } = useTheme();
  const { playSound } = useFeedback();
  const { playerLevel } = useProgression();
  const reducedMotion = useReducedMotion();

  const [cardOpacity] = useState(() => new Animated.Value(reducedMotion ? 1 : 0));
  const [cardY] = useState(() => new Animated.Value(reducedMotion ? 0 : 14));

  useEffect(() => {
    if (reducedMotion) return;
    Animated.parallel([
      Animated.timing(cardOpacity, {
        toValue: 1,
        duration: 240,
        easing: Easing.out(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(cardY, {
        toValue: 0,
        duration: 240,
        easing: Easing.out(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [reducedMotion, cardOpacity, cardY]);

  const level = getLevelById(levelId);
  const nextLevel = getNextLevel(levelId);
  const world = getWorldForLevel(levelId);
  const levelNum = world ? world.levels.findIndex((l) => l.id === levelId) + 1 : 1;

  const headline = stars === 3 ? 'VICTORY!' : stars === 2 ? 'GREAT JOB!' : 'CLEARED!';
  const subtitle = isFirstClear
    ? 'FIRST CLEAR BONUS UNLOCKED'
    : xpEarned > 0
      ? 'NEW STAR RECORD!'
      : 'REPLAY COMPLETE';

  return (
    <Screen
      centered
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
      }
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
      <Animated.View
        style={{
          width: '100%',
          opacity: cardOpacity,
          transform: [{ translateY: cardY }],
        }}
      >
        <View
          style={[
            styles.tactileCard,
            {
              borderColor: theme.colors.borderStrong,
              borderRadius: theme.radii.lg,
              padding: theme.spacing.lg,
            },
          ]}
        >
          <ModalPanelBackdrop stars={stars} />

          {/* Subtle inner rim */}
          <View
            pointerEvents="none"
            style={[
              styles.innerRim,
              {
                borderRadius: theme.radii.lg - 2,
                borderColor:
                  theme.mode === 'dark' ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.7)',
              },
            ]}
          />

          <VictoryRibbon headline={headline} subtitle={subtitle} stars={stars} />

          <GameText variant="h1" align="center" style={{ marginTop: theme.spacing.sm }}>
            {level?.metadata?.title ?? levelId}
          </GameText>

          {/* Recessed Medal Tray */}
          <View
            style={[
              styles.medalTray,
              {
                backgroundColor:
                  theme.mode === 'dark' ? 'rgba(16, 17, 20, 0.55)' : 'rgba(232, 227, 217, 0.72)',
                borderColor: theme.colors.borderSubtle,
                borderRadius: theme.radii.md,
                marginTop: theme.spacing.md,
                paddingVertical: theme.spacing.md,
                gap: theme.spacing.md,
              },
            ]}
          >
            <AnimatedMedalStar
              filled={stars >= 1}
              delayMs={120}
              size={48}
              reducedMotion={reducedMotion}
            />
            <View style={styles.centerStarLift}>
              <AnimatedMedalStar
                filled={stars >= 2}
                delayMs={260}
                size={60}
                reducedMotion={reducedMotion}
              />
            </View>
            <AnimatedMedalStar
              filled={stars >= 3}
              delayMs={400}
              size={48}
              reducedMotion={reducedMotion}
            />
          </View>

          {/* Quiet Matte Information Stat Tiles (hierarchy below ribbon & CTA) */}
          <View style={[styles.metricsRow, { marginTop: theme.spacing.md, gap: theme.spacing.xs }]}>
            <View
              style={[
                styles.statTile,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.borderSubtle,
                  borderRadius: theme.radii.sm,
                },
              ]}
            >
              <GameText variant="caption" tone="muted">
                MOVES
              </GameText>
              <GameText variant="mono" tone="primary">
                {moveCount}
              </GameText>
            </View>

            <View
              style={[
                styles.statTile,
                {
                  backgroundColor: theme.colors.surfaceElevated,
                  borderColor: theme.colors.borderSubtle,
                  borderRadius: theme.radii.sm,
                },
              ]}
            >
              <GameText variant="caption" tone="muted">
                SCORE
              </GameText>
              <GameText variant="mono" tone="primary">
                {score}
              </GameText>
            </View>

            <View
              style={[
                styles.statTile,
                {
                  backgroundColor:
                    xpEarned > 0 ? theme.colors.accentSubtle : theme.colors.surfaceElevated,
                  borderColor:
                    xpEarned > 0 ? theme.colors.accentPrimary : theme.colors.borderSubtle,
                  borderRadius: theme.radii.sm,
                },
              ]}
            >
              <GameText variant="caption" tone={xpEarned > 0 ? 'accent' : 'muted'}>
                REWARD
              </GameText>
              <GameText variant="mono" tone={xpEarned > 0 ? 'accent' : 'secondary'}>
                {xpEarned > 0 ? `+${xpEarned} XP` : 'MASTERED'}
              </GameText>
            </View>
          </View>

          {/* Rank Progress Bar */}
          <View style={[styles.rankWrap, { marginTop: theme.spacing.md }]}>
            <View style={styles.rankHeader}>
              <GameText variant="caption" tone="secondary">
                RANK {playerLevel.level}
              </GameText>
              <GameText variant="mono" tone="muted">
                {playerLevel.currentLevelXp}/{playerLevel.nextLevelXp} XP
              </GameText>
            </View>
            <View
              style={[
                styles.progressTrack,
                {
                  backgroundColor: theme.colors.surfaceBoard,
                  borderColor: theme.colors.borderSubtle,
                  borderRadius: theme.radii.pill,
                },
              ]}
            >
              <View
                style={[
                  styles.progressFill,
                  {
                    width: `${Math.max(6, Math.round(playerLevel.progressRatio * 100))}%`,
                    backgroundColor: theme.colors.accentPrimary,
                    borderRadius: theme.radii.pill,
                  },
                ]}
              >
                <View style={styles.progressHighlight} />
              </View>
            </View>
          </View>
        </View>
      </Animated.View>
    </Screen>
  );
}

const styles = StyleSheet.create({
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
  tactileCard: {
    width: '100%',
    alignItems: 'center',
    borderWidth: 1.5,
    borderBottomWidth: 5,
    overflow: 'hidden',
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.16,
    shadowRadius: 8,
    elevation: 6,
  },
  innerRim: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    borderWidth: 1,
  },
  ribbonContainer: {
    alignItems: 'center',
    marginTop: -6,
  },
  ribbonSvg: {
    alignSelf: 'center',
  },
  ribbonLabelWrap: {
    position: 'absolute',
    top: 8,
    height: 36,
    justifyContent: 'center',
    alignItems: 'center',
  },
  ribbonTitle: {
    letterSpacing: 1.5,
    fontWeight: '800',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 1,
  },
  medalTray: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'center',
    borderWidth: 1,
  },
  centerStarLift: {
    marginBottom: 8,
  },
  metricsRow: {
    flexDirection: 'row',
    width: '100%',
  },
  statTile: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 6,
    borderWidth: 1,
    borderBottomWidth: 2,
    gap: 2,
  },
  rankWrap: {
    width: '100%',
    gap: 6,
  },
  rankHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  progressTrack: {
    width: '100%',
    height: 14,
    borderWidth: 1,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    overflow: 'hidden',
  },
  progressHighlight: {
    width: '100%',
    height: '45%',
    backgroundColor: 'rgba(255, 255, 255, 0.35)',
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
