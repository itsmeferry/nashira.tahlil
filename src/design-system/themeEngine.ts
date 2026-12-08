import { useEffect, useState } from 'react';
import type { ThemeMode, ThemePaletteId } from '../../shared/domain/models';
import { NASHIRA_PALETTES } from './tokens';

const STORAGE_PALETTE_KEY = 'nashira.theme.palette.v1';
const STORAGE_MODE_KEY = 'nashira.theme.mode.v1';
const STORAGE_DYNAMIC_COLOR_KEY = 'nashira.theme.dynamicColor.v1';

function getSystemPrefersDark(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

function readStoredPalette(): ThemePaletteId {
  if (typeof window === 'undefined') return 'nashira-green';
  try {
    const stored = window.localStorage.getItem(STORAGE_PALETTE_KEY);
    if (stored === 'zamrud-natural') return 'nashira-green';
    if (stored && stored in NASHIRA_PALETTES) {
      return stored as ThemePaletteId;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'nashira-green';
}

function readStoredMode(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = window.localStorage.getItem(STORAGE_MODE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch {
    // Ignore storage access errors
  }
  return 'system';
}

function readStoredDynamicColor(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(STORAGE_DYNAMIC_COLOR_KEY) === 'true';
  } catch {
    return false;
  }
}

export function useNashiraTheme() {
  const [palette, setPalette] = useState<ThemePaletteId>(readStoredPalette);
  const [mode, setMode] = useState<ThemeMode>(readStoredMode);
  const [dynamicColor, setDynamicColor] = useState<boolean>(readStoredDynamicColor);
  const [systemDark, setSystemDark] = useState<boolean>(getSystemPrefersDark);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const media = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const resolvedDark = mode === 'dark' || (mode === 'system' && systemDark);

  // Web browsers do not expose Android system wallpaper Material You tokens.
  // When dynamicColor is enabled on Web, we persist the flag for backup parity
  // and fall back deterministically to the active NASHIRA palette.
  const systemDynamicColorAvailable = false;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-palette', palette);
    root.setAttribute('data-dynamic-color', dynamicColor ? 'fallback-palette' : 'off');
    if (resolvedDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      const activeScheme = resolvedDark
        ? NASHIRA_PALETTES[palette].dark
        : NASHIRA_PALETTES[palette].light;
      themeMeta.setAttribute('content', activeScheme.primary);
    }

    const modeKey = resolvedDark ? 'dark' : 'light';
    const dynamicIconHref = `/assets/dynamic/${palette}/${modeKey}/icon-${palette}-${modeKey}.png`;
    document.querySelectorAll('link[rel="icon"][type="image/png"]').forEach((linkEl) => {
      linkEl.setAttribute('href', dynamicIconHref);
    });
    const appleTouchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    if (appleTouchIcon) {
      appleTouchIcon.setAttribute('href', dynamicIconHref);
    }

    try {
      window.localStorage.setItem(STORAGE_PALETTE_KEY, palette);
      window.localStorage.setItem(STORAGE_MODE_KEY, mode);
      window.localStorage.setItem(STORAGE_DYNAMIC_COLOR_KEY, String(dynamicColor));
    } catch {
      // Ignore storage quota issues in restricted environments
    }
  }, [palette, mode, dynamicColor, resolvedDark]);

  return {
    palette,
    setPalette,
    mode,
    setMode,
    dynamicColor,
    setDynamicColor,
    systemDynamicColorAvailable,
    resolvedDark,
    activeScheme: resolvedDark
      ? NASHIRA_PALETTES[palette].dark
      : NASHIRA_PALETTES[palette].light,
  };
}
