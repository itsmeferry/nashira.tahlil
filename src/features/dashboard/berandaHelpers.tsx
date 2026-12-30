import type { IndonesiaTimezone } from '../../data/indonesiaRegions';
import type { AppLanguageCode } from '../../data/languages';
import { gregorianPartsToHijri } from '../../services/hijriCalendarService';
import {
  createDefaultRegionSelection,
  getTimezoneIanaName,
  getZoneCalendarParts,
  type RegionSelection,
} from '../../services/prayerTimesService';
import type { SkyAtmospherePhase, SkyPeriod } from '../../services/prayerWidgetService';
import {
  getWeatherDisplayLabel,
  isRainWeather,
  normalizeWeatherCondition,
  type RealtimeWeatherCondition,
} from '../../services/weatherService';

/**
 * Pure Beranda helpers extracted from BerandaView (audit tahap 14 giant-file
 * split). No behavior change: same functions, same output.
 */

export const UNSELECTED_REGION_PICKER_FALLBACK: RegionSelection = {
  ...createDefaultRegionSelection(),
  region: {
    ...createDefaultRegionSelection().region,
    id: '',
    name: '',
  },
};

export function getSkyPhaseDisplayLabel(phase: SkyAtmospherePhase, language: AppLanguageCode): string {
  const isEn = language === 'EN';
  switch (phase) {
    case 'subuh-fajar':
      return isEn ? 'Dawn · Fajr' : 'Fajar Subuh';
    case 'pagi-cerah':
      return isEn ? 'Morning Sun' : 'Pagi Cerah';
    case 'siang-terik':
      return isEn ? 'Midday Sky' : 'Siang Terang';
    case 'sore-ashar':
      return isEn ? 'Golden Afternoon' : 'Sore Ashar';
    case 'senja-maghrib':
      return isEn ? 'Sunset Dusk' : 'Senja Maghrib';
    case 'malam-berbintang':
    default:
      return isEn ? 'Starry Night' : 'Malam Tenang';
  }
}

