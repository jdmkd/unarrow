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
 * Primary interactive button primitive with guaranteed minimum touch target
 * and crisp pressed/disabled states.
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
    md: 52,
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
          border: 'transparent',
          fg: theme.colors.textOnAccent,
        };
      case 'secondary':
        return {
          bg: pressed ? theme.colors.surfaceBoard : theme.colors.surfaceCard,
          border: theme.colors.borderStrong,
          fg: theme.colors.textPrimary,
        };
      case 'ghost':
        return {
          bg: pressed ? theme.colors.accentSubtle : 'transparent',
          border: 'transparent',
          fg: theme.colors.accentPrimary,
        };
      case 'danger':
        return {
          bg: pressed ? theme.colors.dangerPressed : theme.colors.danger,
          border: 'transparent',
          fg: theme.colors.textOnAccent,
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
        return [
          styles.base,
          {
            minHeight: heightMap[size],
            paddingHorizontal: paddingHMap[size],
            borderRadius: theme.radii.md,
            backgroundColor: colors.bg,
            borderColor: colors.border,
            borderWidth: variant === 'secondary' ? 1 : 0,
            opacity: disabled ? 0.45 : pressed ? 0.92 : 1,
            transform: [{ scale: pressed && !disabled ? 0.98 : 1 }],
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
