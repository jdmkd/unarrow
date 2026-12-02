import { Pressable, StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import { GameIcon, type GameIconName } from '../icons/GameIcon';
import { useTheme } from '../theme/ThemeProvider';
import { MIN_TOUCH_TARGET } from '../tokens/spacing';

export type IconButtonVariant = 'surface' | 'subtle' | 'ghost';

export interface IconButtonProps {
  icon: GameIconName;
  onPress: () => void;
  accessibilityLabel: string;
  variant?: IconButtonVariant;
  size?: number;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Square tactile icon-only action button enforcing a 48dp minimum touch target.
 */
export function IconButton({
  icon,
  onPress,
  accessibilityLabel,
  variant = 'surface',
  size = MIN_TOUCH_TARGET,
  disabled = false,
  style,
}: IconButtonProps) {
  const { theme } = useTheme();
  const effectiveSize = Math.max(size, MIN_TOUCH_TARGET);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      style={({ pressed }) => {
        const isDepressed = pressed && !disabled;
        const isSurface = variant === 'surface';
        return [
          styles.base,
          {
            width: effectiveSize,
            height: effectiveSize,
            borderRadius: theme.radii.sm,
            backgroundColor: isSurface
              ? pressed
                ? theme.colors.surfaceBoard
                : theme.colors.surfaceCard
              : variant === 'subtle'
                ? theme.colors.surfacePill
                : pressed
                  ? theme.colors.accentSubtle
                  : 'transparent',
            borderWidth: isSurface ? 1 : 0,
            borderBottomWidth: isSurface ? (isDepressed ? 1 : 2) : 0,
            borderColor: theme.colors.borderStrong,
            opacity: disabled ? 0.45 : 1,
            transform: [{ translateY: isSurface && isDepressed ? 1 : 0 }],
          },
          style,
        ];
      }}
    >
      <GameIcon name={icon} size={20} color={theme.colors.textPrimary} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
  },
});
