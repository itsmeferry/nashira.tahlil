import { useEffect, useMemo, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  BatteryCharging,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Cloud,
  CloudDrizzle,
  CloudFog,
  CloudLightning,
  CloudRain,
  CloudSun,
  LayoutDashboard,
  LayoutGrid,
  MapPin,
  Moon,
  PlusSquare,
  Smartphone,
  Sun,
  Wind,
  X,
} from 'lucide-react';
import type { ThemePaletteId } from '../../shared/domain/models';
import type { AppLanguageCode } from '../data/languages';
import {
  formatTimeInIndonesianZone,
  type ComputedPrayerSchedule,
  type PrayerKey,
  type RegionSelection,
} from '../services/prayerTimesService';
import {
  buildWidgetStatePayload,
  hasNativeAndroidWidgetBridge,
  requestPinAndroidWidget,
  resolveAtmosphericCardGradient,
  syncPrayerWidgetToNativeAndroid,
  type PrayerWidgetPreferences,
  type PrayerWidgetSize,
  type PrayerWidgetThemeStyle,
  type SkyPeriod,
} from '../services/prayerWidgetService';
import {
  getBatteryOptimizationStatus,
  requestIgnoreBatteryOptimization,
} from '../services/prayerNotificationService';
import {
  getActiveRealtimeWeatherCondition,
  type RealtimeWeatherCondition,
} from '../services/weatherService';
import { PrayerCardBackdropSvg } from './PrayerCardBackdropSvg';

interface PrayerWidgetModalProps {
  open: boolean;
  onClose: () => void;
  language?: AppLanguageCode;
  palette?: ThemePaletteId;
  resolvedDark: boolean;
  schedule: ComputedPrayerSchedule;
  regionSelection: RegionSelection;
  prefs: PrayerWidgetPreferences;
  onUpdatePrefs: (next: PrayerWidgetPreferences) => void;
  localizedPrayerNames: Record<PrayerKey, string>;
}

function WidgetCelestialBadgeIcon({
  weather,
  skyPeriod,
  tintClass,
}: {
  weather: RealtimeWeatherCondition;
  skyPeriod: SkyPeriod;
  tintClass?: string;
}) {
  const c = tintClass ? `w-4 h-4 ${tintClass}` : 'w-4 h-4';
  if (weather === 'storm') return <CloudLightning className={tintClass ? c : 'w-4 h-4 text-amber-200'} />;
  if (weather === 'heavy-rain' || weather === 'moderate-rain') {
    return <CloudRain className={tintClass ? c : 'w-4 h-4 text-sky-200'} />;
  }
  if (weather === 'light-rain') return <CloudDrizzle className={tintClass ? c : 'w-4 h-4 text-sky-200'} />;
  if (weather === 'windy') return <Wind className={tintClass ? c : 'w-4 h-4 text-cyan-100'} />;
  if (weather === 'partly-cloudy') {
    return skyPeriod === 'malam' ? (
      <Cloud className={tintClass ? c : 'w-4 h-4 text-amber-100'} />
    ) : (
      <CloudSun className={tintClass ? c : 'w-4 h-4 text-amber-100'} />
    );
  }
  if (weather === 'cloudy' || weather === 'overcast') {
    return <Cloud className={tintClass ? c : 'w-4 h-4 text-slate-100'} />;
  }
  if (weather === 'mist') return <CloudFog className={tintClass ? c : 'w-4 h-4 text-slate-100'} />;
  if (skyPeriod === 'malam') return <Moon className={tintClass ? c : 'w-4 h-4 text-amber-200'} />;
  return <Sun className={tintClass ? c : 'w-4 h-4 text-amber-200'} />;
}

