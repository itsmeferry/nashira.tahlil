import {
  NASHIRA_APP_ID,
  OFFICER_ROLE_METADATA,
  type ActivityHistoryRecord,
  type BackupArchive,
  type BookmarkItem,
  type ContentCategory,
  type ContentRecord,
  type Officer,
  type OfficerRoleKey,
  type ReadingPosition,
  type ReadingPreferences,
  type ReadingProgressMap,
  type RoleRotationQueue,
  type TahlilSchedule,
  type ThemeMode,
  type ThemePaletteId,
} from '../../shared/domain/models';
import type { AppLanguageCode } from '../data/languages';
import {
  PREVIEW_ACTIVITY_HISTORY,
  PREVIEW_OFFICERS,
  PREVIEW_ROTATION_QUEUES,
  PREVIEW_SCHEDULES,
} from '../data/previewMockData';
import { PREVIEW_READING_CONTENT } from '../data/readingContent';
import {
  BUILTIN_SHALAWAT_LIST,
  loadCustomShalawat,
  saveCustomShalawat,
  type ShalawatItem,
} from '../data/shalawatData';
import {
  HOME_BOOKMARKS_KEY,
  HOME_COMMUNITY_SUMMARY_KEY,
  HOME_READING_PROGRESS_KEY,
  HOME_READING_RESUME_KEY,
  HOME_RECENT_ACTIVITY_KEY,
  READING_TOTALS_BY_CATEGORY,
} from '../features/dashboard/homeDashboardService';
import {
  hydrateStorageFromIndexedDb,
  idbRemoveItem,
  idbSetItem,
} from './indexedDbService';
import { syncQueuesWithOfficers } from './rotationService';

export const ONBOARDING_COMPLETED_KEY = 'nashira_onboarding_completed_v1';
export const APP_LANGUAGE_KEY = 'nashira.language.v1';
export const READING_PREFS_KEY = 'nashira.reading.prefs.v1';
export const READING_INDICES_KEY = 'nashira.reading.indices.v1';
export const COMMUNITY_WORKSPACES_KEY = 'nashira.community.workspaces.v1';
export const COMMUNITY_OFFICERS_KEY = 'nashira.community.officers.v1';
export const COMMUNITY_SCHEDULES_KEY = 'nashira.community.schedules.v1';
export const COMMUNITY_QUEUES_KEY = 'nashira.community.queues.v1';
export const COMMUNITY_HISTORY_KEY = 'nashira.community.history.v1';
export const NOTIF_READ_IDS_KEY = 'nashira.notifications.read.v1';
export const NOTIF_ARCHIVED_IDS_KEY = 'nashira.notifications.archived.v1';
export const NOTIF_CLEARED_IDS_KEY = 'nashira.notifications.cleared.v1';

export const ALL_PERSISTED_KEYS: readonly string[] = [
  ONBOARDING_COMPLETED_KEY,
  APP_LANGUAGE_KEY,
  READING_PREFS_KEY,
  READING_INDICES_KEY,
  HOME_BOOKMARKS_KEY,
  HOME_READING_RESUME_KEY,
  HOME_READING_PROGRESS_KEY,
  HOME_COMMUNITY_SUMMARY_KEY,
  HOME_RECENT_ACTIVITY_KEY,
  COMMUNITY_WORKSPACES_KEY,
  COMMUNITY_OFFICERS_KEY,
  COMMUNITY_SCHEDULES_KEY,
  COMMUNITY_QUEUES_KEY,
  COMMUNITY_HISTORY_KEY,
  NOTIF_READ_IDS_KEY,
  NOTIF_ARCHIVED_IDS_KEY,
  NOTIF_CLEARED_IDS_KEY,
  'nashira.quran.lastread.v1',
  'nashira.tasbih.state.v1',
  'nashira_custom_shalawat_v1',
  'nashira.tahlil.customTemplates.v1',
  'nashira.tahlil.customBlocks.v1',
  'nashira.tahlil.activeVersion.v1',
  'nashira.tahlil.versionProgress.v1',
  'nashira.beranda.menuUtamaConfig.v1',
  'nashira.prayer.widgetPrefs.v1',
  'nashira.ibadah.dailyMutabaah.v1',
  'nashira.ahlikubur.list.v1',
  'nashira.selametan.h1.reminders.v1',
  'nashira-khatam-fasting-v1',
  'nashira-mutabaah-v1',
];

