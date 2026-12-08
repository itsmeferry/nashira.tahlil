import {
  OFFICER_ROLE_METADATA,
  type ActivityHistoryRecord,
  type BookmarkItem,
  type ContentCategory,
  type ReadingPosition,
  type ReadingProgressMap,
  type TahlilSchedule,
} from '../../../shared/domain/models';
import {
  PREVIEW_ACTIVITY_HISTORY,
  PREVIEW_INITIAL_BOOKMARKS,
  PREVIEW_INITIAL_PROGRESS,
  PREVIEW_OFFICERS,
  PREVIEW_SCHEDULES,
} from '../../data/previewMockData';
import { BUILTIN_SHALAWAT_LIST } from '../../data/shalawatData';
import { QURAN_LAST_READ_KEY, type QuranLastReadPosition } from '../../services/onlineContentService';

export const HOME_READING_RESUME_KEY = 'nashira.reading.position.v1';
export const HOME_READING_PROGRESS_KEY = 'nashira.reading.progress.v1';
export const HOME_BOOKMARKS_KEY = 'nashira.reading.bookmarks.v1';
export const HOME_COMMUNITY_SUMMARY_KEY = 'nashira.community.summary.v1';
export const HOME_RECENT_ACTIVITY_KEY = 'nashira.activity.log.v1';

export const DASHBOARD_SECTION_IDS = [
  'prayer-schedule',
  'quick-access',
  'continue-reading',
  'my-community',
  'recent-activity',
] as const;

export const READING_TOTALS_BY_CATEGORY: Record<ContentCategory, number> = {
  mc: 10,
  yasin: 83,
  tahlil: 12,
  doa: 7,
};

export interface ValidatedReadingResume {
  category: ContentCategory | 'quran';
  contentId: string | null;
  title: string;
  categoryLabel: string;
  sequence: number;
  completedCount: number | null;
  totalCount: number;
  progressPercent: number | null;
  updatedAt: string | null;
  quranSurahNumber?: number;
  isDemo: boolean;
}

export interface DashboardCommunitySummary {
  workspaceName: string;
  roleSummary: string | null;
  officerCount: number | null;
  nextSchedule: TahlilSchedule | null;
  isDemo: boolean;
}

export interface DashboardActivityEntry {
  id: string;
  kind: 'reading' | 'worship' | 'schedule';
  title: string;
  detail: string | null;
  statusLabel: string | null;
  timestamp: string;
  isDemo: boolean;
}

export interface DashboardUserSnapshot {
  continueReading: ValidatedReadingResume | null;
  bookmarkCount: number;
  bookmarksIsDemo: boolean;
  shalawatCount: number;
  community: DashboardCommunitySummary | null;
  recentActivities: DashboardActivityEntry[];
}

export interface DashboardStorageReadResult {
  snapshot: DashboardUserSnapshot;
  storageError: boolean;
}

export interface KeyValueStorageLike {
  getItem(key: string): string | null;
  setItem?(key: string, value: string): void;
  removeItem?(key: string): void;
}

