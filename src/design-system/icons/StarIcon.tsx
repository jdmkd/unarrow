import { useId } from 'react';
import Svg, { Defs, LinearGradient, Path, Stop } from 'react-native-svg';
import { useTheme } from '../theme/ThemeProvider';

export interface StarIconProps {
  readonly filled?: boolean;
  readonly size?: number;
}

// Chubby, rounded 5-point game star path on a 24x24 viewBox
const STAR_PATH =
  'M12 2.25c.46 0 .88.26 1.08.67l2.24 4.54 5.01.73c.46.07.84.39.98.83.14.44.02.92-.31 1.24l-3.62 3.53.85 4.99c.08.46-.11.92-.48 1.19-.38.27-.88.31-1.29.09L12 17.66l-4.46 2.36c-.41.22-.91.18-1.29-.09-.37-.27-.56-.73-.48-1.19l.85-4.99-3.62-3.53c-.33-.32-.45-.8-.31-1.24.14-.44.52-.76.98-.83l5.01-.73 2.24-4.54c.2-.41.62-.67 1.08-.67z';

// Subtle top highlight crescent for glossy game-medal depth
const HIGHLIGHT_PATH =
  'M12 3.35l-1.88 3.82a1.1 1.1 0 0 1-.82.6l-4.2.61 1.72 1.68c2.22-.77 4.74-1.17 7.36-1.17 1.54 0 3.04.14 4.46.4l.94-.91-4.2-.61a1.1 1.1 0 0 1-.82-.6L12 3.35z';

/**
 * Glossy, tactile 5-point game star icon inspired by classic mobile puzzle medals.
 */
export function StarIcon({ filled = true, size = 24 }: StarIconProps) {
  const { theme } = useTheme();
  const uid = useId().replace(/:/g, '');
  const gradId = `starGrad-${uid}`;

  if (!filled) {
    return (
      <Svg width={size} height={size} viewBox="0 0 24 24">
        <Path
          d={STAR_PATH}
          fill={theme.colors.surfaceBoard}
          stroke={theme.colors.borderStrong}
          strokeWidth={1.5}
          strokeLinejoin="round"
        />
      </Svg>
    );
  }

  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      <Defs>
        <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
          <Stop offset="0%" stopColor="#FFE45E" />
          <Stop offset="55%" stopColor="#FFB703" />
          <Stop offset="100%" stopColor="#E68A00" />
        </LinearGradient>
      </Defs>
      {/* Subtle drop lip */}
      <Path d={STAR_PATH} fill="#A35700" transform="translate(0, 0.9)" />
      {/* Main golden star body */}
      <Path
        d={STAR_PATH}
        fill={`url(#${gradId})`}
        stroke="#B86400"
        strokeWidth={1.25}
        strokeLinejoin="round"
      />
      {/* Top glossy highlight */}
      <Path d={HIGHLIGHT_PATH} fill="#FFF5B8" opacity={0.55} />
    </Svg>
  );
}