export const MENU_UTAMA_CONFIG_KEY = 'nashira.beranda.menuUtamaConfig.v1';

export interface MenuUtamaConfig {
  itemIds: string[];
  columns: 2 | 3 | 4;
  cardStyle: 'expressive' | 'compact';
}

export const DEFAULT_MENU_UTAMA_ITEM_IDS: readonly string[] = [
  'quran',
  'yasin',
  'tahlil',
  'dzikir-doa',
  'wirid',
  'shalawat',
  'maulid',
  'zakat-calc',
  'kalender',
];

export const DEFAULT_MENU_UTAMA_CONFIG: MenuUtamaConfig = {
  itemIds: [...DEFAULT_MENU_UTAMA_ITEM_IDS],
  columns: 3,
  cardStyle: 'expressive',
};

export interface CommunityWorkspace {
  id: string;
  name: string;
  description: string;
  isSample?: boolean;
  createdAt: string;
}

export interface CommunityWorkspaceStore {
  activeWorkspaceId: string | null;
  workspaces: CommunityWorkspace[];
}

export const DEFAULT_READING_PREFS: ReadingPreferences = {
  showArabic: true,
  showLatin: true,
  showTranslation: true,
  elderMode: false,
  arabicScale: 1,
  latinScale: 1,
  translationScale: 1,
  audioSpeed: 1,
  scrollSpeed: 1,
  autoFollow: true,
  autoScrollEnabled: false,
  keepScreenOn: true,
  qariId: 'ar.alafasy',
  showSurahAudioPill: true,
  miniPlayerBehavior: 'playing-only',
  dynamicWaveformEnabled: true,
};

export const DEFAULT_READING_INDICES: Record<ContentCategory, number> = {
  mc: 0,
  yasin: 0,
  tahlil: 0,
  doa: 0,
};

export function createEmptyRotationQueues(): Record<OfficerRoleKey, RoleRotationQueue> {
  return {
    mc: { role: 'mc', orderedOfficerIds: [], nextIndex: 0 },
    yasin: { role: 'yasin', orderedOfficerIds: [], nextIndex: 0 },
    tahlil: { role: 'tahlil', orderedOfficerIds: [], nextIndex: 0 },
    doa: { role: 'doa', orderedOfficerIds: [], nextIndex: 0 },
  };
}

export function createInitialReadingProgress(): ReadingProgressMap {
  return {
    mc: { completedCount: 0, totalCount: PREVIEW_READING_CONTENT.mc.length, lastContentId: null, updatedAt: null },
    yasin: { completedCount: 0, totalCount: PREVIEW_READING_CONTENT.yasin.length, lastContentId: null, updatedAt: null },
    tahlil: { completedCount: 0, totalCount: PREVIEW_READING_CONTENT.tahlil.length, lastContentId: null, updatedAt: null },
    doa: { completedCount: 0, totalCount: PREVIEW_READING_CONTENT.doa.length, lastContentId: null, updatedAt: null },
  };
}

function safeReadJson<T>(key: string, fallback: T): T {
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  const serialized = JSON.stringify(value);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      // Ignore storage quota restrictions
    }
    void idbSetItem(key, serialized);
  }
}

function safeWriteRaw(key: string, value: string): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(key, value);
    } catch {
      // Ignore storage quota restrictions
    }
    void idbSetItem(key, value);
  }
}

function safeRemoveKey(key: string): void {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.removeItem(key);
    } catch {
      // Ignore storage errors
    }
    void idbRemoveItem(key);
  }
}

export async function hydrateAppStorageFromIndexedDb(): Promise<string[]> {
  return hydrateStorageFromIndexedDb(ALL_PERSISTED_KEYS);
}

export function loadOnboardingCompleted(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(ONBOARDING_COMPLETED_KEY) === 'true';
  } catch {
    return false;
  }
}

