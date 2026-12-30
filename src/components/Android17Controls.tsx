import { Check } from 'lucide-react';
import { useState } from 'react';

interface Android17SwitchProps {
  checked: boolean;
  onChange: (nextChecked: boolean) => void;
  ariaLabel?: string;
  disabled?: boolean;
}

/**
 * Android 17 Material You Expressive Toggle Switch:
 * - Pill track with smooth tonal transition
 * - Circular thumb that expands when checked and displays a crisp Check icon
 */
export function Android17Switch({
  checked,
  onChange,
  ariaLabel,
  disabled = false,
}: Android17SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      className={`nashira-tap nashira-switch-track ${
        checked ? 'nashira-switch-track--on' : 'nashira-switch-track--off'
      }`}
    >
      <span
        className={`flex items-center justify-center rounded-full shadow-sm transition-transform duration-200 ease-out ${
          checked ? 'w-6 h-6 translate-x-5' : 'w-4 h-4 translate-x-1'
        }`}
        style={{
          backgroundColor: checked ? 'var(--nashira-on-primary)' : 'var(--nashira-text-muted)',
          color: checked ? 'var(--nashira-primary)' : 'transparent',
        }}
      >
        {checked && <Check className="w-3.5 h-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}

interface Android17SliderProps {
  min: number;
  max: number;
  step?: number;
  value: number;
  onChange: (nextValue: number) => void;
  ariaLabel?: string;
  showEndCap?: boolean;
}

/**
 * Android 17 Material You Expressive thick-capsule slider:
 * - Thick rounded pill track (22px)
 * - Vibrant active left fill + contrasting soft tertiary right end-cap pill
 * - Crisp circular thumb with tonal core & primary border ring
 */
export function Android17Slider({
  min,
  max,
  step = 1,
  value,
  onChange,
  ariaLabel,
  showEndCap = true,
}: Android17SliderProps) {
  const [dragging, setDragging] = useState(false);
  const safeSpan = Math.max(1, max - min);
  const clamped = Math.min(max, Math.max(min, value));
  const percent = ((clamped - min) / safeSpan) * 100;

  return (
    <div className="relative isolate z-0 h-8 flex items-center select-none touch-none">
      {/* Outer Pill Track */}
      <div
        className="relative w-full h-[22px] rounded-full overflow-hidden flex items-center"
        style={{
          backgroundColor: 'var(--nashira-surface-high)',
        }}
      >
        {/* Contrasting Right End-Cap Accent Segment (Android 17 Expressive Stop Indicator) */}
        {showEndCap && (
          <div
            aria-hidden="true"
            className="absolute right-0 top-0 bottom-0 w-[18%] min-w-[26px] rounded-r-full transition-opacity duration-150"
            style={{
              backgroundColor: 'rgb(calc(var(--nashira-tertiary-r)*0.36 + var(--nashira-surface-container-r)*0.64), calc(var(--nashira-tertiary-g)*0.36 + var(--nashira-surface-container-g)*0.64), calc(var(--nashira-tertiary-b)*0.36 + var(--nashira-surface-container-b)*0.64))',
              opacity: percent > 92 ? 0.35 : 0.9,
            }}
          />
        )}

        {/* Active Primary Fill */}
        <div
          aria-hidden="true"
          className="relative z-10 h-full rounded-l-full"
          style={{
            width: `${percent}%`,
            backgroundColor: 'var(--nashira-primary)',
            transition: dragging ? 'none' : 'width 100ms cubic-bezier(0.2, 0.8, 0.2, 1)',
          }}
        />
      </div>

      {/* Circular Bordered Thumb */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 -translate-y-1/2 z-20 rounded-full"
        style={{
          width: '26px',
          height: '26px',
          left: `calc(${percent}% - ${(percent / 100) * 26}px)`,
          backgroundColor: 'var(--nashira-bg)',
          border: '3.5px solid var(--nashira-primary)',
          boxShadow: dragging ? 'var(--nashira-elevation-2)' : 'var(--nashira-elevation-1)',
          transform: `scale(${dragging ? 1.12 : 1})`,
          transition: dragging
            ? 'transform 120ms cubic-bezier(0.2, 0.8, 0.2, 1)'
            : 'left 100ms cubic-bezier(0.2, 0.8, 0.2, 1), transform 150ms cubic-bezier(0.2, 0.8, 0.2, 1)',
        }}
      />

      {/* Native Accessible Range Input Overlay */}
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={clamped}
        aria-label={ariaLabel}
        onChange={(e) => onChange(Number(e.target.value))}
        onPointerDown={() => setDragging(true)}
        onPointerUp={() => setDragging(false)}
        onPointerCancel={() => setDragging(false)}
        onBlur={() => setDragging(false)}
        className="absolute inset-0 z-30 w-full h-full opacity-0 cursor-pointer m-0"
      />
    </div>
  );
}

interface Android17ProgressBarProps {
  percent?: number;
  indeterminate?: boolean;
  height?: 'sm' | 'md' | 'lg';
  trackBg?: string;
  fillBg?: string;
  stopCapBg?: string;
  showEndDot?: boolean;
}

/**
 * Android 17 Material You Expressive Linear Progress / Loader Bar
 * with rounded pill geometry, stop-indicator dot, and smooth indeterminate sweep.
 */
export function Android17ProgressBar({
  percent = 0,
  indeterminate = false,
  height = 'md',
  trackBg = 'var(--nashira-surface-high)',
  fillBg = 'var(--nashira-primary)',
  stopCapBg = 'rgb(calc(var(--nashira-tertiary-r)*0.45 + var(--nashira-surface-container-r)*0.55), calc(var(--nashira-tertiary-g)*0.45 + var(--nashira-surface-container-g)*0.55), calc(var(--nashira-tertiary-b)*0.45 + var(--nashira-surface-container-b)*0.55))',
  showEndDot = true,
}: Android17ProgressBarProps) {
  const hClass = height === 'sm' ? 'h-2' : height === 'lg' ? 'h-4' : 'h-3';
  const clamped = Math.min(100, Math.max(0, percent));

  return (
    <div
      role="progressbar"
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={indeterminate ? undefined : Math.round(clamped)}
      className={`relative w-full ${hClass} rounded-full overflow-hidden flex items-center`}
      style={{ backgroundColor: trackBg }}
    >
      {indeterminate ? (
        <div
          className="h-full rounded-full nashira-a17-indeterminate"
          style={{
            backgroundColor: fillBg,
          }}
        />
      ) : (
        <div
          className="h-full rounded-full transition-[width] duration-300 ease-out"
          style={{
            width: `${clamped}%`,
            backgroundColor: fillBg,
          }}
        />
      )}

      {showEndDot && !indeterminate && clamped < 96 && (
        <span
          aria-hidden="true"
          className="absolute right-1 w-1.5 h-1.5 rounded-full"
          style={{ backgroundColor: stopCapBg }}
        />
      )}
    </div>
  );
}
