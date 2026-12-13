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

// =============================================================================
// Pelacak Khatam Al-Qur'an (604 Halaman Mushaf Utsmani) & Puasa Sunnah / Qadha
// =============================================================================

export const KHATAM_FASTING_STORAGE_ID = 'nashira-khatam-fasting-v1';
export const TOTAL_MUSHAF_PAGES = 604;
export type KhatamPace = 5 | 10 | 20;
export type FastKind = 'senin-kamis' | 'ayyamul-bidh' | 'qadha';

export interface KhatamFastingState {
  currentPage: number; // 0..604 (0 = belum mulai)
  targetPagesPerDay: KhatamPace;
  completedKhatams: number;
  fastingHistory: Record<string, FastKind>; // dateKey -> FastKind
  qadhaDebt: number;
  updatedAt: string;
}

const VALID_PACES = new Set<number>([5, 10, 20]);
const VALID_FASTS = new Set<string>(['senin-kamis', 'ayyamul-bidh', 'qadha']);

export function createDefaultKhatamFastingState(): KhatamFastingState {
  return {
    currentPage: 0,
    targetPagesPerDay: 5,
    completedKhatams: 0,
    fastingHistory: {},
    qadhaDebt: 0,
    updatedAt: new Date().toISOString(),
  };
}

export function loadKhatamFastingState(): KhatamFastingState {
  if (typeof window === 'undefined') {
    return createDefaultKhatamFastingState();
  }
  try {
    const raw = window.localStorage.getItem(KHATAM_FASTING_STORAGE_ID);
    if (!raw) return createDefaultKhatamFastingState();
    const parsed = JSON.parse(raw) as Partial<KhatamFastingState>;
    if (!parsed || typeof parsed !== 'object') return createDefaultKhatamFastingState();

    const cleanHistory: Record<string, FastKind> = {};
    if (parsed.fastingHistory && typeof parsed.fastingHistory === 'object') {
      for (const [k, v] of Object.entries(parsed.fastingHistory)) {
        if (typeof v === 'string' && VALID_FASTS.has(v)) {
          cleanHistory[k] = v as FastKind;
        }
      }
    }

    const pace =
      typeof parsed.targetPagesPerDay === 'number' && VALID_PACES.has(parsed.targetPagesPerDay)
        ? (parsed.targetPagesPerDay as KhatamPace)
        : 5;

    return {
      currentPage:
        typeof parsed.currentPage === 'number' && Number.isFinite(parsed.currentPage)
          ? Math.max(0, Math.min(TOTAL_MUSHAF_PAGES, Math.round(parsed.currentPage)))
          : 0,
      targetPagesPerDay: pace,
      completedKhatams:
        typeof parsed.completedKhatams === 'number' && parsed.completedKhatams >= 0
          ? Math.round(parsed.completedKhatams)
          : 0,
      fastingHistory: cleanHistory,
      qadhaDebt:
        typeof parsed.qadhaDebt === 'number' && parsed.qadhaDebt >= 0
          ? Math.round(parsed.qadhaDebt)
          : 0,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return createDefaultKhatamFastingState();
  }
}

export function saveKhatamFastingState(state: KhatamFastingState): KhatamFastingState {
  const normalized: KhatamFastingState = {
    currentPage: Math.max(0, Math.min(TOTAL_MUSHAF_PAGES, Math.round(state.currentPage))),
    targetPagesPerDay: VALID_PACES.has(state.targetPagesPerDay) ? state.targetPagesPerDay : 5,
    completedKhatams: Math.max(0, Math.round(state.completedKhatams)),
    fastingHistory: { ...state.fastingHistory },
    qadhaDebt: Math.max(0, Math.round(state.qadhaDebt)),
    updatedAt: new Date().toISOString(),
  };

  if (typeof window !== 'undefined') {
    try {
      const serialized = JSON.stringify(normalized);
      window.localStorage.setItem(KHATAM_FASTING_STORAGE_ID, serialized);
      void idbSetItem(KHATAM_FASTING_STORAGE_ID, serialized);
      window.dispatchEvent(new CustomEvent('nashira-khatam-fasting-updated'));
    } catch {
      // Ignore storage quota restrictions
    }
  }
  return normalized;
}

export function advanceKhatamPages(
  current: KhatamFastingState,
  delta: number
): KhatamFastingState {
  const rawNext = current.currentPage + delta;
  if (rawNext >= TOTAL_MUSHAF_PAGES) {
    const overflow = rawNext - TOTAL_MUSHAF_PAGES;
    const extraKhatam = 1 + Math.floor(overflow / TOTAL_MUSHAF_PAGES);
    const wrappedPage = overflow % TOTAL_MUSHAF_PAGES;
    return saveKhatamFastingState({
      ...current,
      currentPage: wrappedPage,
      completedKhatams: current.completedKhatams + extraKhatam,
    });
  }
  return saveKhatamFastingState({
    ...current,
    currentPage: Math.max(0, rawNext),
  });
}

export function setKhatamCurrentPage(
  current: KhatamFastingState,
  page: number
): KhatamFastingState {
  return saveKhatamFastingState({
    ...current,
    currentPage: Math.max(0, Math.min(TOTAL_MUSHAF_PAGES, Math.round(page))),
  });
}

export function setKhatamPace(
  current: KhatamFastingState,
  pace: KhatamPace
): KhatamFastingState {
  return saveKhatamFastingState({
    ...current,
    targetPagesPerDay: pace,
  });
}

export function toggleDailyFast(
  current: KhatamFastingState,
  dateKey: string,
  kind: FastKind
): KhatamFastingState {
  const nextHistory = { ...current.fastingHistory };
  const prevKind = nextHistory[dateKey];
  let nextQadhaDebt = current.qadhaDebt;

  if (prevKind === kind) {
    delete nextHistory[dateKey];
    if (kind === 'qadha') {
      nextQadhaDebt = current.qadhaDebt + 1;
    }
  } else {
    nextHistory[dateKey] = kind;
    if (kind === 'qadha' && prevKind !== 'qadha') {
      nextQadhaDebt = Math.max(0, current.qadhaDebt - 1);
    } else if (prevKind === 'qadha' && kind !== 'qadha') {
      nextQadhaDebt = current.qadhaDebt + 1;
    }
  }

  return saveKhatamFastingState({
    ...current,
    fastingHistory: nextHistory,
    qadhaDebt: nextQadhaDebt,
  });
}

export function adjustQadhaDebt(
  current: KhatamFastingState,
  delta: number
): KhatamFastingState {
  return saveKhatamFastingState({
    ...current,
    qadhaDebt: Math.max(0, current.qadhaDebt + delta),
  });
}

export function estimateKhatamDaysLeft(currentPage: number, pace: KhatamPace): number {
  const remaining = Math.max(0, TOTAL_MUSHAF_PAGES - Math.max(0, currentPage));
  if (remaining === 0) return 0;
  return Math.ceil(remaining / pace);
}

