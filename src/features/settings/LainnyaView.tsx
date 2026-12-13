import { useEffect, useRef, useState } from 'react';
import {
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
  MapPin,
  Moon,
  Palette,
  RefreshCw,
  Sparkles,
  Sun,
} from 'lucide-react';
import {
  NASHIRA_APP_ID,
  type ThemeMode,
  type ThemePaletteId,
} from '../../../shared/domain/models';
import { Android17ProgressBar } from '../../components/Android17Controls';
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
import {
  extractReleaseFeatureBullets,
  formatBytesMb,
  formatTransferSpeed,
  getEffectiveInstalledVersion,
  triggerApkInstall,
} from '../../services/apkUpdateService';
import {
  parseAndValidateBackupArchive,
  type BackupImportPolicy,
  type ParsedBackupPreview,
} from '../../services/appStorageService';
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
  onExportBackupJson: () => void;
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

  // 1. Prayer Time Notifications & Location Screen
  if (subView === 'prayer-notifications') {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.settings.rowPrayerTitle}</h1>
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.settings.prayerDesc}
          </p>
        </div>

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
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold tracking-tight">{t.settings.languageScreenTitle}</h1>
          <p className="text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.settings.languageScreenSubtitle}
          </p>
        </div>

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

  // 3. Visual Android 17 Theme & Display Mode Screen (9 Palettes + Segmented Pill + Live Mini Preview)
  if (subView === 'theme') {
    const modeOptions: ThemeMode[] = ['light', 'dark', 'system'];
    const activeModeIdx = Math.max(0, modeOptions.indexOf(mode));

    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.settings.themeScreenTitle}</h1>
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.settings.themeScreenSubtitle}
          </p>
        </div>

        {/* Display Mode Horizontal Segmented Pill + Dynamic Color Card */}
        <div
          className="rounded-3xl border p-5 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <h2 className="text-sm font-bold">{t.settings.themeModeHeading}</h2>
            <div
              className="relative grid grid-cols-3 rounded-full p-1 border overflow-hidden sm:w-72"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div
                aria-hidden="true"
                className="absolute top-1 bottom-1 rounded-full transition-all duration-200 ease-out"
                style={{
                  left: '4px',
                  width: 'calc((100% - 8px) / 3)',
                  transform: `translateX(${activeModeIdx * 100}%)`,
                  backgroundColor: 'var(--nashira-primary)',
                }}
              />
              {modeOptions.map((m) => {
                const label =
                  m === 'light'
                    ? t.settings.themeLight
                    : m === 'dark'
                      ? t.settings.themeDark
                      : t.settings.themeSystem;
                const active = mode === m;
                return (
                  <button
                    key={m}
                    type="button"
                    onClick={() => onChangeMode(m)}
                    className="nashira-tap relative z-10 min-h-[38px] px-3 py-1.5 rounded-full text-xs font-semibold cursor-pointer transition-colors"
                    style={{
                      color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                    }}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div
            className="pt-4 border-t flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            style={{ borderColor: 'var(--nashira-outline)' }}
          >
            <div className="space-y-1 max-w-2xl">
              <div className="text-sm font-semibold">Dynamic Color (Android 17 Material You)</div>
              <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {systemDynamicColorAvailable
                  ? DYNAMIC_COLOR_POLICY.android
                  : `${DYNAMIC_COLOR_POLICY.web} (${activePaletteMeta.label})`}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={dynamicColor}
              onClick={() => onChangeDynamicColor(!dynamicColor)}
              className="nashira-tap min-h-[40px] px-4 py-2 rounded-full border text-xs font-semibold cursor-pointer shrink-0 whitespace-nowrap"
              style={{
                backgroundColor: dynamicColor
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface-container)',
                borderColor: dynamicColor ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: dynamicColor ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
              }}
            >
              {dynamicColor ? t.bacaan.prefsActive : t.petugas.inactiveLabel}
            </button>
          </div>
        </div>

        {/* 9 Coordinated Android 17 Palettes with Mini UI Card Previews */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {PALETTE_LIST.map((p) => {
            const preview = resolvedDark ? p.dark : p.light;
            const isSelected = palette === p.id;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => onChangePalette(p.id)}
                className="nashira-tap rounded-3xl border p-4 text-left space-y-3 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: isSelected ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  boxShadow: isSelected
                    ? `0 0 0 1.5px ${preview.primary}`
                    : 'var(--nashira-elevation-1)',
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-bold text-sm truncate">{p.label}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* 3 Distinct Color Dots (Primary, Secondary, Tertiary) */}
                    <span
                      className="w-3.5 h-3.5 rounded-full border"
                      style={{ backgroundColor: preview.primary, borderColor: preview.outline }}
                      title="Primary"
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border"
                      style={{ backgroundColor: preview.secondary, borderColor: preview.outline }}
                      title="Secondary"
                    />
                    <span
                      className="w-3.5 h-3.5 rounded-full border"
                      style={{ backgroundColor: preview.tertiary, borderColor: preview.outline }}
                      title="Tertiary"
                    />
                    {isSelected && (
                      <CheckCircle2 className="w-4 h-4 ml-1" style={{ color: 'var(--nashira-primary)' }} />
                    )}
                  </div>
                </div>

                {/* Miniature Interactive Android 17 UI Card Preview */}
                <div
                  aria-hidden="true"
                  className="rounded-2xl border p-2.5 space-y-2"
                  style={{
                    backgroundColor: preview.background,
                    borderColor: preview.outline,
                  }}
                >
                  <div
                    className="rounded-xl px-2.5 py-2 flex items-center justify-between"
                    style={{
                      backgroundColor: preview.primaryContainer,
                      color: preview.onPrimaryContainer,
                    }}
                  >
                    <div className="space-y-1">
                      <div className="h-2 w-14 rounded-full" style={{ backgroundColor: preview.onPrimaryContainer, opacity: 0.85 }} />
                      <div className="h-1.5 w-10 rounded-full" style={{ backgroundColor: preview.onPrimaryContainer, opacity: 0.45 }} />
                    </div>
                    <div
                      className="h-5 w-5 rounded-lg"
                      style={{ backgroundColor: preview.primary }}
                    />
                  </div>
                  <div className="flex items-center justify-between gap-2 px-0.5">
                    <div
                      className="flex-1 rounded-xl p-2 border flex items-center gap-2"
                      style={{
                        backgroundColor: preview.surface,
                        borderColor: preview.outline,
                      }}
                    >
                      <span
                        className="w-3.5 h-3.5 rounded-md shrink-0"
                        style={{ backgroundColor: preview.secondaryContainer }}
                      />
                      <span
                        className="h-1.5 flex-1 rounded-full"
                        style={{ backgroundColor: preview.onSurfaceMuted, opacity: 0.5 }}
                      />
                    </div>
                    <span
                      className="h-6 w-12 rounded-full"
                      style={{ backgroundColor: preview.primary }}
                    />
                  </div>
                </div>

                <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                  {p.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. Backup & Restore Screen (Working JSON File Export + Import)
  if (subView === 'backup') {
    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">{t.settings.backupScreenTitle}</h1>
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            {t.settings.backupScreenSubtitle}
          </p>
        </div>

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

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => {
                onExportBackupJson();
                setBackupNotice('Berkas cadangan JSON berhasil diunduh ke perangkat Anda.');
              }}
              className="nashira-tap min-h-[44px] px-5 py-2 rounded-full text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              {t.settings.exportJsonBtn}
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
                  const parsed = parseAndValidateBackupArchive(raw);
                  if (!parsed.ok) {
                    setPendingBackupRaw(null);
                    setPendingBackupPreview(null);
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

                {(downloadProgress.phase === 'downloading' || downloadProgress.phase === 'ready') && (
                  <div className="space-y-2 pt-1">
                    <div className="flex items-center justify-between text-xs font-bold tabular-nums">
                      <span>
                        {downloadProgress.phase === 'ready'
                          ? 'Unduhan Selesai — Siap Dipasang'
                          : 'Mengunduh APK…'}
                      </span>
                      <span>{downloadProgress.percent}%</span>
                    </div>
                    <Android17ProgressBar
                      percent={downloadProgress.percent}
                      height="lg"
                    />
                    <div className="flex items-center justify-between text-[11px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                      <span>
                        {formatBytesMb(downloadProgress.downloadedBytes)} /{' '}
                        {formatBytesMb(downloadProgress.totalBytes)}
                      </span>
                      <span>{formatTransferSpeed(downloadProgress.speedBps)}</span>
                    </div>
                  </div>
                )}

                {downloadProgress.phase === 'error' && (
                  <p className="text-xs font-medium" style={{ color: 'var(--nashira-text)' }}>
                    {downloadProgress.errorMessage}
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  {downloadProgress.phase === 'downloading' ? (
                    <button
                      type="button"
                      onClick={apkUpdater.cancelDownload}
                      className="nashira-tap flex-1 min-h-[42px] px-4 rounded-full border text-xs font-semibold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-surface-container)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    >
                      Batalkan Unduhan
                    </button>
                  ) : downloadProgress.phase === 'ready' && downloadProgress.downloadedObjectUrl ? (
                    <button
                      type="button"
                      onClick={() =>
                        triggerApkInstall(
                          downloadProgress.downloadedObjectUrl!,
                          downloadProgress.filename || release.apkName
                        )
                      }
                      className="nashira-tap flex-1 min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Buka &amp; Pasang APK</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        void apkUpdater.startDownloadAndInstall();
                      }}
                      className="nashira-tap flex-1 min-h-[42px] px-4 rounded-full text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <Download className="w-4 h-4" />
                      <span>Unduh &amp; Pasang Sekarang</span>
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
        prayerTracker.reminderSettings.adzanEnabled ? t.settings.adzanOnLabel : t.settings.adzanOffLabel
      }`,
      badge: prayerTracker.reminderSettings.masterEnabled
        ? t.settings.activeStatusLabel
        : t.settings.pausedStatusLabel,
      badgeHighlight: prayerTracker.reminderSettings.masterEnabled,
      iconBg: 'var(--nashira-primary-container)',
      iconFg: 'var(--nashira-on-primary-container)',
      icon: BellRing,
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
