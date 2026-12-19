import { Suspense, lazy, useRef, useState } from 'react';
import {
  Bell,
  BookOpen,
  BookOpenCheck,
  Calculator,
  CalendarCheck,
  CalendarDays,
  ChevronRight,
  CircleDot,
  Clock,
  Compass,
  GraduationCap,
  HeartHandshake,
  Landmark,
  LocateFixed,
  MapPin,
  MoonStar,
  RotateCcw,
  Scale,
  ShieldAlert,
  Sun,
} from 'lucide-react';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import type { IndonesiaRegion } from '../../data/indonesiaRegions';
import type { usePrayerTracker } from '../../hooks/usePrayerTracker';
import {
  createDefaultRegionSelection,
  type PrayerKey,
  type RegionSelection,
} from '../../services/prayerTimesService';
import { PrayerCountdownTicker } from '../../components/PrayerCountdownTicker';
import { PrayerReminderPanel } from '../../components/PrayerReminderPanel';
import { RegionPickerModal } from '../../components/RegionPickerModal';
import { HorizontalScrollMenu } from '../../components/HorizontalScrollMenu';
import { useHorizontalTabSwipe } from '../../hooks/useHorizontalTabSwipe';

const PRIMARY_IBADAH_TABS: readonly IbadahSubTab[] = [
  'jadwal',
  'pengingat',
  'kiblat',
  'tasbih',
];

const QiblaCompassView = lazy(() =>
  import('./QiblaCompassView').then((m) => ({ default: m.QiblaCompassView }))
);
const TasbihView = lazy(() =>
  import('./TasbihView').then((m) => ({ default: m.TasbihView }))
);
const TutorialIbadahView = lazy(() =>
  import('../islamic/TutorialIbadahView').then((m) => ({ default: m.TutorialIbadahView }))
);
const ZakatView = lazy(() =>
  import('../islamic/ZakatView').then((m) => ({ default: m.ZakatView }))
);
const WarisView = lazy(() =>
  import('../islamic/WarisView').then((m) => ({ default: m.WarisView }))
);
const RamadhanView = lazy(() =>
  import('../islamic/RamadhanView').then((m) => ({ default: m.RamadhanView }))
);
const KalenderHijriahView = lazy(() =>
  import('../islamic/KalenderHijriahView').then((m) => ({ default: m.KalenderHijriahView }))
);
const SelametanView = lazy(() =>
  import('../islamic/SelametanView').then((m) => ({ default: m.SelametanView }))
);
import type {
  SavedSelametanRecord,
  SelametanMilestone,
} from '../islamic/SelametanView';
const AhliKuburView = lazy(() =>
  import('../islamic/AhliKuburView').then((m) => ({ default: m.AhliKuburView }))
);
const MasjidTerdekatView = lazy(() =>
  import('../islamic/MasjidTerdekatView').then((m) => ({ default: m.MasjidTerdekatView }))
);
const PanduanSholatView = lazy(() =>
  import('./PanduanSholatView').then((m) => ({ default: m.PanduanSholatView }))
);

function IbadahTabSkeleton() {
  return (
    <div className="space-y-4 py-3 animate-pulse" aria-busy="true" aria-label="Memuat layanan ibadah">
      <div
        className="h-24 rounded-3xl border"
        style={{
          backgroundColor: 'var(--nashira-surface-container)',
          borderColor: 'var(--nashira-outline)',
        }}
      />
      <div
        className="h-44 rounded-3xl border"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      />
    </div>
  );
}

export type IbadahSubTab =
  | 'jadwal'
  | 'pengingat'
  | 'kiblat'
  | 'tasbih'
  | 'panduan-sholat'
  | 'tutorial'
  | 'zakat'
  | 'zakat-info'
  | 'waris'
  | 'ramadhan'
  | 'kalender'
  | 'selametan'
  | 'ahli-kubur'
  | 'masjid-terdekat';

const UNSELECTED_REGION_PICKER_FALLBACK: RegionSelection = {
  ...createDefaultRegionSelection(),
  region: {
    ...createDefaultRegionSelection().region,
    id: '',
    name: '',
  },
};