function getBrowserStorage(override?: KeyValueStorageLike | null): KeyValueStorageLike | null {
  if (override !== undefined) return override;
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export function formatShortTimestamp(isoTimestamp: string): string | null {
  const parsedMs = Date.parse(isoTimestamp);
  if (Number.isNaN(parsedMs)) return null;
  try {
    return new Intl.DateTimeFormat('id-ID', {
      day: 'numeric',
      month: 'short',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(parsedMs));
  } catch {
    return null;
  }
}

function isContentCategory(val: unknown): val is ContentCategory {
  return val === 'mc' || val === 'yasin' || val === 'tahlil' || val === 'doa';
}

function parseReadingProgressMap(
  raw: string | null
): { map: Partial<ReadingProgressMap> | null; malformed: boolean } {
  if (raw === null || raw.trim() === '') return { map: null, malformed: false };
  try {
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { map: null, malformed: true };
    }
    const result: Partial<ReadingProgressMap> = {};
    for (const cat of ['mc', 'yasin', 'tahlil', 'doa'] as const) {
      const entry = parsed[cat] as Record<string, unknown> | undefined;
      if (!entry || typeof entry !== 'object') continue;
      if (typeof entry.completedCount === 'number' && Number.isFinite(entry.completedCount)) {
        const total =
          typeof entry.totalCount === 'number' && entry.totalCount > 0
            ? Math.floor(entry.totalCount)
            : READING_TOTALS_BY_CATEGORY[cat];
        result[cat] = {
          completedCount: Math.max(0, Math.min(total, Math.floor(entry.completedCount))),
          totalCount: total,
          lastContentId: typeof entry.lastContentId === 'string' ? entry.lastContentId : null,
          updatedAt:
            typeof entry.updatedAt === 'string' && !Number.isNaN(Date.parse(entry.updatedAt))
              ? entry.updatedAt
              : null,
        };
      }
    }
    return { map: result, malformed: false };
  } catch {
    return { map: null, malformed: true };
  }
}

function parseReadingResume(
  raw: string | null,
  progressMap: Partial<ReadingProgressMap> | null
): { resume: ValidatedReadingResume | null; malformed: boolean } {
  if (raw === null || raw.trim() === '') {
    return { resume: null, malformed: false };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ReadingPosition> & {
      title?: unknown;
      completedCount?: unknown;
      totalCount?: unknown;
    };
    if (!isContentCategory(parsed?.category)) {
      return { resume: null, malformed: true };
    }
    const cat = parsed.category;
    const defaultTotal = READING_TOTALS_BY_CATEGORY[cat];
    const sequence =
      typeof parsed.sequence === 'number' &&
      Number.isFinite(parsed.sequence) &&
      parsed.sequence >= 1 &&
      parsed.sequence <= defaultTotal
        ? Math.floor(parsed.sequence)
        : null;
    if (sequence === null) {
      return { resume: null, malformed: true };
    }

    const progEntry = progressMap?.[cat];
    const totalCount =
      typeof parsed.totalCount === 'number' &&
      Number.isFinite(parsed.totalCount) &&
      parsed.totalCount > 0
        ? Math.floor(parsed.totalCount)
        : progEntry?.totalCount ?? defaultTotal;

    const completedRaw =
      typeof parsed.completedCount === 'number' &&
      Number.isFinite(parsed.completedCount) &&
      parsed.completedCount >= 0
        ? Math.floor(parsed.completedCount)
        : progEntry?.completedCount ?? sequence;

    const completedCount = Math.min(totalCount, Math.max(0, completedRaw));
    const progressPercent =
      totalCount > 0 ? Math.min(100, Math.round((completedCount / totalCount) * 100)) : null;

    const categoryMeta = OFFICER_ROLE_METADATA[cat];
    const unitLabel = cat === 'yasin' ? 'Ayat' : cat === 'mc' ? 'Tahap' : 'Bagian';
    const fallbackTitle = `${categoryMeta.label} · ${unitLabel} ${sequence}`;
    const title =
      typeof parsed.title === 'string' && parsed.title.trim().length > 0
        ? parsed.title.trim()
        : fallbackTitle;
    const updatedAt =
      typeof parsed.updatedAt === 'string' && !Number.isNaN(Date.parse(parsed.updatedAt))
        ? parsed.updatedAt
        : progEntry?.updatedAt ?? null;

    return {
      resume: {
        category: cat,
        contentId: typeof parsed.contentId === 'string' ? parsed.contentId : progEntry?.lastContentId ?? null,
        title,
        categoryLabel: categoryMeta.label,
        sequence,
        completedCount,
        totalCount,
        progressPercent,
        updatedAt,
        isDemo: false,
      },
      malformed: false,
    };
  } catch {
    return { resume: null, malformed: true };
  }
}

function parseQuranLastReadResume(
  raw: string | null
): { resume: ValidatedReadingResume | null; malformed: boolean } {
  if (raw === null || raw.trim() === '') {
    return { resume: null, malformed: false };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<QuranLastReadPosition>;
    if (
      !parsed ||
      typeof parsed.surahNumber !== 'number' ||
      !Number.isFinite(parsed.surahNumber) ||
      parsed.surahNumber < 1 ||
      parsed.surahNumber > 114 ||
      typeof parsed.surahNameLatin !== 'string' ||
      !parsed.surahNameLatin.trim() ||
      typeof parsed.ayahNumber !== 'number' ||
      !Number.isFinite(parsed.ayahNumber) ||
      parsed.ayahNumber < 1
    ) {
      return { resume: null, malformed: true };
    }
    const totalAyahs =
      typeof parsed.totalAyahs === 'number' && Number.isFinite(parsed.totalAyahs) && parsed.totalAyahs > 0
        ? Math.floor(parsed.totalAyahs)
        : Math.floor(parsed.ayahNumber);
    const ayah = Math.min(totalAyahs, Math.floor(parsed.ayahNumber));
    const progressPercent = Math.min(100, Math.round((ayah / totalAyahs) * 100));
    const updatedAt =
      typeof parsed.updatedAt === 'string' && !Number.isNaN(Date.parse(parsed.updatedAt))
        ? parsed.updatedAt
        : null;

    return {
      resume: {
        category: 'quran',
        contentId: `quran_${parsed.surahNumber}_${ayah}`,
        title: `QS. ${parsed.surahNameLatin.trim()} · Ayat ${ayah}`,
        categoryLabel: 'Al-Qur’an',
        sequence: ayah,
        completedCount: ayah,
        totalCount: totalAyahs,
        progressPercent,
        updatedAt,
        quranSurahNumber: Math.floor(parsed.surahNumber),
        isDemo: false,
      },
      malformed: false,
    };
  } catch {
    return { resume: null, malformed: true };
  }
}

function parseBookmarks(
  raw: string | null
): { items: BookmarkItem[]; malformed: boolean } {
  if (raw === null || raw.trim() === '') return { items: [], malformed: false };
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return { items: [], malformed: true };
    const valid = parsed.filter(
      (item): item is BookmarkItem =>
        Boolean(item) &&
        typeof item === 'object' &&
        typeof (item as BookmarkItem).id === 'string' &&
        typeof (item as BookmarkItem).contentId === 'string' &&
        isContentCategory((item as BookmarkItem).category)
    );
    return { items: valid, malformed: false };
  } catch {
    return { items: [], malformed: true };
  }
}

