import type { ThemePaletteId } from '../../shared/domain/models';
import type { AppLanguageCode } from '../data/languages';
import { NASHIRA_PALETTES } from '../design-system/tokens';
import { gregorianPartsToHijri } from './hijriCalendarService';
import { idbSetItem } from './indexedDbService';
import {
  getTimezoneIanaName,
  getZoneCalendarParts,
  type ComputedPrayerSchedule,
  type PrayerKey,
  type RegionSelection,
} from './prayerTimesService';
import {
  getActiveRealtimeWeatherCondition,
  getWeatherAwareSkyGradient,
  type RealtimeWeatherCondition,
} from './weatherService';

export const WIDGET_PREFS_KEY = 'nashira.prayer.widgetPrefs.v1';

export type SkyPeriod = 'pagi' | 'siang' | 'sore' | 'malam';

export type SkyAtmospherePhase =
  | 'subuh-fajar'
  | 'pagi-cerah'
  | 'siang-terik'
  | 'sore-ashar'
  | 'senja-maghrib'
  | 'malam-berbintang';

export type PrayerWidgetSize = 'compact' | 'medium' | 'large';
export type PrayerWidgetThemeStyle = 'realtime-sky' | 'material-you' | 'dark-elegant';

export interface PrayerWidgetPreferences {
  homeSize: PrayerWidgetSize;
  themeStyle: PrayerWidgetThemeStyle;
  showHijriDate: boolean;
  showCountdown: boolean;
}

export const DEFAULT_PRAYER_WIDGET_PREFS: PrayerWidgetPreferences = {
  homeSize: 'large',
  themeStyle: 'realtime-sky',
  showHijriDate: true,
  showCountdown: true,
};

export interface NativeWidgetSlotPayload {
  key: PrayerKey;
  label: string;
  time: string;
  isNext: boolean;
}

export interface NativeWidgetStatePayload {
  cityName: string;
  timezone: string;
  nextPrayerKey: PrayerKey;
  nextPrayerLabel: string;
  nextPrayerTime: string;
  nextPrayerTimestampMs: number;
  masehiDate: string;
  hijriDate: string;
  skyPeriod: SkyPeriod;
  skyPhase: SkyAtmospherePhase;
  hourlyIndex: number;
  weatherCondition: RealtimeWeatherCondition;
  themeStyle: PrayerWidgetThemeStyle;
  paletteId: ThemePaletteId;
  resolvedDark: boolean;
  bgTopColor: string;
  bgMidColor: string;
  bgBotColor: string;
  surfaceColor: string;
  borderColor: string;
  textColor: string;
  mutedTextColor: string;
  activeSlotBgColor: string;
  activeSlotBorderColor: string;
  activeSlotTextColor: string;
  slots: NativeWidgetSlotPayload[];
  updatedAtIso: string;
}

export function getHourlyBackdropIndex(
  timezone: RegionSelection['region']['timezone'],
  nowDate: Date = new Date()
): number {
  const parts = getZoneCalendarParts(nowDate, timezone);
  return Math.max(0, Math.min(23, parts.hour));
}

export function getHourlyBackdropUrl(
  timezone: RegionSelection['region']['timezone'],
  nowDate: Date = new Date()
): string {
  const hour = getHourlyBackdropIndex(timezone, nowDate);
  return `/backdrops/jam_${String(hour).padStart(2, '0')}.webp`;
}

