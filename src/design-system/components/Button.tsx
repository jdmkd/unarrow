import { Pressable, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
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

/**
 * Tactile game button with physical press-depth lip and guaranteed 48dp+ touch target.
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

  const getColors = (pressed: boolean) => {
    switch (variant) {
      case 'primary':
        return {
          bg: pressed ? theme.colors.accentPrimaryPressed : theme.colors.accentPrimary,
          border: theme.colors.accentPrimaryLip,
          fg: theme.colors.textOnAccent,
          hasLip: true,
        };
      case 'secondary':
        return {
          bg: pressed ? theme.colors.surfaceBoard : theme.colors.surfaceCard,
          border: theme.colors.borderStrong,
          fg: theme.colors.textPrimary,
          hasLip: true,
        };
      case 'ghost':
        return {
          bg: pressed ? theme.colors.accentSubtle : 'transparent',
          border: 'transparent',
          fg: theme.colors.accentPrimary,
          hasLip: false,
        };
      case 'danger':
        return {
          bg: pressed ? theme.colors.dangerPressed : theme.colors.danger,
          border: theme.colors.dangerLip,
          fg: theme.colors.textOnAccent,
          hasLip: true,
        };
    }
  };

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => {
        const colors = getColors(pressed);
        const isDepressed = pressed && !disabled;
        return [
          styles.base,
          {
            minHeight: heightMap[size],
            paddingHorizontal: paddingHMap[size],
            borderRadius: theme.radii.sm,
            backgroundColor: colors.bg,
            borderColor: colors.border,
            borderWidth: colors.hasLip ? 1 : 0,
            borderBottomWidth: colors.hasLip ? (isDepressed ? 1 : 3) : 0,
            opacity: disabled ? 0.45 : 1,
            transform: [{ translateY: colors.hasLip && isDepressed ? 2 : 0 }],
            width: fullWidth ? '100%' : undefined,
          },
          style,
        ];
      }}
    >
      {({ pressed }) => {
        const colors = getColors(pressed);
        return (
          <View style={[styles.content, { gap: theme.spacing.xs }]}>
            {icon ? <GameIcon name={icon} size={18} color={colors.fg} /> : null}
            <GameText variant="label" style={{ color: colors.fg }}>
              {label}
            </GameText>
          </View>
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
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
