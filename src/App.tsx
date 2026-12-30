import { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Bell, Compass, Moon, Search, SlidersHorizontal, Sun } from 'lucide-react';
import {
  NASHIRA_APP_ID,
  OFFICER_ROLE_METADATA,
  type ActivityHistoryRecord,
  type BackupArchive,
  type BookmarkItem,
  type ContentCategory,
  type ContentRecord,
  type MajelisSessionConfig,
  type MajelisStageKey,
  type Officer,
  type OfficerRoleKey,
  type RoleRotationQueue,
  type TahlilSchedule,
} from '../shared/domain/models';
import { ApkUpdateModal } from './components/ApkUpdateModal';
import { BiometricLockGate } from './components/BiometricLockGate';
import { DynamicLaunchSplash } from './components/DynamicLaunchSplash';
import { GlobalMiniAudioBar } from './components/GlobalMiniAudioBar';
import { GlobalToastHost, showGlobalToast } from './components/GlobalToast';
import { InAppPrayerAlertBanner } from './components/InAppPrayerAlertBanner';
import {
  NotificationCenterModal,
  buildNotificationFeed,
  filterArchivedNotifications,
  filterClearedNotifications,
  mergeArchivedNotificationIds,
  mergeClearedNotificationIds,
  removeArchivedNotificationId,
  type NotificationFeedItem,
} from './components/NotificationCenterModal';
import { OfflineIndicator } from './components/PWAInstallBanner';
import { SplashAndOnboardingModal } from './components/SplashAndOnboardingModal';
import { NashiraAuthModal } from './components/auth';
import {
  AppShell,
  HeaderActionPill,
  HeaderPillDivider,
  NeutralSecondaryPane,
  getPrimaryNavItem,
  isPrimaryNavId,
  type PrimaryNavId,
} from './components/shell';
import { useAppStrings } from './data/i18n';
import { getLocaleExt } from './data/localeExtensions';
import type { AppLanguageCode } from './data/languages';
import type { ShalawatItem } from './data/shalawatData';
import { useNashiraTheme } from './design-system/themeEngine';
import type { KomunitasSection } from './features/community/KomunitasHub';
import { BerandaView } from './features/dashboard/BerandaView';
import { type JadwalSubView } from './features/schedule/JadwalView';
import { type PetugasSubView } from './features/officers/PetugasView';
import type { ReadingSubView } from './features/reading/BacaanHub';
import type { LainnyaSubView } from './features/settings/LainnyaView';
import type { IbadahSubTab } from './features/worship/IbadahHub';
import {
  buildSelametanSubjectName,
  type SavedSelametanRecord,
  type SelametanMilestone,
} from './features/islamic/SelametanView';
import { useApkUpdater } from './hooks/useApkUpdater';
import { usePrayerTracker } from './hooks/usePrayerTracker';

const BacaanHub = lazy(() =>
  import('./features/reading/BacaanHub').then((m) => ({ default: m.BacaanHub }))
);
const IbadahHub = lazy(() =>
  import('./features/worship/IbadahHub').then((m) => ({ default: m.IbadahHub }))
);
const KomunitasHub = lazy(() =>
  import('./features/community/KomunitasHub').then((m) => ({ default: m.KomunitasHub }))
);
const LainnyaView = lazy(() =>
  import('./features/settings/LainnyaView').then((m) => ({ default: m.LainnyaView }))
);

function TabSuspenseFallback() {
  return (
    <div className="space-y-3 py-2 animate-pulse" aria-busy="true">
      <div
        className="h-28 rounded-3xl"
        style={{ backgroundColor: 'var(--nashira-surface-container)' }}
      />
      <div
        className="h-44 rounded-3xl"
        style={{ backgroundColor: 'var(--nashira-surface-container)' }}
      />
    </div>
  );
}
import {
  NOTIF_ARCHIVED_IDS_KEY,
  NOTIF_CLEARED_IDS_KEY,
  NOTIF_READ_IDS_KEY,
  appendActivityLogEntry,
  buildBackupArchivePayload,
  buildSampleCommunityData,
  hydrateAppStorageFromIndexedDb,
  loadBookmarks,
  loadCommunityHistory,
  loadCommunityOfficers,
  loadCommunityQueues,
  loadCommunitySchedules,
  loadLastReadingPosition,
  loadMergedShalawatList,
  loadOnboardingCompleted,
  loadReadingIndices,
  loadReadingPreferences,
  loadReadingProgressMap,
  loadStoredLanguage,
  loadStringArrayStorage,
  loadWorkspaceStore,
  mergeOrReplaceBackupArchive,
  parseAndValidateBackupArchive,
  persistCustomShalawatItems,
  persistReadingProgressUpdate,
  saveBookmarks,
  saveCommunityHistory,
  saveCommunityOfficers,
  saveCommunityQueues,
  saveCommunitySchedules,
  saveLastReadingPosition,
  saveOnboardingCompleted,
  saveReadingIndices,
  saveReadingPreferences,
  saveReadingProgressMap,
  saveStoredLanguage,
  saveStringArrayStorage,
  saveWorkspaceStore,
  syncCommunitySummaryStorage,
  type BackupImportPolicy,
  type CommunityWorkspaceStore,
} from './services/appStorageService';
import { serializeBackupWithOptionalEncryption } from './services/cryptoBackupService';
import {
  consumeAuthRedirectResult,
  loadAuthGateDismissed,
  loadStoredAuthUser,
  saveAuthGateDismissed,
  subscribeAuthState,
  type NashiraAuthUser,
} from './services/authService';
import { testFirestoreConnection } from './services/firebase';
import {
  USER_PROFILE_UPDATED_EVENT,
  loadUserProfile,
  saveCloudSyncEnabled,
  saveUserProfile,
} from './services/profileService';
import { recordReadingSession } from './services/frameProgressService';
import type { PrayerKey } from './services/prayerTimesService';
import {
  advanceQueuesForScheduleStatus,
  buildAutoAssignmentsFromQueues,
  createScheduleHistoryRecord,
  removeOfficerSafely,
  syncQueuesWithOfficers,
  toggleSkipOfficerInQueue,
  validateManualAssignment,
  validateOfficerDraft,
} from './services/rotationService';

