import { useEffect, useRef, useState } from 'react';
import { showGlobalToast } from '../../components/GlobalToast';
import {
  BellOff,
  BellRing,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Cloud,
  DatabaseBackup,
  Download,
  ExternalLink,
  Globe,
  HelpCircle,
  Info,
  Layers,
  LayoutGrid,
  Loader2,
  Lock,
  LogIn,
  LogOut,
  MapPin,
  MessageSquare,
  Palette,
  RefreshCw,
  Settings,
  Shield,
  ShieldCheck,
  UserRound,
  Wand2,
} from 'lucide-react';
import {
  NASHIRA_APP_ID,
  type ThemeMode,
  type ThemePaletteId,
} from '../../../shared/domain/models';
import { Android17Switch } from '../../components/Android17Controls';
import { ApkDownloadProgressCard } from '../../components/ApkDownloadProgressCard';
import { NashiraBrandMark } from '../../components/NashiraBrandMark';
import {
  FramedAvatar,
  VerifiedSealIcon,
  getProfileVerificationStatus,
  normalizeUsername,
  type NashiraUserProfile,
} from '../../components/profile';
import { PWAInstallCard } from '../../components/PWAInstallBanner';
import { PrayerReminderPanel } from '../../components/PrayerReminderPanel';
import { PrayerWidgetModal } from '../../components/PrayerWidgetModal';
import { RegionPickerModal } from '../../components/RegionPickerModal';
import { useAppStrings } from '../../data/i18n';
import {
  OFFICIAL_DESCRIPTION_LONG,
  OFFICIAL_DESCRIPTION_SHORT,
  OFFICIAL_TAGLINE,
  PRIMARY_LANGUAGES,
  REGIONAL_LANGUAGES,
  getLanguageOption,
  type AppLanguageCode,
} from '../../data/languages';
import { DYNAMIC_COLOR_POLICY, PALETTE_LIST } from '../../design-system/tokens';
import type { useApkUpdater } from '../../hooks/useApkUpdater';
import type { usePrayerTracker } from '../../hooks/usePrayerTracker';
import { useQuietMode } from '../../hooks/useQuietMode';
import {
  extractReleaseFeatureBullets,
  formatBytesMb,
  getEffectiveInstalledVersion,
} from '../../services/apkUpdateService';
import type { QuietModePreset } from '../../services/prayerNotificationService';
import {
  parseAndValidateBackupArchive,
  type BackupImportPolicy,
  type ParsedBackupPreview,
} from '../../services/appStorageService';
import {
  fetchUserProfileFromFirestore,
  loadStoredAuthUser,
  signOutUser,
  syncUserProfileToFirestore,
  type NashiraAuthUser,
} from '../../services/authService';
import {
  decryptJsonPayload,
  detectEncryptedEnvelope,
  type EncryptedBackupEnvelope,
} from '../../services/cryptoBackupService';
import {
  loadPrayerWidgetPrefs,
  savePrayerWidgetPrefs,
  type PrayerWidgetPreferences,
} from '../../services/prayerWidgetService';
import {
  getAvatarFrameStats,
  type AvatarFrameStats,
} from '../../services/frameProgressService';
import {
  getInitials,
  loadCloudSyncEnabled,
  loadSecurityPreferences,
  loadUserProfile,
  saveCloudSyncEnabled,
  saveSecurityPreferences,
  saveUserProfile,
  type SecurityPreferences,
} from '../../services/profileService';
import {
  FaqSubView,
  FeedbackSubView,
  HelpSupportSubView,
  MyProfileSubView,
  PrivacyPolicySubView,
  ProfileSubHeader,
  SecuritySubView,
} from './ProfileSubViews';

export type LainnyaSubView =
  | 'menu'
  | 'my-profile'
  | 'settings'
  | 'security'
  | 'prayer-notifications'
  | 'theme'
  | 'language'
  | 'apk-update'
  | 'backup'
  | 'faq'
  | 'privacy'
  | 'help'
  | 'feedback'
  | 'about';

type PrayerTrackerState = ReturnType<typeof usePrayerTracker>;
type ApkUpdaterState = ReturnType<typeof useApkUpdater>;

interface LainnyaViewProps {
  subView: LainnyaSubView;
  onChangeSubView: (view: LainnyaSubView) => void;
  palette: ThemePaletteId;
  onChangePalette: (palette: ThemePaletteId) => void;
  mode: ThemeMode;
  onChangeMode: (mode: ThemeMode) => void;
  dynamicColor: boolean;
  onChangeDynamicColor: (next: boolean) => void;
  systemDynamicColorAvailable: boolean;
  resolvedDark: boolean;
  language: AppLanguageCode;
  onChangeLanguage: (code: AppLanguageCode) => void;
  prayerTracker: PrayerTrackerState;
  apkUpdater: ApkUpdaterState;
  onOpenReadingPreferences: () => void;
  onReplayOnboarding?: () => void;
  onExportBackupJson: (passphrase?: string) => Promise<{ encrypted: boolean; filename: string }>;
  onImportBackupJson: (
    rawJson: string,
    policy: BackupImportPolicy
  ) => { ok: boolean; message: string };
  backupSummary: {
    officersCount: number;
    schedulesCount: number;
    historyCount: number;
    bookmarksCount: number;
    customShalawatCount: number;
  };
  authUser?: NashiraAuthUser | null;
  onOpenAuth?: () => void;
  onSignedOut?: () => void;
}

const DEVELOPER_HANDLE = 'itsmefsw';
const DEVELOPER_PORTFOLIO_URL = 'https://itsmefsw-portfolio.ai.studio';
const REPO_URL = 'https://github.com/itsmeferry/nashira.tahlil';
const REPO_FULL_NAME = 'itsmeferry/nashira.tahlil';

function formatCheckedAt(iso: string): string {
  if (!iso) return 'Belum diperiksa';
  const parsed = new Date(iso);
  if (Number.isNaN(parsed.getTime())) return iso;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(parsed);
}

