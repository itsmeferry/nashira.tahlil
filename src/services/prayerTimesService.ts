import {
  CalculationMethod,
  CalculationParameters,
  Coordinates,
  Madhab,
  PrayerTimes,
  SunnahTimes,
} from 'adhan';
import {
  DEFAULT_INDONESIA_REGION,
  INDONESIA_REGIONS,
  type IndonesiaRegion,
  type IndonesiaTimezone,
} from '../data/indonesiaRegions';

export type PrayerKey = 'subuh' | 'dzuhur' | 'ashar' | 'maghrib' | 'isya';
export type SunnahPrayerKey = 'tahajud' | 'dhuha';

export const PRAYER_LABELS: Record<PrayerKey, string> = {
  subuh: 'Subuh',
  dzuhur: 'Dzuhur',
  ashar: 'Ashar',
  maghrib: 'Maghrib',
  isya: 'Isya',
};

export const SUNNAH_PRAYER_LABELS: Record<SunnahPrayerKey, string> = {
  tahajud: 'Tahajud',
  dhuha: 'Dhuha',
};

export const PRAYER_ORDER: PrayerKey[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
export const SUNNAH_PRAYER_ORDER: SunnahPrayerKey[] = ['tahajud', 'dhuha'];

export interface RegionSelection {
  mode: 'gps' | 'manual';
  region: IndonesiaRegion;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  distanceKm?: number;
  gpsMatchedOutsideIndonesia?: boolean;
  updatedAt: string;
}

export type AdzanToneId = 'makkah' | 'madinah' | 'mishary';

export interface AdzanToneOption {
  id: AdzanToneId;
  label: string;
  muadzin: string;
  localAudioUrl?: string;
  audioUrl: string;
  fallbackAudioUrls?: string[];
}

export const ADZAN_TONE_OPTIONS: AdzanToneOption[] = [
  {
    id: 'makkah',
    label: 'Adzan Makkah',
    muadzin: 'Masjidil Haram · Syekh Ali Mulla',
    localAudioUrl: '/audio/adzan_makkah.mp3',
    audioUrl: 'https://cdn.jsdelivr.net/gh/abodehq/Athan-MP3@master/Sounds/Athan%20Makkah.mp3',
    fallbackAudioUrls: [
      'https://archive.org/download/Mp3CollectionAdzan/Adzan%20%28Makkah%29.mp3',
    ],
  },
  {
    id: 'madinah',
    label: 'Adzan Madinah',
    muadzin: 'Masjid Nabawi Madinah',
    localAudioUrl: '/audio/adzan_madinah.mp3',
    audioUrl: 'https://archive.org/download/Mp3CollectionAdzan/Adzan%20%28Madina%29.mp3',
    fallbackAudioUrls: [
      'https://archive.org/download/Mp3CollectionAdzan/Adzan%20%28%20Madina%20%29.mp3',
    ],
  },
  {
    id: 'mishary',
    label: 'Adzan Mishary',
    muadzin: 'Syekh Mishary Rashid Alafasy',
    localAudioUrl: '/audio/adzan_mishary.mp3',
    audioUrl:
      'https://cdn.jsdelivr.net/gh/abodehq/Athan-MP3@master/Sounds/Athan%20Mishary%20Alafasi.mp3',
    fallbackAudioUrls: [
      'https://archive.org/download/adhan.notifications/Mishary_Rashid_al_Afasy_Fajr_Adhan.mp3',
    ],
  },
];

export interface PrayerReminderSettings {
  masterEnabled: boolean;
  enabled: Record<PrayerKey, boolean>;
  sunnahEnabled?: Record<SunnahPrayerKey, boolean>;
  leadMinutes: 0 | 5 | 10;
  adzanEnabled: boolean;
  adzanTone: AdzanToneId;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  prePrayer10mEnabled?: boolean;
  wiridReminderEnabled?: boolean;
  dailyInsightEnabled?: boolean;
}

export interface PrayerSlot {
  key: PrayerKey;
  label: string;
  timeFormatted: string;
  timestampMs: number;
  isNext: boolean;
}

export interface SunnahPrayerSlot {
  key: SunnahPrayerKey;
  label: string;
  timeFormatted: string;
  endTimeFormatted: string;
  timestampMs: number;
  endTimestampMs: number;
  upcomingTimestampMs: number;
  note: string;
}

export interface ComputedPrayerSchedule {
  imsakFormatted: string;
  terbitFormatted: string;
  imsakTimestampMs: number;
  terbitTimestampMs: number;
  slots: PrayerSlot[];
  sunnahSlots: SunnahPrayerSlot[];
  nextPrayerKey: PrayerKey;
  nextPrayerLabel: string;
  nextPrayerTimeFormatted: string;
  nextPrayerTimestampMs: number;
  prevBoundaryMs: number;
  isTomorrowNextPrayer: boolean;
  countdownText: string;
  countdownShortText: string;
  progressPercent: number;
  localClockFormatted: string;
  localDateFormatted: string;
}

export const REGION_STORAGE_KEY = 'nashira_prayer_region_v1';
export const REGION_RESET_KEY = 'nashira_prayer_region_reset_v1';
export const REMINDER_STORAGE_KEY = 'nashira_prayer_reminders_v2';

export const DEFAULT_REMINDER_SETTINGS: PrayerReminderSettings = {
  masterEnabled: true,
  enabled: {
    subuh: true,
    dzuhur: true,
    ashar: true,
    maghrib: true,
    isya: true,
  },
  sunnahEnabled: {
    tahajud: true,
    dhuha: true,
  },
  leadMinutes: 0,
  adzanEnabled: true,
  adzanTone: 'makkah',
  soundEnabled: false,
  vibrateEnabled: false,
  prePrayer10mEnabled: true,
  wiridReminderEnabled: true,
  dailyInsightEnabled: true,
};

export function createDefaultRegionSelection(): RegionSelection {
  return {
    mode: 'manual',
    region: DEFAULT_INDONESIA_REGION,
    coordinates: {
      latitude: DEFAULT_INDONESIA_REGION.latitude,
      longitude: DEFAULT_INDONESIA_REGION.longitude,
    },
    updatedAt: new Date().toISOString(),
  };
}

export function parseExplicitSavedRegionSelection(raw: string | null): {
  selection: RegionSelection | null;
  malformed: boolean;
} {
  if (raw === null || raw.trim() === '') {
    return { selection: null, malformed: false };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<RegionSelection>;
    if (
      parsed &&
      parsed.region &&
      typeof parsed.region.id === 'string' &&
      parsed.region.id.trim().length > 0 &&
      typeof parsed.region.name === 'string' &&
      parsed.region.name.trim().length > 0 &&
      parsed.coordinates &&
      typeof parsed.coordinates.latitude === 'number' &&
      Number.isFinite(parsed.coordinates.latitude) &&
      typeof parsed.coordinates.longitude === 'number' &&
      Number.isFinite(parsed.coordinates.longitude)
    ) {
      const matched =
        parsed.mode === 'gps'
          ? parsed.region
          : INDONESIA_REGIONS.find((r) => r.id === parsed.region?.id) ?? parsed.region;
      return {
        selection: {
          mode: parsed.mode === 'gps' ? 'gps' : 'manual',
          region: matched,
          coordinates: parsed.coordinates,
          distanceKm: typeof parsed.distanceKm === 'number' ? parsed.distanceKm : undefined,
          gpsMatchedOutsideIndonesia: Boolean(parsed.gpsMatchedOutsideIndonesia),
          updatedAt:
            typeof parsed.updatedAt === 'string' && !Number.isNaN(Date.parse(parsed.updatedAt))
              ? parsed.updatedAt
              : new Date().toISOString(),
        },
        malformed: false,
      };
    }
    return { selection: null, malformed: true };
  } catch {
    return { selection: null, malformed: true };
  }
}

export function loadSavedRegionSelection(): RegionSelection {
  if (typeof window === 'undefined') return createDefaultRegionSelection();
  try {
    const raw = window.localStorage.getItem(REGION_STORAGE_KEY);
    const { selection } = parseExplicitSavedRegionSelection(raw);
    return selection ?? createDefaultRegionSelection();
  } catch {
    // Ignore invalid storage payload
  }
  return createDefaultRegionSelection();
}

export function clearSavedRegionSelection(): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(REGION_STORAGE_KEY);
    window.localStorage.setItem(REGION_RESET_KEY, '1');
  } catch {
    // Ignore storage restriction
  }
}

