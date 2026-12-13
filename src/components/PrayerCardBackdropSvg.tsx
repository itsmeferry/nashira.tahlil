import { useEffect } from 'react';
import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import {
  getHourlyBackdropIndex,
  type SkyAtmospherePhase,
  type SkyPeriod,
} from '../services/prayerWidgetService';
import {
  normalizeWeatherCondition,
  type RealtimeWeatherCondition,
} from '../services/weatherService';

interface PrayerCardBackdropSvgProps {
  skyPeriod: SkyPeriod;
  skyPhase: SkyAtmospherePhase;
  weatherCondition: RealtimeWeatherCondition;
  timezone?: IndonesiaTimezone;
  hourlyIndex?: number;
  /** Unique prefix per DOM instance so SVG gradient IDs never collide across modals/cards. */
  idPrefix?: string;
}

const RAIN_DROPS_LIGHT = [
  { x: 48, y: 10, len: 15, delay: '0s', dur: '1.35s' },
  { x: 118, y: 18, len: 16, delay: '0.45s', dur: '1.42s' },
  { x: 196, y: 8, len: 14, delay: '0.85s', dur: '1.3s' },
  { x: 274, y: 20, len: 16, delay: '0.25s', dur: '1.48s' },
  { x: 356, y: 12, len: 15, delay: '0.68s', dur: '1.38s' },
];

const RAIN_DROPS_MODERATE = [
  { x: 34, y: 6, len: 20, delay: '0s', dur: '1.1s' },
  { x: 74, y: 18, len: 23, delay: '0.35s', dur: '1.22s' },
  { x: 114, y: 4, len: 18, delay: '0.7s', dur: '1.05s' },
  { x: 158, y: 20, len: 22, delay: '0.2s', dur: '1.25s' },
  { x: 204, y: 10, len: 21, delay: '0.55s', dur: '1.15s' },
  { x: 250, y: 14, len: 23, delay: '0.1s', dur: '1.2s' },
  { x: 294, y: 6, len: 19, delay: '0.45s', dur: '1.12s' },
  { x: 338, y: 22, len: 22, delay: '0.82s', dur: '1.24s' },
  { x: 384, y: 12, len: 20, delay: '0.28s', dur: '1.18s' },
];

const RAIN_DROPS_HEAVY = [
  ...RAIN_DROPS_MODERATE,
  { x: 18, y: 14, len: 25, delay: '0.15s', dur: '0.92s' },
  { x: 56, y: 24, len: 27, delay: '0.52s', dur: '0.98s' },
  { x: 96, y: 10, len: 24, delay: '0.88s', dur: '0.94s' },
  { x: 138, y: 26, len: 26, delay: '0.33s', dur: '0.96s' },
  { x: 182, y: 8, len: 25, delay: '0.67s', dur: '0.91s' },
  { x: 228, y: 16, len: 28, delay: '0.08s', dur: '0.95s' },
  { x: 272, y: 22, len: 26, delay: '0.48s', dur: '0.93s' },
  { x: 318, y: 10, len: 25, delay: '0.77s', dur: '0.97s' },
  { x: 362, y: 20, len: 27, delay: '0.19s', dur: '0.92s' },
  { x: 404, y: 8, len: 24, delay: '0.62s', dur: '0.96s' },
];