export function resolveCelestialBadgeGradient(
  phase: SkyAtmospherePhase,
  weatherInput: RealtimeWeatherCondition,
  resolvedDark: boolean
): string {
  const weather = normalizeWeatherCondition(weatherInput);
  if (weather === 'storm' || weather === 'heavy-rain') {
    return resolvedDark
      ? 'linear-gradient(145deg, rgba(15,23,42,0.94) 0%, rgba(45,62,88,0.8) 100%)'
      : 'linear-gradient(145deg, rgba(191,204,220,0.96) 0%, rgba(148,163,184,0.92) 100%)';
  }
  if (weather === 'light-rain' || weather === 'moderate-rain') {
    if (phase === 'sore-ashar' || phase === 'senja-maghrib') {
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(30,58,95,0.84) 0%, rgba(124,69,62,0.68) 100%)'
        : 'linear-gradient(145deg, rgba(219,234,254,0.95) 0%, rgba(254,215,170,0.88) 100%)';
    }
    if (phase === 'malam-berbintang') {
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(10,20,40,0.92) 0%, rgba(29,53,89,0.78) 100%)'
        : 'linear-gradient(145deg, rgba(203,213,225,0.95) 0%, rgba(191,219,254,0.92) 100%)';
    }
    return resolvedDark
      ? 'linear-gradient(145deg, rgba(23,63,99,0.84) 0%, rgba(56,105,145,0.72) 100%)'
      : 'linear-gradient(145deg, rgba(224,242,254,0.96) 0%, rgba(191,219,254,0.92) 100%)';
  }
  if (weather === 'overcast') {
    return resolvedDark
      ? 'linear-gradient(145deg, rgba(30,41,59,0.90) 0%, rgba(71,85,105,0.78) 100%)'
      : 'linear-gradient(145deg, rgba(226,232,240,0.96) 0%, rgba(186,198,214,0.92) 100%)';
  }
  if (weather === 'windy') {
    if (phase === 'sore-ashar' || phase === 'senja-maghrib') {
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(24,78,104,0.82) 0%, rgba(194,106,62,0.65) 100%)'
        : 'linear-gradient(145deg, rgba(224,242,254,0.96) 0%, rgba(254,215,170,0.92) 100%)';
    }
    return resolvedDark
      ? 'linear-gradient(145deg, rgba(12,74,110,0.84) 0%, rgba(30,115,145,0.72) 100%)'
      : 'linear-gradient(145deg, rgba(224,247,250,0.96) 0%, rgba(186,230,253,0.92) 100%)';
  }
  if (weather === 'partly-cloudy' || weather === 'cloudy' || weather === 'mist') {
    if (phase === 'sore-ashar' || phase === 'senja-maghrib') {
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(44,78,120,0.78) 0%, rgba(173,120,94,0.65) 100%)'
        : 'linear-gradient(145deg, rgba(241,245,249,0.95) 0%, rgba(254,215,170,0.9) 100%)';
    }
    if (phase === 'malam-berbintang') {
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(15,23,42,0.88) 0%, rgba(41,61,97,0.72) 100%)'
        : 'linear-gradient(145deg, rgba(226,232,240,0.94) 0%, rgba(203,213,225,0.92) 100%)';
    }
    return resolvedDark
      ? 'linear-gradient(145deg, rgba(31,99,150,0.78) 0%, rgba(71,130,173,0.66) 100%)'
      : 'linear-gradient(145deg, rgba(240,249,255,0.96) 0%, rgba(203,213,225,0.92) 100%)';
  }

  // Clear sky gradients per phase
  switch (phase) {
    case 'subuh-fajar':
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(24,36,74,0.85) 0%, rgba(158,89,104,0.58) 100%)'
        : 'linear-gradient(145deg, rgba(224,231,255,0.96) 0%, rgba(254,205,211,0.92) 100%)';
    case 'pagi-cerah':
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(18,86,125,0.78) 0%, rgba(207,135,62,0.58) 100%)'
        : 'linear-gradient(145deg, rgba(224,242,254,0.98) 0%, rgba(254,243,199,0.95) 100%)';
    case 'siang-terik':
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(14,116,144,0.68) 0%, rgba(37,99,235,0.56) 100%)'
        : 'linear-gradient(145deg, rgba(224,242,254,0.98) 0%, rgba(186,230,253,0.95) 100%)';
    case 'sore-ashar':
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(46,56,112,0.76) 0%, rgba(217,108,52,0.62) 100%)'
        : 'linear-gradient(145deg, rgba(254,243,199,0.98) 0%, rgba(254,215,170,0.95) 100%)';
    case 'senja-maghrib':
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(49,33,89,0.84) 0%, rgba(217,83,52,0.64) 100%)'
        : 'linear-gradient(145deg, rgba(254,226,226,0.96) 0%, rgba(253,186,116,0.94) 100%)';
    case 'malam-berbintang':
    default:
      return resolvedDark
        ? 'linear-gradient(145deg, rgba(11,21,46,0.9) 0%, rgba(30,58,138,0.64) 100%)'
        : 'linear-gradient(145deg, rgba(226,232,240,0.94) 0%, rgba(199,210,254,0.92) 100%)';
  }
}