export function saveOnboardingCompleted(completed: boolean): void {
  safeWriteRaw(ONBOARDING_COMPLETED_KEY, completed ? 'true' : 'false');
}

export function loadStoredLanguage(): AppLanguageCode {
  if (typeof window === 'undefined') return 'ID';
  try {
    const raw = window.localStorage.getItem(APP_LANGUAGE_KEY);
    if (
      raw === 'ID' ||
      raw === 'EN' ||
      raw === 'MS' ||
      raw === 'JV' ||
      raw === 'SU' ||
      raw === 'MA' ||
      raw === 'MI' ||
      raw === 'BJ' ||
      raw === 'BA' ||
      raw === 'BT' ||
      raw === 'SA' ||
      raw === 'BU'
    ) {
      return raw;
    }
  } catch {
    // Ignore storage errors
  }
  return 'ID';
}

export function saveStoredLanguage(code: AppLanguageCode): void {
  safeWriteRaw(APP_LANGUAGE_KEY, code);
}

export function loadReadingPreferences(): ReadingPreferences {
  const saved = safeReadJson<Partial<ReadingPreferences> | null>(READING_PREFS_KEY, null);
  if (!saved || typeof saved !== 'object') return DEFAULT_READING_PREFS;
  return { ...DEFAULT_READING_PREFS, ...saved };
}

export function saveReadingPreferences(prefs: ReadingPreferences): void {
  safeWriteJson(READING_PREFS_KEY, prefs);
}

export function loadReadingIndices(): Record<ContentCategory, number> {
  const saved = safeReadJson<Partial<Record<ContentCategory, number>> | null>(READING_INDICES_KEY, null);
  if (!saved || typeof saved !== 'object') return { ...DEFAULT_READING_INDICES };
  return {
    mc: typeof saved.mc === 'number' && saved.mc >= 0 ? saved.mc : 0,
    yasin: typeof saved.yasin === 'number' && saved.yasin >= 0 ? saved.yasin : 0,
    tahlil: typeof saved.tahlil === 'number' && saved.tahlil >= 0 ? saved.tahlil : 0,
    doa: typeof saved.doa === 'number' && saved.doa >= 0 ? saved.doa : 0,
  };
}

export function saveReadingIndices(indices: Record<ContentCategory, number>): void {
  safeWriteJson(READING_INDICES_KEY, indices);
}

export function loadBookmarks(): BookmarkItem[] {
  const parsed = safeReadJson<unknown>(HOME_BOOKMARKS_KEY, []);
  return Array.isArray(parsed) ? (parsed as BookmarkItem[]) : [];
}

export function saveBookmarks(items: BookmarkItem[]): void {
  safeWriteJson(HOME_BOOKMARKS_KEY, items);
}

export function loadLastReadingPosition(): ReadingPosition | null {
  const parsed = safeReadJson<ReadingPosition | null>(HOME_READING_RESUME_KEY, null);
  if (!parsed || typeof parsed !== 'object' || !parsed.category) return null;
  return parsed;
}

export function saveLastReadingPosition(pos: ReadingPosition | null): void {
  if (!pos) {
    safeRemoveKey(HOME_READING_RESUME_KEY);
    return;
  }
  const cat = pos.category;
  const list = PREVIEW_READING_CONTENT[cat];
  const matched = list.find((item) => item.id === pos.contentId) ?? list[pos.sequence - 1];
  safeWriteJson(HOME_READING_RESUME_KEY, {
    ...pos,
    title: matched?.title ?? `${OFFICER_ROLE_METADATA[cat].label} · Bagian ${pos.sequence}`,
  });
}

export function loadReadingProgressMap(): ReadingProgressMap {
  const parsed = safeReadJson<Partial<ReadingProgressMap> | null>(HOME_READING_PROGRESS_KEY, null);
  const initial = createInitialReadingProgress();
  if (!parsed || typeof parsed !== 'object') return initial;
  for (const cat of ['mc', 'yasin', 'tahlil', 'doa'] as const) {
    if (parsed[cat]) {
      initial[cat] = { ...initial[cat], ...parsed[cat] };
    }
  }
  return initial;
}