export function PrayerCardBackdropSvg({
  skyPeriod,
  skyPhase,
  weatherCondition,
  timezone = 'WIB',
  hourlyIndex,
  idPrefix = 'card',
}: PrayerCardBackdropSvgProps) {
  const uid = `${idPrefix}-${skyPhase}`;
  const weather = normalizeWeatherCondition(weatherCondition);
  const resolvedHour =
    typeof hourlyIndex === 'number' && Number.isFinite(hourlyIndex)
      ? Math.max(0, Math.min(23, Math.round(hourlyIndex)))
      : getHourlyBackdropIndex(timezone);
  const backdropUrl = `/backdrops/jam_${String(resolvedHour).padStart(2, '0')}.webp`;

  // Silently preload the next hour's backdrop so hourly switches stay instant
  useEffect(() => {
    if (typeof Image === 'undefined') return;
    const nextHour = (resolvedHour + 1) % 24;
    const preload = new Image();
    preload.decoding = 'async';
    preload.src = `/backdrops/jam_${String(nextHour).padStart(2, '0')}.webp`;
  }, [resolvedHour]);

  const isBrightDayHour = resolvedHour >= 7 && resolvedHour <= 16;
  const isNightHour = resolvedHour >= 19 || resolvedHour <= 4;

  const isPartlyCloudy = weather === 'partly-cloudy';
  const isCloudy = weather === 'cloudy';
  const isOvercast = weather === 'overcast';
  const isMist = weather === 'mist';
  const isLightRain = weather === 'light-rain';
  const isModerateRain = weather === 'moderate-rain';
  const isHeavyRain = weather === 'heavy-rain';
  const isStorm = weather === 'storm';
  const isWindy = weather === 'windy';
  const isAnyRain = isLightRain || isModerateRain || isHeavyRain || isStorm;
  const showCloudLayer =
    isPartlyCloudy || isCloudy || isOvercast || isAnyRain || isWindy;

  const weatherTintColor = isStorm
    ? 'rgba(10, 18, 36, 0.36)'
    : isHeavyRain
      ? 'rgba(12, 26, 52, 0.30)'
      : isOvercast
        ? 'rgba(20, 32, 52, 0.24)'
        : isModerateRain
          ? 'rgba(15, 34, 64, 0.20)'
          : isLightRain
            ? 'rgba(22, 46, 80, 0.14)'
            : isCloudy
              ? 'rgba(30, 41, 59, 0.12)'
              : isMist
                ? 'rgba(226, 232, 240, 0.16)'
                : isWindy
                  ? 'rgba(14, 52, 74, 0.10)'
                  : 'transparent';

  const cloudPrimaryFilter = isStorm || isHeavyRain
    ? 'brightness(0.56) contrast(1.14)'
    : isOvercast || isModerateRain
      ? 'brightness(0.72) contrast(1.08)'
      : isLightRain
        ? 'brightness(0.84) contrast(1.04)'
        : isNightHour
          ? 'brightness(0.76) contrast(1.04)'
          : 'brightness(1.02)';

  const cloudPrimaryOpacity = isPartlyCloudy
    ? 0.52
    : isWindy
      ? 0.62
      : isCloudy
        ? 0.78
        : isOvercast
          ? 0.88
          : isStorm || isHeavyRain
            ? 0.72
            : 0.74;

  const rainDrops = isHeavyRain || isStorm
    ? RAIN_DROPS_HEAVY
    : isModerateRain
      ? RAIN_DROPS_MODERATE
      : RAIN_DROPS_LIGHT;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none select-none absolute inset-0 !m-0 overflow-hidden"
    >
      {/* Static 24-Hour Real-Time Mosque Backdrop Image (lightweight, exact local hour jam_00..jam_23) */}
      <img
        src={backdropUrl}
        alt=""
        loading="eager"
        decoding="async"
        className="absolute inset-0 block !m-0 w-full h-full object-cover object-center"
      />

      {/* Light Atmospheric Weather Tint */}
      {weatherTintColor !== 'transparent' && (
        <div
          className="absolute inset-0"
          style={{ backgroundColor: weatherTintColor }}
        />
      )}

      {/* Animated Real Cloud Sprites Matched to Active BMKG Weather */}
      {showCloudLayer && (
        <>
          <img
            src="/weather-clouds/cloud_1.png"
            alt=""
            className="nashira-cloud-drift absolute -top-3 -left-6 w-[48%] max-w-[230px] h-auto object-contain"
            style={{
              opacity: cloudPrimaryOpacity,
              filter: cloudPrimaryFilter,
              animationDuration: isWindy ? '5.5s' : undefined,
            }}
          />
          {!isPartlyCloudy && (
            <img
              src="/weather-clouds/cloud_2.png"
              alt=""
              className="nashira-cloud-drift-alt absolute top-1 right-[-6%] w-[44%] max-w-[210px] h-auto object-contain"
              style={{
                opacity: isOvercast ? 0.84 : isWindy ? 0.56 : 0.72,
                filter: cloudPrimaryFilter,
                animationDuration: isWindy ? '6.4s' : undefined,
              }}
            />
          )}
          {(isCloudy || isOvercast || isModerateRain || isHeavyRain || isStorm) && (
            <img
              src="/weather-clouds/cloud_3.png"
              alt=""
              className="nashira-cloud-drift absolute top-[20%] left-[26%] w-[36%] max-w-[165px] h-auto object-contain"
              style={{
                opacity: isOvercast ? 0.76 : isHeavyRain || isStorm ? 0.60 : 0.54,
                filter: cloudPrimaryFilter,
              }}
            />
          )}
          {(isOvercast || isHeavyRain || isStorm) && (
            <img
              src="/weather-clouds/cloud_2.png"
              alt=""
              className="nashira-cloud-drift-alt absolute -top-4 left-[18%] w-[52%] max-w-[240px] h-auto object-contain"
              style={{
                opacity: 0.58,
                filter: 'brightness(0.48) contrast(1.16)',
              }}
            />
          )}
        </>
      )}

      {/* Animated Vector Weather Layer + Balanced Edge Scrim for Readability */}
      <svg
        viewBox="0 0 420 220"
        preserveAspectRatio="xMidYMax slice"
        className="absolute inset-0 block !m-0 w-full h-full"
      >
        <defs>
          <linearGradient id={`nashiraPhotoScrim-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
            <stop
              offset="0%"
              stopColor="#040918"
              stopOpacity={isBrightDayHour ? '0.24' : '0.18'}
            />
            <stop
              offset="48%"
              stopColor="#040918"
              stopOpacity={isBrightDayHour ? '0.04' : '0.02'}
            />
            <stop
              offset="100%"
              stopColor="#040918"
              stopOpacity={isBrightDayHour ? '0.36' : '0.28'}
            />
          </linearGradient>
        </defs>

        {/* Clear / Partly-Cloudy Night & Dawn Twinkling Stars */}
        {(skyPhase === 'subuh-fajar' ||
          skyPhase === 'senja-maghrib' ||
          skyPhase === 'malam-berbintang' ||
          resolvedHour >= 18 ||
          resolvedHour <= 5) &&
          (weather === 'clear' || isPartlyCloudy) && (
            <g opacity={weather === 'clear' ? '0.9' : '0.68'}>
              <circle cx="64" cy="26" r="1.2" fill="#FFFFFF" className="nashira-star-twinkle-slow" />
              <circle cx="148" cy="18" r="1.1" fill="#E2E8F0" className="nashira-star-twinkle" />
              <circle cx="228" cy="28" r="1.3" fill="#FDE68A" className="nashira-star-twinkle-slow" />
              <circle cx="312" cy="24" r="1.1" fill="#FFFFFF" className="nashira-star-twinkle" />
            </g>
          )}

        {/* Clear / Partly-Cloudy Daylight Sun Shimmer */}
        {(weather === 'clear' || isPartlyCloudy) &&
          (skyPeriod === 'pagi' || skyPeriod === 'siang' || skyPhase === 'sore-ashar') && (
            <circle
              cx="362"
              cy="36"
              r={weather === 'clear' ? '22' : '16'}
              fill={skyPhase === 'sore-ashar' ? '#FB923C' : '#FEF08A'}
              fillOpacity={weather === 'clear' ? '0.24' : '0.16'}
              className="nashira-cel-sun-pulse"
            />
          )}

        {/* Animated Storm Lightning Flash & Bolt */}
        {isStorm && (
          <>
            <rect
              x="0"
              y="0"
              width="420"
              height="185"
              fill="#E0F2FE"
              className="nashira-lightning-flash"
            />
            <polygon
              points="306,20 293,48 303,48 296,74 318,40 307,40"
              fill="#FDE047"
              fillOpacity="0.9"
              className="nashira-cel-bolt-flash"
            />
          </>
        )}

        {/* Animated Rain Streaks Across Sky (Light / Moderate / Heavy / Storm) */}
        {isAnyRain && (
          <g stroke="#E0F2FE" strokeLinecap="round">
            {rainDrops.map((drop, i) => (
              <line
                key={i}
                x1={drop.x}
                y1={drop.y}
                x2={drop.x - (isHeavyRain || isStorm ? 11 : 7)}
                y2={drop.y + drop.len}
                strokeWidth={isHeavyRain || isStorm ? '2.0' : isModerateRain ? '1.55' : '1.15'}
                strokeOpacity={isHeavyRain || isStorm ? '0.78' : isModerateRain ? '0.62' : '0.46'}
                className="nashira-rain-streak"
                style={{ animationDelay: drop.delay, animationDuration: drop.dur }}
              />
            ))}
          </g>
        )}

        {/* Misty Floating Horizon Bands */}
        {isMist && (
          <g className="nashira-mist-float">
            <rect x="-10" y="120" width="270" height="20" rx="10" fill="#E2E8F0" fillOpacity="0.28" />
            <rect x="150" y="146" width="280" height="22" rx="11" fill="#F1F5F9" fillOpacity="0.30" />
            <rect x="28" y="172" width="360" height="18" rx="9" fill="#E2E8F0" fillOpacity="0.24" />
          </g>
        )}

        {/* Flowing Wind Streamlines */}
        {isWindy && (
          <g fill="none" stroke="#E0F2FE" strokeLinecap="round">
            <path
              d="M16 42 Q84 32 146 42 T258 38"
              strokeWidth="2.1"
              strokeOpacity="0.68"
              className="nashira-wind-streak"
            />
            <path
              d="M90 78 Q166 66 232 76 T356 72"
              strokeWidth="1.8"
              strokeOpacity="0.56"
              className="nashira-wind-streak"
              style={{ animationDelay: '0.65s', animationDuration: '2.1s' }}
            />
            <path
              d="M-20 116 Q56 106 126 116 T248 112"
              strokeWidth="1.6"
              strokeOpacity="0.48"
              className="nashira-wind-streak"
              style={{ animationDelay: '1.25s', animationDuration: '2.6s' }}
            />
          </g>
        )}

        {/* Crisp Edge Scrim Preserving Sky Color Authenticity */}
        <rect x="0" y="0" width="420" height="220" fill={`url(#nashiraPhotoScrim-${uid})`} />
      </svg>
    </div>
  );
}
