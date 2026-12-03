import { useEffect, useState } from 'react';
import {
  Calendar,
  ChevronRight,
  Clock,
  LocateFixed,
  MapPin,
  Settings,
  Users,
  X,
} from 'lucide-react';
import {
  OFFICER_ROLE_METADATA,
  type OfficerRoleKey,
  type ReadingPosition,
  type TahlilSchedule,
} from '../../../shared/domain/models';
import { EmptyAndErrorState } from '../../components/EmptyAndErrorState';
import { PrayerCountdownTicker } from '../../components/PrayerCountdownTicker';
import { PrayerReminderModal } from '../../components/PrayerReminderPanel';
import { RegionPickerModal } from '../../components/RegionPickerModal';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import type { usePrayerTracker } from '../../hooks/usePrayerTracker';
import type { PrayerKey } from '../../services/prayerTimesService';

const PASARAN_NAMES = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'] as const;

function getCalendarSummary(
  language: AppLanguageCode,
  date = new Date()
): {
  gregorian: string;
  secondary: string;
} {
  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  const gregorian = new Intl.DateTimeFormat(intlLocale, {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);

  const weekdayShort = new Intl.DateTimeFormat('id-ID', { weekday: 'long' }).format(date);

  const localMidnight = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const epochMidnight = new Date(1970, 0, 1);
  const diffDays = Math.round(
    (localMidnight.getTime() - epochMidnight.getTime()) / (1000 * 60 * 60 * 24)
  );
  const pasaranIdx = (((diffDays + 3) % 5) + 5) % 5;
  const pasaran = PASARAN_NAMES[pasaranIdx];

  let hijri = '';
  try {
    hijri = new Intl.DateTimeFormat(`${intlLocale}-u-ca-islamic`, {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    hijri = 'Hijriyah';
  }

  return {
    gregorian,
    secondary: `${weekdayShort} ${pasaran} · ${hijri}`,
  };
}

function formatDateByLang(dateISO: string, language: AppLanguageCode): string {
  const parsed = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateISO;
  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  return new Intl.DateTimeFormat(intlLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

interface RoadmapPreviewModal {
  title: string;
  arabicBadge: string;
  description: string;
}

type PrayerTrackerState = ReturnType<typeof usePrayerTracker>;

interface BerandaViewProps {
  resolvedDark: boolean;
  language: AppLanguageCode;
  nextSchedule: TahlilSchedule | null;
  lastReading: ReadingPosition | null;
  bookmarkCount: number;
  officerCount: number;
  shalawatCount: number;
  prayerTracker: PrayerTrackerState;
  reminderModalOpen: boolean;
  onChangeReminderModalOpen: (open: boolean) => void;
  onOpenRoleGuide: (role: OfficerRoleKey) => void;
  onOpenShalawat: () => void;
  onResumeReading: () => void;
  onOpenEventDetail: (scheduleId: string) => void;
  onOpenManualAssign: (scheduleId: string) => void;
  onOpenCreateSchedule: () => void;
  onNavigateTab: (tab: 'jadwal' | 'bacaan' | 'petugas' | 'lainnya') => void;
  onOpenBookmarks: () => void;
}

export function BerandaView({
  resolvedDark,
  language,
  nextSchedule,
  lastReading,
  bookmarkCount,
  officerCount,
  shalawatCount,
  prayerTracker,
  reminderModalOpen,
  onChangeReminderModalOpen,
  onOpenRoleGuide,
  onOpenShalawat,
  onResumeReading,
  onOpenEventDetail,
  onOpenManualAssign,
  onOpenCreateSchedule,
  onNavigateTab,
  onOpenBookmarks,
}: BerandaViewProps) {
  const t = useAppStrings(language);
  const [regionModalOpen, setRegionModalOpen] = useState(false);
  const [roadmapModal, setRoadmapModal] = useState<RoadmapPreviewModal | null>(null);

  useEffect(() => {
    if (!roadmapModal) return;
    const onHandleBack = (ev: Event) => {
      ev.preventDefault();
      setRoadmapModal(null);
    };
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => window.removeEventListener('nashira-handle-back', onHandleBack);
  }, [roadmapModal]);
  const calendarInfo = getCalendarSummary(language);
  const { regionSelection, schedule, reminderSettings, gpsStatus } = prayerTracker;

  const localizedPrayerNames: Record<PrayerKey, string> = {
    subuh: t.beranda.prayerSubuh,
    dzuhur: t.beranda.prayerDzuhur,
    ashar: t.beranda.prayerAshar,
    maghrib: t.beranda.prayerMaghrib,
    isya: t.beranda.prayerIsya,
  };

  const companionFeatureCards: Array<{
    key: string;
    title: string;
    arabicGlyph: string;
    description: string;
    badge?: string;
    active: boolean;
    onClick: () => void;
  }> = [
    {
      key: 'yasin',
      title: t.beranda.cardYasinTitle,
      arabicGlyph: 'يس',
      description: t.beranda.cardYasinDesc,
      active: true,
      onClick: () => onOpenRoleGuide('yasin'),
    },
    {
      key: 'tahlil',
      title: t.beranda.cardTahlilTitle,
      arabicGlyph: 'ذكر',
      description: t.beranda.cardTahlilDesc,
      active: true,
      onClick: () => onOpenRoleGuide('tahlil'),
    },
    {
      key: 'mc',
      title: t.beranda.cardMcTitle,
      arabicGlyph: 'بيان',
      description: t.beranda.cardMcDesc,
      active: true,
      onClick: () => onOpenRoleGuide('mc'),
    },
    {
      key: 'doa',
      title: t.beranda.cardDoaTitle,
      arabicGlyph: 'دعاء',
      description: t.beranda.cardDoaDesc,
      active: true,
      onClick: () => onOpenRoleGuide('doa'),
    },
    {
      key: 'shalawat',
      title: t.beranda.cardShalawatTitle,
      arabicGlyph: 'ﷺ',
      description: t.beranda.cardShalawatDesc(shalawatCount),
      active: true,
      onClick: onOpenShalawat,
    },
    {
      key: 'maulid',
      title: t.beranda.cardMaulidTitle,
      arabicGlyph: 'مولد',
      description: t.beranda.cardMaulidDesc,
      badge: t.beranda.comingSoon,
      active: false,
      onClick: () =>
        setRoadmapModal({
          title: `${t.beranda.cardMaulidTitle} (${t.beranda.comingSoon})`,
          arabicBadge: 'مولد',
          description:
            'Pembaca kitab Maulid dan Ratib dengan penanda fasal terstruktur dijadwalkan pada pembaruan korpus berikutnya.',
        }),
    },
    {
      key: 'ilmu',
      title: t.beranda.cardIlmuTitle,
      arabicGlyph: 'علم',
      description: t.beranda.cardIlmuDesc,
      badge: t.beranda.comingSoon,
      active: false,
      onClick: () =>
        setRoadmapModal({
          title: `${t.beranda.cardIlmuTitle} (${t.beranda.comingSoon})`,
          arabicBadge: 'علم',
          description:
            'Ruang Ilmu akan memuat panduan amaliyah, adab majelis, serta referensi Islami terverifikasi.',
        }),
    },
    {
      key: 'markers',
      title: t.beranda.cardMarkersTitle,
      arabicGlyph: 'علامة',
      description: t.beranda.cardMarkersDesc(bookmarkCount),
      active: true,
      onClick: onOpenBookmarks,
    },
  ];

  return (
    <div className="space-y-5">
      {/* 1. Welcome Hero Banner */}
      <section
        className="rounded-[28px] p-5 sm:p-7 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        style={{
          backgroundColor: resolvedDark
            ? 'var(--nashira-primary)'
            : 'var(--nashira-primary-container)',
          color: resolvedDark
            ? 'var(--nashira-on-primary)'
            : 'var(--nashira-on-primary-container)',
          boxShadow: 'var(--nashira-elevation-2)',
        }}
      >
        <div className="space-y-2.5 max-w-2xl">
          <div
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold"
            style={{
              backgroundColor: '#563D1E',
              color: '#FFF6E8',
            }}
          >
            <Clock className="w-3.5 h-3.5 shrink-0" />
            <span>{t.beranda.heroBadge}</span>
          </div>

          <div className="space-y-0.5">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight leading-tight">
              {t.beranda.greeting}
            </h1>
            <p className="text-base sm:text-lg font-semibold leading-snug">
              {t.beranda.heroSubtitle}
            </p>
          </div>

          <p className="text-xs sm:text-sm leading-relaxed opacity-90 max-w-xl">
            {t.beranda.heroDesc}
          </p>
        </div>

        <div className="hidden lg:flex items-center justify-center shrink-0">
          <img
            src="/nashira-icon-transparent.png"
            alt="Logo NASHIRA"
            className="w-28 h-28 object-contain scale-115 drop-shadow-md"
            referrerPolicy="no-referrer"
          />
        </div>
      </section>

      {/* 2. Date Strip (Moved ABOVE Prayer Time Card right under Hero Banner) */}
      <button
        type="button"
        onClick={() => onNavigateTab('jadwal')}
        className="w-full rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-left cursor-pointer nashira-tap"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="min-w-0">
          <div className="font-semibold text-sm capitalize truncate">
            {calendarInfo.gregorian}
          </div>
          <div className="text-xs truncate capitalize" style={{ color: 'var(--nashira-text-muted)' }}>
            {calendarInfo.secondary}
          </div>
        </div>
        <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
      </button>

      {/* 3. Compact Prayer Schedule & Notification Card */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: resolvedDark
            ? 'color-mix(in srgb, var(--nashira-primary-container) 34%, var(--nashira-surface))'
            : 'var(--nashira-surface)',
          borderColor: 'var(--nashira-primary)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        {/* Top Row: Region · Timezone, Mode Badge, GPS Locate, Change, Settings Gear */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setRegionModalOpen(true)}
            className="flex items-center gap-1.5 text-xs sm:text-sm font-medium text-left cursor-pointer min-w-0"
          >
            <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span className="truncate font-semibold">
              {regionSelection.region.name} · {regionSelection.region.timezone}
            </span>
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-semibold shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              {regionSelection.mode === 'gps' ? t.beranda.prayerModeGps : t.beranda.prayerModeManual}
            </span>
          </button>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={prayerTracker.detectGpsLocation}
              disabled={gpsStatus.state === 'locating'}
              aria-label="Deteksi lokasi GPS saat ini"
              title="Gunakan Lokasi GPS Saat Ini"
              className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center cursor-pointer disabled:opacity-50"
              style={{ color: 'var(--nashira-primary)' }}
            >
              <LocateFixed className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setRegionModalOpen(true)}
              className="text-xs font-semibold cursor-pointer px-2.5 py-1.5 rounded-xl hover:underline whitespace-nowrap"
              style={{ color: 'var(--nashira-primary)' }}
            >
              {t.beranda.prayerChangeRegion}
            </button>
            <button
              type="button"
              onClick={() => onChangeReminderModalOpen(true)}
              aria-label={t.settings.rowPrayerTitle}
              className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center cursor-pointer"
              style={{ color: 'var(--nashira-primary)' }}
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Isolated 1-Second Ticker: Expressive Clock + Localized Countdown + Progress Bar */}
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

        {/* Bottom Row: 5 Prayer Times Grid */}
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2.5 text-center pt-0.5">
          {schedule.slots.map((slot) => (
            <div
              key={slot.key}
              className="rounded-2xl py-2 px-1 transition-colors"
              style={{
                backgroundColor: slot.isNext
                  ? 'var(--nashira-primary-container)'
                  : 'transparent',
                color: slot.isNext
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text)',
              }}
            >
              <div
                className="text-[11px] font-medium truncate"
                style={{
                  color: slot.isNext ? 'inherit' : 'var(--nashira-text-muted)',
                }}
              >
                {localizedPrayerNames[slot.key]}
              </div>
              <div className="text-xs sm:text-sm font-bold tabular-nums mt-0.5">
                {slot.timeFormatted}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. Banner Lanjutkan Membaca */}
      <button
        type="button"
        onClick={onResumeReading}
        className="w-full rounded-3xl border px-4 py-3.5 flex items-center justify-between gap-3 text-left cursor-pointer nashira-tap"
        style={{
          backgroundColor: resolvedDark
            ? 'color-mix(in srgb, var(--nashira-primary-container) 32%, var(--nashira-surface))'
            : 'var(--nashira-primary-container)',
          borderColor: 'var(--nashira-primary)',
          color: resolvedDark
            ? 'var(--nashira-text)'
            : 'var(--nashira-on-primary-container)',
        }}
      >
        <div className="min-w-0">
          <div className="text-xs opacity-80">{t.beranda.continueReading}</div>
          <div className="font-bold text-sm sm:text-base truncate mt-0.5 tabular-nums">
            {lastReading
              ? `${lastReading.category === 'yasin' ? t.beranda.cardYasinTitle : OFFICER_ROLE_METADATA[lastReading.category].label} — ${
                  lastReading.category === 'yasin'
                    ? t.beranda.ayahLabel
                    : lastReading.category === 'mc'
                      ? t.beranda.stageLabel
                      : t.beranda.partLabel
                } ${lastReading.sequence}`
              : `${t.beranda.cardYasinTitle} — ${t.beranda.ayahLabel} 1`}
          </div>
        </div>
        <ChevronRight className="w-5 h-5 shrink-0" />
      </button>

      {/* 5. Menu Bacaan & Fitur Utama */}
      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-lg font-semibold">{t.beranda.sectionReadingsTitle}</h2>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              {t.beranda.sectionReadingsSubtitle}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateTab('bacaan')}
            className="text-xs font-medium cursor-pointer hover:underline whitespace-nowrap"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {t.beranda.allReadings}
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
          {companionFeatureCards.map((card) => (
            <button
              key={card.key}
              type="button"
              onClick={card.onClick}
              className="rounded-3xl border p-4 sm:p-5 text-left flex flex-col justify-between gap-3 cursor-pointer nashira-tap"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-1)',
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div
                  dir="rtl"
                  className="w-12 h-12 rounded-full border flex items-center justify-center shrink-0 font-serif text-base font-bold"
                  style={{
                    fontFamily: 'var(--nashira-font-arabic)',
                    backgroundColor: card.active
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-primary)',
                    color: card.active
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text-muted)',
                  }}
                >
                  {card.arabicGlyph}
                </div>
                {card.badge && (
                  <span
                    className="text-[11px] font-medium leading-tight"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    {card.badge}
                  </span>
                )}
              </div>

              <div className="space-y-1 min-w-0">
                <div className="font-bold text-sm sm:text-base leading-snug">
                  {card.title}
                </div>
                <p
                  className="text-xs leading-relaxed line-clamp-2"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {card.description}
                </p>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* 6. Kegiatan Berikutnya & Akses Pengurus */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
        <div className="lg:col-span-7 flex flex-col">
          {nextSchedule ? (
            <div
              className="rounded-3xl border p-5 flex flex-col justify-between gap-4 h-full"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-1)',
              }}
            >
              <button
                type="button"
                onClick={() => onOpenEventDetail(nextSchedule.id)}
                className="w-full text-left flex items-start justify-between gap-3 cursor-pointer"
              >
                <div className="space-y-1 min-w-0">
                  <div className="text-xs font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                    {t.beranda.nextEventEyebrow}
                  </div>
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight">
                    {nextSchedule.title}
                  </h2>
                  <p className="text-xs sm:text-sm tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                    {formatDateByLang(nextSchedule.dateISO, language)} ·{' '}
                    {nextSchedule.timeLocal.replace(':', '.')} WIB · {nextSchedule.location}
                  </p>
                </div>
                <span
                  className="min-h-[38px] min-w-[38px] rounded-xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    color: 'var(--nashira-text)',
                  }}
                >
                  <ChevronRight className="w-5 h-5" />
                </span>
              </button>

              <div
                className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <div className="text-xs tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.beranda.assignedCount(
                    Object.values(nextSchedule.assignments).filter(Boolean).length
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenEventDetail(nextSchedule.id)}
                    className="min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-medium cursor-pointer whitespace-nowrap nashira-tap"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    {t.beranda.eventDetailBtn}
                  </button>
                  <button
                    type="button"
                    onClick={() => onOpenManualAssign(nextSchedule.id)}
                    className="min-h-[40px] px-4 py-1.5 rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap nashira-tap"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    {t.beranda.assignOfficersBtn}
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <EmptyAndErrorState
              variant="empty-schedule"
              onAction={onOpenCreateSchedule}
            />
          )}
        </div>

        <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3.5">
          <button
            type="button"
            onClick={() => onNavigateTab('jadwal')}
            className="rounded-3xl border p-4 flex items-center justify-between gap-3 text-left cursor-pointer nashira-tap"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-secondary-container)',
                  color: 'var(--nashira-on-secondary-container)',
                }}
              >
                <Calendar className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm">{t.beranda.scheduleHistoryTitle}</div>
                <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.beranda.scheduleHistorySubtitle}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
          </button>

          <button
            type="button"
            onClick={() => onNavigateTab('petugas')}
            className="rounded-3xl border p-4 flex items-center justify-between gap-3 text-left cursor-pointer nashira-tap"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-secondary-container)',
                  color: 'var(--nashira-on-secondary-container)',
                }}
              >
                <Users className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="font-semibold text-sm">{t.beranda.officersRotationTitle}</div>
                <div className="text-xs tabular-nums truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {t.beranda.officersRotationSubtitle(officerCount)}
                </div>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
          </button>
        </div>
      </section>

      {/* Roadmap Preview Sheet for Maulid & Ruang Ilmu */}
      {roadmapModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={roadmapModal.title}
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-4"
          style={{ backgroundColor: 'rgba(0,0,0,0.52)' }}
          onClick={() => setRoadmapModal(null)}
        >
          <div
            className="w-full max-w-md rounded-3xl border p-6 space-y-4"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-3)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div
                  dir="rtl"
                  className="w-11 h-11 rounded-full border flex items-center justify-center font-serif text-base font-bold shrink-0"
                  style={{
                    fontFamily: 'var(--nashira-font-arabic)',
                    backgroundColor: 'var(--nashira-primary-container)',
                    borderColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  {roadmapModal.arabicBadge}
                </div>
                <div>
                  <div className="text-[11px] font-medium" style={{ color: 'var(--nashira-primary)' }}>
                    {t.beranda.roadmapEyebrow}
                  </div>
                  <h3 className="font-bold text-base leading-snug">
                    {roadmapModal.title}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRoadmapModal(null)}
                aria-label={t.beranda.close}
                className="min-h-[36px] min-w-[36px] rounded-xl flex items-center justify-center cursor-pointer"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {roadmapModal.description}
            </p>

            <div className="flex items-center gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => {
                  setRoadmapModal(null);
                  onNavigateTab('bacaan');
                }}
                className="flex-1 min-h-[44px] px-4 rounded-xl text-xs font-semibold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                {t.beranda.openAvailableReadings}
              </button>
              <button
                type="button"
                onClick={() => setRoadmapModal(null)}
                className="min-h-[44px] px-4 rounded-xl border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                {t.beranda.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Region Picker Modal */}
      <RegionPickerModal
        open={regionModalOpen}
        regionSelection={regionSelection}
        gpsStatus={gpsStatus}
        onDetectGps={prayerTracker.detectGpsLocation}
        onSelectRegion={prayerTracker.selectManualRegion}
        onClose={() => setRegionModalOpen(false)}
      />

      {/* Prayer Reminder Notification Modal */}
      <PrayerReminderModal
        open={reminderModalOpen}
        onClose={() => onChangeReminderModalOpen(false)}
        regionSelection={regionSelection}
        schedule={schedule}
        settings={reminderSettings}
        adzanPreviewing={prayerTracker.adzanPreviewing}
        notificationPermission={prayerTracker.notificationPermission}
        onRequestNotificationPermission={prayerTracker.requestNotificationPermission}
        onTestPushNotification={prayerTracker.sendTestPushAndAdzan}
        onUpdateSettings={prayerTracker.updateReminderSettings}
        onToggleAdzanPreview={prayerTracker.toggleAdzanPreview}
        onOpenRegionPicker={() => {
          onChangeReminderModalOpen(false);
          setRegionModalOpen(true);
        }}
      />
    </div>
  );
}