export function LainnyaView({
  subView,
  onChangeSubView,
  palette,
  onChangePalette,
  mode,
  onChangeMode,
  dynamicColor,
  onChangeDynamicColor,
  systemDynamicColorAvailable,
  resolvedDark,
  language,
  onChangeLanguage,
  prayerTracker,
  apkUpdater,
  onOpenReadingPreferences,
  onReplayOnboarding: _onReplayOnboarding,
  onExportBackupJson,
  onImportBackupJson,
  backupSummary,
  authUser: authUserProp,
  onOpenAuth,
  onSignedOut,
}: LainnyaViewProps) {
  const t = useAppStrings(language);
  const [backupNotice, setBackupNotice] = useState<string | null>(null);
  const [exportPassphrase, setExportPassphrase] = useState('');
  const [exportPassphraseConfirm, setExportPassphraseConfirm] = useState('');
  const [exportingBackup, setExportingBackup] = useState(false);
  const [pendingEncryptedEnvelope, setPendingEncryptedEnvelope] =
    useState<EncryptedBackupEnvelope | null>(null);
  const [importPassphrase, setImportPassphrase] = useState('');
  const [unlockingBackup, setUnlockingBackup] = useState(false);
  const [pendingBackupRaw, setPendingBackupRaw] = useState<string | null>(null);
  const [pendingBackupPreview, setPendingBackupPreview] = useState<ParsedBackupPreview | null>(null);
  const [importPolicy, setImportPolicy] = useState<BackupImportPolicy>('merge');
  const [regionPickerOpen, setRegionPickerOpen] = useState(false);
  const [widgetModalOpen, setWidgetModalOpen] = useState(false);
  const [widgetPrefs, setWidgetPrefs] = useState<PrayerWidgetPreferences>(loadPrayerWidgetPrefs);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Auth, Profile, Cloud Sync & Security state
  const authUser = authUserProp !== undefined ? authUserProp : loadStoredAuthUser();
  const [userProfile, setUserProfile] = useState<NashiraUserProfile>(() =>
    loadUserProfile(prayerTracker.regionSelection.region.name)
  );
  const [cloudSyncEnabled, setCloudSyncEnabled] = useState<boolean>(loadCloudSyncEnabled);
  const [securityPrefs, setSecurityPrefs] = useState<SecurityPreferences>(loadSecurityPreferences);
  const [frameStats, setFrameStats] = useState<AvatarFrameStats>(getAvatarFrameStats);

  const triggerToast = (message: string) => {
    showGlobalToast(message, { durationMs: 2200 });
  };

  // Sync Firebase Auth account identity & Firestore profile into local Profile/My Profile state
  useEffect(() => {
    if (!authUser) {
      setCloudSyncEnabled(loadCloudSyncEnabled());
      return;
    }
    setCloudSyncEnabled(true);
    saveCloudSyncEnabled(true);
    setUserProfile((prev) => {
      const updated: NashiraUserProfile = {
        ...prev,
        fullName: prev.fullName.trim() || authUser.displayName,
        email: prev.email.trim() || authUser.email,
        avatarUrl: prev.avatarUrl || authUser.photoURL,
        city: prev.city.trim() || prayerTracker.regionSelection.region.name,
      };
      saveUserProfile(updated);
      return updated;
    });

    if (authUser.provider !== 'local') {
      let active = true;
      void fetchUserProfileFromFirestore(authUser.uid).then((remote) => {
        if (!active || !remote) return;
        setUserProfile((prev) => {
          const merged: NashiraUserProfile = {
            ...prev,
            fullName: prev.fullName.trim() || remote.fullName || authUser.displayName,
            username: normalizeUsername(prev.username ?? '') || normalizeUsername(remote.username ?? ''),
            email: prev.email.trim() || remote.email || authUser.email,
            dateOfBirth: prev.dateOfBirth || remote.dateOfBirth || '',
            gender: prev.gender || remote.gender || '',
            phone: prev.phone || remote.phone || '',
            city: prev.city.trim() || remote.city || prayerTracker.regionSelection.region.name,
            majelisName: prev.majelisName || remote.majelisName || '',
            avatarUrl: prev.avatarUrl || remote.avatarUrl || authUser.photoURL,
            avatarFrameId: prev.avatarFrameId && prev.avatarFrameId !== 'none'
              ? prev.avatarFrameId
              : remote.avatarFrameId || 'none',
          };
          saveUserProfile(merged);
          return merged;
        });
      });
      return () => {
        active = false;
      };
    }
  }, [authUser, prayerTracker.regionSelection.region.name]);

  useEffect(() => {
    const refreshFrameStats = () => setFrameStats(getAvatarFrameStats());
    window.addEventListener('nashira-frame-progress-updated', refreshFrameStats);
    window.addEventListener('nashira-khatam-fasting-updated', refreshFrameStats);
    return () => {
      window.removeEventListener('nashira-frame-progress-updated', refreshFrameStats);
      window.removeEventListener('nashira-khatam-fasting-updated', refreshFrameStats);
    };
  }, []);

  useEffect(() => {
    const syncHandler = (ev: Event) => {
      const custom = ev as CustomEvent<PrayerWidgetPreferences>;
      if (custom.detail) setWidgetPrefs(custom.detail);
      else setWidgetPrefs(loadPrayerWidgetPrefs());
    };
    window.addEventListener('nashira-widget-prefs-sync', syncHandler);
    return () => window.removeEventListener('nashira-widget-prefs-sync', syncHandler);
  }, []);

  const activePaletteMeta = PALETTE_LIST.find((p) => p.id === palette) ?? PALETTE_LIST[0];
  const activeLanguageMeta = getLanguageOption(language);
  const installedVersion = getEffectiveInstalledVersion();
  const { quietMode, remainingLabel, activatePreset, disableQuietMode } = useQuietMode();
  const effectiveAvatarUrl = userProfile.avatarUrl || authUser?.photoURL;
  const verification = getProfileVerificationStatus(
    { ...userProfile, avatarUrl: effectiveAvatarUrl },
    {
      isGoogleLinked: authUser?.provider === 'google',
      appPasscodeEnabled: Boolean(securityPrefs.appPasscodeEnabled && securityPrefs.appPasscodeHash),
      avatarUrl: effectiveAvatarUrl,
    }
  );

  const handleSaveProfile = (next: NashiraUserProfile) => {
    setUserProfile(next);
    saveUserProfile(next);
    if (authUser && cloudSyncEnabled && authUser.provider !== 'local') {
      void syncUserProfileToFirestore(authUser.uid, next, true);
    }
  };

  const handleUpdateSecurity = (next: SecurityPreferences) => {
    setSecurityPrefs(next);
    saveSecurityPreferences(next);
  };

  const handleToggleCloudSync = (next: boolean) => {
    if (next && !authUser) {
      triggerToast('Masuk akun dulu untuk mengaktifkan Cloud Sync');
      onOpenAuth?.();
      return;
    }
    setCloudSyncEnabled(next);
    saveCloudSyncEnabled(next);
    if (authUser && authUser.provider !== 'local') {
      void syncUserProfileToFirestore(authUser.uid, userProfile, next);
    }
    triggerToast(
      next
        ? 'Cloud Sync diaktifkan · tersambung ke Firebase'
        : 'Cloud Sync dimatikan · Mode Lokal aktif'
    );
  };

  const handleSignOut = async () => {
    await signOutUser();
    setCloudSyncEnabled(false);
    saveCloudSyncEnabled(false);
    onSignedOut?.();
  };

  const toastEl = null;

  // Sub-page: My Profile
  if (subView === 'my-profile') {
    return (
      <>
        <MyProfileSubView
          profile={userProfile}
          authUser={authUser}
          securityPrefs={securityPrefs}
          frameStats={frameStats}
          onSaveProfile={handleSaveProfile}
          onOpenAuth={() => onOpenAuth?.()}
          onOpenSecurity={() => onChangeSubView('security')}
          onBack={() => onChangeSubView('menu')}
          onToast={triggerToast}
        />
        {toastEl}
      </>
    );
  }

  // Sub-page: Password & Security
  if (subView === 'security') {
    return (
      <>
        <SecuritySubView
          prefs={securityPrefs}
          authUser={authUser}
          onUpdatePrefs={handleUpdateSecurity}
          onBack={() => onChangeSubView('settings')}
          onToast={triggerToast}
        />
        {toastEl}
      </>
    );
  }

  // Sub-page: FAQ
  if (subView === 'faq') {
    return (
      <>
        <FaqSubView onBack={() => onChangeSubView('menu')} />
        {toastEl}
      </>
    );
  }

  // Sub-page: Privacy Policy
  if (subView === 'privacy') {
    return (
      <>
        <PrivacyPolicySubView onBack={() => onChangeSubView('menu')} />
        {toastEl}
      </>
    );
  }

  // Sub-page: Help & Support
  if (subView === 'help') {
    return (
      <>
        <HelpSupportSubView onBack={() => onChangeSubView('menu')} onToast={triggerToast} />
        {toastEl}
      </>
    );
  }

  // Sub-page: Feedback
  if (subView === 'feedback') {
    return (
      <>
        <FeedbackSubView onBack={() => onChangeSubView('menu')} onToast={triggerToast} />
        {toastEl}
      </>
    );
  }

  // Sub-page: Prayer Time Notifications & Location (back -> settings)
  if (subView === 'prayer-notifications') {
    return (
      <div className="max-w-2xl mx-auto pb-8">
        <ProfileSubHeader
          title={t.settings.rowPrayerTitle}
          onBack={() => onChangeSubView('settings')}
          backLabel="Kembali ke Settings"
        />
        <div className="space-y-5 pt-1">
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.settings.prayerDesc}
          </p>

          <div
            className="rounded-3xl border p-4 flex flex-wrap items-center justify-between gap-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-start gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <MapPin className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm truncate">
                  {prayerTracker.regionSelection.region.name} ({prayerTracker.regionSelection.region.timezone})
                </div>
                <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                  {prayerTracker.regionSelection.region.province} ·{' '}
                  {prayerTracker.regionSelection.mode === 'gps' ? t.beranda.prayerModeGps : t.beranda.prayerModeManual}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setRegionPickerOpen(true)}
              className="nashira-tap min-h-[40px] px-4 py-1.5 rounded-full border text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              {t.settings.changeRegionBtn}
            </button>
          </div>

          <div
            className="rounded-3xl border p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: quietMode.enabled
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface)',
              borderColor: quietMode.enabled
                ? 'var(--nashira-primary)'
                : 'var(--nashira-outline)',
              color: quietMode.enabled
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: quietMode.enabled
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-primary-container)',
                    color: quietMode.enabled
                      ? 'var(--nashira-on-primary)'
                      : 'var(--nashira-on-primary-container)',
                  }}
                >
                  <BellOff className="w-5 h-5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="font-semibold text-sm flex flex-wrap items-center gap-2">
                    <span>Mode Tenang / Saat Majelis</span>
                    {quietMode.enabled && (
                      <span
                        className="px-2 py-0.5 rounded-full text-[10px] font-bold"
                        style={{
                          backgroundColor: 'var(--nashira-surface)',
                          color: 'var(--nashira-primary)',
                        }}
                      >
                        {remainingLabel}
                      </span>
                    )}
                  </div>
                  <p className="text-xs leading-relaxed opacity-85">
                    Redam sementara bunyi, getaran, dan popup non-kritis (wirid, pembaruan APK, acara) saat majelis. Adzan sholat wajib tetap berjalan dan riwayat notifikasi tidak dihapus.
                  </p>
                </div>
              </div>
              <Android17Switch
                checked={quietMode.enabled}
                ariaLabel="Aktifkan Mode Tenang / Saat Majelis"
                onChange={(next) => {
                  if (next) activatePreset('2h');
                  else disableQuietMode();
                }}
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {(
                [
                  { id: 'manual', label: 'Sampai Dimatikan' },
                  { id: '1h', label: '1 Jam' },
                  { id: '2h', label: '2 Jam' },
                ] as Array<{ id: QuietModePreset; label: string }>
              ).map((opt) => {
                const selected = quietMode.enabled && quietMode.preset === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => (selected ? disableQuietMode() : activatePreset(opt.id))}
                    className="nashira-tap min-h-[34px] px-3.5 py-1 rounded-full border text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      backgroundColor: selected
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-surface-container-low)',
                      borderColor: selected
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-outline)',
                      color: selected ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                    }}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          </div>

          <PrayerReminderPanel
            language={language}
            regionSelection={prayerTracker.regionSelection}
            schedule={prayerTracker.schedule}
            settings={prayerTracker.reminderSettings}
            adzanPreviewing={prayerTracker.adzanPreviewing}
            notificationPermission={prayerTracker.notificationPermission}
            onRequestNotificationPermission={prayerTracker.requestNotificationPermission}
            onTestPushNotification={prayerTracker.sendTestPushAndAdzan}
            onUpdateSettings={prayerTracker.updateReminderSettings}
            onToggleAdzanPreview={prayerTracker.toggleAdzanPreview}
            onOpenRegionPicker={() => setRegionPickerOpen(true)}
          />

          <RegionPickerModal
            open={regionPickerOpen}
            regionSelection={prayerTracker.regionSelection}
            gpsStatus={prayerTracker.gpsStatus}
            onDetectGps={prayerTracker.detectGpsLocation}
            onSelectRegion={prayerTracker.selectManualRegion}
            onClose={() => setRegionPickerOpen(false)}
          />
        </div>
        {toastEl}
      </div>
    );
  }

  // Sub-page: Language Settings (back -> settings)
  if (subView === 'language') {
    const renderLanguageGroup = (title: string, items: typeof PRIMARY_LANGUAGES) => (
      <section className="space-y-2.5">
        <h2 className="nashira-section-label">{title}</h2>
        <div className="nashira-group-card divide-y" style={{ borderColor: 'var(--nashira-outline)' }}>
          {items.map((item) => {
            const selected = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLanguage(item.code)}
                className="nashira-row-item cursor-pointer"
                style={{
                  borderColor: 'var(--nashira-outline)',
                  backgroundColor: selected
                    ? 'color-mix(in srgb, var(--nashira-primary-container) 34%, transparent)'
                    : 'transparent',
                }}
              >
                <span
                  className="w-10 h-10 rounded-2xl flex items-center justify-center text-xs font-bold tracking-wide shrink-0"
                  style={{
                    backgroundColor: selected
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container)',
                    color: selected
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text-muted)',
                  }}
                >
                  {item.code}
                </span>
                <span className="flex-1 font-medium text-sm sm:text-base truncate">
                  {item.name}
                </span>
                {selected && (
                  <Check className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                )}
              </button>
            );
          })}
        </div>
      </section>
    );

    return (
      <div className="max-w-2xl mx-auto pb-8">
        <ProfileSubHeader
          title="Language"
          onBack={() => onChangeSubView('settings')}
          backLabel="Kembali ke Settings"
        />
        <div className="space-y-6 pt-1">
          <p className="text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.settings.languageScreenSubtitle}
          </p>
          <div
            className="rounded-3xl border px-4 py-3.5 text-xs leading-relaxed"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            {t.settings.languageActiveNotice(activeLanguageMeta.name, activeLanguageMeta.code)}
          </div>
          {renderLanguageGroup(t.settings.primaryGroupLabel, PRIMARY_LANGUAGES)}
          {renderLanguageGroup(t.settings.regionalGroupLabel, REGIONAL_LANGUAGES)}
        </div>
        {toastEl}
      </div>
    );
  }

  // Sub-page: Theme & Display Mode (back -> settings)
  if (subView === 'theme') {
    const modeCards: Array<{ id: ThemeMode; label: string }> = [
      { id: 'system', label: t.settings.themeSystem },
      { id: 'light', label: t.settings.themeLight },
      { id: 'dark', label: t.settings.themeDark },
    ];
    const activeModeLabel =
      mode === 'light'
        ? t.settings.themeLight
        : mode === 'dark'
          ? t.settings.themeDark
          : t.settings.themeSystem;

    return (
      <div className="max-w-4xl mx-auto pb-8">
        <ProfileSubHeader
          title="Theme & Display Mode"
          onBack={() => onChangeSubView('settings')}
          backLabel="Kembali ke Settings"
        />
        <div className="space-y-5 pt-1">
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.settings.themeScreenSubtitle}
          </p>

          <div className="nashira-group-card p-4 sm:p-5 space-y-4">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <Palette className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                <h2 className="text-sm sm:text-base font-bold truncate">
                  {t.settings.themeModeHeading} &amp; Material You
                </h2>
              </div>
              <span className="text-xs font-semibold shrink-0" style={{ color: 'var(--nashira-primary)' }}>
                {activeModeLabel}
              </span>
            </div>

            <div
              className="rounded-2xl p-3 grid grid-cols-3 gap-2.5 sm:gap-3"
              style={{ backgroundColor: 'var(--nashira-surface-container-low)' }}
            >
              {modeCards.map((m) => {
                const selected = mode === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => onChangeMode(m.id)}
                    aria-pressed={selected}
                    className="nashira-tap flex flex-col items-center gap-2 cursor-pointer"
                  >
                    <div
                      className="relative w-full aspect-[4/4.2] max-w-[118px] rounded-2xl overflow-hidden border-2 transition-all duration-150"
                      style={{
                        borderColor: selected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                        boxShadow: selected
                          ? '0 0 0 2px color-mix(in srgb, var(--nashira-primary) 24%, transparent)'
                          : 'none',
                      }}
                    >
                      {m.id === 'system' ? (
                        <div className="w-full h-full grid grid-cols-2">
                          <div className="bg-[#f3f5f8] p-2 flex flex-col justify-between items-center">
                            <div className="w-5 h-1 rounded-full bg-[#64748b]/60 mt-0.5" />
                            <div className="w-full space-y-1">
                              <div className="h-4 rounded-md bg-white/95 border border-[#cbd5e1]" />
                              <div className="h-2 rounded-full bg-[#3b82f6]/80" />
                            </div>
                          </div>
                          <div className="bg-[#111827] p-2 flex flex-col justify-between items-center">
                            <div className="w-5 h-1 rounded-full bg-[#94a3b8]/45 mt-0.5" />
                            <div className="w-full space-y-1">
                              <div className="h-4 rounded-md bg-[#1e293b] border border-[#334155]" />
                              <div className="h-2 rounded-full bg-[#60a5fa]/85" />
                            </div>
                          </div>
                        </div>
                      ) : m.id === 'light' ? (
                        <div className="w-full h-full bg-[#f3f5f8] p-2.5 flex flex-col justify-between items-center">
                          <div className="w-8 h-1 rounded-full bg-[#64748b]/60 mt-0.5" />
                          <div className="w-full rounded-xl bg-white border border-[#dbe2ea] p-2 space-y-1.5">
                            <div className="h-2 w-2/3 rounded-full bg-[#cbd5e1]" />
                            <div className="h-2.5 w-full rounded-full bg-[#3b82f6]/30" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full bg-[#111827] p-2.5 flex flex-col justify-between items-center">
                          <div className="w-8 h-1 rounded-full bg-[#94a3b8]/45 mt-0.5" />
                          <div className="w-full rounded-xl bg-[#1e293b] border border-[#334155] p-2 space-y-1.5">
                            <div className="h-2 w-2/3 rounded-full bg-[#475569]" />
                            <div className="h-2.5 w-full rounded-full bg-[#3b82f6]/45" />
                          </div>
                        </div>
                      )}

                      {selected && (
                        <span
                          aria-hidden="true"
                          className="absolute left-2 bottom-2 w-5 h-5 rounded-full flex items-center justify-center shadow-sm"
                          style={{
                            backgroundColor: 'var(--nashira-primary)',
                            color: 'var(--nashira-on-primary)',
                          }}
                        >
                          <Check className="w-3 h-3" strokeWidth={3} />
                        </span>
                      )}
                    </div>

                    <span
                      className={`text-xs whitespace-nowrap ${selected ? 'font-bold' : 'font-medium'}`}
                      style={{ color: selected ? 'var(--nashira-text)' : 'var(--nashira-text-muted)' }}
                    >
                      {m.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              className="pt-3.5 border-t flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl border flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    borderColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <Wand2 className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold">Material You Dynamic Color</div>
                  <p className="text-xs leading-relaxed mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                    {systemDynamicColorAvailable
                      ? dynamicColor
                        ? 'Aktif: menyesuaikan warna otomatis dari wallpaper sistem Android 12+.'
                        : 'Nonaktif: memakai palet warna manual pilihan Anda di bawah.'
                      : dynamicColor
                        ? `Aktif (pratinjau web): menyelaraskan aksen dengan palet ${activePaletteMeta.label}.`
                        : `Nonaktif: memakai palet ${activePaletteMeta.label} (${DYNAMIC_COLOR_POLICY.android.includes('Android') ? 'wallpaper sistem tersedia di APK Android' : ''}).`}
                  </p>
                </div>
              </div>
              <Android17Switch
                checked={dynamicColor}
                ariaLabel="Aktifkan Material You Dynamic Color"
                onChange={(nextVal) => onChangeDynamicColor(nextVal)}
              />
            </div>
          </div>

          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 px-1">
              <h2 className="text-sm font-bold">Palet Warna Material You</h2>
              <span className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                {dynamicColor && systemDynamicColorAvailable
                  ? 'Mode Wallpaper Sistem Aktif'
                  : `${PALETTE_LIST.length} pilihan`}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {PALETTE_LIST.map((p) => {
                const preview = resolvedDark ? p.dark : p.light;
                const isSelected = !(dynamicColor && systemDynamicColorAvailable) && palette === p.id;
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      if (dynamicColor) onChangeDynamicColor(false);
                      onChangePalette(p.id);
                    }}
                    className="nashira-tap rounded-2xl border p-3 text-left space-y-2 cursor-pointer"
                    style={{
                      backgroundColor: isSelected
                        ? 'color-mix(in srgb, var(--nashira-primary-container) 28%, var(--nashira-surface))'
                        : 'var(--nashira-surface)',
                      borderColor: isSelected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      boxShadow: isSelected
                        ? `0 0 0 1.5px ${preview.primary}`
                        : 'var(--nashira-elevation-1)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1.5">
                      <span className="font-bold text-xs sm:text-[13px] truncate">{p.label}</span>
                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                      )}
                    </div>
                    <div
                      aria-hidden="true"
                      className="h-9 rounded-xl border px-2 flex items-center justify-between gap-1.5"
                      style={{
                        backgroundColor: preview.background,
                        borderColor: preview.outline,
                      }}
                    >
                      <div
                        className="h-5 flex-1 rounded-full px-1.5 flex items-center"
                        style={{ backgroundColor: preview.primaryContainer }}
                      >
                        <span className="h-1.5 w-8 rounded-full" style={{ backgroundColor: preview.primary }} />
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preview.primary }} />
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preview.secondary }} />
                        <span className="w-3 h-3 rounded-full" style={{ backgroundColor: preview.tertiary }} />
                      </div>
                    </div>
                    <p className="text-[11px] leading-tight truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                      {p.description}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
        {toastEl}
      </div>
    );
  }

  // Sub-page: Data & Backup (back -> settings)
  if (subView === 'backup') {
    return (
      <div className="max-w-3xl mx-auto pb-8">
        <ProfileSubHeader
          title="Data & Backup"
          onBack={() => onChangeSubView('settings')}
          backLabel="Kembali ke Settings"
        />
        <div className="space-y-5 pt-1">
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.settings.backupScreenSubtitle}
          </p>

          <div className="nashira-group-card p-6 space-y-5">
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 text-center">
              {[
                { label: t.nav.petugas, val: backupSummary.officersCount },
                { label: t.nav.jadwal, val: backupSummary.schedulesCount },
                { label: t.jadwal.historyTab, val: backupSummary.historyCount },
                { label: t.beranda.cardMarkersTitle.split(' ')[0], val: backupSummary.bookmarksCount },
                { label: t.beranda.cardShalawatTitle, val: backupSummary.customShalawatCount },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="rounded-2xl border p-3.5"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <div className="text-xl font-bold tabular-nums">{stat.val}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {stat.label}
                  </div>
                </div>
              ))}
            </div>

            <div
              className="rounded-2xl border p-4 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center gap-1.5 text-xs font-bold">
                <Lock className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                <span>Enkripsi Kata Sandi AES-GCM (Opsional)</span>
              </div>
              <p className="text-[11px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                Isi kata sandi jika ingin mengunci berkas cadangan dengan enkripsi AES-GCM 256-bit.
                Kosongkan untuk mengekspor JSON biasa.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="password"
                  value={exportPassphrase}
                  onChange={(e) => setExportPassphrase(e.target.value)}
                  placeholder="Kata sandi enkripsi (opsional)"
                  autoComplete="new-password"
                  className="nashira-profile-input w-full min-h-[42px] px-3.5 text-xs"
                />
                <input
                  type="password"
                  value={exportPassphraseConfirm}
                  onChange={(e) => setExportPassphraseConfirm(e.target.value)}
                  placeholder="Ulangi kata sandi"
                  autoComplete="new-password"
                  className="nashira-profile-input w-full min-h-[42px] px-3.5 text-xs"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                disabled={exportingBackup}
                onClick={async () => {
                  const p1 = exportPassphrase.trim();
                  const p2 = exportPassphraseConfirm.trim();
                  if (p1.length > 0 && p1.length < 4) {
                    setBackupNotice('Kata sandi enkripsi minimal 4 karakter (atau kosongkan).');
                    return;
                  }
                  if (p1 !== p2) {
                    setBackupNotice('Konfirmasi kata sandi enkripsi belum cocok.');
                    return;
                  }
                  setExportingBackup(true);
                  try {
                    const res = await onExportBackupJson(p1 || undefined);
                    setBackupNotice(
                      res.encrypted
                        ? `Berkas cadangan terenkripsi AES-GCM (${res.filename}) berhasil diunduh.`
                        : `Berkas cadangan JSON (${res.filename}) berhasil diunduh ke perangkat Anda.`
                    );
                  } catch (err) {
                    setBackupNotice(err instanceof Error ? err.message : 'Gagal membuat berkas cadangan.');
                  } finally {
                    setExportingBackup(false);
                  }
                }}
                className="nashira-tap min-h-[44px] px-5 py-2 rounded-full text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                {exportPassphrase.trim().length > 0 && <Lock className="w-4 h-4 shrink-0" />}
                <span>
                  {exportingBackup
                    ? 'Memproses...'
                    : exportPassphrase.trim().length > 0
                      ? 'Ekspor Backup Terenkripsi'
                      : t.settings.exportJsonBtn}
                </span>
              </button>

              <input
                ref={fileInputRef}
                type="file"
                accept="application/json,.json"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => {
                    const raw = String(reader.result ?? '');
                    setPendingBackupRaw(null);
                    setPendingBackupPreview(null);
                    setImportPassphrase('');

                    const envelope = detectEncryptedEnvelope(raw);
                    if (envelope) {
                      if (envelope.nashiraFormat !== 'encrypted-backup') {
                        setPendingEncryptedEnvelope(null);
                        setBackupNotice(
                          'Berkas ini adalah Paket Jadwal Majelis. Impor melalui tab Komunitas → Sinkron Offline.'
                        );
                        return;
                      }
                      setPendingEncryptedEnvelope(envelope);
                      setBackupNotice(null);
                      return;
                    }

                    setPendingEncryptedEnvelope(null);
                    const parsed = parseAndValidateBackupArchive(raw);
                    if (!parsed.ok) {
                      setBackupNotice(parsed.error);
                      return;
                    }
                    setPendingBackupRaw(raw);
                    setPendingBackupPreview(parsed.preview);
                    setBackupNotice(null);
                  };
                  reader.readAsText(file);
                  e.target.value = '';
                }}
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="nashira-tap min-h-[44px] px-5 py-2 rounded-full border text-sm font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                {t.settings.importJsonBtn}
              </button>
            </div>

            {pendingEncryptedEnvelope && (
              <div
                className="rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-primary)',
                }}
              >
                <div className="flex items-center gap-2 text-sm font-bold" style={{ color: 'var(--nashira-primary)' }}>
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Berkas Cadangan Terenkripsi AES-GCM</span>
                </div>
                <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                  Masukkan kata sandi yang digunakan saat mengekspor berkas ini untuk membuka pratinjau pemulihan.
                </p>
                <input
                  type="password"
                  value={importPassphrase}
                  onChange={(e) => setImportPassphrase(e.target.value)}
                  placeholder="Kata sandi berkas cadangan"
                  className="nashira-profile-input w-full min-h-[42px] px-3.5 text-xs"
                />
                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingEncryptedEnvelope(null);
                      setImportPassphrase('');
                    }}
                    className="min-h-[40px] px-4 rounded-xl border text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    disabled={unlockingBackup}
                    onClick={async () => {
                      setUnlockingBackup(true);
                      const dec = await decryptJsonPayload(pendingEncryptedEnvelope, importPassphrase);
                      setUnlockingBackup(false);
                      if (!dec.ok) {
                        setBackupNotice(dec.error);
                        return;
                      }
                      const parsed = parseAndValidateBackupArchive(dec.plainJson);
                      if (!parsed.ok) {
                        setBackupNotice(parsed.error);
                        return;
                      }
                      setPendingEncryptedEnvelope(null);
                      setImportPassphrase('');
                      setPendingBackupRaw(dec.plainJson);
                      setPendingBackupPreview(parsed.preview);
                      setBackupNotice(null);
                    }}
                    className="min-h-[40px] px-5 rounded-xl text-xs font-semibold cursor-pointer disabled:opacity-60"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    {unlockingBackup ? 'Membuka...' : 'Buka Berkas'}
                  </button>
                </div>
              </div>
            )}

            {pendingBackupPreview && pendingBackupRaw && (
              <div
                className="rounded-2xl border p-4 sm:p-5 space-y-4"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-primary)',
                }}
              >
                <div className="space-y-1">
                  <div className="text-sm font-bold">Konfirmasi Pemulihan Data</div>
                  <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                    Berkas tervalidasi (Schema v{pendingBackupPreview.schemaVersion} · Dibuat{' '}
                    {formatCheckedAt(pendingBackupPreview.exportedAt)}):{' '}
                    <strong>{pendingBackupPreview.officersCount}</strong> petugas,{' '}
                    <strong>{pendingBackupPreview.schedulesCount}</strong> jadwal,{' '}
                    <strong>{pendingBackupPreview.historyCount}</strong> riwayat,{' '}
                    <strong>{pendingBackupPreview.bookmarksCount}</strong> markah.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                  <button
                    type="button"
                    onClick={() => setImportPolicy('merge')}
                    aria-pressed={importPolicy === 'merge'}
                    className="min-h-[48px] p-3 rounded-xl border text-left space-y-0.5 cursor-pointer"
                    style={{
                      backgroundColor:
                        importPolicy === 'merge' ? 'var(--nashira-primary-container)' : 'var(--nashira-surface)',
                      borderColor:
                        importPolicy === 'merge' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color:
                        importPolicy === 'merge' ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                    }}
                  >
                    <div className="font-bold">Gabungkan (Merge)</div>
                    <div className="opacity-80">Simpan data sekarang dan tambahkan catatan baru dari cadangan.</div>
                  </button>
                  <button
                    type="button"
                    onClick={() => setImportPolicy('replace')}
                    aria-pressed={importPolicy === 'replace'}
                    className="min-h-[48px] p-3 rounded-xl border text-left space-y-0.5 cursor-pointer"
                    style={{
                      backgroundColor:
                        importPolicy === 'replace' ? 'var(--nashira-primary-container)' : 'var(--nashira-surface)',
                      borderColor:
                        importPolicy === 'replace' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color:
                        importPolicy === 'replace' ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                    }}
                  >
                    <div className="font-bold">Timpa Semua (Replace)</div>
                    <div className="opacity-80">Ganti seluruh data saat ini dengan isi berkas cadangan.</div>
                  </button>
                </div>

                <div className="flex flex-wrap justify-end gap-2.5">
                  <button
                    type="button"
                    onClick={() => {
                      setPendingBackupRaw(null);
                      setPendingBackupPreview(null);
                    }}
                    className="min-h-[44px] px-4 rounded-xl border text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    Batal
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const res = onImportBackupJson(pendingBackupRaw, importPolicy);
                      setBackupNotice(res.message);
                      if (res.ok) {
                        setPendingBackupRaw(null);
                        setPendingBackupPreview(null);
                      }
                    }}
                    className="min-h-[44px] px-5 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    Konfirmasi Pulihkan
                  </button>
                </div>
              </div>
            )}

            {backupNotice && (
              <p className="text-xs font-medium" style={{ color: 'var(--nashira-primary)' }}>
                {backupNotice}
              </p>
            )}
          </div>
        </div>
        {toastEl}
      </div>
    );
  }

  // Sub-page: About NASHIRA (back -> menu / Profile)
  if (subView === 'about' || subView === 'apk-update') {
    const { checkResult, checking, downloadProgress } = apkUpdater;
    const release = checkResult.release;
    const isUpdateAvailable = checkResult.status === 'update-available' && Boolean(release);

    return (
      <div className="max-w-2xl mx-auto pb-8">
        <ProfileSubHeader
          title="About NASHIRA"
          onBack={() => onChangeSubView('menu')}
          backLabel="Kembali ke Profile"
        />

        <div className="space-y-4 pt-1">
          {/* Official Brand Hero Card */}
          <div
            className="nashira-group-card p-6 flex flex-col items-center text-center space-y-3"
            style={{
              background:
                'linear-gradient(145deg, color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface)), var(--nashira-surface))',
            }}
          >
            <NashiraBrandMark size={68} className="drop-shadow-md" />
            <div className="space-y-1">
              <div className="flex items-center justify-center gap-2">
                <h2 className="text-xl font-extrabold tracking-tight">NASHIRA</h2>
                <span
                  className="text-[11px] font-bold px-2.5 py-0.5 rounded-full tabular-nums"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  v{installedVersion}
                </span>
              </div>
              <p className="text-xs font-medium" style={{ color: 'var(--nashira-primary)' }}>
                {OFFICIAL_TAGLINE}
              </p>
            </div>
            <p className="text-xs leading-relaxed max-w-[340px]" style={{ color: 'var(--nashira-text-muted)' }}>
              {OFFICIAL_DESCRIPTION_LONG}
            </p>
          </div>

          {/* App Metadata Group Card */}
          <div className="nashira-group-card">
            <div className="nashira-row-item">
              <span className="flex-1 text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                Package ID
              </span>
              <span className="text-xs font-semibold font-mono">{NASHIRA_APP_ID}</span>
            </div>
            <div className="nashira-row-divider" style={{ marginLeft: 16 }} />
            <div className="nashira-row-item">
              <span className="flex-1 text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                Desain Sistem
              </span>
              <span className="text-xs font-semibold">Android 17 Material You</span>
            </div>
            <div className="nashira-row-divider" style={{ marginLeft: 16 }} />
            <div className="nashira-row-item">
              <span className="flex-1 text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                Mode Data
              </span>
              <span className="text-xs font-semibold">Offline-First + Cloud Sync</span>
            </div>
            <div className="nashira-row-divider" style={{ marginLeft: 16 }} />
            <a
              href={REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="nashira-row-item cursor-pointer"
            >
              <span className="flex-1 text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                Repositori
              </span>
              <span
                className="text-xs font-semibold inline-flex items-center gap-1"
                style={{ color: 'var(--nashira-primary)' }}
              >
                <span>{REPO_FULL_NAME}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
            <div className="nashira-row-divider" style={{ marginLeft: 16 }} />
            <a
              href={DEVELOPER_PORTFOLIO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="nashira-row-item cursor-pointer"
            >
              <span className="flex-1 text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                Kontak Pengembang
              </span>
              <span
                className="text-xs font-semibold inline-flex items-center gap-1"
                style={{ color: 'var(--nashira-primary)' }}
              >
                <span>{DEVELOPER_HANDLE}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </span>
            </a>
          </div>

          {/* Embedded APK Updater Card */}
          <div
            className="nashira-group-card p-5 space-y-4"
            style={{
              borderColor: isUpdateAvailable ? 'var(--nashira-primary)' : undefined,
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <Download className="w-5 h-5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold leading-snug">{t.apkUpdate.rowTitle}</div>
                  <div className="text-xs font-medium tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                    Versi terpasang: <span style={{ color: 'var(--nashira-text)' }}>v{installedVersion}</span>
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                    {t.apkUpdate.lastCheckedPrefix}: {formatCheckedAt(checkResult.checkedAt)}
                  </div>
                </div>
              </div>
              <span
                className="px-3 py-1 rounded-full text-[11px] font-bold shrink-0"
                style={{
                  backgroundColor: isUpdateAvailable ? 'var(--nashira-primary)' : 'var(--nashira-primary-container)',
                  color: isUpdateAvailable ? 'var(--nashira-on-primary)' : 'var(--nashira-on-primary-container)',
                }}
              >
                {isUpdateAvailable ? t.apkUpdate.availableLabel : t.apkUpdate.upToDateLabel}
              </span>
            </div>

            {isUpdateAvailable && release ? (
              <div
                className="rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-primary)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold" style={{ color: 'var(--nashira-primary)' }}>
                    {release.title} (v{release.version})
                  </span>
                  <span className="tabular-nums font-semibold">
                    {release.apkSizeBytes > 0 ? formatBytesMb(release.apkSizeBytes) : 'APK Android'}
                  </span>
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed">
                  {extractReleaseFeatureBullets(release.releaseNotes, release.version).map((bullet, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                      <span>{bullet}</span>
                    </li>
                  ))}
                </ul>
                {downloadProgress.phase !== 'error' && (
                  <ApkDownloadProgressCard
                    progress={downloadProgress}
                    fallbackTotalBytes={release.apkSizeBytes}
                    compact
                  />
                )}
                {downloadProgress.phase === 'error' && (
                  <p className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                    {downloadProgress.errorMessage ||
                      'Koneksi terganggu saat mengunduh APK. Silakan coba lagi.'}
                  </p>
                )}
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {downloadProgress.phase === 'ready' ? (
                    <button
                      type="button"
                      onClick={apkUpdater.installDownloadedApk}
                      className="nashira-tap flex-1 min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Pasang Sekarang</span>
                    </button>
                  ) : downloadProgress.phase === 'installing' ? (
                    <button
                      type="button"
                      disabled
                      className="flex-1 min-h-[42px] px-4 rounded-full border text-xs font-semibold flex items-center justify-center gap-2 opacity-90 cursor-wait"
                      style={{
                        backgroundColor: 'var(--nashira-primary-container)',
                        borderColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary-container)',
                      }}
                    >
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Membuka pemasang…</span>
                    </button>
                  ) : downloadProgress.phase === 'downloading' || downloadProgress.phase === 'idle' ? (
                    <button
                      type="button"
                      disabled
                      className="flex-1 min-h-[42px] px-4 rounded-full border text-xs font-semibold flex items-center justify-center gap-2 opacity-85 cursor-wait tabular-nums"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    >
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>
                        {downloadProgress.phase === 'downloading' && downloadProgress.percent > 0
                          ? `Mengunduh APK… (${Math.round(downloadProgress.percent)}%)`
                          : 'Menyiapkan pembaruan…'}
                      </span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => void apkUpdater.retryBackgroundDownload()}
                      className="nashira-tap flex-1 min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Coba Lagi</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                {checkResult.errorMessage || `Terpasang NASHIRA v${installedVersion}.`}
              </p>
            )}

            <button
              type="button"
              disabled={checking}
              onClick={() => void apkUpdater.manualCheckForUpdates()}
              className="nashira-tap w-full min-h-[44px] px-5 rounded-full text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
              <span>{checking ? t.apkUpdate.checkingLabel : t.apkUpdate.checkBtn}</span>
            </button>
          </div>

          <div className="nashira-group-card p-5 space-y-3">
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <h2 className="text-sm font-bold">{t.settings.aboutFeaturesTitle}</h2>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.settings.aboutFeatures.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
            <p className="text-[11px] pt-2 border-t" style={{ borderColor: 'var(--nashira-outline)', color: 'var(--nashira-text-muted)' }}>
              {OFFICIAL_DESCRIPTION_SHORT}
            </p>
          </div>
        </div>
        {toastEl}
      </div>
    );
  }

  // Sub-page: Settings Hub (NO inline login card, NO duplicated Profile/About items)
  if (subView === 'settings') {
    const widgetSizeLabel =
      widgetPrefs.homeSize === 'compact'
        ? '2×1'
        : widgetPrefs.homeSize === 'medium'
          ? '4×1'
          : '4×2';
    const prayerBadge = quietMode.enabled
      ? 'Tenang'
      : prayerTracker.reminderSettings.masterEnabled
        ? 'Active'
        : 'Paused';

    return (
      <div className="max-w-2xl mx-auto pb-8">
        <ProfileSubHeader
          title="Settings"
          onBack={() => onChangeSubView('menu')}
          backLabel="Kembali ke Profile"
        />

        <div className="space-y-5 pt-1">
          {/* Group: General */}
          <section>
            <h2 className="nashira-section-label">General</h2>
            <div className="nashira-group-card">
              <button
                type="button"
                onClick={() => onChangeSubView('prayer-notifications')}
                className="nashira-row-item cursor-pointer"
              >
                <span className="nashira-icon-badge">
                  {quietMode.enabled ? (
                    <BellOff className="w-[18px] h-[18px]" />
                  ) : (
                    <BellRing className="w-[18px] h-[18px]" />
                  )}
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">Prayer Time &amp; Reminders</span>
                  <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {prayerTracker.regionSelection.region.name} · Kemenag RI
                  </span>
                </span>
                <span
                  className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: prayerTracker.reminderSettings.masterEnabled || quietMode.enabled
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container)',
                    color: prayerTracker.reminderSettings.masterEnabled || quietMode.enabled
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text-muted)',
                  }}
                >
                  {prayerBadge}
                </span>
                <ChevronRight className="nashira-profile-chevron" />
              </button>

              <div className="nashira-row-divider" />

              <button
                type="button"
                onClick={() => setWidgetModalOpen(true)}
                className="nashira-row-item cursor-pointer"
              >
                <span className="nashira-icon-badge">
                  <LayoutGrid className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">Home Screen &amp; Widgets</span>
                  <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    Widget jadwal sholat ({widgetSizeLabel})
                  </span>
                </span>
                <span
                  className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full shrink-0 tabular-nums"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    color: 'var(--nashira-text)',
                  }}
                >
                  {widgetSizeLabel}
                </span>
                <ChevronRight className="nashira-profile-chevron" />
              </button>

              <div className="nashira-row-divider" />

              <button
                type="button"
                onClick={() => onChangeSubView('theme')}
                className="nashira-row-item cursor-pointer"
              >
                <span className="nashira-icon-badge">
                  <Palette className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">Theme &amp; Display Mode</span>
                  <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {activePaletteMeta.label} · {PALETTE_LIST.length} Material You Palettes
                  </span>
                </span>
                <ChevronRight className="nashira-profile-chevron" />
              </button>

              <div className="nashira-row-divider" />

              <button
                type="button"
                onClick={onOpenReadingPreferences}
                className="nashira-row-item cursor-pointer"
              >
                <span className="nashira-icon-badge">
                  <BookOpen className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">Reading &amp; Audio</span>
                  <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    Font Arab, qari, auto-scroll
                  </span>
                </span>
                <ChevronRight className="nashira-profile-chevron" />
              </button>

              <div className="nashira-row-divider" />

              <button
                type="button"
                onClick={() => onChangeSubView('language')}
                className="nashira-row-item cursor-pointer"
              >
                <span className="nashira-icon-badge">
                  <Globe className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">Language</span>
                  <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {activeLanguageMeta.name} (Indonesia / English &amp; lainnya)
                  </span>
                </span>
                <span
                  className="text-[10.5px] font-bold px-2 py-0.5 rounded-full shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  {activeLanguageMeta.code}
                </span>
                <ChevronRight className="nashira-profile-chevron" />
              </button>

              <div className="nashira-row-divider" />

              <div className="nashira-row-item">
                <span className="nashira-icon-badge">
                  <BellOff className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">Quiet Mode</span>
                  <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {quietMode.enabled
                      ? `${remainingLabel} · Adzan wajib tetap bunyi`
                      : 'Redam popup non-kritis saat majelis'}
                  </span>
                </span>
                <Android17Switch
                  checked={quietMode.enabled}
                  ariaLabel="Quiet Mode"
                  onChange={(next) => {
                    if (next) {
                      activatePreset('2h');
                      triggerToast('Quiet Mode aktif (2 jam)');
                    } else {
                      disableQuietMode();
                      triggerToast('Quiet Mode dimatikan');
                    }
                  }}
                />
              </div>
            </div>
          </section>

          {/* Group: Security & Data */}
          <section>
            <h2 className="nashira-section-label">Security &amp; Data</h2>
            <div className="nashira-group-card">
              <button
                type="button"
                onClick={() => onChangeSubView('security')}
                className="nashira-row-item cursor-pointer"
              >
                <span className="nashira-icon-badge">
                  <Shield className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">Password &amp; Security</span>
                  <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    Biometric Lock, PIN, 2-Step Verification &amp; Devices
                  </span>
                </span>
                <ChevronRight className="nashira-profile-chevron" />
              </button>

              <div className="nashira-row-divider" />

              <button
                type="button"
                onClick={() => onChangeSubView('backup')}
                className="nashira-row-item cursor-pointer"
              >
                <span className="nashira-icon-badge">
                  <DatabaseBackup className="w-[18px] h-[18px]" />
                </span>
                <span className="flex-1 min-w-0">
                  <span className="block text-[14px] font-medium">Data &amp; Backup</span>
                  <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    Export / Import JSON terenkripsi
                  </span>
                </span>
                <ChevronRight className="nashira-profile-chevron" />
              </button>
            </div>
          </section>

          <PWAInstallCard />
        </div>

        <PrayerWidgetModal
          open={widgetModalOpen}
          onClose={() => setWidgetModalOpen(false)}
          language={language}
          palette={palette}
          resolvedDark={resolvedDark}
          schedule={prayerTracker.schedule}
          regionSelection={prayerTracker.regionSelection}
          prefs={widgetPrefs}
          onUpdatePrefs={(next) => {
            setWidgetPrefs(next);
            savePrayerWidgetPrefs(next);
          }}
          localizedPrayerNames={{
            subuh: t.beranda.prayerSubuh,
            dzuhur: t.beranda.prayerDzuhur,
            ashar: t.beranda.prayerAshar,
            maghrib: t.beranda.prayerMaghrib,
            isya: t.beranda.prayerIsya,
          }}
        />
        {toastEl}
      </div>
    );
  }

  // Root Tab: Profile (Strict non-duplicated layout)
  const displayName =
    userProfile.fullName.trim() ||
    authUser?.displayName ||
    'Jamaah NASHIRA';
  const normalizedHandle = normalizeUsername(userProfile.username ?? '');
  const displayCity = userProfile.city.trim() || prayerTracker.regionSelection.region.name;
  const displayMajelis = userProfile.majelisName?.trim();
  const initials = getInitials(displayName, authUser?.email);
  const hasApkUpdate = apkUpdater.checkResult.status === 'update-available';

  return (
    <div className="max-w-2xl mx-auto pb-8">
      <ProfileSubHeader title="Profile" />

      <div className="space-y-5 pt-1">
        {/* Top Hero User Card -> opens My Profile (gradient emerald tonal matching About NASHIRA) */}
        <button
          type="button"
          onClick={() => onChangeSubView('my-profile')}
          className="nashira-group-card nashira-tap w-full p-4 flex items-center gap-3.5 text-left cursor-pointer"
          style={{
            background:
              'linear-gradient(145deg, color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface)) 0%, color-mix(in srgb, var(--nashira-primary) 10%, var(--nashira-surface)) 100%)',
            borderColor: 'color-mix(in srgb, var(--nashira-primary) 30%, var(--nashira-outline))',
            boxShadow:
              '0 10px 28px -14px color-mix(in srgb, var(--nashira-primary) 34%, transparent), var(--nashira-elevation-1)',
          }}
        >
          <FramedAvatar
            frameId={userProfile.avatarFrameId ?? 'none'}
            src={effectiveAvatarUrl}
            alt={displayName}
            initials={initials}
            size={62}
          />

          <div className="flex-1 min-w-0 space-y-0.5">
            <div className="flex items-center gap-1.5 min-w-0">
              <span className="text-[16px] font-bold truncate">{displayName}</span>
              {verification.isVerified && <VerifiedSealIcon size={18} />}
            </div>
            <div
              className="text-xs font-medium truncate"
              style={{ color: normalizedHandle ? 'var(--nashira-primary)' : 'var(--nashira-text-muted)' }}
            >
              {normalizedHandle ? `@${normalizedHandle}` : 'Belum atur @username · Ketuk untuk lengkapi'}
            </div>
            <div className="text-[11px] font-medium truncate" style={{ color: 'var(--nashira-text-muted)' }}>
              {displayMajelis ? `${displayCity} · ${displayMajelis}` : displayCity}
            </div>
          </div>

          <ChevronRight className="nashira-profile-chevron" />
        </button>

        {/* Group: Account */}
        <section>
          <h2 className="nashira-section-label">Account</h2>
          <div className="nashira-group-card">
            <button
              type="button"
              onClick={() => onChangeSubView('my-profile')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <UserRound className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">My Profile</span>
                {!verification.isVerified && (
                  <span className="flex items-center gap-2 mt-1">
                    <span
                      className="flex-1 max-w-[130px] h-1.5 rounded-full overflow-hidden"
                      style={{ backgroundColor: 'var(--nashira-surface-container)' }}
                    >
                      <span
                        className="block h-full rounded-full transition-all duration-300"
                        style={{
                          width: `${verification.percent}%`,
                          background: 'linear-gradient(90deg, #10B981, #34D399)',
                        }}
                      />
                    </span>
                    <span className="text-[10.5px] font-semibold tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
                      Verified {verification.percent}%
                    </span>
                  </span>
                )}
              </span>
              {verification.isVerified ? (
                <span className="inline-flex items-center gap-1.5 shrink-0">
                  <VerifiedSealIcon size={18} />
                  <span
                    className="text-[11.5px] font-semibold tracking-tight"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    Verified
                  </span>
                </span>
              ) : (
                <span className="text-[11px] font-semibold tabular-nums shrink-0" style={{ color: 'var(--nashira-text-muted)' }}>
                  {verification.completedCount}/{verification.totalCount}
                </span>
              )}
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            <div className="nashira-row-divider" />

            <div className="nashira-row-item">
              <span className="nashira-icon-badge">
                <Cloud className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">Cloud Sync</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {cloudSyncEnabled && authUser
                    ? 'Sinkronisasi akun aktif'
                    : 'Data tersimpan 100% lokal di perangkat'}
                </span>
              </span>
              <Android17Switch
                checked={cloudSyncEnabled && Boolean(authUser)}
                ariaLabel="Cloud Sync"
                onChange={handleToggleCloudSync}
              />
            </div>
          </div>
        </section>

        {/* Group: Preferences */}
        <section>
          <h2 className="nashira-section-label">Preferences</h2>
          <div className="nashira-group-card">
            <button
              type="button"
              onClick={() => onChangeSubView('settings')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <Settings className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 min-w-0">
                <span className="block text-[14px] font-medium">Settings</span>
                <span className="block text-[11px] truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  Jadwal sholat, widget, tema, bahasa &amp; keamanan
                </span>
              </span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>
          </div>
        </section>

        {/* Group: Support */}
        <section>
          <h2 className="nashira-section-label">Support</h2>
          <div className="nashira-group-card">
            <button
              type="button"
              onClick={() => onChangeSubView('faq')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <HelpCircle className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 text-[14px] font-medium">FAQ</span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => onChangeSubView('privacy')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <ShieldCheck className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 text-[14px] font-medium">Privacy Policy</span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => onChangeSubView('help')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <ExternalLink className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 text-[14px] font-medium">Help &amp; Support</span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => onChangeSubView('feedback')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <MessageSquare className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 text-[14px] font-medium">Feedback</span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            <div className="nashira-row-divider" />

            <button
              type="button"
              onClick={() => onChangeSubView('about')}
              className="nashira-row-item cursor-pointer"
            >
              <span className="nashira-icon-badge">
                <Info className="w-[18px] h-[18px]" />
              </span>
              <span className="flex-1 text-[14px] font-medium">About NASHIRA</span>
              <span
                className={`text-xs font-medium mr-1 tabular-nums ${hasApkUpdate ? 'font-bold' : ''}`}
                style={{ color: hasApkUpdate ? 'var(--nashira-primary)' : 'var(--nashira-text-muted)' }}
              >
                {hasApkUpdate ? 'Update' : `v${installedVersion}`}
              </span>
              <ChevronRight className="nashira-profile-chevron" />
            </button>

            <div className="nashira-row-divider" />

            {authUser ? (
              <button
                type="button"
                onClick={() => void handleSignOut()}
                className="nashira-row-item cursor-pointer"
              >
                <span
                  className="nashira-icon-badge"
                  style={{
                    backgroundColor: 'var(--nashira-danger-container)',
                    color: 'var(--nashira-danger)',
                  }}
                >
                  <LogOut className="w-[18px] h-[18px]" />
                </span>
                <span
                  className="flex-1 text-[14px] font-semibold"
                  style={{ color: 'var(--nashira-danger)' }}
                >
                  Sign Out
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => onOpenAuth?.()}
                className="nashira-row-item cursor-pointer"
              >
                <span
                  className="nashira-icon-badge"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <LogIn className="w-[18px] h-[18px]" />
                </span>
                <span
                  className="flex-1 text-[14px] font-semibold"
                  style={{ color: 'var(--nashira-primary)' }}
                >
                  Sign In
                </span>
                <ChevronRight className="nashira-profile-chevron" />
              </button>
            )}
          </div>
        </section>
      </div>

      {toastEl}
    </div>
  );
}
