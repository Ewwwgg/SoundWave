import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColorScheme, vars } from 'nativewind';
import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import {
  PALETTES,
  themeCssVariables,
  type ThemeColors,
  type ThemePreference,
  type ThemeScheme,
} from './themes';

const STORAGE_KEY = 'soundwave.theme.v1';

const THEME_VARS: Record<ThemeScheme, ReturnType<typeof vars>> = {
  dark: vars(themeCssVariables('dark')),
  light: vars(themeCssVariables('light')),
};

type ThemeContextValue = {
  preference: ThemePreference;
  scheme: ThemeScheme;
  colors: ThemeColors;
  setPreference: (preference: ThemePreference) => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const { colorScheme, setColorScheme } = useColorScheme();
  const [preference, setPreferenceState] = useState<ThemePreference>('system');

  useEffect(() => {
    let active = true;
    void AsyncStorage.getItem(STORAGE_KEY)
      .then((stored) => {
        if (!active) {
          return;
        }
        if (stored === 'light' || stored === 'dark' || stored === 'system') {
          setPreferenceState(stored);
          setColorScheme(stored);
        }
      })
      .catch((error: unknown) => {
        console.warn('Не вдалося прочитати збережену тему', error);
      });
    return () => {
      active = false;
    };
  }, [setColorScheme]);

  const setPreference = useCallback(
    (next: ThemePreference) => {
      setPreferenceState(next);
      setColorScheme(next);
      void AsyncStorage.setItem(STORAGE_KEY, next).catch((error: unknown) => {
        console.warn('Не вдалося зберегти тему', error);
      });
    },
    [setColorScheme],
  );

  const scheme: ThemeScheme = colorScheme === 'dark' ? 'dark' : 'light';
  const colors = PALETTES[scheme];

  const value = useMemo<ThemeContextValue>(
    () => ({ preference, scheme, colors, setPreference }),
    [preference, scheme, colors, setPreference],
  );

  return (
    <ThemeContext.Provider value={value}>
      <View style={[{ flex: 1, backgroundColor: colors.bg }, THEME_VARS[scheme]]}>{children}</View>
    </ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme має використовуватися всередині ThemeProvider');
  }
  return context;
}
