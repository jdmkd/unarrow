import { useMemo, useState } from 'react';
import { StyleSheet, View, useWindowDimensions, type LayoutChangeEvent } from 'react-native';
import Svg, { G, Path, Rect } from 'react-native-svg';
import { useTheme } from '@/design-system';
import type { Direction, GameState } from '@/game/core';
import { computeBoardLayout, type ArrowRenderItem, type BoardRenderModel } from './boardLayout';

export interface PuzzleBoardProps {
  readonly state: Pick<GameState, 'board' | 'arrows'>;
  readonly highlightedArrowId?: string | null;
  readonly maxBoardHeight?: number;
}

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

function ArrowTile({
  arrow,
  isHighlighted,
}: {
  readonly arrow: ArrowRenderItem;
  readonly isHighlighted: boolean;
}) {
  const { theme } = useTheme();
  const radius = Math.max(6, Math.round(arrow.cellSize * 0.16));
  const lipOffset = 3;

  const fill = isHighlighted ? theme.colors.accentPrimary : theme.colors.surfaceCard;
  const stroke = isHighlighted ? theme.colors.accentPrimaryLip : theme.colors.borderStrong;
  const lipFill = isHighlighted ? theme.colors.accentPrimaryLip : theme.colors.borderStrong;
  const glyphColor = isHighlighted ? theme.colors.textOnAccent : theme.colors.textPrimary;

  // Vector arrow glyph centered at (0, 0) pointing right, rotated by directionAngle
  const glyphHalf = arrow.cellSize * 0.24;
  const headSize = arrow.cellSize * 0.16;
  const strokeWidth = Math.max(2.2, arrow.cellSize * 0.065);
  const angle = directionAngle(arrow.direction);

  const arrowPath = `M ${-glyphHalf} 0 L ${glyphHalf} 0 M ${glyphHalf - headSize} ${-headSize} L ${glyphHalf} 0 L ${glyphHalf - headSize} ${headSize}`;

  return (
    <G>
      {/* Tactile bottom lip */}
      <Rect
        x={arrow.x}
        y={arrow.y + lipOffset}
        width={arrow.width}
        height={arrow.height}
        rx={radius}
        fill={lipFill}
      />
      {/* Main tile body */}
      <Rect
        x={arrow.x}
        y={arrow.y}
        width={arrow.width}
        height={arrow.height}
        rx={radius}
        fill={fill}
        stroke={stroke}
        strokeWidth={1.25}
      />
      {/* Crisp vector arrow glyph */}
      <G transform={`translate(${arrow.headCenterX}, ${arrow.headCenterY}) rotate(${angle})`}>
        <Path
          d={arrowPath}
          stroke={glyphColor}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </G>
    </G>
  );
}

/**
 * Responsive, device-independent SVG puzzle board renderer.
 * Renders grid slots, wall blockers, and single/multi-cell arrows cleanly on Web and Expo Go.
 */
export function PuzzleBoard({
  state,
  highlightedArrowId = null,
  maxBoardHeight,
}: PuzzleBoardProps) {
  const { theme } = useTheme();
  const windowDims = useWindowDimensions();
  const [measuredWidth, setMeasuredWidth] = useState<number>(Math.min(windowDims.width - 32, 460));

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

  const trayRadius = theme.radii.lg;
  const cellRadius = Math.max(6, Math.round(model.cellSize * 0.16));

  return (
    <View style={styles.wrapper} onLayout={handleLayout}>
      <Svg
        width={model.pixelWidth}
        height={model.pixelHeight}
        viewBox={`0 0 ${model.pixelWidth} ${model.pixelHeight}`}
      >
        {/* Recessed board tray */}
        <Rect
          x={0.5}
          y={0.5}
          width={model.pixelWidth - 1}
          height={model.pixelHeight - 1}
          rx={trayRadius}
          fill={theme.colors.surfaceBoard}
          stroke={theme.colors.borderSubtle}
          strokeWidth={1}
        />

        {/* Grid cell slots */}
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

        {/* Wall blockers */}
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

        {/* Active arrows */}
        {model.arrows.map((arrow) => (
          <ArrowTile key={arrow.id} arrow={arrow} isHighlighted={arrow.id === highlightedArrowId} />
        ))}
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