export function saveReadingProgressMap(map: ReadingProgressMap): void {
  safeWriteJson(HOME_READING_PROGRESS_KEY, map);
}

export function persistReadingProgressUpdate(
  category: ContentCategory,
  nextIndex: number,
  record?: ContentRecord
): void {
  const nowIso = new Date().toISOString();
  const list = PREVIEW_READING_CONTENT[category];
  const target = record ?? list[nextIndex];
  const sequence = target?.sequence ?? nextIndex + 1;
  const contentId = target?.id ?? `${category}_${String(sequence).padStart(3, '0')}`;

  const positionPayload = {
    category,
    contentId,
    sequence,
    title: target?.title ?? `${OFFICER_ROLE_METADATA[category].label} · Bagian ${sequence}`,
    updatedAt: nowIso,
  };
  safeWriteJson(HOME_READING_RESUME_KEY, positionPayload);

  const progressMap = loadReadingProgressMap();
  const totalCount = READING_TOTALS_BY_CATEGORY[category];
  const prevCompleted = progressMap[category]?.completedCount ?? 0;
  progressMap[category] = {
    completedCount: Math.max(prevCompleted, Math.min(totalCount, sequence)),
    totalCount,
    lastContentId: contentId,
    updatedAt: nowIso,
  };
  safeWriteJson(HOME_READING_PROGRESS_KEY, progressMap);

  appendActivityLogEntry({
    id: `act_read_${category}_${Date.now()}`,
    kind: 'reading',
    title: target?.title ?? OFFICER_ROLE_METADATA[category].label,
    detail: OFFICER_ROLE_METADATA[category].label,
    progressLabel: `Bagian ${sequence} dari ${totalCount}`,
    timestamp: nowIso,
  });
}

export interface StoredActivityEntry {
  id: string;
  kind: 'reading' | 'worship' | 'schedule';
  title: string;
  detail?: string;
  progressLabel?: string;
  timestamp: string;
}

export function appendActivityLogEntry(entry: StoredActivityEntry): void {
  const existing = safeReadJson<StoredActivityEntry[]>(HOME_RECENT_ACTIVITY_KEY, []);
  const list = Array.isArray(existing) ? existing : [];
  const next = [entry, ...list.filter((e) => e.id !== entry.id)].slice(0, 20);
  safeWriteJson(HOME_RECENT_ACTIVITY_KEY, next);
}

export function loadWorkspaceStore(): CommunityWorkspaceStore {
  const saved = safeReadJson<CommunityWorkspaceStore | null>(COMMUNITY_WORKSPACES_KEY, null);
  if (saved && Array.isArray(saved.workspaces)) {
    return saved;
  }
  return { activeWorkspaceId: null, workspaces: [] };
}

export function saveWorkspaceStore(store: CommunityWorkspaceStore): void {
  safeWriteJson(COMMUNITY_WORKSPACES_KEY, store);
}

export function loadCommunityOfficers(): Officer[] {
  const saved = safeReadJson<unknown>(COMMUNITY_OFFICERS_KEY, []);
  return Array.isArray(saved) ? (saved as Officer[]) : [];
}

export function saveCommunityOfficers(officers: Officer[]): void {
  safeWriteJson(COMMUNITY_OFFICERS_KEY, officers);
}

export function loadCommunitySchedules(): TahlilSchedule[] {
  const saved = safeReadJson<unknown>(COMMUNITY_SCHEDULES_KEY, []);
  return Array.isArray(saved) ? (saved as TahlilSchedule[]) : [];
}

export function saveCommunitySchedules(schedules: TahlilSchedule[]): void {
  safeWriteJson(COMMUNITY_SCHEDULES_KEY, schedules);
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent('nashira-community-schedules-updated'));
  }
}

export function loadCommunityQueues(): Record<OfficerRoleKey, RoleRotationQueue> {
  const saved = safeReadJson<Partial<Record<OfficerRoleKey, RoleRotationQueue>> | null>(
    COMMUNITY_QUEUES_KEY,
    null
  );
  const empty = createEmptyRotationQueues();
  if (!saved || typeof saved !== 'object') return empty;
  return {
    mc: saved.mc ?? empty.mc,
    yasin: saved.yasin ?? empty.yasin,
    tahlil: saved.tahlil ?? empty.tahlil,
    doa: saved.doa ?? empty.doa,
  };
}

