import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';
import { THEMES } from './themes';
import type { ColorSchemeMode, Theme } from './types';

export type ThemePreference = 'system' | ColorSchemeMode;

interface ThemeContextValue {
  theme: Theme;
  preference: ThemePreference;
  setPreference: (preference: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

interface ThemeProviderProps {
  initialPreference?: ThemePreference;
  children: ReactNode;
}

/**
 * Provides the active UNARROW theme and allows switching between system, dark, and light modes.
 */
export function ThemeProvider({ initialPreference = 'dark', children }: ThemeProviderProps) {
  const systemScheme = useColorScheme();
  const [preference, setPreference] = useState<ThemePreference>(initialPreference);

  const resolvedMode: ColorSchemeMode =
    preference === 'system' ? (systemScheme === 'light' ? 'light' : 'dark') : preference;

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme: THEMES[resolvedMode],
      preference,
      setPreference,
    }),
    [resolvedMode, preference],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

/**
 * Reads the active UNARROW design system theme from context.
 */
export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
