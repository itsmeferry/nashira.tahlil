import type { CSSProperties } from 'react';
import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  CalendarClock,
  Check,
  ChevronDown,
  ChevronRight,
  Compass,
  Layers,
  Sparkles,
  WifiOff,
  X,
} from 'lucide-react';
import { NASHIRA_VERSION, type ThemePaletteId } from '../../shared/domain/models';
import {
  PRIMARY_LANGUAGES,
  getLanguageOption,
  getOnboardingLocaleStrings,
  type AppLanguageCode,
} from '../data/languages';
import { getPaletteScheme } from '../design-system/tokens';
import { Android17ProgressBar } from './Android17Controls';

export type IntroStage = 0 | 1 | 2 | 3; // 0 = SCR-001 Splash, 1..3 = SCR-002..004 Onboarding

interface SplashAndOnboardingModalProps {
  initialStage?: IntroStage;
  autoAdvanceSplash?: boolean;
  palette?: ThemePaletteId;
  resolvedDark?: boolean;
  language: AppLanguageCode;
  onChangeLanguage: (code: AppLanguageCode) => void;
  onComplete: () => void;
}

export function SplashAndOnboardingModal({
  initialStage = 0,
  autoAdvanceSplash = false,
  palette = 'nashira-green',
  resolvedDark = false,
  language,
  onChangeLanguage,
  onComplete,
}: SplashAndOnboardingModalProps) {
  const [stage, setStage] = useState<IntroStage>(initialStage);
  const [autoActive, setAutoActive] = useState<boolean>(
    autoAdvanceSplash && initialStage === 0
  );
  const [langMenuOpen, setLangMenuOpen] = useState(false);

  useEffect(() => {
    if (!autoActive || stage !== 0) return;
    const timer = window.setTimeout(() => {
      onComplete();
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [autoActive, stage, onComplete]);

  useEffect(() => {
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        if (langMenuOpen) {
          setLangMenuOpen(false);
        } else if (stage > 0) {
          setStage((stage - 1) as IntroStage);
        } else {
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
      } else {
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
  }, [langMenuOpen, stage, onComplete]);

  const isSplash = stage === 0;
  const copy = getOnboardingLocaleStrings(language);
  const activeLangMeta = getLanguageOption(
    language === 'EN' || language === 'MS' ? language : 'ID'
  );
  const scheme = getPaletteScheme(palette);
  const modeKey: 'light' | 'dark' = resolvedDark ? 'dark' : 'light';
  const modeTokens = scheme[modeKey];
  const dynamicIconSrc = `/assets/dynamic/${palette}/${modeKey}/ic_launcher_foreground.png`;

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

      {/* Top Bar: 3 Primary Language Switcher (ID / EN / MS) on Onboarding + Skip */}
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
      </div>

      {/* Center Content */}
      <div className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-8 text-center max-w-lg mx-auto w-full">
        {/* SCR-001 — Official 3D N-Ribbon Camera Emerge Splash Screen */}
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

        {/* SCR-002 — Onboarding 1: Daily Islamic Companion */}
        {stage === 1 && (
          <div className="space-y-5 w-full">
            <img
              src={dynamicIconSrc}
              onError={(ev) => {
                ev.currentTarget.src = '/nashira-icon-transparent.png';
              }}
              alt="NASHIRA"
              className="w-28 h-28 mx-auto object-contain drop-shadow-md"
            />
            <div className="space-y-2">
              <p
                className="text-xs font-semibold tracking-wide"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {copy.stage1Eyebrow}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight" style={{ textWrap: 'balance' }}>
                {copy.stage1Title}
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {copy.stage1Body}
              </p>
            </div>
            <div
              className="rounded-2xl border px-4 py-3.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              {copy.stage1Tip}
            </div>
          </div>
        )}

        {/* SCR-003 — Onboarding 2: Islamic Companion Product Scope */}
        {stage === 2 && (
          <div className="space-y-5 w-full text-left">
            <div className="text-center space-y-1.5">
              <p
                className="text-xs font-semibold tracking-wide"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {copy.stage2Eyebrow}
              </p>
              <h2 className="text-2xl font-bold tracking-tight" style={{ textWrap: 'balance' }}>
                {copy.stage2Title}
              </h2>
              <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
                {copy.stage2Body}
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                {
                  title: 'Al-Qur’an & Bacaan Islami',
                  desc: 'Al-Qur’an 30 juz, Yasin, Tahlil, Doa harian, Dzikir pagi-petang, & Asmaul Husna.',
                  icon: BookOpen,
                },
                {
                  title: 'Sholat, Kiblat & Tasbih',
                  desc: 'Jadwal sholat Kemenag RI, suara Adzan, kompas arah kiblat, dan tasbih digital.',
                  icon: CalendarClock,
                },
                {
                  title: 'Mode Komunitas Opsional',
                  desc: 'Ruang majelis, jadwal kegiatan bersama, penugasan 4 peran, dan rotasi petugas adil.',
                  icon: Compass,
                },
                {
                  title: 'Personal & Cache Luring',
                  desc: 'Markah ayat, 12 bahasa, 9 palet Material You, IndexedDB cache, dan cadangan JSON.',
                  icon: Bookmark,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="rounded-2xl border p-4 flex items-start gap-3"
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
                      <div className="font-semibold text-sm">{item.title}</div>
                      <div className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                        {item.desc}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* SCR-004 — Onboarding 3: Reading Comfort & Offline Readiness */}
        {stage === 3 && (
          <div className="space-y-5 w-full">
            <div className="flex items-center justify-center gap-3">
              <div
                className="w-16 h-16 rounded-3xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Layers className="w-8 h-8" />
              </div>
              <div
                className="w-16 h-16 rounded-3xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--nashira-secondary-container)',
                  color: 'var(--nashira-on-secondary-container)',
                }}
              >
                <WifiOff className="w-8 h-8" />
              </div>
              <div
                className="w-16 h-16 rounded-3xl flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Sparkles className="w-8 h-8" />
              </div>
            </div>
            <div className="space-y-2">
              <p
                className="text-xs font-semibold tracking-wide"
                style={{ color: 'var(--nashira-primary)' }}
              >
                {copy.stage3Eyebrow}
              </p>
              <h2 className="text-2xl font-bold tracking-tight" style={{ textWrap: 'balance' }}>
                {copy.stage3Title}
              </h2>
              <p className="text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                {copy.stage3Body}
              </p>
            </div>
            <div
              className="rounded-2xl border px-4 py-3.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text-muted)',
              }}
            >
              {copy.stage3Tip}
            </div>
          </div>
        )}
      </div>

      {/* Bottom Footer Controls */}
      <div className="relative z-10 px-6 pb-8 pt-4 max-w-lg mx-auto w-full space-y-4">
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
                onClick={() => {
                  setLangMenuOpen(false);
                  if (stage < 3) {
                    setStage((stage + 1) as IntroStage);
                  } else {
                    onComplete();
                  }
                }}
                className="flex-1 min-h-[48px] px-6 rounded-2xl text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                <span>
                  {stage < 3 ? copy.next : copy.startApp}
                </span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
