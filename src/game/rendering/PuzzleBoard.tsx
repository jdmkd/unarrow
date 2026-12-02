import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Animated,
  Easing,
  Platform,
  Pressable,
  StyleSheet,
  View,
  useWindowDimensions,
  type GestureResponderEvent,
  type LayoutChangeEvent,
} from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import {
  ANIMATION_TIMING,
  computeArrowExitOffset,
  computeBlockedNudgeVector,
  useReducedMotion,
  type MotionOffset,
} from '@/animation';
import { useTheme } from '@/design-system';
import type { Direction, EngineEvent, GameState } from '@/game/core';
import { hitTestArrow } from '@/game/input/hitTest';
import { computeBoardLayout, type ArrowRenderItem, type BoardRenderModel } from './boardLayout';

export interface PuzzleBoardProps {
  readonly levelId?: string;
  readonly state: Pick<GameState, 'board' | 'arrows'>;
  readonly lastEvents?: readonly EngineEvent[];
  readonly isWon?: boolean;
  readonly highlightedArrowId?: string | null;
  readonly rejectedArrowId?: string | null;
  readonly disabled?: boolean;
  readonly maxBoardHeight?: number;
  readonly onArrowTap?: (arrowId: string) => void;
}

type ArrowVisualState = 'normal' | 'highlighted' | 'rejected';

interface ExitingArrowEntry {
  readonly arrow: ArrowRenderItem;
  readonly offset: MotionOffset;
}

const USE_NATIVE_DRIVER = Platform.OS !== 'web';

function directionAngle(direction: Direction): number {
  switch (direction) {
    case 'right':
      return 0;
    case 'down':
      return 90;
    case 'left':
      return 180;
    case 'up':
      return -90;
  }
}

function ArrowTileSvg({
  arrow,
  visualState,
}: {
  readonly arrow: ArrowRenderItem;
  readonly visualState: ArrowVisualState;
}) {
  const { theme } = useTheme();
  const radius = Math.max(6, Math.round(arrow.cellSize * 0.16));
  const lipOffset = 3;

  const fill =
    visualState === 'rejected'
      ? theme.colors.danger
      : visualState === 'highlighted'
        ? theme.colors.accentPrimary
        : theme.colors.surfaceCard;

  const stroke =
    visualState === 'rejected'
      ? theme.colors.dangerLip
      : visualState === 'highlighted'
        ? theme.colors.accentPrimaryLip
        : theme.colors.borderStrong;

  const lipFill =
    visualState === 'rejected'
      ? theme.colors.dangerLip
      : visualState === 'highlighted'
        ? theme.colors.accentPrimaryLip
        : theme.colors.borderStrong;

  const glyphColor =
    visualState === 'normal' ? theme.colors.textPrimary : theme.colors.textOnAccent;

  const glyphHalf = arrow.cellSize * 0.24;
  const headSize = arrow.cellSize * 0.16;
  const strokeWidth = Math.max(2.2, arrow.cellSize * 0.065);
  const angle = directionAngle(arrow.direction);

  const localCenterX = arrow.headCenterX - arrow.x;
  const localCenterY = arrow.headCenterY - arrow.y;
  const arrowPath = `M ${-glyphHalf} 0 L ${glyphHalf} 0 M ${glyphHalf - headSize} ${-headSize} L ${glyphHalf} 0 L ${glyphHalf - headSize} ${headSize}`;

  return (
    <Svg width={arrow.width} height={arrow.height + lipOffset}>
      <Rect
        x={0}
        y={lipOffset}
        width={arrow.width}
        height={arrow.height}
        rx={radius}
        fill={lipFill}
      />
      <Rect
        x={0.5}
        y={0.5}
        width={arrow.width - 1}
        height={arrow.height - 1}
        rx={radius}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.25}
      />
      <G transform={`translate(${localCenterX}, ${localCenterY}) rotate(${angle})`}>
        <Path
          d={arrowPath}
          stroke={glyphColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </G>
    </Svg>
  );
}

