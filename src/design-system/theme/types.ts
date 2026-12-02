import type { RADII } from '../tokens/radii';
import type { SPACING } from '../tokens/spacing';
import type { TYPOGRAPHY } from '../tokens/typography';

export type ColorSchemeMode = 'dark' | 'light';

export interface ThemeColors {
  background: string;
  surfaceElevated: string;
  surfaceBoard: string;
  surfaceCard: string;
  surfacePill: string;
  borderSubtle: string;
  borderStrong: string;
  textPrimary: string;
  textSecondary: string;
  textMuted: string;
  textOnAccent: string;
  accentPrimary: string;
  accentPrimaryPressed: string;
  accentPrimaryLip: string;
  accentSubtle: string;
  success: string;
  warning: string;
  danger: string;
  dangerPressed: string;
  dangerLip: string;
  starActive: string;
  starInactive: string;
}

export interface Theme {
  mode: ColorSchemeMode;
  colors: ThemeColors;
  spacing: typeof SPACING;
  radii: typeof RADII;
  typography: typeof TYPOGRAPHY;
}
