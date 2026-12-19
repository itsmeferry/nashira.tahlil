import { useEffect, useRef, useState } from 'react';
import {
  BellOff,
  BellRing,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  DatabaseBackup,
  Download,
  ExternalLink,
  Globe,
  Info,
  LayoutGrid,
  Loader2,
  Lock,
  MapPin,
  Moon,
  Palette,
  RefreshCw,
  ShieldCheck,
  Sparkles,
  Sun,
  Wand2,
} from 'lucide-react';
import {
  NASHIRA_APP_ID,
  type ThemeMode,
  type ThemePaletteId,
} from '../../../shared/domain/models';
import { AccountSyncCard } from '../../components/AccountSyncCard';
import { Android17Switch } from '../../components/Android17Controls';
import { NashiraBrandMark } from '../../components/NashiraBrandMark';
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
  decryptJsonPayload,
  detectEncryptedEnvelope,
  type EncryptedBackupEnvelope,
} from '../../services/cryptoBackupService';
import {
  loadPrayerWidgetPrefs,
  savePrayerWidgetPrefs,
  type PrayerWidgetPreferences,
} from '../../services/prayerWidgetService';

export type LainnyaSubView =
  | 'menu'
  | 'prayer-notifications'
  | 'theme'
  | 'language'
  | 'apk-update'
  | 'backup'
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
}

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

  // 1. Prayer Time Notifications & Location Screen
  if (subView === 'prayer-notifications') {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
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

        {/* Mode Tenang / Saat Majelis Card */}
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
    );
  }

  // 2. Language Settings Screen (All 12 Active Real-Time Languages)
  if (subView === 'language') {
    const renderLanguageGroup = (title: string, items: typeof PRIMARY_LANGUAGES) => (
      <section className="space-y-2.5">
        <h2
          className="text-xs font-semibold tracking-wide px-1"
          style={{ color: 'var(--nashira-text-muted)' }}
        >
          {title}
        </h2>
        <div
          className="rounded-3xl border divide-y overflow-hidden"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          {items.map((item) => {
            const selected = language === item.code;
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => onChangeLanguage(item.code)}
                className="nashira-tap w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                style={{
                  borderColor: 'var(--nashira-outline)',
                  backgroundColor: selected
                    ? 'color-mix(in srgb, var(--nashira-primary-container) 36%, var(--nashira-surface))'
                    : 'transparent',
                }}
              >
                <div className="flex items-center gap-3.5 min-w-0">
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
                  <span className="font-medium text-sm sm:text-base truncate">
                    {item.name}
                  </span>
                </div>
                {selected && (
                  <Check
                    className="w-5 h-5 shrink-0"
                    style={{ color: 'var(--nashira-primary)' }}
                  />
                )}
              </button>
            );
          })}
        </div>
      </section>
    );

    return (
      <div className="max-w-2xl mx-auto space-y-6">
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
    );
  }

  // 3. Visual Android 17 Theme & Appearance Screen (System/Light/Dark Miniature Preview Cards + Dynamic Color + Compact Palettes)
  if (subView === 'theme') {
    const modeCards: Array<{
      id: ThemeMode;
      label: string;
    }> = [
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
      <div className="max-w-4xl mx-auto space-y-5 pb-6">
        <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
          {t.settings.themeScreenSubtitle}
        </p>

        {/* Appearance & Material You Card (Gambar 6 Pattern) */}
        <div
          className="rounded-3xl border p-4 sm:p-5 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 min-w-0">
              <Palette className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <h2 className="text-sm sm:text-base font-bold truncate">
                {t.settings.themeModeHeading} &amp; Material You
              </h2>
            </div>
            <span
              className="text-xs font-semibold shrink-0"
              style={{ color: 'var(--nashira-primary)' }}
            >
              {activeModeLabel}
            </span>
          </div>

          {/* 3 Side-by-Side Miniature Theme Screen Preview Cards */}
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
                  className="nashira-tap flex flex-col items-center gap-2 cursor-pointer group"
                >
                  <div
                    className="relative w-full aspect-[4/4.2] max-w-[118px] rounded-2xl overflow-hidden border-2 transition-all duration-150"
                    style={{
                      borderColor: selected
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-outline)',
                      boxShadow: selected
                        ? '0 0 0 2px color-mix(in srgb, var(--nashira-primary) 24%, transparent)'
                        : 'none',
                    }}
                  >
                    {m.id === 'system' ? (
                      <div className="w-full h-full grid grid-cols-2">
                        {/* Left Half: Light Preview */}
                        <div className="bg-[#f3f5f8] p-2 flex flex-col justify-between items-center">
                          <div className="w-5 h-1 rounded-full bg-[#64748b]/60 mt-0.5" />
                          <div className="w-full space-y-1">
                            <div className="h-4 rounded-md bg-white/95 border border-[#cbd5e1]" />
                            <div className="h-2 rounded-full bg-[#3b82f6]/80" />
                          </div>
                        </div>
                        {/* Right Half: Dark Preview */}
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
                    className={`text-xs whitespace-nowrap ${
                      selected ? 'font-bold' : 'font-medium'
                    }`}
                    style={{
                      color: selected ? 'var(--nashira-text)' : 'var(--nashira-text-muted)',
                    }}
                  >
                    {m.label}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Material You Dynamic Color Row */}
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
                <p
                  className="text-xs leading-relaxed mt-0.5"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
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

        {/* Compact 9 Android 17 Palettes Grid (Choosing any palette disables system Dynamic Color so manual choice takes effect immediately) */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2 px-1">
            <h2 className="text-sm font-bold">Palet Warna Material You</h2>
            <span className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
              {dynamicColor && systemDynamicColorAvailable
                ? 'Mode Wallpaper Sistem Aktif'
                : `${PALETTE_LIST.length} pilihan`}
            </span>
          </div>

          {dynamicColor && systemDynamicColorAvailable && (
            <div
              className="rounded-2xl border px-3.5 py-2.5 text-xs leading-snug"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              Warna wallpaper sistem sedang aktif. Ketuk salah satu palet di bawah untuk langsung beralih ke palet manual.
            </div>
          )}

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
                      <CheckCircle2
                        className="w-4 h-4 shrink-0"
                        style={{ color: 'var(--nashira-primary)' }}
                      />
                    )}
                  </div>

                  {/* Compact Single-Row Tonal Swatch Bar */}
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
                      <span
                        className="h-1.5 w-8 rounded-full"
                        style={{ backgroundColor: preview.primary }}
                      />
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: preview.primary }}
                      />
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: preview.secondary }}
                      />
                      <span
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: preview.tertiary }}
                      />
                    </div>
                  </div>

                  <p
                    className="text-[11px] leading-tight truncate"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {p.description}
                  </p>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // 4. Backup & Restore Screen (Working JSON File Export + Import)
  if (subView === 'backup') {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
          {t.settings.backupScreenSubtitle}
        </p>

        <div
          className="rounded-3xl border p-6 space-y-5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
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
                className="w-full min-h-[42px] px-3.5 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
              <input
                type="password"
                value={exportPassphraseConfirm}
                onChange={(e) => setExportPassphraseConfirm(e.target.value)}
                placeholder="Ulangi kata sandi"
                autoComplete="new-password"
                className="w-full min-h-[42px] px-3.5 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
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
                  setBackupNotice(
                    err instanceof Error ? err.message : 'Gagal membuat berkas cadangan.'
                  );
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
                className="w-full min-h-[42px] px-3.5 rounded-xl border text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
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
                      importPolicy === 'merge'
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface)',
                    borderColor:
                      importPolicy === 'merge' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color:
                      importPolicy === 'merge'
                        ? 'var(--nashira-on-primary-container)'
                        : 'var(--nashira-text)',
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
                      importPolicy === 'replace'
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface)',
                    borderColor:
                      importPolicy === 'replace' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color:
                      importPolicy === 'replace'
                        ? 'var(--nashira-on-primary-container)'
                        : 'var(--nashira-text)',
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
    );
  }

  // 5. About Application Screen + Integrated APK Updater Card (also handles 'apk-update' fallback)
  if (subView === 'about' || subView === 'apk-update') {
    const { checkResult, checking, downloadProgress } = apkUpdater;
    const release = checkResult.release;
    const isUpdateAvailable = checkResult.status === 'update-available' && Boolean(release);

    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div
          className="rounded-3xl border p-6 sm:p-8 text-center space-y-5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex justify-center">
            <NashiraBrandMark size={88} className="drop-shadow-md" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-2xl font-bold tracking-tight">NASHIRA</h1>
            <p className="text-sm font-semibold" style={{ color: 'var(--nashira-primary)' }}>
              {OFFICIAL_TAGLINE}
            </p>
            <p className="text-xs leading-relaxed max-w-md mx-auto" style={{ color: 'var(--nashira-text-muted)' }}>
              {OFFICIAL_DESCRIPTION_LONG}
            </p>
          </div>

          <div
            className="rounded-2xl border divide-y text-left text-sm"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div
              className="px-4 py-3 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <span style={{ color: 'var(--nashira-text-muted)' }}>
                {t.settings.aboutVersionLabel}
              </span>
              <span className="font-medium text-right tabular-nums">{installedVersion}</span>
            </div>

            <div
              className="px-4 py-3 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <span style={{ color: 'var(--nashira-text-muted)' }}>
                {t.settings.aboutAppIdLabel}
              </span>
              <span className="font-medium text-right tabular-nums">{NASHIRA_APP_ID}</span>
            </div>

            <div
              className="px-4 py-3 flex items-center justify-between gap-3"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <span style={{ color: 'var(--nashira-text-muted)' }}>
                {t.settings.aboutOwnerLabel}
              </span>
              <a
                href="https://itsmefsw-portfolio.ai.studio/"
                target="_blank"
                rel="noopener noreferrer"
                className="font-semibold inline-flex items-center gap-1.5 hover:underline"
                style={{ color: 'var(--nashira-primary)' }}
              >
                <span>itsmefsw</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          </div>

          {/* Embedded Android 17 APK Updater Card inside About NASHIRA */}
          <div
            className="rounded-3xl border p-5 space-y-4 text-left"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: isUpdateAvailable ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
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
                  <div className="text-sm font-bold leading-snug" style={{ color: 'var(--nashira-text)' }}>
                    {t.apkUpdate.rowTitle}
                  </div>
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
                  backgroundColor: isUpdateAvailable
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-primary-container)',
                  color: isUpdateAvailable
                    ? 'var(--nashira-on-primary)'
                    : 'var(--nashira-on-primary-container)',
                }}
              >
                {isUpdateAvailable ? t.apkUpdate.availableLabel : t.apkUpdate.upToDateLabel}
              </span>
            </div>

            {isUpdateAvailable && release ? (
              <div
                className="rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-primary)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold" style={{ color: 'var(--nashira-primary)' }}>
                    {release.title} (v{release.version})
                  </span>
                  <span className="tabular-nums font-semibold" style={{ color: 'var(--nashira-text)' }}>
                    {release.apkSizeBytes > 0 ? formatBytesMb(release.apkSizeBytes) : 'APK Android'}
                  </span>
                </div>
                <div className="space-y-1.5">
                  <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
                    Apa yang Baru
                  </div>
                  <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--nashira-text)' }}>
                    {extractReleaseFeatureBullets(release.releaseNotes, release.version).map((bullet, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {downloadProgress.phase === 'error' && (
                  <div className="space-y-1.5">
                    <p className="text-xs font-medium" style={{ color: 'var(--nashira-text)' }}>
                      {downloadProgress.errorMessage}
                    </p>
                    <a
                      href={release.apkDownloadUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold underline"
                      style={{ color: 'var(--nashira-primary)' }}
                    >
                      <span>Unduh APK Langsung via Browser</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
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
                      <span>Update Sekarang</span>
                    </button>
                  ) : downloadProgress.phase === 'downloading' || downloadProgress.phase === 'idle' ? (
                    <button
                      type="button"
                      disabled
                      className="flex-1 min-h-[42px] px-4 rounded-full border text-xs font-semibold flex items-center justify-center gap-2 opacity-80 cursor-wait"
                      style={{
                        backgroundColor: 'var(--nashira-surface-container)',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span>Menyiapkan Pembaruan…</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        void apkUpdater.retryBackgroundDownload();
                      }}
                      className="nashira-tap flex-1 min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <RefreshCw className="w-4 h-4" />
                      <span>Coba Siapkan Lagi</span>
                    </button>
                  )}
                </div>
              </div>
            ) : (
              <div
                className="rounded-2xl border p-3.5 space-y-2"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <div className="text-xs font-bold" style={{ color: 'var(--nashira-primary)' }}>
                  Apa yang Baru (v{installedVersion})
                </div>
                <ul className="space-y-1.5 text-xs leading-relaxed" style={{ color: 'var(--nashira-text)' }}>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                    <span>Auto-injeksi nama Ahli Kubur ke Tahlil, MC, Yasin &amp; generator undangan majelis siap sebar.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                    <span>Pengingat H-1 Selametan otomatis ke Jadwal Majelis &amp; notifikasi perangkat.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                    <span>Unduh murottal luring pilihan, Pelacak Khatam 604 hal + Puasa/Qadha, Pencarian Global &amp; Mode Lansia.</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                    <span>Panduan Optimasi Baterai agar pengingat Adzan &amp; Widget Sholat tetap tepat waktu.</span>
                  </li>
                </ul>
                <p className="text-[11px] pt-1 border-t" style={{ borderColor: 'var(--nashira-outline)', color: 'var(--nashira-text-muted)' }}>
                  {checkResult.errorMessage || `Terpasang NASHIRA v${installedVersion}.`}
                </p>
              </div>
            )}

            <button
              type="button"
              disabled={checking}
              onClick={() => {
                void apkUpdater.manualCheckForUpdates();
              }}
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

          <div
            className="rounded-2xl border p-5 space-y-3 text-left"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <h2 className="text-sm font-bold">{t.settings.aboutFeaturesTitle}</h2>
            </div>
            <ul className="space-y-2 text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.settings.aboutFeatures.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2">
                  <CheckCircle2
                    className="w-3.5 h-3.5 shrink-0 mt-0.5"
                    style={{ color: 'var(--nashira-primary)' }}
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
            {OFFICIAL_DESCRIPTION_SHORT}
          </p>
        </div>
      </div>
    );
  }

  // Main Android 17 Settings Hub: App Identity Hero Card + 6 Clean Individual Cards
  const hasApkUpdate = apkUpdater.checkResult.status === 'update-available';

  const settingsCards = [
    {
      title: t.settings.rowPrayerTitle,
      subtitle: `${prayerTracker.regionSelection.region.name} (${prayerTracker.regionSelection.region.timezone}) · ${
        quietMode.enabled
          ? `Mode Tenang (${remainingLabel})`
          : prayerTracker.reminderSettings.adzanEnabled
            ? t.settings.adzanOnLabel
            : t.settings.adzanOffLabel
      }`,
      badge: quietMode.enabled
        ? 'Tenang'
        : prayerTracker.reminderSettings.masterEnabled
          ? t.settings.activeStatusLabel
          : t.settings.pausedStatusLabel,
      badgeHighlight: quietMode.enabled || prayerTracker.reminderSettings.masterEnabled,
      iconBg: 'var(--nashira-primary-container)',
      iconFg: 'var(--nashira-on-primary-container)',
      icon: quietMode.enabled ? BellOff : BellRing,
      action: () => onChangeSubView('prayer-notifications'),
    },
    {
      title: language === 'EN' ? 'Home Screen & Prayer Widgets' : 'Widget Pengingat Sholat',
      subtitle: `${prayerTracker.regionSelection.region.name} · ${
        widgetPrefs.homeSize === 'compact'
          ? '2×1 Ringkas'
          : widgetPrefs.homeSize === 'medium'
            ? '4×1 Sedang'
            : '4×2 Lengkap'
      }`,
      badge: widgetPrefs.homeSize === 'compact' ? '2×1' : widgetPrefs.homeSize === 'medium' ? '4×1' : '4×2',
      badgeHighlight: true,
      iconBg: 'var(--nashira-secondary-container)',
      iconFg: 'var(--nashira-on-secondary-container)',
      icon: LayoutGrid,
      action: () => setWidgetModalOpen(true),
    },
    {
      title: t.settings.rowThemeTitle,
      subtitle: `${activePaletteMeta.label} · ${
        mode === 'system'
          ? t.settings.themeSystem
          : resolvedDark
            ? t.settings.themeDark
            : t.settings.themeLight
      }`,
      badge: t.settings.palettesCountLabel,
      badgeHighlight: false,
      iconBg: 'var(--nashira-secondary-container)',
      iconFg: 'var(--nashira-on-secondary-container)',
      icon: Palette,
      action: () => onChangeSubView('theme'),
    },
    {
      title: t.settings.rowReadingAudioTitle,
      subtitle: t.settings.rowReadingAudioSubtitle,
      iconBg: 'var(--nashira-primary-container)',
      iconFg: 'var(--nashira-on-primary-container)',
      icon: BookOpen,
      action: onOpenReadingPreferences,
    },
    {
      title: t.settings.rowLanguageTitle,
      subtitle: `${activeLanguageMeta.name} · ${t.settings.langsCountLabel}`,
      badge: activeLanguageMeta.code,
      badgeHighlight: false,
      iconBg: 'var(--nashira-secondary-container)',
      iconFg: 'var(--nashira-on-secondary-container)',
      icon: Globe,
      action: () => onChangeSubView('language'),
    },
    {
      title: t.settings.rowBackupTitle,
      subtitle: t.settings.rowBackupSubtitle,
      iconBg: 'var(--nashira-primary-container)',
      iconFg: 'var(--nashira-on-primary-container)',
      icon: DatabaseBackup,
      action: () => onChangeSubView('backup'),
    },
    {
      title: t.settings.rowAboutTitle,
      subtitle: `${t.settings.aboutVersionLabel} ${installedVersion} · ${NASHIRA_APP_ID}`,
      badge: hasApkUpdate ? 'Update' : undefined,
      badgeHighlight: hasApkUpdate,
      iconBg: hasApkUpdate ? 'var(--nashira-primary)' : 'var(--nashira-secondary-container)',
      iconFg: hasApkUpdate ? 'var(--nashira-on-primary)' : 'var(--nashira-on-secondary-container)',
      icon: Info,
      action: () => onChangeSubView('about'),
    },
  ];

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">{t.settings.title}</h1>
        <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
          {t.settings.subtitle}
        </p>
      </div>

      {/* App Identity Hero Card w/ Quick Light/Dark Toggle */}
      <div
        className="rounded-3xl border p-5 flex items-center justify-between gap-4"
        style={{
          backgroundColor: 'var(--nashira-primary-container)',
          borderColor: 'var(--nashira-outline)',
          color: 'var(--nashira-on-primary-container)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <div className="flex items-center gap-3.5 min-w-0">
          <NashiraBrandMark size={48} className="drop-shadow-sm" />
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="font-bold text-lg tracking-tight">NASHIRA</span>
              <span
                className="px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                v{installedVersion}
              </span>
            </div>
            <div className="text-xs opacity-85 truncate">{OFFICIAL_TAGLINE}</div>
          </div>
        </div>
      </div>

      <AccountSyncCard
        language={language}
        onOpenBackup={() => onChangeSubView('backup')}
      />

      <PWAInstallCard />

      {/* Individual Separated Android 17 Settings Cards */}
      <div className="space-y-2.5">
        {settingsCards.map((card) => {
          const Icon = card.icon;
          return (
            <button
              key={card.title}
              type="button"
              onClick={card.action}
              className="nashira-tap w-full rounded-3xl border p-4 sm:px-5 flex items-center justify-between gap-3 text-left cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-1)',
              }}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: card.iconBg,
                    color: card.iconFg,
                  }}
                >
                  <Icon className="w-5 h-5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="font-bold text-sm truncate">{card.title}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {card.subtitle}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {card.badge && (
                  <span
                    className="px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap"
                    style={{
                      backgroundColor: card.badgeHighlight
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-surface-container)',
                      color: card.badgeHighlight
                        ? 'var(--nashira-on-primary)'
                        : 'var(--nashira-text-muted)',
                    }}
                  >
                    {card.badge}
                  </span>
                )}
                <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
              </div>
            </button>
          );
        })}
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
    </div>
  );
}
