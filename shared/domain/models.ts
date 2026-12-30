/**
 * NASHIRA Shared Domain Contracts
 * Application ID: com.nashira.fsw
 * Mirrored between Web PWA (TypeScript/IndexedDB) and Android Native (Kotlin/Room/DataStore).
 *
 * Migration Note (OPEN-004): ScheduleAssignments currently binds each OfficerRoleKey
 * to a single AssignmentSlot | null. If OPEN-004 approves multi-officer assignment per role,
 * BackupArchive.schemaVersion must bump from 1 to 2 and migrate slots to AssignmentSlot[].
 */

export const NASHIRA_APP_ID = 'com.nashira.fsw' as const;
export const NASHIRA_VERSION = '1.4.10' as const;

export type OfficerRoleKey = 'mc' | 'yasin' | 'tahlil' | 'doa';

export type ContentCategory = OfficerRoleKey;

export type ContentSectionType =
  | 'quran'
  | 'established_prayer'
  | 'customary_local'
  | 'mc_stage';

export type ValidationCheckState = 'pending' | 'verified' | 'not_applicable';

export type ContentLifecycleStatus =
  | 'draft'
  | 'review_required'
  | 'approved'
  | 'published'
  | 'superseded';

export interface ContentSourceRef {
  name: string | null;
  reference: string | null;
  edition: string | null;
}

export interface ContentValidationState {
  arabic: ValidationCheckState;
  harakat: ValidationCheckState;
  latin: ValidationCheckState;
  translation: ValidationCheckState;
  sequence: 'pending' | 'verified';
  reviewer: string | null;
  reviewedAt: string | null;
}

export interface ContentRecord {
  id: string;
  category: ContentCategory;
  sequence: number;
  title: string;
  sectionType?: ContentSectionType;
  arabic: string | null;
  latin: string | null;
  translation: string | null;
  repeatCount?: number | null;
  audio: {
    uri: string | null;
    reciter: string | null;
    license: string | null;
  } | null;
  notes: string;
  source: ContentSourceRef;
  validation: ContentValidationState;
  status: ContentLifecycleStatus;
  contentVersion: number;
}

export interface Officer {
  id: string;
  displayName: string;
  eligibleRoles: OfficerRoleKey[];
  isActive: boolean;
  notes?: string;
  createdAt: string;
}

export interface AssignmentSlot {
  officerId: string;
  officerNameSnapshot: string;
  mode: 'auto' | 'manual' | 'override';
  overrideReason: string | null;
}

export type ScheduleAssignments = Record<OfficerRoleKey, AssignmentSlot | null>;

export interface TahlilSchedule {
  id: string;
  title: string;
  dateISO: string;
  timeLocal: string;
  location: string;
  notes: string;
  tahlilVersionLabel?: string;
  status: 'scheduled' | 'completed' | 'cancelled';
  assignments: ScheduleAssignments;
  sourceRecordId?: string;
  sourceKind?: 'selametan' | 'manual';
  milestoneKey?: string;
}

export interface RoleRotationQueue {
  role: OfficerRoleKey;
  orderedOfficerIds: string[];
  nextIndex: number;
  skippedOfficerIds?: string[];
}

export interface ActivityHistoryRecord {
  id: string;
  scheduleId: string;
  title: string;
  dateISO: string;
  timeLocal: string;
  location: string;
  status: 'completed' | 'cancelled';
  completedAt: string | null;
  actualRunNotes: string;
  assignmentsSnapshot: ScheduleAssignments;
}

export interface ReadingPosition {
  category: ContentCategory;
  contentId: string;
  sequence: number;
  updatedAt: string;
}

export interface CategoryReadingProgress {
  completedCount: number;
  totalCount: number;
  lastContentId: string | null;
  updatedAt: string | null;
}

export type ReadingProgressMap = Record<ContentCategory, CategoryReadingProgress>;

export interface BookmarkItem {
  id: string;
  category: ContentCategory;
  contentId: string;
  title: string;
  savedAt: string;
}

export type ThemePaletteId =
  | 'nashira-green'
  | 'mint-lavender'
  | 'samudra-blue'
  | 'lavender-violet'
  | 'lime-citrus'
  | 'krem-hangat'
  | 'terracotta-coral'
  | 'rose-quartz'
  | 'slate-monochrome'
  | 'burgundy';

export type ThemeMode = 'light' | 'dark' | 'system';

export type QuranTranslationLanguage = 'ID' | 'EN' | 'MY' | 'FR' | 'DE' | 'TR';

export interface ReadingPreferences {
  showArabic: boolean;
  showLatin: boolean;
  showTranslation: boolean;
  showTafsir?: boolean;
  tajwidEnabled?: boolean;
  isyaratMode?: boolean;
  translationLang?: QuranTranslationLanguage;
  arabicScale: number;
  latinScale: number;
  translationScale: number;
  audioSpeed?: number;
  scrollSpeed?: number;
  autoFollow?: boolean;
  autoScrollEnabled?: boolean;
  keepScreenOn?: boolean;
  elderMode?: boolean;
  qariId?: string;
  showSurahAudioPill?: boolean;
  miniPlayerBehavior?: 'playing-only' | 'always-active' | 'off';
  dynamicWaveformEnabled?: boolean;
}

export interface AppPreferences {
  palette: ThemePaletteId;
  themeMode: ThemeMode;
  dynamicColor: boolean;
  reading: ReadingPreferences;
}

export interface BackupArchive {
  schemaVersion: 1;
  appId: typeof NASHIRA_APP_ID;
  exportedAt: string;
  onboardingCompleted: boolean;
  officers: Officer[];
  schedules: TahlilSchedule[];
  rotationQueues: Record<OfficerRoleKey, RoleRotationQueue>;
  activityHistory: ActivityHistoryRecord[];
  lastReadingPosition: ReadingPosition | null;
  readingProgress: ReadingProgressMap;
  bookmarks: BookmarkItem[];
  preferences: AppPreferences;
  customTahlilTemplates?: unknown[];
  customReadingBlocks?: unknown[];
}

export const OFFICER_ROLE_METADATA: Record<
  OfficerRoleKey,
  { key: OfficerRoleKey; label: string; shortLabel: string; description: string }
> = {
  mc: {
    key: 'mc',
    label: 'Pembawa Acara',
    shortLabel: 'MC',
    description: 'Membuka, memandu transisi antar bagian, dan menutup acara',
  },
  yasin: {
    key: 'yasin',
    label: 'Pembaca Yasin',
    shortLabel: 'Yasin',
    description: 'Memimpin pembacaan Surah Yasin (83 ayat)',
  },
  tahlil: {
    key: 'tahlil',
    label: 'Pembaca Tahlil',
    shortLabel: 'Tahlil',
    description: 'Memimpin rangkaian dzikir dan tahlil yang disepakati',
  },
  doa: {
    key: 'doa',
    label: 'Pembaca Doa',
    shortLabel: 'Doa',
    description: 'Memimpin doa penutup dan doa arwah',
  },
};

export type MajelisStageKey = 'mc' | 'yasin' | 'tahlil' | 'doa';

export interface MajelisSessionConfig {
  id: string;
  title: string;
  hostName: string;
  ahliKuburLine?: string;
  tahlilVersionLabel?: string;
  assignments?: ScheduleAssignments;
  currentStage: MajelisStageKey;
  returnNav: 'komunitas' | 'ibadah';
  returnIbadahTab?: string;
}

