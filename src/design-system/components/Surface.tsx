import { View, type StyleProp, type ViewProps, type ViewStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import type { RADII } from '../tokens/radii';
import type { SPACING } from '../tokens/spacing';

export type SurfaceVariant = 'elevated' | 'board' | 'card' | 'pill';

export interface SurfaceProps extends ViewProps {
  variant?: SurfaceVariant;
  padding?: keyof typeof SPACING;
  radius?: keyof typeof RADII;
  bordered?: boolean;
  style?: StyleProp<ViewStyle>;
}

/**
 * Game surface container with consistent background, subtle border, and spacing tokens.
 */
export function Surface({
  variant = 'card',
  padding = 'md',
  radius = 'md',
  bordered = true,
  style,
  children,
  ...rest
}: SurfaceProps) {
  const { theme } = useTheme();

  const backgroundMap: Record<SurfaceVariant, string> = {
    elevated: theme.colors.surfaceElevated,
    board: theme.colors.surfaceBoard,
    card: theme.colors.surfaceCard,
    pill: theme.colors.surfacePill,
  };

  return (
    <View
      style={[
        {
          backgroundColor: backgroundMap[variant],
          padding: theme.spacing[padding],
          borderRadius: theme.radii[radius],
          borderWidth: bordered ? 1 : 0,
          borderColor: bordered ? theme.colors.borderSubtle : 'transparent',
        },
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}