function parseHexRgb(hex: string): [number, number, number] {
  const clean = hex.trim().replace(/^#/, '');
  if (clean.length === 3) {
    return [
      Number.parseInt(clean[0] + clean[0], 16) || 0,
      Number.parseInt(clean[1] + clean[1], 16) || 0,
      Number.parseInt(clean[2] + clean[2], 16) || 0,
    ];
  }
  if (clean.length >= 6) {
    return [
      Number.parseInt(clean.slice(0, 2), 16) || 0,
      Number.parseInt(clean.slice(2, 4), 16) || 0,
      Number.parseInt(clean.slice(4, 6), 16) || 0,
    ];
  }
  return [15, 23, 42];
}

function toHexByte(value: number): string {
  return Math.max(0, Math.min(255, Math.round(value)))
    .toString(16)
    .padStart(2, '0')
    .toUpperCase();
}

export function mixHexColors(hexA: string, hexB: string, weightA: number): string {
  const [r1, g1, b1] = parseHexRgb(hexA);
  const [r2, g2, b2] = parseHexRgb(hexB);
  const w1 = Math.max(0, Math.min(1, weightA));
  const w2 = 1 - w1;
  return `#${toHexByte(r1 * w1 + r2 * w2)}${toHexByte(g1 * w1 + g2 * w2)}${toHexByte(b1 * w1 + b2 * w2)}`;
}

function extractGradientStopsFromCss(cssGradient: string): {
  bgTopColor: string;
  bgMidColor: string;
  bgBotColor: string;
} {
  const matches = cssGradient.match(/#[0-9a-fA-F]{6}/g) ?? [];
  const bgTopColor = (matches[0] ?? '#0B1733').toUpperCase();
  const bgBotColor = (matches[matches.length - 1] ?? '#1C3059').toUpperCase();
  const bgMidColor =
    matches.length >= 3
      ? matches[1].toUpperCase()
      : mixHexColors(bgTopColor, bgBotColor, 0.5);
  return { bgTopColor, bgMidColor, bgBotColor };
}

function parseMinutesFromHHMM(hhmm: string): number {
  const [hStr, mStr] = hhmm.split(':');
  const h = Number(hStr);
  const m = Number(mStr);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return 0;
  return h * 60 + m;
}

/**
 * Resolves exact real-time sky period ('pagi' | 'siang' | 'sore' | 'malam') and granular
 * atmospheric phase directly against active Kemenag RI prayer boundaries for the selected city.
 */
export function resolveRealtimeAtmosphere(
  schedule: ComputedPrayerSchedule | null,
  timezone: RegionSelection['region']['timezone'],
  nowDate: Date = new Date()
): { skyPeriod: SkyPeriod; skyPhase: SkyAtmospherePhase } {
  const parts = getZoneCalendarParts(nowDate, timezone);
  const nowMin = parts.hour * 60 + parts.minute;

  if (!schedule || schedule.slots.length < 5) {
    if (nowMin >= 260 && nowMin < 350) return { skyPeriod: 'pagi', skyPhase: 'subuh-fajar' };
    if (nowMin >= 350 && nowMin < 630) return { skyPeriod: 'pagi', skyPhase: 'pagi-cerah' };
    if (nowMin >= 630 && nowMin < 900) return { skyPeriod: 'siang', skyPhase: 'siang-terik' };
    if (nowMin >= 900 && nowMin < 1055) return { skyPeriod: 'sore', skyPhase: 'sore-ashar' };
    if (nowMin >= 1055 && nowMin < 1095) return { skyPeriod: 'sore', skyPhase: 'senja-maghrib' };
    return { skyPeriod: 'malam', skyPhase: 'malam-berbintang' };
  }

  const slotMap = new Map<PrayerKey, string>();
  for (const slot of schedule.slots) {
    slotMap.set(slot.key, slot.timeFormatted);
  }

  const subuhMin = parseMinutesFromHHMM(slotMap.get('subuh') ?? '04:30');
  const terbitMin = parseMinutesFromHHMM(schedule.terbitFormatted || '05:45');
  const dzuhurMin = parseMinutesFromHHMM(slotMap.get('dzuhur') ?? '11:55');
  const asharMin = parseMinutesFromHHMM(slotMap.get('ashar') ?? '15:15');
  const maghribMin = parseMinutesFromHHMM(slotMap.get('maghrib') ?? '18:00');

  const morningEndMin = Math.min(dzuhurMin - 75, 630);
  const asharStartMin = asharMin - 8;
  const senjaStartMin = maghribMin - 28;
  const nightStartMin = maghribMin + 14;

  if (nowMin >= subuhMin - 15 && nowMin < terbitMin + 12) {
    return { skyPeriod: 'pagi', skyPhase: 'subuh-fajar' };
  }
  if (nowMin >= terbitMin + 12 && nowMin < morningEndMin) {
    return { skyPeriod: 'pagi', skyPhase: 'pagi-cerah' };
  }
  if (nowMin >= morningEndMin && nowMin < asharStartMin) {
    return { skyPeriod: 'siang', skyPhase: 'siang-terik' };
  }
  if (nowMin >= asharStartMin && nowMin < senjaStartMin) {
    return { skyPeriod: 'sore', skyPhase: 'sore-ashar' };
  }
  if (nowMin >= senjaStartMin && nowMin < nightStartMin) {
    return { skyPeriod: 'sore', skyPhase: 'senja-maghrib' };
  }
  return { skyPeriod: 'malam', skyPhase: 'malam-berbintang' };
}

export function getSkyPhaseBaseGradient(
  phase: SkyAtmospherePhase,
  themeStyle: PrayerWidgetThemeStyle,
  resolvedDark: boolean,
  paletteId: ThemePaletteId = 'nashira-green'
): string {
  if (themeStyle === 'dark-elegant') {
    return 'linear-gradient(155deg, #090C12 0%, #121722 52%, #192130 100%)';
  }
  if (themeStyle === 'material-you') {
    const scheme = NASHIRA_PALETTES[paletteId] ?? NASHIRA_PALETTES['nashira-green'];
    if (resolvedDark) {
      const top = mixHexColors(scheme.dark.surfaceContainer, scheme.dark.primaryContainer, 0.72);
      const bot = mixHexColors(scheme.dark.background, scheme.dark.surfaceContainer, 0.52);
      const mid = mixHexColors(top, bot, 0.5);
      return `linear-gradient(155deg, ${top} 0%, ${mid} 54%, ${bot} 100%)`;
    }
    const top = mixHexColors(scheme.light.primaryContainer, scheme.light.surface, 0.58);
    const bot = mixHexColors(scheme.light.surfaceContainer, scheme.light.secondaryContainer, 0.62);
    const mid = mixHexColors(top, bot, 0.5);
    return `linear-gradient(155deg, ${top} 0%, ${mid} 54%, ${bot} 100%)`;
  }

  if (resolvedDark) {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #132042 0%, #393B6E 54%, #9E5968 100%)';
      case 'pagi-cerah':
        return 'linear-gradient(160deg, #12567D 0%, #1D7E9E 54%, #CF873E 100%)';
      case 'siang-terik':
        return 'linear-gradient(160deg, #0E548C 0%, #1576B8 55%, #1D90AD 100%)';
      case 'sore-ashar':
        return 'linear-gradient(160deg, #1E3E73 0%, #614275 52%, #C96432 100%)';
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #211E4D 0%, #732E57 52%, #D95334 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #071024 0%, #101F3E 56%, #182C54 100%)';
    }
  }

  switch (phase) {
    case 'subuh-fajar':
      return 'linear-gradient(160deg, #1B3766 0%, #494E82 54%, #BD6B65 100%)';
    case 'pagi-cerah':
      return 'linear-gradient(160deg, #126CA1 0%, #2692AB 54%, #DE9245 100%)';
    case 'siang-terik':
      return 'linear-gradient(160deg, #0B69AD 0%, #1687CC 56%, #2096BD 100%)';
    case 'sore-ashar':
      return 'linear-gradient(160deg, #21497A 0%, #684978 54%, #D9723B 100%)';
    case 'senja-maghrib':
      return 'linear-gradient(160deg, #262559 0%, #803460 54%, #E35D36 100%)';
    case 'malam-berbintang':
    default:
      return 'linear-gradient(160deg, #0B1733 0%, #15284D 58%, #1C3059 100%)';
  }
}

export function resolveAtmosphericWidgetColors(params: {
  period: SkyPeriod;
  phase: SkyAtmospherePhase;
  weather: RealtimeWeatherCondition;
  themeStyle: PrayerWidgetThemeStyle;
  palette?: ThemePaletteId;
  resolvedDark: boolean;
}): {
  gradientCss: string;
  bgTopColor: string;
  bgMidColor: string;
  bgBotColor: string;
  surfaceColor: string;
  borderColor: string;
  textColor: string;
  mutedTextColor: string;
  activeSlotBgColor: string;
  activeSlotBorderColor: string;
  activeSlotTextColor: string;
} {
  const paletteId = params.palette ?? 'nashira-green';
  const paletteDef = NASHIRA_PALETTES[paletteId] ?? NASHIRA_PALETTES['nashira-green'];
  const scheme = params.resolvedDark ? paletteDef.dark : paletteDef.light;
  const baseGradient = getSkyPhaseBaseGradient(
    params.phase,
    params.themeStyle,
    params.resolvedDark,
    paletteId
  );
  const gradientCss =
    params.themeStyle !== 'realtime-sky'
      ? baseGradient
      : getWeatherAwareSkyGradient({
          period: params.period,
          phase: params.phase,
          weather: params.weather,
          resolvedDark: params.resolvedDark,
          baseGradient,
        });

  const { bgTopColor, bgMidColor, bgBotColor } = extractGradientStopsFromCss(gradientCss);

  if (params.themeStyle === 'material-you') {
    return {
      gradientCss,
      bgTopColor,
      bgMidColor,
      bgBotColor,
      surfaceColor: params.resolvedDark
        ? mixHexColors(scheme.surfaceContainer, '#FFFFFF', 0.90)
        : mixHexColors(scheme.surface, '#FFFFFF', 0.65),
      borderColor: mixHexColors(scheme.primary, scheme.outline, 0.45),
      textColor: scheme.onSurface.toUpperCase(),
      mutedTextColor: scheme.onSurfaceMuted.toUpperCase(),
      activeSlotBgColor: scheme.primary.toUpperCase(),
      activeSlotBorderColor: scheme.primary.toUpperCase(),
      activeSlotTextColor: scheme.onPrimary.toUpperCase(),
    };
  }

  if (params.themeStyle === 'dark-elegant') {
    const accent = paletteDef.dark.primary.toUpperCase();
    return {
      gradientCss,
      bgTopColor,
      bgMidColor,
      bgBotColor,
      surfaceColor: '#161C29',
      borderColor: mixHexColors(accent, '#2B354A', 0.35),
      textColor: '#F5F7FA',
      mutedTextColor: '#A6B1C4',
      activeSlotBgColor: accent,
      activeSlotBorderColor: accent,
      activeSlotTextColor: paletteDef.dark.onPrimary.toUpperCase(),
    };
  }

  const activeSlotTextColor = params.resolvedDark
    ? paletteDef.dark.primaryContainer.toUpperCase()
    : paletteDef.light.primary.toUpperCase();

  return {
    gradientCss,
    bgTopColor,
    bgMidColor,
    bgBotColor,
    surfaceColor: '#081024',
    borderColor: '#FFFFFF',
    textColor: '#FFFFFF',
    mutedTextColor: '#E2E8F0',
    activeSlotBgColor: '#FFFFFF',
    activeSlotBorderColor: '#FFFFFF',
    activeSlotTextColor,
  };
}

export function resolveAtmosphericCardGradient(params: {
  period: SkyPeriod;
  phase: SkyAtmospherePhase;
  weather: RealtimeWeatherCondition;
  themeStyle: PrayerWidgetThemeStyle;
  palette?: ThemePaletteId;
  resolvedDark: boolean;
}): string {
  return resolveAtmosphericWidgetColors(params).gradientCss;
}

export function loadPrayerWidgetPrefs(): PrayerWidgetPreferences {
  if (typeof window === 'undefined') return DEFAULT_PRAYER_WIDGET_PREFS;
  try {
    const raw = window.localStorage.getItem(WIDGET_PREFS_KEY);
    if (!raw) return DEFAULT_PRAYER_WIDGET_PREFS;
    const parsed = JSON.parse(raw) as Partial<PrayerWidgetPreferences>;
    const homeSize: PrayerWidgetSize =
      parsed.homeSize === 'compact' || parsed.homeSize === 'medium' || parsed.homeSize === 'large'
        ? parsed.homeSize
        : DEFAULT_PRAYER_WIDGET_PREFS.homeSize;
    const themeStyle: PrayerWidgetThemeStyle =
      parsed.themeStyle === 'realtime-sky' ||
      parsed.themeStyle === 'material-you' ||
      parsed.themeStyle === 'dark-elegant'
        ? parsed.themeStyle
        : DEFAULT_PRAYER_WIDGET_PREFS.themeStyle;
    return {
      homeSize,
      themeStyle,
      showHijriDate: parsed.showHijriDate ?? DEFAULT_PRAYER_WIDGET_PREFS.showHijriDate,
      showCountdown: parsed.showCountdown ?? DEFAULT_PRAYER_WIDGET_PREFS.showCountdown,
    };
  } catch {
    return DEFAULT_PRAYER_WIDGET_PREFS;
  }
}

export function savePrayerWidgetPrefs(prefs: PrayerWidgetPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(prefs);
    window.localStorage.setItem(WIDGET_PREFS_KEY, serialized);
    void idbSetItem(WIDGET_PREFS_KEY, serialized);
    window.dispatchEvent(new CustomEvent('nashira-widget-prefs-sync', { detail: prefs }));
  } catch {
    // Ignore storage quota errors
  }
}