export async function reverseGeocodeIndonesianLocation(
  latitude: number,
  longitude: number
): Promise<{ cityName: string; provinceName: string } | null> {
  if (typeof fetch === 'undefined' || (typeof navigator !== 'undefined' && navigator.onLine === false)) {
    return null;
  }
  const controller = new AbortController();
  const timeout = typeof window !== 'undefined' ? window.setTimeout(() => controller.abort(), 4500) : null;
  try {
    const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${encodeURIComponent(
      latitude.toFixed(5)
    )}&lon=${encodeURIComponent(longitude.toFixed(5))}&accept-language=id`;
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!resp.ok) return null;
    const data = (await resp.json()) as {
      address?: {
        suburb?: string;
        village?: string;
        city_district?: string;
        district?: string;
        town?: string;
        city?: string;
        county?: string;
        municipality?: string;
        state?: string;
      };
    };
    const addr = data.address;
    if (!addr) return null;

    const cityMain = addr.city || addr.town || addr.county || addr.municipality;
    const subArea = addr.city_district || addr.district || addr.suburb || addr.village;
    const cityName =
      subArea && cityMain && !cityMain.toLowerCase().includes(subArea.toLowerCase())
        ? `${subArea}, ${cityMain}`
        : cityMain || subArea || '';

    if (!cityName) return null;
    return {
      cityName,
      provinceName: addr.state || 'Indonesia',
    };
  } catch {
    return null;
  } finally {
    if (timeout !== null && typeof window !== 'undefined') {
      window.clearTimeout(timeout);
    }
  }
}

export function saveRegionSelection(selection: RegionSelection): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.removeItem(REGION_RESET_KEY);
    window.localStorage.setItem(REGION_STORAGE_KEY, JSON.stringify(selection));
  } catch {
    // Ignore storage restriction
  }
}

export function loadSavedReminderSettings(): PrayerReminderSettings {
  if (typeof window === 'undefined') return DEFAULT_REMINDER_SETTINGS;
  try {
    const raw = window.localStorage.getItem(REMINDER_STORAGE_KEY);
    if (!raw) return DEFAULT_REMINDER_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<PrayerReminderSettings>;
    const validTone: AdzanToneId =
      parsed.adzanTone === 'madinah' || parsed.adzanTone === 'mishary' ? parsed.adzanTone : 'makkah';
    return {
      masterEnabled: parsed.masterEnabled ?? true,
      enabled: {
        subuh: parsed.enabled?.subuh ?? true,
        dzuhur: parsed.enabled?.dzuhur ?? true,
        ashar: parsed.enabled?.ashar ?? true,
        maghrib: parsed.enabled?.maghrib ?? true,
        isya: parsed.enabled?.isya ?? true,
      },
      sunnahEnabled: {
        tahajud: parsed.sunnahEnabled?.tahajud ?? true,
        dhuha: parsed.sunnahEnabled?.dhuha ?? true,
      },
      leadMinutes:
        parsed.leadMinutes === 5 || parsed.leadMinutes === 10 ? parsed.leadMinutes : 0,
      adzanEnabled: parsed.adzanEnabled ?? true,
      adzanTone: validTone,
      soundEnabled: parsed.soundEnabled ?? false,
      vibrateEnabled: parsed.vibrateEnabled ?? false,
      prePrayer10mEnabled: parsed.prePrayer10mEnabled ?? true,
      wiridReminderEnabled: parsed.wiridReminderEnabled ?? true,
      dailyInsightEnabled: parsed.dailyInsightEnabled ?? true,
    };
  } catch {
    return DEFAULT_REMINDER_SETTINGS;
  }
}

export function saveReminderSettings(settings: PrayerReminderSettings): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(REMINDER_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage restriction
  }
}

/**
 * Standar Kemenag RI:
 * - Sudut Subuh: 20°
 * - Sudut Isya: 18°
 * - Mazhab Ashar: Syafi'i (standar 1× bayangan)
 * - Ihtiyati: +2 menit untuk 5 waktu fardhu
 */
export function createKemenagCalculationParameters(): CalculationParameters {
  const params = CalculationMethod.Singapore();
  params.fajrAngle = 20;
  params.ishaAngle = 18;
  params.madhab = Madhab.Shafi;
  params.adjustments = {
    fajr: 2,
    sunrise: 0,
    dhuhr: 2,
    asr: 2,
    maghrib: 2,
    isha: 2,
  };
  return params;
}

function getTimezoneUtcOffsetHours(tz: IndonesiaTimezone): 7 | 8 | 9 {
  if (tz === 'WITA') return 8;
  if (tz === 'WIT') return 9;
  return 7;
}

export function getTimezoneIanaName(
  tz: IndonesiaTimezone
): 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura' {
  if (tz === 'WITA') return 'Asia/Makassar';
  if (tz === 'WIT') return 'Asia/Jayapura';
  return 'Asia/Jakarta';
}

/**
 * Extract Y-M-D calendar components in the target Indonesian timezone (WIB/WITA/WIT)
 * independent of the host browser's local timezone.
 */
export function getZoneCalendarParts(
  nowDate: Date,
  timezone: IndonesiaTimezone
): { year: number; month: number; day: number; hour: number; minute: number; second: number } {
  const offsetMs = getTimezoneUtcOffsetHours(timezone) * 60 * 60 * 1000;
  const shifted = new Date(nowDate.getTime() + offsetMs);
  return {
    year: shifted.getUTCFullYear(),
    month: shifted.getUTCMonth() + 1,
    day: shifted.getUTCDate(),
    hour: shifted.getUTCHours(),
    minute: shifted.getUTCMinutes(),
    second: shifted.getUTCSeconds(),
  };
}

export function formatTimeInIndonesianZone(date: Date, timezone: IndonesiaTimezone): string {
  const offsetMs = getTimezoneUtcOffsetHours(timezone) * 60 * 60 * 1000;
  const shifted = new Date(date.getTime() + offsetMs);
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  return `${hh}:${mm}`;
}

export function formatClockWithSecondsInZone(date: Date, timezone: IndonesiaTimezone): string {
  const offsetMs = getTimezoneUtcOffsetHours(timezone) * 60 * 60 * 1000;
  const shifted = new Date(date.getTime() + offsetMs);
  const hh = String(shifted.getUTCHours()).padStart(2, '0');
  const mm = String(shifted.getUTCMinutes()).padStart(2, '0');
  const ss = String(shifted.getUTCSeconds()).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
}

export function formatCountdownIndonesian(remainingMs: number): {
  full: string;
  short: string;
} {
  const safeSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;

  if (hours > 0) {
    return {
      full: `${hours} jam ${minutes} menit ${seconds} detik`,
      short: `${hours} j ${minutes} m ${String(seconds).padStart(2, '0')} d`,
    };
  }
  if (minutes > 0) {
    return {
      full: `${minutes} menit ${seconds} detik`,
      short: `${minutes} m ${String(seconds).padStart(2, '0')} d`,
    };
  }
  return {
    full: `${seconds} detik`,
    short: `${seconds} detik`,
  };
}

export function formatLocalizedCountdown(
  remainingMs: number,
  options: {
    hourUnit: string;
    minUnit: string;
    secUnit: string;
    suffix?: string;
  }
): string {
  const safeSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  const parts: string[] = [];
  if (hours > 0) {
    parts.push(`${hours} ${options.hourUnit}`);
  }
  if (hours > 0 || minutes > 0) {
    parts.push(`${minutes} ${options.minUnit}`);
  }
  parts.push(`${String(seconds).padStart(2, '0')} ${options.secUnit}`);
  const core = parts.join(' ');
  return options.suffix ? `${core} ${options.suffix}` : core;
}

function buildAdhanDateForParts(year: number, month: number, day: number): Date {
  // Adhan internally reads date.getFullYear(), getMonth(), getDate().
  // Using noon local time prevents any local-DST edge shift on calendar date lookup.
  return new Date(year, month - 1, day, 12, 0, 0, 0);
}

export function calculateKemenagPrayerSchedule(
  coordinates: { latitude: number; longitude: number },
  timezone: IndonesiaTimezone,
  nowDate: Date = new Date()
): ComputedPrayerSchedule {
  const parts = getZoneCalendarParts(nowDate, timezone);
  const coords = new Coordinates(coordinates.latitude, coordinates.longitude);
  const params = createKemenagCalculationParameters();

  const todayAdhanDate = buildAdhanDateForParts(parts.year, parts.month, parts.day);
  const todayTimes = new PrayerTimes(coords, todayAdhanDate, params);

  const prevUtcDay = new Date(Date.UTC(parts.year, parts.month - 1, parts.day - 1));
  const prevTimes = new PrayerTimes(
    coords,
    buildAdhanDateForParts(
      prevUtcDay.getUTCFullYear(),
      prevUtcDay.getUTCMonth() + 1,
      prevUtcDay.getUTCDate()
    ),
    params
  );

  const nextUtcDay = new Date(Date.UTC(parts.year, parts.month - 1, parts.day + 1));
  const tomorrowTimes = new PrayerTimes(
    coords,
    buildAdhanDateForParts(
      nextUtcDay.getUTCFullYear(),
      nextUtcDay.getUTCMonth() + 1,
      nextUtcDay.getUTCDate()
    ),
    params
  );

  const rawMap: Record<PrayerKey, Date> = {
    subuh: todayTimes.fajr,
    dzuhur: todayTimes.dhuhr,
    ashar: todayTimes.asr,
    maghrib: todayTimes.maghrib,
    isya: todayTimes.isha,
  };

  const imsakDate = new Date(todayTimes.fajr.getTime() - 10 * 60 * 1000);
  const terbitDate = todayTimes.sunrise;

  const nowMs = nowDate.getTime();
  let nextPrayerKey: PrayerKey = 'subuh';
  let nextPrayerTimestampMs = tomorrowTimes.fajr.getTime();
  let prevBoundaryMs = todayTimes.isha.getTime();
  let isTomorrowNextPrayer = true;

  for (let i = 0; i < PRAYER_ORDER.length; i++) {
    const key = PRAYER_ORDER[i];
    const targetMs = rawMap[key].getTime();
    if (targetMs > nowMs) {
      nextPrayerKey = key;
      nextPrayerTimestampMs = targetMs;
      isTomorrowNextPrayer = false;
      prevBoundaryMs = i === 0 ? prevTimes.isha.getTime() : rawMap[PRAYER_ORDER[i - 1]].getTime();
      break;
    }
  }

  const totalSpanMs = Math.max(1, nextPrayerTimestampMs - prevBoundaryMs);
  const elapsedMs = Math.min(totalSpanMs, Math.max(0, nowMs - prevBoundaryMs));
  const progressPercent = Math.round((elapsedMs / totalSpanMs) * 100);

  const remainingMs = Math.max(0, nextPrayerTimestampMs - nowMs);
  const countdown = formatCountdownIndonesian(remainingMs);

  const slots: PrayerSlot[] = PRAYER_ORDER.map((key) => ({
    key,
    label: PRAYER_LABELS[key],
    timeFormatted: formatTimeInIndonesianZone(rawMap[key], timezone),
    timestampMs: rawMap[key].getTime(),
    isNext: key === nextPrayerKey,
  }));

  const prevSunnah = new SunnahTimes(prevTimes);
  const todaySunnah = new SunnahTimes(todayTimes);
  const tahajudStartDate = prevSunnah.lastThirdOfTheNight;
  const tahajudEndDate = todayTimes.fajr;
  const nextNightTahajudDate = todaySunnah.lastThirdOfTheNight;
  const upcomingTahajudMs =
    tahajudStartDate.getTime() > nowMs ? tahajudStartDate.getTime() : nextNightTahajudDate.getTime();

  const dhuhaStartDate = new Date(todayTimes.sunrise.getTime() + 20 * 60 * 1000);
  const dhuhaEndDate = new Date(todayTimes.dhuhr.getTime() - 10 * 60 * 1000);
  const tomorrowDhuhaStartMs = tomorrowTimes.sunrise.getTime() + 20 * 60 * 1000;
  const upcomingDhuhaMs =
    dhuhaStartDate.getTime() > nowMs ? dhuhaStartDate.getTime() : tomorrowDhuhaStartMs;

  const sunnahSlots: SunnahPrayerSlot[] = [
    {
      key: 'tahajud',
      label: SUNNAH_PRAYER_LABELS.tahajud,
      timeFormatted: formatTimeInIndonesianZone(tahajudStartDate, timezone),
      endTimeFormatted: formatTimeInIndonesianZone(tahajudEndDate, timezone),
      timestampMs: tahajudStartDate.getTime(),
      endTimestampMs: tahajudEndDate.getTime(),
      upcomingTimestampMs: upcomingTahajudMs,
      note: 'Sepertiga malam akhir',
    },
    {
      key: 'dhuha',
      label: SUNNAH_PRAYER_LABELS.dhuha,
      timeFormatted: formatTimeInIndonesianZone(dhuhaStartDate, timezone),
      endTimeFormatted: formatTimeInIndonesianZone(dhuhaEndDate, timezone),
      timestampMs: dhuhaStartDate.getTime(),
      endTimestampMs: dhuhaEndDate.getTime(),
      upcomingTimestampMs: upcomingDhuhaMs,
      note: 'Pagi sebelum Dzuhur',
    },
  ];

  const nextPrayerTimeFormatted = isTomorrowNextPrayer
    ? formatTimeInIndonesianZone(tomorrowTimes.fajr, timezone)
    : formatTimeInIndonesianZone(rawMap[nextPrayerKey], timezone);

  const iana = getTimezoneIanaName(timezone);
  let localDateFormatted = '';
  try {
    localDateFormatted = new Intl.DateTimeFormat('id-ID', {
      timeZone: iana,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(nowDate);
  } catch {
    localDateFormatted = `${parts.day}/${parts.month}/${parts.year}`;
  }

  return {
    imsakFormatted: formatTimeInIndonesianZone(imsakDate, timezone),
    terbitFormatted: formatTimeInIndonesianZone(terbitDate, timezone),
    imsakTimestampMs: imsakDate.getTime(),
    terbitTimestampMs: terbitDate.getTime(),
    slots,
    sunnahSlots,
    nextPrayerKey,
    nextPrayerLabel: PRAYER_LABELS[nextPrayerKey],
    nextPrayerTimeFormatted,
    nextPrayerTimestampMs,
    prevBoundaryMs,
    isTomorrowNextPrayer,
    countdownText: countdown.full,
    countdownShortText: countdown.short,
    progressPercent,
    localClockFormatted: formatClockWithSecondsInZone(nowDate, timezone),
    localDateFormatted,
  };
}
