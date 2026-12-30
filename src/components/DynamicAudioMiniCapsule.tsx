import { createPortal } from 'react-dom';
import { Pause, Play, X } from 'lucide-react';

export interface DynamicAudioMiniCapsuleProps {
  /** Short title shown in the capsule, e.g. "QS. Yasin · Ayat 2" */
  title: string;
  /** Qari subtitle line (auto-hidden cleanly when paused) */
  qariName: string;
  /** Live playback progress between 0 and 1 */
  progressRatio: number;
  /** Whether audio is actively playing (true = 326px wide, false = 214px compact) */
  isPlaying: boolean;
  /** Normalized real-time Web Audio API levels (0.18..1.0) for 4 bars */
  barLevels?: number[];
  /** True when AnalyserNode receives non-zero audio data */
  hasLiveEnergy?: boolean;
  /** Respect user preference "Gelombang Suara Dinamis" */
  dynamicWaveformEnabled?: boolean;
  /** Use fullscreen bottom offset (20px) instead of navbar-cleared offset (74px) */
  fullscreenOffset?: boolean;
  /** Accessible label */
  ariaLabel?: string;
  /** Tap left waveform orb or text area to jump back to active verse/reader */
  onJumpToPlayer?: () => void;
  /** Tap circular Play/Pause button */
  onTogglePlay: () => void;
  /** Tap close (×) button to pause/stop and dismiss */
  onClose: () => void;
}

const WAVE_4_BARS = [
  { height: 14, duration: '0.78s', delay: '0s', idleScale: 0.42 },
  { height: 18, duration: '0.64s', delay: '0.14s', idleScale: 0.68 },
  { height: 16, duration: '0.86s', delay: '0.28s', idleScale: 0.52 },
  { height: 12, duration: '0.72s', delay: '0.08s', idleScale: 0.36 },
] as const;

/**
 * Dynamic Slim Mini Player Capsule shared across GlobalMiniAudioBar and fullscreen mode.
 * Always portaled into `document.body` so `position: fixed` never drifts during scroll.
 */