function parseCommunitySummary(
  raw: string | null
): { community: DashboardCommunitySummary | null; malformed: boolean } {
  if (raw === null || raw.trim() === '') {
    return { community: null, malformed: false };
  }
  try {
    const parsed = JSON.parse(raw) as {
      workspaceName?: unknown;
      roleSummary?: unknown;
      officerCount?: unknown;
      nextSchedule?: Partial<TahlilSchedule> | null;
    };
    if (!parsed || typeof parsed.workspaceName !== 'string' || !parsed.workspaceName.trim()) {
      return { community: null, malformed: true };
    }
    const sch = parsed.nextSchedule;
    const validSchedule =
      sch &&
      typeof sch.id === 'string' &&
      typeof sch.title === 'string' &&
      sch.title.trim().length > 0 &&
      typeof sch.dateISO === 'string' &&
      typeof sch.timeLocal === 'string' &&
      typeof sch.location === 'string' &&
      sch.assignments &&
      typeof sch.assignments === 'object'
        ? (sch as TahlilSchedule)
        : null;

    return {
      community: {
        workspaceName: parsed.workspaceName.trim(),
        roleSummary:
          typeof parsed.roleSummary === 'string' && parsed.roleSummary.trim().length > 0
            ? parsed.roleSummary.trim()
            : null,
        officerCount:
          typeof parsed.officerCount === 'number' && Number.isFinite(parsed.officerCount)
            ? Math.max(0, Math.floor(parsed.officerCount))
            : null,
        nextSchedule: validSchedule,
        isDemo: false,
      },
      malformed: false,
    };
  } catch {
    return { community: null, malformed: true };
  }
}

