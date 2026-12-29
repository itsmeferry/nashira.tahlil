import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  BellRing,
  BookOpen,
  CalendarClock,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Compass,
  HeartHandshake,
  MapPin,
  Monitor,
  Moon,
  Palette,
  RefreshCw,
  ShieldAlert,
  Sun,
  UserCheck,
  X,
} from 'lucide-react';
import {
  NASHIRA_VERSION,
  type ThemeMode,
  type ThemePaletteId,
} from '../../shared/domain/models';
import {
  PRIMARY_LANGUAGES,
  getLanguageOption,
  getOnboardingLocaleStrings,
  type AppLanguageCode,
} from '../data/languages';
import { getBrandIconUrl } from '../design-system/brandIcons';
import { PALETTE_LIST, getPaletteScheme } from '../design-system/tokens';
import type {
  GpsDetectionStatus,
  LocationPermissionState,
} from '../hooks/usePrayerTracker';
import {
  isNativeNotificationCapable,
  type BrowserNotificationPermission,
} from '../services/prayerNotificationService';
import { Android17ProgressBar } from './Android17Controls';

export type IntroStage = 0 | 1 | 2 | 3;

interface SplashAndOnboardingModalProps {
  initialStage?: IntroStage;
  autoAdvanceSplash?: boolean;
  mandatory?: boolean;
  palette?: ThemePaletteId;
  mode?: ThemeMode;
  resolvedDark?: boolean;
  language: AppLanguageCode;
  locationPermission?: LocationPermissionState;
  gpsStatus?: GpsDetectionStatus;
  notificationPermission?: BrowserNotificationPermission;
  onChangeLanguage: (code: AppLanguageCode) => void;
  onChangePalette?: (palette: ThemePaletteId) => void;
  onChangeMode?: (mode: ThemeMode) => void;
  onDetectGps?: () => Promise<void> | void;
  onRequestNotification?: () => Promise<BrowserNotificationPermission | void> | void;
  onComplete: () => void;
}