function DarkElegantMosqueWatermark() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 240 120"
      className="pointer-events-none absolute right-2 bottom-0 w-40 h-20 opacity-[0.09]"
      fill="currentColor"
    >
      <path d="M92 120V74c0-18 14-34 32-44 18 10 32 26 32 44v46H92Z" />
      <rect x="122" y="14" width="4" height="18" rx="2" />
      <circle cx="124" cy="12" r="4" />
      <rect x="172" y="42" width="12" height="78" rx="2" />
      <path d="M170 42c0-7 8-14 8-14s8 7 8 14h-16Z" />
      <rect x="64" y="64" width="10" height="56" rx="2" />
      <path d="M62 64c0-5 7-11 7-11s7 6 7 11H62Z" />
      <rect x="44" y="96" width="156" height="24" rx="2" />
    </svg>
  );
}

export function PrayerWidgetModal({
  open,
  onClose,
  language = 'ID',
  palette = 'nashira-green',
  resolvedDark,
  schedule,
  regionSelection,
  prefs,
  onUpdatePrefs,
  localizedPrayerNames,
}: PrayerWidgetModalProps) {
  const [pinMessage, setPinMessage] = useState<string | null>(null);
  const [nowClock, setNowClock] = useState(() => new Date());
  const [weatherCondition, setWeatherCondition] = useState<RealtimeWeatherCondition>(() =>
    getActiveRealtimeWeatherCondition()
  );

  useEffect(() => {
    if (!open) return;
    setPinMessage(null);
    setNowClock(new Date());
    setWeatherCondition(getActiveRealtimeWeatherCondition());
    const id = window.setInterval(() => setNowClock(new Date()), 15_000);

    const onWeatherUpdated = (ev: Event) => {
      const cond = (ev as CustomEvent<RealtimeWeatherCondition>).detail;
      if (cond) setWeatherCondition(cond);
    };
    window.addEventListener('nashira-weather-updated', onWeatherUpdated);

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onBack = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('nashira-handle-back', onBack);
    window.addEventListener('keydown', onKeyDown);

    return () => {
      window.clearInterval(id);
      window.removeEventListener('nashira-weather-updated', onWeatherUpdated);
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('nashira-handle-back', onBack);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  const payload = useMemo(
    () =>
      buildWidgetStatePayload({
        schedule,
        regionSelection,
        prefs,
        nowDate: nowClock,
        language,
        weatherCondition,
        localizedPrayerNames,
        palette,
        resolvedDark,
      }),
    [
      language,
      localizedPrayerNames,
      nowClock,
      palette,
      prefs,
      regionSelection,
      resolvedDark,
      schedule,
      weatherCondition,
    ]
  );

  if (!open) return null;

  const isEn = language === 'EN';
  const nativeSupported = hasNativeAndroidWidgetBridge();
  const liveClockHHMM = formatTimeInIndonesianZone(nowClock, regionSelection.region.timezone);
  const cardBackground = resolveAtmosphericCardGradient({
    period: payload.skyPeriod,
    phase: payload.skyPhase,
    weather: payload.weatherCondition,
    themeStyle: prefs.themeStyle,
    palette,
    resolvedDark,
  });

  const sizeOptions: Array<{
    id: PrayerWidgetSize;
    title: string;
    dim: string;
    desc: string;
  }> = [
    {
      id: 'compact',
      title: isEn ? 'Compact' : 'Ringkas',
      dim: '2×1',
      desc: isEn ? 'Mosque sky, live clock & next prayer' : 'Masjid, jam aktif & sholat berikutnya',
    },
    {
      id: 'medium',
      title: isEn ? 'Medium' : 'Sedang',
      dim: '4×1',
      desc: isEn ? 'Atmospheric strip + 5 daily prayers' : 'Latar masjid + bar 5 waktu harian',
    },
    {
      id: 'large',
      title: isEn ? 'Full' : 'Lengkap',
      dim: '4×2',
      desc: isEn
        ? 'Full prayer card with weather, dates & 5 times'
        : 'Kartu sholat utuh + masjid, cuaca & tanggal',
    },
  ];

  const themeOptions: Array<{ id: PrayerWidgetThemeStyle; label: string }> = [
    { id: 'realtime-sky', label: isEn ? 'Real-time Sky' : 'Suasana Waktu' },
    { id: 'material-you', label: 'Material You' },
    { id: 'dark-elegant', label: isEn ? 'Night Slate' : 'Gelap Elegan' },
  ];

  const isRealtimeSky = prefs.themeStyle === 'realtime-sky';
  const isMaterialYou = prefs.themeStyle === 'material-you';
  const isDarkElegant = prefs.themeStyle === 'dark-elegant';
  const cardBorderColor = isRealtimeSky
    ? 'rgba(255,255,255,0.24)'
    : payload.borderColor;
  const chipBg = isRealtimeSky
    ? 'rgba(8, 16, 36, 0.38)'
    : isMaterialYou
      ? resolvedDark
        ? 'rgba(255,255,255,0.08)'
        : 'rgba(255,255,255,0.68)'
      : 'rgba(255,255,255,0.07)';
  const chipBorder = isRealtimeSky
    ? 'rgba(255,255,255,0.16)'
    : isMaterialYou
      ? resolvedDark
        ? 'rgba(255,255,255,0.12)'
        : 'rgba(15,23,42,0.09)'
      : 'rgba(255,255,255,0.12)';
  const inactiveSlotBg = isRealtimeSky
    ? 'rgba(8, 16, 36, 0.42)'
    : isMaterialYou
      ? resolvedDark
        ? 'rgba(255,255,255,0.07)'
        : 'rgba(255,255,255,0.72)'
      : 'rgba(255,255,255,0.06)';
  const activeSizeMeta = sizeOptions.find((opt) => opt.id === prefs.homeSize) ?? sizeOptions[2];
  const activeThemeMeta = themeOptions.find((t) => t.id === prefs.themeStyle) ?? themeOptions[0];

  const handlePinWidget = (size: PrayerWidgetSize, dimLabel: string) => {
    syncPrayerWidgetToNativeAndroid(payload, true);
    const res = requestPinAndroidWidget(size, prefs.themeStyle);
    if (res.nativeSupported && res.requested) {
      setPinMessage(
        isEn
          ? `Pin request for ${dimLabel} (${activeThemeMeta.label}) Prayer Widget sent to your Android Launcher.`
          : `Permintaan pemasangan Widget Sholat ${dimLabel} tema ${activeThemeMeta.label} dikirim ke Layar Utama HP Anda.`
      );
      return;
    }
    setPinMessage(
      nativeSupported
        ? isEn
          ? `Touch and hold your phone Home Screen → Widgets → NASHIRA → pick Prayer Widget (${dimLabel}).`
          : `Tekan lama layar utama HP Anda → pilih Widget → cari NASHIRA → pilih Widget Sholat (${dimLabel}).`
        : isEn
          ? `Home layout updated! In the Android APK app you can also pin the ${dimLabel} (${activeThemeMeta.label}) widget directly to your phone Home Screen.`
          : `Tampilan widget Beranda (${dimLabel} · ${activeThemeMeta.label}) diperbarui! Pada APK Android, ketuk lama layar utama HP → Widget → NASHIRA.`
    );
  };

  const handleUpdatePrefs = (patch: Partial<PrayerWidgetPreferences>) => {
    const next = { ...prefs, ...patch };
    onUpdatePrefs(next);
    syncPrayerWidgetToNativeAndroid(
      buildWidgetStatePayload({
        schedule,
        regionSelection,
        prefs: next,
        nowDate: nowClock,
        language,
        weatherCondition,
        localizedPrayerNames,
        palette,
        resolvedDark,
      }),
      true
    );
  };

  const renderBackdropLayer = (idPrefix: string) => {
    if (isRealtimeSky) {
      return (
        <>
          <PrayerCardBackdropSvg
            skyPeriod={payload.skyPeriod}
            skyPhase={payload.skyPhase}
            weatherCondition={payload.weatherCondition}
            timezone={regionSelection.region.timezone}
            hourlyIndex={payload.hourlyIndex}
            idPrefix={idPrefix}
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/22 via-transparent to-black/38"
          />
        </>
      );
    }
    if (isDarkElegant) {
      return (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 top-0 h-[1.5px]"
            style={{ backgroundColor: payload.activeSlotBgColor, opacity: 0.65 }}
          />
          <DarkElegantMosqueWatermark />
        </>
      );
    }
    return null;
  };

  const renderWidgetFace = (size: PrayerWidgetSize, idPrefix: string, dataAttr: boolean) => {
    const commonProps = dataAttr
      ? { 'data-widget-preview': size }
      : { 'data-widget-featured-preview': size };

    if (size === 'compact') {
      return (
        <div
          {...commonProps}
          data-widget-theme={prefs.themeStyle}
          data-weather-condition={payload.weatherCondition}
          className="relative overflow-hidden rounded-[22px] p-3 border w-full max-w-[260px]"
          style={{
            background: cardBackground,
            borderColor: cardBorderColor,
            color: payload.textColor,
            boxShadow: isMaterialYou ? 'var(--nashira-elevation-1)' : 'var(--nashira-elevation-2)',
            aspectRatio: '2 / 1',
          }}
        >
          {renderBackdropLayer(idPrefix)}
          <div className="relative z-10 h-full flex flex-col justify-between">
            <div className="flex items-center justify-between gap-2">
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold truncate max-w-[170px] border"
                style={{ backgroundColor: chipBg, borderColor: chipBorder }}
              >
                <MapPin className="w-2.5 h-2.5 shrink-0" />
                <span className="truncate">{payload.cityName}</span>
              </span>
              <div
                className="w-6 h-6 rounded-lg flex items-center justify-center shrink-0 border"
                style={{ backgroundColor: chipBg, borderColor: chipBorder }}
              >
                <WidgetCelestialBadgeIcon
                  weather={payload.weatherCondition}
                  skyPeriod={payload.skyPeriod}
                  tintClass={isMaterialYou ? 'opacity-90' : undefined}
                />
              </div>
            </div>
            <div className="flex items-end justify-between gap-2">
              <div className="flex items-baseline gap-1 min-w-0">
                <span className="font-display-clock text-[1.45rem] font-extrabold tabular-nums leading-none">
                  {liveClockHHMM}
                </span>
                <span className="text-[10px] font-semibold" style={{ color: payload.mutedTextColor }}>
                  {payload.timezone}
                </span>
              </div>
              <div className="text-right shrink-0">
                <div className="text-[10px] font-medium leading-tight" style={{ color: payload.mutedTextColor }}>
                  {isEn ? 'Next:' : 'Menuju'} {payload.nextPrayerLabel}
                </div>
                <div className="font-display-clock text-sm font-extrabold tabular-nums leading-tight">
                  {payload.nextPrayerTime}
                </div>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (size === 'medium') {
      return (
        <div
          {...commonProps}
          data-widget-theme={prefs.themeStyle}
          data-weather-condition={payload.weatherCondition}
          className="relative overflow-hidden rounded-[22px] p-3 border w-full"
          style={{
            background: cardBackground,
            borderColor: cardBorderColor,
            color: payload.textColor,
            boxShadow: isMaterialYou ? 'var(--nashira-elevation-1)' : 'var(--nashira-elevation-2)',
            minHeight: '104px',
          }}
        >
          {renderBackdropLayer(idPrefix)}
          <div className="relative z-10 flex flex-col justify-between gap-2">
            <div className="flex items-center justify-between gap-2 text-[11px]">
              <span
                className="font-semibold flex items-center gap-1 px-2.5 py-0.5 rounded-full truncate border"
                style={{ backgroundColor: chipBg, borderColor: chipBorder }}
              >
                <MapPin className="w-3 h-3 shrink-0" />
                <span className="truncate">
                  {payload.cityName} · {payload.timezone}
                </span>
              </span>
              <div className="flex items-center gap-1.5 shrink-0">
                <span className="font-display-clock text-sm font-extrabold tabular-nums">
                  {liveClockHHMM}
                </span>
                <span
                  className="px-2 py-0.5 rounded-full font-bold border"
                  style={{ backgroundColor: chipBg, borderColor: chipBorder }}
                >
                  {payload.nextPrayerLabel} {payload.nextPrayerTime}
                </span>
              </div>
            </div>
            <div className="grid grid-cols-5 gap-1.5 text-center">
              {payload.slots.map((slot) => (
                <div
                  key={slot.key}
                  className="rounded-xl py-1.5 px-1 border"
                  style={{
                    backgroundColor: slot.isNext ? payload.activeSlotBgColor : inactiveSlotBg,
                    borderColor: slot.isNext ? payload.activeSlotBorderColor : chipBorder,
                    color: slot.isNext ? payload.activeSlotTextColor : payload.textColor,
                  }}
                >
                  <div className="text-[10px] font-medium truncate opacity-85">{slot.label}</div>
                  <div className="text-[11px] font-bold tabular-nums">{slot.time}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        {...commonProps}
        data-widget-theme={prefs.themeStyle}
        data-weather-condition={payload.weatherCondition}
        className="relative overflow-hidden rounded-[24px] p-4 border w-full"
        style={{
          background: cardBackground,
          borderColor: cardBorderColor,
          color: payload.textColor,
          boxShadow: isMaterialYou ? 'var(--nashira-elevation-1)' : 'var(--nashira-elevation-2)',
          minHeight: '188px',
        }}
      >
        {renderBackdropLayer(idPrefix)}
        <div className="relative z-10 h-full flex flex-col justify-between gap-2.5">
          <div className="flex items-center justify-between gap-2">
            <div
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold truncate max-w-[80%] border"
              style={{ backgroundColor: chipBg, borderColor: chipBorder }}
            >
              <MapPin className="w-3 h-3 shrink-0" />
              <span className="truncate">
                {payload.cityName} · {payload.timezone}
              </span>
            </div>
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border"
              style={{ backgroundColor: chipBg, borderColor: chipBorder }}
            >
              <WidgetCelestialBadgeIcon
                weather={payload.weatherCondition}
                skyPeriod={payload.skyPeriod}
                tintClass={isMaterialYou ? 'opacity-90' : undefined}
              />
            </div>
          </div>
          <div className="flex items-baseline justify-between gap-3">
            <div className="flex items-baseline gap-1.5">
              <span className="font-display-clock text-[1.9rem] font-extrabold tabular-nums leading-none">
                {liveClockHHMM}
              </span>
              <span className="text-[11px] font-semibold" style={{ color: payload.mutedTextColor }}>
                {payload.timezone}
              </span>
            </div>
            <div
              className="px-2.5 py-1 rounded-xl border text-xs font-bold truncate"
              style={{ backgroundColor: chipBg, borderColor: chipBorder }}
            >
              {isEn ? 'Next:' : 'Menuju'} {payload.nextPrayerLabel} · {payload.nextPrayerTime}
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 text-[11px]">
            <div
              className="rounded-xl border px-2.5 py-1.5 flex items-center gap-1.5 truncate"
              style={{ backgroundColor: chipBg, borderColor: chipBorder }}
            >
              <Calendar className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span className="truncate font-semibold">{payload.masehiDate}</span>
            </div>
            <div
              className="rounded-xl border px-2.5 py-1.5 flex items-center gap-1.5 truncate"
              style={{ backgroundColor: chipBg, borderColor: chipBorder }}
            >
              <Moon className="w-3.5 h-3.5 shrink-0 opacity-80" />
              <span className="truncate font-semibold">{payload.hijriDate}</span>
            </div>
          </div>
          <div className="grid grid-cols-5 gap-1.5 text-center">
            {payload.slots.map((slot) => (
              <div
                key={slot.key}
                className="rounded-xl border py-1.5 px-1"
                style={{
                  backgroundColor: slot.isNext ? payload.activeSlotBgColor : inactiveSlotBg,
                  borderColor: slot.isNext ? payload.activeSlotBorderColor : chipBorder,
                  color: slot.isNext ? payload.activeSlotTextColor : payload.textColor,
                }}
              >
                <div className="text-[10px] font-medium truncate opacity-85">{slot.label}</div>
                <div className="text-[11px] font-bold tabular-nums">{slot.time}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const modalNode = (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={isEn ? 'Prayer Reminder Widgets' : 'Widget Pengingat Sholat'}
      className="fixed inset-0 z-[72] flex items-end sm:items-center justify-center sm:p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-2xl max-h-[90dvh] rounded-t-[28px] sm:rounded-[28px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--nashira-bg)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <LayoutGrid className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base sm:text-lg font-bold tracking-tight truncate">
                {isEn ? 'Prayer Reminder Widgets' : 'Widget Pengingat Sholat'}
              </h2>
              <p className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                {isEn
                  ? '3 sizes (2×1, 4×1, 4×2) matching the live mosque & weather card'
                  : '3 ukuran (2×1, 4×1, 4×2) lengkap nuansa masjid & cuaca real-time'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={isEn ? 'Close' : 'Tutup'}
            className="nashira-tap min-h-[40px] min-w-[40px] rounded-full border flex items-center justify-center cursor-pointer shrink-0"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 sm:p-5 space-y-5 overflow-y-auto flex-1 pb-safe">
          {/* Home Card Size Selector */}
          <section className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
                {isEn ? 'Beranda Widget Size' : 'Ukuran Widget di Beranda'}
              </h3>
              <span className="text-[11px] font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                {payload.cityName} · {payload.timezone}
              </span>
            </div>

            <div className="grid grid-cols-3 gap-2">
              {sizeOptions.map((opt) => {
                const active = prefs.homeSize === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleUpdatePrefs({ homeSize: opt.id })}
                    className="nashira-tap rounded-2xl border p-3 text-left space-y-1 cursor-pointer transition-colors"
                    style={{
                      backgroundColor: active
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface)',
                      borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: active ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                    }}
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold">{opt.title}</span>
                      <span
                        className="px-1.5 py-0.5 rounded-md text-[10px] font-bold tabular-nums"
                        style={{
                          backgroundColor: active
                            ? 'var(--nashira-primary)'
                            : 'var(--nashira-surface-container)',
                          color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
                        }}
                      >
                        {opt.dim}
                      </span>
                    </div>
                    <div className="text-[11px] leading-snug opacity-80 line-clamp-2">{opt.desc}</div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Theme Style Selector */}
          <section className="space-y-2">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
              {isEn ? 'Widget Atmosphere Theme' : 'Tema Suasana Widget'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {themeOptions.map((thm) => {
                const active = prefs.themeStyle === thm.id;
                return (
                  <button
                    key={thm.id}
                    type="button"
                    onClick={() => handleUpdatePrefs({ themeStyle: thm.id })}
                    className="nashira-tap flex-1 min-w-[104px] min-h-[40px] px-3 py-2 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
                    style={{
                      backgroundColor: active ? 'var(--nashira-primary)' : 'var(--nashira-surface)',
                      borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                    }}
                  >
                    {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                    <span>{thm.label}</span>
                  </button>
                );
              })}
            </div>
          </section>

          {pinMessage && (
            <div
              role="status"
              className="rounded-2xl border px-3.5 py-2.5 flex items-start gap-2.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
              <span>{pinMessage}</span>
            </div>
          )}

          {/* Featured Live Preview Matching Selected Size & Theme */}
          <section className="space-y-3.5">
            <div
              className="rounded-3xl border p-4 space-y-3"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="min-w-0">
                  <div className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
                    {isEn ? 'Active Live Preview' : 'Pratinjau Aktif'} · {activeSizeMeta.dim}
                  </div>
                  <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                    {activeSizeMeta.title} · {activeThemeMeta.label}
                  </div>
                </div>
                <button
                  type="button"
                  data-widget-featured-pin="true"
                  onClick={() => handlePinWidget(prefs.homeSize, activeSizeMeta.dim)}
                  className="nashira-tap min-h-[38px] px-4 rounded-full text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span>{isEn ? `Add ${activeSizeMeta.dim} to Home` : `Pasang ${activeSizeMeta.dim} ke HP`}</span>
                </button>
              </div>
              <div className="flex justify-center pt-1">
                {renderWidgetFace(prefs.homeSize, 'widget-featured', false)}
              </div>
            </div>

            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
              {isEn ? 'All 3 Size Proportions' : 'Perbandingan 3 Ukuran Widget'}
            </h3>

            {/* 1. Compact 2x1 */}
            <div
              className="rounded-3xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: prefs.homeSize === 'compact' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdatePrefs({ homeSize: 'compact' })}
                  className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                >
                  <Smartphone className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                  <span className="text-xs font-bold">
                    {isEn ? 'Compact Prayer Widget (2×1)' : 'Widget Ringkas (2×1)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePinWidget('compact', '2×1')}
                  className="nashira-tap min-h-[34px] px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Add to Home' : 'Pasang ke HP'}</span>
                </button>
              </div>
              <div data-widget-preview="compact">
                {renderWidgetFace('compact', 'widget-compact', false)}
              </div>
            </div>

            {/* 2. Medium 4x1 */}
            <div
              className="rounded-3xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: prefs.homeSize === 'medium' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdatePrefs({ homeSize: 'medium' })}
                  className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                >
                  <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                  <span className="text-xs font-bold">
                    {isEn ? 'Medium 5-Prayer Strip (4×1)' : 'Widget 5 Waktu Sedang (4×1)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePinWidget('medium', '4×1')}
                  className="nashira-tap min-h-[34px] px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Add to Home' : 'Pasang ke HP'}</span>
                </button>
              </div>
              <div data-widget-preview="medium">
                {renderWidgetFace('medium', 'widget-medium', false)}
              </div>
            </div>

            {/* 3. Large 4x2 */}
            <div
              className="rounded-3xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: prefs.homeSize === 'large' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => handleUpdatePrefs({ homeSize: 'large' })}
                  className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
                >
                  <LayoutDashboard className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                  <span className="text-xs font-bold">
                    {isEn ? 'Full Prayer Card Widget (4×2)' : 'Widget Kartu Sholat Lengkap (4×2)'}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handlePinWidget('large', '4×2')}
                  className="nashira-tap min-h-[34px] px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Add to Home' : 'Pasang ke HP'}</span>
                </button>
              </div>
              <div data-widget-preview="large">
                {renderWidgetFace('large', 'widget-large', false)}
              </div>
            </div>

            {/* Widget Battery Saver Reliability Reminder */}
            {(() => {
              const bat = getBatteryOptimizationStatus();
              return (
                <div
                  className="rounded-3xl border p-3.5 flex flex-wrap items-center justify-between gap-3"
                  style={{
                    backgroundColor: 'var(--nashira-surface)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <div className="flex items-start gap-2.5 min-w-0 flex-1">
                    <BatteryCharging
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{ color: 'var(--nashira-primary)' }}
                    />
                    <div className="min-w-0 text-xs">
                      <div className="font-bold">
                        {isEn
                          ? 'Keep Widget Clock & Prayer Slot Synced'
                          : 'Jaga Widget Tetap Sinkron Otomatis'}
                      </div>
                      <p className="text-[11px] leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
                        {bat.isNativeAndroid && !bat.ignoringBatteryOptimization
                          ? isEn
                            ? 'Battery optimization may pause home-screen widget updates. Allow Unrestricted battery for NASHIRA.'
                            : 'Optimasi baterai Android dapat menunda pembaruan widget layar utama. Pilih Tidak Dibatasi untuk NASHIRA.'
                          : isEn
                            ? 'Enable Unrestricted battery in Pengingat Adzan if widget countdown pauses on lockscreen.'
                            : 'Buka menu Pengingat Adzan untuk panduan bebas optimasi baterai (Samsung/Xiaomi/OPPO/Vivo).'}
                      </p>
                    </div>
                  </div>
                  {bat.isNativeAndroid && !bat.ignoringBatteryOptimization && (
                    <button
                      type="button"
                      onClick={() => requestIgnoreBatteryOptimization()}
                      className="nashira-tap min-h-[36px] px-3 rounded-full text-[11px] font-bold cursor-pointer shrink-0"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      {isEn ? 'Allow Battery' : 'Bebaskan Baterai'}
                    </button>
                  )}
                </div>
              );
            })()}
          </section>
        </div>
      </div>
    </div>
  );

  return typeof document !== 'undefined' ? createPortal(modalNode, document.body) : modalNode;
}
