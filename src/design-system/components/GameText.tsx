import { Text, type StyleProp, type TextProps, type TextStyle } from 'react-native';
import { useTheme } from '../theme/ThemeProvider';
import type { TypographyVariant } from '../tokens/typography';

export type TextTone =
  'primary' | 'secondary' | 'muted' | 'accent' | 'onAccent' | 'success' | 'warning' | 'danger';

export interface GameTextProps extends TextProps {
  variant?: TypographyVariant;
  tone?: TextTone;
  align?: TextStyle['textAlign'];
  style?: StyleProp<TextStyle>;
}

/**
 * Theme-aware typography primitive for UNARROW UI and HUD labels.
 */
export function GameText({
  variant = 'body',
  tone = 'primary',
  align,
  style,
  children,
  ...rest
}: GameTextProps) {
  const { theme } = useTheme();

  const toneColorMap: Record<TextTone, string> = {
    primary: theme.colors.textPrimary,
    secondary: theme.colors.textSecondary,
    muted: theme.colors.textMuted,
    accent: theme.colors.accentPrimary,
    onAccent: theme.colors.textOnAccent,
    success: theme.colors.success,
    warning: theme.colors.warning,
    danger: theme.colors.danger,
  };

  return (
    <Text
      style={[
        theme.typography[variant],
        { color: toneColorMap[tone] },
        align ? { textAlign: align } : undefined,
        style,
      ]}
      {...rest}
    >
      {children}
    </Text>
  );
}