export function SplashAndOnboardingModal({
  initialStage = 0,
  autoAdvanceSplash = false,
  mandatory = false,
  palette = 'nashira-green',
  mode = 'system',
  resolvedDark = false,
  language,
  locationPermission = 'unknown',
  gpsStatus = { state: 'idle' },
  notificationPermission = 'default',
  onChangeLanguage,
  onChangePalette,
  onChangeMode,
  onDetectGps,
  onRequestNotification,
  onComplete,
}: SplashAndOnboardingModalProps) {
  const [stage, setStage] = useState<IntroStage>(initialStage);
  const [autoActive, setAutoActive] = useState<boolean>(
    !mandatory && autoAdvanceSplash && initialStage === 0
  );
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [requestingNotif, setRequestingNotif] = useState(false);
  const [splashSettled, setSplashSettled] = useState(false);
  const autoNativePromptFiredRef = useRef(false);
  const autoStage3PromptFiredRef = useRef(false);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const splashTimerRef = useRef<number | null>(null);

  const gpsGranted =
    locationPermission === 'granted' || gpsStatus.state === 'success';
  const notifUnsupportedFallback =
    notificationPermission === 'unsupported' && !isNativeNotificationCapable();
  const notifGranted =
    notificationPermission === 'granted' || notifUnsupportedFallback;
  const permissionsReady = gpsGranted && notifGranted;
  const canComplete = !mandatory || permissionsReady;

  const isEn = language === 'EN';
  const isMs = language === 'MS';

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [stage]);

  useEffect(() => {
    if (stage !== 0) return;
    setSplashSettled(false);
    const raf = window.requestAnimationFrame(() => {
      const t = window.setTimeout(() => setSplashSettled(true), 80);
      splashTimerRef.current = t;
    });
    return () => {
      window.cancelAnimationFrame(raf);
      if (splashTimerRef.current !== null) {
        window.clearTimeout(splashTimerRef.current);
        splashTimerRef.current = null;
      }
    };
  }, [stage]);

  useEffect(() => {
    if (mandatory || !autoActive || stage !== 0) return;
    const timer = window.setTimeout(() => {
      onComplete();
    }, 2800);
    return () => window.clearTimeout(timer);
  }, [mandatory, autoActive, stage, onComplete]);

  useEffect(() => {
    if (!mandatory || autoNativePromptFiredRef.current) return;
    if (typeof window === 'undefined') return;
    const win = window as unknown as {
      Capacitor?: { isNativePlatform?: () => boolean };
      NashiraAndroidNotifier?: unknown;
    };
    const isNativeAndroid = Boolean(
      win.NashiraAndroidNotifier || win.Capacitor?.isNativePlatform?.()
    );
    if (!isNativeAndroid) return;
    autoNativePromptFiredRef.current = true;
    const timer = window.setTimeout(() => {
      if (notificationPermission !== 'granted' && onRequestNotification) {
        void onRequestNotification();
      }
    }, 550);
    return () => window.clearTimeout(timer);
  }, [mandatory, notificationPermission, onRequestNotification]);

  useEffect(() => {
    if (stage !== 3 || autoStage3PromptFiredRef.current) return;
    autoStage3PromptFiredRef.current = true;
    if (!gpsGranted && locationPermission !== 'denied' && onDetectGps) {
      void onDetectGps();
    }
    if (
      !notifGranted &&
      notificationPermission !== 'denied' &&
      onRequestNotification
    ) {
      void onRequestNotification();
    }
  }, [
    stage,
    gpsGranted,
    notifGranted,
    locationPermission,
    notificationPermission,
    onDetectGps,
    onRequestNotification,
  ]);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        if (langMenuOpen) {
          setLangMenuOpen(false);
        } else if (stage > 0) {
          setStage((stage - 1) as IntroStage);
        } else if (!mandatory) {
          setAutoActive(false);
          onComplete();
        }
      }
    };
    const onHandleBack = (ev: Event) => {
      ev.preventDefault();
      if (langMenuOpen) {
        setLangMenuOpen(false);
      } else if (stage > 0) {
        setStage((stage - 1) as IntroStage);
      } else if (!mandatory) {
        setAutoActive(false);
        onComplete();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('nashira-handle-back', onHandleBack);
    };
  }, [langMenuOpen, stage, mandatory, onComplete]);

  const isSplash = stage === 0;
  const copy = getOnboardingLocaleStrings(language);
  const activeLangMeta = getLanguageOption(
    language === 'EN' || language === 'MS' ? language : 'ID'
  );
  const scheme = getPaletteScheme(palette);
  const modeKey: 'light' | 'dark' = resolvedDark ? 'dark' : 'light';
  const modeTokens = scheme[modeKey];
  const dynamicLogoSrc = getBrandIconUrl(palette, 'transparent');

  const modeOptions: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
    { id: 'light', label: isEn ? 'Light' : isMs ? 'Cerah' : 'Terang', icon: Sun },
    { id: 'dark', label: isEn ? 'Dark' : isMs ? 'Gelap' : 'Gelap', icon: Moon },
    { id: 'system', label: isEn ? 'System' : isMs ? 'Sistem' : 'Sistem', icon: Monitor },
  ];

  const splashQuickPills = isEn
    ? ["Al-Qur'an 30 Juz", 'Yasin & Tahlil', 'Prayer Times', 'Qibla Compass', 'Dhikr & Dua', 'Majelis Room']
    : isMs
      ? ["Al-Qur'an 30 Juz", 'Yasin & Tahlil', 'Waktu Solat', 'Kompas Kiblat', 'Zikir & Doa', 'Ruang Majlis']
      : ["Al-Qur'an 30 Juz", 'Yasin & Tahlil', 'Jadwal Sholat', 'Kompas Kiblat', 'Dzikir & Doa', 'Ruang Majelis'];

  const featureItems = [
    {
      title: isEn
        ? "Offline Al-Qur'an, Yasin & Tahlil"
        : isMs
          ? "Al-Qur'an Luar Talian, Yasin & Tahlil"
          : "Al-Qur'an Luring, Yasin & Tahlil",
      desc: isEn
        ? "30-juz offline Al-Qur'an, Short/Complete/Custom Tahlil with integrated Tawassul, plus murottal audio & synced subtitles."
        : isMs
          ? "Al-Qur'an 30 juz luar talian, Tahlil Ringkas/Lengkap/Kustom dengan Tawassul bersepadu, serta audio murottal & sari kata selari."
          : "Al-Qur'an 30 juz offline, Tahlil Ringkas/Lengkap/Kustom dengan Tawassul terintegrasi, serta audio murottal & subtitle sinkron.",
      icon: BookOpen,
    },
    {
      title: isEn
        ? 'Prayer Reminders & Dynamic Widgets'
        : isMs
          ? 'Peringatan Solat & Widget Dinamik'
          : 'Pengingat Sholat & Widget Dinamis',
      desc: isEn
        ? 'Mosque backdrop follows prayer times, adhan alerts, and borderless 3-size widgets (2×1, 4×1, 4×2) synced to your active palette.'
        : isMs
          ? 'Latar masjid mengikut waktu solat, notifikasi azan, serta Widget 3 saiz (2×1, 4×1, 4×2) tanpa sempadan mengikut palet tema.'
          : 'Latar masjid mengikuti waktu sholat, notifikasi adzan, serta Widget 3 ukuran (2×1, 4×1, 4×2) tanpa border yang mengikuti palet tema.',
      icon: CalendarClock,
    },
    {
      title: isEn
        ? 'Prayer Community & Islamic Expressions'
        : isMs
          ? 'Komuniti Titip Doa & Ekspresi Islami'
          : 'Komunitas Titip Doa & Ekspresi Islami',
      desc: isEn
        ? 'Pray for one another with 3D Clay emoticon reactions, 19 Santri stickers, and Nashira Daily Share Studio for WA/IG/FB.'
        : isMs
          ? 'Saling mendoakan dengan reaksi emotikon 3D Clay, 19 pelekat Santri, serta Studio Kongsi Nashira Daily ke WA/IG/FB.'
          : 'Saling mendoakan dengan reaksi emoticon 3D Clay, 19 stiker Santri, serta Studio Bagikan Insight Harian (Nashira Daily) ke WA/IG/FB.',
      icon: HeartHandshake,
    },
    {
      title: isEn
        ? 'Personal Profile & 10 Color Palettes'
        : isMs
          ? 'Profil Peribadi & 10 Palet Warna'
          : 'Profil Personal & 10 Palet Warna',
      desc: isEn
        ? 'Santri & Santriwati avatars, dynamic frames, 10 Material You color palettes (including Burgundy), and reorderable Home menus.'
        : isMs
          ? 'Avatar Santri & Santriwati, bingkai dinamik, 10 palet warna Material You (termasuk Burgundy), dan susunan menu Utama bebas.'
          : 'Pilihan avatar Santri & Santriwati, bingkai profil dinamis, 10 palet warna Material You (termasuk Burgundy), dan urutan menu Beranda bebas.',
      icon: UserCheck,
    },
    {
      title: isEn
        ? 'Nusantara Calendar & Worship Calculators'
        : isMs
          ? 'Kalendar Nusantara & Kalkulator Ibadah'
          : 'Kalender Nusantara & Kalkulator Ibadah',
      desc: isEn
        ? '3-layer Hijri & Javanese calendar, 1–1000 day Selametan planner, Zakat & Syafi’i Inheritance calculators, Digital Tasbih, and nearby mosques.'
        : isMs
          ? 'Kalendar Hijriah & Jawa 3 lapisan, kiraan Selametan 1–1000 hari, Kalkulator Zakat & Faraid Syafi’i, Tasbih Digital, serta masjid terdekat.'
          : 'Kalender Hijriah & Jawa 3 lapisan, Hitung Selametan 1–1000 hari, Kalkulator Zakat & Waris Syafi’i, Tasbih Digital, serta Masjid Terdekat.',
      icon: Compass,
    },
  ];

  const handleActivateNotifications = async () => {
    if (!onRequestNotification) return;
    setRequestingNotif(true);
    try {
      await onRequestNotification();
    } finally {
      setRequestingNotif(false);
    }
  };

  const stepBadgeText =
    stage > 0
      ? isEn
        ? `${stage} of 3`
        : isMs
          ? `${stage} daripada 3`
          : `${stage} dari 3`
      : '';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Layar Pembuka dan Pengenalan NASHIRA"
      className={`nashira-onb-root ${isSplash ? 'nashira-onb-root--splash-v5' : ''}`}
      data-onboarding-version="v4"
      data-splash-version={isSplash ? 'v5' : undefined}
    >
      {/* Ambient Radial Glow only on Onboarding slides 1-3; Splash v5 stays 100% solid single color */}
      {!isSplash && (
        <div
          aria-hidden="true"
          className="nashira-onb-ambient"
          style={{
            background: `radial-gradient(circle at 50% 24%, color-mix(in srgb, ${modeTokens.primary} ${resolvedDark ? '18%' : '12%'}, transparent), transparent 54%)`,
          }}
        />
      )}

      {/* Slide 2-4 Soft Header Fade + Floating Borderless Pills */}
      {!isSplash && (
        <>
          <div className="nashira-onb-header-fade" aria-hidden="true" />
          <header className="nashira-onb-header">
            <div className="relative">
              <button
                type="button"
                onClick={() => setLangMenuOpen((prev) => !prev)}
                aria-expanded={langMenuOpen}
                aria-label="Pilih bahasa utama pengenalan"
                className="nashira-onb-header-pill nashira-onb-header-pill--lang"
              >
                <span className="nashira-onb-lang-code">{activeLangMeta.code}</span>
                <span>{activeLangMeta.name}</span>
                <ChevronDown className="w-3.5 h-3.5 opacity-75" />
              </button>

              {langMenuOpen && (
                <div className="nashira-onb-lang-menu">
                  {PRIMARY_LANGUAGES.map((opt) => {
                    const selected = activeLangMeta.code === opt.code;
                    return (
                      <button
                        key={opt.code}
                        type="button"
                        onClick={() => {
                          onChangeLanguage(opt.code);
                          setLangMenuOpen(false);
                        }}
                        className={`nashira-onb-lang-option ${selected ? 'nashira-onb-lang-option--active' : ''}`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="font-bold w-6 text-left">{opt.code}</span>
                          <span>{opt.name}</span>
                        </span>
                        {selected && <Check className="w-3.5 h-3.5 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex items-center gap-2">
              {!mandatory && (
                <button
                  type="button"
                  onClick={() => {
                    setAutoActive(false);
                    onComplete();
                  }}
                  className="nashira-onb-header-pill"
                >
                  <span>{copy.skip}</span>
                  <X className="w-3.5 h-3.5" />
                </button>
              )}
              <span className="nashira-onb-header-pill nashira-onb-header-pill--step">
                {stepBadgeText}
              </span>
            </div>
          </header>
        </>
      )}

      {/* Optional Replay Skip on Splash (hidden in mandatory mode; zero duplicate tagline text) */}
      {isSplash && !mandatory && (
        <div
          className="relative z-30 flex justify-end px-5"
          style={{ paddingTop: 'max(14px, env(safe-area-inset-top, 14px))' }}
        >
          <button
            type="button"
            onClick={() => {
              setAutoActive(false);
              onComplete();
            }}
            className="nashira-onb-header-pill"
          >
            <span>{copy.skip}</span>
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Scrollable Stage Body */}
      <div
        ref={scrollRef}
        className={`nashira-onb-scroll ${isSplash ? 'nashira-onb-scroll--splash' : ''}`}
      >
        {/* Slide 1: Dynamic Splash Screen v5 (LOCKED) */}
        {isSplash && (
          <section
            className="nashira-onb-slide nashira-onb-splash nashira-splash-v5-stage"
            data-onboarding-slide="0"
            data-splash-stage={splashSettled ? '2' : '1'}
          >
            <div className="nashira-splash-v5-logo-wrap">
              {/* Soft rack-focus atmospheric blur behind logo */}
              <img
                src={dynamicLogoSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                className={`nashira-splash-v5-blur ${splashSettled ? 'nashira-splash-v5-blur--settled' : ''}`}
              />
              {/* 3 slow Logo Echo Pulse silhouette layers (6.0s cycle, 1s/3s/5s delay) */}
              <img
                src={dynamicLogoSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="nashira-splash-v5-echo nashira-splash-v5-echo--1"
              />
              <img
                src={dynamicLogoSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="nashira-splash-v5-echo nashira-splash-v5-echo--2"
              />
              <img
                src={dynamicLogoSrc}
                alt=""
                aria-hidden="true"
                draggable={false}
                className="nashira-splash-v5-echo nashira-splash-v5-echo--3"
              />
              {/* Pure logo without circle/pill container */}
              <img
                src={dynamicLogoSrc}
                onError={(ev) => {
                  ev.currentTarget.src = '/nashira-icon-transparent.png';
                }}
                alt="Logo Resmi NASHIRA"
                className={`nashira-splash-v5-logo ${splashSettled ? 'nashira-splash-v5-logo--settled' : ''}`}
                draggable={false}
              />
            </div>

            <div className={`nashira-splash-v5-copy ${splashSettled ? 'nashira-splash-v5-copy--visible' : ''}`}>
              <h1 className="nashira-onb-brand-title">NASHIRA</h1>
              <div className="nashira-onb-brand-line" />

              <div className="nashira-onb-meta-row">
                <span className="nashira-onb-tagline-pill">{copy.splashTagline}</span>
                <span className="nashira-onb-ver-pill">v{NASHIRA_VERSION}</span>
              </div>

              <p className="nashira-onb-splash-desc">
                {isEn ? (
                  <>
                    A <span className="nashira-onb-splash-hl">calm</span>,{' '}
                    <span className="nashira-onb-splash-hl">complete</span> daily worship companion
                    ready to accompany you <span className="nashira-onb-splash-hl">offline</span>.
                  </>
                ) : (
                  <>
                    Pendamping ibadah harian yang{' '}
                    <span className="nashira-onb-splash-hl">tenang</span>,{' '}
                    <span className="nashira-onb-splash-hl">lengkap</span>,<br />
                    dan siap menemani <span className="nashira-onb-splash-hl">tanpa koneksi</span>.
                  </>
                )}
              </p>

              <div className="nashira-onb-quick-pills" data-splash-feature-pills="6">
                {splashQuickPills.map((label) => (
                  <span key={label} className="nashira-onb-mini-chip">
                    {label}
                  </span>
                ))}
              </div>
            </div>

            {autoActive && (
              <div className="w-52 space-y-2 pt-2">
                <Android17ProgressBar
                  indeterminate
                  height="md"
                  trackBg={modeTokens.surfaceContainerHigh}
                  fillBg={modeTokens.primary}
                  showEndDot={false}
                />
                <p className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                  {copy.splashLoading}
                </p>
              </div>
            )}
          </section>
        )}

        {/* Slide 2: Tema & 10 Palet Warna (Symmetric 2x5) */}
        {stage === 1 && (
          <section className="nashira-onb-slide" data-onboarding-slide="1">
            <div className="nashira-onb-head">
              <img
                src={dynamicLogoSrc}
                onError={(ev) => {
                  ev.currentTarget.src = '/nashira-icon-transparent.png';
                }}
                alt="Logo NASHIRA"
                className="nashira-onb-logo-img-sm"
                draggable={false}
              />
              <span className="nashira-onb-eyebrow">{copy.stage1Eyebrow}</span>
              <h2 className="nashira-onb-title">{copy.stage1Title}</h2>
              <p className="nashira-onb-desc">{copy.stage1Body}</p>
            </div>

            <div className="nashira-onb-theme-panel">
              <div className="nashira-onb-panel-head">
                <span className="nashira-onb-panel-head-left">
                  <Palette className="w-3.5 h-3.5 shrink-0" />
                  <span>{isEn ? 'Theme & Colors' : 'Tema & Warna'}</span>
                </span>
                <span className="nashira-onb-panel-head-right">
                  {getPaletteDisplayLabel(palette)}
                </span>
              </div>

              <div className="nashira-onb-mode-seg">
                {modeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeMode?.(opt.id)}
                      className={`nashira-onb-mode-btn ${active ? 'nashira-onb-mode-btn--active' : ''}`}
                    >
                      <Icon className="w-3.5 h-3.5 shrink-0" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              <div className="nashira-onb-palette-grid" data-onboarding-palette-grid="2x5">
                {PALETTE_LIST.map((item) => {
                  const selected = palette === item.id;
                  const isBurgundy = item.id === 'burgundy';
                  const swatch = resolvedDark ? item.dark.primary : item.light.primary;
                  const swatchContainer = resolvedDark
                    ? item.dark.primaryContainer
                    : item.light.primaryContainer;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => onChangePalette?.(item.id)}
                      aria-pressed={selected}
                      className={`nashira-onb-pal-chip ${selected ? 'nashira-onb-pal-chip--active' : ''}`}
                    >
                      <span
                        className="nashira-onb-pal-swatch"
                        style={{
                          backgroundColor: selected ? swatch : `color-mix(in srgb, ${swatch} 84%, ${swatchContainer})`,
                          border: 'none',
                          boxShadow: 'none',
                        }}
                      >
                        {selected && <Check className="w-3 h-3 text-white" />}
                      </span>
                      <span className="nashira-onb-pal-name">{item.label}</span>
                      {isBurgundy && (
                        <span className="nashira-onb-pal-new">
                          {isEn ? 'NEW' : 'BARU'}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Slide 3: 5 Fitur Unggulan NASHIRA */}
        {stage === 2 && (
          <section className="nashira-onb-slide" data-onboarding-slide="2">
            <div className="nashira-onb-head">
              <span className="nashira-onb-eyebrow">
                {isEn ? 'Key Highlights of NASHIRA' : isMs ? 'Ciri Utama NASHIRA' : 'Fitur Unggulan NASHIRA'}
              </span>
              <h2 className="nashira-onb-title">{copy.stage2Title}</h2>
              <p className="nashira-onb-desc">{copy.stage2Body}</p>
            </div>

            <div className="nashira-onb-feat-list" data-onboarding-features="5">
              {featureItems.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.title} className="nashira-onb-feat-card">
                    <div className="nashira-onb-feat-icon">
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="nashira-onb-feat-title">{item.title}</h3>
                      <p className="nashira-onb-feat-desc">{item.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* Slide 4: Aktivasi Izin Wajib GPS & Notifikasi */}
        {stage === 3 && (
          <section className="nashira-onb-slide" data-onboarding-slide="3">
            <div className="nashira-onb-head">
              <span className="nashira-onb-eyebrow">
                {isEn ? 'Required Permissions Setup' : isMs ? 'Kebenaran Wajib Aplikasi' : 'Aktivasi Izin Wajib'}
              </span>
              <h2 className="nashira-onb-title">
                {isEn
                  ? 'Enable Location & Notifications'
                  : isMs
                    ? 'Aktifkan Lokasi GPS & Notifikasi'
                    : 'Aktifkan Izin GPS & Notifikasi'}
              </h2>
              <p className="nashira-onb-desc">
                {isEn
                  ? 'NASHIRA needs GPS Location (for accurate prayer times & Qibla) and Notifications (for Adhan, prayer alerts & wirid).'
                  : 'Agar jadwal sholat Kemenag RI, kompas kiblat, pengingat 10 menit sebelum sholat, adzan, dan wirid berjalan akurat, aktifkan kedua izin di bawah.'}
              </p>
            </div>

            {/* Permission 1: GPS Location */}
            <div className="nashira-onb-perm-card">
              <div className="nashira-onb-perm-top">
                <div className={`nashira-onb-perm-icon ${gpsGranted ? 'nashira-onb-perm-icon--granted' : ''}`}>
                  {gpsGranted ? <CheckCircle2 className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-[13.5px] font-bold">
                      {isEn ? '1. GPS Location Access' : '1. Izin Lokasi GPS'}
                    </h3>
                    <span className={`nashira-onb-perm-badge ${gpsGranted ? 'nashira-onb-perm-badge--granted' : ''}`}>
                      {gpsGranted
                        ? isEn ? 'Active' : 'Aktif'
                        : gpsStatus.state === 'locating'
                          ? isEn ? 'Locating…' : 'Mendeteksi…'
                          : isEn ? 'Required' : 'Wajib'}
                    </span>
                  </div>
                  <p className="text-[11.5px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                    {gpsGranted && gpsStatus.state === 'success'
                      ? gpsStatus.message
                      : gpsStatus.state === 'error'
                        ? gpsStatus.message
                        : isEn
                          ? 'Determines your region coordinates for Kemenag RI prayer times & Qibla compass.'
                          : 'Menentukan wilayah sholat Kemenag RI, zona waktu (WIB/WITA/WIT), dan arah kiblat akurat.'}
                  </p>
                </div>
              </div>

              {!gpsGranted && (
                <button
                  type="button"
                  onClick={() => void onDetectGps?.()}
                  disabled={gpsStatus.state === 'locating'}
                  className="nashira-onb-perm-btn"
                >
                  {gpsStatus.state === 'locating' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                  <span>
                    {locationPermission === 'denied' || gpsStatus.state === 'error'
                      ? isEn ? 'Retry GPS Permission' : 'Coba Aktifkan GPS Lagi'
                      : isEn ? 'Enable GPS Location' : 'Aktifkan Lokasi GPS'}
                  </span>
                </button>
              )}
            </div>

            {/* Permission 2: Notifications */}
            <div className="nashira-onb-perm-card">
              <div className="nashira-onb-perm-top">
                <div className={`nashira-onb-perm-icon ${notifGranted ? 'nashira-onb-perm-icon--granted' : ''}`}>
                  {notifGranted ? <CheckCircle2 className="w-5 h-5" /> : <BellRing className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="text-[13.5px] font-bold">
                      {isEn ? '2. Notifications & Alerts' : '2. Izin Notifikasi'}
                    </h3>
                    <span className={`nashira-onb-perm-badge ${notifGranted ? 'nashira-onb-perm-badge--granted' : ''}`}>
                      {notifGranted
                        ? isEn ? 'Active' : 'Aktif'
                        : requestingNotif
                          ? isEn ? 'Requesting…' : 'Meminta…'
                          : isEn ? 'Required' : 'Wajib'}
                    </span>
                  </div>
                  <p className="text-[11.5px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                    {notificationPermission === 'denied'
                      ? isEn
                        ? 'Notification permission is blocked in system settings. Please allow Notifications for NASHIRA and retry.'
                        : 'Izin notifikasi terblokir di pengaturan HP/browser. Izinkan Notifikasi untuk NASHIRA lalu ketuk tombol di bawah.'
                      : isEn
                        ? 'Sends 10-minute pre-prayer alerts, Adzan cues, and morning/evening wirid reminders.'
                        : 'Mengirim pengingat 10 menit sebelum sholat, adzan tepat waktu, dan wirid pagi-sore.'}
                  </p>
                </div>
              </div>

              {!notifGranted && (
                <button
                  type="button"
                  onClick={() => void handleActivateNotifications()}
                  disabled={requestingNotif}
                  className="nashira-onb-perm-btn"
                >
                  <BellRing className="w-4 h-4" />
                  <span>
                    {notificationPermission === 'denied'
                      ? isEn ? 'Recheck Notification Permission' : 'Periksa & Aktifkan Notifikasi'
                      : isEn ? 'Enable Notifications' : 'Aktifkan Notifikasi'}
                  </span>
                </button>
              )}
            </div>

            <div className="nashira-onb-perm-banner">
              {permissionsReady ? (
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--onb-ok-text)' }} />
              ) : (
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
              )}
              <span>
                {permissionsReady
                  ? isEn
                    ? 'All required permissions are active. NASHIRA is ready to use!'
                    : 'Semua izin wajib sudah aktif. NASHIRA siap digunakan!'
                  : isEn
                    ? 'Enable both GPS Location and Notification permissions to unlock the start button.'
                    : 'Aktifkan izin Lokasi GPS dan Notifikasi terlebih dahulu untuk membuka tombol mulai.'}
              </span>
            </div>
          </section>
        )}
      </div>

      {/* Footer Dots & Primary CTA */}
      <footer className="nashira-onb-footer">
        <div className="nashira-onb-dots" aria-label="Indikator tahap pengenalan">
          {[0, 1, 2, 3].map((dot) => (
            <button
              key={dot}
              type="button"
              onClick={() => {
                setAutoActive(false);
                setLangMenuOpen(false);
                setStage(dot as IntroStage);
              }}
              aria-label={`Tahap ${dot + 1}`}
              className={`nashira-onb-dot ${stage === dot ? 'nashira-onb-dot--active' : ''}`}
            />
          ))}
        </div>

        <div className="nashira-onb-cta-row">
          {isSplash ? (
            mandatory ? (
              <button
                type="button"
                onClick={() => {
                  setAutoActive(false);
                  setStage(1);
                }}
                className="nashira-onb-btn-primary"
              >
                <span>{copy.viewIntro}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => {
                    setAutoActive(false);
                    setStage(1);
                  }}
                  className="nashira-onb-btn-secondary"
                >
                  {copy.viewIntro}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoActive(false);
                    onComplete();
                  }}
                  className="nashira-onb-btn-primary"
                >
                  <span>{copy.enterHome}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </>
            )
          ) : (
            <>
              <button
                type="button"
                onClick={() => {
                  setLangMenuOpen(false);
                  setStage((stage - 1) as IntroStage);
                }}
                className="nashira-onb-btn-secondary"
              >
                {copy.back}
              </button>
              <button
                type="button"
                disabled={stage === 3 && !canComplete}
                onClick={() => {
                  setLangMenuOpen(false);
                  if (stage < 3) {
                    setStage((stage + 1) as IntroStage);
                  } else if (canComplete) {
                    onComplete();
                  }
                }}
                className="nashira-onb-btn-primary"
              >
                <span>{stage < 3 ? copy.next : copy.startApp}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </footer>
    </div>
  );
}

function getPaletteDisplayLabel(id: ThemePaletteId): string {
  return PALETTE_LIST.find((p) => p.id === id)?.label ?? id;
}
