import { Suspense, lazy, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Check, ChevronDown, Moon, Sun, Volume2, X } from 'lucide-react';
import {
  NASHIRA_APP_ID,
  type ActivityHistoryRecord,
  type BookmarkItem,
  type ContentCategory,
  type ContentRecord,
  type Officer,
  type OfficerRoleKey,
  type ReadingPosition,
  type ReadingPreferences,
  type RoleRotationQueue,
  type TahlilSchedule,
} from '../shared/domain/models';
import { Android17ProgressBar } from './components/Android17Controls';
import { ApkUpdateModal } from './components/ApkUpdateModal';
import { NashiraShell, type NavTab } from './components/NashiraShell';
import {
  NotificationCenterModal,
  buildNotificationFeed,
  filterClearedNotifications,
  mergeClearedNotificationIds,
  type NotificationFeedItem,
} from './components/NotificationCenterModal';
import { OfflineIndicator } from './components/PWAInstallBanner';
import {
  SplashAndOnboardingModal,
  type IntroStage,
} from './components/SplashAndOnboardingModal';
import { useAppStrings } from './data/i18n';
import {
  PRIMARY_LANGUAGES,
  getLanguageOption,
  type AppLanguageCode,
} from './data/languages';
import {
  PREVIEW_ACTIVITY_HISTORY,
  PREVIEW_INITIAL_BOOKMARKS,
  PREVIEW_OFFICERS,
  PREVIEW_ROTATION_QUEUES,
  PREVIEW_SCHEDULES,
} from './data/previewMockData';
import {
  BUILTIN_SHALAWAT_LIST,
  loadCustomShalawat,
  saveCustomShalawat,
  type ShalawatItem,
} from './data/shalawatData';
import { useNashiraTheme } from './design-system/themeEngine';
import type { PetugasSubView } from './features/officers/PetugasView';
import type { ReadingSubView } from './features/reading/BacaanHub';
import type { JadwalSubView } from './features/schedule/JadwalView';
import type { LainnyaSubView } from './features/settings/LainnyaView';
import { useApkUpdater } from './hooks/useApkUpdater';
import { usePrayerTracker } from './hooks/usePrayerTracker';
import {
  dispatchPrayerNotification,
  stopAdzanAudioPreview,
  type InAppPrayerBannerDetail,
} from './services/prayerNotificationService';

const READ_NOTIFS_STORAGE_KEY = 'nashira_read_notifications_v1';
const CLEARED_NOTIFS_STORAGE_KEY = 'nashira_cleared_notifications_v1';
const ONBOARDING_COMPLETED_KEY = 'nashira_onboarding_completed_v1';
const READING_PREFS_STORAGE_KEY = 'nashira_reading_prefs_v1';
const NOTIF_PROMPTED_KEY = 'nashira_notif_prompted_v1';
const OFFICERS_STORAGE_KEY = 'nashira_officers_v1';
const SCHEDULES_STORAGE_KEY = 'nashira_schedules_v1';
const HISTORY_STORAGE_KEY = 'nashira_activity_history_v1';
const QUEUES_STORAGE_KEY = 'nashira_rotation_queues_v1';
const BOOKMARKS_STORAGE_KEY = 'nashira_bookmarks_v1';
const READING_INDICES_STORAGE_KEY = 'nashira_reading_indices_v1';
const LAST_READING_STORAGE_KEY = 'nashira_last_reading_v1';