function parseRecentActivities(
  raw: string | null
): { entries: DashboardActivityEntry[]; malformed: boolean } {
  if (raw === null || raw.trim() === '') {
    return { entries: [], malformed: false };
  }
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return { entries: [], malformed: true };
    }
    const validEntries: DashboardActivityEntry[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== 'object') continue;
      const obj = item as Record<string, unknown>;
      // Support both ActivityHistoryRecord shape and generic activity entry shape
      if (
        typeof obj.id === 'string' &&
        typeof obj.title === 'string' &&
        obj.title.trim() &&
        typeof obj.dateISO === 'string'
      ) {
        const ts =
          typeof obj.completedAt === 'string' && !Number.isNaN(Date.parse(obj.completedAt))
            ? obj.completedAt
            : `${obj.dateISO}T${typeof obj.timeLocal === 'string' ? obj.timeLocal : '19:30'}:00`;
        validEntries.push({
          id: obj.id,
          kind: 'schedule',
          title: obj.title.trim(),
          detail: typeof obj.location === 'string' ? obj.location : null,
          statusLabel: obj.status === 'cancelled' ? 'Dibatalkan' : 'Selesai',
          timestamp: ts,
          isDemo: false,
        });
        continue;
      }

      if (
        typeof obj.id === 'string' &&
        typeof obj.title === 'string' &&
        obj.title.trim() &&
        typeof obj.timestamp === 'string' &&
        !Number.isNaN(Date.parse(obj.timestamp))
      ) {
        validEntries.push({
          id: obj.id,
          kind: obj.kind === 'worship' ? 'worship' : obj.kind === 'schedule' ? 'schedule' : 'reading',
          title: obj.title.trim(),
          detail: typeof obj.detail === 'string' && obj.detail.trim() ? obj.detail.trim() : null,
          statusLabel:
            typeof obj.progressLabel === 'string' && obj.progressLabel.trim()
              ? obj.progressLabel.trim()
              : null,
          timestamp: obj.timestamp,
          isDemo: false,
        });
      }
    }
    validEntries.sort((a, b) => Date.parse(b.timestamp) - Date.parse(a.timestamp));
    return { entries: validEntries.slice(0, 5), malformed: false };
  } catch {
    return { entries: [], malformed: true };
  }
}

function selectMoreRecentResume(
  guideResume: ValidatedReadingResume | null,
  quranResume: ValidatedReadingResume | null
): ValidatedReadingResume | null {
  if (!guideResume) return quranResume;
  if (!quranResume) return guideResume;
  const guideMs = guideResume.updatedAt ? Date.parse(guideResume.updatedAt) : 0;
  const quranMs = quranResume.updatedAt ? Date.parse(quranResume.updatedAt) : 0;
  return quranMs > guideMs ? quranResume : guideResume;
}

/**
 * Reads genuine locally persisted user Dashboard data ONLY.
 * Never falls back to PREVIEW_SCHEDULES, PREVIEW_OFFICERS, PREVIEW_ACTIVITY_HISTORY,
 * PREVIEW_INITIAL_BOOKMARKS, PREVIEW_INITIAL_PROGRESS, or hardcoded lastReading.
 */