function readInitialNavFromHash(): PrimaryNavId {
  if (typeof window === 'undefined') return 'beranda';
  const raw = window.location.hash.replace(/^#/, '').trim().toLowerCase();
  return isPrimaryNavId(raw) ? raw : 'beranda';
}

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

  const [language, setLanguage] = useState<AppLanguageCode>(loadStoredLanguage);
  const t = useAppStrings(language);
  const ext = getLocaleExt(language);
  const [onboardingCompleted, setOnboardingCompleted] = useState<boolean>(loadOnboardingCompleted);
  const [introModalOpen, setIntroModalOpen] = useState<boolean>(() => !loadOnboardingCompleted());
  const [launchSplashVisible, setLaunchSplashVisible] = useState<boolean>(true);
  const [authUser, setAuthUser] = useState<NashiraAuthUser | null>(loadStoredAuthUser);
  const [profileFullName, setProfileFullName] = useState<string>(
    () => loadUserProfile('').fullName
  );
  const [authGateDismissed, setAuthGateDismissed] = useState<boolean>(
    () => loadAuthGateDismissed() === 'offline'
  );
  const [authOpenedFromProfile, setAuthOpenedFromProfile] = useState<boolean>(false);

  const [activeNav, setActiveNav] = useState<PrimaryNavId>(readInitialNavFromHash);
  const [mountedNavs, setMountedNavs] = useState<Set<PrimaryNavId>>(
    () => new Set([readInitialNavFromHash()])
  );
  const tabScrollRef = useRef<Partial<Record<PrimaryNavId, number>>>({});
  const navHistoryRef = useRef<PrimaryNavId[]>([]);
  const [canReturnToBeranda, setCanReturnToBeranda] = useState(false);
  const [exitPromptVisible, setExitPromptVisible] = useState(false);

  // Feature states (all reconciled under the 5 approved destinations)
  const [readingSubView, setReadingSubView] = useState<ReadingSubView>({ type: 'role-select' });
  const [readingIndices, setReadingIndices] = useState<Record<ContentCategory, number>>(loadReadingIndices);
  const [readingPrefs, setReadingPrefs] = useState(loadReadingPreferences);
  const [readingFullscreen, setReadingFullscreen] = useState(false);
  const [continuousReaderActive, setContinuousReaderActive] = useState(false);
  const [quranReaderActive, setQuranReaderActive] = useState(false);
  const [majelisSession, setMajelisSession] = useState<MajelisSessionConfig | null>(null);
  const [bookmarks, setBookmarks] = useState<BookmarkItem[]>(loadBookmarks);
  const [shalawatList, setShalawatList] = useState<ShalawatItem[]>(loadMergedShalawatList);

  const [ibadahTab, setIbadahTab] = useState<IbadahSubTab>('jadwal');
  const [panduanSholatFocusId, setPanduanSholatFocusId] = useState<string | null>(null);

  const [workspaceStore, setWorkspaceStore] = useState<CommunityWorkspaceStore>(loadWorkspaceStore);
  const [komunitasSection, setKomunitasSection] = useState<KomunitasSection>('jadwal');
  const [jadwalSubView, setJadwalSubView] = useState<JadwalSubView>({ type: 'calendar' });
  const [petugasSubView, setPetugasSubView] = useState<PetugasSubView>({ type: 'roster' });
  const [officers, setOfficers] = useState<Officer[]>(loadCommunityOfficers);
  const [schedules, setSchedules] = useState<TahlilSchedule[]>(loadCommunitySchedules);
  const [queues, setQueues] = useState<Record<OfficerRoleKey, RoleRotationQueue>>(loadCommunityQueues);
  const [history, setHistory] = useState<ActivityHistoryRecord[]>(loadCommunityHistory);

  const [akunSubView, setAkunSubView] = useState<LainnyaSubView>('menu');
  const [bacaanSubTitle, setBacaanSubTitle] = useState<string | null>(null);

  const [notifOpen, setNotifOpen] = useState(false);
  const [notifReadIds, setNotifReadIds] = useState<string[]>(() =>
    loadStringArrayStorage(NOTIF_READ_IDS_KEY)
  );
  const [notifArchivedIds, setNotifArchivedIds] = useState<string[]>(() =>
    loadStringArrayStorage(NOTIF_ARCHIVED_IDS_KEY)
  );
  const [notifClearedIds, setNotifClearedIds] = useState<string[]>(() =>
    loadStringArrayStorage(NOTIF_CLEARED_IDS_KEY)
  );

  // Hydrate missing localStorage keys from IndexedDB asynchronously on mount
  useEffect(() => {
    let active = true;
    void hydrateAppStorageFromIndexedDb().then((restoredKeys) => {
      if (!active || restoredKeys.length === 0) return;
      const done = loadOnboardingCompleted();
      setOnboardingCompleted(done);
      setIntroModalOpen(!done);
      setLanguage(loadStoredLanguage());
      setReadingPrefs(loadReadingPreferences());
      setReadingIndices(loadReadingIndices());
      setBookmarks(loadBookmarks());
      setShalawatList(loadMergedShalawatList());
      setWorkspaceStore(loadWorkspaceStore());
      setOfficers(loadCommunityOfficers());
      setSchedules(loadCommunitySchedules());
      setQueues(loadCommunityQueues());
      setHistory(loadCommunityHistory());
      setNotifReadIds(loadStringArrayStorage(NOTIF_READ_IDS_KEY));
      setNotifArchivedIds(loadStringArrayStorage(NOTIF_ARCHIVED_IDS_KEY));
      setNotifClearedIds(loadStringArrayStorage(NOTIF_CLEARED_IDS_KEY));
      setProfileFullName(loadUserProfile('').fullName);
    });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const handleProfileUpdated = (ev: Event) => {
      const detail = (ev as CustomEvent<{ fullName?: string }>).detail;
      if (detail && typeof detail.fullName === 'string') {
        setProfileFullName(detail.fullName);
      } else {
        setProfileFullName(loadUserProfile('').fullName);
      }
    };
    window.addEventListener(USER_PROFILE_UPDATED_EVENT, handleProfileUpdated);
    return () => window.removeEventListener(USER_PROFILE_UPDATED_EVENT, handleProfileUpdated);
  }, []);

  const handleCompleteOnboarding = useCallback(() => {
    setOnboardingCompleted(true);
    setIntroModalOpen(false);
    saveOnboardingCompleted(true);
  }, []);

  const syncAuthenticatedAccount = useCallback((user: NashiraAuthUser) => {
    setAuthUser(user);
    setAuthOpenedFromProfile(false);
    saveCloudSyncEnabled(true);
    const prev = loadUserProfile('');
    saveUserProfile({
      ...prev,
      fullName: prev.fullName.trim() || user.displayName,
      email: prev.email.trim() || user.email,
      avatarUrl: prev.avatarUrl || user.photoURL,
    });
    void testFirestoreConnection();
  }, []);

  useEffect(() => {
    let active = true;
    const unsubscribe = subscribeAuthState((user) => {
      if (!active) return;
      setAuthUser(user);
      if (user) {
        setAuthOpenedFromProfile(false);
        void testFirestoreConnection();
      }
    });
    void consumeAuthRedirectResult().then((res) => {
      if (!active || !res || !res.ok || !res.user) return;
      syncAuthenticatedAccount(res.user);
    });
    return () => {
      active = false;
      unsubscribe();
    };
  }, [syncAuthenticatedAccount]);

  const prayerTracker = usePrayerTracker();
  const apkUpdater = useApkUpdater();

  const lastBackTimestampRef = useRef(0);
  const backDebounceRef = useRef(0);
  const nestedBackHandlerRef = useRef<(() => boolean) | null>(null);
  const registerNestedBackHandler = useCallback((fn: (() => boolean) | null) => {
    nestedBackHandlerRef.current = fn;
  }, []);

  const dismissApkPopupRef = useRef(apkUpdater.dismissPopup);
  dismissApkPopupRef.current = apkUpdater.dismissPopup;
  const openApkPopupRef = useRef(apkUpdater.setPopupOpen);
  openApkPopupRef.current = apkUpdater.setPopupOpen;

  const stateRef = useRef({
    activeNav,
    introModalOpen,
    onboardingCompleted,
    notifOpen,
    apkPopupOpen: apkUpdater.popupOpen,
    readingFullscreen,
    readingSubView,
    majelisSession,
    ibadahTab,
    komunitasSection,
    jadwalSubView,
    petugasSubView,
    akunSubView,
  });
  stateRef.current = {
    activeNav,
    introModalOpen,
    onboardingCompleted,
    notifOpen,
    apkPopupOpen: apkUpdater.popupOpen,
    readingFullscreen,
    readingSubView,
    majelisSession,
    ibadahTab,
    komunitasSection,
    jadwalSubView,
    petugasSubView,
    akunSubView,
  };

  // Persist user preferences & community collections
  const handleChangeLanguage = useCallback((code: AppLanguageCode) => {
    setLanguage(code);
    saveStoredLanguage(code);
  }, []);

  const handleUpdateReadingPrefs = useCallback((next: typeof readingPrefs) => {
    setReadingPrefs(next);
    saveReadingPreferences(next);
  }, []);

  const handleSelectReadingIndex = useCallback(
    (category: ContentCategory, nextIndex: number, record?: ContentRecord) => {
      setReadingIndices((prev) => {
        const next = { ...prev, [category]: nextIndex };
        saveReadingIndices(next);
        return next;
      });
      persistReadingProgressUpdate(category, nextIndex, record);
      if (category === 'yasin' || category === 'tahlil' || category === 'doa') {
        recordReadingSession(category);
      }
    },
    []
  );

  const handleToggleBookmark = useCallback((record: ContentRecord) => {
    setBookmarks((prev) => {
      const exists = prev.some((b) => b.contentId === record.id);
      const next = exists
        ? prev.filter((b) => b.contentId !== record.id)
        : [
            {
              id: `bmk_${record.id}_${Date.now()}`,
              category: record.category,
              contentId: record.id,
              title: record.title,
              savedAt: new Date().toISOString(),
            },
            ...prev,
          ];
      saveBookmarks(next);
      return next;
    });
  }, []);

  const handleToggleGenericBookmark = useCallback(
    (payload: { id: string; category: ContentCategory; title: string }) => {
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.contentId === payload.id);
        const next = exists
          ? prev.filter((b) => b.contentId !== payload.id)
          : [
              {
                id: `bmk_${payload.id}_${Date.now()}`,
                category: payload.category,
                contentId: payload.id,
                title: payload.title,
                savedAt: new Date().toISOString(),
              },
              ...prev,
            ];
        saveBookmarks(next);
        return next;
      });
    },
    []
  );

  const handleAddShalawat = useCallback((created: ShalawatItem[]) => {
    setShalawatList((prev) => {
      const next = [...prev, ...created];
      persistCustomShalawatItems(next.filter((item) => item.isCustom));
      return next;
    });
  }, []);

  const handleDeleteCustomShalawat = useCallback((id: string) => {
    setShalawatList((prev) => {
      const next = prev.filter((item) => item.id !== id);
      persistCustomShalawatItems(next.filter((item) => item.isCustom));
      return next;
    });
  }, []);

  // Community Workspace & Legacy Jadwal/Petugas handlers
  const syncActiveWorkspaceSummary = useCallback(
    (store: CommunityWorkspaceStore, nextOfficers: Officer[], nextSchedules: TahlilSchedule[]) => {
      const activeWs =
        store.workspaces.find((w) => w.id === store.activeWorkspaceId) ?? store.workspaces[0] ?? null;
      syncCommunitySummaryStorage(activeWs, nextOfficers, nextSchedules);
    },
    []
  );

  const ensureWorkspaceReady = useCallback(
    (current: CommunityWorkspaceStore): CommunityWorkspaceStore => {
      if (current.workspaces.length > 0 && current.activeWorkspaceId) return current;
      const defaultWs = {
        id: `ws_${Date.now()}`,
        name: 'Majelis Tahlil Warga',
        description: 'Ruang aktif untuk jadwal dan giliran petugas.',
        createdAt: new Date().toISOString(),
      };
      const next: CommunityWorkspaceStore = {
        activeWorkspaceId: defaultWs.id,
        workspaces: [defaultWs],
      };
      setWorkspaceStore(next);
      saveWorkspaceStore(next);
      return next;
    },
    []
  );

  const handleSelectWorkspace = useCallback(
    (workspaceId: string) => {
      const next: CommunityWorkspaceStore = {
        ...workspaceStore,
        activeWorkspaceId: workspaceId,
      };
      setWorkspaceStore(next);
      saveWorkspaceStore(next);
      syncActiveWorkspaceSummary(next, officers, schedules);
    },
    [officers, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleCreateWorkspace = useCallback(
    (name: string, description: string) => {
      const created = {
        id: `ws_${Date.now()}`,
        name,
        description,
        createdAt: new Date().toISOString(),
      };
      const next: CommunityWorkspaceStore = {
        activeWorkspaceId: created.id,
        workspaces: [created, ...workspaceStore.workspaces],
      };
      setWorkspaceStore(next);
      saveWorkspaceStore(next);
      syncActiveWorkspaceSummary(next, officers, schedules);
    },
    [officers, schedules, syncActiveWorkspaceSummary, workspaceStore.workspaces]
  );

  const handleLoadSampleWorkspace = useCallback(() => {
    const sample = buildSampleCommunityData();
    const nextStore: CommunityWorkspaceStore = {
      activeWorkspaceId: sample.workspace.id,
      workspaces: [
        sample.workspace,
        ...workspaceStore.workspaces.filter((w) => w.id !== sample.workspace.id),
      ],
    };
    setWorkspaceStore(nextStore);
    saveWorkspaceStore(nextStore);
    setOfficers(sample.officers);
    saveCommunityOfficers(sample.officers);
    setSchedules(sample.schedules);
    saveCommunitySchedules(sample.schedules);
    setQueues(sample.queues);
    saveCommunityQueues(sample.queues);
    setHistory(sample.history);
    saveCommunityHistory(sample.history);
    syncCommunitySummaryStorage(sample.workspace, sample.officers, sample.schedules);
  }, [workspaceStore.workspaces]);

  const handleSaveSchedule = useCallback(
    (data: {
      id?: string;
      title: string;
      dateISO: string;
      timeLocal: string;
      location: string;
      notes: string;
      tahlilVersionLabel?: string;
    }) => {
      const activeStore = ensureWorkspaceReady(workspaceStore);
      const nextSchedules = data.id
        ? schedules.map((s) => (s.id === data.id ? { ...s, ...data } : s))
        : [
            {
              id: `sch_${Date.now()}`,
              title: data.title,
              dateISO: data.dateISO,
              timeLocal: data.timeLocal,
              location: data.location,
              notes: data.notes,
              tahlilVersionLabel: data.tahlilVersionLabel,
              status: 'scheduled' as const,
              assignments: buildAutoAssignmentsFromQueues(officers, queues),
            },
            ...schedules,
          ];
      setSchedules(nextSchedules);
      saveCommunitySchedules(nextSchedules);
      syncActiveWorkspaceSummary(activeStore, officers, nextSchedules);
      appendActivityLogEntry({
        id: `act_sch_${Date.now()}`,
        kind: 'schedule',
        title: data.title,
        detail: data.location,
        progressLabel: data.id ? 'Jadwal diperbarui' : 'Jadwal baru dibuat',
        timestamp: new Date().toISOString(),
      });
    },
    [ensureWorkspaceReady, officers, queues, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleUpdateScheduleStatus = useCallback(
    (scheduleId: string, status: 'completed' | 'cancelled') => {
      const target = schedules.find((s) => s.id === scheduleId);
      if (!target || target.status !== 'scheduled') return;

      const nextSchedules = schedules.map((s) =>
        s.id === scheduleId ? { ...s, status } : s
      );
      setSchedules(nextSchedules);
      saveCommunitySchedules(nextSchedules);

      // Advance rotation queues strictly for completed events; cancelled events never advance queues
      const nextQueues = advanceQueuesForScheduleStatus(officers, queues, target, status);
      if (nextQueues !== queues) {
        setQueues(nextQueues);
        saveCommunityQueues(nextQueues);
      }

      syncActiveWorkspaceSummary(workspaceStore, officers, nextSchedules);

      const record = createScheduleHistoryRecord(target, status);
      const nextHistory = [record, ...history];
      setHistory(nextHistory);
      saveCommunityHistory(nextHistory);
    },
    [history, officers, queues, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleDeleteSchedule = useCallback(
    (scheduleId: string) => {
      const nextSchedules = schedules.filter((s) => s.id !== scheduleId);
      setSchedules(nextSchedules);
      saveCommunitySchedules(nextSchedules);
      syncActiveWorkspaceSummary(workspaceStore, officers, nextSchedules);
    },
    [officers, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleSyncSelametanRecord = useCallback(
    (record: SavedSelametanRecord, milestones: SelametanMilestone[]) => {
      const activeStore = ensureWorkspaceReady(workspaceStore);
      const subjectName = buildSelametanSubjectName(
        record.nama,
        record.relasiBin,
        record.namaOrangTua
      );
      const withoutOld = schedules.filter((s) => s.sourceRecordId !== record.id);
      const created: TahlilSchedule[] = milestones.map((item) => ({
        id: `sch_slm_${record.id}_${item.key}`,
        title: `Kirim Doa ${item.dayCountLabel} · ${subjectName}`,
        dateISO: item.iso,
        timeLocal: '18:30',
        location: 'Kediaman Keluarga',
        notes: `Selametan ${item.label} (${item.wetonStr}, Neptu ${item.neptu} · ${item.hijriStr}). Pengingat H-1 aktif.`,
        tahlilVersionLabel: 'Tahlil Lengkap',
        status: 'scheduled',
        assignments: buildAutoAssignmentsFromQueues(officers, queues),
        sourceRecordId: record.id,
        sourceKind: 'selametan',
        milestoneKey: item.key,
      }));
      const nextSchedules = [...created, ...withoutOld];
      setSchedules(nextSchedules);
      saveCommunitySchedules(nextSchedules);
      syncActiveWorkspaceSummary(activeStore, officers, nextSchedules);
      appendActivityLogEntry({
        id: `act_slm_${record.id}`,
        kind: 'schedule',
        title: `Selametan · ${subjectName}`,
        detail: `${milestones.length} agenda (Hari ke-1 – 1000 Hari)`,
        progressLabel: record.updatedAt ? 'Jadwal selametan diperbarui' : 'Jadwal 1–1000 hari dibuat',
        timestamp: new Date().toISOString(),
      });
    },
    [ensureWorkspaceReady, officers, queues, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleDeleteSelametanRecord = useCallback(
    (recordId: string) => {
      const nextSchedules = schedules.filter((s) => s.sourceRecordId !== recordId);
      setSchedules(nextSchedules);
      saveCommunitySchedules(nextSchedules);
      syncActiveWorkspaceSummary(workspaceStore, officers, nextSchedules);
    },
    [officers, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleOpenManualAssign = useCallback((scheduleId: string) => {
    setKomunitasSection('petugas');
    setPetugasSubView({ type: 'assign', scheduleId });
  }, []);

  const handleSaveOfficer = useCallback(
    (data: {
      id?: string;
      displayName: string;
      eligibleRoles: OfficerRoleKey[];
      isActive: boolean;
      notes: string;
    }): { ok: boolean; error?: string } => {
      const validation = validateOfficerDraft(officers, data);
      if (!validation.ok) {
        return { ok: false, error: validation.error };
      }

      const activeStore = ensureWorkspaceReady(workspaceStore);
      const createdId = data.id ?? `off_${Date.now()}`;
      const nextOfficers = data.id
        ? officers.map((o) =>
            o.id === data.id
              ? {
                  ...o,
                  displayName: validation.cleanedName,
                  eligibleRoles: data.eligibleRoles,
                  isActive: data.isActive,
                  notes: data.notes,
                }
              : o
          )
        : [
            {
              id: createdId,
              displayName: validation.cleanedName,
              eligibleRoles: data.eligibleRoles,
              isActive: data.isActive,
              notes: data.notes,
              createdAt: new Date().toISOString(),
            },
            ...officers,
          ];
      setOfficers(nextOfficers);
      saveCommunityOfficers(nextOfficers);

      const nextQueues = syncQueuesWithOfficers(nextOfficers, queues);
      setQueues(nextQueues);
      saveCommunityQueues(nextQueues);
      syncActiveWorkspaceSummary(activeStore, nextOfficers, schedules);
      return { ok: true };
    },
    [ensureWorkspaceReady, officers, queues, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleDeleteOfficer = useCallback(
    (officerId: string) => {
      const res = removeOfficerSafely(officers, queues, schedules, officerId);
      setOfficers(res.officers);
      saveCommunityOfficers(res.officers);
      setQueues(res.queues);
      saveCommunityQueues(res.queues);
      setSchedules(res.schedules);
      saveCommunitySchedules(res.schedules);
      syncActiveWorkspaceSummary(workspaceStore, res.officers, res.schedules);
    },
    [officers, queues, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleToggleOfficerActive = useCallback(
    (officerId: string) => {
      const nextOfficers = officers.map((o) =>
        o.id === officerId ? { ...o, isActive: !o.isActive } : o
      );
      setOfficers(nextOfficers);
      saveCommunityOfficers(nextOfficers);
      syncActiveWorkspaceSummary(workspaceStore, nextOfficers, schedules);
    },
    [officers, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleReorderQueue = useCallback(
    (role: OfficerRoleKey, orderedIds: string[]) => {
      const nextQueues: Record<OfficerRoleKey, RoleRotationQueue> = {
        ...queues,
        [role]: { ...queues[role], orderedOfficerIds: orderedIds },
      };
      setQueues(nextQueues);
      saveCommunityQueues(nextQueues);
    },
    [queues]
  );

  const handleToggleSkipOfficer = useCallback(
    (role: OfficerRoleKey, officerId: string) => {
      const nextQueues: Record<OfficerRoleKey, RoleRotationQueue> = {
        ...queues,
        [role]: toggleSkipOfficerInQueue(queues[role], officerId),
      };
      setQueues(nextQueues);
      saveCommunityQueues(nextQueues);
    },
    [queues]
  );

  const handleAdvanceRotationPreview = useCallback(
    (role: OfficerRoleKey) => {
      const len = queues[role].orderedOfficerIds.length;
      if (len === 0) return;
      const nextQueues: Record<OfficerRoleKey, RoleRotationQueue> = {
        ...queues,
        [role]: {
          ...queues[role],
          nextIndex: (queues[role].nextIndex + 1) % len,
        },
      };
      setQueues(nextQueues);
      saveCommunityQueues(nextQueues);
    },
    [queues]
  );

  const handleAssignOfficer = useCallback(
    (
      scheduleId: string,
      role: OfficerRoleKey,
      officerId: string,
      overrideReason: string | null
    ): { ok: boolean; error?: string } => {
      const validation = validateManualAssignment(officers, role, officerId, overrideReason);
      if (!validation.ok) {
        return { ok: false, error: validation.error };
      }

      const nextSchedules = schedules.map((s) =>
        s.id === scheduleId
          ? {
              ...s,
              assignments: {
                ...s.assignments,
                [role]: {
                  officerId: validation.officer.id,
                  officerNameSnapshot: validation.officer.displayName,
                  mode: validation.mode,
                  overrideReason: validation.reason,
                },
              },
            }
          : s
      );
      setSchedules(nextSchedules);
      saveCommunitySchedules(nextSchedules);
      syncActiveWorkspaceSummary(workspaceStore, officers, nextSchedules);
      return { ok: true };
    },
    [officers, schedules, syncActiveWorkspaceSummary, workspaceStore]
  );

  // Backup Export & Import (BackupArchive v1 with optional AES-GCM encryption & Merge / Replace policy)
  const handleExportBackupJson = useCallback(
    async (passphrase?: string): Promise<{ encrypted: boolean; filename: string }> => {
      const payload = buildBackupArchivePayload({
        onboardingCompleted,
        officers,
        schedules,
        queues,
        history,
        bookmarks,
        palette,
        mode,
        dynamicColor,
        readingPrefs,
      });
      const serialized = await serializeBackupWithOptionalEncryption(payload, passphrase ?? '');
      const blob = new Blob([serialized.content], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = serialized.filename;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      return { encrypted: serialized.encrypted, filename: serialized.filename };
    },
    [
      bookmarks,
      dynamicColor,
      history,
      mode,
      officers,
      onboardingCompleted,
      palette,
      queues,
      readingPrefs,
      schedules,
    ]
  );

  const handleApplyMergedScheduleBundle = useCallback(
    (merged: {
      officers: Officer[];
      schedules: TahlilSchedule[];
      addedOfficersCount: number;
      addedSchedulesCount: number;
      updatedSchedulesCount: number;
    }) => {
      setOfficers(merged.officers);
      saveCommunityOfficers(merged.officers);
      setSchedules(merged.schedules);
      saveCommunitySchedules(merged.schedules);
      const nextQueues = syncQueuesWithOfficers(merged.officers, queues);
      setQueues(nextQueues);
      saveCommunityQueues(nextQueues);
      syncActiveWorkspaceSummary(workspaceStore, merged.officers, merged.schedules);
    },
    [queues, syncActiveWorkspaceSummary, workspaceStore]
  );

  const handleImportBackupJson = useCallback(
    (rawJson: string, policy: BackupImportPolicy = 'merge'): { ok: boolean; message: string } => {
      const validated = parseAndValidateBackupArchive(rawJson);
      if (!validated.ok) {
        return { ok: false, message: validated.error };
      }

      const archive = validated.preview.archive;
      const merged = mergeOrReplaceBackupArchive(
        {
          onboardingCompleted,
          officers,
          schedules,
          queues,
          history,
          bookmarks,
          lastReadingPosition: loadLastReadingPosition(),
          readingProgress: loadReadingProgressMap(),
        },
        archive,
        policy
      );

      setOnboardingCompleted(merged.onboardingCompleted);
      saveOnboardingCompleted(merged.onboardingCompleted);
      setOfficers(merged.officers);
      saveCommunityOfficers(merged.officers);
      setSchedules(merged.schedules);
      saveCommunitySchedules(merged.schedules);
      setQueues(merged.queues);
      saveCommunityQueues(merged.queues);
      setHistory(merged.history);
      saveCommunityHistory(merged.history);
      setBookmarks(merged.bookmarks);
      saveBookmarks(merged.bookmarks);
      saveLastReadingPosition(merged.lastReadingPosition);
      saveReadingProgressMap(merged.readingProgress);

      if (archive.preferences) {
        if (archive.preferences.palette) setPalette(archive.preferences.palette);
        if (archive.preferences.themeMode) setMode(archive.preferences.themeMode);
        if (typeof archive.preferences.dynamicColor === 'boolean') {
          setDynamicColor(archive.preferences.dynamicColor);
        }
        if (archive.preferences.reading) {
          setReadingPrefs(archive.preferences.reading);
          saveReadingPreferences(archive.preferences.reading);
        }
      }

      const activeStore =
        merged.officers.length > 0 || merged.schedules.length > 0
          ? ensureWorkspaceReady(workspaceStore)
          : workspaceStore;
      syncActiveWorkspaceSummary(activeStore, merged.officers, merged.schedules);

      const modeLabel = policy === 'replace' ? 'Timpa Semua' : 'Gabung Data';
      return {
        ok: true,
        message: `Pemulihan (${modeLabel}) berhasil: ${merged.officers.length} petugas, ${merged.schedules.length} jadwal, ${merged.history.length} riwayat, dan ${merged.bookmarks.length} markah.`,
      };
    },
    [
      bookmarks,
      ensureWorkspaceReady,
      history,
      officers,
      onboardingCompleted,
      queues,
      schedules,
      setDynamicColor,
      setMode,
      setPalette,
      syncActiveWorkspaceSummary,
      workspaceStore,
    ]
  );

  // Navigation helpers
  const pushHistoryGuard = useCallback((navId: PrimaryNavId) => {
    if (typeof window === 'undefined') return;
    try {
      const targetHash = `#${navId}`;
      window.history.pushState({ nashiraGuard: true, navId }, '', targetHash);
    } catch {
      // Ignore history API restriction
    }
  }, []);

  const replaceHistoryGuard = useCallback((navId: PrimaryNavId) => {
    if (typeof window === 'undefined') return;
    try {
      const targetHash = `#${navId}`;
      window.history.replaceState({ nashiraGuard: true, navId }, '', targetHash);
    } catch {
      // Ignore history API restriction
    }
  }, []);

  const navigateTo = useCallback(
    (nextNav: PrimaryNavId, fromBeranda = false) => {
      const prevNav = stateRef.current.activeNav;
      if (prevNav !== nextNav) {
        if (typeof window !== 'undefined') {
          tabScrollRef.current[prevNav] = window.scrollY;
        }
        if (nextNav === 'beranda' && !fromBeranda) {
          navHistoryRef.current = [];
        } else {
          const stack = navHistoryRef.current;
          if (stack[stack.length - 1] !== prevNav) {
            navHistoryRef.current = [...stack.slice(-23), prevNav];
          }
        }
      }
      setMountedNavs((prev) => {
        if (prev.has(nextNav)) return prev;
        const next = new Set(prev);
        next.add(nextNav);
        return next;
      });
      setActiveNav(nextNav);
      setCanReturnToBeranda(nextNav !== 'beranda' && (fromBeranda || navHistoryRef.current.length > 0));
      setReadingFullscreen(false);
      setExitPromptVisible(false);
      lastBackTimestampRef.current = 0;
      if (typeof window !== 'undefined') {
        if (!window.history.state?.nashiraGuard) {
          pushHistoryGuard(nextNav);
        } else {
          replaceHistoryGuard(nextNav);
        }
        window.scrollTo({ top: 0, behavior: 'auto' });
        window.requestAnimationFrame(() => {
          window.scrollTo({ top: 0, behavior: 'auto' });
        });
      }
    },
    [pushHistoryGuard, replaceHistoryGuard]
  );

  // Ensure opening any menu, tab, or subview starts cleanly from the top
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (
      activeNav === 'bacaan' &&
      readingSubView.type === 'quran' &&
      readingSubView.ayahNumber &&
      readingSubView.ayahNumber > 1
    ) {
      return;
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
    const rafId = window.requestAnimationFrame(() => {
      window.scrollTo({ top: 0, behavior: 'auto' });
    });
    return () => window.cancelAnimationFrame(rafId);
  }, [activeNav, readingSubView, ibadahTab, komunitasSection, jadwalSubView, petugasSubView, akunSubView]);

  const handleSelectNav = useCallback(
    (nextNav: PrimaryNavId) => {
      navigateTo(nextNav, false);
    },
    [navigateTo]
  );

  const handleDashboardRoute = useCallback(
    (nextNav: PrimaryNavId, contextLabel?: string) => {
      if (nextNav === 'bacaan') {
        if (!contextLabel) {
          setReadingSubView({ type: 'role-select' });
        } else if (contextLabel === 'Quran') {
          setReadingSubView({ type: 'quran' });
        } else if (contextLabel.startsWith('Quran:')) {
          const parts = contextLabel.slice('Quran:'.length).split(':');
          const parsedSurah = Number(parts[0]);
          const parsedAyah = parts[1] ? Number(parts[1]) : undefined;
          setReadingSubView({
            type: 'quran',
            surahNumber:
              Number.isFinite(parsedSurah) && parsedSurah >= 1 && parsedSurah <= 114
                ? parsedSurah
                : undefined,
            ayahNumber:
              parsedAyah && Number.isFinite(parsedAyah) && parsedAyah >= 1
                ? parsedAyah
                : undefined,
          });
        } else if (contextLabel === 'Cari Ayat') {
          setReadingSubView({ type: 'cari-ayat' });
        } else if (contextLabel === 'Maulid & Qasidah' || contextLabel === 'Maulid') {
          setReadingSubView({ type: 'maulid', bookId: null });
        } else if (contextLabel === 'Dzikir & Doa') {
          setReadingSubView({ type: 'dzikir-doa', tab: 'doa-harian' });
        } else if (contextLabel.startsWith('Doa:')) {
          const [, catId, itemId] = contextLabel.split(':');
          setReadingSubView({
            type: 'dzikir-doa',
            tab: 'doa-harian',
            categoryId: catId || null,
            itemId: itemId || null,
          });
        } else if (contextLabel === 'Wirid') {
          setReadingSubView({ type: 'dzikir-doa', tab: 'wirid' });
        } else if (contextLabel.startsWith('Wirid:')) {
          const [, catId, itemId] = contextLabel.split(':');
          setReadingSubView({
            type: 'dzikir-doa',
            tab: 'wirid',
            categoryId: catId || null,
            itemId: itemId || null,
          });
        } else if (contextLabel === 'Wirid Pagi' || contextLabel === 'Wirid Petang') {
          setReadingSubView({
            type: 'dzikir-doa',
            tab: 'pagi-petang',
            pagiPetangMode: contextLabel === 'Wirid Petang' ? 'petang' : 'pagi',
          });
        } else if (contextLabel === 'Tahlil' || contextLabel.includes('(Tahlil)')) {
          setReadingSubView({ type: 'tahlil' });
        } else if (contextLabel === 'Khutbah') {
          setReadingSubView({ type: 'khutbah', khutbahId: null });
        } else if (contextLabel === 'Asmaul Husna') {
          setReadingSubView({ type: 'asmaul-husna' });
        } else if (
          contextLabel === 'Markah Tersimpan' ||
          contextLabel.includes(t.beranda.cardMarkersTitle) ||
          contextLabel.includes('Markah')
        ) {
          setReadingSubView({ type: 'bookmarks' });
        } else if (contextLabel.startsWith('Lanjutkan Bacaan:')) {
          const last = loadLastReadingPosition();
          if (last?.category === 'tahlil') {
            setReadingSubView({ type: 'tahlil' });
          } else {
            setReadingSubView({ type: 'reader', category: last?.category ?? 'yasin' });
          }
        } else if (contextLabel === 'MC' || contextLabel.includes('(MC)')) {
          setReadingSubView({ type: 'reader', category: 'mc' });
        } else if (
          contextLabel === 'Yasin' ||
          contextLabel === 'Surat Yasin' ||
          contextLabel.includes('(Yasin)')
        ) {
          setReadingSubView({ type: 'reader', category: 'yasin' });
        } else if (contextLabel === 'Doa' || contextLabel.includes('(Doa)')) {
          setReadingSubView({ type: 'reader', category: 'doa' });
        } else if (contextLabel.startsWith('Shalawat:')) {
          setReadingSubView({
            type: 'shalawat',
            selectedId: contextLabel.slice('Shalawat:'.length) || null,
          });
        } else if (
          contextLabel === 'Shalawat' ||
          contextLabel.includes(t.beranda.cardShalawatTitle) ||
          contextLabel.includes('Shalawat')
        ) {
          setReadingSubView({ type: 'shalawat', selectedId: null });
        } else {
          setReadingSubView({ type: 'role-select' });
        }
      } else if (nextNav === 'ibadah') {
        if (contextLabel === 'Kiblat') {
          setIbadahTab('kiblat');
        } else if (contextLabel === 'Tasbih') {
          setIbadahTab('tasbih');
        } else if (contextLabel === 'Pengingat') {
          setIbadahTab('pengingat');
        } else if (contextLabel === 'Panduan Sholat') {
          setPanduanSholatFocusId(null);
          setIbadahTab('panduan-sholat');
        } else if (contextLabel?.startsWith('PanduanSholat:')) {
          setPanduanSholatFocusId(contextLabel.slice('PanduanSholat:'.length) || null);
          setIbadahTab('panduan-sholat');
        } else if (contextLabel === 'Tutorial Ibadah') {
          setIbadahTab('tutorial');
        } else if (contextLabel === 'Kalkulator Zakat' || contextLabel === 'Zakat') {
          setIbadahTab('zakat');
        } else if (contextLabel === 'Zakat & Sedekah') {
          setIbadahTab('zakat-info');
        } else if (contextLabel === 'Kalkulator Waris') {
          setIbadahTab('waris');
        } else if (contextLabel === 'Ramadhan') {
          setIbadahTab('ramadhan');
        } else if (contextLabel === 'Kalender Hijriah' || contextLabel === 'Kalender') {
          setIbadahTab('kalender');
        } else if (contextLabel === 'Hitung Selametan' || contextLabel === 'Selametan') {
          setIbadahTab('selametan');
        } else if (contextLabel === 'Ahli Kubur') {
          setIbadahTab('ahli-kubur');
        } else if (
          contextLabel === 'Masjid & Mushola Terdekat' ||
          contextLabel === 'Masjid Terdekat'
        ) {
          setIbadahTab('masjid-terdekat');
        } else {
          setIbadahTab('jadwal');
        }
      } else if (nextNav === 'komunitas') {
        if (contextLabel === 'RuangDoa') {
          setPrayerRoomFocusSignal((c) => c + 1);
        } else {
          setKomunitasSection('jadwal');
          setJadwalSubView({ type: 'calendar' });
        }
      } else if (nextNav === 'beranda' && contextLabel === 'Widget Sholat') {
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            window.dispatchEvent(new CustomEvent('nashira-open-widget-modal'));
          }, 60);
        }
      }
      navigateTo(nextNav, true);
    },
    [navigateTo, t.beranda.cardMarkersTitle, t.beranda.cardShalawatTitle]
  );

  const openMajelisStage = useCallback(
    (stage: MajelisStageKey, session: MajelisSessionConfig) => {
      if (stage === 'mc') {
        setReadingSubView({ type: 'reader', category: 'mc' });
      } else if (stage === 'yasin') {
        setReadingSubView({ type: 'reader', category: 'yasin' });
      } else if (stage === 'tahlil') {
        const version: 'ringkas' | 'lengkap' = session.tahlilVersionLabel
          ?.toLowerCase()
          .includes('lengkap')
          ? 'lengkap'
          : 'ringkas';
        setReadingSubView({ type: 'tahlil', initialVersion: version });
      } else {
        setReadingSubView({ type: 'reader', category: 'doa' });
      }
      navigateTo('bacaan', true);
    },
    [navigateTo]
  );

  const handleStartScheduleMajelis = useCallback(
    (schedule: TahlilSchedule) => {
      let ahliKuburLine = '';
      if (schedule.sourceKind === 'selametan' && schedule.title.includes('·')) {
        ahliKuburLine = schedule.title.split('·').slice(1).join('·').trim();
      }
      const session: MajelisSessionConfig = {
        id: `majelis_${schedule.id}`,
        title: schedule.title,
        hostName: schedule.location || 'Kediaman Tuan Rumah',
        ahliKuburLine: ahliKuburLine || undefined,
        tahlilVersionLabel: schedule.tahlilVersionLabel || 'Tahlil Ringkas',
        assignments: schedule.assignments,
        currentStage: 'mc',
        returnNav: 'komunitas',
      };
      setMajelisSession(session);
      openMajelisStage('mc', session);
    },
    [openMajelisStage]
  );

  const handleStartSelametanMajelis = useCallback(
    (payload: { subjectName: string; milestone: SelametanMilestone }) => {
      const session: MajelisSessionConfig = {
        id: `majelis_slm_${payload.milestone.key}_${Date.now()}`,
        title: `Kirim Doa ${payload.milestone.dayCountLabel} · ${payload.subjectName}`,
        hostName: 'Kediaman Keluarga',
        ahliKuburLine: payload.subjectName,
        tahlilVersionLabel: 'Tahlil Lengkap',
        currentStage: 'mc',
        returnNav: 'ibadah',
        returnIbadahTab: 'selametan',
      };
      setMajelisSession(session);
      openMajelisStage('mc', session);
    },
    [openMajelisStage]
  );

  const handleChangeMajelisStage = useCallback(
    (stage: MajelisStageKey) => {
      setMajelisSession((prev) => {
        if (!prev) return prev;
        const nextSession: MajelisSessionConfig = { ...prev, currentStage: stage };
        openMajelisStage(stage, nextSession);
        return nextSession;
      });
    },
    [openMajelisStage]
  );

  const handleExitMajelisSession = useCallback(() => {
    const active = stateRef.current.majelisSession;
    setReadingFullscreen(false);
    setMajelisSession(null);
    if (!active) {
      setReadingSubView({ type: 'role-select' });
      return;
    }
    if (active.returnNav === 'ibadah') {
      setIbadahTab((active.returnIbadahTab as IbadahSubTab) || 'selametan');
      navigateTo('ibadah', false);
    } else {
      setKomunitasSection('jadwal');
      navigateTo('komunitas', false);
    }
  }, [navigateTo]);

  // Sync URL hash changes
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onHashChange = () => {
      const next = readInitialNavFromHash();
      setMountedNavs((prev) => {
        if (prev.has(next)) return prev;
        const set = new Set(prev);
        set.add(next);
        return set;
      });
      setActiveNav(next);
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  // Dedicated auto-hide timer routed through unified GlobalToast portal
  useEffect(() => {
    if (!exitPromptVisible || typeof window === 'undefined') return;
    showGlobalToast(t.beranda.exitAppPrompt, { durationMs: 2000 });
    const timer = window.setTimeout(() => {
      setExitPromptVisible(false);
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [exitPromptVisible, t.beranda.exitAppPrompt]);

  // Multi-step back navigation & Android/Browser/Capacitor back button handler
  const handleStepBack = useCallback((): { handled: boolean; nextNav?: PrimaryNavId } => {
    if (typeof window !== 'undefined') {
      const overlayEv = new CustomEvent('nashira-handle-back', { cancelable: true });
      window.dispatchEvent(overlayEv);
      if (overlayEv.defaultPrevented) {
        return { handled: true };
      }
    }

    const s = stateRef.current;
    if (s.introModalOpen) {
      if (s.onboardingCompleted) {
        setIntroModalOpen(false);
      }
      // Consume back press when onboarding is active so user cannot bypass mandatory onboarding
      return { handled: true };
    }
    if (s.notifOpen) {
      setNotifOpen(false);
      return { handled: true };
    }
    if (s.apkPopupOpen) {
      dismissApkPopupRef.current();
      return { handled: true };
    }
    if (nestedBackHandlerRef.current && nestedBackHandlerRef.current()) {
      return { handled: true };
    }
    if (s.activeNav === 'bacaan') {
      if (s.readingFullscreen) {
        setReadingFullscreen(false);
        return { handled: true };
      }
      if (s.majelisSession) {
        handleExitMajelisSession();
        return { handled: true };
      }
      if (s.readingSubView.type !== 'role-select') {
        setReadingSubView({ type: 'role-select' });
        return { handled: true };
      }
    }
    if (s.activeNav === 'ibadah' && s.ibadahTab !== 'jadwal') {
      setIbadahTab('jadwal');
      return { handled: true };
    }
    if (s.activeNav === 'komunitas') {
      if (s.komunitasSection === 'jadwal' && s.jadwalSubView.type !== 'calendar') {
        setJadwalSubView({ type: 'calendar' });
        return { handled: true };
      }
      if (s.komunitasSection === 'petugas' && s.petugasSubView.type !== 'roster') {
        setPetugasSubView({ type: 'roster' });
        return { handled: true };
      }
    }
    if (s.activeNav === 'akun' && s.akunSubView !== 'menu') {
      setAkunSubView('menu');
      return { handled: true };
    }
    if (s.activeNav !== 'beranda') {
      if (typeof window !== 'undefined') {
        tabScrollRef.current[s.activeNav] = window.scrollY;
      }
      const poppedPrev = navHistoryRef.current.pop();
      const targetNav: PrimaryNavId =
        poppedPrev && poppedPrev !== s.activeNav ? poppedPrev : 'beranda';
      if (targetNav === 'beranda') {
        navHistoryRef.current = [];
      }
      setMountedNavs((prev) => {
        if (prev.has(targetNav)) return prev;
        const next = new Set(prev);
        next.add(targetNav);
        return next;
      });
      setActiveNav(targetNav);
      setCanReturnToBeranda(targetNav !== 'beranda' && navHistoryRef.current.length > 0);
      setReadingFullscreen(false);
      setExitPromptVisible(false);
      replaceHistoryGuard(targetNav);
      if (typeof window !== 'undefined') {
        window.requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: 'auto' }));
      }
      return { handled: true, nextNav: targetNav };
    }
    return { handled: false };
  }, [handleExitMajelisSession, replaceHistoryGuard]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    let isMounted = true;

    // Seed initial history guard entry so browser/gesture Back never immediately exits the app
    if (!window.history.state?.nashiraGuard) {
      try {
        window.history.replaceState({ nashiraRoot: true }, '', window.location.hash || '#beranda');
        window.history.pushState(
          { nashiraGuard: true, navId: stateRef.current.activeNav },
          '',
          window.location.hash || '#beranda'
        );
      } catch {
        // Ignore history restriction
      }
    }

    const triggerDoubleBackExitWarning = (): boolean => {
      const now = Date.now();
      if (now - lastBackTimestampRef.current < 2000) {
        setExitPromptVisible(false);
        return true;
      }
      lastBackTimestampRef.current = now;
      setExitPromptVisible(true);
      return false;
    };

    const handleBackNavigation = () => {
      const now = Date.now();
      // Prevent duplicate dispatches from simultaneous Capacitor backButton & MainActivity callback
      if (now - backDebounceRef.current < 90) return;
      backDebounceRef.current = now;

      const step = handleStepBack();
      if (step.handled) {
        setExitPromptVisible(false);
        lastBackTimestampRef.current = 0;
        return;
      }

      if (triggerDoubleBackExitWarning()) {
        const nativeBridge = window as unknown as {
          NashiraAndroidBack?: { exitApp?: () => void };
          Capacitor?: { Plugins?: { App?: { exitApp?: () => void } } };
        };
        if (nativeBridge.NashiraAndroidBack?.exitApp) {
          nativeBridge.NashiraAndroidBack.exitApp();
          return;
        }
        if (nativeBridge.Capacitor?.Plugins?.App?.exitApp) {
          nativeBridge.Capacitor.Plugins.App.exitApp();
        }
      }
    };

    const handlePopState = () => {
      const now = Date.now();
      if (now - backDebounceRef.current < 90) return;
      backDebounceRef.current = now;

      const step = handleStepBack();
      if (step.handled) {
        setExitPromptVisible(false);
        lastBackTimestampRef.current = 0;
        pushHistoryGuard(step.nextNav ?? stateRef.current.activeNav);
        return;
      }
      const allowBrowserExit = triggerDoubleBackExitWarning();
      if (!allowBrowserExit) {
        pushHistoryGuard('beranda');
      }
    };

    const nativeWin = window as unknown as {
      NashiraAndroidBack?: { exitApp?: () => void };
      __nashiraOnNativeBack?: () => void;
      Capacitor?: {
        Plugins?: {
          App?: {
            addListener?: (
              eventName: string,
              callback: () => void
            ) => Promise<{ remove: () => void }> | { remove: () => void };
          };
        };
      };
    };

    nativeWin.__nashiraOnNativeBack = handleBackNavigation;
    window.addEventListener('popstate', handlePopState);

    let removeCapacitorListener: (() => void) | null = null;
    const capApp = nativeWin.Capacitor?.Plugins?.App;
    // Only bind Capacitor backButton when MainActivity's custom bridge isn't already routing hardware back
    if (capApp?.addListener && !nativeWin.NashiraAndroidBack?.exitApp) {
      try {
        const listener = capApp.addListener('backButton', handleBackNavigation);
        if (listener && typeof (listener as Promise<{ remove: () => void }>).then === 'function') {
          void (listener as Promise<{ remove: () => void }>).then((handle) => {
            if (!isMounted) {
              handle.remove();
            } else {
              removeCapacitorListener = () => handle.remove();
            }
          });
        } else if (listener && typeof (listener as { remove: () => void }).remove === 'function') {
          removeCapacitorListener = () => (listener as { remove: () => void }).remove();
        }
      } catch {
        // Ignore Capacitor listener errors in non-native environments
      }
    }

    return () => {
      isMounted = false;
      delete nativeWin.__nashiraOnNativeBack;
      window.removeEventListener('popstate', handlePopState);
      if (removeCapacitorListener) removeCapacitorListener();
    };
  }, [handleStepBack, pushHistoryGuard]);

  // Notification Center feed
  const prayerNames: Record<PrayerKey, string> = useMemo(
    () => ({
      subuh: t.beranda.prayerSubuh,
      dzuhur: t.beranda.prayerDzuhur,
      ashar: t.beranda.prayerAshar,
      maghrib: t.beranda.prayerMaghrib,
      isya: t.beranda.prayerIsya,
    }),
    [t.beranda]
  );

  const nextUpcomingSchedule = useMemo(
    () =>
      schedules
        .filter((s) => s.status === 'scheduled')
        .sort((a, b) => a.dateISO.localeCompare(b.dateISO))[0] ?? null,
    [schedules]
  );

  const lastReadingForNotif = useMemo(() => {
    const stored = loadLastReadingPosition();
    return (
      stored ?? {
        category: 'yasin' as const,
        contentId: 'yasin_001',
        sequence: 1,
        updatedAt: '',
      }
    );
  }, [readingIndices]);

  const rawNotifications = useMemo(
    () =>
      buildNotificationFeed({
        prayerSchedule: prayerTracker.schedule,
        regionSelection: prayerTracker.regionSelection,
        nextSchedule: nextUpcomingSchedule,
        lastReading: lastReadingForNotif,
        bookmarkCount: bookmarks.length,
        apkCheck: apkUpdater.checkResult,
        prayerNames,
        notificationsStrings: t.notifications,
        prePrayer10mEnabled: prayerTracker.reminderSettings.prePrayer10mEnabled ?? true,
        wiridReminderEnabled: prayerTracker.reminderSettings.wiridReminderEnabled ?? true,
      }),
    [
      apkUpdater.checkResult,
      bookmarks.length,
      lastReadingForNotif,
      nextUpcomingSchedule,
      prayerNames,
      prayerTracker.regionSelection,
      prayerTracker.reminderSettings.prePrayer10mEnabled,
      prayerTracker.reminderSettings.wiridReminderEnabled,
      prayerTracker.schedule,
      t.notifications,
    ]
  );

  const notifications = useMemo(
    () => filterClearedNotifications(rawNotifications, notifClearedIds),
    [notifClearedIds, rawNotifications]
  );

  const unreadNotifCount = useMemo(
    () =>
      filterArchivedNotifications(notifications, notifArchivedIds, 'exclude-archived').filter(
        (n) => !notifReadIds.includes(n.id)
      ).length,
    [notifArchivedIds, notifReadIds, notifications]
  );

  const handleMarkNotificationRead = useCallback(
    (item: NotificationFeedItem) => {
      if (notifReadIds.includes(item.id)) return;
      const nextRead = [...notifReadIds, item.id];
      setNotifReadIds(nextRead);
      saveStringArrayStorage(NOTIF_READ_IDS_KEY, nextRead);
    },
    [notifReadIds]
  );

  const handleMarkNotificationUnread = useCallback(
    (item: NotificationFeedItem) => {
      if (!notifReadIds.includes(item.id)) return;
      const nextRead = notifReadIds.filter((id) => id !== item.id);
      setNotifReadIds(nextRead);
      saveStringArrayStorage(NOTIF_READ_IDS_KEY, nextRead);
    },
    [notifReadIds]
  );

  const handleMarkAllNotificationsRead = useCallback(
    (itemsToMark: NotificationFeedItem[]) => {
      const merged = Array.from(new Set([...notifReadIds, ...itemsToMark.map((n) => n.id)]));
      setNotifReadIds(merged);
      saveStringArrayStorage(NOTIF_READ_IDS_KEY, merged);
    },
    [notifReadIds]
  );

  const handleArchiveNotification = useCallback(
    (item: NotificationFeedItem) => {
      const nextArchived = mergeArchivedNotificationIds(notifArchivedIds, [item]);
      setNotifArchivedIds(nextArchived);
      saveStringArrayStorage(NOTIF_ARCHIVED_IDS_KEY, nextArchived);
    },
    [notifArchivedIds]
  );

  const handleUnarchiveNotification = useCallback(
    (item: NotificationFeedItem) => {
      const nextArchived = removeArchivedNotificationId(notifArchivedIds, item.id);
      setNotifArchivedIds(nextArchived);
      saveStringArrayStorage(NOTIF_ARCHIVED_IDS_KEY, nextArchived);
    },
    [notifArchivedIds]
  );

  const handleSelectNotification = useCallback(
    (item: NotificationFeedItem) => {
      if (!notifReadIds.includes(item.id)) {
        const nextRead = [...notifReadIds, item.id];
        setNotifReadIds(nextRead);
        saveStringArrayStorage(NOTIF_READ_IDS_KEY, nextRead);
      }
      setNotifOpen(false);
      if (item.actionType === 'prayer-modal') {
        setIbadahTab('pengingat');
        navigateTo('ibadah', false);
      } else if (item.actionType === 'wirid-pagi-petang') {
        setReadingSubView({
          type: 'dzikir-doa',
          tab: 'pagi-petang',
          pagiPetangMode: item.targetId === 'petang' ? 'petang' : 'pagi',
        });
        navigateTo('bacaan', false);
      } else if (item.actionType === 'jadwal-tab' || item.actionType === 'event-detail') {
        setKomunitasSection('jadwal');
        setJadwalSubView(
          item.actionType === 'event-detail' && item.targetId
            ? { type: 'detail', scheduleId: item.targetId }
            : { type: 'calendar' }
        );
        navigateTo('komunitas', false);
      } else if (item.actionType === 'resume-reading') {
        const last = loadLastReadingPosition();
        setReadingSubView({ type: 'reader', category: last?.category ?? 'yasin' });
        navigateTo('bacaan', false);
      } else if (item.actionType === 'bookmarks') {
        setReadingSubView({ type: 'bookmarks' });
        navigateTo('bacaan', false);
      } else if (item.actionType === 'apk-update') {
        apkUpdater.setPopupOpen(true);
      }
    },
    [apkUpdater, navigateTo, notifReadIds]
  );

  // Route direct notification deep-links (URL ?open=..., pending cold-start native route, or SW click messages)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const applyRouteTarget = (target?: string | null) => {
      if (target === 'wirid-pagi' || target === 'wirid-petang') {
        setReadingSubView({
          type: 'dzikir-doa',
          tab: 'pagi-petang',
          pagiPetangMode: target === 'wirid-petang' ? 'petang' : 'pagi',
        });
        navigateTo('bacaan', false);
      } else if (target === 'quran') {
        setReadingSubView({ type: 'quran' });
        navigateTo('bacaan', true);
      } else if (target === 'kiblat') {
        setIbadahTab('kiblat');
        navigateTo('ibadah', true);
      } else if (target === 'tasbih') {
        setIbadahTab('tasbih');
        navigateTo('ibadah', true);
      } else if (target === 'jadwal') {
        setIbadahTab('jadwal');
        navigateTo('ibadah', true);
      } else if (target === 'ibadah') {
        setIbadahTab('pengingat');
        navigateTo('ibadah', false);
      } else if (target === 'daily-insight') {
        navigateTo('beranda', true);
        window.setTimeout(() => {
          const el = document.querySelector('[data-home-section="daily-insight"]');
          if (el instanceof HTMLElement) {
            el.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 280);
      } else if (target === 'apk-update') {
        openApkPopupRef.current(true);
      }
    };

    const winWithPending = window as unknown as {
      __nashiraPendingNotificationRoute?: string | null;
    };
    if (winWithPending.__nashiraPendingNotificationRoute) {
      const pending = winWithPending.__nashiraPendingNotificationRoute;
      winWithPending.__nashiraPendingNotificationRoute = null;
      applyRouteTarget(pending);
    }

    const params = new URLSearchParams(window.location.search);
    const openParam = params.get('open');
    if (openParam) {
      applyRouteTarget(openParam);
      try {
        const cleanUrl = `${window.location.pathname}${window.location.hash}`;
        window.history.replaceState(window.history.state, '', cleanUrl);
      } catch {
        // Ignore history restriction
      }
    }

    const onCustomRoute = (ev: Event) => {
      const custom = ev as CustomEvent<{ routeTarget?: string }>;
      winWithPending.__nashiraPendingNotificationRoute = null;
      applyRouteTarget(custom.detail?.routeTarget);
    };
    const onSwMessage = (ev: MessageEvent) => {
      const msg = ev.data as { type?: string; routeTarget?: string } | undefined;
      if (msg?.type === 'NASHIRA_NOTIFICATION_CLICK') {
        applyRouteTarget(msg.routeTarget);
      }
    };

    window.addEventListener('nashira-notification-route', onCustomRoute);
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.addEventListener('message', onSwMessage);
    }
    return () => {
      window.removeEventListener('nashira-notification-route', onCustomRoute);
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.removeEventListener('message', onSwMessage);
      }
    };
  }, [navigateTo]);

  const activeItem = getPrimaryNavItem(activeNav);

  const hasNestedBack =
    (activeNav === 'bacaan' && readingSubView.type !== 'role-select') ||
    (activeNav === 'ibadah' && ibadahTab !== 'jadwal') ||
    (activeNav === 'komunitas' &&
      ((komunitasSection === 'jadwal' && jadwalSubView.type !== 'calendar') ||
        (komunitasSection === 'petugas' && petugasSubView.type !== 'roster'))) ||
    (activeNav === 'akun' && akunSubView !== 'menu') ||
    canReturnToBeranda;

  const customShalawatCount = useMemo(
    () => shalawatList.filter((item) => item.isCustom).length,
    [shalawatList]
  );

  const [quranSettingsSignal, setQuranSettingsSignal] = useState(0);
  const [prayerRoomFocusSignal, setPrayerRoomFocusSignal] = useState(0);

  const isHomeTopBar = activeNav === 'beranda' && !hasNestedBack;
  const isQuranDirectoryTopBar =
    activeNav === 'bacaan' && readingSubView.type === 'quran';

  const topBarActions = isHomeTopBar ? (
    <HeaderActionPill className="!px-1 !gap-0.5">
      <button
        type="button"
        onClick={() => {
          setIbadahTab('kiblat');
          navigateTo('ibadah', true);
        }}
        aria-label={ext.header.qiblaTitle}
        title={ext.header.qiblaTitle}
        className="nashira-tap w-[38px] h-[38px] rounded-full flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.1)]"
        style={{ color: 'var(--nashira-text)' }}
      >
        <Compass className="w-[18px] h-[18px]" />
      </button>

      <button
        type="button"
        onClick={() => {
          setNotifOpen(true);
        }}
        aria-label={t.notifications.title}
        title={t.notifications.title}
        className="relative nashira-tap w-[38px] h-[38px] rounded-full flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.1)]"
        style={{ color: 'var(--nashira-text)' }}
      >
        <Bell className="w-[18px] h-[18px]" />
        {unreadNotifCount > 0 && (
          <span
            aria-label={`${unreadNotifCount} belum dibaca`}
            className="absolute -top-0.5 right-0 min-w-[18px] h-[18px] px-1 rounded-full text-[10px] font-bold flex items-center justify-center tabular-nums pointer-events-none"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            {unreadNotifCount}
          </span>
        )}
      </button>

      <button
        type="button"
        onClick={() => {
          setMode(resolvedDark ? 'light' : 'dark');
        }}
        aria-label={resolvedDark ? t.nav.lightMode : t.nav.darkMode}
        title={resolvedDark ? ext.header.lightModeTitle : ext.header.darkModeTitle}
        className="nashira-tap w-[38px] h-[38px] rounded-full flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.1)]"
        style={{ color: 'var(--nashira-text)' }}
      >
        {resolvedDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
      </button>
    </HeaderActionPill>
  ) : isQuranDirectoryTopBar ? (
    <HeaderActionPill className="!h-[38px] sm:!h-[44px]">
      <button
        type="button"
        onClick={() => {
          setReadingSubView({ type: 'cari-ayat' });
        }}
        aria-label={ext.header.searchAyah}
        title={ext.header.searchAyah}
        className="nashira-tap h-[34px] sm:h-[40px] px-1.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-150 hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.1)]"
        style={{ color: 'var(--nashira-primary)' }}
      >
        <Search className="w-3.5 h-3.5 shrink-0" />
        <span>{ext.header.searchAyah}</span>
      </button>

      <HeaderPillDivider />

      <button
        type="button"
        onClick={() => {
          setQuranSettingsSignal((c) => c + 1);
        }}
        aria-label={ext.header.quranSettings}
        title={ext.header.quranSettings}
        className="nashira-tap h-[34px] sm:h-[40px] px-1.5 sm:px-3 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 sm:gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-150 hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.1)]"
        style={{ color: 'var(--nashira-text)' }}
      >
        <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
        <span>{ext.header.quranSettings}</span>
      </button>
    </HeaderActionPill>
  ) : undefined;

  const navLabels: Partial<Record<PrimaryNavId, string>> = useMemo(
    () => ({
      beranda: t.nav.beranda,
      bacaan: t.nav.bacaan,
      ibadah: t.nav.ibadah,
      komunitas: t.nav.komunitas,
      akun: t.nav.akun,
    }),
    [t.nav]
  );

  const localizedPageTitle = useMemo(() => {
    if (activeNav === 'bacaan') {
      if (readingSubView.type === 'role-select') return navLabels.bacaan ?? activeItem.pageTitle;
      if (readingSubView.type === 'quran') return 'Al-Qur’an & Tafsir';
      if (readingSubView.type === 'cari-ayat') return 'Cari Ayat Al-Qur’an';
      if (readingSubView.type === 'maulid') return 'Maulid & Qasidah';
      if (readingSubView.type === 'dzikir-doa') return bacaanSubTitle || 'Wirid & Doa';
      if (readingSubView.type === 'asmaul-husna') return '99 Asmaul Husna';
      if (readingSubView.type === 'tahlil') return bacaanSubTitle || t.beranda.cardTahlilTitle;
      if (readingSubView.type === 'khutbah') return bacaanSubTitle || 'Naskah Khutbah';
      if (readingSubView.type === 'shalawat') return t.shalawat.pageTitle;
      if (readingSubView.type === 'preferences') return t.bacaan.prefsTitle;
      if (readingSubView.type === 'bookmarks') return t.bacaan.bookmarksTitle;
      if (readingSubView.type === 'reader') {
        const meta = OFFICER_ROLE_METADATA[readingSubView.category];
        return meta?.label ?? (navLabels.bacaan ?? activeItem.pageTitle);
      }
    }

    if (activeNav === 'ibadah' && ibadahTab !== 'jadwal') {
      const isEn = language === 'EN';
      const isMs = language === 'MS';
      const ibadahTitles: Partial<Record<IbadahSubTab, string>> = {
        pengingat: isEn ? 'Adhan Reminders' : isMs ? 'Peringatan Azan' : 'Pengingat Adzan',
        kiblat: isEn ? 'Qibla Compass' : isMs ? 'Kompas Kiblat' : 'Kompas Kiblat',
        tasbih: isEn ? 'Digital Tasbih' : isMs ? 'Tasbih Digital' : 'Tasbih Digital',
        'panduan-sholat': t.ibadah.pillPanduanSholat,
        tutorial: t.ibadah.pillTutorial,
        zakat: t.ibadah.pillZakat,
        'zakat-info': isEn ? 'Zakat & Sadaqah' : isMs ? 'Zakat & Sedekah' : 'Zakat & Sedekah',
        waris: t.ibadah.pillWaris,
        ramadhan: t.ibadah.pillRamadhan,
        kalender: isEn
          ? 'Hijri Calendar & Weton'
          : isMs
            ? 'Kalendar Hijrah & Weton'
            : 'Kalender Hijriah & Weton',
        selametan: t.ibadah.pillSelametan,
        'ahli-kubur': t.ibadah.pillAhliKubur,
        'masjid-terdekat': t.ibadah.pillMasjid,
      };
      return ibadahTitles[ibadahTab] ?? (navLabels.ibadah ?? activeItem.pageTitle);
    }

    if (activeNav === 'komunitas') {
      if (komunitasSection === 'jadwal' && jadwalSubView.type !== 'calendar') {
        if (jadwalSubView.type === 'form') {
          return jadwalSubView.editingId ? t.jadwal.editEventTitle : t.jadwal.addEventTitle;
        }
        return t.jadwal.detailTitle;
      }
      if (komunitasSection === 'petugas' && petugasSubView.type !== 'roster') {
        if (petugasSubView.type === 'form') {
          return petugasSubView.editingId ? 'Ubah Data Petugas' : 'Tambah Petugas Baru';
        }
        return 'Atur Penugasan Petugas';
      }
    }

    if (activeNav === 'akun' && akunSubView !== 'menu') {
      if (akunSubView === 'my-profile') return t.profile.manageProfile;
      if (akunSubView === 'security') return t.profile.passwordSecurity;
      if (akunSubView === 'faq') return t.profile.faq;
      if (akunSubView === 'privacy') return t.profile.privacyPolicy;
      if (akunSubView === 'help') return t.profile.helpSupport;
      if (akunSubView === 'feedback') return t.profile.feedback;
      if (akunSubView === 'prayer-notifications') return t.profile.prayerReminders;
      if (akunSubView === 'theme') return t.profile.themeDisplay;
      if (akunSubView === 'language') return t.profile.language;
      if (akunSubView === 'backup') return t.profile.dataBackup;
      if (akunSubView === 'about' || akunSubView === 'apk-update') return t.profile.aboutNashira;
    }

    return navLabels[activeNav] ?? activeItem.pageTitle;
  }, [
    activeItem.pageTitle,
    activeNav,
    akunSubView,
    bacaanSubTitle,
    ibadahTab,
    jadwalSubView,
    komunitasSection,
    language,
    navLabels,
    petugasSubView,
    readingSubView,
    t.bacaan.bookmarksTitle,
    t.bacaan.prefsTitle,
    t.beranda.cardTahlilTitle,
    t.ibadah.pillAhliKubur,
    t.ibadah.pillMasjid,
    t.ibadah.pillPanduanSholat,
    t.ibadah.pillRamadhan,
    t.ibadah.pillSelametan,
    t.ibadah.pillTutorial,
    t.ibadah.pillWaris,
    t.ibadah.pillZakat,
    t.jadwal.addEventTitle,
    t.jadwal.detailTitle,
    t.jadwal.editEventTitle,
    t.profile.aboutNashira,
    t.profile.dataBackup,
    t.profile.faq,
    t.profile.feedback,
    t.profile.helpSupport,
    t.profile.language,
    t.profile.manageProfile,
    t.profile.passwordSecurity,
    t.profile.prayerReminders,
    t.profile.privacyPolicy,
    t.profile.themeDisplay,
    t.shalawat.pageTitle,
  ]);

  const showFrontAuthGate = onboardingCompleted && !introModalOpen && !authUser && !authGateDismissed;

  // Front Full-Screen Auth Gate: rendered directly after splash/onboarding completes,
  // with NO bottom navigation bar, NO top header, and NO close `X` button.
  if (showFrontAuthGate) {
    return (
      <>
        <NashiraAuthModal
          open
          isGate
          showCloseButton={false}
          onClose={() => {}}
          onAuthenticated={(user) => {
            syncAuthenticatedAccount(user);
            setActiveNav('beranda');
          }}
          onContinueOffline={() => {
            saveAuthGateDismissed('offline');
            setAuthGateDismissed(true);
            setActiveNav('beranda');
          }}
          onOpenTerms={() => {
            saveAuthGateDismissed('offline');
            setAuthGateDismissed(true);
            setAkunSubView('privacy');
            setActiveNav('akun');
            setMountedNavs((prev) => new Set(prev).add('akun'));
          }}
        />
        <GlobalToastHost />
      </>
    );
  }

  return (
    <>
      <AppShell
        activeNav={activeNav}
        onSelectNav={handleSelectNav}
        pageTitle={localizedPageTitle}
        canGoBack={hasNestedBack}
        onBack={() => {
          void handleStepBack();
        }}
        backLabel={t.nav.back}
        navLabels={navLabels}
        brandTagline={t.beranda.heroBadge}
        brandFooterSubtitle={t.nav.offlineFooter}
        topBarActions={topBarActions}
        hideChrome={activeNav === 'bacaan' && readingFullscreen}
        hideTopBar={
          (activeNav === 'bacaan' &&
            (continuousReaderActive || readingSubView.type === 'preferences')) ||
          activeNav === 'akun'
        }
        secondaryPane={<NeutralSecondaryPane item={activeItem} />}
      >
        {/* Keep-Alive Mounted Primary Tabs with Smooth Entry & Scroll Preservation */}
        {mountedNavs.has('beranda') && (
          <div
            className={activeNav === 'beranda' ? 'nashira-view-enter' : 'hidden'}
            aria-hidden={activeNav !== 'beranda'}
          >
            <BerandaView
              palette={palette}
              resolvedDark={resolvedDark}
              language={language}
              userName={profileFullName.trim() || authUser?.displayName || null}
              prayerTracker={prayerTracker}
              onNavigateRoute={handleDashboardRoute}
            />
          </div>
        )}

        {mountedNavs.has('bacaan') && (
          <div
            className={activeNav === 'bacaan' ? 'nashira-view-enter' : 'hidden'}
            aria-hidden={activeNav !== 'bacaan'}
          >
            <Suspense fallback={<TabSuspenseFallback />}>
              <BacaanHub
                language={language}
                subView={readingSubView}
                onChangeSubView={setReadingSubView}
                indices={readingIndices}
                onSelectIndex={handleSelectReadingIndex}
                prefs={readingPrefs}
                onUpdatePrefs={handleUpdateReadingPrefs}
                bookmarks={bookmarks}
                onToggleBookmark={handleToggleBookmark}
                onToggleGenericBookmark={handleToggleGenericBookmark}
                shalawatList={shalawatList}
                onAddShalawat={handleAddShalawat}
                onDeleteCustomShalawat={handleDeleteCustomShalawat}
                fullscreen={readingFullscreen}
                onToggleFullscreen={setReadingFullscreen}
                isDarkTheme={resolvedDark}
                onToggleDarkTheme={() => setMode(resolvedDark ? 'light' : 'dark')}
                onRegisterBackHandler={registerNestedBackHandler}
                onContinuousReaderActiveChange={setContinuousReaderActive}
                onQuranReaderActiveChange={setQuranReaderActive}
                onSubTitleChange={setBacaanSubTitle}
                quranSettingsSignal={quranSettingsSignal}
                isActiveTab={activeNav === 'bacaan'}
                majelisSession={majelisSession}
                onChangeMajelisStage={handleChangeMajelisStage}
                onExitMajelisSession={handleExitMajelisSession}
                onBackFromPrefs={() => {
                  void handleStepBack();
                }}
              />
            </Suspense>
          </div>
        )}

        {mountedNavs.has('ibadah') && (
          <div
            className={activeNav === 'ibadah' ? 'nashira-view-enter' : 'hidden'}
            aria-hidden={activeNav !== 'ibadah'}
          >
            <Suspense fallback={<TabSuspenseFallback />}>
              <IbadahHub
                language={language}
                activeTab={ibadahTab}
                onChangeTab={setIbadahTab}
                prayerTracker={prayerTracker}
                initialPanduanSholatId={panduanSholatFocusId}
                onOpenBacaan={() => {
                  setReadingSubView({ type: 'role-select' });
                  navigateTo('bacaan', false);
                }}
                onOpenTahlil={() => {
                  setReadingSubView({ type: 'tahlil' });
                  navigateTo('bacaan', false);
                }}
                onOpenQuran={(surahNo) => {
                  setReadingSubView({ type: 'quran', surahNumber: surahNo ?? null });
                  navigateTo('bacaan', false);
                }}
                onOpenDzikir={(categoryId) => {
                  setReadingSubView({ type: 'dzikir-doa', tab: 'doa-harian', categoryId });
                  navigateTo('bacaan', false);
                }}
                onSyncSelametanRecord={handleSyncSelametanRecord}
                onDeleteSelametanRecord={handleDeleteSelametanRecord}
                onStartSelametanMajelis={handleStartSelametanMajelis}
                onRegisterBackHandler={registerNestedBackHandler}
              />
            </Suspense>
          </div>
        )}

        {mountedNavs.has('komunitas') && (
          <div
            className={activeNav === 'komunitas' ? 'nashira-view-enter' : 'hidden'}
            aria-hidden={activeNav !== 'komunitas'}
          >
            <Suspense fallback={<TabSuspenseFallback />}>
              <KomunitasHub
                language={language}
                isActiveTab={activeNav === 'komunitas'}
                authUser={authUser}
                locationLabel={prayerTracker.regionSelection.region.name}
                onRequireSignIn={() => setAuthOpenedFromProfile(true)}
                activeSection={komunitasSection}
                onChangeSection={setKomunitasSection}
                prayerRoomFocusSignal={prayerRoomFocusSignal}
                workspaceStore={workspaceStore}
                onSelectWorkspace={handleSelectWorkspace}
                onCreateWorkspace={handleCreateWorkspace}
                onLoadSampleWorkspace={handleLoadSampleWorkspace}
                jadwalSubView={jadwalSubView}
                onChangeJadwalSubView={setJadwalSubView}
                petugasSubView={petugasSubView}
                onChangePetugasSubView={setPetugasSubView}
                schedules={schedules}
                history={history}
                officers={officers}
                queues={queues}
                onSaveSchedule={handleSaveSchedule}
                onUpdateScheduleStatus={handleUpdateScheduleStatus}
                onDeleteSchedule={handleDeleteSchedule}
                onOpenManualAssign={handleOpenManualAssign}
                onSaveOfficer={handleSaveOfficer}
                onDeleteOfficer={handleDeleteOfficer}
                onToggleOfficerActive={handleToggleOfficerActive}
                onReorderQueue={handleReorderQueue}
                onToggleSkipOfficer={handleToggleSkipOfficer}
                onAdvanceRotationPreview={handleAdvanceRotationPreview}
                onAssignOfficer={handleAssignOfficer}
                onOpenOfficerGuides={() => {
                  setReadingSubView({ type: 'role-select' });
                  navigateTo('bacaan', false);
                }}
                onStartMajelisSession={handleStartScheduleMajelis}
                onApplyMergedScheduleBundle={handleApplyMergedScheduleBundle}
              />
            </Suspense>
          </div>
        )}

        {mountedNavs.has('akun') && (
          <div
            className={activeNav === 'akun' ? 'nashira-view-enter' : 'hidden'}
            aria-hidden={activeNav !== 'akun'}
          >
            <Suspense fallback={<TabSuspenseFallback />}>
              <LainnyaView
                subView={akunSubView}
                onChangeSubView={setAkunSubView}
                palette={palette}
                onChangePalette={setPalette}
                mode={mode}
                onChangeMode={setMode}
                dynamicColor={dynamicColor}
                onChangeDynamicColor={setDynamicColor}
                systemDynamicColorAvailable={systemDynamicColorAvailable}
                resolvedDark={resolvedDark}
                language={language}
                onChangeLanguage={handleChangeLanguage}
                prayerTracker={prayerTracker}
                apkUpdater={apkUpdater}
                onOpenReadingPreferences={() => {
                  setReadingSubView({ type: 'preferences' });
                  navigateTo('bacaan', false);
                }}
                onReplayOnboarding={() => setIntroModalOpen(true)}
                onExportBackupJson={handleExportBackupJson}
                onImportBackupJson={handleImportBackupJson}
                backupSummary={{
                  officersCount: officers.length,
                  schedulesCount: schedules.length,
                  historyCount: history.length,
                  bookmarksCount: bookmarks.length,
                  customShalawatCount,
                }}
                authUser={authUser}
                onOpenAuth={() => setAuthOpenedFromProfile(true)}
                onSignedOut={() => {
                  setAuthUser(null);
                  setAuthOpenedFromProfile(false);
                  saveAuthGateDismissed(null);
                  setAuthGateDismissed(false);
                }}
              />
            </Suspense>
          </div>
        )}
      </AppShell>

      {authOpenedFromProfile && (
        <NashiraAuthModal
          open
          isGate={false}
          showCloseButton
          onClose={() => setAuthOpenedFromProfile(false)}
          onAuthenticated={(user) => {
            syncAuthenticatedAccount(user);
            setActiveNav('akun');
            setAkunSubView('menu');
          }}
          onContinueOffline={() => {
            saveAuthGateDismissed('offline');
            setAuthGateDismissed(true);
            setAuthOpenedFromProfile(false);
          }}
          onOpenTerms={() => {
            setAuthOpenedFromProfile(false);
            setAkunSubView('privacy');
            navigateTo('akun', false);
          }}
        />
      )}

      {introModalOpen && (
        <SplashAndOnboardingModal
          initialStage={0}
          autoAdvanceSplash={false}
          mandatory={!onboardingCompleted}
          language={language}
          palette={palette}
          mode={mode}
          resolvedDark={resolvedDark}
          locationPermission={prayerTracker.locationPermission}
          gpsStatus={prayerTracker.gpsStatus}
          notificationPermission={prayerTracker.notificationPermission}
          onChangeLanguage={handleChangeLanguage}
          onChangePalette={setPalette}
          onChangeMode={setMode}
          onDetectGps={prayerTracker.detectGpsLocation}
          onRequestNotification={prayerTracker.requestNotificationPermission}
          onComplete={handleCompleteOnboarding}
        />
      )}

      <GlobalMiniAudioBar
        isSurahReaderRoute={
          activeNav === 'bacaan' &&
          ((readingSubView.type === 'reader' && readingSubView.category === 'yasin') ||
            (readingSubView.type === 'quran' && quranReaderActive))
        }
        fullscreen={readingFullscreen}
        showSurahAudioPill={readingPrefs.showSurahAudioPill !== false}
        miniPlayerBehavior={readingPrefs.miniPlayerBehavior ?? 'playing-only'}
        dynamicWaveformEnabled={readingPrefs.dynamicWaveformEnabled !== false}
        showLatin={readingPrefs.showLatin}
        showTranslation={readingPrefs.showTranslation}
        onToggleLatin={() =>
          handleUpdateReadingPrefs({ ...readingPrefs, showLatin: !readingPrefs.showLatin })
        }
        onToggleTranslation={() =>
          handleUpdateReadingPrefs({
            ...readingPrefs,
            showTranslation: !readingPrefs.showTranslation,
          })
        }
        onNavigateToPlayer={(routeTarget) => {
          if (routeTarget.startsWith('quran:')) {
            const parts = routeTarget.slice('quran:'.length).split(':');
            const surahNo = Number(parts[0]);
            const ayahNo = parts[1] ? Number(parts[1]) : undefined;
            setReadingSubView({
              type: 'quran',
              surahNumber: Number.isFinite(surahNo) ? surahNo : undefined,
              ayahNumber: ayahNo && Number.isFinite(ayahNo) ? ayahNo : undefined,
            });
            navigateTo('bacaan', true);
          } else if (routeTarget === 'tahlil') {
            setReadingSubView({ type: 'tahlil' });
            navigateTo('bacaan', true);
          } else if (routeTarget === 'yasin' || routeTarget === 'mc' || routeTarget === 'doa') {
            setReadingSubView({ type: 'reader', category: routeTarget });
            navigateTo('bacaan', true);
          }
        }}
      />

      {!(activeNav === 'bacaan' && readingFullscreen) && <OfflineIndicator />}

      <InAppPrayerAlertBanner
        onOpenSchedule={() => {
          setIbadahTab('pengingat');
          navigateTo('ibadah', false);
        }}
        onOpenWirid={(mode) => {
          setReadingSubView({
            type: 'dzikir-doa',
            tab: 'pagi-petang',
            pagiPetangMode: mode ?? 'pagi',
          });
          navigateTo('bacaan', false);
        }}
        onOpenApkUpdate={() => {
          apkUpdater.setPopupOpen(true);
        }}
      />

      <NotificationCenterModal
        open={notifOpen}
        onClose={() => setNotifOpen(false)}
        language={language}
        timezone={prayerTracker.regionSelection.region.timezone}
        items={notifications}
        readIds={notifReadIds}
        archivedIds={notifArchivedIds}
        notificationPermission={prayerTracker.notificationPermission}
        onRequestNotificationPermission={prayerTracker.requestNotificationPermission}
        onDismissNotification={(item) => {
          const next = mergeClearedNotificationIds(notifClearedIds, [item]);
          setNotifClearedIds(next);
          saveStringArrayStorage(NOTIF_CLEARED_IDS_KEY, next);
          if (notifArchivedIds.includes(item.id)) {
            handleUnarchiveNotification(item);
          }
        }}
        onArchiveNotification={handleArchiveNotification}
        onUnarchiveNotification={handleUnarchiveNotification}
        onMarkOneRead={handleMarkNotificationRead}
        onMarkOneUnread={handleMarkNotificationUnread}
        onMarkAllRead={handleMarkAllNotificationsRead}
        onClearAll={(itemsToClear) => {
          const batch = itemsToClear && itemsToClear.length > 0 ? itemsToClear : notifications;
          const next = mergeClearedNotificationIds(notifClearedIds, batch);
          setNotifClearedIds(next);
          saveStringArrayStorage(NOTIF_CLEARED_IDS_KEY, next);
        }}
        onOpenNotificationSettings={() => {
          setNotifOpen(false);
          setAkunSubView('prayer-notifications');
          navigateTo('akun', false);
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
        onInstallUpdate={apkUpdater.installDownloadedApk}
        onRetryDownload={() => {
          void apkUpdater.retryBackgroundDownload();
        }}
      />

      <BiometricLockGate
        suppressed={launchSplashVisible || !onboardingCompleted || introModalOpen || showFrontAuthGate}
      />
      <GlobalToastHost />
      {launchSplashVisible && (
        <DynamicLaunchSplash
          palette={palette}
          onFinished={() => setLaunchSplashVisible(false)}
        />
      )}
    </>
  );
}
