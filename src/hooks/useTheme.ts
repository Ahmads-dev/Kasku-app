'use client';

import { useState, useEffect, useCallback } from 'react';

export type ThemeMode = 'light' | 'dark' | 'system';

export const THEME_STORAGE_KEY = 'kasku_theme';
const THEME_CHANGE_EVENT = 'kasku_theme_change';

function isValidTheme(value: string | null): value is ThemeMode {
  return value === 'light' || value === 'dark' || value === 'system';
}

function resolveIsDark(mode: ThemeMode): boolean {
  if (mode === 'dark') return true;
  if (mode === 'light') return false;
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export function applyThemeToDocument(mode: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const isDark = resolveIsDark(mode);
  document.documentElement.classList.toggle('dark', isDark);
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>('system');
  const [resolvedDark, setResolvedDark] = useState<boolean>(false);

  useEffect(() => {
    const syncTheme = () => {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      const nextMode: ThemeMode = isValidTheme(saved) ? saved : 'system';
      setThemeState(nextMode);
      applyThemeToDocument(nextMode);
      setResolvedDark(resolveIsDark(nextMode));
    };

    syncTheme();

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = () => {
      const saved = localStorage.getItem(THEME_STORAGE_KEY);
      const currentMode: ThemeMode = isValidTheme(saved) ? saved : 'system';
      if (currentMode === 'system') {
        applyThemeToDocument('system');
        setResolvedDark(resolveIsDark('system'));
      }
    };

    const handleStorage = (e: StorageEvent) => {
      if (e.key === THEME_STORAGE_KEY) {
        syncTheme();
      }
    };

    mediaQuery.addEventListener('change', handleMediaChange);
    window.addEventListener(THEME_CHANGE_EVENT, syncTheme);
    window.addEventListener('storage', handleStorage);

    return () => {
      mediaQuery.removeEventListener('change', handleMediaChange);
      window.removeEventListener(THEME_CHANGE_EVENT, syncTheme);
      window.removeEventListener('storage', handleStorage);
    };
  }, []);

  const setTheme = useCallback((mode: ThemeMode) => {
    setThemeState(mode);
    localStorage.setItem(THEME_STORAGE_KEY, mode);
    applyThemeToDocument(mode);
    setResolvedDark(resolveIsDark(mode));
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  return { theme, setTheme, isDark: resolvedDark };
}