export function readActualDashboardSnapshot(options?: {
  storage?: KeyValueStorageLike | null;
}): DashboardStorageReadResult {
  const storage = getBrowserStorage(options?.storage);
  const builtinShalawatCount = BUILTIN_SHALAWAT_LIST.length;

  if (!storage) {
    return {
      storageError: options?.storage === null,
      snapshot: {
        continueReading: null,
        bookmarkCount: 0,
        bookmarksIsDemo: false,
        shalawatCount: builtinShalawatCount,
        community: null,
        recentActivities: [],
      },
    };
  }

  let hasMalformedData = false;
  try {
    const progRes = parseReadingProgressMap(storage.getItem(HOME_READING_PROGRESS_KEY));
    if (progRes.malformed) hasMalformedData = true;

    const resumeRes = parseReadingResume(storage.getItem(HOME_READING_RESUME_KEY), progRes.map);
    if (resumeRes.malformed) hasMalformedData = true;

    const quranResumeRes = parseQuranLastReadResume(storage.getItem(QURAN_LAST_READ_KEY));
    if (quranResumeRes.malformed) hasMalformedData = true;

    const bookmarksRes = parseBookmarks(storage.getItem(HOME_BOOKMARKS_KEY));
    if (bookmarksRes.malformed) hasMalformedData = true;

    const communityRes = parseCommunitySummary(storage.getItem(HOME_COMMUNITY_SUMMARY_KEY));
    if (communityRes.malformed) hasMalformedData = true;

    const activityRes = parseRecentActivities(storage.getItem(HOME_RECENT_ACTIVITY_KEY));
    if (activityRes.malformed) hasMalformedData = true;

    let customShalawatCount = 0;
    const rawCustomShalawat = storage.getItem('nashira_custom_shalawat_v1');
    if (rawCustomShalawat) {
      try {
        const parsed = JSON.parse(rawCustomShalawat);
        if (Array.isArray(parsed)) customShalawatCount = parsed.length;
      } catch {
        // Non-fatal custom shalawat parse ignore
      }
    }

    return {
      storageError: hasMalformedData,
      snapshot: {
        continueReading: selectMoreRecentResume(resumeRes.resume, quranResumeRes.resume),
        bookmarkCount: bookmarksRes.items.length,
        bookmarksIsDemo: false,
        shalawatCount: builtinShalawatCount + customShalawatCount,
        community: communityRes.community,
        recentActivities: activityRes.entries,
      },
    };
  } catch {
    return {
      storageError: true,
      snapshot: {
        continueReading: null,
        bookmarkCount: 0,
        bookmarksIsDemo: false,
        shalawatCount: builtinShalawatCount,
        community: null,
        recentActivities: [],
      },
    };
  }
}

/**
 * Isolated read-only DEMO snapshot sourced from previewMockData.ts.
 * NEVER writes to localStorage and NEVER mutates actual user records.
 * Every populated item carries explicit `isDemo: true` for visible DEMO badges.
 */
export function buildDemoDashboardSnapshot(
  actualSnapshot: DashboardUserSnapshot
): DashboardUserSnapshot {
  const yasinProg = PREVIEW_INITIAL_PROGRESS.yasin;
  const demoSchedule = PREVIEW_SCHEDULES[0] ?? null;

  const demoActivities: DashboardActivityEntry[] = PREVIEW_ACTIVITY_HISTORY.slice(0, 3).map(
    (rec: ActivityHistoryRecord) => ({
      id: `demo_${rec.id}`,
      kind: 'schedule',
      title: rec.title,
      detail: rec.location,
      statusLabel: rec.status === 'cancelled' ? 'Dibatalkan' : 'Selesai',
      timestamp: rec.completedAt ?? `${rec.dateISO}T${rec.timeLocal}:00.000Z`,
      isDemo: true,
    })
  );

  return {
    continueReading: {
      category: 'yasin',
      contentId: yasinProg.lastContentId,
      title: 'Surat Yasin · Ayat 1',
      categoryLabel: OFFICER_ROLE_METADATA.yasin.label,
      sequence: 1,
      completedCount: yasinProg.completedCount,
      totalCount: yasinProg.totalCount,
      progressPercent: Math.round((yasinProg.completedCount / yasinProg.totalCount) * 100),
      updatedAt: yasinProg.updatedAt,
      isDemo: true,
    },
    bookmarkCount: PREVIEW_INITIAL_BOOKMARKS.length,
    bookmarksIsDemo: true,
    shalawatCount: actualSnapshot.shalawatCount,
    community: {
      workspaceName: 'Majelis Tahlil RT 17 (Contoh)',
      roleSummary: `${PREVIEW_OFFICERS.filter((o) => o.isActive).length} petugas aktif · Mode Pratinjau`,
      officerCount: PREVIEW_OFFICERS.length,
      nextSchedule: demoSchedule,
      isDemo: true,
    },
    recentActivities: demoActivities,
  };
}
