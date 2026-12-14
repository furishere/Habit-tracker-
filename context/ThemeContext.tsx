import React, { createContext, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import { DARK_THEME, LIGHT_THEME, ThemePalette } from '../constants/theme';
import { ThemeMode } from '../types/habit';

interface ThemeContextValue {
  theme: ThemePalette;
  themeMode: ThemeMode;
  isDark: boolean;
  setThemeMode: (mode: ThemeMode) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({
  children,
  themeMode,
  setThemeMode,
}: {
  children: React.ReactNode;
  themeMode: ThemeMode;
  setThemeMode: (mode: ThemeMode) => void;
}) {
  const systemScheme = useColorScheme();

  const value = useMemo<ThemeContextValue>(() => {
    const resolvedDark =
      themeMode === 'system' ? systemScheme !== 'light' : themeMode === 'dark';
    return {
      theme: resolvedDark ? DARK_THEME : LIGHT_THEME,
      themeMode,
      isDark: resolvedDark,
      setThemeMode,
    };
  }, [themeMode, systemScheme, setThemeMode]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    return {
      theme: DARK_THEME,
      themeMode: 'dark',
      isDark: true,
      setThemeMode: () => {},
    };
  }
  return ctx;
}
