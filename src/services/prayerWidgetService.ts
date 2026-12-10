import type { AppLanguageCode } from '../data/languages';
import { gregorianToHijri } from '../features/islamic/KalenderHijriahView';
import { idbSetItem } from './indexedDbService';
import {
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
  weatherCondition: RealtimeWeatherCondition;
  themeStyle: PrayerWidgetThemeStyle;
  slots: NativeWidgetSlotPayload[];
  updatedAtIso: string;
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
  resolvedDark: boolean
): string {
  if (themeStyle === 'dark-elegant') {
    return 'linear-gradient(158deg, #0C172B 0%, #162643 56%, #1D3156 100%)';
  }
  if (themeStyle === 'material-you') {
    return resolvedDark
      ? 'linear-gradient(158deg, color-mix(in srgb, var(--nashira-primary-container) 78%, #0E1728) 0%, color-mix(in srgb, var(--nashira-secondary-container) 70%, #14223B) 100%)'
      : 'linear-gradient(158deg, var(--nashira-primary) 0%, color-mix(in srgb, var(--nashira-primary) 72%, var(--nashira-secondary)) 100%)';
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

export function resolveAtmosphericCardGradient(params: {
  period: SkyPeriod;
  phase: SkyAtmospherePhase;
  weather: RealtimeWeatherCondition;
  themeStyle: PrayerWidgetThemeStyle;
  resolvedDark: boolean;
}): string {
  const baseGradient = getSkyPhaseBaseGradient(
    params.phase,
    params.themeStyle,
    params.resolvedDark
  );
  if (params.themeStyle !== 'realtime-sky') {
    return baseGradient;
  }
  return getWeatherAwareSkyGradient({
    period: params.period,
    phase: params.phase,
    weather: params.weather,
    resolvedDark: params.resolvedDark,
    baseGradient,
  });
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
}): NativeWidgetStatePayload {
  const nowDate = params.nowDate ?? new Date();
  const { skyPeriod, skyPhase } = resolveRealtimeAtmosphere(
    params.schedule,
    params.regionSelection.region.timezone,
    nowDate
  );

  const intlLocale =
    params.language === 'EN' ? 'en-US' : params.language === 'MS' ? 'ms-MY' : 'id-ID';
  let masehiDate = '';
  try {
    masehiDate = new Intl.DateTimeFormat(intlLocale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(nowDate);
  } catch {
    masehiDate = nowDate.toLocaleDateString();
  }
  const h = gregorianToHijri(nowDate);
  const hijriDate = `${h.day} ${h.monthName} ${h.year} H`;
  const weatherCondition = params.weatherCondition ?? getActiveRealtimeWeatherCondition();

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
    weatherCondition,
    themeStyle: params.prefs.themeStyle,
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
  requestPinWidget?: (size: PrayerWidgetSize) => boolean;
}

function getAndroidWidgetBridge(): AndroidWidgetBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { NashiraAndroidWidget?: AndroidWidgetBridge })
    .NashiraAndroidWidget;
}

export function hasNativeAndroidWidgetBridge(): boolean {
  return Boolean(getAndroidWidgetBridge()?.syncWidgetState);
}

export function syncPrayerWidgetToNativeAndroid(payload: NativeWidgetStatePayload): boolean {
  const bridge = getAndroidWidgetBridge();
  if (!bridge?.syncWidgetState) return false;
  try {
    bridge.syncWidgetState(JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function requestPinAndroidWidget(size: PrayerWidgetSize): {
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
    const requested = Boolean(bridge.requestPinWidget(size));
    return { nativeSupported: true, requested };
  } catch {
    return { nativeSupported: false, requested: false };
  }
}
