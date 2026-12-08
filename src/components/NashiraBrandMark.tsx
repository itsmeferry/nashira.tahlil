import { useEffect, useState } from 'react';
import type { ThemePaletteId } from '../../shared/domain/models';
import { NASHIRA_PALETTES } from '../design-system/tokens';

export interface NashiraBrandMarkProps {
  size?: number;
  className?: string;
  decorative?: boolean;
}

function readActiveDocumentTheme(): { palette: ThemePaletteId; isDark: boolean } {
  if (typeof document === 'undefined') {
    return { palette: 'nashira-green', isDark: false };
  }
  const root = document.documentElement;
  const attr = root.getAttribute('data-palette') as ThemePaletteId | null;
  const palette: ThemePaletteId =
    attr && attr in NASHIRA_PALETTES ? attr : 'nashira-green';
  const isDark = root.classList.contains('dark');
  return { palette, isDark };
}

/**
 * Official Dynamic NASHIRA Launcher Brand Mark.
 * Uses the theme-matched official Ribbon-N + Pixel launcher assets from
 * `/assets/dynamic/<palette>/<light|dark>/icon-<palette>-<mode>.png`
 * and updates automatically whenever the user switches palette or light/dark mode.
 */
export function NashiraBrandMark({
  size = 32,
  className = '',
  decorative = false,
}: NashiraBrandMarkProps) {
  const [theme, setTheme] = useState(readActiveDocumentTheme);
  const [fallbackUsed, setFallbackUsed] = useState(false);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    const sync = () => {
      setTheme(readActiveDocumentTheme());
      setFallbackUsed(false);
    };
    sync();

    const observer = new MutationObserver(sync);
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-palette', 'class'],
    });
    return () => observer.disconnect();
  }, []);

  const mode = theme.isDark ? 'dark' : 'light';
  const src = fallbackUsed
    ? '/nashira-icon-squircle.png'
    : `/assets/dynamic/${theme.palette}/${mode}/icon-${theme.palette}-${mode}.png`;

  return (
    <img
      src={src}
      alt={decorative ? '' : 'Logo Resmi NASHIRA'}
      aria-hidden={decorative ? true : undefined}
      width={size}
      height={size}
      draggable={false}
      referrerPolicy="no-referrer"
      onError={() => {
        if (!fallbackUsed) setFallbackUsed(true);
      }}
      style={{
        width: `${size}px`,
        height: `${size}px`,
        borderColor: 'color-mix(in srgb, var(--nashira-primary) 26%, transparent)',
      }}
      className={`shrink-0 rounded-[24%] object-cover border select-none ${className}`.trim()}
    />
  );
}