interface IbadahHubProps {
  language: AppLanguageCode;
  activeTab: IbadahSubTab;
  onChangeTab: (tab: IbadahSubTab) => void;
  prayerTracker: ReturnType<typeof usePrayerTracker>;
  initialPanduanSholatId?: string | null;
  onOpenBacaan?: () => void;
  onOpenTahlil?: () => void;
  onOpenQuran?: (surahNumber?: number | null) => void;
  onOpenDzikir?: (categoryId?: string | null) => void;
  onSyncSelametanRecord?: (
    record: SavedSelametanRecord,
    milestones: SelametanMilestone[]
  ) => void;
  onDeleteSelametanRecord?: (recordId: string) => void;
  onStartSelametanMajelis?: (payload: {
    subjectName: string;
    milestone: SelametanMilestone;
  }) => void;
  onRegisterBackHandler?: (fn: (() => boolean) | null) => void;
}

export function IbadahHub({
  language,
  activeTab,
  onChangeTab,
  prayerTracker,
  initialPanduanSholatId = null,
  onOpenBacaan,
  onOpenTahlil,
  onOpenQuran: _onOpenQuran,
  onOpenDzikir: _onOpenDzikir,
  onSyncSelametanRecord,
  onDeleteSelametanRecord,
  onStartSelametanMajelis,
  onRegisterBackHandler: _onRegisterBackHandler,
}: IbadahHubProps) {
  const t = useAppStrings(language);
  const tabBarRef = useRef<HTMLDivElement | null>(null);
  const [regionModalOpen, setRegionModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const isPrimaryIbadahTab = PRIMARY_IBADAH_TABS.includes(activeTab);

  const { swipeHandlers, panelAnimationClass } = useHorizontalTabSwipe({
    tabs: PRIMARY_IBADAH_TABS,
    activeTab,
    onChangeTab,
    enabled: isPrimaryIbadahTab,
    tabBarRef,
  });

  const {
    hasConfiguredLocation,
    regionSelection,
    reminderSettings,
    schedule,
    gpsStatus,
    locationPermission,
  } = prayerTracker;

  const localizedPrayerNames: Record<PrayerKey, string> = {
    subuh: t.beranda.prayerSubuh,
    dzuhur: t.beranda.prayerDzuhur,
    ashar: t.beranda.prayerAshar,
    maghrib: t.beranda.prayerMaghrib,
    isya: t.beranda.prayerIsya,
  };

  const isLocationDenied =
    locationPermission === 'denied' ||
    (gpsStatus.state === 'error' && gpsStatus.reason === 'denied');

  const handleSelectRegion = (region: IndonesiaRegion) => {
    prayerTracker.selectManualRegion(region);
    setStatusMessage(`Wilayah ibadah diatur ke ${region.name} (${region.timezone}).`);
  };

  const handleResetLocation = () => {
    prayerTracker.resetConfiguredLocation();
    setStatusMessage('Pengaturan lokasi jadwal salat telah direset.');
  };

  const renderLocationSetupCard = () => (
    <div
      className="rounded-3xl border p-5 sm:p-6 space-y-4"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-outline)',
        boxShadow: 'var(--nashira-elevation-1)',
      }}
    >
      <div className="flex items-start gap-3.5">
        <div
          className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          {isLocationDenied ? <ShieldAlert className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
        </div>
        <div className="space-y-1 min-w-0">
          <h2 className="text-base sm:text-lg font-semibold">
            {isLocationDenied
              ? t.ibadah.setupDeniedTitle
              : t.ibadah.setupTitle}
          </h2>
          <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
            {isLocationDenied
              ? t.ibadah.setupDeniedDesc
              : t.ibadah.setupDesc}
          </p>
        </div>
      </div>

      {gpsStatus.state === 'error' && gpsStatus.reason !== 'denied' && (
        <div
          role="alert"
          className="rounded-2xl border px-3.5 py-2.5 text-xs"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        >
          {gpsStatus.message}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={() => {
            void prayerTracker.detectGpsLocation();
          }}
          disabled={gpsStatus.state === 'locating'}
          className="nashira-tap min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-65 whitespace-nowrap"
          style={{
            backgroundColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary)',
          }}
        >
          <LocateFixed className="w-4 h-4 shrink-0" />
          <span>
            {gpsStatus.state === 'locating' ? t.ibadah.detectingLocationBtn : t.ibadah.activateGpsBtn}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setRegionModalOpen(true)}
          className="nashira-tap min-h-[44px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        >
          <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
          <span>{t.ibadah.chooseManualBtn}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="space-y-5" {...swipeHandlers}>
      {/* Header + 4-Tab Worship Switcher */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        {activeTab === 'jadwal' && (
          <div>
            <div
              dir="rtl"
              lang="ar"
              className="font-arabic text-left text-base sm:text-lg leading-snug"
              style={{ color: 'var(--nashira-primary)' }}
            >
              أَوْقَاتُ الصَّلَاةِ وَالعِبَادَةِ
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight">{t.nav.ibadah}</h2>
            <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.ibadah.subtitle}
            </p>
          </div>
        )}

        <div
          ref={tabBarRef}
          className="grid grid-cols-4 sm:inline-flex rounded-full p-1 border gap-1 self-stretch lg:self-auto overflow-x-auto"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          {(
            [
              { id: 'jadwal', label: t.ibadah.tabJadwal, icon: Clock },
              { id: 'pengingat', label: t.ibadah.tabAdzan, icon: Bell },
              { id: 'kiblat', label: t.ibadah.tabKiblat, icon: Compass },
              { id: 'tasbih', label: t.ibadah.tabTasbih, icon: CircleDot },
            ] as const
          ).map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                data-tab-id={tab.id}
                type="button"
                onClick={() => {
                  onChangeTab(tab.id);
                }}
                className="nashira-tap min-h-[36px] px-2 sm:px-3 py-1 rounded-full text-[11px] sm:text-xs font-semibold inline-flex items-center justify-center gap-1 cursor-pointer transition-colors whitespace-nowrap"
                style={{
                  backgroundColor: active ? 'var(--nashira-primary)' : 'transparent',
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                <Icon className="w-3.5 h-3.5 shrink-0" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Secondary Layanan Ibadah & Muamalah Bar */}
      <HorizontalScrollMenu ariaLabel="Layanan Ibadah & Muamalah" scrollStepPx={240}>
        {(
          [
            { id: 'panduan-sholat', label: t.ibadah.pillPanduanSholat, icon: BookOpenCheck, match: (tab: IbadahSubTab) => tab === 'panduan-sholat' },
            { id: 'tutorial', label: t.ibadah.pillTutorial, icon: GraduationCap, match: (tab: IbadahSubTab) => tab === 'tutorial' },
            { id: 'zakat', label: t.ibadah.pillZakat, icon: Calculator, match: (tab: IbadahSubTab) => tab === 'zakat' || tab === 'zakat-info' },
            { id: 'waris', label: t.ibadah.pillWaris, icon: Scale, match: (tab: IbadahSubTab) => tab === 'waris' },
            { id: 'ramadhan', label: t.ibadah.pillRamadhan, icon: MoonStar, match: (tab: IbadahSubTab) => tab === 'ramadhan' },
            { id: 'kalender', label: t.ibadah.pillKalender, icon: CalendarDays, match: (tab: IbadahSubTab) => tab === 'kalender' },
            { id: 'selametan', label: t.ibadah.pillSelametan, icon: CalendarCheck, match: (tab: IbadahSubTab) => tab === 'selametan' },
            { id: 'ahli-kubur', label: t.ibadah.pillAhliKubur, icon: HeartHandshake, match: (tab: IbadahSubTab) => tab === 'ahli-kubur' },
            { id: 'masjid-terdekat', label: t.ibadah.pillMasjid, icon: Landmark, match: (tab: IbadahSubTab) => tab === 'masjid-terdekat' },
          ] as const
        ).map((item) => {
          const Icon = item.icon;
          const active = item.match(activeTab);
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                onChangeTab(item.id);
              }}
              className="nashira-tap min-h-[36px] px-3.5 py-1.5 rounded-full border text-[11.5px] font-semibold inline-flex items-center gap-1.5 shrink-0 cursor-pointer transition-colors whitespace-nowrap"
              style={{
                backgroundColor: active
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface)',
                borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: active
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text)',
              }}
            >
              <Icon className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </HorizontalScrollMenu>

      {statusMessage && (
        <div
          role="status"
          className="rounded-2xl border px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-3"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <span>{statusMessage}</span>
          <button
            type="button"
            onClick={() => setStatusMessage(null)}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      <div key={activeTab} className={isPrimaryIbadahTab ? panelAnimationClass : undefined}>
      {activeTab === 'tasbih' ||
      activeTab === 'kiblat' ||
      activeTab === 'panduan-sholat' ||
      activeTab === 'tutorial' ||
      activeTab === 'zakat' ||
      activeTab === 'zakat-info' ||
      activeTab === 'waris' ||
      activeTab === 'ramadhan' ||
      activeTab === 'kalender' ||
      activeTab === 'selametan' ||
      activeTab === 'ahli-kubur' ||
      activeTab === 'masjid-terdekat' ? (
        <Suspense fallback={<IbadahTabSkeleton />}>
          {activeTab === 'tasbih' ? (
            <TasbihView />
          ) : activeTab === 'kiblat' ? (
            <QiblaCompassView
              prayerTracker={prayerTracker}
              onOpenRegionPicker={() => setRegionModalOpen(true)}
            />
          ) : activeTab === 'panduan-sholat' ? (
            <PanduanSholatView initialItemId={initialPanduanSholatId} />
          ) : activeTab === 'tutorial' ? (
            <TutorialIbadahView
              onOpenZakatCalculator={() => onChangeTab('zakat')}
              onOpenDoaCategory={(catId) => _onOpenDzikir?.(catId)}
            />
          ) : activeTab === 'zakat' || activeTab === 'zakat-info' ? (
            <ZakatView
              key={activeTab}
              initialMode={activeTab === 'zakat-info' ? 'info' : 'calculator'}
            />
          ) : activeTab === 'waris' ? (
            <WarisView />
          ) : activeTab === 'ramadhan' ? (
            <RamadhanView
              language={language}
              prayerTracker={prayerTracker}
              onOpenRegionPicker={() => setRegionModalOpen(true)}
              onOpenQuran={() => _onOpenQuran?.(null)}
              onOpenKalender={() => onChangeTab('kalender')}
              onOpenZakat={() => onChangeTab('zakat')}
              onOpenTutorialPuasa={() => onChangeTab('tutorial')}
            />
          ) : activeTab === 'kalender' ? (
            <KalenderHijriahView language={language} />
          ) : activeTab === 'selametan' ? (
            <SelametanView
              onOpenTahlil={onOpenTahlil}
              onSyncSelametanRecord={onSyncSelametanRecord}
              onDeleteSelametanRecord={onDeleteSelametanRecord}
              onStartSelametanMajelis={onStartSelametanMajelis}
            />
          ) : activeTab === 'ahli-kubur' ? (
            <AhliKuburView onOpenTahlil={onOpenTahlil} />
          ) : (
            <MasjidTerdekatView prayerTracker={prayerTracker} />
          )}
        </Suspense>
      ) : !hasConfiguredLocation ? (
        renderLocationSetupCard()
      ) : activeTab === 'pengingat' ? (
        <PrayerReminderPanel
          language={language}
          regionSelection={regionSelection}
          schedule={schedule}
          settings={reminderSettings}
          adzanPreviewing={prayerTracker.adzanPreviewing}
          notificationPermission={prayerTracker.notificationPermission}
          onRequestNotificationPermission={prayerTracker.requestNotificationPermission}
          onTestPushNotification={prayerTracker.sendTestPushAndAdzan}
          onUpdateSettings={prayerTracker.updateReminderSettings}
          onToggleAdzanPreview={prayerTracker.toggleAdzanPreview}
          onOpenRegionPicker={() => setRegionModalOpen(true)}
        />
      ) : (
        <div className="space-y-5">
          {/* Active Region & Countdown Card */}
          <section
            className="rounded-3xl border p-5 sm:p-6 space-y-5"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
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
                  <div className="text-sm sm:text-base font-bold truncate">
                    {regionSelection.region.name} · {regionSelection.region.timezone}
                  </div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {regionSelection.region.province} ·{' '}
                    {regionSelection.mode === 'gps'
                      ? t.beranda.prayerModeGps
                      : t.beranda.prayerModeManual}
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setRegionModalOpen(true)}
                  className="nashira-tap min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  {t.beranda.prayerChangeRegion}
                </button>
                <button
                  type="button"
                  onClick={handleResetLocation}
                  aria-label="Reset lokasi jadwal sholat"
                  className="nashira-tap min-h-[40px] px-3 py-1.5 rounded-full border text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Reset</span>
                </button>
              </div>
            </div>

            {gpsStatus.state === 'error' && (
              <div
                role="alert"
                className="rounded-2xl border px-3.5 py-2.5 text-xs flex items-start gap-2"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                <span>{gpsStatus.message}</span>
              </div>
            )}

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
              <div
                className="lg:col-span-5 rounded-2xl p-4"
                style={{ backgroundColor: 'var(--nashira-surface-container)' }}
              >
                <PrayerCountdownTicker
                  nextPrayerLabel={localizedPrayerNames[schedule.nextPrayerKey]}
                  nextPrayerTimeFormatted={schedule.nextPrayerTimeFormatted}
                  nextPrayerTimestampMs={schedule.nextPrayerTimestampMs}
                  prevBoundaryMs={schedule.prevBoundaryMs}
                  isTomorrowNextPrayer={schedule.isTomorrowNextPrayer}
                  tomorrowSuffix={t.beranda.prayerTomorrowSuffix}
                  upcomingPrefix={t.beranda.prayerUpcomingPrefix}
                  timezone={regionSelection.region.timezone}
                  hourUnit={t.beranda.unitHourShort}
                  minUnit={t.beranda.unitMinShort}
                  secUnit={t.beranda.unitSecShort}
                  countdownSuffix={t.beranda.prayerCountdownSuffix}
                  localTimePrefix={t.beranda.prayerLocalTimePrefix}
                />
              </div>

              <div className="lg:col-span-7 grid grid-cols-2 sm:grid-cols-5 gap-2 text-center">
                {schedule.slots.map((slot) => (
                  <div
                    key={slot.key}
                    className="rounded-2xl border py-3 px-2 min-w-0 transition-colors"
                    style={{
                      backgroundColor: slot.isNext
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface-container-low)',
                      borderColor: slot.isNext ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: slot.isNext
                        ? 'var(--nashira-on-primary-container)'
                        : 'var(--nashira-text)',
                    }}
                  >
                    <div
                      className="text-xs font-medium truncate"
                      style={{ color: slot.isNext ? 'inherit' : 'var(--nashira-text-muted)' }}
                    >
                      {localizedPrayerNames[slot.key]}
                    </div>
                    <div className="text-base font-bold tabular-nums mt-1">
                      {slot.timeFormatted}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Sholat Sunnah (Tahajud & Dhuha) — tampil khusus di menu Ibadah & Pengingat */}
            <div className="space-y-2 pt-1">
              <div className="flex items-center justify-between px-0.5">
                <span
                  className="text-xs font-bold tracking-wide"
                  style={{ color: 'var(--nashira-primary)' }}
                >
                  {language === 'EN' ? 'Sunnah Prayers' : 'Sholat Sunnah'}
                </span>
                <span className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {language === 'EN' ? 'Recommended daily times' : 'Waktu anjuran harian'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {schedule.sunnahSlots.map((sunnah) => {
                  const isTahajud = sunnah.key === 'tahajud';
                  return (
                    <div
                      key={sunnah.key}
                      className="rounded-2xl border py-3 px-3.5 space-y-1.5"
                      style={{
                        backgroundColor: 'var(--nashira-surface-container-low)',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {isTahajud ? (
                            <MoonStar className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                          ) : (
                            <Sun className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                          )}
                          <span className="text-xs sm:text-sm font-semibold">{sunnah.label}</span>
                        </div>
                        <span className="text-base font-bold tabular-nums shrink-0">
                          {sunnah.timeFormatted}
                        </span>
                      </div>
                      <div
                        className="flex items-center justify-between gap-2 text-[11px]"
                        style={{ color: 'var(--nashira-text-muted)' }}
                      >
                        <span>
                          {isTahajud
                            ? language === 'EN'
                              ? 'Last third of night'
                              : 'Sepertiga malam akhir'
                            : language === 'EN'
                              ? 'Morning before Dhuhr'
                              : 'Pagi sebelum Dzuhur'}
                        </span>
                        <span className="tabular-nums shrink-0">
                          {sunnah.timeFormatted} – {sunnah.endTimeFormatted}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {t.ibadah.kemenagNote}
              </p>
              <button
                type="button"
                onClick={() => onChangeTab('pengingat')}
                className="nashira-tap min-h-[42px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Bell className="w-4 h-4" />
                <span>{t.ibadah.manageAdzanBtn}</span>
              </button>
            </div>
          </section>

          {/* Contextual Shortcut to Bacaan Hub */}
          {onOpenBacaan && (
            <button
              type="button"
              onClick={onOpenBacaan}
              className="nashira-tap w-full rounded-3xl border p-4 sm:px-5 flex items-center justify-between gap-3 text-left cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-1)',
              }}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <BookOpen className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <div className="text-sm font-bold truncate">{t.ibadah.openReadingShortcutTitle}</div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {t.ibadah.openReadingShortcutDesc}
                  </div>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
            </button>
          )}
        </div>
      )}
      </div>

      <RegionPickerModal
        open={regionModalOpen}
        regionSelection={hasConfiguredLocation ? regionSelection : UNSELECTED_REGION_PICKER_FALLBACK}
        gpsStatus={gpsStatus}
        onDetectGps={prayerTracker.detectGpsLocation}
        onSelectRegion={handleSelectRegion}
        onClose={() => setRegionModalOpen(false)}
      />
    </div>
  );
}
