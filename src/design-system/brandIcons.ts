import type { ThemePaletteId } from '../../shared/domain/models';

export type BrandIconVariant =
  | 'transparent'
  | 'squircle'
  | 'round'
  | 'adaptive-foreground';

export const BRAND_ICON_THEME_DIR: Record<ThemePaletteId, string> = {
  'nashira-green': '01-nashira-green',
  'mint-lavender': '02-mint-lavender',
  'samudra-blue': '03-samudra-blue',
  'lavender-violet': '04-lavender-violet',
  'lime-citrus': '05-lime-citrus',
  'krem-hangat': '06-krem-hangat',
  'terracotta-coral': '07-terracotta-coral',
  'rose-quartz': '08-rose-quartz',
  'slate-monochrome': '09-slate-monochrome',
  burgundy: '10-burgundy',
};

const BRAND_ICON_FILE: Record<BrandIconVariant, string> = {
  transparent: 'transparent-512.png',
  squircle: 'squircle-512.png',
  round: 'round-512.png',
  'adaptive-foreground': 'adaptive-foreground-432.png',
};

export function getBrandIconUrl(
  palette: ThemePaletteId,
  variant: BrandIconVariant = 'squircle'
): string {
  const dir = BRAND_ICON_THEME_DIR[palette] ?? BRAND_ICON_THEME_DIR['nashira-green'];
  const file = BRAND_ICON_FILE[variant];
  return `/assets/brand-icons/themes/${dir}/${file}`;
}

export const OFFICIAL_HD_LOGO_URL =
  '/assets/brand-icons/nashira-logo-hd-600dpi-transparent.png' as const;
