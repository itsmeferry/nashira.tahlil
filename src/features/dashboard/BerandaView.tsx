import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AppWindow,
  AlertTriangle,
  Bell,
  BookMarked,
  BookOpen,
  Calculator,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  Feather,
  GripVertical,
  HeartHandshake,
  History,
  LayoutGrid,
  ListOrdered,
  LocateFixed,
  MapPin,
  Moon,
  Plus,
  RefreshCw,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sparkles,
  Users,
  WifiOff,
  X,
} from 'lucide-react';
import { Android17ProgressBar } from '../../components/Android17Controls';
import { EmptyAndErrorState } from '../../components/EmptyAndErrorState';
import { PrayerCountdownTicker } from '../../components/PrayerCountdownTicker';
import { PrayerReminderModal } from '../../components/PrayerReminderPanel';
import { PrayerWidgetModal } from '../../components/PrayerWidgetModal';
import { RegionPickerModal } from '../../components/RegionPickerModal';
import { ALL_APPROVED_MENUS, SemuaMenuModal } from '../../components/SemuaMenuModal';
import type { PrimaryNavId } from '../../components/shell/navigationConfig';
import type { IndonesiaRegion } from '../../data/indonesiaRegions';
import { useAppStrings } from '../../data/i18n';
import { OFFICIAL_TAGLINE, type AppLanguageCode } from '../../data/languages';
import { usePrayerTracker } from '../../hooks/usePrayerTracker';
import {
  DEFAULT_MENU_UTAMA_CONFIG,
  DEFAULT_MENU_UTAMA_ITEM_IDS,
  loadMenuUtamaConfig,
  saveMenuUtamaConfig,
  type MenuUtamaConfig,
} from '../../services/appStorageService';
import { gregorianToHijri } from '../islamic/KalenderHijriahView';
import {
  createDefaultRegionSelection,
  type PrayerKey,
  type RegionSelection,
} from '../../services/prayerTimesService';
import {
  buildWidgetStatePayload,
  loadPrayerWidgetPrefs,
  resolveRealtimeAtmosphere,
  savePrayerWidgetPrefs,
  syncPrayerWidgetToNativeAndroid,
  type PrayerWidgetPreferences,
  type PrayerWidgetThemeStyle,
  type SkyAtmospherePhase,
  type SkyPeriod,
} from '../../services/prayerWidgetService';
import {
  fetchRealtimeWeather,
  getActiveRealtimeWeatherCondition,
  getWeatherAwareSkyGradient,
  getWeatherDisplayLabel,
  type RealtimeWeatherCondition,
} from '../../services/weatherService';
import {
  formatShortTimestamp,
  readActualDashboardSnapshot,
} from './homeDashboardService';

const UNSELECTED_REGION_PICKER_FALLBACK: RegionSelection = {
  ...createDefaultRegionSelection(),
  region: {
    ...createDefaultRegionSelection().region,
    id: '',
    name: '',
  },
};

function getSkyPeriodBackdrop(
  phase: SkyAtmospherePhase,
  themeStyle: PrayerWidgetThemeStyle,
  resolvedDark: boolean
): string {
  if (themeStyle === 'dark-elegant') {
    return 'linear-gradient(158deg, #0C172B 0%, #162643 56%, #1D3156 100%)';
  }
  if (themeStyle === 'material-you') {
    return resolvedDark
      ? 'linear-gradient(158deg, color-mix(in srgb, var(--nashira-primary-container) 78%, #0E1728) 0%, color-mix(in srgb, var(--nashira-secondary-container) 70%, #14223B) 100%)'
      : 'linear-gradient(158deg, var(--nashira-primary) 0%, color-mix(in srgb, var(--nashira-primary) 72%, var(--nashira-secondary)) 100%)';
  }

  if (resolvedDark) {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #132042 0%, #393B6E 54%, #9E5968 100%)';
      case 'pagi-cerah':
        return 'linear-gradient(160deg, #12567D 0%, #1D7E9E 54%, #CF873E 100%)';
      case 'siang-terik':
        return 'linear-gradient(160deg, #0E548C 0%, #1576B8 55%, #1D90AD 100%)';
      case 'sore-ashar':
        return 'linear-gradient(160deg, #1E3E73 0%, #614275 52%, #C96432 100%)';
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #211E4D 0%, #732E57 52%, #D95334 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #071024 0%, #101F3E 56%, #182C54 100%)';
    }
  }

  switch (phase) {
    case 'subuh-fajar':
      return 'linear-gradient(160deg, #1B3766 0%, #494E82 54%, #BD6B65 100%)';
    case 'pagi-cerah':
      return 'linear-gradient(160deg, #126CA1 0%, #2692AB 54%, #DE9245 100%)';
    case 'siang-terik':
      return 'linear-gradient(160deg, #0B69AD 0%, #1687CC 56%, #2096BD 100%)';
    case 'sore-ashar':
      return 'linear-gradient(160deg, #21497A 0%, #684978 54%, #D9723B 100%)';
    case 'senja-maghrib':
      return 'linear-gradient(160deg, #262559 0%, #803460 54%, #E35D36 100%)';
    case 'malam-berbintang':
    default:
      return 'linear-gradient(160deg, #0B1733 0%, #15284D 58%, #1C3059 100%)';
  }
}