export function DynamicAudioMiniCapsule({
  title,
  qariName,
  progressRatio,
  isPlaying,
  barLevels,
  hasLiveEnergy = false,
  dynamicWaveformEnabled = true,
  fullscreenOffset = false,
  ariaLabel = 'Pemutar audio aktif',
  onJumpToPlayer,
  onTogglePlay,
  onClose,
}: DynamicAudioMiniCapsuleProps) {
  if (typeof document === 'undefined') {
    return null;
  }

  const clamped = Math.max(0, Math.min(1, progressRatio || 0));
  const ringRadius = 16;
  const circumference = 2 * Math.PI * ringRadius;
  const strokeDashoffset = circumference * (1 - clamped);
  const compactQari = (qariName || 'Qari Terpilih').replace(/^Syekh\s+/i, '');
  const useLiveLevels = isPlaying && dynamicWaveformEnabled && hasLiveEnergy && (barLevels?.length ?? 0) >= 4;
  const useFallbackCss = isPlaying && dynamicWaveformEnabled && !useLiveLevels;

  const bottomClass = fullscreenOffset
    ? 'bottom-[calc(20px+env(safe-area-inset-bottom,0px))]'
    : 'bottom-[calc(74px+env(safe-area-inset-bottom,0px))] md:bottom-6';

  return createPortal(
    <div
      role="region"
      aria-label={ariaLabel}
      data-dynamic-mini-player="true"
      data-mini-player-state={isPlaying ? 'playing' : 'paused'}
      data-mini-player-mode={fullscreenOffset ? 'fullscreen' : 'normal'}
      data-waveform-source={useLiveLevels ? 'analyser' : useFallbackCss ? 'fallback' : 'idle'}
      className={`fixed left-1/2 -translate-x-1/2 z-40 ${bottomClass} h-[48px] max-w-[calc(100vw-32px)] rounded-full border backdrop-blur-xl flex items-center pl-1.5 pr-2 gap-2 overflow-hidden nashira-audio-spring nashira-audio-pill-expand`}
      style={{
        width: isPlaying ? '326px' : '214px',
        transition:
          'width 360ms cubic-bezier(0.34, 1.56, 0.64, 1), border-color 220ms ease, box-shadow 220ms ease',
        backgroundColor:
          'rgba(var(--nashira-surface-r), var(--nashira-surface-g), var(--nashira-surface-b), 0.94)',
        borderColor: isPlaying
          ? 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.52)'
          : 'rgba(0, 0, 0, 0)',
        boxShadow: 'var(--nashira-elevation-3)',
      }}
    >
      {/* Left: 36×36 px circular progress ring wrapping 4-bar audio-reactive waveform */}
      <button
        type="button"
        onClick={onJumpToPlayer}
        aria-label="Kembali ke halaman bacaan aktif"
        className="nashira-tap relative w-[36px] h-[36px] rounded-full flex items-center justify-center shrink-0 cursor-pointer"
        style={{
          backgroundColor: 'var(--nashira-primary-container)',
          color: 'var(--nashira-primary)',
        }}
      >
        <svg
          aria-hidden="true"
          viewBox="0 0 36 36"
          className="absolute inset-0 w-full h-full -rotate-90 pointer-events-none"
        >
          <circle
            cx="18"
            cy="18"
            r={ringRadius}
            fill="none"
            stroke="rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.22)"
            strokeWidth="2.5"
          />
          <circle
            cx="18"
            cy="18"
            r={ringRadius}
            fill="none"
            stroke="var(--nashira-primary)"
            strokeWidth="2.5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            style={{ transition: 'stroke-dashoffset 140ms linear' }}
          />
        </svg>

        <span
          aria-hidden="true"
          className="relative z-10 flex items-center justify-center gap-[2.5px] h-[18px]"
        >
          {WAVE_4_BARS.map((bar, idx) => {
            const liveScale = useLiveLevels ? Math.max(0.2, Math.min(1, barLevels?.[idx] ?? 0.2)) : undefined;
            return (
              <span
                key={idx}
                className={`w-[3px] rounded-full ${useFallbackCss ? 'nashira-wave-bar' : ''}`}
                style={{
                  height: `${bar.height}px`,
                  backgroundColor: 'var(--nashira-primary)',
                  animationDuration: useFallbackCss ? bar.duration : undefined,
                  animationDelay: useFallbackCss ? bar.delay : undefined,
                  transform: useLiveLevels
                    ? `scaleY(${liveScale})`
                    : useFallbackCss
                      ? undefined
                      : `scaleY(${isPlaying ? bar.idleScale : 0.26})`,
                  opacity: isPlaying ? 1 : 0.65,
                  transition: useLiveLevels ? 'transform 70ms linear' : 'transform 220ms ease, opacity 220ms ease',
                }}
              />
            );
          })}
        </span>
      </button>

      {/* Center: short title + Qari subtitle (Qari hides smoothly when paused) */}
      <button
        type="button"
        onClick={onJumpToPlayer}
        className="flex-1 min-w-0 text-left cursor-pointer py-0.5"
      >
        <div
          className="text-[12px] font-bold leading-tight truncate"
          style={{ color: 'var(--nashira-text)' }}
        >
          {title || 'QS. Yasin'}
        </div>
        <div
          className="text-[10.5px] leading-tight truncate transition-all duration-200"
          style={{
            color: 'var(--nashira-text-muted)',
            maxHeight: isPlaying ? '14px' : '0px',
            opacity: isPlaying ? 1 : 0,
            marginTop: isPlaying ? '1px' : '0px',
          }}
          aria-hidden={!isPlaying}
        >
          {compactQari}
        </div>
      </button>

      {/* Right: circular Play/Pause (32×32 px) + close × (28×28 px) */}
      <div className="flex items-center gap-1 shrink-0">
        <button
          type="button"
          onClick={onTogglePlay}
          aria-label={isPlaying ? 'Jeda audio' : 'Putar audio'}
          className="nashira-tap w-[32px] h-[32px] rounded-full flex items-center justify-center cursor-pointer"
          style={{
            backgroundColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary)',
          }}
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5 fill-current" />
          ) : (
            <Play className="w-3.5 h-3.5 fill-current ml-0.5" />
          )}
        </button>

        <button
          type="button"
          onClick={onClose}
          aria-label="Tutup dan hentikan audio"
          className="nashira-tap w-[28px] h-[28px] rounded-full flex items-center justify-center cursor-pointer"
          style={{
            backgroundColor: 'rgba(var(--nashira-surface-container-r), var(--nashira-surface-container-g), var(--nashira-surface-container-b), 0.88)',
            color: 'var(--nashira-text-muted)',
          }}
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>,
    document.body
  );
}