export function buildWidgetStatePayload(params: {
  schedule: ComputedPrayerSchedule;
  regionSelection: RegionSelection;
  prefs: PrayerWidgetPreferences;
  nowDate?: Date;
  language?: AppLanguageCode;
  localizedPrayerNames?: Partial<Record<PrayerKey, string>>;
  weatherCondition?: RealtimeWeatherCondition;
  palette?: ThemePaletteId;
  resolvedDark?: boolean;
}): NativeWidgetStatePayload {
  const nowDate = params.nowDate ?? new Date();
  const { skyPeriod, skyPhase } = resolveRealtimeAtmosphere(
    params.schedule,
    params.regionSelection.region.timezone,
    nowDate
  );

  const zoneTz = params.regionSelection.region.timezone;
  const intlLocale =
    params.language === 'EN' ? 'en-US' : params.language === 'MS' ? 'ms-MY' : 'id-ID';
  let masehiDate = '';
  try {
    masehiDate = new Intl.DateTimeFormat(intlLocale, {
      timeZone: getTimezoneIanaName(zoneTz),
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(nowDate);
  } catch {
    masehiDate = nowDate.toLocaleDateString();
  }
  const zoneParts = getZoneCalendarParts(nowDate, zoneTz);
  const h = gregorianPartsToHijri(
    zoneParts.year,
    zoneParts.month,
    zoneParts.day,
    params.language ?? 'ID'
  );
  const hijriDate = `${h.day} ${h.monthName} ${h.year} H`;
  const weatherCondition = params.weatherCondition ?? getActiveRealtimeWeatherCondition();
  const paletteId: ThemePaletteId = params.palette ?? 'nashira-green';
  const resolvedDark = Boolean(params.resolvedDark);
  const resolvedColors = resolveAtmosphericWidgetColors({
    period: skyPeriod,
    phase: skyPhase,
    weather: weatherCondition,
    themeStyle: params.prefs.themeStyle,
    palette: paletteId,
    resolvedDark,
  });

  const hourlyIndex = getHourlyBackdropIndex(params.regionSelection.region.timezone, nowDate);

  return {
    cityName: params.regionSelection.region.name,
    timezone: params.regionSelection.region.timezone,
    nextPrayerKey: params.schedule.nextPrayerKey,
    nextPrayerLabel:
      params.localizedPrayerNames?.[params.schedule.nextPrayerKey] ?? params.schedule.nextPrayerLabel,
    nextPrayerTime: params.schedule.nextPrayerTimeFormatted,
    nextPrayerTimestampMs: params.schedule.nextPrayerTimestampMs,
    masehiDate,
    hijriDate,
    skyPeriod,
    skyPhase,
    hourlyIndex,
    weatherCondition,
    themeStyle: params.prefs.themeStyle,
    paletteId,
    resolvedDark,
    bgTopColor: resolvedColors.bgTopColor,
    bgMidColor: resolvedColors.bgMidColor,
    bgBotColor: resolvedColors.bgBotColor,
    surfaceColor: resolvedColors.surfaceColor,
    borderColor: resolvedColors.borderColor,
    textColor: resolvedColors.textColor,
    mutedTextColor: resolvedColors.mutedTextColor,
    activeSlotBgColor: resolvedColors.activeSlotBgColor,
    activeSlotBorderColor: resolvedColors.activeSlotBorderColor,
    activeSlotTextColor: resolvedColors.activeSlotTextColor,
    slots: params.schedule.slots.map((slot) => ({
      key: slot.key,
      label: params.localizedPrayerNames?.[slot.key] ?? slot.label,
      time: slot.timeFormatted,
      isNext: slot.isNext,
    })),
    updatedAtIso: nowDate.toISOString(),
  };
}

interface AndroidWidgetBridge {
  syncWidgetState?: (jsonPayload: string) => void;
  isPinSupported?: () => boolean;
  requestPinWidget?: (size: PrayerWidgetSize, themeStyle?: PrayerWidgetThemeStyle) => boolean;
}

function getAndroidWidgetBridge(): AndroidWidgetBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { NashiraAndroidWidget?: AndroidWidgetBridge })
    .NashiraAndroidWidget;
}

