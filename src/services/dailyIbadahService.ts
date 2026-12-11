import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import { idbSetItem } from './indexedDbService';
import { getZoneCalendarParts } from './prayerTimesService';

export const DAILY_IBADAH_STORAGE_ID = 'nashira-mutabaah-v1';

export type TrackablePrayerId =
  | 'subuh'
  | 'dzuhur'
  | 'ashar'
  | 'maghrib'
  | 'isya'
  | 'tahajud'
  | 'dhuha';

export const DAILY_PRAYER_CHECK_ORDER: readonly {
  id: TrackablePrayerId;
  label: string;
  group: 'wajib' | 'sunnah';
}[] = [
  { id: 'subuh', label: 'Subuh', group: 'wajib' },
  { id: 'dzuhur', label: 'Dzuhur', group: 'wajib' },
  { id: 'ashar', label: 'Ashar', group: 'wajib' },
  { id: 'maghrib', label: 'Maghrib', group: 'wajib' },
  { id: 'isya', label: 'Isya', group: 'wajib' },
  { id: 'tahajud', label: 'Tahajud', group: 'sunnah' },
  { id: 'dhuha', label: 'Dhuha', group: 'sunnah' },
];

export interface DailyIbadahRecord {
  dateKey: string;
  prayers: Record<TrackablePrayerId, boolean>;
  tilawahAyatCount: number;
  wiridPagi: boolean;
  wiridPetang: boolean;
  streakDays: number;
  lastCompletedDateKey: string | null;
  updatedAt: string;
}

export function getLocalDateKey(
  timezone: IndonesiaTimezone = 'WIB',
  date: Date = new Date()
): string {
  const parts = getZoneCalendarParts(date, timezone);
  return `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
}

export function createEmptyDailyIbadah(
  dateKey: string,
  prevStreakDays = 0,
  lastCompletedDateKey: string | null = null
): DailyIbadahRecord {
  return {
    dateKey,
    prayers: {
      subuh: false,
      dzuhur: false,
      ashar: false,
      maghrib: false,
      isya: false,
      tahajud: false,
      dhuha: false,
    },
    tilawahAyatCount: 0,
    wiridPagi: false,
    wiridPetang: false,
    streakDays: prevStreakDays,
    lastCompletedDateKey,
    updatedAt: new Date().toISOString(),
  };
}

function isYesterdayKey(prevKey: string, currentKey: string): boolean {
  const p = Date.parse(`${prevKey}T00:00:00Z`);
  const c = Date.parse(`${currentKey}T00:00:00Z`);
  if (!Number.isFinite(p) || !Number.isFinite(c)) return false;
  return Math.round((c - p) / 86_400_000) === 1;
}

export function loadDailyIbadahRecord(
  timezone: IndonesiaTimezone = 'WIB',
  now: Date = new Date()
): DailyIbadahRecord {
  const todayKey = getLocalDateKey(timezone, now);
  if (typeof window === 'undefined') {
    return createEmptyDailyIbadah(todayKey);
  }
  try {
    const raw = window.localStorage.getItem(DAILY_IBADAH_STORAGE_ID);
    if (!raw) return createEmptyDailyIbadah(todayKey);
    const parsed = JSON.parse(raw) as Partial<DailyIbadahRecord>;
    if (!parsed || typeof parsed !== 'object') return createEmptyDailyIbadah(todayKey);

    if (parsed.dateKey === todayKey) {
      return {
        dateKey: todayKey,
        prayers: {
          subuh: Boolean(parsed.prayers?.subuh),
          dzuhur: Boolean(parsed.prayers?.dzuhur),
          ashar: Boolean(parsed.prayers?.ashar),
          maghrib: Boolean(parsed.prayers?.maghrib),
          isya: Boolean(parsed.prayers?.isya),
          tahajud: Boolean(parsed.prayers?.tahajud),
          dhuha: Boolean(parsed.prayers?.dhuha),
        },
        tilawahAyatCount:
          typeof parsed.tilawahAyatCount === 'number' && parsed.tilawahAyatCount >= 0
            ? Math.round(parsed.tilawahAyatCount)
            : 0,
        wiridPagi: Boolean(parsed.wiridPagi),
        wiridPetang: Boolean(parsed.wiridPetang),
        streakDays:
          typeof parsed.streakDays === 'number' && parsed.streakDays >= 0
            ? Math.round(parsed.streakDays)
            : 0,
        lastCompletedDateKey:
          typeof parsed.lastCompletedDateKey === 'string' ? parsed.lastCompletedDateKey : null,
        updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }

    // Roll over to a fresh local date while preserving valid streak if yesterday had all 5 wajib prayers
    const keptStreak =
      typeof parsed.lastCompletedDateKey === 'string' &&
      (parsed.lastCompletedDateKey === todayKey ||
        isYesterdayKey(parsed.lastCompletedDateKey, todayKey))
        ? Math.max(0, Math.round(parsed.streakDays ?? 0))
        : 0;

    return createEmptyDailyIbadah(
      todayKey,
      keptStreak,
      typeof parsed.lastCompletedDateKey === 'string' ? parsed.lastCompletedDateKey : null
    );
  } catch {
    return createEmptyDailyIbadah(todayKey);
  }
}

export function saveDailyIbadahRecord(record: DailyIbadahRecord): DailyIbadahRecord {
  const wajibKeys: TrackablePrayerId[] = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
  const allWajibDone = wajibKeys.every((k) => record.prayers[k]);

  let streakDays = record.streakDays;
  let lastCompletedDateKey = record.lastCompletedDateKey;

  if (allWajibDone && lastCompletedDateKey !== record.dateKey) {
    if (lastCompletedDateKey && isYesterdayKey(lastCompletedDateKey, record.dateKey)) {
      streakDays += 1;
    } else {
      streakDays = Math.max(1, streakDays);
    }
    lastCompletedDateKey = record.dateKey;
  }

  const normalized: DailyIbadahRecord = {
    ...record,
    streakDays,
    lastCompletedDateKey,
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const serialized = JSON.stringify(normalized);
      window.localStorage.setItem(DAILY_IBADAH_STORAGE_ID, serialized);
      void idbSetItem(DAILY_IBADAH_STORAGE_ID, serialized);
    } catch {
      // Ignore storage quota restrictions
    }
  }
  return normalized;
}
