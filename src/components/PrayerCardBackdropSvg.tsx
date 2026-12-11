import { useEffect, useState } from 'react';
import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import {
  getHourlyBackdropIndex,
  type SkyAtmospherePhase,
  type SkyPeriod,
} from '../services/prayerWidgetService';
import type { RealtimeWeatherCondition } from '../services/weatherService';

interface PrayerCardBackdropSvgProps {
  skyPeriod: SkyPeriod;
  skyPhase: SkyAtmospherePhase;
  weatherCondition: RealtimeWeatherCondition;
  timezone?: IndonesiaTimezone;
  hourlyIndex?: number;
  /** Unique prefix per DOM instance so SVG gradient IDs never collide across modals/cards. */
  idPrefix?: string;
}

export function PrayerCardBackdropSvg({
  skyPeriod,
  skyPhase,
  weatherCondition,
  timezone = 'WIB',
  hourlyIndex,
  idPrefix = 'card',
}: PrayerCardBackdropSvgProps) {
  const uid = `${idPrefix}-${skyPhase}`;
  const resolvedHour =
    typeof hourlyIndex === 'number' && Number.isFinite(hourlyIndex)
      ? Math.max(0, Math.min(23, Math.round(hourlyIndex)))
      : getHourlyBackdropIndex(timezone);
  const backdropUrl = `/backdrops/jam_${String(resolvedHour).padStart(2, '0')}.webp`;
  const [displayedUrl, setDisplayedUrl] = useState(backdropUrl);
  const [prevUrl, setPrevUrl] = useState<string | null>(null);

  useEffect(() => {
    if (backdropUrl === displayedUrl) return;
    setPrevUrl(displayedUrl);
    setDisplayedUrl(backdropUrl);
    const t = window.setTimeout(() => setPrevUrl(null), 550);
    return () => window.clearTimeout(t);
  }, [backdropUrl, displayedUrl]);

  // Silently preload the next hour's backdrop so hourly transitions never flicker
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    const nextHour = (resolvedHour + 1) % 24;
    const preload = new Image();
    preload.decoding = 'async';
    preload.src = `/backdrops/jam_${String(nextHour).padStart(2, '0')}.webp`;
  }, [resolvedHour]);

  const isBrightDayHour = resolvedHour >= 7 && resolvedHour <= 16;
  const hasClouds =
    weatherCondition === 'cloudy' ||
    weatherCondition === 'rain' ||
    weatherCondition === 'storm';

  const weatherTintColor =
    weatherCondition === 'storm'
      ? 'rgba(10, 18, 36, 0.50)'
      : weatherCondition === 'rain'
        ? 'rgba(15, 32, 62, 0.34)'
        : weatherCondition === 'cloudy'
          ? 'rgba(30, 41, 59, 0.22)'
          : weatherCondition === 'mist'
            ? 'rgba(203, 213, 225, 0.18)'
            : 'transparent';

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {prevUrl && (
        <img
          src={prevUrl}
          alt=""
          decoding="async"
          className="absolute inset-0 w-full h-full object-cover object-center"
        />
      )}
      {/* 24-Hour Real-Time Sky & Mosque Backdrop Image */}
      <img
        key={displayedUrl}
        src={displayedUrl}
        alt=""
        loading="eager"
        decoding="async"
        className="absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-500 nashira-view-enter"
      />

      {/* Atmospheric Weather Tint */}
      {weatherTintColor !== 'transparent' && (
        <div
          className="absolute inset-0 transition-colors duration-500"
          style={{ backgroundColor: weatherTintColor }}
        />
      )}

      {/* Real Fluffy White/Storm Cloud Sprites from Image 6 */}
      {hasClouds && (
        <>
          <img
            src="/weather-clouds/cloud_1.png"
            alt=""
            className="nashira-cloud-drift absolute -top-3 -left-6 w-[48%] max-w-[230px] h-auto object-contain"
            style={{
              opacity: weatherCondition === 'storm' ? 0.64 : weatherCondition === 'rain' ? 0.72 : 0.84,
              filter:
                weatherCondition === 'storm'
                  ? 'brightness(0.55) contrast(1.12)'
                  : weatherCondition === 'rain'
                    ? 'brightness(0.76) contrast(1.06)'
                    : 'brightness(1.02)',
            }}
          />
          <img
            src="/weather-clouds/cloud_2.png"
            alt=""
            className="nashira-cloud-drift-alt absolute top-1 right-[-6%] w-[44%] max-w-[210px] h-auto object-contain"
            style={{
              opacity: weatherCondition === 'storm' ? 0.62 : weatherCondition === 'rain' ? 0.68 : 0.78,
              filter:
                weatherCondition === 'storm'
                  ? 'brightness(0.52) contrast(1.14)'
                  : weatherCondition === 'rain'
                    ? 'brightness(0.74) contrast(1.06)'
                    : 'brightness(1.0)',
            }}
          />
          <img
            src="/weather-clouds/cloud_3.png"
            alt=""
            className="nashira-cloud-drift absolute top-[22%] left-[26%] w-[36%] max-w-[165px] h-auto object-contain"
            style={{
              opacity: weatherCondition === 'storm' ? 0.50 : weatherCondition === 'rain' ? 0.52 : 0.56,
              filter:
                weatherCondition === 'storm'
                  ? 'brightness(0.58) contrast(1.1)'
                  : weatherCondition === 'rain'
                    ? 'brightness(0.78)'
                    : 'brightness(1.0)',
            }}
          />
        </>
      )}

      {/* Animated Vector Weather Accents (Twinkle/Sunbeams, Rain Streaks, Lightning, Mist) + Readability Scrim */}
      <svg
        viewBox="0 0 420 220"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id={`nashiraPhotoScrim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              stopColor="#040918"
              stopOpacity={isBrightDayHour ? '0.32' : '0.24'}
            />
            <stop
              offset="52%"
              stopColor="#040918"
              stopOpacity={isBrightDayHour ? '0.24' : '0.16'}
            />
            <stop
              offset="100%"
              stopColor="#040918"
              stopOpacity={isBrightDayHour ? '0.46' : '0.36'}
            />
          </linearGradient>
        </defs>

        {/* Subtle Clear Night/Dawn Stars */}
        {(skyPhase === 'subuh-fajar' ||
          skyPhase === 'senja-maghrib' ||
          skyPhase === 'malam-berbintang' ||
          resolvedHour >= 18 ||
          resolvedHour <= 5) &&
          weatherCondition === 'clear' && (
            <g opacity="0.88">
              <circle cx="64" cy="26" r="1.2" fill="#FFFFFF" className="nashira-star-twinkle-slow" />
              <circle cx="148" cy="18" r="1.1" fill="#E2E8F0" className="nashira-star-twinkle" />
              <circle cx="228" cy="28" r="1.3" fill="#FDE68A" className="nashira-star-twinkle-slow" />
              <circle cx="312" cy="24" r="1.1" fill="#FFFFFF" className="nashira-star-twinkle" />
            </g>
          )}

        {/* Clear Daylight Sun Shimmer */}
        {weatherCondition === 'clear' &&
          (skyPeriod === 'pagi' || skyPeriod === 'siang' || skyPhase === 'sore-ashar') && (
            <circle
              cx="362"
              cy="36"
              r="20"
              fill={skyPhase === 'sore-ashar' ? '#FB923C' : '#FEF08A'}
              fillOpacity="0.22"
              className="nashira-cel-sun-pulse"
            />
          )}

        {/* Animated Storm Lightning Flash */}
        {weatherCondition === 'storm' && (
          <rect
            x="0"
            y="0"
            width="420"
            height="185"
            fill="#E0F2FE"
            className="nashira-lightning-flash"
          />
        )}

        {/* Animated Rain Streaks Across Sky */}
        {(weatherCondition === 'rain' || weatherCondition === 'storm') && (
          <g stroke="#E0F2FE" strokeLinecap="round">
            {[
              { x: 34, y: 6, len: 20, delay: '0s', dur: '1.1s' },
              { x: 74, y: 18, len: 24, delay: '0.35s', dur: '1.25s' },
              { x: 114, y: 4, len: 18, delay: '0.7s', dur: '1.05s' },
              { x: 158, y: 20, len: 22, delay: '0.2s', dur: '1.3s' },
              { x: 204, y: 10, len: 21, delay: '0.55s', dur: '1.15s' },
              { x: 250, y: 14, len: 24, delay: '0.1s', dur: '1.22s' },
              { x: 294, y: 6, len: 19, delay: '0.45s', dur: '1.12s' },
              { x: 338, y: 22, len: 22, delay: '0.82s', dur: '1.28s' },
              { x: 384, y: 12, len: 20, delay: '0.28s', dur: '1.18s' },
            ].map((drop, i) => (
              <line
                key={i}
                x1={drop.x}
                y1={drop.y}
                x2={drop.x - 8}
                y2={drop.y + drop.len}
                strokeWidth={weatherCondition === 'storm' ? '1.9' : '1.55'}
                strokeOpacity={weatherCondition === 'storm' ? '0.76' : '0.64'}
                className="nashira-rain-streak"
                style={{ animationDelay: drop.delay, animationDuration: drop.dur }}
              />
            ))}
          </g>
        )}

        {/* Misty Floating Horizon Bands */}
        {weatherCondition === 'mist' && (
          <g className="nashira-mist-float">
            <rect x="-10" y="132" width="260" height="18" rx="9" fill="#E2E8F0" fillOpacity="0.26" />
            <rect x="160" y="154" width="270" height="20" rx="10" fill="#F1F5F9" fillOpacity="0.28" />
            <rect x="40" y="176" width="340" height="16" rx="8" fill="#E2E8F0" fillOpacity="0.22" />
          </g>
        )}

        {/* Readability Scrim Ensuring Crisp Clock & Prayer Contrast */}
        <rect x="0" y="0" width="420" height="220" fill={`url(#nashiraPhotoScrim-${uid})`} />
      </svg>
    </div>
  );
}
