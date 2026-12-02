import { useId, useState } from 'react';
import {
  Pressable,
  StyleSheet,
  View,
  type LayoutChangeEvent,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { GameIcon, type GameIconName } from '../icons/GameIcon';
import { useTheme } from '../theme/ThemeProvider';
import { MIN_TOUCH_TARGET } from '../tokens/spacing';
import { GameText } from './GameText';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: GameIconName;
  disabled?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

interface ButtonPalette {
  readonly top: string;
  readonly bottom: string;
  readonly outline: string;
  readonly rim: string;
  readonly capColor: string;
  readonly capOpacity: number;
  readonly fg: string;
  readonly textShadow?: string;
}

/**
 * Layered 2D game button:
 * Contact shadow -> Dark outer outline -> Smooth body gradient ->
 * Subtle inner rim -> Inset rounded top-left gloss cap -> Outlined/crisp content.
 */
export function Button({
  label,
  onPress,
  variant = 'primary',
  size = 'md',
  icon,
  disabled = false,
  fullWidth = false,
  accessibilityLabel,
  style,
}: ButtonProps) {
  const { theme } = useTheme();
  const uid = useId().replace(/:/g, '');
  const [boxSize, setBoxSize] = useState({ width: 0, height: 0 });

  const heightMap: Record<ButtonSize, number> = {
    sm: MIN_TOUCH_TARGET,
    md: 50,
    lg: 56,
  };

  const paddingHMap: Record<ButtonSize, number> = {
    sm: theme.spacing.md,
    md: theme.spacing.lg,
    lg: theme.spacing.xl,
  };

  const handleLayout = (event: LayoutChangeEvent) => {
    const w = Math.round(event.nativeEvent.layout.width);
    const h = Math.round(event.nativeEvent.layout.height);
    if (w !== boxSize.width || h !== boxSize.height) {
      setBoxSize({ width: w, height: h });
    }
  };

  const getPalette = (pressed: boolean): ButtonPalette => {
    const isDark = theme.mode === 'dark';

    switch (variant) {
      case 'primary':
        if (isDark) {
          return {
            top: pressed ? '#D98A2B' : '#F2AE49',
            bottom: pressed ? '#9E5D12' : '#C97A18',
            outline: '#613504',
            rim: 'rgba(255, 244, 214, 0.42)',
            capColor: '#FFF7D6',
            capOpacity: pressed ? 0.14 : 0.28,
            fg: '#1C1102',
          };
        }
        return {
          top: pressed ? '#C94426' : '#E85E3D',
          bottom: pressed ? '#962B14' : '#B8391D',
          outline: '#631A0A',
          rim: 'rgba(255, 228, 219, 0.38)',
          capColor: '#FFFFFF',
          capOpacity: pressed ? 0.12 : 0.24,
          fg: '#FFFFFF',
          textShadow: '#631A0A',
        };

      case 'secondary':
        if (isDark) {
          return {
            top: pressed ? '#252933' : '#2E3340',
            bottom: pressed ? '#181B22' : '#1E2129',
            outline: '#0A0B0E',
            rim: 'rgba(255, 255, 255, 0.14)',
            capColor: '#FFFFFF',
            capOpacity: pressed ? 0.04 : 0.09,
            fg: theme.colors.textPrimary,
          };
        }
        return {
          top: pressed ? '#DFD8C8' : '#F2EDE2',
          bottom: pressed ? '#BFB6A4' : '#CFC7B6',
          outline: '#5C5549',
          rim: 'rgba(255, 255, 255, 0.72)',
          capColor: '#FFFFFF',
          capOpacity: pressed ? 0.24 : 0.52,
          fg: theme.colors.textPrimary,
        };

      case 'danger':
        return {
          top: pressed ? '#B33030' : '#D94545',
          bottom: pressed ? '#7D1B1B' : '#A12727',
          outline: '#541010',
          rim: 'rgba(255, 224, 224, 0.34)',
          capColor: '#FFFFFF',
          capOpacity: pressed ? 0.12 : 0.22,
          fg: '#FFFFFF',
          textShadow: '#541010',
        };

      case 'ghost':
        return {
          top: pressed ? theme.colors.accentSubtle : 'transparent',
          bottom: pressed ? theme.colors.accentSubtle : 'transparent',
          outline: 'transparent',
          rim: 'transparent',
          capColor: 'transparent',
          capOpacity: 0,
          fg: theme.colors.accentPrimary,
        };
    }
  };

  const isGhost = variant === 'ghost';
  const radius = theme.radii.sm;

  return (
    <Pressable
      onPress={onPress}
      onLayout={handleLayout}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => {
        const isDepressed = pressed && !disabled;
        return [
          styles.base,
          {
            minHeight: heightMap[size],
            paddingHorizontal: paddingHMap[size],
            borderRadius: radius,
            opacity: disabled ? 0.45 : 1,
            transform: [
              { translateY: !isGhost && isDepressed ? 2 : 0 },
              { scale: !isGhost && isDepressed ? 0.98 : 1 },
            ],
            width: fullWidth ? '100%' : undefined,
          },
          !isGhost && !isDepressed ? styles.contactShadow : undefined,
          style,
        ];
      }}
    >
      {({ pressed }) => {
        const palette = getPalette(pressed && !disabled);
        const w = boxSize.width;
        const h = boxSize.height;
        const gradId = `btnGrad-${uid}`;
        const lipHeight = pressed && !disabled ? 1.5 : 3;

        return (
          <>
            {!isGhost && w > 0 && h > 0 ? (
              <View style={styles.svgBackdrop} pointerEvents="none">
                <Svg width={w} height={h} viewBox={`0 0 ${w} ${h}`}>
                  <Defs>
                    <LinearGradient id={gradId} x1="0" y1="0" x2="0" y2="1">
                      <Stop offset="0%" stopColor={palette.top} />
                      <Stop offset="100%" stopColor={palette.bottom} />
                    </LinearGradient>
                  </Defs>
                  {/* Bottom bevel/outline silhouette */}
                  <Rect
                    x={0.75}
                    y={0.75}
                    width={w - 1.5}
                    height={h - 1.5}
                    rx={radius}
                    fill={palette.outline}
                  />
                  {/* Main body gradient */}
                  <Rect
                    x={1.5}
                    y={1.5}
                    width={w - 3}
                    height={h - 1.5 - lipHeight}
                    rx={Math.max(4, radius - 1)}
                    fill={`url(#${gradId})`}
                  />
                  {/* Subtle inner rim */}
                  <Rect
                    x={2.25}
                    y={2.25}
                    width={w - 4.5}
                    height={h - 3 - lipHeight}
                    rx={Math.max(3, radius - 1.5)}
                    fill="none"
                    stroke={palette.rim}
                    strokeWidth={1}
                  />
                  {/* Inset rounded upper glossy cap */}
                  {palette.capOpacity > 0 && w > 12 && h > 16 ? (
                    <Rect
                      x={4}
                      y={3.5}
                      width={w - 8}
                      height={Math.max(8, (h - lipHeight - 6) * 0.48)}
                      rx={Math.max(4, radius - 3)}
                      fill={palette.capColor}
                      opacity={palette.capOpacity}
                    />
                  ) : null}
                </Svg>
              </View>
            ) : isGhost ? (
              <View
                pointerEvents="none"
                style={[styles.svgBackdrop, { backgroundColor: palette.top, borderRadius: radius }]}
              />
            ) : null}

            <View
              style={[styles.content, { gap: theme.spacing.xs, paddingBottom: isGhost ? 0 : 2 }]}
            >
              {icon ? <GameIcon name={icon} size={18} color={palette.fg} /> : null}
              <GameText
                variant="label"
                style={[
                  { color: palette.fg },
                  palette.textShadow
                    ? {
                        textShadowColor: palette.textShadow,
                        textShadowOffset: { width: 0, height: 1.5 },
                        textShadowRadius: 1,
                      }
                    : undefined,
                ]}
              >
                {label}
              </GameText>
            </View>
          </>
        );
      }}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  svgBackdrop: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
  },
  contactShadow: {
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 3,
    elevation: 3,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