export function saveCommunityQueues(queues: Record<OfficerRoleKey, RoleRotationQueue>): void {
  safeWriteJson(COMMUNITY_QUEUES_KEY, queues);
}

export function loadCommunityHistory(): ActivityHistoryRecord[] {
  const saved = safeReadJson<unknown>(COMMUNITY_HISTORY_KEY, []);
  return Array.isArray(saved) ? (saved as ActivityHistoryRecord[]) : [];
}

export function saveCommunityHistory(history: ActivityHistoryRecord[]): void {
  safeWriteJson(COMMUNITY_HISTORY_KEY, history);
}

export function syncCommunitySummaryStorage(
  workspace: CommunityWorkspace | null,
  officers: Officer[],
  schedules: TahlilSchedule[]
): void {
  if (typeof window === 'undefined') return;
  if (!workspace && officers.length === 0 && schedules.length === 0) {
    safeRemoveKey(HOME_COMMUNITY_SUMMARY_KEY);
    return;
  }

  const upcoming = schedules
    .filter((s) => s.status === 'scheduled')
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO))[0] ?? null;

  const activeOfficers = officers.filter((o) => o.isActive).length;
  safeWriteJson(HOME_COMMUNITY_SUMMARY_KEY, {
    workspaceName: workspace?.name ?? 'Majelis Warga',
    roleSummary: `${activeOfficers} petugas aktif · ${schedules.filter((s) => s.status === 'scheduled').length} jadwal mendatang`,
    officerCount: officers.length,
    nextSchedule: upcoming,
  });
}

export function buildSampleCommunityData(): {
  workspace: CommunityWorkspace;
  officers: Officer[];
  schedules: TahlilSchedule[];
  queues: Record<OfficerRoleKey, RoleRotationQueue>;
  history: ActivityHistoryRecord[];
} {
  return {
    workspace: {
      id: 'ws_rt17_sample',
      name: 'Majelis Tahlil RT 17 (Contoh)',
      description: 'Ruang latihan pengelolaan jadwal pertemuan & rotasi 4 peran petugas.',
      isSample: true,
      createdAt: new Date().toISOString(),
    },
    officers: PREVIEW_OFFICERS.map((o) => ({ ...o, eligibleRoles: [...o.eligibleRoles] })),
    schedules: PREVIEW_SCHEDULES.map((s) => ({
      ...s,
      assignments: { ...s.assignments },
    })),
    queues: {
      mc: { ...PREVIEW_ROTATION_QUEUES.mc, orderedOfficerIds: [...PREVIEW_ROTATION_QUEUES.mc.orderedOfficerIds] },
      yasin: { ...PREVIEW_ROTATION_QUEUES.yasin, orderedOfficerIds: [...PREVIEW_ROTATION_QUEUES.yasin.orderedOfficerIds] },
      tahlil: { ...PREVIEW_ROTATION_QUEUES.tahlil, orderedOfficerIds: [...PREVIEW_ROTATION_QUEUES.tahlil.orderedOfficerIds] },
      doa: { ...PREVIEW_ROTATION_QUEUES.doa, orderedOfficerIds: [...PREVIEW_ROTATION_QUEUES.doa.orderedOfficerIds] },
    },
    history: PREVIEW_ACTIVITY_HISTORY.map((h) => ({ ...h })),
  };
}

export function loadMergedShalawatList(): ShalawatItem[] {
  return [...BUILTIN_SHALAWAT_LIST, ...loadCustomShalawat()];
}

export function persistCustomShalawatItems(customOnly: ShalawatItem[]): void {
  saveCustomShalawat(customOnly);
  if (typeof window !== 'undefined') {
    void idbSetItem('nashira_custom_shalawat_v1', JSON.stringify(customOnly));
  }
}

export function loadStringArrayStorage(key: string): string[] {
  const parsed = safeReadJson<unknown>(key, []);
  return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
}

export function saveStringArrayStorage(key: string, items: string[]): void {
  safeWriteJson(key, items);
}

