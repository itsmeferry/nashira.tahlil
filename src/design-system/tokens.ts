import tokensJson from '../../shared/design-tokens/tokens.json';
import type { ThemePaletteId } from '../../shared/domain/models';

export interface PaletteColorScheme {
  primary: string;
  onPrimary: string;
  primaryContainer: string;
  onPrimaryContainer: string;
  secondary: string;
  onSecondary: string;
  secondaryContainer: string;
  onSecondaryContainer: string;
  tertiary: string;
  background: string;
  surface: string;
  surfaceContainer: string;
  surfaceContainerHigh: string;
  onSurface: string;
  onSurfaceMuted: string;
  outline: string;
}

export interface PaletteDefinition {
  id: ThemePaletteId;
  label: string;
  description: string;
  light: PaletteColorScheme;
  dark: PaletteColorScheme;
}

export const NASHIRA_BASELINE_TOKENS = tokensJson.brand.baselineTokens;
export const DYNAMIC_COLOR_POLICY = tokensJson.brand.dynamicColorPolicy;

export const NASHIRA_PALETTES: Record<ThemePaletteId, PaletteDefinition> = {
  'nashira-green': {
    id: 'nashira-green',
    ...tokensJson.palettes['nashira-green'],
  },
  'mint-lavender': {
    id: 'mint-lavender',
    ...tokensJson.palettes['mint-lavender'],
  },
  'samudra-blue': {
    id: 'samudra-blue',
    ...tokensJson.palettes['samudra-blue'],
  },
  'lavender-violet': {
    id: 'lavender-violet',
    ...tokensJson.palettes['lavender-violet'],
  },
  'lime-citrus': {
    id: 'lime-citrus',
    ...tokensJson.palettes['lime-citrus'],
  },
  'krem-hangat': {
    id: 'krem-hangat',
    ...tokensJson.palettes['krem-hangat'],
  },
  'terracotta-coral': {
    id: 'terracotta-coral',
    ...tokensJson.palettes['terracotta-coral'],
  },
  'rose-quartz': {
    id: 'rose-quartz',
    ...tokensJson.palettes['rose-quartz'],
  },
  'slate-monochrome': {
    id: 'slate-monochrome',
    ...tokensJson.palettes['slate-monochrome'],
  },
  burgundy: {
    id: 'burgundy',
    ...tokensJson.palettes.burgundy,
  },
};

export const BURGUNDY_SWATCH_PREVIEW = {
  barBg: '#230D14',
  pillBg: '#6E142D',
  inner: '#EE8DA6',
  dots: ['#EE8DA6', '#D9BAC3', '#E7C39B'] as const,
};

export const PALETTE_LIST: PaletteDefinition[] = [
  NASHIRA_PALETTES['nashira-green'],
  NASHIRA_PALETTES['mint-lavender'],
  NASHIRA_PALETTES['samudra-blue'],
  NASHIRA_PALETTES['lavender-violet'],
  NASHIRA_PALETTES['lime-citrus'],
  NASHIRA_PALETTES['krem-hangat'],
  NASHIRA_PALETTES['terracotta-coral'],
  NASHIRA_PALETTES['rose-quartz'],
  NASHIRA_PALETTES['slate-monochrome'],
  NASHIRA_PALETTES.burgundy,
];

export const TYPOGRAPHY_TOKENS = tokensJson.typography;
export const SPACING_TOKENS_PX = tokensJson.spacing;
export const SPACING_SCALE_PX = tokensJson.spacingPx;
export const RADIUS_SCALE_PX = tokensJson.radiusPx;
export const ELEVATION_TOKENS = tokensJson.elevation;
export const BREAKPOINTS_PX = tokensJson.breakpointsPx;

export interface ResolvedPaletteSchemeMode extends PaletteColorScheme {
  bg: string;
  text: string;
  textMuted: string;
}

export function getPaletteScheme(paletteId: ThemePaletteId): {
  light: ResolvedPaletteSchemeMode;
  dark: ResolvedPaletteSchemeMode;
} {
  const def = NASHIRA_PALETTES[paletteId] ?? NASHIRA_PALETTES['nashira-green'];
  return {
    light: {
      ...def.light,
      bg: def.light.background,
      text: def.light.onSurface,
      textMuted: def.light.onSurfaceMuted,
    },
    dark: {
      ...def.dark,
      bg: def.dark.background,
      text: def.dark.onSurface,
      textMuted: def.dark.onSurfaceMuted,
    },
  };
}

