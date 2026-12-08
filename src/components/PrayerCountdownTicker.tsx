import { useEffect, useState } from 'react';
import { ChevronRight, Clock, Compass } from 'lucide-react';
import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import {
  formatClockWithSecondsInZone,
  formatLocalizedCountdown,
  formatTimeInIndonesianZone,
} from '../services/prayerTimesService';
import { Android17ProgressBar } from './Android17Controls';

interface PrayerCountdownTickerProps {
  nextPrayerLabel: string;
  nextPrayerTimeFormatted: string;
  nextPrayerTimestampMs: number;
  prevBoundaryMs: number;
  isTomorrowNextPrayer: boolean;
  tomorrowSuffix: string;
  upcomingPrefix: string;
  timezone: IndonesiaTimezone;
  hourUnit: string;
  minUnit: string;
  secUnit: string;
  countdownSuffix: string;
  localTimePrefix: string;
  hourWord?: string;
  minWord?: string;
  secWord?: string;
  towardsWord?: string;
  timePrefix?: string;
  qiblaLabel?: string;
  variant?: 'default' | 'clean-hero';
  onOpenQibla?: () => void;
  onOpenReminder?: () => void;
}

function formatReadableDelta(
  remainingMs: number,
  hourWord = 'jam',
  minWord = 'menit',
  secWord = 'detik'
): string {
  const safeSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(safeSeconds / 3600);
  const minutes = Math.floor((safeSeconds % 3600) / 60);
  const seconds = safeSeconds % 60;
  if (hours > 0) {
    return `${hours} ${hourWord} ${minutes} ${minWord}`;
  }
  if (minutes > 0) {
    return `${minutes} ${minWord} ${seconds} ${secWord}`;
  }
  return `${seconds} ${secWord}`;
}

/**
 * Isolated 1-second leaf component for countdown numbers, local clock, and progress bar.
 * Ensures ticking every second NEVER triggers re-renders of BerandaView or App.
 */
export function PrayerCountdownTicker({
  nextPrayerLabel,
  nextPrayerTimeFormatted,
  nextPrayerTimestampMs,
  prevBoundaryMs,
  isTomorrowNextPrayer,
  tomorrowSuffix,
  upcomingPrefix,
  timezone,
  hourUnit,
  minUnit,
  secUnit,
  countdownSuffix,
  localTimePrefix,
  hourWord = 'jam',
  minWord = 'menit',
  secWord = 'detik',
  towardsWord = 'menuju',
  timePrefix = 'Waktu',
  qiblaLabel = 'Kompas Kiblat',
  variant = 'default',
  onOpenQibla,
  onOpenReminder,
}: PrayerCountdownTickerProps) {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());

  useEffect(() => {
    setNowMs(Date.now());
    const timer = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(timer);
  }, [nextPrayerTimestampMs]);

  const remainingMs = Math.max(0, nextPrayerTimestampMs - nowMs);
  const nowDate = new Date(nowMs);
  const localClockHHMM = formatTimeInIndonesianZone(nowDate, timezone);
  const localClockWithSec = formatClockWithSecondsInZone(nowDate, timezone);
  const totalSpanMs = Math.max(1, nextPrayerTimestampMs - prevBoundaryMs);
  const elapsedMs = Math.min(totalSpanMs, Math.max(0, nowMs - prevBoundaryMs));
  const progressPercent = Math.round((elapsedMs / totalSpanMs) * 100);

  if (variant === 'clean-hero') {
    const cleanCountdownPhrase = `${formatReadableDelta(
      remainingMs,
      hourWord,
      minWord,
      secWord
    )} ${towardsWord} ${nextPrayerLabel}${isTomorrowNextPrayer ? ` ${tomorrowSuffix}` : ''}`;

    return (
      <div className="space-y-3.5">
        {/* Big Clean Local Clock + Quick Qibla Shortcut */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-baseline gap-2 min-w-0">
            <div className="font-display-clock text-[2.65rem] sm:text-[3.1rem] font-extrabold tracking-tight tabular-nums leading-none text-white">
              {localClockHHMM}
            </div>
            <span className="font-display-clock text-xs sm:text-sm font-semibold text-white/75 tabular-nums">
              :{localClockWithSec.slice(6)} {timezone}
            </span>
          </div>

          {onOpenQibla && (
            <button
              type="button"
              onClick={onOpenQibla}
              aria-label={qiblaLabel}
              title={qiblaLabel}
              className="nashira-tap w-12 h-12 rounded-2xl border flex items-center justify-center text-white cursor-pointer shrink-0 transition-colors hover:bg-white/25"
              style={{
                backgroundColor: 'rgba(255,255,255,0.16)',
                borderColor: 'rgba(255,255,255,0.22)',
              }}
            >
              <Compass className="w-6 h-6" />
            </button>
          )}
        </div>

        {/* Translucent Countdown Pill with Amber Clock Icon */}
        <button
          type="button"
          onClick={onOpenReminder}
          disabled={!onOpenReminder}
          className="nashira-tap w-full rounded-2xl border px-3.5 py-2.5 flex items-center justify-between gap-3 text-left transition-colors cursor-pointer disabled:cursor-default hover:bg-white/15"
          style={{
            backgroundColor: 'rgba(255,255,255,0.11)',
            borderColor: 'rgba(255,255,255,0.14)',
          }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-sm"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <Clock className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs sm:text-sm font-bold text-white leading-snug truncate">
                {cleanCountdownPhrase}
              </div>
              <div className="text-[11px] sm:text-xs font-medium text-white/80 tabular-nums truncate">
                {timePrefix} {nextPrayerLabel}: {nextPrayerTimeFormatted} {timezone}
              </div>
            </div>
          </div>

          <ChevronRight className="w-4 h-4 text-white/75 shrink-0" />
        </button>

        {/* Subtle Progress Track */}
        <div
          className="h-1 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'rgba(255,255,255,0.14)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-500"
            style={{
              width: `${Math.max(4, progressPercent)}%`,
              backgroundColor: 'var(--nashira-primary-container)',
            }}
          />
        </div>
      </div>
    );
  }

  const countdownText = formatLocalizedCountdown(remainingMs, {
    hourUnit,
    minUnit,
    secUnit,
    suffix: countdownSuffix,
  });

  return (
    <div className="space-y-3">
      {/* Expressive Android 17 Display Clock + Localized Countdown */}
      <div className="flex items-end justify-between gap-3">
        <div>
          <div className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
            {upcomingPrefix} {nextPrayerLabel}
            {isTomorrowNextPrayer ? ` ${tomorrowSuffix}` : ''}
          </div>
          <div className="font-display-clock text-[2.45rem] sm:text-[2.75rem] font-extrabold tracking-tight tabular-nums leading-none mt-1">
            {nextPrayerTimeFormatted}
          </div>
        </div>
        <div className="text-right space-y-0.5">
          <div
            className="font-display-clock text-xs sm:text-sm font-bold tabular-nums"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {countdownText}
          </div>
          <div
            className="font-display-clock text-[11px] font-medium tabular-nums"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            {localTimePrefix} {localClockWithSec} {timezone}
          </div>
        </div>
      </div>

      {/* Android 17 Expressive Real-Time Progress Bar */}
      <Android17ProgressBar percent={progressPercent} height="sm" />
    </div>
  );
}