export function loadMenuUtamaConfig(): MenuUtamaConfig {
  const saved = safeReadJson<Partial<MenuUtamaConfig> | null>(MENU_UTAMA_CONFIG_KEY, null);
  if (!saved || typeof saved !== 'object') {
    return {
      ...DEFAULT_MENU_UTAMA_CONFIG,
      itemIds: [...DEFAULT_MENU_UTAMA_ITEM_IDS],
    };
  }
  const normalizedIds = Array.isArray(saved.itemIds)
    ? saved.itemIds
        .filter((id): id is string => typeof id === 'string' && id.trim().length > 0)
        .map((id) => (id === 'zakat' ? 'zakat-calc' : id))
    : [];
  const columns = saved.columns === 2 || saved.columns === 3 || saved.columns === 4 ? saved.columns : 3;
  const cardStyle = saved.cardStyle === 'compact' || saved.cardStyle === 'expressive' ? saved.cardStyle : 'expressive';
  return {
    itemIds: normalizedIds.length > 0 ? Array.from(new Set(normalizedIds)) : [...DEFAULT_MENU_UTAMA_ITEM_IDS],
    columns,
    cardStyle,
  };
}

export function saveMenuUtamaConfig(config: MenuUtamaConfig): void {
  safeWriteJson(MENU_UTAMA_CONFIG_KEY, config);
}

export function buildBackupArchivePayload(params: {
  onboardingCompleted?: boolean;
  officers: Officer[];
  schedules: TahlilSchedule[];
  queues: Record<OfficerRoleKey, RoleRotationQueue>;
  history: ActivityHistoryRecord[];
  bookmarks: BookmarkItem[];
  palette: ThemePaletteId;
  mode: ThemeMode;
  dynamicColor: boolean;
  readingPrefs: ReadingPreferences;
}): BackupArchive {
  return {
    schemaVersion: 1,
    appId: NASHIRA_APP_ID,
    exportedAt: new Date().toISOString(),
    onboardingCompleted: params.onboardingCompleted ?? loadOnboardingCompleted(),
    officers: params.officers,
    schedules: params.schedules,
    rotationQueues: params.queues,
    activityHistory: params.history,
    lastReadingPosition: loadLastReadingPosition(),
    readingProgress: loadReadingProgressMap(),
    bookmarks: params.bookmarks,
    preferences: {
      palette: params.palette,
      themeMode: params.mode,
      dynamicColor: params.dynamicColor,
      reading: params.readingPrefs,
    },
    customTahlilTemplates: safeReadJson<unknown[]>('nashira.tahlil.customTemplates.v1', []),
    customReadingBlocks: safeReadJson<unknown[]>('nashira.tahlil.customBlocks.v1', []),
  };
}

export type BackupImportPolicy = 'merge' | 'replace';

export interface ParsedBackupPreview {
  archive: BackupArchive;
  exportedAt: string;
  schemaVersion: number;
  officersCount: number;
  schedulesCount: number;
  historyCount: number;
  bookmarksCount: number;
}

