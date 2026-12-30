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
              backgroundColor: 'rgba(var(--nashira-surface-high-r), var(--nashira-surface-high-g), var(--nashira-surface-high-b), 0.96)',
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
                '0 5px 18px rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.4), var(--nashira-elevation-3)',
            }}
          >
            <Play className="w-4 h-4 fill-current ml-0.5" />
          </button>
        ) : (
          /* Expanded (Active): Compact top-center × close button above 3 slim borderless centered controls */
          <div
            role="region"
            aria-label="Kontrol audio dan subtitle"
            className="pointer-events-auto relative flex flex-col items-center gap-1.5 nashira-audio-pill-expand"
          >
            {/* Top-Center (26×26 px rounded-full): Compact floating Close × button */}
            <button
              type="button"
              data-audio-pill-close="true"
              onClick={dismissGlobalPlayback}
              aria-label="Hentikan dan tutup pemutar audio"
              title="Tutup pemutar"
              className="nashira-tap w-[26px] h-[26px] rounded-full border-0 flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: 'var(--surface-2, var(--nashira-surface-container-high, var(--nashira-surface)))',
                color: 'var(--text-secondary, var(--nashira-text-muted))',
                boxShadow: 'var(--good-shadow-sm)',
                border: 'none',
              }}
            >
              <X className="w-3.5 h-3.5" strokeWidth={2.2} />
            </button>

            <div className="h-[44px] flex items-center justify-center gap-1.5">
              {/* Left (44×44 px rounded-full): Subtitle Latin toggle */}
              <button
                type="button"
                data-yasin-toggle-subtitle="true"
                aria-pressed={showLatin}
                aria-label={showLatin ? 'Sembunyikan subtitle Latin' : 'Tampilkan subtitle Latin'}
                title={showLatin ? 'Subtitle Latin: Aktif' : 'Subtitle Latin: Nonaktif'}
                onClick={onToggleLatin}
                className="nashira-tap w-[44px] h-[44px] rounded-full border-0 flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: showLatin
                    ? 'var(--nashira-primary)'
                    : 'var(--surface-1, var(--nashira-surface-container-high, var(--nashira-surface)))',
                  color: showLatin
                    ? 'var(--nashira-on-primary)'
                    : 'var(--nashira-text-muted)',
                  boxShadow: 'var(--good-shadow-sm)',
                  border: 'none',
                  transition: 'background-color 200ms ease, color 200ms ease, transform 180ms cubic-bezier(0.2, 0, 0, 1)',
                }}
              >
                <Subtitles className="w-[18px] h-[18px]" />
              </button>

              {/* Center (104×44 px capsule): Outer SVG progress ring + 5-bar real-time waveform / paused Play+timer */}
              <button
                type="button"
                data-audio-pill-center="true"
                data-waveform-source={useLiveLevels ? 'analyser' : useFallbackCss ? 'fallback' : 'idle'}
                onClick={triggerGlobalPlaybackToggle}
                aria-label={snap.isPlaying ? 'Jeda audio' : 'Putar audio'}
                className="nashira-tap relative w-[104px] h-[44px] rounded-full border-0 flex items-center justify-center cursor-pointer overflow-hidden"
                style={{
                  backgroundColor: 'var(--surface-1, var(--nashira-surface-container-high, var(--nashira-surface)))',
                  boxShadow: 'var(--good-shadow-md)',
                  border: 'none',
                }}
              >
                <svg
                  aria-hidden="true"
                  viewBox="0 0 104 44"
                  className="absolute inset-0 w-full h-full pointer-events-none"
                >
                  <rect
                    x="1.5"
                    y="1.5"
                    width="101"
                    height="41"
                    rx="20.5"
                    ry="20.5"
                    fill="none"
                    stroke="rgba(var(--nashira-text-muted-r), var(--nashira-text-muted-g), var(--nashira-text-muted-b), 0.22)"
                    strokeWidth="2.2"
                  />
                  <rect
                    x="1.5"
                    y="1.5"
                    width="101"
                    height="41"
                    rx="20.5"
                    ry="20.5"
                    pathLength="100"
                    fill="none"
                    stroke="var(--nashira-primary)"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeDasharray="100"
                    strokeDashoffset={100 - progressPct}
                    style={{ transition: 'stroke-dashoffset 80ms linear' }}
                  />
                </svg>

                {/* Playing: 5-bar real-time audio-reactive waveform */}
                <span
                  aria-hidden={!snap.isPlaying}
                  className={`absolute inset-0 flex items-center justify-center gap-[3.5px] transition-all duration-200 ${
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
                        className={`w-[3px] rounded-full ${useFallbackCss ? 'nashira-wave-bar' : ''}`}
                        style={{
                          height: `${Math.round(bar.height * 0.88)}px`,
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
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span
                    className="text-[12px] font-bold tabular-nums tracking-tight"
                    style={{ color: 'var(--nashira-text)' }}
                  >
                    {formattedSec}
                  </span>
                </span>
              </button>

              {/* Right (44×44 px rounded-full): Arti / Terjemahan toggle */}
              <button
                type="button"
                data-yasin-toggle-translation="true"
                aria-pressed={showTranslation}
                aria-label={showTranslation ? 'Sembunyikan terjemahan' : 'Tampilkan terjemahan'}
                title={showTranslation ? 'Arti / Terjemahan: Aktif' : 'Arti / Terjemahan: Nonaktif'}
                onClick={onToggleTranslation}
                className="nashira-tap w-[44px] h-[44px] rounded-full border-0 flex items-center justify-center cursor-pointer"
                style={{
                  backgroundColor: showTranslation
                    ? 'var(--nashira-primary)'
                    : 'var(--surface-1, var(--nashira-surface-container-high, var(--nashira-surface)))',
                  color: showTranslation
                    ? 'var(--nashira-on-primary)'
                    : 'var(--nashira-text-muted)',
                  boxShadow: 'var(--good-shadow-sm)',
                  border: 'none',
                  transition: 'background-color 200ms ease, color 200ms ease, transform 180ms cubic-bezier(0.2, 0, 0, 1)',
                }}
              >
                <Languages className="w-[18px] h-[18px]" />
              </button>
            </div>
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