export function renderDynamicCelestialCorner(
  period: SkyPeriod,
  phase: SkyAtmospherePhase,
  weatherInput: RealtimeWeatherCondition,
  resolvedDark: boolean,
  language: AppLanguageCode
) {
  const weather = normalizeWeatherCondition(weatherInput);
  const phaseLabel = getSkyPhaseDisplayLabel(phase, language);
  const weatherLabel = getWeatherDisplayLabel(weather, language === 'EN');
  const label = `${phaseLabel} · ${weatherLabel}`;
  const isNightOrb = period === 'malam' || phase === 'subuh-fajar';
  const isSunsetOrb = phase === 'sore-ashar' || phase === 'senja-maghrib';
  const isSimpleRain =
    weather === 'light-rain' || weather === 'moderate-rain' || weather === 'heavy-rain';
  const isCloudCluster =
    weather === 'partly-cloudy' || weather === 'cloudy' || weather === 'overcast';

  const badgeGradient = resolveCelestialBadgeGradient(phase, weather, resolvedDark);

  const borderGlow =
    isRainWeather(weather)
      ? 'rgba(96, 165, 250, 0.42)'
      : weather === 'windy'
        ? 'rgba(56, 189, 248, 0.44)'
        : period === 'sore'
          ? 'rgba(251, 146, 60, 0.48)'
          : period === 'malam'
            ? 'rgba(147, 197, 253, 0.42)'
            : 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.38)';

  return (
    <div
      title={label}
      aria-label={label}
      data-sky-period={period}
      data-sky-phase={phase}
      data-weather-condition={weather}
      className="relative w-14 h-14 sm:w-16 sm:h-16 rounded-[20px] border flex items-center justify-center shrink-0 overflow-hidden shadow-xs transition-all duration-500"
      style={{
        background: badgeGradient,
        borderColor: borderGlow,
      }}
    >
      {/* 1. RAIN WEATHER SCENE (Light / Moderate / Heavy Rain synced to sky phase) */}
      {isSimpleRain && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celRainCloud" x1="0" y1="0" x2="0" y2="1">
              <stop
                offset="0%"
                stopColor={
                  weather === 'heavy-rain'
                    ? '#94A3B8'
                    : period === 'malam'
                      ? '#94A3B8'
                      : '#F8FAFC'
                }
              />
              <stop
                offset="100%"
                stopColor={
                  weather === 'heavy-rain'
                    ? '#334155'
                    : period === 'malam'
                      ? '#475569'
                      : '#CBD5E1'
                }
              />
            </linearGradient>
          </defs>
          {weather !== 'heavy-rain' &&
            (isNightOrb ? (
              <path
                d="M44 12 C38 12 33 17 33 23 C33 29 38 34 44 34 C46.5 34 49 33 50.8 31.3 C45.5 31 41.5 26.8 41.5 21.5 C41.5 17.2 44.3 13.5 48.2 12.2 C46.8 12 45.4 12 44 12 Z"
                fill="#FDE047"
                fillOpacity="0.82"
                className="nashira-cel-moon-float"
              />
            ) : (
              <circle
                cx="45"
                cy="20"
                r="7.5"
                fill={isSunsetOrb ? '#FB923C' : '#FCD34D'}
                fillOpacity="0.82"
                className="nashira-cel-sun-pulse"
              />
            ))}
          <g className="nashira-cel-cloud-drift">
            <path
              d="M13 38 C13 32.5 17.5 28.5 23 29 C25.5 24 31.8 23 36 26.8 C39.2 25.5 43.8 27 44.8 31 C48.4 31.5 51 34.5 51 38.2 C51 41.4 48.3 43.8 45 43.8 L18.5 43.8 C15.2 43.8 13 41.2 13 38 Z"
              fill="url(#celRainCloud)"
            />
          </g>
          <g
            stroke={resolvedDark ? '#BAE6FD' : '#0284C7'}
            strokeWidth={weather === 'light-rain' ? '1.6' : '2.1'}
            strokeLinecap="round"
          >
            <line x1="21" y1="45" x2="18.5" y2="51.5" className="nashira-cel-rain-drop" />
            {weather !== 'light-rain' && (
              <line x1="29" y1="46" x2="26.5" y2="52.5" className="nashira-cel-rain-drop" style={{ animationDelay: '0.28s' }} />
            )}
            <line x1="37" y1="45" x2="34.5" y2="51.5" className="nashira-cel-rain-drop" style={{ animationDelay: '0.56s' }} />
            {weather === 'heavy-rain' && (
              <>
                <line x1="25" y1="46" x2="22.5" y2="52.5" className="nashira-cel-rain-drop" style={{ animationDelay: '0.14s' }} />
                <line x1="45" y1="46" x2="42.5" y2="52.5" className="nashira-cel-rain-drop" style={{ animationDelay: '0.82s' }} />
              </>
            )}
          </g>
        </svg>
      )}

      {/* 2. THUNDERSTORM WEATHER SCENE */}
      {weather === 'storm' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celStormCloud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#94A3B8" />
              <stop offset="100%" stopColor="#334155" />
            </linearGradient>
          </defs>
          <g className="nashira-cel-cloud-drift">
            <path
              d="M12 36 C12 30.2 16.8 26 22.5 26.5 C25.2 21.2 31.8 20.2 36.4 24.2 C39.8 22.8 44.8 24.5 45.8 28.6 C49.6 29.2 52 32.4 52 36.2 C52 39.5 49.2 42 45.6 42 L17.8 42 C14.5 42 12 39.4 12 36 Z"
              fill="url(#celStormCloud)"
            />
          </g>
          <polygon
            points="33,38 26.5,48.5 31.5,48.5 29.2,57 38,45.5 33,45.5"
            fill="#FACC15"
            className="nashira-cel-bolt-flash"
          />
          <g stroke="#7DD3FC" strokeWidth="1.9" strokeLinecap="round">
            <line x1="19" y1="44" x2="16.8" y2="50" className="nashira-cel-rain-drop" />
            <line x1="44" y1="44" x2="41.8" y2="50" className="nashira-cel-rain-drop" style={{ animationDelay: '0.42s' }} />
          </g>
        </svg>
      )}

      {/* 3. PARTLY CLOUDY / CLOUDY / OVERCAST WEATHER SCENE */}
      {isCloudCluster && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celCloudyOrb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isSunsetOrb ? '#FDE68A' : '#FFFBEB'} />
              <stop offset="55%" stopColor={isSunsetOrb ? '#FB923C' : '#FCD34D'} />
              <stop offset="100%" stopColor={isSunsetOrb ? '#EA580C' : '#F59E0B'} />
            </linearGradient>
            <linearGradient id="celCloudFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={weather === 'overcast' ? '#CBD5E1' : '#FFFFFF'} />
              <stop offset="100%" stopColor={weather === 'overcast' ? '#64748B' : '#CBD5E1'} />
            </linearGradient>
          </defs>
          {weather !== 'overcast' &&
            (isNightOrb ? (
              <path
                d="M42 12 C34.5 12 28.5 18 28.5 25.5 C28.5 33 34.5 39 42 39 C45 39 47.8 38 50 36.2 C43.5 35.8 38.5 30.8 38.5 24.4 C38.5 19.2 42 14.8 46.8 13 C45.3 12.3 43.7 12 42 12 Z"
                fill="#FDE047"
                className="nashira-cel-moon-float"
              />
            ) : (
              <g className="nashira-cel-sun-pulse">
                <circle cx="40" cy="24" r={weather === 'partly-cloudy' ? '11.5' : '10.5'} fill="url(#celCloudyOrb)" />
              </g>
            ))}
          {weather !== 'partly-cloudy' && (
            <g className="nashira-cel-cloud-drift-alt" opacity={weather === 'overcast' ? '0.94' : '0.82'}>
              <path
                d="M28 33 C28 29.5 31 27 34.5 27.3 C36.2 24.4 40.5 24 43 26.3 C45.4 25.7 48.2 27.1 48.6 29.6 C50.8 30 52 31.8 52 34 C52 36 50.3 37.5 48.2 37.5 L31.2 37.5 C29.4 37.5 28 35.6 28 33 Z"
                fill={weather === 'overcast' ? '#94A3B8' : '#E2E8F0'}
              />
            </g>
          )}
          <g className="nashira-cel-cloud-drift">
            <path
              d="M12 45 C12 39.2 16.8 35.2 22.5 35.6 C24.8 31 30.8 30 34.8 33.4 C37.8 32.2 42.4 33.6 43.2 37.4 C46.8 37.9 49.4 40.8 49.4 44.5 C49.4 47.6 46.8 50 43.5 50 L17.5 50 C14.2 50 12 47.8 12 45 Z"
              fill="url(#celCloudFront)"
            />
          </g>
        </svg>
      )}

      {/* 4. WINDY WEATHER SCENE */}
      {weather === 'windy' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          {isNightOrb ? (
            <path
              d="M44 12 C38 12 33 17 33 23 C33 29 38 34 44 34 C46.5 34 49 33 50.8 31.3 C45.5 31 41.5 26.8 41.5 21.5 C41.5 17.2 44.3 13.5 48.2 12.2 C46.8 12 45.4 12 44 12 Z"
              fill="#FDE047"
              fillOpacity="0.88"
              className="nashira-cel-moon-float"
            />
          ) : (
            <circle
              cx="45"
              cy="20"
              r="8.5"
              fill={isSunsetOrb ? '#FB923C' : '#FCD34D'}
              fillOpacity="0.9"
              className="nashira-cel-sun-pulse"
            />
          )}
          <g
            fill="none"
            stroke={resolvedDark ? '#BAE6FD' : '#0284C7'}
            strokeWidth="2.8"
            strokeLinecap="round"
            className="nashira-cel-wind-sway"
          >
            <path d="M12 32 H39 C43 32 45.5 29.5 45.5 26.5 C45.5 23.8 43.2 21.8 40.5 22" />
            <path d="M10 40 H47 C50.5 40 53 42.2 53 45 C53 47.6 50.8 49.5 48.2 49.5" />
            <path d="M16 48 H34" strokeOpacity="0.78" />
          </g>
        </svg>
      )}

      {/* 5. MIST / FOG WEATHER SCENE */}
      {weather === 'mist' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          {isNightOrb ? (
            <path
              d="M36 14 C27.5 14 21 20.5 21 29 C21 37.5 27.5 44 36 44 C39.5 44 42.6 42.8 45.2 40.8 C38.2 40.3 32.8 34.8 32.8 27.8 C32.8 22 36.8 17 42.2 15.2 C40.2 14.4 38.2 14 36 14 Z"
              fill="#FDE68A"
              fillOpacity="0.88"
              className="nashira-cel-moon-float"
            />
          ) : (
            <circle
              cx="32"
              cy="28"
              r="11.5"
              fill={isSunsetOrb ? '#FB923C' : '#FCD34D'}
              fillOpacity="0.9"
              className="nashira-cel-sun-pulse"
            />
          )}
          <g className="nashira-cel-mist-slide" stroke={resolvedDark ? '#E2E8F0' : '#475569'} strokeWidth="3.2" strokeLinecap="round">
            <line x1="14" y1="36" x2="46" y2="36" strokeOpacity="0.85" />
            <line x1="18" y1="43" x2="50" y2="43" strokeOpacity="0.72" />
            <line x1="14" y1="50" x2="44" y2="50" strokeOpacity="0.62" />
          </g>
        </svg>
      )}

      {/* 5. CLEAR WEATHER SCENES BY REAL-TIME PHASE */}
      {weather === 'clear' && phase === 'subuh-fajar' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celDawnSun" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FEF08A" />
              <stop offset="55%" stopColor="#FB923C" />
              <stop offset="100%" stopColor="#F43F5E" />
            </linearGradient>
          </defs>
          <path
            d="M46 13 L47.4 16.4 L50.8 17.8 L47.4 19.2 L46 22.6 L44.6 19.2 L41.2 17.8 L44.6 16.4 Z"
            fill={resolvedDark ? '#FDE68A' : '#E11D48'}
            className="nashira-star-twinkle"
          />
          <circle cx="20" cy="18" r="1.4" fill="#FFFFFF" className="nashira-star-twinkle-slow" />
          <g className="nashira-cel-sun-pulse">
            <path d="M18 44 A14 14 0 0 1 46 44 Z" fill="url(#celDawnSun)" />
            <g stroke="#FBBF24" strokeWidth="2.1" strokeLinecap="round">
              <line x1="32" y1="22" x2="32" y2="26" />
              <line x1="20" y1="28" x2="23" y2="30.8" />
              <line x1="44" y1="28" x2="41" y2="30.8" />
            </g>
          </g>
          <line x1="13" y1="47" x2="51" y2="47" stroke={resolvedDark ? '#FDA4AF' : '#BE123C'} strokeWidth="2.2" strokeLinecap="round" strokeOpacity="0.6" />
        </svg>
      )}

      {weather === 'clear' && phase === 'pagi-cerah' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celSunPagi" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="55%" stopColor="#FCD34D" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="celCloudPagi" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#E2E8F0" />
            </linearGradient>
          </defs>
          <g className="nashira-cel-rays-spin" stroke="#FBBF24" strokeWidth="2.2" strokeLinecap="round" opacity="0.92">
            <line x1="37" y1="8.5" x2="37" y2="12.5" />
            <line x1="37" y1="39.5" x2="37" y2="43.5" />
            <line x1="19.5" y1="26" x2="23.5" y2="26" />
            <line x1="50.5" y1="26" x2="54.5" y2="26" />
            <line x1="24.5" y1="13.5" x2="27.5" y2="16.5" />
            <line x1="46.5" y1="35.5" x2="49.5" y2="38.5" />
            <line x1="49.5" y1="13.5" x2="46.5" y2="16.5" />
            <line x1="27.5" y1="35.5" x2="24.5" y2="38.5" />
          </g>
          <circle cx="37" cy="26" r="10.5" fill="url(#celSunPagi)" className="nashira-cel-sun-pulse" />
          <g className="nashira-cel-cloud-drift">
            <path
              d="M14 46 C14 41.2 18.2 37.6 23.2 38 C25.2 34.4 30.2 33.6 33.4 36.4 C35.8 35.4 39.8 36.6 40.4 40 C43.6 40.4 45.6 42.8 45.6 46 C45.6 48.6 43.4 50.4 40.6 50.4 L19 50.4 C16 50.4 14 48.4 14 46 Z"
              fill="url(#celCloudPagi)"
            />
          </g>
        </svg>
      )}

      {weather === 'clear' && phase === 'siang-terik' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <radialGradient id="celSunSiang" cx="38%" cy="34%" r="65%">
              <stop offset="0%" stopColor="#FFFBEB" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </radialGradient>
          </defs>
          <circle cx="32" cy="32" r="17" fill="#FDE047" fillOpacity="0.24" className="nashira-cel-sun-pulse" />
          <g className="nashira-cel-rays-spin" stroke="#FACC15" strokeWidth="2.5" strokeLinecap="round">
            <line x1="32" y1="9" x2="32" y2="14" />
            <line x1="32" y1="50" x2="32" y2="55" />
            <line x1="9" y1="32" x2="14" y2="32" />
            <line x1="50" y1="32" x2="55" y2="32" />
            <line x1="15.8" y1="15.8" x2="19.3" y2="19.3" />
            <line x1="44.7" y1="44.7" x2="48.2" y2="48.2" />
            <line x1="15.8" y1="48.2" x2="19.3" y2="44.7" />
            <line x1="44.7" y1="19.3" x2="48.2" y2="15.8" />
          </g>
          <circle cx="32" cy="32" r="12.5" fill="url(#celSunSiang)" className="nashira-cel-sun-pulse" />
        </svg>
      )}

      {weather === 'clear' && (phase === 'sore-ashar' || phase === 'senja-maghrib') && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celSunSore" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor={phase === 'senja-maghrib' ? '#F97316' : '#FB923C'} />
              <stop offset="100%" stopColor={phase === 'senja-maghrib' ? '#DC2626' : '#EA580C'} />
            </linearGradient>
            <linearGradient id="celCloudSore" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFF7ED" />
              <stop offset="100%" stopColor="#FDBA74" />
            </linearGradient>
          </defs>
          <path
            d="M46 12 L47.5 15.6 L51 17 L47.5 18.4 L46 22 L44.5 18.4 L41 17 L44.5 15.6 Z"
            fill={resolvedDark ? '#FDE68A' : '#EA580C'}
            className="nashira-star-twinkle"
          />
          <g className="nashira-cel-sun-pulse">
            <circle cx="30" cy="32" r="15" fill="#FB923C" fillOpacity="0.22" />
            <circle cx="30" cy="32" r="11.5" fill="url(#celSunSore)" />
          </g>
          <g className="nashira-cel-cloud-drift">
            <path
              d="M13 46 C13 41.2 17.2 37.8 22 38.2 C24.4 34.4 29.8 33.8 33.2 36.8 C36.2 35.8 40.4 37.2 41.2 40.4 C44.5 40.8 47 43.2 47 46.2 C47 48.8 44.8 50.5 42 50.5 L18 50.5 C15 50.5 13 48.6 13 46 Z"
              fill="url(#celCloudSore)"
            />
          </g>
          <line
            x1="15"
            y1="54"
            x2="49"
            y2="54"
            stroke={resolvedDark ? '#FDBA74' : '#C2410C'}
            strokeWidth="2"
            strokeLinecap="round"
            strokeOpacity="0.55"
          />
        </svg>
      )}

      {weather === 'clear' && phase === 'malam-berbintang' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celMoonMalam" x1="16" y1="14" x2="48" y2="52" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FEF9C3" />
              <stop offset="55%" stopColor="#FDE047" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          <path
            d="M36.5 14 C25.8 14 17 22.8 17 34 C17 45.2 25.8 54 36.5 54 C41 54 45.2 52.4 48.5 49.6 C39.5 49.2 32.5 41.8 32.5 32.5 C32.5 24.4 38 17.6 45.2 15.2 C42.6 14.4 39.6 14 36.5 14 Z"
            fill="url(#celMoonMalam)"
            className="nashira-cel-moon-float"
          />
          <path
            d="M45 20 L46.6 24 L50.6 25.4 L47 28.2 L48.2 32.2 L45 29.8 L41.8 32.2 L43 28.2 L39.4 25.4 L43.4 24 Z"
            fill={resolvedDark ? '#FEF3C7' : '#D97706'}
            className="nashira-star-twinkle"
          />
          <circle cx="18" cy="18" r="1.5" fill={resolvedDark ? '#E2E8F0' : '#475569'} className="nashira-star-twinkle-slow" />
          <circle cx="51" cy="41" r="1.4" fill={resolvedDark ? '#FDE68A' : '#D97706'} className="nashira-star-twinkle" />
        </svg>
      )}
    </div>
  );
}

