import type { CSSProperties } from 'react';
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

export type IntroStage = 0 | 1 | 2 | 3; // 0 = SCR-001 Splash, 1 = Bahasa & Tema, 2 = Fitur Unggulan, 3 = Izin Wajib GPS & Notifikasi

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
  const autoNativePromptFiredRef = useRef(false);
  const autoStage3PromptFiredRef = useRef(false);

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

  // Auto-advance only allowed when NOT in mandatory onboarding mode
  useEffect(() => {
    if (mandatory || !autoActive || stage !== 0) return;
    const timer = window.setTimeout(() => {
      onComplete();
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [mandatory, autoActive, stage, onComplete]);

  // Immediately surface native Android permissions on fresh app install when running in Capacitor/Android APK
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

  // Automatically trigger GPS + Notification prompts when arriving at Stage 3 if not yet granted/denied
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
  const dynamicIconSrc = `/assets/dynamic/${palette}/${modeKey}/ic_launcher_foreground.png`;

  const themeHeading = isEn
    ? 'Appearance & Theme Color'
    : isMs
      ? 'Tema & Warna Aplikasi'
      : 'Tema & Warna Aplikasi';

  const modeOptions: Array<{ id: ThemeMode; label: string; icon: typeof Sun }> = [
    { id: 'light', label: isEn ? 'Light' : isMs ? 'Cerah' : 'Terang', icon: Sun },
    { id: 'dark', label: isEn ? 'Dark' : isMs ? 'Gelap' : 'Gelap', icon: Moon },
    { id: 'system', label: isEn ? 'System' : isMs ? 'Sistem' : 'Sistem', icon: Monitor },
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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Layar Pembuka dan Pengenalan NASHIRA"
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto"
      style={{
        backgroundColor: isSplash ? modeTokens.bg : 'var(--nashira-bg)',
        color: isSplash ? modeTokens.text : 'var(--nashira-text)',
      }}
    >
      {/* Ambient Theme-Reactive Glow & Subtle Bottom Skyline on Splash */}
      {isSplash && (
        <>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
            style={{
              background: `radial-gradient(circle at 50% 38%, ${modeTokens.primaryContainer} 0%, transparent 62%)`,
              opacity: resolvedDark ? 0.45 : 0.72,
            }}
          />
          <svg
            aria-hidden="true"
            viewBox="0 0 1440 260"
            preserveAspectRatio="none"
            className="pointer-events-none absolute bottom-0 inset-x-0 w-full h-40 sm:h-52 opacity-[0.07]"
            fill={modeTokens.primary}
          >
            <path d="M0 260V215H95V175C95 162 108 152 120 152C132 152 145 162 145 175V215H240V165L255 120L270 165V215H380V182C398 148 428 124 468 118C475 102 482 90 482 90C482 90 489 102 496 118C536 124 566 148 584 182V215H650V145L662 92L674 145V215H760V172C785 126 832 95 892 88C902 64 912 46 912 46C912 46 922 64 932 88C992 95 1039 126 1064 172V215H1145V138L1158 84L1171 138V215H1275V178C1285 158 1304 146 1324 146C1344 146 1363 158 1373 178V215H1440V260H0Z" />
          </svg>
        </>
      )}

      {/* Top Bar: Language Switcher + Optional Replay Close (hidden in mandatory first-run mode) */}
      <div className="relative z-20 flex items-center justify-between px-5 pt-5 gap-3">
        {isSplash ? (
          <span
            className="text-xs font-semibold tabular-nums"
            style={{ color: modeTokens.primary }}
          >
            {copy.splashTagline}
          </span>
        ) : (
          <div className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-expanded={langMenuOpen}
              aria-label="Pilih bahasa utama pengenalan"
              className="min-h-[44px] px-3.5 py-1.5 rounded-full border text-xs font-medium flex items-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <span
                className="font-bold tracking-wide"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {activeLangMeta.code}
              </span>
              <span>{activeLangMeta.name}</span>
              <ChevronDown className="w-3.5 h-3.5 opacity-75" />
            </button>

            {langMenuOpen && (
              <div
                className="absolute left-0 mt-2 w-52 rounded-2xl border p-1.5 space-y-1 z-30"
                style={{
                  backgroundColor: 'var(--nashira-surface-high)',
                  borderColor: 'var(--nashira-outline)',
                  boxShadow: 'var(--nashira-elevation-3)',
                }}
              >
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
                      className="w-full min-h-[44px] px-3 py-2 rounded-xl flex items-center justify-between gap-2 text-xs font-medium cursor-pointer"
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
              </div>
            )}
          </div>
        )}

        {!mandatory ? (
          <button
            type="button"
            onClick={() => {
              setAutoActive(false);
              onComplete();
            }}
            className="min-h-[44px] px-3.5 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: isSplash
                ? modeTokens.surfaceContainer
                : 'var(--nashira-surface-container)',
              borderColor: isSplash ? modeTokens.outline : 'var(--nashira-outline)',
              color: isSplash ? modeTokens.text : 'var(--nashira-text)',
            }}
          >
            <span>{copy.skip}</span>
            <X className="w-4 h-4" />
          </button>
        ) : (
          <span
            className="text-[11px] font-semibold tabular-nums px-3 py-1.5 rounded-xl border"
            style={{
              backgroundColor: isSplash
                ? modeTokens.surfaceContainer
                : 'var(--nashira-surface-container)',
              borderColor: isSplash ? modeTokens.outline : 'var(--nashira-outline)',
              color: isSplash ? modeTokens.textMuted : 'var(--nashira-text-muted)',
            }}
          >
            {stage === 0
              ? isEn
                ? 'Welcome'
                : 'Selamat Datang'
              : copy.stageLabel(stage as 1 | 2 | 3)}
          </span>
        )}
      </div>

      {/* Center Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-5 py-6 text-center max-w-xl mx-auto w-full">
        {/* SCR-001 — Official 3D N-Ribbon Splash Screen */}
        {isSplash && (
          <div
            className="space-y-4 w-full flex flex-col items-center nashira-splash-stage"
            style={
              {
                '--nashira-splash-glow': modeTokens.primaryContainer,
                '--nashira-splash-divider': modeTokens.primary,
              } as CSSProperties
            }
          >
            <div className="relative flex items-center justify-center">
              <div className="nashira-splash-glow" aria-hidden="true" />
              <div className="nashira-ribbon-camera-wrapper">
                <img
                  src={dynamicIconSrc}
                  onError={(ev) => {
                    ev.currentTarget.src = '/nashira-icon-transparent.png';
                  }}
                  alt="Logo Resmi N-Ribbon NASHIRA"
                  className="nashira-ribbon-img"
                  draggable={false}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <h1
                className="text-4xl sm:text-5xl font-extrabold tracking-tight nashira-title-reveal"
                style={{ color: modeTokens.primary }}
              >
                NASHIRA
              </h1>
              <div className="nashira-divider" />
              <p
                className="text-xs sm:text-sm font-semibold uppercase tracking-[0.14em] nashira-tagline-reveal"
                style={{ color: modeTokens.textMuted }}
              >
                {copy.splashTagline}
              </p>
              <div className="pt-1">
                <span
                  className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold border tabular-nums"
                  style={{
                    backgroundColor: modeTokens.primaryContainer,
                    borderColor: modeTokens.outline,
                    color: modeTokens.onPrimaryContainer,
                  }}
                >
                  Versi {NASHIRA_VERSION}
                </span>
              </div>
            </div>

            <p
              className="text-sm max-w-sm leading-relaxed"
              style={{ color: modeTokens.textMuted }}
            >
              {copy.splashShortDesc}
            </p>

            {autoActive && (
              <div className="w-52 space-y-2 pt-1">
                <Android17ProgressBar
                  indeterminate
                  height="md"
                  trackBg={modeTokens.surfaceContainerHigh}
                  fillBg={modeTokens.primary}
                  showEndDot={false}
                />
                <p className="text-[11px]" style={{ color: modeTokens.textMuted }}>
                  {copy.splashLoading}
                </p>
              </div>
            )}
          </div>
        )}

        {/* SCR-002 — Stage 1: Welcome + Live Material You Theme Color & Mode Picker */}
        {stage === 1 && (
          <div className="space-y-4 w-full text-left">
            <div className="text-center space-y-2">
              <img
                src={dynamicIconSrc}
                onError={(ev) => {
                  ev.currentTarget.src = '/nashira-icon-transparent.png';
                }}
                alt="NASHIRA"
                className="w-20 h-20 mx-auto object-contain drop-shadow-md"
              />
              <p
                className="text-xs font-semibold tracking-wide"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {copy.stage1Eyebrow}
              </p>
              <h2 className="text-2xl font-bold tracking-tight" style={{ textWrap: 'balance' }}>
                {copy.stage1Title}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {copy.stage1Body}
              </p>
            </div>

            {/* Theme Mode & 10 Palettes Picker */}
            <div
              className="rounded-3xl border p-4 space-y-3.5"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-1)',
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                  <span className="text-xs font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
                    {themeHeading}
                  </span>
                </div>
                <span className="text-[11px] font-medium truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                  {scheme.light.primary === modeTokens.primary ? getPaletteDisplayLabel(palette) : getPaletteDisplayLabel(palette)}
                </span>
              </div>

              {/* Light / Dark / System Mode Selector */}
              <div
                className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl border"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                {modeOptions.map((opt) => {
                  const Icon = opt.icon;
                  const active = mode === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeMode?.(opt.id)}
                      className="nashira-tap min-h-[38px] rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      style={{
                        backgroundColor: active ? 'var(--nashira-primary)' : 'transparent',
                        color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                      }}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      <span>{opt.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* 10 Material You Palettes Grid */}
              <div className="grid grid-cols-3 gap-2">
                {PALETTE_LIST.map((item) => {
                  const selected = palette === item.id;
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
                      className="nashira-tap min-h-[52px] min-w-0 rounded-2xl border px-1.5 py-2 flex items-center gap-1.5 text-left cursor-pointer transition-all"
                      style={{
                        backgroundColor: selected
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-surface-container)',
                        borderColor: selected
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-outline)',
                        color: selected
                          ? 'var(--nashira-on-primary-container)'
                          : 'var(--nashira-text)',
                      }}
                    >
                      <span
                        className="w-5 h-5 rounded-full shrink-0 flex items-center justify-center border border-white/40 shadow-sm"
                        style={{
                          background: `linear-gradient(135deg, ${swatch} 0%, ${swatchContainer} 100%)`,
                        }}
                      >
                        {selected && <Check className="w-3 h-3 text-white drop-shadow" />}
                      </span>
                      <span className="min-w-0 text-[10px] font-semibold leading-tight tracking-tight">
                        {item.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* SCR-003 — Stage 2: Standout NASHIRA Features (Custom Menu, Real-Time Prayer & Widget, Global Qari) */}
        {stage === 2 && (
          <div className="space-y-4 w-full text-left">
            <div className="text-center space-y-1.5">
              <p
                className="text-xs font-semibold tracking-wide"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {isEn ? 'Key Highlights of NASHIRA' : isMs ? 'Ciri Utama NASHIRA' : 'Fitur Unggulan NASHIRA'}
              </p>
              <h2 className="text-2xl font-bold tracking-tight" style={{ textWrap: 'balance' }}>
                {copy.stage2Title}
              </h2>
              <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
                {copy.stage2Body}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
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
                    ? 'Mosque backdrop follows prayer times, adhan alerts, and 3 widget sizes (2×1, 4×1, 4×2) in Atmospheric, Material You, & Dark Elegant.'
                    : isMs
                      ? 'Latar masjid mengikut waktu solat, notifikasi azan, serta Widget 3 saiz (2×1, 4×1, 4×2) bertema Suasana Waktu, Material You, & Gelap Elegan.'
                      : 'Latar masjid mengikuti waktu sholat, notifikasi adzan, serta Widget 3 ukuran (2×1, 4×1, 4×2) bertema Suasana Waktu, Material You, & Gelap Elegan.',
                  icon: CalendarClock,
                },
                {
                  title: isEn
                    ? 'Prayer Community & Islamic Expressions'
                    : isMs
                      ? 'Komuniti Titip Doa & Ekspresi Islami'
                      : 'Komunitas Titip Doa & Ekspresi Islami',
                  desc: isEn
                    ? 'Pray for one another with 3D Clay emoticon reactions, 19 Santri stickers, and Daily Insight Share Studio (Nashira Daily) for WA/IG/FB.'
                    : isMs
                      ? 'Saling mendoakan dengan reaksi emotikon 3D Clay, 19 pelekat Santri, serta Studio Kongsi Insight Harian (Nashira Daily) ke WA/IG/FB.'
                      : 'Saling mendoakan dengan reaksi emoticon 3D Clay, 19 stiker Santri, serta Studio Bagikan Insight Harian (Nashira Daily) ke WA/IG/FB.',
                  icon: HeartHandshake,
                },
                {
                  title: isEn
                    ? 'Personal Profile & Flexible Layout'
                    : isMs
                      ? 'Profil Peribadi & Susun Atur Bebas'
                      : 'Profil Personal & Tata Letak Bebas',
                  desc: isEn
                    ? 'Santri & Santriwati avatars, dynamic profile frames, 4 Material You color palettes, and freely reorderable Home menus.'
                    : isMs
                      ? 'Pilihan avatar Santri & Santriwati, bingkai profil dinamik, 4 palet warna Material You, dan susunan menu Utama yang boleh diatur bebas.'
                      : 'Pilihan avatar Santri & Santriwati, bingkai profil dinamis, 4 palet warna Material You, dan urutan menu Beranda yang bisa diatur bebas.',
                  icon: UserCheck,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border p-3.5 flex items-start gap-3"
                    style={{
                      backgroundColor: 'var(--nashira-surface)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
                      style={{
                        backgroundColor: 'var(--nashira-primary-container)',
                        color: 'var(--nashira-on-primary-container)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="font-semibold text-sm leading-snug">{item.title}</div>
                      <div className="text-xs leading-relaxed mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SCR-004 — Stage 3: Mandatory GPS Location & Notification Permissions Activation */}
        {stage === 3 && (
          <div className="space-y-4 w-full text-left">
            <div className="text-center space-y-1.5">
              <p
                className="text-xs font-semibold tracking-wide"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {isEn ? 'Required Permissions Setup' : isMs ? 'Kebenaran Wajib Aplikasi' : 'Aktivasi Izin Wajib Aplikasi'}
              </p>
              <h2 className="text-2xl font-bold tracking-tight" style={{ textWrap: 'balance' }}>
                {isEn
                  ? 'Enable Location & Notifications'
                  : isMs
                    ? 'Aktifkan Lokasi GPS & Notifikasi'
                    : 'Aktifkan Izin GPS & Notifikasi'}
              </h2>
              <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {isEn
                  ? 'NASHIRA needs GPS Location (for accurate prayer times & Qibla) and Notifications (for 10-minute prayer reminders, Adzan & wirid).'
                  : 'Agar jadwal sholat Kemenag RI, kompas kiblat, pengingat 10 menit sebelum sholat, adzan, dan wirid pagi-sore berjalan akurat, aktifkan kedua izin di bawah terlebih dahulu.'}
              </p>
            </div>

            {/* Permission Card 1: GPS Location */}
            <div
              className="rounded-3xl border p-4 space-y-3"
              style={{
                backgroundColor: gpsGranted
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface)',
                borderColor: gpsGranted
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: gpsGranted
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-surface-container)',
                    color: gpsGranted
                      ? 'var(--nashira-on-primary)'
                      : 'var(--nashira-primary)',
                  }}
                >
                  {gpsGranted ? <CheckCircle2 className="w-5 h-5" /> : <MapPin className="w-5 h-5" />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold">
                      {isEn ? '1. GPS Location Access' : '1. Izin Lokasi GPS'}
                    </div>
                    <span
                      className="text-[11px] font-bold"
                      style={{
                        color: gpsGranted
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-text-muted)',
                      }}
                    >
                      {gpsGranted
                        ? isEn
                          ? 'Active'
                          : 'Aktif'
                        : gpsStatus.state === 'locating'
                          ? isEn
                            ? 'Locating…'
                            : 'Mendeteksi…'
                          : isEn
                            ? 'Required'
                            : 'Wajib Aktif'}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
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
                  onClick={() => {
                    void onDetectGps?.();
                  }}
                  disabled={gpsStatus.state === 'locating'}
                  className="nashira-tap w-full min-h-[44px] px-4 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  {gpsStatus.state === 'locating' ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <MapPin className="w-4 h-4" />
                  )}
                  <span>
                    {locationPermission === 'denied' || gpsStatus.state === 'error'
                      ? isEn
                        ? 'Retry GPS Permission'
                        : 'Coba Aktifkan GPS Lagi'
                      : isEn
                        ? 'Enable GPS Location'
                        : 'Aktifkan Izin Lokasi (GPS)'}
                  </span>
                </button>
              )}
            </div>

            {/* Permission Card 2: Notifications */}
            <div
              className="rounded-3xl border p-4 space-y-3"
              style={{
                backgroundColor: notifGranted
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface)',
                borderColor: notifGranted
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-start gap-3">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: notifGranted
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-surface-container)',
                    color: notifGranted
                      ? 'var(--nashira-on-primary)'
                      : 'var(--nashira-primary)',
                  }}
                >
                  {notifGranted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : (
                    <BellRing className="w-5 h-5" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="text-sm font-bold">
                      {isEn ? '2. Notifications & Alerts' : '2. Izin Notifikasi Pengingat'}
                    </div>
                    <span
                      className="text-[11px] font-bold"
                      style={{
                        color: notifGranted
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-text-muted)',
                      }}
                    >
                      {notifGranted
                        ? isEn
                          ? 'Active'
                          : 'Aktif'
                        : requestingNotif
                          ? isEn
                            ? 'Requesting…'
                            : 'Meminta…'
                          : isEn
                            ? 'Required'
                            : 'Wajib Aktif'}
                    </span>
                  </div>
                  <p className="text-xs mt-0.5 leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                    {notificationPermission === 'denied'
                      ? isEn
                        ? 'Notification permission is blocked in system/browser settings. Please allow Notifications for NASHIRA and tap Retry below.'
                        : 'Izin notifikasi terblokir di pengaturan HP/browser. Izinkan Notifikasi untuk NASHIRA lalu ketuk tombol di bawah.'
                      : isEn
                        ? 'Sends 10-minute pre-prayer alerts, Adzan cues, and morning/evening wirid reminders.'
                        : 'Mengirim notifikasi HP pengingat 10 menit sebelum sholat, adzan tepat waktu, dan wirid pagi-sore.'}
                  </p>
                </div>
              </div>

              {!notifGranted && (
                <button
                  type="button"
                  onClick={() => {
                    void handleActivateNotifications();
                  }}
                  disabled={requestingNotif}
                  className="nashira-tap w-full min-h-[44px] px-4 rounded-2xl text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <BellRing className="w-4 h-4" />
                  <span>
                    {notificationPermission === 'denied'
                      ? isEn
                        ? 'Recheck Notification Permission'
                        : 'Periksa & Aktifkan Notifikasi'
                      : isEn
                        ? 'Enable Notifications'
                        : 'Aktifkan Izin Notifikasi'}
                  </span>
                </button>
              )}
            </div>

            {mandatory && !permissionsReady && (
              <div
                className="rounded-2xl border px-3.5 py-2.5 flex items-start gap-2 text-xs leading-relaxed"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text-muted)',
                }}
              >
                <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
                <span>
                  {isEn
                    ? 'Both GPS Location and Notification permissions must be enabled before entering Home.'
                    : 'Aktifkan izin Lokasi GPS dan Notifikasi terlebih dahulu untuk masuk ke Beranda NASHIRA.'}
                </span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Footer Controls */}
      <div className="relative z-10 px-6 pb-8 pt-3 max-w-xl mx-auto w-full space-y-3.5">
        <div className="flex items-center justify-center gap-2" aria-label="Indikator tahap pengenalan">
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
              className="h-2 rounded-full transition-all cursor-pointer"
              style={{
                width: stage === dot ? '24px' : '8px',
                backgroundColor: isSplash
                  ? stage === dot
                    ? modeTokens.primary
                    : modeTokens.outline
                  : stage === dot
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-outline)',
              }}
            />
          ))}
        </div>

        <div className="flex items-center gap-3">
          {isSplash ? (
            mandatory ? (
              <button
                type="button"
                onClick={() => {
                  setAutoActive(false);
                  setStage(1);
                }}
                className="flex-1 min-h-[48px] px-5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: modeTokens.primary,
                  color: modeTokens.onPrimary,
                }}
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
                  className="min-h-[48px] px-4 rounded-2xl text-sm font-medium border cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: modeTokens.surfaceContainer,
                    borderColor: modeTokens.outline,
                    color: modeTokens.text,
                  }}
                >
                  {copy.viewIntro}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAutoActive(false);
                    onComplete();
                  }}
                  className="flex-1 min-h-[48px] px-5 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                  style={{
                    backgroundColor: modeTokens.primary,
                    color: modeTokens.onPrimary,
                  }}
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
                className="min-h-[48px] px-5 rounded-2xl border text-sm font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text)',
                }}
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
                className="flex-1 min-h-[48px] px-6 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                <span>{stage < 3 ? copy.next : copy.startApp}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

function getPaletteDisplayLabel(id: ThemePaletteId): string {
  return PALETTE_LIST.find((p) => p.id === id)?.label ?? id;
}