export function parseAndValidateBackupArchive(
  rawJson: string
): { ok: true; preview: ParsedBackupPreview } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(rawJson) as Partial<BackupArchive>;
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Struktur berkas JSON tidak valid.' };
    }
    if (parsed.schemaVersion !== 1 || parsed.appId !== NASHIRA_APP_ID) {
      return {
        ok: false,
        error: 'Berkas bukan cadangan resmi NASHIRA (memerlukan schemaVersion: 1 dan appId resmi).',
      };
    }
    if (typeof parsed.exportedAt !== 'string' || Number.isNaN(Date.parse(parsed.exportedAt))) {
      return {
        ok: false,
        error: 'Tanggal pembuatan cadangan (exportedAt) tidak valid atau hilang.',
      };
    }
    if (
      !Array.isArray(parsed.officers) ||
      !Array.isArray(parsed.schedules) ||
      !Array.isArray(parsed.activityHistory) ||
      !Array.isArray(parsed.bookmarks)
    ) {
      return {
        ok: false,
        error: 'Struktur koleksi cadangan (petugas/jadwal/riwayat/markah) tidak lengkap.',
      };
    }
    const q = parsed.rotationQueues as Partial<Record<OfficerRoleKey, RoleRotationQueue>> | undefined;
    if (!q || !q.mc || !q.yasin || !q.tahlil || !q.doa) {
      return {
        ok: false,
        error: 'Data antrean rotasi 4 peran tidak lengkap.',
      };
    }
    if (!parsed.preferences || !parsed.preferences.reading) {
      return {
        ok: false,
        error: 'Data preferensi tema atau bacaan pada berkas cadangan tidak lengkap.',
      };
    }

    const archive = parsed as BackupArchive;
    return {
      ok: true,
      preview: {
        archive,
        exportedAt: archive.exportedAt,
        schemaVersion: archive.schemaVersion,
        officersCount: archive.officers.length,
        schedulesCount: archive.schedules.length,
        historyCount: archive.activityHistory.length,
        bookmarksCount: archive.bookmarks.length,
      },
    };
  } catch {
    return {
      ok: false,
      error: 'Gagal membaca berkas JSON cadangan. Pastikan file valid dan tidak rusak.',
    };
  }
}

