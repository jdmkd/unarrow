import { PALETTE } from '../tokens/colors';
import { RADII } from '../tokens/radii';
import { SPACING } from '../tokens/spacing';
import { TYPOGRAPHY } from '../tokens/typography';
import type { ColorSchemeMode, Theme } from './types';

/**
 * Light theme: Warm Paper & Ink — editorial, tactile puzzle aesthetic.
 */
export const lightTheme: Theme = {
  mode: 'light',
  colors: {
    background: PALETTE.paper200,
    surfaceElevated: PALETTE.paper100,
    surfaceBoard: PALETTE.paper300,
    surfaceCard: PALETTE.white,
    surfacePill: PALETTE.paper400,
    borderSubtle: PALETTE.stone400,
    borderStrong: PALETTE.stone500,
    textPrimary: PALETTE.ink900,
    textSecondary: PALETTE.ink700,
    textMuted: PALETTE.ink500,
    textOnAccent: PALETTE.white,
    accentPrimary: PALETTE.vermilion500,
    accentPrimaryPressed: PALETTE.vermilion600,
    accentPrimaryLip: PALETTE.vermilion600,
    accentSubtle: 'rgba(217, 79, 48, 0.10)',
    success: PALETTE.sage500,
    warning: PALETTE.ochre500,
    danger: PALETTE.crimson500,
    dangerPressed: PALETTE.crimson600,
    dangerLip: PALETTE.crimson600,
    starActive: PALETTE.ochre400,
    starInactive: PALETTE.stone400,
  },
  spacing: SPACING,
  radii: RADII,
  typography: TYPOGRAPHY,
};

/**
 * Dark theme: Matte Obsidian & Bone — calm, low-glare mechanical puzzle aesthetic.
 */
export const darkTheme: Theme = {
  mode: 'dark',
  colors: {
    background: PALETTE.obsidian950,
    surfaceElevated: PALETTE.obsidian900,
    surfaceBoard: PALETTE.obsidian850,
    surfaceCard: PALETTE.obsidian800,
    surfacePill: PALETTE.obsidian800,
    borderSubtle: PALETTE.obsidian700,
    borderStrong: PALETTE.obsidian600,
    textPrimary: PALETTE.bone100,
    textSecondary: PALETTE.bone300,
    textMuted: PALETTE.bone500,
    textOnAccent: PALETTE.obsidian950,
    accentPrimary: PALETTE.ochre400,
    accentPrimaryPressed: PALETTE.ochre500,
    accentPrimaryLip: PALETTE.ochre500,
    accentSubtle: 'rgba(230, 157, 56, 0.14)',
    success: PALETTE.sage500,
    warning: PALETTE.ochre400,
    danger: PALETTE.crimson500,
    dangerPressed: PALETTE.crimson600,
    dangerLip: PALETTE.crimson600,
    starActive: PALETTE.ochre400,
    starInactive: PALETTE.obsidian700,
  },
  spacing: SPACING,
  radii: RADII,
  typography: TYPOGRAPHY,
};

export const THEMES: Record<ColorSchemeMode, Theme> = {
  dark: darkTheme,
  light: lightTheme,
};