function AnimatedActiveArrow({
  arrow,
  visualState,
  reducedMotion,
}: {
  readonly arrow: ArrowRenderItem;
  readonly visualState: ArrowVisualState;
  readonly reducedMotion: boolean;
}) {
  const [nudgeX] = useState(() => new Animated.Value(0));
  const [nudgeY] = useState(() => new Animated.Value(0));

  useEffect(() => {
    if (visualState !== 'rejected' || reducedMotion) {
      nudgeX.setValue(0);
      nudgeY.setValue(0);
      return;
    }

    const { dx, dy } = computeBlockedNudgeVector(arrow.direction, 6);
    const stepMs = Math.round(ANIMATION_TIMING.invalidShakeMs / 3);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(nudgeX, {
          toValue: dx,
          duration: stepMs,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(nudgeY, {
          toValue: dy,
          duration: stepMs,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.parallel([
        Animated.timing(nudgeX, {
          toValue: -dx * 0.45,
          duration: stepMs,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(nudgeY, {
          toValue: -dy * 0.45,
          duration: stepMs,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
      Animated.parallel([
        Animated.timing(nudgeX, {
          toValue: 0,
          duration: stepMs,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
        Animated.timing(nudgeY, {
          toValue: 0,
          duration: stepMs,
          easing: Easing.out(Easing.quad),
          useNativeDriver: USE_NATIVE_DRIVER,
        }),
      ]),
    ]).start();
  }, [visualState, arrow.direction, reducedMotion, nudgeX, nudgeY]);

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.arrowLayer,
        {
          left: arrow.x,
          top: arrow.y,
          transform: [{ translateX: nudgeX }, { translateY: nudgeY }],
        },
      ]}
    >
      <ArrowTileSvg arrow={arrow} visualState={visualState} />
    </Animated.View>
  );
}

function AnimatedExitingArrow({
  entry,
  reducedMotion,
  onDone,
}: {
  readonly entry: ExitingArrowEntry;
  readonly reducedMotion: boolean;
  readonly onDone: (id: string) => void;
}) {
  const [progress] = useState(() => new Animated.Value(0));

  useEffect(() => {
    const duration = reducedMotion ? 0 : ANIMATION_TIMING.arrowExitMs;
    Animated.timing(progress, {
      toValue: 1,
      duration,
      easing: Easing.out(Easing.cubic),
      useNativeDriver: USE_NATIVE_DRIVER,
    }).start(({ finished }) => {
      if (finished) {
        onDone(entry.arrow.id);
      }
    });
  }, [entry.arrow.id, onDone, progress, reducedMotion]);

  const translateX = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, entry.offset.dx],
  });
  const translateY = progress.interpolate({
    inputRange: [0, 1],
    outputRange: [0, entry.offset.dy],
  });
  const opacity = progress.interpolate({
    inputRange: [0, 0.7, 1],
    outputRange: [1, 0.85, 0],
  });

  return (
    <Animated.View
      pointerEvents="none"
      style={[
        styles.arrowLayer,
        {
          left: entry.arrow.x,
          top: entry.arrow.y,
          opacity,
          transform: [{ translateX }, { translateY }],
        },
      ]}
    >
      <ArrowTileSvg arrow={arrowFromEntry(entry)} visualState="normal" />
    </Animated.View>
  );
}

function arrowFromEntry(entry: ExitingArrowEntry): ArrowRenderItem {
  return entry.arrow;
}

/**
 * Interactive, animated, responsive puzzle board renderer.
 * Supports arrow exit slides, blocked-tap directional nudges,
 * level transitions, completion pulse, and OS reduced-motion settings.
 */
export function PuzzleBoard({
  levelId,
  state,
  lastEvents = [],
  isWon = false,
  highlightedArrowId = null,
  rejectedArrowId = null,
  disabled = false,
  maxBoardHeight,
  onArrowTap,
}: PuzzleBoardProps) {
  const { theme } = useTheme();
  const reducedMotion = useReducedMotion();
  const windowDims = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number>(Math.min(windowDims.width - 32, 460));
  const [exitingArrows, setExitingArrows] = useState<ExitingArrowEntry[]>([]);
  const [prevLevelId, setPrevLevelId] = useState(levelId);
  const [prevEvents, setPrevEvents] = useState(lastEvents);
  const [prevModelArrows, setPrevModelArrows] = useState<readonly ArrowRenderItem[] | null>(null);

  const handleLayout = (event: LayoutChangeEvent) => {
    const nextW = Math.floor(event.nativeEvent.layout.width);
    if (nextW > 0 && nextW !== measuredWidth) {
      setMeasuredWidth(nextW);
    }
  };

  const targetHeight = maxBoardHeight ?? Math.min(windowDims.height * 0.52, 460);

  const model: BoardRenderModel = useMemo(
    () => computeBoardLayout(state, measuredWidth, targetHeight),
    [state, measuredWidth, targetHeight],
  );

  // Reset exiting arrows cleanly when level changes.
  if (prevLevelId !== levelId) {
    setPrevLevelId(levelId);
    setPrevEvents(lastEvents);
    setPrevModelArrows(model.arrows);
    if (exitingArrows.length > 0) {
      setExitingArrows([]);
    }
  } else if (prevEvents !== lastEvents) {
    setPrevEvents(lastEvents);
    const snapshot = prevModelArrows ?? model.arrows;
    setPrevModelArrows(model.arrows);

    if (!reducedMotion && lastEvents.length > 0) {
      const additions: ExitingArrowEntry[] = [];
      for (const evt of lastEvents) {
        if (evt.type !== 'ARROW_CLEARED') continue;
        const prior = snapshot.find((a) => a.id === evt.arrowId);
        if (prior) {
          additions.push({
            arrow: prior,
            offset: computeArrowExitOffset(
              prior.direction,
              evt.traversedCells.length,
              model.cellSize,
              model.cellGap,
            ),
          });
        }
      }
      if (additions.length > 0) {
        setExitingArrows((prev) => [...prev, ...additions]);
      }
    }
  } else if (prevModelArrows !== model.arrows) {
    setPrevModelArrows(model.arrows);
  }

  const [transitionOpacity] = useState(() => new Animated.Value(1));
  const [transitionY] = useState(() => new Animated.Value(0));
  const [boardScale] = useState(() => new Animated.Value(1));
  const isFirstRenderRef = useRef(true);

  // Subtle level transition animation when switching levels.
  useEffect(() => {
    if (isFirstRenderRef.current) {
      isFirstRenderRef.current = false;
      return;
    }
    if (reducedMotion) {
      transitionOpacity.setValue(1);
      transitionY.setValue(0);
      return;
    }

    transitionOpacity.setValue(0);
    transitionY.setValue(8);
    Animated.parallel([
      Animated.timing(transitionOpacity, {
        toValue: 1,
        duration: ANIMATION_TIMING.levelTransitionMs,
        easing: Easing.out(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(transitionY, {
        toValue: 0,
        duration: ANIMATION_TIMING.levelTransitionMs,
        easing: Easing.out(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [levelId, reducedMotion, transitionOpacity, transitionY]);

  // Subtle completion settle pulse when level is won.
  useEffect(() => {
    if (!isWon || reducedMotion) {
      boardScale.setValue(1);
      return;
    }

    const half = Math.round(ANIMATION_TIMING.levelCompleteMs / 2);
    Animated.sequence([
      Animated.timing(boardScale, {
        toValue: 1.02,
        duration: half,
        easing: Easing.out(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
      Animated.timing(boardScale, {
        toValue: 1,
        duration: half,
        easing: Easing.inOut(Easing.quad),
        useNativeDriver: USE_NATIVE_DRIVER,
      }),
    ]).start();
  }, [isWon, reducedMotion, boardScale]);

  const handleExitDone = useCallback((arrowId: string) => {
    setExitingArrows((prev) => prev.filter((item) => item.arrow.id !== arrowId));
  }, []);

  const handlePress = (event: GestureResponderEvent) => {
    if (disabled || !onArrowTap) {
      return;
    }
    if (event.nativeEvent.touches && event.nativeEvent.touches.length > 1) {
      return;
    }

    const { locationX, locationY } = event.nativeEvent;
    const hit = hitTestArrow(model, locationX, locationY);
    if (hit) {
      onArrowTap(hit.id);
    }
  };

  const trayRadius = theme.radii.lg;
  const cellRadius = Math.max(6, Math.round(model.cellSize * 0.16));

  return (
    <View style={styles.wrapper} onLayout={handleLayout}>
      <Animated.View
        style={{
          opacity: transitionOpacity,
          transform: [{ translateY: transitionY }, { scale: boardScale }],
        }}
      >
        <Pressable
          onPress={handlePress}
          disabled={disabled}
          accessibilityRole="none"
          style={{ width: model.pixelWidth, height: model.pixelHeight }}
        >
          <View pointerEvents="none" style={{ width: model.pixelWidth, height: model.pixelHeight }}>
            <Svg
              width={model.pixelWidth}
              height={model.pixelHeight}
              viewBox={`0 0 ${model.pixelWidth} ${model.pixelHeight}`}
            >
              <Rect
                x={0.5}
                y={0.5}
                width={model.pixelWidth - 1}
                height={model.pixelHeight - 1}
                rx={trayRadius}
                fill={theme.colors.surfaceBoard}
                stroke={isWon ? theme.colors.success : theme.colors.borderSubtle}
                strokeWidth={isWon ? 1.5 : 1}
              />

              {model.cells.map((cell) => (
                <Rect
                  key={`cell-${cell.row}-${cell.col}`}
                  x={cell.x + 0.5}
                  y={cell.y + 0.5}
                  width={cell.size - 1}
                  height={cell.size - 1}
                  rx={cellRadius}
                  fill="none"
                  stroke={theme.colors.borderSubtle}
                  strokeWidth={1}
                  strokeDasharray="3 3"
                />
              ))}

              {model.blockers.map((blocker) => {
                const inset = Math.round(blocker.size * 0.24);
                return (
                  <G key={blocker.id}>
                    <Rect
                      x={blocker.x}
                      y={blocker.y}
                      width={blocker.size}
                      height={blocker.size}
                      rx={cellRadius}
                      fill={theme.colors.surfacePill}
                      stroke={theme.colors.borderStrong}
                      strokeWidth={1.25}
                    />
                    <Rect
                      x={blocker.x + inset}
                      y={blocker.y + inset}
                      width={blocker.size - inset * 2}
                      height={blocker.size - inset * 2}
                      rx={Math.max(3, Math.round(cellRadius * 0.45))}
                      fill={theme.colors.borderStrong}
                      opacity={0.45}
                    />
                  </G>
                );
              })}
            </Svg>

            {model.arrows.map((arrow) => {
              const visualState: ArrowVisualState =
                arrow.id === rejectedArrowId
                  ? 'rejected'
                  : arrow.id === highlightedArrowId
                    ? 'highlighted'
                    : 'normal';
              return (
                <AnimatedActiveArrow
                  key={arrow.id}
                  arrow={arrow}
                  visualState={visualState}
                  reducedMotion={reducedMotion}
                />
              );
            })}

            {exitingArrows.map((entry) => (
              <AnimatedExitingArrow
                key={`exit-${entry.arrow.id}`}
                entry={entry}
                reducedMotion={reducedMotion}
                onDone={handleExitDone}
              />
            ))}
          </View>
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
  arrowLayer: {
    position: 'absolute',
  },
});