export function getCompactCalendarBoxes(
  language: AppLanguageCode,
  timezone: IndonesiaTimezone = 'WIB',
  date = new Date()
): {
  masehiShort: string;
  hijriShort: string;
  gregorianFull: string;
} {
  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  const ianaTz = getTimezoneIanaName(timezone);
  let masehiShort = '';
  let gregorianFull = '';
  try {
    masehiShort = new Intl.DateTimeFormat(intlLocale, {
      timeZone: ianaTz,
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
    gregorianFull = new Intl.DateTimeFormat(intlLocale, {
      timeZone: ianaTz,
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    masehiShort = date.toLocaleDateString();
    gregorianFull = masehiShort;
  }

  const zoneParts = getZoneCalendarParts(date, timezone);
  const h = gregorianPartsToHijri(zoneParts.year, zoneParts.month, zoneParts.day, language);
  const hijriShort = `${h.day} ${h.monthName} ${h.year} H`;

  return { masehiShort, hijriShort, gregorianFull };
}

export function getPrayerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}


export function getShortGreetingName(rawName?: string | null): string {
  const cleaned = (rawName ?? '').trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  if (/^jamaah\s+nashira$/i.test(cleaned)) return '';
  const first = cleaned.split(' ')[0] ?? '';
  return first.slice(0, 18);
}

/**
 * HOME-01 Production Beranda Dashboard:
 * - Top Theme-Responsive Hero Banner ("Assalamu'alaikum," + golden mosque silhouette)
 * - Section 1: Theme-Responsive Prayer Schedule & Clock Hero Card
 * - Section 2: "Menu Utama" responsive shortcut grid + "Semua Menu" catalog modal
 * - Section 2.5: Daily Mutaba'ah Ibadah Harian tracker
 * - Section 3: Continue Reading (Quran & Yasin/Tahlil/MC/Doa)
 * - Sections 4–5: My Community (optional) & Recent Activity
 */