export function mergeOrReplaceBackupArchive(
  current: {
    onboardingCompleted: boolean;
    officers: Officer[];
    schedules: TahlilSchedule[];
    queues: Record<OfficerRoleKey, RoleRotationQueue>;
    history: ActivityHistoryRecord[];
    bookmarks: BookmarkItem[];
    lastReadingPosition: ReadingPosition | null;
    readingProgress: ReadingProgressMap;
  },
  archive: BackupArchive,
  policy: BackupImportPolicy
): {
  onboardingCompleted: boolean;
  officers: Officer[];
  schedules: TahlilSchedule[];
  queues: Record<OfficerRoleKey, RoleRotationQueue>;
  history: ActivityHistoryRecord[];
  bookmarks: BookmarkItem[];
  lastReadingPosition: ReadingPosition | null;
  readingProgress: ReadingProgressMap;
} {
  if (policy === 'replace') {
    if (Array.isArray(archive.customTahlilTemplates)) {
      safeWriteJson('nashira.tahlil.customTemplates.v1', archive.customTahlilTemplates);
    }
    if (Array.isArray(archive.customReadingBlocks)) {
      safeWriteJson('nashira.tahlil.customBlocks.v1', archive.customReadingBlocks);
    }
    const officers = archive.officers.map((o) => ({ ...o, eligibleRoles: [...o.eligibleRoles] }));
    const queues = syncQueuesWithOfficers(officers, archive.rotationQueues);
    return {
      onboardingCompleted: archive.onboardingCompleted,
      officers,
      schedules: archive.schedules,
      queues,
      history: archive.activityHistory,
      bookmarks: archive.bookmarks,
      lastReadingPosition: archive.lastReadingPosition,
      readingProgress: archive.readingProgress,
    };
  }

  // Merge policy: preserve existing records and append/merge non-colliding entries by id / contentId
  const officerMap = new Map<string, Officer>();
  for (const off of current.officers) officerMap.set(off.id, off);
  for (const off of archive.officers) {
    if (!officerMap.has(off.id)) {
      officerMap.set(off.id, off);
    }
  }
  const mergedOfficers = Array.from(officerMap.values());

  const scheduleMap = new Map<string, TahlilSchedule>();
  for (const sch of current.schedules) scheduleMap.set(sch.id, sch);
  for (const sch of archive.schedules) {
    if (!scheduleMap.has(sch.id)) {
      scheduleMap.set(sch.id, sch);
    }
  }
  const mergedSchedules = Array.from(scheduleMap.values());

  const historyMap = new Map<string, ActivityHistoryRecord>();
  for (const h of current.history) historyMap.set(h.id, h);
  for (const h of archive.activityHistory) {
    if (!historyMap.has(h.id)) {
      historyMap.set(h.id, h);
    }
  }
  const mergedHistory = Array.from(historyMap.values());

  const bookmarkMap = new Map<string, BookmarkItem>();
  for (const b of current.bookmarks) bookmarkMap.set(b.contentId, b);
  for (const b of archive.bookmarks) {
    if (!bookmarkMap.has(b.contentId)) {
      bookmarkMap.set(b.contentId, b);
    }
  }
  const mergedBookmarks = Array.from(bookmarkMap.values());

  // Merge queues preserving existing order and integrating new officer IDs
  const baseQueues = createEmptyRotationQueues();
  for (const role of ['mc', 'yasin', 'tahlil', 'doa'] as const) {
    const curQ = current.queues[role];
    const incQ = archive.rotationQueues[role];
    const mergedOrder = Array.from(
      new Set([...(curQ?.orderedOfficerIds ?? []), ...(incQ?.orderedOfficerIds ?? [])])
    );
    const mergedSkipped = Array.from(
      new Set([...(curQ?.skippedOfficerIds ?? []), ...(incQ?.skippedOfficerIds ?? [])])
    );
    baseQueues[role] = {
      role,
      orderedOfficerIds: mergedOrder,
      nextIndex: curQ?.nextIndex ?? incQ?.nextIndex ?? 0,
      ...(mergedSkipped.length > 0 ? { skippedOfficerIds: mergedSkipped } : {}),
    };
  }
  const mergedQueues = syncQueuesWithOfficers(mergedOfficers, baseQueues);

  const mergedProgress = createInitialReadingProgress();
  for (const cat of ['mc', 'yasin', 'tahlil', 'doa'] as const) {
    const curP = current.readingProgress[cat];
    const incP = archive.readingProgress[cat];
    const pickIncoming = (incP?.completedCount ?? 0) > (curP?.completedCount ?? 0);
    mergedProgress[cat] = {
      completedCount: Math.max(curP?.completedCount ?? 0, incP?.completedCount ?? 0),
      totalCount: curP?.totalCount ?? incP?.totalCount ?? mergedProgress[cat].totalCount,
      lastContentId: pickIncoming ? incP?.lastContentId ?? curP?.lastContentId ?? null : curP?.lastContentId ?? incP?.lastContentId ?? null,
      updatedAt: pickIncoming ? incP?.updatedAt ?? curP?.updatedAt ?? null : curP?.updatedAt ?? incP?.updatedAt ?? null,
    };
  }

  const mergedLastPos =
    current.lastReadingPosition && archive.lastReadingPosition
      ? Date.parse(archive.lastReadingPosition.updatedAt) > Date.parse(current.lastReadingPosition.updatedAt)
        ? archive.lastReadingPosition
        : current.lastReadingPosition
      : current.lastReadingPosition ?? archive.lastReadingPosition;

  const existingTpls = safeReadJson<Array<{ id?: string }>>('nashira.tahlil.customTemplates.v1', []);
  const incomingTpls = Array.isArray(archive.customTahlilTemplates)
    ? (archive.customTahlilTemplates as Array<{ id?: string }>)
    : [];
  if (incomingTpls.length > 0) {
    const tplIds = new Set(existingTpls.map((t) => t.id));
    const mergedTpls = [...existingTpls, ...incomingTpls.filter((t) => t.id && !tplIds.has(t.id))];
    safeWriteJson('nashira.tahlil.customTemplates.v1', mergedTpls);
  }
  const existingBlks = safeReadJson<Array<{ id?: string }>>('nashira.tahlil.customBlocks.v1', []);
  const incomingBlks = Array.isArray(archive.customReadingBlocks)
    ? (archive.customReadingBlocks as Array<{ id?: string }>)
    : [];
  if (incomingBlks.length > 0) {
    const blkIds = new Set(existingBlks.map((b) => b.id));
    const mergedBlks = [...existingBlks, ...incomingBlks.filter((b) => b.id && !blkIds.has(b.id))];
    safeWriteJson('nashira.tahlil.customBlocks.v1', mergedBlks);
  }

  return {
    onboardingCompleted: current.onboardingCompleted || archive.onboardingCompleted,
    officers: mergedOfficers,
    schedules: mergedSchedules,
    queues: mergedQueues,
    history: mergedHistory,
    bookmarks: mergedBookmarks,
    lastReadingPosition: mergedLastPos,
    readingProgress: mergedProgress,
  };
}

