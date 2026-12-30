import { useEffect, useState } from 'react';
import { getBrandIconUrl } from './brandIcons';
import type { ThemeMode, ThemePaletteId } from '../../shared/domain/models';
import { NASHIRA_PALETTES, type PaletteColorScheme } from './tokens';
import { parseHexColor } from './colorMix';

const STORAGE_PALETTE_KEY = 'nashira.theme.palette.v1';
const STORAGE_MODE_KEY = 'nashira.theme.mode.v1';
const STORAGE_DYNAMIC_COLOR_KEY = 'nashira.theme.dynamicColor.v1';

interface NashiraAndroidThemeBridge {
  isDynamicColorAvailable?: () => boolean;
  getSystemPaletteJson?: (isDark: boolean) => string;
  syncSystemBars?: (isDark: boolean, bgHex: string) => void;
  syncThemeAppearance?: (paletteId: string, primaryHex: string, isDark: boolean) => void;
  syncThemeAppearanceFull?: (
    paletteId: string,
    primaryHex: string,
    primaryContainerHex: string,
    bgHex: string,
    isDark: boolean
  ) => void;
}

const DYNAMIC_CSS_TOKEN_MAP: ReadonlyArray<readonly [string, keyof PaletteColorScheme]> = [
  ['--nashira-primary', 'primary'],
  ['--nashira-on-primary', 'onPrimary'],
  ['--nashira-primary-container', 'primaryContainer'],
  ['--nashira-on-primary-container', 'onPrimaryContainer'],
  ['--nashira-secondary', 'secondary'],
  ['--nashira-on-secondary', 'onSecondary'],
  ['--nashira-secondary-container', 'secondaryContainer'],
  ['--nashira-on-secondary-container', 'onSecondaryContainer'],
  ['--nashira-tertiary', 'tertiary'],
  ['--nashira-bg', 'background'],
  ['--nashira-surface', 'surface'],
  ['--nashira-surface-container', 'surfaceContainer'],
  ['--nashira-surface-high', 'surfaceContainerHigh'],
  ['--nashira-text', 'onSurface'],
  ['--nashira-text-muted', 'onSurfaceMuted'],
];

function getNativeThemeBridge(): NashiraAndroidThemeBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { NashiraAndroidTheme?: NashiraAndroidThemeBridge })
    .NashiraAndroidTheme;
}

function readNativeSystemPalette(isDark: boolean): PaletteColorScheme | null {
  const bridge = getNativeThemeBridge();
  if (!bridge?.getSystemPaletteJson) return null;
  try {
    const raw = bridge.getSystemPaletteJson(isDark);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PaletteColorScheme>;
    if (
      typeof parsed.primary === 'string' &&
      typeof parsed.background === 'string' &&
      typeof parsed.surface === 'string'
    ) {
      return parsed as PaletteColorScheme;
    }
  } catch {
    // Fall back cleanly to static palette on malformed bridge payload
  }
  return null;
}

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
  const nativeBridge = getNativeThemeBridge();
  const systemDynamicColorAvailable = Boolean(nativeBridge?.isDynamicColorAvailable?.());

  const staticScheme = resolvedDark
    ? NASHIRA_PALETTES[palette].dark
    : NASHIRA_PALETTES[palette].light;
  const nativeSystemScheme =
    dynamicColor && systemDynamicColorAvailable ? readNativeSystemPalette(resolvedDark) : null;
  const activeScheme = nativeSystemScheme ?? staticScheme;

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute('data-palette', palette);
    root.setAttribute(
      'data-dynamic-color',
      !dynamicColor
        ? 'off'
        : nativeSystemScheme
          ? 'system-wallpaper'
          : 'fallback-palette'
    );
    if (resolvedDark) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    if (nativeSystemScheme) {
      for (const [cssVar, schemeKey] of DYNAMIC_CSS_TOKEN_MAP) {
        const val = nativeSystemScheme[schemeKey];
        if (val) {
          root.style.setProperty(cssVar, val);
          // Keep RGB channel tokens in sync so rgba()/calc() blends that
          // replaced color-mix() follow the dynamic system palette.
          const rgb = parseHexColor(val);
          if (rgb) {
            root.style.setProperty(`${cssVar}-r`, String(rgb.r));
            root.style.setProperty(`${cssVar}-g`, String(rgb.g));
            root.style.setProperty(`${cssVar}-b`, String(rgb.b));
          }
        }
      }
      root.style.setProperty('--nashira-outline', 'transparent');
    } else {
      for (const [cssVar] of DYNAMIC_CSS_TOKEN_MAP) {
        root.style.removeProperty(cssVar);
        root.style.removeProperty(`${cssVar}-r`);
        root.style.removeProperty(`${cssVar}-g`);
        root.style.removeProperty(`${cssVar}-b`);
      }
      root.style.removeProperty('--nashira-outline');
    }

    try {
      nativeBridge?.syncSystemBars?.(resolvedDark, activeScheme.background);
      if (nativeBridge?.syncThemeAppearanceFull) {
        nativeBridge.syncThemeAppearanceFull(
          palette,
          activeScheme.primary,
          activeScheme.primaryContainer,
          activeScheme.background,
          resolvedDark
        );
      } else {
        nativeBridge?.syncThemeAppearance?.(palette, activeScheme.primary, resolvedDark);
      }
    } catch {
      // Ignore native system bar / theme appearance sync errors
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', activeScheme.primary);
    }

    const dynamicIconHref = getBrandIconUrl(palette, 'squircle');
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
  }, [palette, mode, dynamicColor, resolvedDark, nativeBridge, nativeSystemScheme, activeScheme]);

  return {
    palette,
    setPalette,
    mode,
    setMode,
    dynamicColor,
    setDynamicColor,
    systemDynamicColorAvailable,
    resolvedDark,
    activeScheme,
  };
}
