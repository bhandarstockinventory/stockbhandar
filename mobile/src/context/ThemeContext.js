import React, { createContext, useState, useEffect, useContext, useMemo } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { buildTheme } from '../theme';

const THEME_PREF_KEY = 'themePreference'; // 'system' | 'light' | 'dark'

const ThemeContext = createContext();

/**
 * ThemeProvider — wraps the app and provides dynamic theming.
 * 
 * themePreference can be:
 *   'system' — follow device OS setting (default)
 *   'light'  — always light
 *   'dark'   — always dark
 */
export function ThemeProvider({ children }) {
  const systemScheme = useColorScheme(); // 'light' | 'dark' | null
  const [preference, setPreference] = useState('system'); // loaded from storage
  const [isReady, setIsReady] = useState(false);

  // Hydrate persisted preference on mount
  useEffect(() => {
    AsyncStorage.getItem(THEME_PREF_KEY)
      .then(val => {
        if (val === 'light' || val === 'dark' || val === 'system') {
          setPreference(val);
        }
      })
      .finally(() => setIsReady(true));
  }, []);

  // Resolve effective mode
  const isDark = useMemo(() => {
    if (preference === 'dark') return true;
    if (preference === 'light') return false;
    // 'system'
    return systemScheme === 'dark';
  }, [preference, systemScheme]);

  // Build theme object (memoized)
  const theme = useMemo(() => buildTheme(isDark), [isDark]);

  // Setter with persistence
  const setThemePreference = async (pref) => {
    setPreference(pref);
    await AsyncStorage.setItem(THEME_PREF_KEY, pref);
  };

  const value = useMemo(() => ({
    theme,
    isDark,
    themePreference: preference,
    setThemePreference,
  }), [theme, isDark, preference]);

  if (!isReady) return null; // Don't flash wrong theme

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

/**
 * useTheme() — consume the current theme from any component.
 * Returns { theme, isDark, themePreference, setThemePreference }
 */
export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    // Fallback for components outside provider (shouldn't happen but safe)
    return { theme: buildTheme(false), isDark: false, themePreference: 'system', setThemePreference: () => {} };
  }
  return ctx;
}