function getSkyPhaseDisplayLabel(phase: SkyAtmospherePhase, language: AppLanguageCode): string {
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

function resolveCelestialBadgeGradient(
  phase: SkyAtmospherePhase,
  weather: RealtimeWeatherCondition,
  resolvedDark: boolean
): string {
  if (weather === 'storm') {
    return resolvedDark
      ? 'linear-gradient(145deg, rgba(15,23,42,0.92) 0%, rgba(51,65,85,0.75) 100%)'
      : 'linear-gradient(145deg, rgba(203,213,225,0.95) 0%, rgba(148,163,184,0.9) 100%)';
  }
  if (weather === 'rain') {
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
  if (weather === 'cloudy' || weather === 'mist') {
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

function renderDynamicCelestialCorner(
  period: SkyPeriod,
  phase: SkyAtmospherePhase,
  weather: RealtimeWeatherCondition,
  resolvedDark: boolean,
  language: AppLanguageCode
) {
  const phaseLabel = getSkyPhaseDisplayLabel(phase, language);
  const weatherLabel = getWeatherDisplayLabel(weather, language === 'EN');
  const label = `${phaseLabel} · ${weatherLabel}`;
  const isNightOrb = period === 'malam' || phase === 'subuh-fajar';
  const isSunsetOrb = phase === 'sore-ashar' || phase === 'senja-maghrib';

  const badgeGradient = resolveCelestialBadgeGradient(phase, weather, resolvedDark);

  const borderGlow =
    weather === 'storm' || weather === 'rain'
      ? 'color-mix(in srgb, #60A5FA 42%, var(--nashira-outline))'
      : period === 'sore'
        ? 'color-mix(in srgb, #FB923C 48%, var(--nashira-outline))'
        : period === 'malam'
          ? 'color-mix(in srgb, #93C5FD 42%, var(--nashira-outline))'
          : 'color-mix(in srgb, var(--nashira-primary) 38%, var(--nashira-outline))';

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
      {/* 1. RAIN WEATHER SCENE (Realtime for Pagi/Siang/Sore/Malam) */}
      {weather === 'rain' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celRainCloud" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={period === 'malam' ? '#94A3B8' : '#F8FAFC'} />
              <stop offset="100%" stopColor={period === 'malam' ? '#475569' : '#CBD5E1'} />
            </linearGradient>
          </defs>
          {isNightOrb ? (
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
          )}
          <g className="nashira-cel-cloud-drift">
            <path
              d="M13 38 C13 32.5 17.5 28.5 23 29 C25.5 24 31.8 23 36 26.8 C39.2 25.5 43.8 27 44.8 31 C48.4 31.5 51 34.5 51 38.2 C51 41.4 48.3 43.8 45 43.8 L18.5 43.8 C15.2 43.8 13 41.2 13 38 Z"
              fill="url(#celRainCloud)"
            />
          </g>
          <g stroke={resolvedDark ? '#BAE6FD' : '#0284C7'} strokeWidth="2.1" strokeLinecap="round">
            <line x1="21" y1="45" x2="18.5" y2="51.5" className="nashira-cel-rain-drop" />
            <line x1="29" y1="46" x2="26.5" y2="52.5" className="nashira-cel-rain-drop" style={{ animationDelay: '0.28s' }} />
            <line x1="37" y1="45" x2="34.5" y2="51.5" className="nashira-cel-rain-drop" style={{ animationDelay: '0.56s' }} />
            <line x1="45" y1="46" x2="42.5" y2="52.5" className="nashira-cel-rain-drop" style={{ animationDelay: '0.82s' }} />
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

      {/* 3. CLOUDY WEATHER SCENE (Sun or Moon behind two drifting clouds) */}
      {weather === 'cloudy' && (
        <svg aria-hidden="true" viewBox="0 0 64 64" className="w-12 h-12 sm:w-14 sm:h-14 overflow-visible">
          <defs>
            <linearGradient id="celCloudyOrb" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={isSunsetOrb ? '#FDE68A' : '#FFFBEB'} />
              <stop offset="55%" stopColor={isSunsetOrb ? '#FB923C' : '#FCD34D'} />
              <stop offset="100%" stopColor={isSunsetOrb ? '#EA580C' : '#F59E0B'} />
            </linearGradient>
            <linearGradient id="celCloudFront" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#CBD5E1" />
            </linearGradient>
          </defs>
          {isNightOrb ? (
            <path
              d="M42 12 C34.5 12 28.5 18 28.5 25.5 C28.5 33 34.5 39 42 39 C45 39 47.8 38 50 36.2 C43.5 35.8 38.5 30.8 38.5 24.4 C38.5 19.2 42 14.8 46.8 13 C45.3 12.3 43.7 12 42 12 Z"
              fill="#FDE047"
              className="nashira-cel-moon-float"
            />
          ) : (
            <g className="nashira-cel-sun-pulse">
              <circle cx="40" cy="24" r="10.5" fill="url(#celCloudyOrb)" />
            </g>
          )}
          <g className="nashira-cel-cloud-drift-alt" opacity="0.82">
            <path
              d="M28 33 C28 29.5 31 27 34.5 27.3 C36.2 24.4 40.5 24 43 26.3 C45.4 25.7 48.2 27.1 48.6 29.6 C50.8 30 52 31.8 52 34 C52 36 50.3 37.5 48.2 37.5 L31.2 37.5 C29.4 37.5 28 35.6 28 33 Z"
              fill="#E2E8F0"
            />
          </g>
          <g className="nashira-cel-cloud-drift">
            <path
              d="M12 45 C12 39.2 16.8 35.2 22.5 35.6 C24.8 31 30.8 30 34.8 33.4 C37.8 32.2 42.4 33.6 43.2 37.4 C46.8 37.9 49.4 40.8 49.4 44.5 C49.4 47.6 46.8 50 43.5 50 L17.5 50 C14.2 50 12 47.8 12 45 Z"
              fill="url(#celCloudFront)"
            />
          </g>
        </svg>
      )}

      {/* 4. MIST / FOG WEATHER SCENE */}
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

function formatHijriDateReliable(date: Date): string {
  const h = gregorianToHijri(date);
  return `${h.day} ${h.monthName} ${h.year} H`;
}

function getCompactCalendarBoxes(
  language: AppLanguageCode,
  date = new Date()
): {
  masehiShort: string;
  hijriShort: string;
  gregorianFull: string;
} {
  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  let masehiShort = '';
  let gregorianFull = '';
  try {
    masehiShort = new Intl.DateTimeFormat(intlLocale, {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }).format(date);
    gregorianFull = new Intl.DateTimeFormat(intlLocale, {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(date);
  } catch {
    masehiShort = date.toLocaleDateString();
    gregorianFull = masehiShort;
  }

  const hijriShort = formatHijriDateReliable(date);

  return { masehiShort, hijriShort, gregorianFull };
}

function formatDateByLang(dateISO: string, language: AppLanguageCode): string {
  const parsed = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateISO;
  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  return new Intl.DateTimeFormat(intlLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(parsed);
}

export interface BerandaViewProps {
  resolvedDark: boolean;
  language?: AppLanguageCode;
  onNavigateRoute: (route: PrimaryNavId, contextLabel?: string) => void;
}

/**
 * HOME-01 Production Beranda Dashboard:
 * - Top Theme-Responsive Hero Banner ("Assalamu'alaikum," + golden mosque silhouette)
 * - Section 1: Theme-Responsive Prayer Schedule & Clock Hero Card
 * - Section 2: "Menu Utama" 3x4 shortcut grid + "Semua Menu" catalog modal
 * - Section 3: Continue Reading (Quran & Yasin/Tahlil/MC/Doa)
 * - Sections 4–5: My Community (optional) & Recent Activity
 */
export function BerandaView({
  resolvedDark,
  language = 'ID',
  onNavigateRoute,
}: BerandaViewProps) {
  const t = useAppStrings(language);
  const prayerTracker = usePrayerTracker({ enableScheduler: false });
  const {
    hasConfiguredLocation,
    regionStorageError,
    locationPermission,
    isOnline,
    regionSelection,
    schedule,
    reminderSettings,
    gpsStatus,
  } = prayerTracker;

  const [storageState, setStorageState] = useState(() => readActualDashboardSnapshot());
  const [regionModalOpen, setRegionModalOpen] = useState(false);
  const [reminderModalOpen, setReminderModalOpen] = useState(false);
  const [widgetModalOpen, setWidgetModalOpen] = useState(false);
  const [widgetPrefs, setWidgetPrefs] = useState<PrayerWidgetPreferences>(loadPrayerWidgetPrefs);
  const [allMenusOpen, setAllMenusOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const [menuConfig, setMenuConfig] = useState<MenuUtamaConfig>(loadMenuUtamaConfig);
  const [isCustomizingMenus, setIsCustomizingMenus] = useState(false);
  const [showAddMenuTray, setShowAddMenuTray] = useState(false);
  const [draggingMenuId, setDraggingMenuId] = useState<string | null>(null);
  const [dragOverlay, setDragOverlay] = useState<{
    itemId: string;
    pointerX: number;
    pointerY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
  } | null>(null);
  const [nowClock, setNowClock] = useState(() => new Date());
  const [weatherCondition, setWeatherCondition] = useState<RealtimeWeatherCondition>(() =>
    getActiveRealtimeWeatherCondition()
  );
  const menuTileRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const activeMenuItemsRef = useRef<{ id: string }[]>([]);
  const menuDragSessionRef = useRef<{
    itemId: string;
    currentIdx: number;
    startX: number;
    startY: number;
    offsetX: number;
    offsetY: number;
    width: number;
    height: number;
    activated: boolean;
    lastSwapAt: number;
  } | null>(null);

  const prevGpsStateRef = useRef(gpsStatus.state);

  const updateMenuConfig = useCallback(
    (updater: MenuUtamaConfig | ((prev: MenuUtamaConfig) => MenuUtamaConfig)) => {
      setMenuConfig((prev) => {
        const next = typeof updater === 'function' ? updater(prev) : updater;
        saveMenuUtamaConfig(next);
        return next;
      });
    },
    []
  );

  const reloadDashboardData = useCallback(() => {
    setStorageState(readActualDashboardSnapshot());
    prayerTracker.reloadRegionFromStorage();
  }, [prayerTracker]);

  useEffect(() => {
    const refreshClock = () => setNowClock(new Date());
    const id = window.setInterval(refreshClock, 15_000);
    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        refreshClock();
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.clearInterval(id);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  useEffect(() => {
    if (!isCustomizingMenus) {
      setShowAddMenuTray(false);
      menuDragSessionRef.current = null;
      setDraggingMenuId(null);
      setDragOverlay(null);
    }
  }, [isCustomizingMenus]);

  useEffect(() => {
    if (!showAddMenuTray || typeof window === 'undefined') return;
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') {
        setShowAddMenuTray(false);
      }
    };
    const onHandleBack = (ev: Event) => {
      ev.preventDefault();
      setShowAddMenuTray(false);
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('nashira-handle-back', onHandleBack);
    };
  }, [showAddMenuTray]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onStorage = () => {
      setStorageState(readActualDashboardSnapshot());
      prayerTracker.reloadRegionFromStorage();
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [prayerTracker]);

  useEffect(() => {
    if (prevGpsStateRef.current === 'locating' && gpsStatus.state === 'success') {
      setSuccessMessage(gpsStatus.message);
      void fetchRealtimeWeather(
        regionSelection.region.latitude,
        regionSelection.region.longitude,
        { forceRefresh: true }
      ).then(setWeatherCondition);
    }
    prevGpsStateRef.current = gpsStatus.state;
  }, [gpsStatus, regionSelection.region.latitude, regionSelection.region.longitude]);

  useEffect(() => {
    const lat = regionSelection.region.latitude;
    const lon = regionSelection.region.longitude;
    let cancelled = false;
    const loadWeather = async (forceRefresh = false) => {
      const cond = await fetchRealtimeWeather(lat, lon, { forceRefresh });
      if (!cancelled) setWeatherCondition(cond);
    };
    void loadWeather(false);

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void loadWeather(false);
      }
    };
    const onWeatherUpdated = (ev: Event) => {
      const cond = (ev as CustomEvent<RealtimeWeatherCondition>).detail;
      if (!cancelled && cond) {
        setWeatherCondition(cond);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('nashira-weather-updated', onWeatherUpdated);

    const timer = window.setInterval(() => {
      void loadWeather(true);
    }, 10 * 60 * 1000);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('nashira-weather-updated', onWeatherUpdated);
    };
  }, [regionSelection.region.latitude, regionSelection.region.longitude]);

  const activeSnapshot = storageState.snapshot;

  const calendarBoxes = getCompactCalendarBoxes(language, nowClock);
  const { skyPeriod, skyPhase } = resolveRealtimeAtmosphere(
    hasConfiguredLocation ? schedule : null,
    regionSelection.region.timezone,
    nowClock
  );
  const baseSkyBackdrop = getSkyPeriodBackdrop(skyPhase, widgetPrefs.themeStyle, resolvedDark);
  const skyBackdrop =
    widgetPrefs.themeStyle === 'realtime-sky'
      ? getWeatherAwareSkyGradient({
          period: skyPeriod,
          phase: skyPhase,
          weather: weatherCondition,
          resolvedDark,
          baseGradient: baseSkyBackdrop,
        })
      : baseSkyBackdrop;
  const hasStorageError = storageState.storageError || regionStorageError;
  const isLocationDenied =
    locationPermission === 'denied' ||
    (gpsStatus.state === 'error' && gpsStatus.reason === 'denied');

  const localizedPrayerNames: Record<PrayerKey, string> = {
    subuh: t.beranda.prayerSubuh,
    dzuhur: t.beranda.prayerDzuhur,
    ashar: t.beranda.prayerAshar,
    maghrib: t.beranda.prayerMaghrib,
    isya: t.beranda.prayerIsya,
  };

  useEffect(() => {
    const syncWidgetEvent = (ev: Event) => {
      const custom = ev as CustomEvent<PrayerWidgetPreferences>;
      if (custom.detail) setWidgetPrefs(custom.detail);
      else setWidgetPrefs(loadPrayerWidgetPrefs());
    };
    const openWidgetEvent = () => setWidgetModalOpen(true);
    window.addEventListener('nashira-widget-prefs-sync', syncWidgetEvent);
    window.addEventListener('nashira-open-widget-modal', openWidgetEvent);
    return () => {
      window.removeEventListener('nashira-widget-prefs-sync', syncWidgetEvent);
      window.removeEventListener('nashira-open-widget-modal', openWidgetEvent);
    };
  }, []);

  useEffect(() => {
    if (!hasConfiguredLocation) return;
    const payload = buildWidgetStatePayload({
      schedule,
      regionSelection,
      prefs: widgetPrefs,
      nowDate: nowClock,
      language,
      localizedPrayerNames: {
        subuh: t.beranda.prayerSubuh,
        dzuhur: t.beranda.prayerDzuhur,
        ashar: t.beranda.prayerAshar,
        maghrib: t.beranda.prayerMaghrib,
        isya: t.beranda.prayerIsya,
      },
    });
    syncPrayerWidgetToNativeAndroid(payload);
  }, [
    hasConfiguredLocation,
    language,
    nowClock,
    regionSelection,
    schedule,
    t.beranda.prayerAshar,
    t.beranda.prayerDzuhur,
    t.beranda.prayerIsya,
    t.beranda.prayerMaghrib,
    t.beranda.prayerSubuh,
    widgetPrefs,
  ]);

  const handleSelectRegion = (region: IndonesiaRegion) => {
    prayerTracker.selectManualRegion(region);
    setSuccessMessage(`Wilayah jadwal salat diatur ke ${region.name} (${region.timezone}).`);
  };

  const handleResetLocation = () => {
    prayerTracker.resetConfiguredLocation();
    setSuccessMessage('Pengaturan lokasi jadwal salat telah direset.');
  };

  const menuUtamaTiles = [
    {
      key: 'quran',
      label: t.beranda.menuTiles.quran,
      icon: BookOpen,
      onClick: () => onNavigateRoute('bacaan', 'Quran'),
    },
    {
      key: 'yasin',
      label: t.beranda.menuTiles.yasin,
      icon: BookMarked,
      onClick: () => onNavigateRoute('bacaan', 'Pintasan Beranda: Surat Yasin (Yasin)'),
    },
    {
      key: 'tahlil',
      label: t.beranda.menuTiles.tahlil,
      icon: ListOrdered,
      onClick: () => onNavigateRoute('bacaan', 'Tahlil'),
    },
    {
      key: 'dzikir-doa',
      label: t.beranda.menuTiles.dzikirDoa,
      icon: HeartHandshake,
      onClick: () => onNavigateRoute('bacaan', 'Dzikir & Doa'),
    },
    {
      key: 'wirid',
      label: t.beranda.menuTiles.wirid,
      icon: Feather,
      onClick: () => onNavigateRoute('bacaan', 'Wirid'),
    },
    {
      key: 'shalawat',
      label: t.beranda.menuTiles.shalawat,
      icon: Sparkles,
      onClick: () => onNavigateRoute('bacaan', 'Pintasan Beranda: Shalawat'),
    },
    {
      key: 'maulid',
      label: t.beranda.menuTiles.maulid,
      icon: Sparkles,
      onClick: () => onNavigateRoute('bacaan', 'Maulid & Qasidah'),
    },
    {
      key: 'zakat',
      label: t.beranda.menuTiles.zakat,
      icon: Calculator,
      onClick: () => onNavigateRoute('ibadah', 'Kalkulator Zakat'),
    },
    {
      key: 'kalender',
      label: t.beranda.menuTiles.kalender,
      icon: CalendarDays,
      onClick: () => onNavigateRoute('ibadah', 'Kalender Hijriah'),
    },
  ] as const;

  const shortBerandaTileLabelById = useMemo(() => {
    const labels: Record<string, string> = {};
    for (const tile of menuUtamaTiles) {
      const normalizedId = tile.key === 'zakat' ? 'zakat-calc' : tile.key;
      labels[normalizedId] = tile.label;
    }
    return labels;
  }, [t.beranda.menuTiles]);

  const catalogById = useMemo(() => {
    const map = new Map<
      string,
      {
        id: string;
        label: string;
        subtitle: string;
        icon: typeof BookOpen;
        route: PrimaryNavId;
        contextLabel?: string;
      }
    >();
    for (const item of ALL_APPROVED_MENUS) {
      const tr = t.menus.items[item.id];
      map.set(item.id, {
        id: item.id,
        label: shortBerandaTileLabelById[item.id] ?? tr?.label ?? item.label,
        subtitle: tr?.subtitle ?? item.subtitle,
        icon: item.icon,
        route: item.route,
        contextLabel: item.contextLabel,
      });
    }
    return map;
  }, [shortBerandaTileLabelById, t.menus.items]);

  const activeMenuItems = useMemo(() => {
    const resolved = menuConfig.itemIds
      .map((id) => catalogById.get(id === 'zakat' ? 'zakat-calc' : id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item));
    if (resolved.length > 0) return resolved;
    return DEFAULT_MENU_UTAMA_ITEM_IDS.map((id) => catalogById.get(id)).filter(
      (item): item is NonNullable<typeof item> => Boolean(item)
    );
  }, [catalogById, menuConfig.itemIds]);

  const activeMenuIdSet = useMemo(() => new Set(activeMenuItems.map((m) => m.id)), [activeMenuItems]);

  useEffect(() => {
    activeMenuItemsRef.current = activeMenuItems;
  }, [activeMenuItems]);

  const availableToAddMenus = useMemo(() => {
    return ALL_APPROVED_MENUS.map((item) => catalogById.get(item.id))
      .filter((item): item is NonNullable<typeof item> => Boolean(item))
      .filter((item) => !activeMenuIdSet.has(item.id));
  }, [activeMenuIdSet, catalogById]);

  useEffect(() => {
    if (showAddMenuTray && availableToAddMenus.length === 0) {
      setShowAddMenuTray(false);
    }
  }, [availableToAddMenus.length, showAddMenuTray]);

  const moveMenuTile = useCallback(
    (fromIdx: number, toIdx: number) => {
      updateMenuConfig((prev) => {
        const current = activeMenuItemsRef.current.map((m) => m.id);
        if (toIdx < 0 || toIdx >= current.length || fromIdx === toIdx) return prev;
        const [moved] = current.splice(fromIdx, 1);
        current.splice(toIdx, 0, moved);
        return { ...prev, itemIds: current };
      });
    },
    [updateMenuConfig]
  );

  const toggleMenuShortcut = (menuId: string) => {
    updateMenuConfig((prev) => {
      const exists = prev.itemIds.includes(menuId);
      if (exists) {
        if (prev.itemIds.length <= 1) return prev;
        return { ...prev, itemIds: prev.itemIds.filter((id) => id !== menuId) };
      }
      return { ...prev, itemIds: [...prev.itemIds, menuId] };
    });
  };

  useEffect(() => {
    if (!isCustomizingMenus || typeof window === 'undefined') return;

    const handleWindowPointerMove = (e: PointerEvent) => {
      const session = menuDragSessionRef.current;
      if (!session) return;
      const distMoved = Math.hypot(e.clientX - session.startX, e.clientY - session.startY);
      if (!session.activated) {
        if (distMoved < 8) return;
        session.activated = true;
        setDraggingMenuId(session.itemId);
      }

      setDragOverlay({
        itemId: session.itemId,
        pointerX: e.clientX,
        pointerY: e.clientY,
        offsetX: session.offsetX,
        offsetY: session.offsetY,
        width: session.width,
        height: session.height,
      });

      const now = Date.now();
      if (now - session.lastSwapAt < 140) return;

      const items = activeMenuItemsRef.current;
      let targetIdx = session.currentIdx;
      for (let i = 0; i < items.length; i += 1) {
        if (i === session.currentIdx) continue;
        const el = menuTileRefs.current[items[i].id];
        if (!el) continue;
        const rect = el.getBoundingClientRect();
        const padX = rect.width * 0.14;
        const padY = rect.height * 0.14;
        const insideHitbox =
          e.clientX >= rect.left + padX &&
          e.clientX <= rect.right - padX &&
          e.clientY >= rect.top + padY &&
          e.clientY <= rect.bottom - padY;
        if (insideHitbox) {
          targetIdx = i;
          break;
        }
      }

      if (targetIdx !== session.currentIdx) {
        moveMenuTile(session.currentIdx, targetIdx);
        session.currentIdx = targetIdx;
        session.lastSwapAt = now;
      }
    };

    const handleWindowPointerEnd = () => {
      if (!menuDragSessionRef.current) return;
      menuDragSessionRef.current = null;
      setDraggingMenuId(null);
      setDragOverlay(null);
    };

    window.addEventListener('pointermove', handleWindowPointerMove);
    window.addEventListener('pointerup', handleWindowPointerEnd);
    window.addEventListener('pointercancel', handleWindowPointerEnd);
    return () => {
      window.removeEventListener('pointermove', handleWindowPointerMove);
      window.removeEventListener('pointerup', handleWindowPointerEnd);
      window.removeEventListener('pointercancel', handleWindowPointerEnd);
    };
  }, [isCustomizingMenus, moveMenuTile]);

  const handleMenuTilePointerDown = (
    e: React.PointerEvent<HTMLElement>,
    itemId: string,
    idx: number
  ) => {
    if (!isCustomizingMenus || activeMenuItems.length < 2) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    menuDragSessionRef.current = {
      itemId,
      currentIdx: idx,
      startX: e.clientX,
      startY: e.clientY,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      width: rect.width,
      height: rect.height,
      activated: false,
      lastSwapAt: 0,
    };
  };

  const { continueReading, community, recentActivities } = activeSnapshot;

  return (
    <div className="space-y-5 max-w-5xl mx-auto">
      {/* Global State Banners: Offline / Storage Error / Success */}
      {!isOnline && (
        <div
          role="status"
          className="rounded-2xl border px-4 py-3 flex items-start gap-3 text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text)',
          }}
        >
          <WifiOff className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
          <div className="min-w-0 leading-snug">
            <span className="font-semibold">Mode Luring Aktif</span>
            <span className="mx-1.5" aria-hidden="true">
              ·
            </span>
            <span style={{ color: 'var(--nashira-text-muted)' }}>
              Jadwal sholat &amp; bacaan tersimpan tetap aktif offline; unduhan surah perdana &amp; GPS memerlukan koneksi internet.
            </span>
          </div>
        </div>
      )}

      {hasStorageError && (
        <div
          role="alert"
          className="rounded-2xl border px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-text)',
          }}
        >
          <div className="flex items-start gap-2.5 min-w-0">
            <AlertTriangle
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: 'var(--nashira-primary)' }}
            />
            <div className="leading-snug">
              <span className="font-semibold">Sebagian data lokal tidak dapat dibaca.</span>{' '}
              <span style={{ color: 'var(--nashira-text-muted)' }}>
                Muat ulang atau atur ulang preferensi terkait.
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={reloadDashboardData}
            className="nashira-tap min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Muat Ulang</span>
          </button>
        </div>
      )}

      {successMessage && (
        <div
          role="status"
          aria-live="polite"
          className="rounded-2xl border px-4 py-3 flex items-center justify-between gap-3 text-xs sm:text-sm"
          style={{
            backgroundColor: resolvedDark
              ? 'color-mix(in srgb, var(--nashira-primary-container) 45%, var(--nashira-surface))'
              : 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: resolvedDark ? 'var(--nashira-text)' : 'var(--nashira-on-primary-container)',
          }}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span className="font-medium leading-snug">{successMessage}</span>
          </div>
          <button
            type="button"
            onClick={() => setSuccessMessage(null)}
            aria-label="Tutup pesan keberhasilan"
            className="min-h-[36px] min-w-[36px] rounded-full flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* ===================================================================== */}
      {/* TOP HERO: Clean Compact Greeting + Tagline + Dynamic Celestial Corner */}
      {/* ===================================================================== */}
      <section
        aria-label="Sambutan Beranda"
        data-home-supporting="welcome-header"
        data-sky-period={skyPeriod}
        className="flex items-center justify-between gap-3 px-1 pt-0.5 pb-0"
      >
        <div className="min-w-0 space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <h1
              className="text-[1.45rem] sm:text-[1.9rem] font-extrabold tracking-tight leading-none"
              style={{ color: 'var(--nashira-text)' }}
            >
              {t.beranda.greeting}
            </h1>
            <span
              className="inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] sm:text-[11px] font-semibold tracking-wide"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--nashira-primary-container) 55%, var(--nashira-surface))',
                borderColor: 'color-mix(in srgb, var(--nashira-primary) 34%, var(--nashira-outline))',
                color: 'var(--nashira-primary)',
              }}
            >
              {OFFICIAL_TAGLINE}
            </span>
          </div>

          <p
            className="text-xs sm:text-sm max-w-md leading-snug line-clamp-2"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            {t.beranda.heroSubtitle}
          </p>
        </div>

        <div className="shrink-0 scale-90 sm:scale-100 origin-right">
          {renderDynamicCelestialCorner(
            skyPeriod,
            skyPhase,
            weatherCondition,
            resolvedDark,
            language
          )}
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 1. PRAYER SCHEDULE — Compact Sky, Real-Time Weather & Mosque Backdrop */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="home-section-prayer-schedule"
        data-home-section="prayer-schedule"
        data-sky-period={skyPeriod}
        data-sky-phase={skyPhase}
        data-weather-condition={weatherCondition}
        data-widget-size={widgetPrefs.homeSize}
        className="relative overflow-hidden rounded-[26px] p-4 sm:p-5 text-white space-y-2.5 border transition-colors duration-500"
        style={{
          background: skyBackdrop,
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 42%, rgba(255,255,255,0.22))',
          boxShadow: 'var(--nashira-elevation-2)',
        }}
      >
        <h2 id="home-section-prayer-schedule" className="sr-only">
          Jadwal Salat
        </h2>

        {/* Animated Real-Time Weather Sky + Refined Lower-Horizon Mosque Silhouette */}
        <svg
          aria-hidden="true"
          viewBox="0 0 420 220"
          preserveAspectRatio="xMidYMax slice"
          className="pointer-events-none select-none absolute inset-0 w-full h-full"
        >
          <defs>
            <radialGradient id={`nashiraHorizonGlow-${skyPhase}`} cx="50%" cy="84%" r="58%">
              <stop
                offset="0%"
                stopColor={
                  skyPhase === 'subuh-fajar'
                    ? '#F9A8D4'
                    : skyPhase === 'pagi-cerah'
                      ? weatherCondition === 'rain' || weatherCondition === 'storm'
                        ? '#93C5FD'
                        : '#FDE68A'
                      : skyPhase === 'siang-terik'
                        ? weatherCondition === 'rain' || weatherCondition === 'storm'
                          ? '#7DD3FC'
                          : '#BAE6FD'
                        : skyPhase === 'sore-ashar'
                          ? '#FDBA74'
                          : skyPhase === 'senja-maghrib'
                            ? '#FB923C'
                            : '#818CF8'
                }
                stopOpacity={weatherCondition === 'rain' || weatherCondition === 'storm' ? '0.24' : '0.36'}
              />
              <stop offset="100%" stopColor="#000000" stopOpacity="0" />
            </radialGradient>

            <linearGradient id={`nashiraDistantSkyline-${skyPhase}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0F2942" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#070D19" stopOpacity="0.48" />
            </linearGradient>

            <linearGradient id={`nashiraMosqueSilhouette-${skyPhase}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#0A1930" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#040812" stopOpacity="0.86" />
            </linearGradient>

            <linearGradient id={`nashiraPortalWarm-${skyPhase}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop
                offset="0%"
                stopColor="#FEF3C7"
                stopOpacity={skyPeriod === 'siang' ? '0.28' : '0.68'}
              />
              <stop
                offset="100%"
                stopColor="#F59E0B"
                stopOpacity={skyPeriod === 'siang' ? '0.18' : '0.42'}
              />
            </linearGradient>

            <linearGradient id={`nashiraTextScrim-${skyPhase}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#040918" stopOpacity={skyPeriod === 'pagi' || skyPeriod === 'siang' ? '0.16' : '0.24'} />
              <stop offset="55%" stopColor="#040918" stopOpacity={skyPeriod === 'pagi' || skyPeriod === 'siang' ? '0.08' : '0.14'} />
              <stop offset="100%" stopColor="#040918" stopOpacity="0.30" />
            </linearGradient>
          </defs>

          <rect x="0" y="0" width="420" height="220" fill={`url(#nashiraHorizonGlow-${skyPhase})`} />

          {/* Sky Celestial Elements (Stars/Moon in Dawn/Dusk/Night when not Stormy) */}
          {(skyPhase === 'subuh-fajar' || skyPhase === 'senja-maghrib' || skyPhase === 'malam-berbintang') &&
            weatherCondition !== 'storm' && (
              <g opacity={weatherCondition === 'rain' || weatherCondition === 'cloudy' ? 0.35 : 0.95}>
                <path
                  d="M356 18 C346 18 338 26 338 36 C338 46 346 54 356 54 C361 54 365 52 368 49 C359 49 352 43 352 34 C352 27 357 21 365 19 C362 18.4 359 18 356 18 Z"
                  fill="#FDE68A"
                  fillOpacity="0.72"
                  className="nashira-cel-moon-float"
                />
                <circle cx="64" cy="28" r="1.2" fill="#FFFFFF" className="nashira-star-twinkle-slow" />
                <circle cx="148" cy="20" r="1.1" fill="#E2E8F0" className="nashira-star-twinkle" />
                <circle cx="228" cy="30" r="1.3" fill="#FDE68A" className="nashira-star-twinkle-slow" />
                <circle cx="312" cy="26" r="1.1" fill="#FFFFFF" className="nashira-star-twinkle" />
              </g>
            )}

          {/* Clear Daylight & Golden Hour Sunbeams */}
          {weatherCondition === 'clear' &&
            (skyPhase === 'pagi-cerah' || skyPhase === 'siang-terik' || skyPhase === 'sore-ashar') && (
              <g>
                <circle
                  cx="362"
                  cy="36"
                  r={skyPhase === 'sore-ashar' ? '22' : '16'}
                  fill={skyPhase === 'sore-ashar' ? '#FB923C' : '#FEF08A'}
                  fillOpacity="0.34"
                  className="nashira-cel-sun-pulse"
                />
                <circle
                  cx="362"
                  cy="36"
                  r="9"
                  fill={skyPhase === 'sore-ashar' ? '#FDBA74' : '#FEF9C3'}
                  fillOpacity="0.65"
                />
                <polygon
                  points="360,36 250,188 318,188"
                  fill={skyPhase === 'sore-ashar' ? '#FDBA74' : '#FEF9C3'}
                  fillOpacity="0.08"
                />
                <polygon
                  points="360,36 188,188 238,188"
                  fill={skyPhase === 'sore-ashar' ? '#FDBA74' : '#FEF9C3'}
                  fillOpacity="0.05"
                />
              </g>
            )}

          {/* Drifting Real-Time Cloud Layer (Cloudy, Rain, Storm) */}
          {(weatherCondition === 'cloudy' || weatherCondition === 'rain' || weatherCondition === 'storm') && (
            <g className="nashira-cloud-drift">
              <path
                d="M24 54 C36 40 62 39 74 49 C88 42 110 47 115 59 C125 60 132 67 132 75 L16 75 C16 64 19 58 24 54 Z"
                fill={weatherCondition === 'storm' ? '#334155' : '#E2E8F0'}
                fillOpacity={weatherCondition === 'storm' ? '0.48' : '0.28'}
              />
              <path
                d="M236 44 C252 27 284 26 300 38 C318 30 344 37 350 51 C364 52 374 61 374 71 L226 71 C226 57 230 49 236 44 Z"
                fill={weatherCondition === 'storm' ? '#1E293B' : '#F8FAFC'}
                fillOpacity={weatherCondition === 'storm' ? '0.56' : '0.3'}
              />
              <path
                d="M128 74 C142 62 168 62 180 71 C194 65 212 70 216 80 L122 80 C122 77 124 75 128 74 Z"
                fill="#CBD5E1"
                fillOpacity="0.2"
              />
            </g>
          )}

          {/* Animated Storm Lightning Sheet Flash */}
          {weatherCondition === 'storm' && (
            <rect x="0" y="0" width="420" height="175" fill="#E0F2FE" className="nashira-lightning-flash" />
          )}

          {/* Animated Rain Streaks Across Sky & Mosque Horizon */}
          {(weatherCondition === 'rain' || weatherCondition === 'storm') && (
            <g stroke="#E0F2FE" strokeLinecap="round">
              {[
                { x: 38, y: 8, len: 18, delay: '0s', dur: '1.2s' },
                { x: 76, y: 18, len: 22, delay: '0.4s', dur: '1.35s' },
                { x: 118, y: 4, len: 16, delay: '0.8s', dur: '1.15s' },
                { x: 162, y: 20, len: 21, delay: '0.2s', dur: '1.4s' },
                { x: 206, y: 10, len: 19, delay: '0.6s', dur: '1.25s' },
                { x: 254, y: 14, len: 22, delay: '0.1s', dur: '1.3s' },
                { x: 298, y: 6, len: 17, delay: '0.5s', dur: '1.18s' },
                { x: 342, y: 22, len: 20, delay: '0.9s', dur: '1.38s' },
                { x: 386, y: 12, len: 18, delay: '0.3s', dur: '1.22s' },
              ].map((drop, i) => (
                <line
                  key={i}
                  x1={drop.x}
                  y1={drop.y}
                  x2={drop.x - 7}
                  y2={drop.y + drop.len}
                  strokeWidth={weatherCondition === 'storm' ? '1.8' : '1.45'}
                  strokeOpacity={weatherCondition === 'storm' ? '0.68' : '0.58'}
                  className="nashira-rain-streak"
                  style={{ animationDelay: drop.delay, animationDuration: drop.dur }}
                />
              ))}
            </g>
          )}

          {/* Misty Floating Horizon Bands */}
          {weatherCondition === 'mist' && (
            <g className="nashira-mist-float">
              <rect x="-10" y="138" width="260" height="16" rx="8" fill="#E2E8F0" fillOpacity="0.2" />
              <rect x="160" y="158" width="270" height="18" rx="9" fill="#F1F5F9" fillOpacity="0.22" />
              <rect x="40" y="178" width="340" height="14" rx="7" fill="#E2E8F0" fillOpacity="0.18" />
            </g>
          )}

          {/* Distant Side Mosque Skyline Silhouettes */}
          <g fill={`url(#nashiraDistantSkyline-${skyPhase})`}>
            <rect x="24" y="138" width="5" height="62" />
            <path d="M22 138 L26.5 124 L31 138 Z" />
            <path d="M40 200 L40 178 C40 164 68 164 68 178 L68 200 Z" />
            <path d="M348 200 L348 176 C348 162 376 162 376 176 L376 200 Z" />
            <rect x="386" y="136" width="5" height="64" />
            <path d="M384 136 L388.5 122 L393 136 Z" />
          </g>

          {/* Anchored Lower-Horizon Central Mosque Silhouette (Crisp Grand Domes & Minarets) */}
          <g fill={`url(#nashiraMosqueSilhouette-${skyPhase})`}>
            {/* Left Minaret */}
            <rect x="112" y="128" width="9" height="84" rx="1" />
            <rect x="109" y="144" width="15" height="3" rx="1.5" />
            <path d="M110.5 128 C110.5 119 116.5 113 116.5 108 C116.5 113 122.5 119 122.5 128 Z" />
            <rect x="115.9" y="100" width="1.2" height="8" />

            {/* Right Tall Minaret */}
            <rect x="299" y="112" width="11" height="100" rx="1" />
            <rect x="296" y="130" width="17" height="3.2" rx="1.5" />
            <rect x="297" y="162" width="15" height="2.8" rx="1.4" />
            <path d="M297.5 112 C297.5 102 304.5 94 304.5 88 C304.5 94 311.5 102 311.5 112 Z" />
            <rect x="303.9" y="79" width="1.2" height="9" />

            {/* Flanking Wing Domes */}
            <path d="M134 176 C132 162 143 152 150 147 C157 152 168 162 166 176 Z" />
            <rect x="130" y="176" width="40" height="40" />
            <path d="M254 176 C252 162 263 152 270 147 C277 152 288 162 286 176 Z" />
            <rect x="250" y="176" width="40" height="40" />

            {/* Grand Central Onion Dome */}
            <path d="M174 166 C168 142 192 126 210 112 C228 126 252 142 246 166 Z" />
            <rect x="209.3" y="100" width="1.4" height="13" />
            <path d="M209 95 A3.8 3.8 0 1 0 213 99 A2.8 2.8 0 1 1 209 95 Z" fill="#FDE68A" fillOpacity="0.65" />
            <rect x="171" y="166" width="78" height="54" />
            <rect x="169" y="164" width="82" height="3.5" rx="1" />
          </g>

          {/* Subtle Illuminated Mosque Arched Windows */}
          <g className="nashira-portal-glow">
            {[183, 195, 207, 219, 231].map((wx) => (
              <path
                key={wx}
                d={`M${wx} 184 L${wx} 177 C${wx} 174 ${wx + 5.5} 174 ${wx + 5.5} 177 L${wx + 5.5} 184 Z`}
                fill={`url(#nashiraPortalWarm-${skyPhase})`}
              />
            ))}
            <path
              d="M201 214 L201 196 C201 189 210 184 210 184 C210 184 219 189 219 196 L219 214 Z"
              fill={`url(#nashiraPortalWarm-${skyPhase})`}
            />
          </g>

          {/* Horizon Contour Silhouette */}
          <path
            d="M0 198 C80 188 156 196 220 202 C292 208 356 190 420 196 L420 220 L0 220 Z"
            fill="#040813"
            fillOpacity="0.72"
          />

          {/* Readability Scrim Ensuring Crisp Text & Tile Contrast */}
          <rect x="0" y="0" width="420" height="220" fill={`url(#nashiraTextScrim-${skyPhase})`} />
        </svg>

        {hasConfiguredLocation ? (
          <div className="relative z-10 space-y-2.5">
            {/* Compact Header Bar: Location Pill + Single-Line Tool Cluster */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
              <div className="flex items-center justify-between gap-1.5 min-w-0">
                <button
                  type="button"
                  onClick={() => setRegionModalOpen(true)}
                  className="nashira-tap min-h-[34px] px-3 py-1 rounded-full border text-[11px] sm:text-xs font-medium inline-flex items-center gap-1.5 text-white cursor-pointer max-w-full hover:bg-white/20 transition-colors"
                  style={{
                    backgroundColor: 'rgba(8, 16, 36, 0.36)',
                    borderColor: 'rgba(255,255,255,0.2)',
                  }}
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0 text-white/95" />
                  <span className="truncate font-semibold">
                    {regionSelection.region.name} · {regionSelection.region.timezone}
                  </span>
                </button>

                <button
                  type="button"
                  onClick={handleResetLocation}
                  aria-label={t.beranda.resetBtn}
                  title={t.beranda.resetBtn}
                  className="sm:hidden min-h-[34px] min-w-[34px] rounded-full border flex items-center justify-center text-white/80 hover:text-white cursor-pointer shrink-0"
                  style={{
                    backgroundColor: 'rgba(8, 16, 36, 0.3)',
                    borderColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="flex items-center gap-1 overflow-x-auto pb-0.5 sm:pb-0">
                <button
                  type="button"
                  onClick={() => {
                    void prayerTracker.detectGpsLocation();
                  }}
                  disabled={gpsStatus.state === 'locating'}
                  aria-label="Perbarui lokasi GPS saat ini"
                  className="nashira-tap min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 text-white cursor-pointer disabled:opacity-60 hover:bg-white/20 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'rgba(8, 16, 36, 0.32)',
                    borderColor: 'rgba(255,255,255,0.18)',
                  }}
                >
                  <LocateFixed className="w-3.5 h-3.5 text-white/95" />
                  <span>{gpsStatus.state === 'locating' ? t.beranda.locatingBtn : t.beranda.gpsBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setRegionModalOpen(true)}
                  className="nashira-tap min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-semibold text-white cursor-pointer hover:bg-white/20 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'rgba(8, 16, 36, 0.32)',
                    borderColor: 'rgba(255,255,255,0.18)',
                  }}
                >
                  {t.beranda.prayerChangeRegion}
                </button>
                <button
                  type="button"
                  onClick={() => setReminderModalOpen(true)}
                  aria-label={t.settings.rowPrayerTitle}
                  className="nashira-tap min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 text-white cursor-pointer hover:bg-white/20 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'rgba(8, 16, 36, 0.32)',
                    borderColor: 'rgba(255,255,255,0.18)',
                  }}
                >
                  <Bell className="w-3.5 h-3.5 text-white/95" />
                  <span>{t.beranda.adzanBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWidgetModalOpen(true)}
                  aria-label={language === 'EN' ? 'Configure Prayer Widgets' : 'Atur Widget Sholat'}
                  className="nashira-tap min-h-[34px] px-2.5 py-1 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1 text-white cursor-pointer hover:bg-white/20 whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'rgba(8, 16, 36, 0.42)',
                    borderColor: 'rgba(255,255,255,0.24)',
                  }}
                >
                  <AppWindow className="w-3.5 h-3.5 text-white/95" />
                  <span>Widget</span>
                </button>
                <button
                  type="button"
                  onClick={handleResetLocation}
                  aria-label={t.beranda.resetBtn}
                  className="hidden sm:inline-flex min-h-[34px] px-2 py-1 rounded-full text-[11px] font-medium items-center gap-1 text-white/80 hover:text-white cursor-pointer shrink-0"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>{t.beranda.resetBtn}</span>
                </button>
              </div>
            </div>

            {gpsStatus.state === 'error' && (
              <div
                role="alert"
                className="rounded-2xl border px-3 py-2 text-xs flex items-start gap-2 text-white"
                style={{
                  backgroundColor: 'rgba(8, 16, 36, 0.45)',
                  borderColor: 'rgba(255,255,255,0.22)',
                }}
              >
                <ShieldAlert
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'color-mix(in srgb, var(--nashira-primary-container) 92%, #FFFFFF)' }}
                />
                <span>{gpsStatus.message}</span>
              </div>
            )}

            {/* Live Clean Local Clock + Qibla Shortcut + Countdown Pill */}
            <PrayerCountdownTicker
              variant="clean-hero"
              nextPrayerLabel={localizedPrayerNames[schedule.nextPrayerKey]}
              nextPrayerTimeFormatted={schedule.nextPrayerTimeFormatted}
              nextPrayerTimestampMs={schedule.nextPrayerTimestampMs}
              prevBoundaryMs={schedule.prevBoundaryMs}
              isTomorrowNextPrayer={schedule.isTomorrowNextPrayer}
              tomorrowSuffix={t.beranda.prayerTomorrowSuffix}
              upcomingPrefix={t.beranda.prayerUpcomingPrefix}
              timezone={regionSelection.region.timezone}
              hourUnit={t.beranda.unitHourShort}
              minUnit={t.beranda.unitMinShort}
              secUnit={t.beranda.unitSecShort}
              countdownSuffix={t.beranda.prayerCountdownSuffix}
              localTimePrefix={t.beranda.prayerLocalTimePrefix}
              hourWord={t.beranda.countdownHourWord}
              minWord={t.beranda.countdownMinWord}
              secWord={t.beranda.countdownSecWord}
              towardsWord={t.beranda.countdownTowardsWord}
              timePrefix={t.beranda.countdownTimePrefix}
              qiblaLabel={t.beranda.qiblaLabel}
              onOpenQibla={() => onNavigateRoute('ibadah', 'Kiblat')}
              onOpenReminder={() => setReminderModalOpen(true)}
            />

            {/* Two Side-by-Side Frosted Date Cards: Shown in 4x2 Large Widget Size */}
            {widgetPrefs.homeSize === 'large' && (
              <div className="grid grid-cols-2 gap-2">
                <div
                  className="rounded-xl border px-3 py-1.5"
                  style={{
                    backgroundColor: 'rgba(8, 16, 36, 0.38)',
                    borderColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-medium text-white/80">
                    <Calendar className="w-3 h-3 shrink-0" />
                    <span>{t.beranda.masehiLabel}</span>
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5 truncate capitalize">
                    {calendarBoxes.masehiShort}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onNavigateRoute('ibadah', 'Kalender Hijriah')}
                  className="rounded-xl border px-3 py-1.5 text-left cursor-pointer hover:bg-white/15 transition-colors"
                  style={{
                    backgroundColor: 'rgba(8, 16, 36, 0.38)',
                    borderColor: 'rgba(255,255,255,0.16)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-[10px] font-medium text-white/80">
                    <Moon className="w-3 h-3 shrink-0" />
                    <span>{t.beranda.hijriLabel}</span>
                  </div>
                  <div className="text-xs font-bold text-white mt-0.5 truncate">
                    {calendarBoxes.hijriShort}
                  </div>
                </button>
              </div>
            )}

            {/* Clean Compact 5-Waktu Prayer Bar: Shown in Medium (4x1) and Large (4x2) Widget Sizes */}
            {widgetPrefs.homeSize !== 'compact' && (
              <div className="grid grid-cols-5 gap-1.5 text-center">
                {schedule.slots.map((slot) => (
                  <button
                    key={slot.key}
                    type="button"
                    onClick={() => onNavigateRoute('ibadah')}
                    className="nashira-tap rounded-xl border py-1.5 px-1 min-w-0 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: slot.isNext
                        ? 'rgba(255,255,255,0.96)'
                        : 'rgba(8, 16, 36, 0.42)',
                      borderColor: slot.isNext
                        ? '#FFFFFF'
                        : 'rgba(255,255,255,0.18)',
                      color: slot.isNext
                        ? resolvedDark
                          ? 'var(--nashira-primary-container)'
                          : 'var(--nashira-primary)'
                        : '#FFFFFF',
                    }}
                  >
                    <div
                      className="text-[10px] sm:text-xs font-medium truncate"
                      style={{ opacity: slot.isNext ? 0.88 : 0.84 }}
                    >
                      {localizedPrayerNames[slot.key]}
                    </div>
                    <div className="text-[11px] sm:text-xs font-bold tabular-nums mt-0.5">
                      {slot.timeFormatted}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* Authentic Unconfigured Setup State inside Clean Green Card (NO fake Jakarta fallback!) */
          <div className="relative z-10 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-3.5 min-w-0">
                <div
                  className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'rgba(255,255,255,0.16)',
                    color: 'color-mix(in srgb, var(--nashira-primary-container) 92%, #FFFFFF)',
                  }}
                >
                  {isLocationDenied ? (
                    <ShieldAlert className="w-5 h-5" />
                  ) : (
                    <MapPin className="w-5 h-5" />
                  )}
                </div>
                <div className="space-y-1 min-w-0">
                  <div className="text-base sm:text-lg font-bold text-white">
                    {isLocationDenied
                      ? t.beranda.locationDeniedTitle
                      : t.beranda.locationSetupTitle}
                  </div>
                  <p className="text-xs sm:text-sm leading-relaxed text-white/85">
                    {isLocationDenied
                      ? t.beranda.locationDeniedDesc
                      : t.beranda.locationSetupDesc}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onNavigateRoute('ibadah', 'Kiblat')}
                aria-label={t.beranda.qiblaLabel}
                title={t.beranda.qiblaLabel}
                className="nashira-tap w-11 h-11 rounded-2xl border flex items-center justify-center text-white cursor-pointer shrink-0 hover:bg-white/20"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  borderColor: 'rgba(255,255,255,0.2)',
                }}
              >
                <Compass className="w-5 h-5" />
              </button>
            </div>

            {gpsStatus.state === 'error' && gpsStatus.reason !== 'denied' && (
              <div
                role="alert"
                className="rounded-2xl border px-3.5 py-2.5 text-xs text-white"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.12)',
                  borderColor: 'rgba(255,255,255,0.22)',
                }}
              >
                {gpsStatus.message}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <div
                className="rounded-2xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.09)',
                  borderColor: 'rgba(255,255,255,0.14)',
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.beranda.masehiLabel}</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate capitalize">
                  {calendarBoxes.masehiShort}
                </div>
              </div>

              <div
                className="rounded-2xl border px-3.5 py-2.5"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.09)',
                  borderColor: 'rgba(255,255,255,0.14)',
                }}
              >
                <div className="flex items-center gap-1.5 text-[11px] font-medium text-white/75">
                  <Moon className="w-3.5 h-3.5 shrink-0" />
                  <span>{t.beranda.hijriLabel}</span>
                </div>
                <div className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">
                  {calendarBoxes.hijriShort}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={prayerTracker.detectGpsLocation}
                disabled={gpsStatus.state === 'locating'}
                className="nashira-tap min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-2 cursor-pointer disabled:opacity-65 whitespace-nowrap shadow-sm"
                style={{
                  backgroundColor: resolvedDark ? 'var(--nashira-primary)' : '#FFFFFF',
                  color: resolvedDark ? 'var(--nashira-on-primary)' : 'var(--nashira-primary)',
                }}
              >
                <LocateFixed className="w-4 h-4 shrink-0" />
                <span>
                  {gpsStatus.state === 'locating' ? t.beranda.locatingBtn : t.ibadah.activateGpsBtn}
                </span>
              </button>

              <button
                type="button"
                onClick={() => setRegionModalOpen(true)}
                className="nashira-tap min-h-[44px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap text-white hover:bg-white/20"
                style={{
                  backgroundColor: 'rgba(255,255,255,0.14)',
                  borderColor: 'rgba(255,255,255,0.24)',
                }}
              >
                <MapPin
                  className="w-4 h-4 shrink-0"
                  style={{ color: 'color-mix(in srgb, var(--nashira-primary-container) 92%, #FFFFFF)' }}
                />
                <span>{t.beranda.manualCityBtn}</span>
              </button>
            </div>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 2. QUICK ACCESS: Android 17 Quick-Settings "Menu Utama" + Card Tray  */}
      {/* ===================================================================== */}
      <section aria-labelledby="home-section-quick-access" data-home-section="quick-access" className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2 px-0.5">
          <h2 id="home-section-quick-access" className="text-sm sm:text-base font-bold tracking-tight">
            {t.beranda.menuUtamaTitle}
          </h2>

          <div className="flex items-center gap-1.5">
            {isCustomizingMenus && (
              <button
                type="button"
                onClick={() =>
                  updateMenuConfig({
                    ...DEFAULT_MENU_UTAMA_CONFIG,
                    itemIds: [...DEFAULT_MENU_UTAMA_ITEM_IDS],
                  })
                }
                className="min-h-[36px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1 cursor-pointer whitespace-nowrap shrink-0 nashira-tap"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text)',
                }}
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsCustomizingMenus((prev) => !prev)}
              aria-pressed={isCustomizingMenus}
              className="min-h-[36px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 nashira-tap transition-colors"
              style={{
                backgroundColor: isCustomizingMenus
                  ? 'var(--nashira-primary)'
                  : 'var(--nashira-surface-container)',
                borderColor: isCustomizingMenus ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: isCustomizingMenus ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
              }}
            >
              {isCustomizingMenus ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{language === 'EN' ? 'Done' : language === 'MS' ? 'Selesai' : 'Selesai'}</span>
                </>
              ) : (
                <>
                  <SlidersHorizontal className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                  <span>{language === 'EN' ? 'Edit' : language === 'MS' ? 'Susun' : 'Atur'}</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setAllMenusOpen(true)}
              className="min-h-[36px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 nashira-tap"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-primary)',
              }}
            >
              <LayoutGrid className="w-3.5 h-3.5" />
              <span>{t.beranda.allMenusBtn}</span>
            </button>
          </div>
        </div>

        {isCustomizingMenus && (
          <p className="text-[11px] sm:text-xs px-0.5 leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
            {language === 'EN'
              ? 'Drag any card directly to reorder, tap × to remove, or tap + to add more menus.'
              : 'Tahan dan seret langsung kartu mana saja untuk pindah posisi, ketuk × untuk hapus, atau + untuk menambah menu.'}
          </p>
        )}

        {/* Active Android 17 Material You Tonal Menu Grid */}
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
          {activeMenuItems.map((tile, idx) => {
            const Icon = tile.icon;
            const isDragging = draggingMenuId === tile.id;
            const tonalRole = idx % 3;
            const iconBg =
              tonalRole === 0
                ? 'var(--nashira-primary-container)'
                : tonalRole === 1
                  ? 'var(--nashira-secondary-container)'
                  : 'color-mix(in srgb, var(--nashira-tertiary) 18%, var(--nashira-primary-container))';
            const iconFg =
              tonalRole === 0
                ? 'var(--nashira-on-primary-container)'
                : tonalRole === 1
                  ? 'var(--nashira-on-secondary-container)'
                  : 'var(--nashira-on-primary-container)';
            const cardTint =
              tonalRole === 0
                ? resolvedDark
                  ? 'color-mix(in srgb, var(--nashira-primary-container) 22%, var(--nashira-surface))'
                  : 'color-mix(in srgb, var(--nashira-primary-container) 34%, var(--nashira-surface))'
                : tonalRole === 1
                  ? resolvedDark
                    ? 'color-mix(in srgb, var(--nashira-secondary-container) 24%, var(--nashira-surface))'
                    : 'color-mix(in srgb, var(--nashira-secondary-container) 36%, var(--nashira-surface))'
                  : resolvedDark
                    ? 'color-mix(in srgb, var(--nashira-tertiary) 14%, var(--nashira-surface))'
                    : 'color-mix(in srgb, var(--nashira-tertiary) 10%, var(--nashira-surface))';

            return (
              <div
                key={tile.id}
                ref={(el) => {
                  menuTileRefs.current[tile.id] = el;
                }}
                onPointerDown={
                  isCustomizingMenus ? (e) => handleMenuTilePointerDown(e, tile.id, idx) : undefined
                }
                className={`relative rounded-[24px] transition-all duration-200 overflow-hidden ${
                  isCustomizingMenus ? 'cursor-grab active:cursor-grabbing select-none' : ''
                } ${
                  isCustomizingMenus && !isDragging ? 'nashira-menu-wiggle' : ''
                } ${isDragging ? 'border-2 border-dashed' : 'border'}`}
                style={{
                  touchAction: isCustomizingMenus ? 'none' : undefined,
                  animationDelay: isCustomizingMenus && !isDragging ? `${(idx % 4) * 65}ms` : undefined,
                  backgroundColor: isDragging
                    ? 'color-mix(in srgb, var(--nashira-primary-container) 28%, transparent)'
                    : cardTint,
                  borderColor: isDragging
                    ? 'var(--nashira-primary)'
                    : isCustomizingMenus
                      ? 'color-mix(in srgb, var(--nashira-primary) 54%, var(--nashira-outline))'
                      : 'color-mix(in srgb, var(--nashira-outline) 85%, transparent)',
                  boxShadow: isDragging ? 'none' : 'var(--nashira-elevation-1)',
                  opacity: isDragging ? 0.55 : 1,
                }}
              >
                {isCustomizingMenus ? (
                  <div className="p-3 sm:p-3.5 flex flex-col items-center justify-center gap-2 text-center min-h-[96px] sm:min-h-[104px] relative">
                    <span
                      aria-hidden="true"
                      className="absolute top-2 left-2 w-6 h-6 rounded-full flex items-center justify-center opacity-70"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      <GripVertical className="w-3.5 h-3.5" />
                    </span>

                    <button
                      type="button"
                      disabled={activeMenuItems.length <= 1}
                      onPointerDown={(e) => e.stopPropagation()}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleMenuShortcut(tile.id);
                      }}
                      aria-label={`Hapus ${tile.label} dari Menu Utama`}
                      className="absolute top-1.5 right-1.5 min-h-[30px] min-w-[30px] rounded-full border flex items-center justify-center cursor-pointer disabled:opacity-35 shadow-xs"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>

                    <div
                      className="w-11 h-11 rounded-[16px] flex items-center justify-center border mt-1"
                      style={{
                        backgroundColor: iconBg,
                        color: iconFg,
                        borderColor: 'color-mix(in srgb, var(--nashira-primary) 18%, transparent)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="text-[11px] sm:text-xs font-bold leading-tight tracking-tight truncate max-w-full px-1">
                      {tile.label}
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => onNavigateRoute(tile.route, tile.contextLabel)}
                    className="nashira-tap w-full h-full cursor-pointer transition-colors hover:brightness-[0.98] p-3 sm:p-3.5 flex flex-col items-center justify-center gap-2 text-center min-h-[96px] sm:min-h-[104px]"
                  >
                    <div
                      className="w-11 h-11 rounded-[16px] flex items-center justify-center shrink-0 border"
                      style={{
                        backgroundColor: iconBg,
                        color: iconFg,
                        borderColor: 'color-mix(in srgb, var(--nashira-primary) 18%, transparent)',
                      }}
                    >
                      <Icon className="w-5 h-5" />
                    </div>
                    <div className="min-w-0 max-w-full">
                      <div className="text-[11px] sm:text-xs font-bold leading-tight tracking-tight truncate">
                        {tile.label}
                      </div>
                    </div>
                  </button>
                )}
              </div>
            );
          })}

          {/* In-Grid Android Quick Settings "+ Tambah Menu" Card */}
          {isCustomizingMenus && availableToAddMenus.length > 0 && (
            <button
              type="button"
              onClick={() => setShowAddMenuTray(true)}
              aria-haspopup="dialog"
              aria-expanded={showAddMenuTray}
              className="nashira-tap rounded-[24px] border-2 border-dashed p-3 sm:p-3.5 flex flex-col items-center justify-center gap-2 text-center min-h-[96px] sm:min-h-[104px] cursor-pointer transition-colors"
              style={{
                backgroundColor: showAddMenuTray
                  ? 'var(--nashira-primary-container)'
                  : 'color-mix(in srgb, var(--nashira-primary-container) 18%, var(--nashira-surface))',
                borderColor: 'var(--nashira-primary)',
                color: showAddMenuTray ? 'var(--nashira-on-primary-container)' : 'var(--nashira-primary)',
              }}
            >
              <div
                className="w-11 h-11 rounded-[16px] flex items-center justify-center"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-[11px] sm:text-xs font-bold leading-tight">
                {language === 'EN' ? 'Add Menu' : 'Tambah Menu'}
              </span>
            </button>
          )}
        </div>

        {/* Floating Drag-Follow Clone Card for smooth 4-directional movement */}
        {dragOverlay && (() => {
          const draggedItem = activeMenuItems.find((m) => m.id === dragOverlay.itemId);
          if (!draggedItem) return null;
          const DragIcon = draggedItem.icon;
          return (
            <div
              aria-hidden="true"
              className="fixed pointer-events-none z-50 rounded-[24px] border-2 p-3 sm:p-3.5 flex flex-col items-center justify-center gap-2 text-center"
              style={{
                left: `${dragOverlay.pointerX - dragOverlay.offsetX}px`,
                top: `${dragOverlay.pointerY - dragOverlay.offsetY}px`,
                width: `${dragOverlay.width}px`,
                height: `${dragOverlay.height}px`,
                backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
                borderColor: 'var(--nashira-primary)',
                boxShadow: '0 18px 38px rgba(0,0,0,0.34), 0 0 0 2px color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
                transform: 'scale(1.07) rotate(1.5deg)',
              }}
            >
              <div
                className="w-11 h-11 rounded-[16px] flex items-center justify-center border mt-1"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                  borderColor: 'transparent',
                }}
              >
                <DragIcon className="w-5 h-5" />
              </div>
              <div className="text-[11px] sm:text-xs font-bold leading-tight tracking-tight truncate max-w-full px-1">
                {draggedItem.label}
              </div>
            </div>
          );
        })()}

        {/* Backdrop-Blurred Modal Popup for "Menu Tersedia" */}
        {isCustomizingMenus && showAddMenuTray && availableToAddMenus.length > 0 && (
          <div
            role="dialog"
            aria-modal="true"
            aria-label={language === 'EN' ? 'Available Menus' : 'Menu Tersedia'}
            onClick={() => setShowAddMenuTray(false)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-md nashira-view-enter"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg max-h-[82dvh] rounded-[28px] border flex flex-col overflow-hidden"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: '0 24px 56px rgba(0, 0, 0, 0.36)',
              }}
            >
              <div
                className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <div className="min-w-0">
                  <div className="text-sm sm:text-base font-bold">
                    {language === 'EN' ? 'Available Menus' : 'Menu Tersedia'}
                  </div>
                  <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                    {language === 'EN'
                      ? 'Tap a menu card to add it to Main Menu'
                      : 'Ketuk kartu untuk menambah ke Menu Utama'}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddMenuTray(false)}
                  aria-label="Tutup daftar menu tersedia"
                  className="min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer shrink-0 nashira-tap"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text)',
                  }}
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="p-4 sm:p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {availableToAddMenus.map((menu, idx) => {
                  const Icon = menu.icon;
                  const tonalRole = idx % 2;
                  return (
                    <button
                      key={menu.id}
                      type="button"
                      onClick={() => toggleMenuShortcut(menu.id)}
                      className="nashira-tap rounded-[20px] border p-3 flex items-center gap-3 text-left cursor-pointer transition-colors hover:brightness-[0.98]"
                      style={{
                        backgroundColor:
                          tonalRole === 0
                            ? 'color-mix(in srgb, var(--nashira-primary-container) 24%, var(--nashira-surface))'
                            : 'color-mix(in srgb, var(--nashira-secondary-container) 24%, var(--nashira-surface))',
                        borderColor: 'var(--nashira-outline)',
                        color: 'var(--nashira-text)',
                      }}
                    >
                      <div
                        className="w-10 h-10 rounded-[14px] flex items-center justify-center shrink-0"
                        style={{
                          backgroundColor:
                            tonalRole === 0
                              ? 'var(--nashira-primary-container)'
                              : 'var(--nashira-secondary-container)',
                          color:
                            tonalRole === 0
                              ? 'var(--nashira-on-primary-container)'
                              : 'var(--nashira-on-secondary-container)',
                        }}
                      >
                        <Icon className="w-4 h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-xs font-bold leading-tight truncate">{menu.label}</div>
                        <div className="text-[10px] leading-snug truncate mt-0.5" style={{ color: 'var(--nashira-text-muted)' }}>
                          {menu.subtitle}
                        </div>
                      </div>
                      <Plus className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 3. CONTINUE READING (Al-Qur'an & Yasin/Tahlil/MC/Doa)                 */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="home-section-continue-reading"
        data-home-section="continue-reading"
        className="rounded-3xl border p-5 sm:p-6"
        style={{
          backgroundColor: continueReading
            ? resolvedDark
              ? 'color-mix(in srgb, var(--nashira-primary-container) 34%, var(--nashira-surface))'
              : 'color-mix(in srgb, var(--nashira-primary-container) 54%, var(--nashira-surface))'
            : 'var(--nashira-surface)',
          borderColor: continueReading ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <div className="flex items-center justify-between gap-3 mb-3">
          <div className="flex items-center gap-2 min-w-0">
            <h2
              id="home-section-continue-reading"
              className="text-base sm:text-lg font-semibold tracking-tight"
            >
              {t.beranda.continueReading}
            </h2>
          </div>
          {continueReading?.updatedAt && (
            <span className="text-xs tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
              {formatShortTimestamp(continueReading.updatedAt)}
            </span>
          )}
        </div>

        {continueReading ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="space-y-2.5 min-w-0 flex-1">
              <div className="flex items-center gap-2 text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                <span>{continueReading.categoryLabel}</span>
                {continueReading.completedCount !== null && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">
                      {continueReading.completedCount} {t.beranda.ofWord} {continueReading.totalCount}{' '}
                      {continueReading.category === 'quran' ? t.beranda.ayahLabel.toLowerCase() : t.beranda.partLabel.toLowerCase()}
                    </span>
                  </>
                )}
              </div>

              <div className="text-base sm:text-lg font-bold tracking-tight leading-snug">
                {continueReading.title}
              </div>

              {continueReading.progressPercent !== null && (
                <div className="space-y-1.5 max-w-md">
                  <Android17ProgressBar percent={continueReading.progressPercent} height="sm" />
                  <div
                    className="text-xs font-medium tabular-nums"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    {t.beranda.progressLabel} {continueReading.progressPercent}%
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => {
                if (continueReading.category === 'quran' && continueReading.quranSurahNumber) {
                  onNavigateRoute('bacaan', `Quran:${continueReading.quranSurahNumber}`);
                } else {
                  onNavigateRoute(
                    'bacaan',
                    `Lanjutkan Bacaan: ${continueReading.title} (${continueReading.categoryLabel})`
                  );
                }
              }}
              className="nashira-tap min-h-[44px] px-5 py-2.5 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <BookOpen className="w-4 h-4 shrink-0" />
              <span>{t.beranda.continueReading}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5 min-w-0">
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <BookOpen className="w-5 h-5" />
              </div>
              <div className="space-y-1 min-w-0">
                <div className="text-sm sm:text-base font-semibold">{t.beranda.noHistoryTitle}</div>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {t.beranda.noHistoryDesc}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onNavigateRoute('bacaan')}
              className="nashira-tap min-h-[44px] px-5 py-2.5 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <span>{t.beranda.openReadingBtn}</span>
              <ChevronRight className="w-4 h-4 shrink-0" />
            </button>
          </div>
        )}
      </section>

      {/* ===================================================================== */}
      {/* 4 & 5. MY COMMUNITY (OPTIONAL) & RECENT ACTIVITY                      */}
      {/* ===================================================================== */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-stretch">
        {/* 4. My Community */}
        <section
          aria-labelledby="home-section-my-community"
          data-home-section="my-community"
          className="rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2
                  id="home-section-my-community"
                  className="text-base sm:text-lg font-semibold tracking-tight"
                >
                  {t.beranda.myCommunityTitle}
                </h2>
              </div>
              <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            </div>

            {community ? (
              <div className="space-y-2.5">
                <div className="text-base font-bold leading-snug">{community.workspaceName}</div>
                {community.roleSummary && (
                  <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
                    {community.roleSummary}
                  </p>
                )}

                {community.nextSchedule ? (
                  <div
                    className="rounded-2xl border p-3.5 space-y-1.5 text-xs"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    <div className="flex items-center gap-1.5 font-semibold">
                      <Calendar className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                      <span>{community.nextSchedule.title}</span>
                    </div>
                    <div className="tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                      {formatDateByLang(community.nextSchedule.dateISO, language)} ·{' '}
                      {community.nextSchedule.timeLocal.replace(':', '.')} WIB ·{' '}
                      {community.nextSchedule.location}
                    </div>
                    <div className="tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
                      {t.beranda.assignedCount(
                        Object.values(community.nextSchedule.assignments).filter(Boolean).length
                      )}
                    </div>
                  </div>
                ) : (
                  <EmptyAndErrorState
                    variant="empty-schedule"
                    onAction={() => onNavigateRoute('komunitas')}
                  />
                )}
              </div>
            ) : (
              <div className="space-y-1.5">
                <div className="text-sm font-semibold">{t.beranda.communityOptionalTitle}</div>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {t.beranda.communityOptionalDesc}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateRoute('komunitas')}
            className="nashira-tap self-start min-h-[44px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <Users className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>{community ? t.beranda.openCommunityBtn : t.beranda.exploreCommunityBtn}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </section>

        {/* 5. Recent Activity */}
        <section
          aria-labelledby="home-section-recent-activity"
          data-home-section="recent-activity"
          className="rounded-3xl border p-5 sm:p-6 flex flex-col justify-between gap-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <h2
                  id="home-section-recent-activity"
                  className="text-base sm:text-lg font-semibold tracking-tight"
                >
                  {t.beranda.recentActivityTitle}
                </h2>
              </div>
              <History className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            </div>

            {recentActivities.length > 0 ? (
              <ul className="divide-y" style={{ borderColor: 'var(--nashira-outline)' }}>
                {recentActivities.map((act) => {
                  const formattedTime = formatShortTimestamp(act.timestamp);
                  return (
                    <li
                      key={act.id}
                      className="py-2.5 first:pt-0 last:pb-0 flex items-start justify-between gap-3"
                      style={{ borderColor: 'var(--nashira-outline)' }}
                    >
                      <div className="min-w-0 space-y-0.5">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <span className="text-sm font-medium truncate">{act.title}</span>
                        </div>
                        <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                          {act.kind === 'worship'
                            ? t.beranda.kindWorship
                            : act.kind === 'schedule'
                              ? t.beranda.kindSchedule
                              : t.beranda.kindReading}
                          {act.statusLabel ? ` · ${act.statusLabel}` : ''}
                          {act.detail ? ` · ${act.detail}` : ''}
                        </div>
                      </div>
                      {formattedTime && (
                        <span
                          className="text-xs tabular-nums whitespace-nowrap shrink-0"
                          style={{ color: 'var(--nashira-text-muted)' }}
                        >
                          {formattedTime}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="space-y-1.5">
                <div className="text-sm font-semibold">{t.beranda.noActivityTitle}</div>
                <p
                  className="text-xs sm:text-sm leading-relaxed"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {t.beranda.noActivityDesc}
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onNavigateRoute('bacaan')}
            className="nashira-tap self-start min-h-[44px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer whitespace-nowrap"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <Sparkles className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>{t.beranda.startReadingActivityBtn}</span>
            <ChevronRight className="w-4 h-4 shrink-0" />
          </button>
        </section>
      </div>

      {/* Reused Manual/GPS Region Picker Modal */}
      <RegionPickerModal
        open={regionModalOpen}
        regionSelection={hasConfiguredLocation ? regionSelection : UNSELECTED_REGION_PICKER_FALLBACK}
        gpsStatus={gpsStatus}
        onDetectGps={prayerTracker.detectGpsLocation}
        onSelectRegion={handleSelectRegion}
        onClose={() => setRegionModalOpen(false)}
      />

      {/* Reused Prayer Reminder Notification Modal */}
      {hasConfiguredLocation && (
        <PrayerReminderModal
          open={reminderModalOpen}
          onClose={() => setReminderModalOpen(false)}
          language={language}
          regionSelection={regionSelection}
          schedule={schedule}
          settings={reminderSettings}
          adzanPreviewing={prayerTracker.adzanPreviewing}
          notificationPermission={prayerTracker.notificationPermission}
          onRequestNotificationPermission={prayerTracker.requestNotificationPermission}
          onTestPushNotification={prayerTracker.sendTestPushAndAdzan}
          onUpdateSettings={prayerTracker.updateReminderSettings}
          onToggleAdzanPreview={prayerTracker.toggleAdzanPreview}
          onOpenRegionPicker={() => {
            setReminderModalOpen(false);
            setRegionModalOpen(true);
          }}
        />
      )}

      {/* Full Approved Feature Directory Modal */}
      <SemuaMenuModal
        open={allMenusOpen}
        onClose={() => setAllMenusOpen(false)}
        onSelectMenu={onNavigateRoute}
        language={language}
      />

      {/* Multi-Size Home & Android Screen Prayer Reminder Widget Manager */}
      <PrayerWidgetModal
        open={widgetModalOpen}
        onClose={() => setWidgetModalOpen(false)}
        language={language}
        resolvedDark={resolvedDark}
        schedule={schedule}
        regionSelection={regionSelection}
        prefs={widgetPrefs}
        onUpdatePrefs={(next) => {
          setWidgetPrefs(next);
          savePrayerWidgetPrefs(next);
        }}
        localizedPrayerNames={localizedPrayerNames}
      />
    </div>
  );
}
