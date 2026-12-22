import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Languages, Play, Subtitles, X } from 'lucide-react';
import {
  dismissGlobalPlayback,
  getGlobalPlaybackSnapshot,
  subscribeGlobalPlayback,
  triggerGlobalClearError,
  triggerGlobalIdlePlay,
  triggerGlobalPlaybackJump,
  triggerGlobalPlaybackToggle,
  triggerGlobalRetryAudio,
  type GlobalPlaybackSnapshot,
} from '../services/recitationPlayer';
import {
  subscribeAudioWaveform,
  type AudioWaveformSample,
} from '../services/audioAnalyser';
import { DynamicAudioMiniCapsule } from './DynamicAudioMiniCapsule';

export type MiniPlayerBehavior = 'playing-only' | 'always-active' | 'off';
export type AudioOverlayMode = 'none' | 'morphing-pill' | 'mini-capsule';

export interface ResolveAudioOverlayParams {
  isSurahReaderRoute: boolean;
  fullscreen: boolean;
  showSurahAudioPill: boolean;
  miniPlayerBehavior: MiniPlayerBehavior;
  hasActiveAudio: boolean;
  isPlaying: boolean;
  isDismissed: boolean;
  pillExpanded: boolean;
  active: boolean;
}

/**
 * Pure mutual-exclusion resolver ensuring Morphing 3-Orb Pill and Mini Player Capsule
 * NEVER render simultaneously under any route, playback, or fullscreen combination.
 */
export function resolveAudioOverlayMode(params: ResolveAudioOverlayParams): AudioOverlayMode {
  if (params.isDismissed) {
    return 'none';
  }

  // Morphing 3-Orb Pill ONLY renders on active Surat Yasin or Al-Qur'an reader in normal mode.
  if (params.isSurahReaderRoute && !params.fullscreen) {
    return params.showSurahAudioPill ? 'morphing-pill' : 'none';
  }

  // Outside Yasin/Al-Qur'an OR inside Fullscreen mode: Mini Player Capsule only.
  if (params.miniPlayerBehavior === 'off') {
    return 'none';
  }

  if (params.isSurahReaderRoute && params.fullscreen) {
    return params.hasActiveAudio || params.pillExpanded ? 'mini-capsule' : 'none';
  }

  if (!params.active || !params.hasActiveAudio) {
    return 'none';
  }

  if (params.miniPlayerBehavior === 'always-active') {
    return 'mini-capsule';
  }

  // Default: 'playing-only' (auto-hide when paused or unplayed outside surah reader pages)
  return params.isPlaying ? 'mini-capsule' : 'none';
}

const WAVE_5_BARS = [
  { height: 11, duration: '0.78s', delay: '0s', idleScale: 0.25 },
  { height: 19, duration: '0.62s', delay: '0.12s', idleScale: 0.25 },
  { height: 22, duration: '0.86s', delay: '0.24s', idleScale: 0.25 },
  { height: 17, duration: '0.68s', delay: '0.08s', idleScale: 0.25 },
  { height: 12, duration: '0.82s', delay: '0.18s', idleScale: 0.25 },
] as const;

export interface GlobalMiniAudioBarProps {
  /** True ONLY when user is actively viewing Surat Yasin or Al-Qur'an Surah/Juz reader */
  isSurahReaderRoute?: boolean;
  /** True when reading fullscreen mode is active */
  fullscreen?: boolean;
  /** Manual toggle: show/hide Morphing Audio Pill on Yasin & Al-Qur'an pages */
  showSurahAudioPill?: boolean;
  /** Manual behavior selector for Mini Player outside reading pages */
  miniPlayerBehavior?: MiniPlayerBehavior;
  /** Manual toggle: real-time audio-reactive waveform */
  dynamicWaveformEnabled?: boolean;
  /** Current Latin transliteration visibility state */
  showLatin?: boolean;
  /** Current translation visibility state */
  showTranslation?: boolean;
  /** Toggle Latin transliteration live from Morphing Pill */
  onToggleLatin?: () => void;
  /** Toggle translation live from Morphing Pill */
  onToggleTranslation?: () => void;
  /** Backward-compatible hidden prop (e.g., if caller wants to force-suppress overlay) */
  hidden?: boolean;
  onNavigateToPlayer?: (routeTarget: string) => void;
}

/**
 * Single Global Audio Overlay Host mounted once at App root (outside hidden tab containers).
 * Enforces strict `if / else if` mutual exclusion between Morphing 3-Orb Pill and Mini Player Capsule.
 */
