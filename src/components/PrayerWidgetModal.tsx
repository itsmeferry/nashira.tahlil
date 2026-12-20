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
}: {
  weather: RealtimeWeatherCondition;
  skyPeriod: SkyPeriod;
}) {
  if (weather === 'storm') return <CloudLightning className="w-4 h-4 text-amber-200" />;
  if (weather === 'heavy-rain' || weather === 'moderate-rain') {
    return <CloudRain className="w-4 h-4 text-sky-200" />;
  }
  if (weather === 'light-rain') return <CloudDrizzle className="w-4 h-4 text-sky-200" />;
  if (weather === 'windy') return <Wind className="w-4 h-4 text-cyan-100" />;
  if (weather === 'partly-cloudy') {
    return skyPeriod === 'malam' ? (
      <Cloud className="w-4 h-4 text-amber-100" />
    ) : (
      <CloudSun className="w-4 h-4 text-amber-100" />
    );
  }
  if (weather === 'cloudy' || weather === 'overcast') {
    return <Cloud className="w-4 h-4 text-slate-100" />;
  }
  if (weather === 'mist') return <CloudFog className="w-4 h-4 text-slate-100" />;
  if (skyPeriod === 'malam') return <Moon className="w-4 h-4 text-amber-200" />;
  return <Sun className="w-4 h-4 text-amber-200" />;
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

  const handlePinWidget = (size: PrayerWidgetSize, dimLabel: string) => {
    syncPrayerWidgetToNativeAndroid(payload);
    const res = requestPinAndroidWidget(size);
    if (res.nativeSupported && res.requested) {
      setPinMessage(
        isEn
          ? `Pin request for ${dimLabel} Prayer Widget sent to your Android Launcher.`
          : `Permintaan pemasangan Widget Sholat ${dimLabel} dikirim ke Layar Utama HP Anda.`
      );
      return;
    }
    setPinMessage(
      nativeSupported
        ? isEn
          ? `Touch and hold your phone Home Screen → Widgets → NASHIRA → pick Prayer Widget (${dimLabel}).`
          : `Tekan lama layar utama HP Anda → pilih Widget → cari NASHIRA → pilih Widget Sholat (${dimLabel}).`
        : isEn
          ? `Home layout updated! In the Android APK app you can also pin the ${dimLabel} widget directly to your phone Home Screen.`
          : `Tampilan widget Beranda diperbarui! Pada APK Android, ketuk lama layar utama HP → Widget → NASHIRA (${dimLabel}) untuk menempelkannya di homescreen.`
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
      })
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

          {/* Live Previews of All 3 Atmospheric Widget Sizes + Pin to Android Home Screen */}
          <section className="space-y-3.5">
            <h3 className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
              {isEn ? 'Live Multi-Size Widget Previews' : 'Pratinjau Langsung 3 Ukuran Widget'}
            </h3>

            {/* 1. Compact 2x1 — Atmospheric Mosque + Clock + Next Prayer */}
            <div
              className="rounded-3xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Smartphone className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                  <span className="text-xs font-bold">
                    {isEn ? 'Compact Prayer Widget (2×1)' : 'Widget Ringkas (2×1)'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handlePinWidget('compact', '2×1')}
                  className="nashira-tap min-h-[34px] px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Add to Home' : 'Pasang ke HP'}</span>
                </button>
              </div>

              <div className="max-w-[270px]">
                <div
                  data-widget-preview="compact"
                  data-weather-condition={payload.weatherCondition}
                  className="relative overflow-hidden rounded-[22px] p-3 text-white border"
                  style={{
                    background: cardBackground,
                    borderColor: 'rgba(255,255,255,0.24)',
                    boxShadow: 'var(--nashira-elevation-2)',
                  }}
                >
                  <PrayerCardBackdropSvg
                    skyPeriod={payload.skyPeriod}
                    skyPhase={payload.skyPhase}
                    weatherCondition={payload.weatherCondition}
                    timezone={regionSelection.region.timezone}
                    hourlyIndex={payload.hourlyIndex}
                    idPrefix="widget-compact"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/38"
                  />

                  <div className="relative z-10 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold truncate max-w-[180px]"
                        style={{ backgroundColor: 'rgba(8, 16, 36, 0.38)' }}
                      >
                        <MapPin className="w-2.5 h-2.5 shrink-0" />
                        <span className="truncate">{payload.cityName}</span>
                      </span>
                      <div className="w-6 h-6 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                        <WidgetCelestialBadgeIcon
                          weather={payload.weatherCondition}
                          skyPeriod={payload.skyPeriod}
                        />
                      </div>
                    </div>

                    <div className="flex items-end justify-between gap-2 pt-0.5">
                      <div className="flex items-baseline gap-1 min-w-0">
                        <span className="font-display-clock text-[1.45rem] font-extrabold tabular-nums leading-none">
                          {liveClockHHMM}
                        </span>
                        <span className="text-[10px] font-semibold text-white/80">{payload.timezone}</span>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-[10px] font-medium text-white/80 leading-tight">
                          {isEn ? 'Next:' : 'Menuju'} {payload.nextPrayerLabel}
                        </div>
                        <div className="font-display-clock text-sm font-extrabold tabular-nums leading-tight">
                          {payload.nextPrayerTime}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. Medium 4x1 — Atmospheric Sky + Live Clock + 5 Prayer Strip */}
            <div
              className="rounded-3xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <Clock className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                  <span className="text-xs font-bold">
                    {isEn ? 'Medium 5-Prayer Strip (4×1)' : 'Widget 5 Waktu Sedang (4×1)'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handlePinWidget('medium', '4×1')}
                  className="nashira-tap min-h-[34px] px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Add to Home' : 'Pasang ke HP'}</span>
                </button>
              </div>

              <div
                data-widget-preview="medium"
                data-weather-condition={payload.weatherCondition}
                className="relative overflow-hidden rounded-[24px] p-3.5 text-white border"
                style={{
                  background: cardBackground,
                  borderColor: 'rgba(255,255,255,0.24)',
                  boxShadow: 'var(--nashira-elevation-2)',
                }}
              >
                <PrayerCardBackdropSvg
                  skyPeriod={payload.skyPeriod}
                  skyPhase={payload.skyPhase}
                  weatherCondition={payload.weatherCondition}
                  timezone={regionSelection.region.timezone}
                  hourlyIndex={payload.hourlyIndex}
                  idPrefix="widget-medium"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-black/38"
                />

                <div className="relative z-10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span
                      className="font-semibold flex items-center gap-1 px-2.5 py-0.5 rounded-full truncate"
                      style={{ backgroundColor: 'rgba(8, 16, 36, 0.36)' }}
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
                        className="px-2 py-0.5 rounded-full font-bold"
                        style={{ backgroundColor: 'rgba(8, 16, 36, 0.42)' }}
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
                          backgroundColor: slot.isNext
                            ? 'rgba(255,255,255,0.95)'
                            : 'rgba(8, 16, 36, 0.42)',
                          borderColor: slot.isNext ? '#FFFFFF' : 'rgba(255,255,255,0.18)',
                          color: slot.isNext ? payload.activeSlotTextColor : '#FFFFFF',
                        }}
                      >
                        <div className="text-[10px] font-medium truncate opacity-85">{slot.label}</div>
                        <div className="text-[11px] font-bold tabular-nums">{slot.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Large 4x2 — Full Prayer Card Edition */}
            <div
              className="rounded-3xl border p-3.5 space-y-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <LayoutDashboard className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                  <span className="text-xs font-bold">
                    {isEn ? 'Full Prayer Card Widget (4×2)' : 'Widget Kartu Sholat Lengkap (4×2)'}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => handlePinWidget('large', '4×2')}
                  className="nashira-tap min-h-[34px] px-3 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <PlusSquare className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Add to Home' : 'Pasang ke HP'}</span>
                </button>
              </div>

              <div
                data-widget-preview="large"
                data-weather-condition={payload.weatherCondition}
                className="relative overflow-hidden rounded-[24px] p-4 text-white border"
                style={{
                  background: cardBackground,
                  borderColor: 'rgba(255,255,255,0.24)',
                  boxShadow: 'var(--nashira-elevation-2)',
                }}
              >
                <PrayerCardBackdropSvg
                  skyPeriod={payload.skyPeriod}
                  skyPhase={payload.skyPhase}
                  weatherCondition={payload.weatherCondition}
                  timezone={regionSelection.region.timezone}
                  hourlyIndex={payload.hourlyIndex}
                  idPrefix="widget-large"
                />

                <div className="relative z-10 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold truncate max-w-[80%]"
                      style={{ backgroundColor: 'rgba(8, 16, 36, 0.36)' }}
                    >
                      <MapPin className="w-3 h-3 shrink-0" />
                      <span className="truncate">
                        {payload.cityName} · {payload.timezone}
                      </span>
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
                      <WidgetCelestialBadgeIcon
                        weather={payload.weatherCondition}
                        skyPeriod={payload.skyPeriod}
                      />
                    </div>
                  </div>

                  <div className="flex items-baseline justify-between gap-3">
                    <div className="flex items-baseline gap-1.5">
                      <span className="font-display-clock text-[1.9rem] font-extrabold tabular-nums leading-none">
                        {liveClockHHMM}
                      </span>
                      <span className="text-[11px] font-semibold text-white/80">{payload.timezone}</span>
                    </div>
                    <div
                      className="px-2.5 py-1 rounded-xl border text-xs font-bold truncate"
                      style={{
                        backgroundColor: 'rgba(8, 16, 36, 0.36)',
                        borderColor: 'rgba(255,255,255,0.16)',
                      }}
                    >
                      {isEn ? 'Next:' : 'Menuju'} {payload.nextPrayerLabel} · {payload.nextPrayerTime}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div
                      className="rounded-xl border px-2.5 py-1.5 flex items-center gap-1.5 truncate"
                      style={{
                        backgroundColor: 'rgba(8, 16, 36, 0.36)',
                        borderColor: 'rgba(255,255,255,0.14)',
                      }}
                    >
                      <Calendar className="w-3.5 h-3.5 shrink-0 text-white/80" />
                      <span className="truncate font-semibold">{payload.masehiDate}</span>
                    </div>
                    <div
                      className="rounded-xl border px-2.5 py-1.5 flex items-center gap-1.5 truncate"
                      style={{
                        backgroundColor: 'rgba(8, 16, 36, 0.36)',
                        borderColor: 'rgba(255,255,255,0.14)',
                      }}
                    >
                      <Moon className="w-3.5 h-3.5 shrink-0 text-white/80" />
                      <span className="truncate font-semibold">{payload.hijriDate}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-5 gap-1.5 text-center">
                    {payload.slots.map((slot) => (
                      <div
                        key={slot.key}
                        className="rounded-xl border py-1.5 px-1"
                        style={{
                          backgroundColor: slot.isNext
                            ? 'rgba(255,255,255,0.95)'
                            : 'rgba(8, 16, 36, 0.42)',
                          borderColor: slot.isNext ? '#FFFFFF' : 'rgba(255,255,255,0.18)',
                          color: slot.isNext ? payload.activeSlotTextColor : '#FFFFFF',
                        }}
                      >
                        <div className="text-[10px] font-medium truncate opacity-85">{slot.label}</div>
                        <div className="text-[11px] font-bold tabular-nums">{slot.time}</div>
                      </div>
                    ))}
                  </div>
                </div>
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