export function hasNativeAndroidWidgetBridge(): boolean {
  return Boolean(getAndroidWidgetBridge()?.syncWidgetState);
}

export function computeWidgetSyncFingerprint(payload: NativeWidgetStatePayload): string {
  const slotsSig = payload.slots.map((s) => `${s.key}:${s.label}:${s.time}:${s.isNext ? 1 : 0}`).join('|');
  return [
    payload.cityName,
    payload.timezone,
    payload.nextPrayerKey,
    payload.nextPrayerLabel,
    payload.nextPrayerTime,
    payload.nextPrayerTimestampMs,
    payload.masehiDate,
    payload.hijriDate,
    payload.skyPeriod,
    payload.skyPhase,
    payload.hourlyIndex,
    payload.weatherCondition,
    payload.themeStyle,
    payload.paletteId,
    payload.resolvedDark ? 1 : 0,
    payload.bgTopColor,
    payload.activeSlotBgColor,
    payload.textColor,
    slotsSig,
  ].join('::');
}

let lastSyncedWidgetFingerprint = '';

export function syncPrayerWidgetToNativeAndroid(
  payload: NativeWidgetStatePayload,
  force = false
): boolean {
  const bridge = getAndroidWidgetBridge();
  if (!bridge?.syncWidgetState) return false;
  const fingerprint = computeWidgetSyncFingerprint(payload);
  if (!force && fingerprint === lastSyncedWidgetFingerprint) {
    return false;
  }
  try {
    bridge.syncWidgetState(JSON.stringify(payload));
    lastSyncedWidgetFingerprint = fingerprint;
    return true;
  } catch {
    return false;
  }
}

export function requestPinAndroidWidget(
  size: PrayerWidgetSize,
  themeStyle?: PrayerWidgetThemeStyle
): {
  nativeSupported: boolean;
  requested: boolean;
} {
  const bridge = getAndroidWidgetBridge();
  if (!bridge?.requestPinWidget) {
    return { nativeSupported: false, requested: false };
  }
  try {
    const supported = bridge.isPinSupported ? bridge.isPinSupported() : true;
    if (!supported) {
      return { nativeSupported: false, requested: false };
    }
    const requested = Boolean(
      themeStyle ? bridge.requestPinWidget(size, themeStyle) : bridge.requestPinWidget(size)
    );
    return { nativeSupported: true, requested };
  } catch {
    return { nativeSupported: false, requested: false };
  }
}
