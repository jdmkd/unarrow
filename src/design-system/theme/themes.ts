import { PALETTE } from '../tokens/colors';
import { RADII } from '../tokens/radii';
import { SPACING } from '../tokens/spacing';
import { TYPOGRAPHY } from '../tokens/typography';
import type { ColorSchemeMode, Theme } from './types';

export const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    background: PALETTE.slate950,
    surfaceElevated: PALETTE.slate900,
    surfaceBoard: PALETTE.slate850,
    surfaceCard: PALETTE.slate800,
    surfacePill: PALETTE.slate800,
    borderSubtle: PALETTE.slate700,
    borderStrong: PALETTE.slate600,
    textPrimary: PALETTE.slate50,
    textSecondary: PALETTE.slate300,
    textMuted: PALETTE.slate400,
    textOnAccent: PALETTE.slate950,
    accentPrimary: PALETTE.cyan400,
    accentPrimaryPressed: PALETTE.cyan500,
    accentSubtle: 'rgba(34, 211, 238, 0.14)',
    success: PALETTE.emerald400,
    warning: PALETTE.amber400,
    danger: PALETTE.coral500,
    dangerPressed: PALETTE.coral600,
    starActive: PALETTE.amber400,
    starInactive: PALETTE.slate600,
  },
  spacing: SPACING,
  radii: RADII,
  typography: TYPOGRAPHY,
};

export const lightTheme: Theme = {
  mode: 'light',
  colors: {
    background: PALETTE.slate50,
    surfaceElevated: PALETTE.white,
    surfaceBoard: PALETTE.slate100,
    surfaceCard: PALETTE.white,
    surfacePill: PALETTE.slate200,
    borderSubtle: PALETTE.slate200,
    borderStrong: PALETTE.slate300,
    textPrimary: PALETTE.slate900,
    textSecondary: PALETTE.slate700,
    textMuted: PALETTE.slate500,
    textOnAccent: PALETTE.white,
    accentPrimary: PALETTE.cyan600,
    accentPrimaryPressed: PALETTE.cyan500,
    accentSubtle: 'rgba(8, 145, 178, 0.12)',
    success: PALETTE.emerald600,
    warning: PALETTE.amber600,
    danger: PALETTE.coral600,
    dangerPressed: PALETTE.coral500,
    starActive: PALETTE.amber500,
    starInactive: PALETTE.slate300,
  },
  spacing: SPACING,
  radii: RADII,
  typography: TYPOGRAPHY,
};

export const THEMES: Record<ColorSchemeMode, Theme> = {
  dark: darkTheme,
  light: lightTheme,
};