function loadJsonStorage<T>(key: string, fallback: T): T {
  try {
    if (typeof window === 'undefined') return fallback;
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function saveJsonStorage(key: string, value: unknown): void {
  try {
    if (typeof window !== 'undefined') {
      window.localStorage.setItem(key, JSON.stringify(value));
    }
  } catch {
    // Ignore storage quota / restriction
  }
}

const BerandaView = lazy(() =>
  import('./features/dashboard/BerandaView').then((m) => ({ default: m.BerandaView }))
);
const BacaanHub = lazy(() =>
  import('./features/reading/BacaanHub').then((m) => ({ default: m.BacaanHub }))
);
const JadwalView = lazy(() =>
  import('./features/schedule/JadwalView').then((m) => ({ default: m.JadwalView }))
);
const PetugasView = lazy(() =>
  import('./features/officers/PetugasView').then((m) => ({ default: m.PetugasView }))
);
const LainnyaView = lazy(() =>
  import('./features/settings/LainnyaView').then((m) => ({ default: m.LainnyaView }))
);

const DEFAULT_READING_PREFS: ReadingPreferences = {
  showArabic: true,
  showLatin: true,
  showTranslation: true,
  arabicScale: 1,
  latinScale: 1,
  translationScale: 1,
  audioSpeed: 1,
  qariId: 'ar.alafasy',
  scrollSpeed: 1,
  autoFollow: true,
  autoScrollEnabled: false,
};

export default function App() {
  const {
    palette,
    setPalette,
    mode,
    setMode,
    dynamicColor,
    setDynamicColor,
    systemDynamicColorAvailable,
    resolvedDark,
  } = useNashiraTheme();

  const prayerTracker = usePrayerTracker();
  const apkUpdater = useApkUpdater();

  const [activeTab, setActiveTab] = useState<NavTab>('beranda');
  const [prayerReminderModalOpen, setPrayerReminderModalOpen] = useState(false);
  const [notificationCenterOpen, setNotificationCenterOpen] = useState(false);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    try {
      const raw =
        typeof window !== 'undefined'
          ? window.localStorage.getItem(READ_NOTIFS_STORAGE_KEY)
          : null;
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });
  const [clearedNotificationIds, setClearedNotificationIds] = useState<string[]>(() => {
    try {
      const raw =
        typeof window !== 'undefined'
          ? window.localStorage.getItem(CLEARED_NOTIFS_STORAGE_KEY)
          : null;
      const parsed = raw ? (JSON.parse(raw) as unknown) : [];
      return Array.isArray(parsed) ? (parsed as string[]) : [];
    } catch {
      return [];
    }
  });
  const [appLanguage, setAppLanguage] = useState<AppLanguageCode>(() => {
    try {
      const saved =
        typeof window !== 'undefined'
          ? window.localStorage.getItem('nashira_language')
          : null;
      if (saved) return saved as AppLanguageCode;
    } catch {
      // Ignore storage access restriction
    }
    return 'ID';
  });

  const t = useAppStrings(appLanguage);
  const [homeLangMenuOpen, setHomeLangMenuOpen] = useState(false);

  const handleChangeLanguage = (code: AppLanguageCode) => {
    setAppLanguage(code);
    setHomeLangMenuOpen(false);
    try {
      window.localStorage.setItem('nashira_language', code);
    } catch {
      // Ignore storage access restriction
    }
  };

  const [introState, setIntroState] = useState<{
    stage: IntroStage | null;
    autoAdvance: boolean;
  }>(() => {
    try {
      if (
        typeof window !== 'undefined' &&
        window.localStorage.getItem(ONBOARDING_COMPLETED_KEY) === '1'
      ) {
        return { stage: null, autoAdvance: false };
      }
    } catch {
      // Ignore storage access restriction
    }
    return { stage: 0, autoAdvance: true };
  });

  const closeIntroOverlay = () => {
    try {
      window.localStorage.setItem(ONBOARDING_COMPLETED_KEY, '1');
    } catch {
      // Ignore storage access restriction
    }
    setIntroState({ stage: null, autoAdvance: false });
    if (prayerTracker.notificationPermission === 'default') {
      void prayerTracker.requestNotificationPermission();
    }
  };

  // Nested sub-views across all 5 primary navigation hubs
  const [readingSubView, setReadingSubView] = useState<ReadingSubView>({ type: 'role-select' });
  const [jadwalSubView, setJadwalSubView] = useState<JadwalSubView>({ type: 'calendar' });
  const [petugasSubView, setPetugasSubView] = useState<PetugasSubView>({ type: 'roster' });
  const [lainnyaSubView, setLainnyaSubView] = useState<LainnyaSubView>('menu');

  // Application state (hydrated and persisted in localStorage)
  const [officers, setOfficers] = useState<Officer[]>(() =>
    loadJsonStorage(OFFICERS_STORAGE_KEY, PREVIEW_OFFICERS)
  );
  const [schedules, setSchedules] = useState<TahlilSchedule[]>(() =>
    loadJsonStorage(SCHEDULES_STORAGE_KEY, PREVIEW_SCHEDULES)
  );
  const [history, setHistory] = useState<ActivityHistoryRecord[]>(() =>
    loadJsonStorage(HISTORY_STORAGE_KEY, PREVIEW_ACTIVITY_HISTORY)
  );
  const [queues, setQueues] = useState<Record<OfficerRoleKey, RoleRotationQueue>>(() =>
    loadJsonStorage(QUEUES_STORAGE_KEY, PREVIEW_ROTATION_QUEUES)
  );
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(() =>
    loadJsonStorage(BOOKMARKS_STORAGE_KEY, PREVIEW_INITIAL_BOOKMARKS)
  );
  const [readingPrefs, setReadingPrefs] = useState<ReadingPreferences>(() => {
    try {
      const raw =
        typeof window !== 'undefined'
          ? window.localStorage.getItem(READING_PREFS_STORAGE_KEY)
          : null;
      if (raw) {
        return { ...DEFAULT_READING_PREFS, ...(JSON.parse(raw) as Partial<ReadingPreferences>) };
      }
    } catch {
      // Ignore storage read error
    }
    return DEFAULT_READING_PREFS;
  });

  const handleUpdateReadingPrefs = (next: ReadingPreferences) => {
    setReadingPrefs(next);
    saveJsonStorage(READING_PREFS_STORAGE_KEY, next);
  };
  const [readingIndices, setReadingIndices] = useState<Record<ContentCategory, number>>(() =>
    loadJsonStorage(READING_INDICES_STORAGE_KEY, {
      mc: 0,
      yasin: 0,
      tahlil: 0,
      doa: 0,
    })
  );
  const [lastReading, setLastReading] = useState<ReadingPosition>(() =>
    loadJsonStorage(LAST_READING_STORAGE_KEY, {
      category: 'yasin',
      contentId: 'yasin_001',
      sequence: 1,
      updatedAt: '2026-12-01T18:05:00.000Z',
    })
  );
  const [readerFullscreen, setReaderFullscreen] = useState(false);

  useEffect(() => {
    saveJsonStorage(OFFICERS_STORAGE_KEY, officers);
  }, [officers]);
  useEffect(() => {
    saveJsonStorage(SCHEDULES_STORAGE_KEY, schedules);
  }, [schedules]);
  useEffect(() => {
    saveJsonStorage(HISTORY_STORAGE_KEY, history);
  }, [history]);
  useEffect(() => {
    saveJsonStorage(QUEUES_STORAGE_KEY, queues);
  }, [queues]);
  useEffect(() => {
    saveJsonStorage(BOOKMARKS_STORAGE_KEY, bookmarks);
  }, [bookmarks]);
  useEffect(() => {
    saveJsonStorage(READING_INDICES_STORAGE_KEY, readingIndices);
  }, [readingIndices]);
  useEffect(() => {
    saveJsonStorage(LAST_READING_STORAGE_KEY, lastReading);
  }, [lastReading]);

  // Prompt notification permission once for existing users on Android 13+ / Web after onboarding
  useEffect(() => {
    if (introState.stage !== null) return;
    if (prayerTracker.notificationPermission !== 'default') return;
    try {
      if (window.localStorage.getItem(NOTIF_PROMPTED_KEY) === '1') return;
      window.localStorage.setItem(NOTIF_PROMPTED_KEY, '1');
    } catch {
      // Ignore storage restriction
    }
    const timer = window.setTimeout(() => {
      void prayerTracker.requestNotificationPermission();
    }, 900);
    return () => window.clearTimeout(timer);
  }, [introState.stage, prayerTracker]);

  // Shalawat State (14+ Built-in + Persisted Custom Items)
  const [customShalawat, setCustomShalawat] = useState<ShalawatItem[]>(() => loadCustomShalawat());
  const allShalawatList = [...BUILTIN_SHALAWAT_LIST, ...customShalawat];

  const handleAddShalawat = (created: ShalawatItem[]) => {
    if (created.length === 0) return;
    setCustomShalawat((prev) => {
      const next = [...prev, ...created];
      saveCustomShalawat(next);
      return next;
    });
  };

  const handleDeleteCustomShalawat = (id: string) => {
    setCustomShalawat((prev) => {
      const next = prev.filter((item) => item.id !== id);
      saveCustomShalawat(next);
      return next;
    });
  };

  const readingViewKey =
    readingSubView.type === 'reader'
      ? `reader-${readingSubView.category}`
      : readingSubView.type === 'shalawat'
        ? `shalawat-${readingSubView.selectedId ?? 'list'}`
        : readingSubView.type;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, [activeTab, lainnyaSubView, readingViewKey, jadwalSubView.type, petugasSubView.type]);

  const handleSelectTab = (tab: NavTab) => {
    setReaderFullscreen(false);
    setActiveTab(tab);
    if (tab === 'bacaan') setReadingSubView({ type: 'role-select' });
    if (tab === 'jadwal') setJadwalSubView({ type: 'calendar' });
    if (tab === 'petugas') setPetugasSubView({ type: 'roster' });
    if (tab === 'lainnya') setLainnyaSubView('menu');
  };

  const openRoleGuide = (category: ContentCategory) => {
    setActiveTab('bacaan');
    setReadingSubView({ type: 'reader', category });
    const idx = readingIndices[category] ?? 0;
    const seq = idx + 1;
    setLastReading({
      category,
      contentId: `${category}_${String(seq).padStart(3, '0')}`,
      sequence: seq,
      updatedAt: new Date().toISOString(),
    });
  };

  const openShalawatHub = () => {
    setActiveTab('bacaan');
    setReadingSubView({ type: 'shalawat', selectedId: null });
  };

  const handleSelectReadingIndex = (
    category: ContentCategory,
    nextIdx: number,
    record?: ContentRecord
  ) => {
    setReadingIndices((prev) => ({ ...prev, [category]: nextIdx }));
    const seq = record?.sequence ?? nextIdx + 1;
    setLastReading({
      category,
      contentId: record?.id ?? `${category}_${String(seq).padStart(3, '0')}`,
      sequence: seq,
      updatedAt: new Date().toISOString(),
    });
  };

  const handleToggleGenericBookmark = (payload: {
    id: string;
    category: ContentCategory;
    title: string;
  }) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.contentId === payload.id);
      if (exists) {
        return prev.filter((b) => b.contentId !== payload.id);
      }
      return [
        {
          id: `bmk_${Date.now()}`,
          category: payload.category,
          contentId: payload.id,
          title: payload.title,
          savedAt: new Date().toISOString(),
        },
        ...prev,
      ];
    });
  };

  const readerTopLabels: Record<ContentCategory, string> = {
    mc: t.beranda.cardMcTitle,
    yasin: t.beranda.cardYasinTitle,
    tahlil: t.beranda.cardTahlilTitle,
    doa: t.beranda.cardDoaTitle,
  };

  const handleToggleBookmark = (record: ContentRecord) => {
    handleToggleGenericBookmark({
      id: record.id,
      category: record.category,
      title: `${readerTopLabels[record.category]} · ${record.title}`,
    });
  };

  const handleSaveSchedule = (data: {
    id?: string;
    title: string;
    dateISO: string;
    timeLocal: string;
    location: string;
    notes: string;
  }) => {
    if (data.id) {
      setSchedules((prev) =>
        prev.map((s) => (s.id === data.id ? { ...s, ...data } : s))
      );
      return;
    }
    const created: TahlilSchedule = {
      id: `sch_${Date.now()}`,
      title: data.title,
      dateISO: data.dateISO,
      timeLocal: data.timeLocal,
      location: data.location,
      notes: data.notes,
      status: 'scheduled',
      assignments: { mc: null, yasin: null, tahlil: null, doa: null },
    };
    setSchedules((prev) => [...prev, created]);
    void dispatchPrayerNotification({
      title: `Jadwal Baru: ${created.title}`,
      body: `${created.dateISO} pukul ${created.timeLocal.replace(':', '.')} WIB di ${created.location}.`,
      tag: `tahlil-schedule-${created.id}`,
      prayerKey: 'event',
      sound: true,
      vibrate: false,
      emitInAppBanner: true,
    });
  };

  const handleUpdateScheduleStatus = (
    scheduleId: string,
    status: 'completed' | 'cancelled'
  ) => {
    const target = schedules.find((s) => s.id === scheduleId);
    if (!target) return;
    setSchedules((prev) =>
      prev.map((s) => (s.id === scheduleId ? { ...s, status } : s))
    );
    setHistory((prev) => [
      {
        id: `hist_${Date.now()}`,
        scheduleId: target.id,
        title: target.title,
        dateISO: target.dateISO,
        timeLocal: target.timeLocal,
        location: target.location,
        status,
        completedAt: status === 'completed' ? new Date().toISOString() : null,
        actualRunNotes:
          status === 'completed'
            ? 'Ditandai selesai.'
            : 'Dibatalkan; antrean rotasi tidak dimajukan.',
        assignmentsSnapshot: { ...target.assignments },
      },
      ...prev,
    ]);
  };

  const handleSaveOfficer = (data: {
    id?: string;
    displayName: string;
    eligibleRoles: OfficerRoleKey[];
    isActive: boolean;
    notes: string;
  }) => {
    if (data.id) {
      setOfficers((prev) =>
        prev.map((o) =>
          o.id === data.id
            ? {
                ...o,
                displayName: data.displayName,
                eligibleRoles: data.eligibleRoles,
                isActive: data.isActive,
                notes: data.notes,
              }
            : o
        )
      );
      return;
    }
    const newId = `off_${Date.now()}`;
    const created: Officer = {
      id: newId,
      displayName: data.displayName,
      eligibleRoles: data.eligibleRoles,
      isActive: data.isActive,
      notes: data.notes,
      createdAt: new Date().toISOString(),
    };
    setOfficers((prev) => [...prev, created]);
    setQueues((prev) => {
      const next = { ...prev };
      for (const role of data.eligibleRoles) {
        next[role] = {
          ...next[role],
          orderedOfficerIds: [...next[role].orderedOfficerIds, newId],
        };
      }
      return next;
    });
  };

  const handleAssignOfficer = (
    scheduleId: string,
    role: OfficerRoleKey,
    officerId: string,
    overrideReason: string | null
  ) => {
    const officer = officers.find((o) => o.id === officerId);
    if (!officer) return;
    setSchedules((prev) =>
      prev.map((s) =>
        s.id === scheduleId
          ? {
              ...s,
              assignments: {
                ...s.assignments,
                [role]: {
                  officerId: officer.id,
                  officerNameSnapshot: officer.displayName,
                  mode: 'manual',
                  overrideReason,
                },
              },
            }
          : s
      )
    );
  };

  // Real JSON Backup Export / Import (supports bookmarks, schedules, officers, queues, prefs & custom shalawat)
  const handleExportBackupJson = () => {
    const payload = {
      schemaVersion: 1,
      appId: NASHIRA_APP_ID,
      exportedAt: new Date().toISOString(),
      onboardingCompleted: true,
      officers,
      schedules,
      rotationQueues: queues,
      activityHistory: history,
      lastReadingPosition: lastReading,
      bookmarks,
      customShalawat,
      preferences: {
        palette,
        themeMode: mode,
        dynamicColor,
        language: appLanguage,
        reading: readingPrefs,
      },
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `nashira-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  };

  const handleImportBackupJson = (rawJson: string): { ok: boolean; message: string } => {
    try {
      const parsed = JSON.parse(rawJson) as Record<string, unknown>;
      if (!parsed || parsed.appId !== NASHIRA_APP_ID) {
        return { ok: false, message: 'Berkas bukan cadangan NASHIRA yang valid.' };
      }
      if (Array.isArray(parsed.officers)) setOfficers(parsed.officers as Officer[]);
      if (Array.isArray(parsed.schedules)) setSchedules(parsed.schedules as TahlilSchedule[]);
      if (parsed.rotationQueues && typeof parsed.rotationQueues === 'object') {
        setQueues(parsed.rotationQueues as Record<OfficerRoleKey, RoleRotationQueue>);
      }
      if (Array.isArray(parsed.activityHistory))
        setHistory(parsed.activityHistory as ActivityHistoryRecord[]);
      if (parsed.lastReadingPosition && typeof parsed.lastReadingPosition === 'object') {
        const pos = parsed.lastReadingPosition as ReadingPosition;
        if (pos.category && typeof pos.sequence === 'number') {
          setLastReading(pos);
          setReadingIndices((prev) => ({
            ...prev,
            [pos.category]: Math.max(0, pos.sequence - 1),
          }));
        }
      }
      if (Array.isArray(parsed.bookmarks)) setBookmarks(parsed.bookmarks as BookmarkItem[]);
      if (Array.isArray(parsed.customShalawat)) {
        const nextCustom = parsed.customShalawat as ShalawatItem[];
        setCustomShalawat(nextCustom);
        saveCustomShalawat(nextCustom);
      }
      if (parsed.preferences && typeof parsed.preferences === 'object') {
        const prefs = parsed.preferences as Record<string, unknown>;
        if (typeof prefs.palette === 'string') setPalette(prefs.palette as typeof palette);
        if (typeof prefs.themeMode === 'string') setMode(prefs.themeMode as typeof mode);
        if (typeof prefs.dynamicColor === 'boolean') setDynamicColor(prefs.dynamicColor);
        if (typeof prefs.language === 'string') handleChangeLanguage(prefs.language as AppLanguageCode);
        if (prefs.reading && typeof prefs.reading === 'object') {
          handleUpdateReadingPrefs({
            ...DEFAULT_READING_PREFS,
            ...(prefs.reading as Partial<ReadingPreferences>),
          });
        }
      }
      return { ok: true, message: 'Data cadangan, antrean, & preferensi berhasil dipulihkan.' };
    } catch {
      return { ok: false, message: 'Gagal membaca berkas JSON cadangan.' };
    }
  };

  // Compute localized contextual TopAppBar title & back behavior
  let topBarTitle = 'NASHIRA';
  let canGoBack = false;
  let onBack: (() => void) | undefined;

  if (activeTab === 'beranda') {
    topBarTitle = 'NASHIRA';
  } else if (activeTab === 'jadwal') {
    if (jadwalSubView.type === 'form') {
      topBarTitle = jadwalSubView.editingId ? t.jadwal.editEventTitle : t.jadwal.addEventTitle;
      canGoBack = true;
      onBack = () => setJadwalSubView({ type: 'calendar' });
    } else if (jadwalSubView.type === 'detail') {
      topBarTitle = t.jadwal.detailTitle;
      canGoBack = true;
      onBack = () => setJadwalSubView({ type: 'calendar' });
    } else if (jadwalSubView.type === 'history') {
      topBarTitle = t.jadwal.historyTab;
    } else {
      topBarTitle = t.jadwal.pageTitle;
    }
  } else if (activeTab === 'bacaan') {
    if (readingSubView.type === 'reader') {
      topBarTitle = readerTopLabels[readingSubView.category];
      canGoBack = true;
      onBack = () => {
        setReaderFullscreen(false);
        setReadingSubView({ type: 'role-select' });
      };
    } else if (readingSubView.type === 'shalawat') {
      topBarTitle = t.shalawat.pageTitle;
      canGoBack = true;
      onBack = () => {
        setReaderFullscreen(false);
        if (readingSubView.selectedId) {
          setReadingSubView({ type: 'shalawat', selectedId: null });
        } else {
          setReadingSubView({ type: 'role-select' });
        }
      };
    } else if (readingSubView.type === 'preferences') {
      topBarTitle = t.bacaan.prefsTitle;
      canGoBack = true;
      onBack = () => setReadingSubView({ type: 'role-select' });
    } else if (readingSubView.type === 'bookmarks') {
      topBarTitle = t.bacaan.bookmarksTitle;
      canGoBack = true;
      onBack = () => setReadingSubView({ type: 'role-select' });
    } else {
      topBarTitle = t.bacaan.hubTitle;
    }
  } else if (activeTab === 'petugas') {
    if (petugasSubView.type === 'form') {
      topBarTitle = t.petugas.pageTitle;
      canGoBack = true;
      onBack = () => setPetugasSubView({ type: 'roster' });
    } else if (petugasSubView.type === 'rotation') {
      topBarTitle = t.petugas.rotationTab;
    } else if (petugasSubView.type === 'assign') {
      topBarTitle = t.petugas.assignTab;
    } else {
      topBarTitle = t.petugas.pageTitle;
    }
  } else if (activeTab === 'lainnya') {
    if (lainnyaSubView === 'prayer-notifications') {
      topBarTitle = t.settings.rowPrayerTitle;
      canGoBack = true;
      onBack = () => setLainnyaSubView('menu');
    } else if (lainnyaSubView === 'theme') {
      topBarTitle = t.settings.themeScreenTitle;
      canGoBack = true;
      onBack = () => setLainnyaSubView('menu');
    } else if (lainnyaSubView === 'language') {
      topBarTitle = t.settings.languageScreenTitle;
      canGoBack = true;
      onBack = () => setLainnyaSubView('menu');
    } else if (lainnyaSubView === 'apk-update') {
      topBarTitle = t.apkUpdate.rowTitle;
      canGoBack = true;
      onBack = () => setLainnyaSubView('menu');
    } else if (lainnyaSubView === 'backup') {
      topBarTitle = t.settings.backupScreenTitle;
      canGoBack = true;
      onBack = () => setLainnyaSubView('menu');
    } else if (lainnyaSubView === 'about') {
      topBarTitle = t.settings.aboutTitle;
      canGoBack = true;
      onBack = () => setLainnyaSubView('menu');
    } else {
      topBarTitle = t.settings.title;
    }
  }

  const nextScheduledEvent =
    schedules
      .filter((s) => s.status === 'scheduled')
      .sort((a, b) => a.dateISO.localeCompare(b.dateISO))[0] ?? null;

  const notificationFeed = useMemo(
    () =>
      buildNotificationFeed({
        prayerSchedule: prayerTracker.schedule,
        regionSelection: prayerTracker.regionSelection,
        nextSchedule: nextScheduledEvent,
        lastReading,
        bookmarkCount: bookmarks.length,
        apkCheck: apkUpdater.checkResult,
        prayerNames: {
          subuh: t.beranda.prayerSubuh,
          dzuhur: t.beranda.prayerDzuhur,
          ashar: t.beranda.prayerAshar,
          maghrib: t.beranda.prayerMaghrib,
          isya: t.beranda.prayerIsya,
        },
      }),
    [
      prayerTracker.schedule,
      prayerTracker.regionSelection,
      nextScheduledEvent,
      lastReading,
      bookmarks.length,
      apkUpdater.checkResult,
      t.beranda.prayerSubuh,
      t.beranda.prayerDzuhur,
      t.beranda.prayerAshar,
      t.beranda.prayerMaghrib,
      t.beranda.prayerIsya,
    ]
  );

  const visibleNotificationFeed = useMemo(
    () => filterClearedNotifications(notificationFeed, clearedNotificationIds),
    [notificationFeed, clearedNotificationIds]
  );

  const unreadNotificationCount = visibleNotificationFeed.filter(
    (item) => !readNotificationIds.includes(item.id)
  ).length;

  const persistReadNotifIds = (nextIds: string[]) => {
    setReadNotificationIds(nextIds);
    try {
      window.localStorage.setItem(READ_NOTIFS_STORAGE_KEY, JSON.stringify(nextIds));
    } catch {
      // Ignore storage error
    }
  };

  const handleClearAllNotifications = () => {
    const mergedCleared = mergeClearedNotificationIds(
      clearedNotificationIds,
      visibleNotificationFeed
    );
    setClearedNotificationIds(mergedCleared);
    try {
      window.localStorage.setItem(CLEARED_NOTIFS_STORAGE_KEY, JSON.stringify(mergedCleared));
    } catch {
      // Ignore storage error
    }
  };

  const handleDismissNotification = (item: NotificationFeedItem) => {
    const mergedCleared = mergeClearedNotificationIds(clearedNotificationIds, [item]);
    setClearedNotificationIds(mergedCleared);
    try {
      window.localStorage.setItem(CLEARED_NOTIFS_STORAGE_KEY, JSON.stringify(mergedCleared));
    } catch {
      // Ignore storage error
    }
  };

  // Live Synchronized In-App Adzan / Push Banner
  const [liveAlertBanner, setLiveAlertBanner] = useState<InAppPrayerBannerDetail | null>(null);
  const liveAlertTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const onAlertBanner = (ev: Event) => {
      const detail = (ev as CustomEvent<InAppPrayerBannerDetail>).detail;
      if (!detail) return;
      setLiveAlertBanner(detail);
      if (liveAlertTimerRef.current !== null) {
        window.clearTimeout(liveAlertTimerRef.current);
      }
      liveAlertTimerRef.current = window.setTimeout(() => {
        setLiveAlertBanner(null);
      }, detail.adzanPlaying ? 30000 : 7000);
    };
    window.addEventListener('nashira-prayer-alert-banner', onAlertBanner);
    return () => {
      window.removeEventListener('nashira-prayer-alert-banner', onAlertBanner);
      if (liveAlertTimerRef.current !== null) {
        window.clearTimeout(liveAlertTimerRef.current);
      }
    };
  }, []);

  // Global Android / Browser Back Navigation Handler + Double-Back Exit Guard
  const [exitToastVisible, setExitToastVisible] = useState(false);
  const lastRootBackTsRef = useRef(0);
  const exitToastTimerRef = useRef<number | null>(null);

  const handleGlobalBackRef = useRef<() => void>(() => {});
  handleGlobalBackRef.current = () => {
    if (introState.stage !== null) {
      closeIntroOverlay();
      return;
    }
    if (apkUpdater.popupOpen) {
      apkUpdater.dismissPopup();
      return;
    }
    if (notificationCenterOpen) {
      setNotificationCenterOpen(false);
      return;
    }
    if (prayerReminderModalOpen) {
      setPrayerReminderModalOpen(false);
      return;
    }
    if (homeLangMenuOpen) {
      setHomeLangMenuOpen(false);
      return;
    }

    const backEvent = new CustomEvent('nashira-handle-back', { cancelable: true });
    if (!window.dispatchEvent(backEvent)) {
      // Closed a child modal/picker (e.g. TOC, Aa popup, RegionPickerModal, Shalawat modal)
      return;
    }

    if (canGoBack && onBack) {
      onBack();
      return;
    }
    if (activeTab === 'jadwal' && jadwalSubView.type !== 'calendar') {
      setJadwalSubView({ type: 'calendar' });
      return;
    }
    if (activeTab === 'petugas' && petugasSubView.type !== 'roster') {
      setPetugasSubView({ type: 'roster' });
      return;
    }
    if (activeTab !== 'beranda') {
      handleSelectTab('beranda');
      return;
    }

    // At root Beranda with no overlays: require 2 presses within 2 seconds before exiting
    const now = Date.now();
    if (now - lastRootBackTsRef.current < 2000) {
      const nativeBack = (
        window as unknown as {
          NashiraAndroidBack?: { exitApp?: () => void };
          Capacitor?: { Plugins?: { App?: { exitApp?: () => void } } };
        }
      );
      if (nativeBack.NashiraAndroidBack?.exitApp) {
        nativeBack.NashiraAndroidBack.exitApp();
        return;
      }
      if (nativeBack.Capacitor?.Plugins?.App?.exitApp) {
        nativeBack.Capacitor.Plugins.App.exitApp();
      }
      return;
    }

    lastRootBackTsRef.current = now;
    setExitToastVisible(true);
    if (exitToastTimerRef.current !== null) {
      window.clearTimeout(exitToastTimerRef.current);
    }
    exitToastTimerRef.current = window.setTimeout(() => {
      setExitToastVisible(false);
    }, 2000);
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const nativeWin = window as unknown as {
      __nashiraOnNativeBack?: () => void;
      Capacitor?: {
        Plugins?: {
          App?: {
            addListener?: (
              ev: string,
              cb: () => void
            ) => Promise<{ remove: () => void }> | { remove: () => void };
          };
        };
      };
    };

    // Expose direct hook invoked by native Android OnBackPressedCallback
    nativeWin.__nashiraOnNativeBack = () => {
      handleGlobalBackRef.current();
    };

    // Sentinel history guard so hardware/gesture Back on WebView fires popstate instead of closing app
    try {
      if (!window.history.state || !window.history.state.nashiraGuard) {
        window.history.pushState({ nashiraGuard: true }, '');
      }
    } catch {
      // Ignore history restriction
    }

    const onPopState = () => {
      handleGlobalBackRef.current();
      try {
        window.history.pushState({ nashiraGuard: true }, '');
      } catch {
        // Ignore history restriction
      }
    };
    window.addEventListener('popstate', onPopState);

    let capBackRemove: (() => void) | null = null;
    const capAppPlugin = nativeWin.Capacitor?.Plugins?.App;

    if (capAppPlugin?.addListener) {
      try {
        const res = capAppPlugin.addListener('backButton', () => {
          handleGlobalBackRef.current();
        });
        if (res && typeof (res as Promise<{ remove: () => void }>).then === 'function') {
          void (res as Promise<{ remove: () => void }>).then((handle) => {
            capBackRemove = () => handle.remove();
          });
        } else if (res && typeof (res as { remove: () => void }).remove === 'function') {
          capBackRemove = () => (res as { remove: () => void }).remove();
        }
      } catch {
        // Ignore Capacitor listener error
      }
    }

    return () => {
      delete nativeWin.__nashiraOnNativeBack;
      window.removeEventListener('popstate', onPopState);
      if (capBackRemove) capBackRemove();
      if (exitToastTimerRef.current !== null) {
        window.clearTimeout(exitToastTimerRef.current);
      }
    };
  }, []);

  const handleSelectNotification = (item: NotificationFeedItem) => {
    if (!readNotificationIds.includes(item.id)) {
      persistReadNotifIds([...readNotificationIds, item.id]);
    }
    setNotificationCenterOpen(false);
    if (item.actionType === 'prayer-modal') {
      setActiveTab('beranda');
      setPrayerReminderModalOpen(true);
    } else if (item.actionType === 'event-detail' && item.targetId) {
      setActiveTab('jadwal');
      setJadwalSubView({ type: 'detail', scheduleId: item.targetId });
    } else if (item.actionType === 'jadwal-tab') {
      setActiveTab('jadwal');
      setJadwalSubView({ type: 'calendar' });
    } else if (item.actionType === 'resume-reading') {
      openRoleGuide(lastReading.category);
    } else if (item.actionType === 'bookmarks') {
      setActiveTab('bacaan');
      setReadingSubView({ type: 'bookmarks' });
    } else if (item.actionType === 'apk-update') {
      apkUpdater.setPopupOpen(true);
    }
  };

  const activeLangMeta = getLanguageOption(appLanguage);

  const topBarAction =
    activeTab === 'beranda' ? (
      <div className="flex items-center gap-2 relative">
        <button
          type="button"
          onClick={() => {
            setHomeLangMenuOpen(false);
            setNotificationCenterOpen(true);
          }}
          aria-label={t.notifications.title}
          className="nashira-tap relative min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        >
          <Bell className="w-4 h-4" />
          {unreadNotificationCount > 0 && (
            <span
              className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              {unreadNotificationCount}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setHomeLangMenuOpen((prev) => !prev)}
          aria-expanded={homeLangMenuOpen}
          aria-label={t.nav.chooseLang}
          className="nashira-tap min-h-[38px] px-3 py-1.5 rounded-full border text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        >
          <span className="font-bold" style={{ color: 'var(--nashira-primary)' }}>
            {activeLangMeta.code}
          </span>
          <span className="hidden sm:inline">{activeLangMeta.name}</span>
          <ChevronDown className="w-3.5 h-3.5 opacity-75" />
        </button>

        {homeLangMenuOpen && (
          <div
            className="absolute right-0 mt-2 w-60 rounded-2xl border p-1.5 space-y-1 z-40"
            style={{
              backgroundColor: 'var(--nashira-surface-high)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-3)',
            }}
          >
            {PRIMARY_LANGUAGES.map((opt) => {
              const selected = appLanguage === opt.code;
              return (
                <button
                  key={opt.code}
                  type="button"
                  onClick={() => handleChangeLanguage(opt.code)}
                  className="nashira-tap w-full min-h-[38px] px-3 py-1.5 rounded-xl flex items-center justify-between gap-2 text-xs font-medium cursor-pointer"
                  style={{
                    backgroundColor: selected
                      ? 'var(--nashira-primary-container)'
                      : 'transparent',
                    color: selected
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text)',
                  }}
                >
                  <span className="flex items-center gap-2">
                    <span className="font-bold w-6 text-left">{opt.code}</span>
                    <span>{opt.name}</span>
                  </span>
                  {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                </button>
              );
            })}
            <div className="pt-1 border-t" style={{ borderColor: 'var(--nashira-outline)' }}>
              <button
                type="button"
                onClick={() => {
                  setHomeLangMenuOpen(false);
                  setActiveTab('lainnya');
                  setLainnyaSubView('language');
                }}
                className="nashira-tap w-full min-h-[36px] px-3 py-1.5 rounded-xl text-left text-xs font-semibold cursor-pointer"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {t.nav.viewAll12Langs}
              </button>
            </div>
          </div>
        )}
      </div>
    ) : (
      <button
        type="button"
        onClick={() => setMode(resolvedDark ? 'light' : 'dark')}
        aria-label={resolvedDark ? t.nav.lightMode : t.nav.darkMode}
        className="nashira-tap min-h-[40px] min-w-[40px] flex items-center justify-center rounded-full border cursor-pointer"
        style={{
          backgroundColor: 'var(--nashira-surface-container)',
          borderColor: 'var(--nashira-outline)',
          color: 'var(--nashira-text)',
        }}
      >
        {resolvedDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
      </button>
    );

  const isReaderScreenActive =
    activeTab === 'bacaan' &&
    (readingSubView.type === 'reader' ||
      (readingSubView.type === 'shalawat' && Boolean(readingSubView.selectedId)));

  return (
    <>
      <NashiraShell
        activeTab={activeTab}
        onSelectTab={handleSelectTab}
        topBarTitle={topBarTitle}
        canGoBack={canGoBack}
        onBack={onBack}
        topBarAction={topBarAction}
        hideTopBar={isReaderScreenActive}
        hideChrome={isReaderScreenActive && readerFullscreen}
        language={appLanguage}
      >
        <Suspense
          fallback={
            <div
              className="rounded-3xl border p-6 space-y-3"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text-muted)',
              }}
            >
              <div className="text-xs font-medium">Memuat tampilan…</div>
              <Android17ProgressBar indeterminate height="md" />
            </div>
          }
        >
          <div key={activeTab} className="nashira-view-enter">
          {activeTab === 'beranda' && (
            <BerandaView
              resolvedDark={resolvedDark}
              language={appLanguage}
              nextSchedule={nextScheduledEvent}
              lastReading={lastReading}
              bookmarkCount={bookmarks.length}
              officerCount={officers.length}
              shalawatCount={allShalawatList.length}
              prayerTracker={prayerTracker}
              reminderModalOpen={prayerReminderModalOpen}
              onChangeReminderModalOpen={setPrayerReminderModalOpen}
              onOpenRoleGuide={openRoleGuide}
              onOpenShalawat={openShalawatHub}
              onResumeReading={() => openRoleGuide(lastReading.category)}
              onOpenEventDetail={(scheduleId) => {
                setActiveTab('jadwal');
                setJadwalSubView({ type: 'detail', scheduleId });
              }}
              onOpenManualAssign={(scheduleId) => {
                setActiveTab('petugas');
                setPetugasSubView({ type: 'assign', scheduleId });
              }}
              onOpenCreateSchedule={() => {
                setActiveTab('jadwal');
                setJadwalSubView({ type: 'form', editingId: null });
              }}
              onNavigateTab={handleSelectTab}
              onOpenBookmarks={() => {
                setActiveTab('bacaan');
                setReadingSubView({ type: 'bookmarks' });
              }}
            />
          )}

          {activeTab === 'bacaan' && (
            <BacaanHub
              language={appLanguage}
              subView={readingSubView}
              onChangeSubView={setReadingSubView}
              indices={readingIndices}
              onSelectIndex={handleSelectReadingIndex}
              prefs={readingPrefs}
              onUpdatePrefs={handleUpdateReadingPrefs}
              bookmarks={bookmarks}
              onToggleBookmark={handleToggleBookmark}
              onToggleGenericBookmark={handleToggleGenericBookmark}
              shalawatList={allShalawatList}
              onAddShalawat={handleAddShalawat}
              onDeleteCustomShalawat={handleDeleteCustomShalawat}
              fullscreen={readerFullscreen}
              onToggleFullscreen={setReaderFullscreen}
            />
          )}

          {activeTab === 'jadwal' && (
            <JadwalView
              language={appLanguage}
              subView={jadwalSubView}
              onChangeSubView={setJadwalSubView}
              schedules={schedules}
              history={history}
              onSaveSchedule={handleSaveSchedule}
              onUpdateScheduleStatus={handleUpdateScheduleStatus}
              onOpenManualAssign={(scheduleId) => {
                setActiveTab('petugas');
                setPetugasSubView({ type: 'assign', scheduleId });
              }}
            />
          )}

          {activeTab === 'petugas' && (
            <PetugasView
              language={appLanguage}
              subView={petugasSubView}
              onChangeSubView={setPetugasSubView}
              officers={officers}
              schedules={schedules}
              queues={queues}
              onSaveOfficer={handleSaveOfficer}
              onToggleOfficerActive={(officerId) =>
                setOfficers((prev) =>
                  prev.map((o) => (o.id === officerId ? { ...o, isActive: !o.isActive } : o))
                )
              }
              onReorderQueue={(role, orderedOfficerIds) =>
                setQueues((prev) => ({
                  ...prev,
                  [role]: { ...prev[role], orderedOfficerIds, nextIndex: 0 },
                }))
              }
              onAdvanceRotationPreview={(role) =>
                setQueues((prev) => {
                  const len = prev[role].orderedOfficerIds.length;
                  if (len === 0) return prev;
                  return {
                    ...prev,
                    [role]: { ...prev[role], nextIndex: (prev[role].nextIndex + 1) % len },
                  };
                })
              }
              onAssignOfficer={handleAssignOfficer}
            />
          )}

          {activeTab === 'lainnya' && (
            <LainnyaView
              subView={lainnyaSubView}
              onChangeSubView={setLainnyaSubView}
              palette={palette}
              onChangePalette={setPalette}
              mode={mode}
              onChangeMode={setMode}
              dynamicColor={dynamicColor}
              onChangeDynamicColor={setDynamicColor}
              systemDynamicColorAvailable={systemDynamicColorAvailable}
              resolvedDark={resolvedDark}
              language={appLanguage}
              onChangeLanguage={handleChangeLanguage}
              prayerTracker={prayerTracker}
              apkUpdater={apkUpdater}
              onOpenReadingPreferences={() => {
                setActiveTab('bacaan');
                setReadingSubView({ type: 'preferences' });
              }}
              onExportBackupJson={handleExportBackupJson}
              onImportBackupJson={handleImportBackupJson}
              backupSummary={{
                officersCount: officers.length,
                schedulesCount: schedules.length,
                historyCount: history.length,
                bookmarksCount: bookmarks.length,
                customShalawatCount: allShalawatList.length,
              }}
            />
          )}
          </div>
        </Suspense>
      </NashiraShell>

      <OfflineIndicator />

      <NotificationCenterModal
        open={notificationCenterOpen}
        onClose={() => setNotificationCenterOpen(false)}
        language={appLanguage}
        timezone={prayerTracker.regionSelection.region.timezone}
        items={visibleNotificationFeed}
        readIds={readNotificationIds}
        notificationPermission={prayerTracker.notificationPermission}
        onRequestNotificationPermission={prayerTracker.requestNotificationPermission}
        onDismissNotification={handleDismissNotification}
        onClearAll={handleClearAllNotifications}
        onOpenNotificationSettings={() => {
          setNotificationCenterOpen(false);
          setActiveTab('lainnya');
          setLainnyaSubView('prayer-notifications');
        }}
        onSelectNotification={handleSelectNotification}
      />

      <ApkUpdateModal
        open={apkUpdater.popupOpen}
        onClose={apkUpdater.dismissPopup}
        checkResult={apkUpdater.checkResult}
        checking={apkUpdater.checking}
        downloadProgress={apkUpdater.downloadProgress}
        onCheckAgain={() => {
          void apkUpdater.manualCheckForUpdates();
        }}
        onStartDownload={() => {
          void apkUpdater.startDownloadAndInstall();
        }}
        onCancelDownload={apkUpdater.cancelDownload}
      />

      {liveAlertBanner && (
        <div className="fixed top-4 left-1/2 -translate-x-1/2 w-[calc(100%-24px)] max-w-md z-50">
          <div
            className="rounded-3xl border px-4 py-3 flex items-start justify-between gap-3 backdrop-blur-xl"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 96%, transparent)',
              borderColor: 'var(--nashira-primary)',
              boxShadow: 'var(--nashira-elevation-3)',
            }}
          >
            <div className="flex items-start gap-2.5 min-w-0">
              <div
                className="w-9 h-9 rounded-2xl flex items-center justify-center shrink-0 mt-0.5"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                {liveAlertBanner.adzanPlaying ? (
                  <Volume2 className="w-4 h-4 animate-pulse" />
                ) : (
                  <Bell className="w-4 h-4" />
                )}
              </div>
              <div className="min-w-0 space-y-0.5">
                <div className="text-xs font-bold leading-snug">{liveAlertBanner.title}</div>
                <p className="text-[11px] leading-snug line-clamp-2" style={{ color: 'var(--nashira-text-muted)' }}>
                  {liveAlertBanner.body}
                </p>
                {liveAlertBanner.toneLabel && (
                  <div className="text-[10px] font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                    Sedang memutar: {liveAlertBanner.toneLabel}
                  </div>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (liveAlertBanner.adzanPlaying) {
                  stopAdzanAudioPreview();
                }
                setLiveAlertBanner(null);
              }}
              aria-label="Tutup notifikasi"
              className="w-8 h-8 rounded-full flex items-center justify-center shrink-0 cursor-pointer nashira-tap"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                color: 'var(--nashira-text)',
              }}
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {exitToastVisible && (
        <div className="fixed bottom-24 md:bottom-8 left-1/2 -translate-x-1/2 z-50 pointer-events-none">
          <div
            className="px-4 py-2 rounded-full border text-xs font-semibold shadow-lg whitespace-nowrap"
            style={{
              backgroundColor: 'var(--nashira-surface-high)',
              borderColor: 'var(--nashira-primary)',
              color: 'var(--nashira-text)',
              boxShadow: 'var(--nashira-elevation-3)',
            }}
          >
            Tekan kembali sekali lagi untuk keluar
          </div>
        </div>
      )}

      {introState.stage !== null && (
        <SplashAndOnboardingModal
          initialStage={introState.stage}
          autoAdvanceSplash={introState.autoAdvance}
          language={appLanguage}
          onChangeLanguage={handleChangeLanguage}
          onComplete={closeIntroOverlay}
        />
      )}
    </>
  );
}
