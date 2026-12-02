import { useEffect, useState } from 'react';
import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import {
  formatClockWithSecondsInZone,
  formatLocalizedCountdown,
} from '../services/prayerTimesService';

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
  const countdownText = formatLocalizedCountdown(remainingMs, {
    hourUnit,
    minUnit,
    secUnit,
    suffix: countdownSuffix,
  });

  const localClock = formatClockWithSecondsInZone(new Date(nowMs), timezone);
  const totalSpanMs = Math.max(1, nextPrayerTimestampMs - prevBoundaryMs);
  const elapsedMs = Math.min(totalSpanMs, Math.max(0, nowMs - prevBoundaryMs));
  const progressPercent = Math.round((elapsedMs / totalSpanMs) * 100);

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
            {localTimePrefix} {localClock} {timezone}
          </div>
        </div>
      </div>

      {/* Real-Time Progress Bar */}
      <div
        className="h-1.5 w-full rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--nashira-surface-high)' }}
      >
        <div
          className="h-full rounded-full transition-[width] duration-500 ease-out"
          style={{
            width: `${progressPercent}%`,
            backgroundColor: 'var(--nashira-primary)',
          }}
        />
      </div>
    </div>
  );
}