export function GlobalMiniAudioBar({
  isSurahReaderRoute = false,
  fullscreen = false,
  showSurahAudioPill = true,
  miniPlayerBehavior = 'playing-only',
  dynamicWaveformEnabled = true,
  showLatin = true,
  showTranslation = true,
  onToggleLatin,
  onToggleTranslation,
  hidden = false,
  onNavigateToPlayer,
}: GlobalMiniAudioBarProps) {
  const [snap, setSnap] = useState<GlobalPlaybackSnapshot>(() => getGlobalPlaybackSnapshot());
  const [wave5, setWave5] = useState<AudioWaveformSample>({
    levels: [0.2, 0.2, 0.2, 0.2, 0.2],
    hasLiveEnergy: false,
  });
  const [wave4, setWave4] = useState<AudioWaveformSample>({
    levels: [0.2, 0.2, 0.2, 0.2],
    hasLiveEnergy: false,
  });

  useEffect(() => {
    setSnap(getGlobalPlaybackSnapshot());
    return subscribeGlobalPlayback(setSnap);
  }, []);

  const overlayMode = hidden
    ? 'none'
    : resolveAudioOverlayMode({
        isSurahReaderRoute,
        fullscreen,
        showSurahAudioPill,
        miniPlayerBehavior,
        hasActiveAudio: snap.hasActiveAudio,
        isPlaying: snap.isPlaying,
        isDismissed: snap.isDismissed,
        pillExpanded: snap.pillExpanded,
        active: snap.active,
      });

  useEffect(() => {
    if (overlayMode === 'none' || !snap.isPlaying || !dynamicWaveformEnabled) {
      return;
    }
    if (overlayMode === 'morphing-pill') {
      return subscribeAudioWaveform(5, setWave5);
    }
    return subscribeAudioWaveform(4, setWave4);
  }, [dynamicWaveformEnabled, overlayMode, snap.isPlaying]);

  if (typeof document === 'undefined' || overlayMode === 'none') {
    return null;
  }

  const bottomClass = fullscreen
    ? 'bottom-[calc(20px+env(safe-area-inset-bottom,0px))]'
    : 'bottom-[calc(74px+env(safe-area-inset-bottom,0px))] md:bottom-6';

  if (overlayMode === 'morphing-pill') {
    const showExpanded = snap.pillExpanded || snap.hasActiveAudio;
    const progressPct = Math.max(0, Math.min(100, (snap.progressRatio || 0) * 100));
    const formattedSec = `${String(Math.floor(snap.elapsedSec ?? 0)).padStart(2, '0')}s`;
    const useLiveLevels = snap.isPlaying && dynamicWaveformEnabled && wave5.hasLiveEnergy;
    const useFallbackCss = snap.isPlaying && dynamicWaveformEnabled && !useLiveLevels;

    return createPortal(
      <div
        data-floating-audio-pill="true"
        data-audio-pill-state={showExpanded ? 'expanded' : 'collapsed'}
        className={`fixed left-1/2 -translate-x-1/2 z-40 ${bottomClass} flex flex-col items-center gap-2 pointer-events-none`}
      >
        {snap.errorMessage && (
          <div
            role="status"
            className="pointer-events-auto flex items-center gap-2 px-3 py-1.5 rounded-2xl border backdrop-blur-xl text-[11px] font-medium max-w-[calc(100vw-32px)] sm:max-w-sm"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--nashira-surface-high) 96%, transparent)',
              borderColor: 'var(--nashira-primary)',
              boxShadow: 'var(--nashira-elevation-3)',
              color: 'var(--nashira-text)',
            }}
          >
            <span className="flex-1 leading-snug">{snap.errorMessage}</span>
            <button
              type="button"
              onClick={triggerGlobalRetryAudio}
              className="px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 cursor-pointer nashira-tap"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={triggerGlobalClearError}
              aria-label="Tutup pesan audio"
              className="w-5 h-5 rounded-full flex items-center justify-center shrink-0 cursor-pointer"
              style={{ color: 'var(--nashira-text-muted)' }}
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {!showExpanded ? (
          /* Collapsed (Idle): Compact 40×40 px solid accent circle with proportional Play icon */
          <button
            type="button"
            data-audio-pill-trigger="true"
            onClick={triggerGlobalIdlePlay}
            aria-label="Putar audio murottal"
            title="Putar audio murottal"
            className="pointer-events-auto nashira-tap nashira-audio-orb-enter w-[40px] h-[40px] rounded-full flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
              boxShadow:
                '0 5px 18px color-mix(in srgb, var(--nashira-primary) 40%, transparent), var(--nashira-elevation-3)',
            }}
          >
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </button>
        ) : (
          /* Expanded (Active): 3 separated elements + small close × button */
          <div
            role="region"
            aria-label="Kontrol audio dan subtitle"
            className="pointer-events-auto h-[48px] flex items-center gap-2 nashira-audio-pill-expand"
          >
            {/* Left (48×48 px rounded-full): Subtitle Latin toggle */}
            <button
              type="button"
              data-yasin-toggle-subtitle="true"
              aria-pressed={showLatin}
              aria-label={showLatin ? 'Sembunyikan subtitle Latin' : 'Tampilkan subtitle Latin'}
              title={showLatin ? 'Subtitle Latin: Aktif' : 'Subtitle Latin: Nonaktif'}
              onClick={onToggleLatin}
              className="nashira-tap w-[48px] h-[48px] rounded-full border flex items-center justify-center cursor-pointer backdrop-blur-xl"
              style={{
                backgroundColor: showLatin
                  ? 'var(--nashira-primary)'
                  : 'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface)) 92%, transparent)',
                borderColor: showLatin
                  ? 'var(--nashira-primary)'
                  : 'color-mix(in srgb, var(--nashira-outline) 78%, transparent)',
                color: showLatin
                  ? 'var(--nashira-on-primary)'
                  : 'var(--nashira-text-muted)',
                boxShadow: showLatin
                  ? '0 4px 16px color-mix(in srgb, var(--nashira-primary) 36%, transparent), var(--nashira-elevation-2)'
                  : 'var(--nashira-elevation-2)',
                transition:
                  'background-color 220ms ease, border-color 220ms ease, color 220ms ease, box-shadow 220ms ease, transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <Subtitles className="w-[19px] h-[19px]" />
            </button>

            {/* Center (112×48 px capsule): Outer SVG progress ring + 5-bar real-time waveform / paused Play+timer */}
            <button
              type="button"
              data-audio-pill-center="true"
              data-waveform-source={useLiveLevels ? 'analyser' : useFallbackCss ? 'fallback' : 'idle'}
              onClick={triggerGlobalPlaybackToggle}
              aria-label={snap.isPlaying ? 'Jeda audio' : 'Putar audio'}
              className="nashira-tap relative w-[112px] h-[48px] rounded-full flex items-center justify-center cursor-pointer backdrop-blur-xl overflow-hidden"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface)) 95%, transparent)',
                boxShadow: 'var(--nashira-elevation-3)',
              }}
            >
              <svg
                aria-hidden="true"
                viewBox="0 0 112 48"
                className="absolute inset-0 w-full h-full pointer-events-none"
              >
                <rect
                  x="1.5"
                  y="1.5"
                  width="109"
                  height="45"
                  rx="22.5"
                  ry="22.5"
                  fill="none"
                  stroke="color-mix(in srgb, var(--nashira-outline) 65%, transparent)"
                  strokeWidth="2.5"
                />
                <rect
                  x="1.5"
                  y="1.5"
                  width="109"
                  height="45"
                  rx="22.5"
                  ry="22.5"
                  pathLength="100"
                  fill="none"
                  stroke="var(--nashira-primary)"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeDasharray="100"
                  strokeDashoffset={100 - progressPct}
                  style={{ transition: 'stroke-dashoffset 140ms linear' }}
                />
              </svg>

              {/* Playing: 5-bar real-time audio-reactive waveform */}
              <span
                aria-hidden={!snap.isPlaying}
                className={`absolute inset-0 flex items-center justify-center gap-[4px] transition-all duration-200 ${
                  snap.isPlaying ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
                }`}
              >
                {WAVE_5_BARS.map((bar, i) => {
                  const liveScale = useLiveLevels
                    ? Math.max(0.2, Math.min(1, wave5.levels[i] ?? 0.2))
                    : undefined;
                  return (
                    <span
                      key={i}
                      className={`w-[3.5px] rounded-full ${useFallbackCss ? 'nashira-wave-bar' : ''}`}
                      style={{
                        height: `${bar.height}px`,
                        backgroundColor: 'var(--nashira-primary)',
                        animationDuration: useFallbackCss ? bar.duration : undefined,
                        animationDelay: useFallbackCss ? bar.delay : undefined,
                        transform: useLiveLevels
                          ? `scaleY(${liveScale})`
                          : useFallbackCss
                            ? undefined
                            : `scaleY(${bar.idleScale})`,
                        transition: useLiveLevels ? 'transform 70ms linear' : 'transform 220ms ease',
                      }}
                    />
                  );
                })}
              </span>

              {/* Paused: smooth morph to Play icon + compact timer (e.g. 04s) */}
              <span
                aria-hidden={snap.isPlaying}
                className={`absolute inset-0 flex items-center justify-center gap-1.5 transition-all duration-200 ${
                  !snap.isPlaying ? 'opacity-100 scale-100' : 'opacity-0 scale-75 pointer-events-none'
                }`}
                style={{ color: 'var(--nashira-primary)' }}
              >
                <Play className="w-4 h-4 fill-current" />
                <span
                  className="text-[12.5px] font-bold tabular-nums tracking-tight"
                  style={{ color: 'var(--nashira-text)' }}
                >
                  {formattedSec}
                </span>
              </span>
            </button>

            {/* Right (48×48 px rounded-full): Arti / Terjemahan toggle */}
            <button
              type="button"
              data-yasin-toggle-translation="true"
              aria-pressed={showTranslation}
              aria-label={showTranslation ? 'Sembunyikan terjemahan' : 'Tampilkan terjemahan'}
              title={showTranslation ? 'Arti / Terjemahan: Aktif' : 'Arti / Terjemahan: Nonaktif'}
              onClick={onToggleTranslation}
              className="nashira-tap w-[48px] h-[48px] rounded-full border flex items-center justify-center cursor-pointer backdrop-blur-xl"
              style={{
                backgroundColor: showTranslation
                  ? 'var(--nashira-primary)'
                  : 'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface)) 92%, transparent)',
                borderColor: showTranslation
                  ? 'var(--nashira-primary)'
                  : 'color-mix(in srgb, var(--nashira-outline) 78%, transparent)',
                color: showTranslation
                  ? 'var(--nashira-on-primary)'
                  : 'var(--nashira-text-muted)',
                boxShadow: showTranslation
                  ? '0 4px 16px color-mix(in srgb, var(--nashira-primary) 36%, transparent), var(--nashira-elevation-2)'
                  : 'var(--nashira-elevation-2)',
                transition:
                  'background-color 220ms ease, border-color 220ms ease, color 220ms ease, box-shadow 220ms ease, transform 240ms cubic-bezier(0.34, 1.56, 0.64, 1)',
              }}
            >
              <Languages className="w-[19px] h-[19px]" />
            </button>

            {/* Far Right (34×34 px rounded-full): Close × to stop & dismiss immediately across all pages */}
            <button
              type="button"
              data-audio-pill-close="true"
              onClick={dismissGlobalPlayback}
              aria-label="Hentikan dan tutup pemutar audio"
              title="Tutup pemutar"
              className="nashira-tap w-[34px] h-[34px] rounded-full border flex items-center justify-center cursor-pointer backdrop-blur-xl"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface)) 92%, transparent)',
                borderColor: 'color-mix(in srgb, var(--nashira-outline) 78%, transparent)',
                color: 'var(--nashira-text-muted)',
                boxShadow: 'var(--nashira-elevation-2)',
              }}
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>,
      document.body
    );
  }

  // Else: Mini Player Capsule (outside Yasin/Al-Qur'an OR inside Fullscreen mode)
  return (
    <DynamicAudioMiniCapsule
      title={snap.title || 'Murottal Al-Qur’an'}
      qariName={snap.qariName || 'Qari Terpilih'}
      progressRatio={snap.progressRatio || 0}
      isPlaying={snap.isPlaying}
      barLevels={wave4.levels}
      hasLiveEnergy={wave4.hasLiveEnergy}
      dynamicWaveformEnabled={dynamicWaveformEnabled}
      fullscreenOffset={fullscreen}
      ariaLabel={fullscreen ? 'Pemutar audio mode layar penuh' : 'Pemutar audio aktif'}
      onJumpToPlayer={() => {
        triggerGlobalPlaybackJump();
        if (!isSurahReaderRoute) {
          onNavigateToPlayer?.(snap.routeTarget);
        }
      }}
      onTogglePlay={() => {
        triggerGlobalPlaybackToggle();
      }}
      onClose={() => {
        dismissGlobalPlayback();
      }}
    />
  );
}
