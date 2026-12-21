import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  AppWindow,
  ArrowRight,
  Bell,
  BookMarked,
  BookOpen,
  BookText,
  Calculator,
  Calendar,
  CalendarDays,
  Check,
  CheckCircle2,
  ChevronRight,
  Compass,
  GripVertical,
  HeartHandshake,
  History,
  LayoutGrid,
  ListOrdered,
  LocateFixed,
  MapPin,
  MessageCircleHeart,
  Moon,
  Music4,
  Plus,
  Quote,
  RefreshCw,
  RotateCcw,
  ScrollText,
  Search,
  Share2,
  ShieldAlert,
  SlidersHorizontal,
  WifiOff,
  X,
} from 'lucide-react';
import { DailyIbadahTrackerCard } from '../../components/DailyIbadahTrackerCard';
import { GlobalSearchModal } from '../../components/GlobalSearchModal';
import { showGlobalToast } from '../../components/GlobalToast';
import { FramedAvatar } from '../../components/profile/FramedAvatar';
import { VerifiedSealIcon } from '../../components/profile/VerifiedSealIcon';
import { PrayerCardBackdropSvg } from '../../components/PrayerCardBackdropSvg';
import { PrayerCountdownTicker } from '../../components/PrayerCountdownTicker';
import { PrayerReminderModal } from '../../components/PrayerReminderPanel';
import { PrayerWidgetModal } from '../../components/PrayerWidgetModal';
import { RegionPickerModal } from '../../components/RegionPickerModal';
import { ALL_APPROVED_MENUS, SemuaMenuModal } from '../../components/SemuaMenuModal';
import type { ThemePaletteId } from '../../../shared/domain/models';
import type { PrimaryNavId } from '../../components/shell/navigationConfig';
import type { IndonesiaRegion, IndonesiaTimezone } from '../../data/indonesiaRegions';
import { useAppStrings } from '../../data/i18n';
import { InsightShareStudioModal } from '../../components/InsightShareStudioModal';
import { getLocaleExt } from '../../data/localeExtensions';
import {
  DAILY_INSIGHT_BRAND_PILL,
  resolveDailyInsight,
  resolveDailyInsightThemeLabel,
} from '../../data/dailyInsights';
import { SEED_PRAYERS } from '../../data/seedPrayers';
import { OFFICIAL_TAGLINE, type AppLanguageCode } from '../../data/languages';
import { loadCachedPrayers, subscribePrayerRequests } from '../../services/prayerRoomService';
import {
  extractDeceasedNameFromPrayer,
  mergePrayersWithSeeds,
  type PrayerRequestItem,
} from '../../services/prayerRoomUtils';
import type { usePrayerTracker } from '../../hooks/usePrayerTracker';
import {
  DEFAULT_MENU_UTAMA_CONFIG,
  DEFAULT_MENU_UTAMA_ITEM_IDS,
  loadMenuUtamaConfig,
  saveMenuUtamaConfig,
  type MenuUtamaConfig,
} from '../../services/appStorageService';
import { gregorianPartsToHijri } from '../../services/hijriCalendarService';
import {
  createDefaultRegionSelection,
  getTimezoneIanaName,
  getZoneCalendarParts,
  type PrayerKey,
  type RegionSelection,
} from '../../services/prayerTimesService';
import {
  buildWidgetStatePayload,
  getHourlyBackdropIndex,
  loadPrayerWidgetPrefs,
  resolveAtmosphericWidgetColors,
  resolveRealtimeAtmosphere,
  savePrayerWidgetPrefs,
  syncPrayerWidgetToNativeAndroid,
  type PrayerWidgetPreferences,
  type SkyAtmospherePhase,
  type SkyPeriod,
} from '../../services/prayerWidgetService';
import {
  fetchRealtimeWeather,
  getActiveRealtimeWeatherCondition,
  getWeatherDisplayLabel,
  isRainWeather,
  normalizeWeatherCondition,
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

function renderDynamicCelestialCorner(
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
      ? 'color-mix(in srgb, #60A5FA 42%, var(--nashira-outline))'
      : weather === 'windy'
        ? 'color-mix(in srgb, #38BDF8 44%, var(--nashira-outline))'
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

function getCompactCalendarBoxes(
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

function getPrayerInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'JN';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ''}${parts[1][0] ?? ''}`.toUpperCase();
}

export interface BerandaViewProps {
  palette?: ThemePaletteId;
  resolvedDark: boolean;
  language?: AppLanguageCode;
  userName?: string | null;
  prayerTracker: ReturnType<typeof usePrayerTracker>;
  onNavigateRoute: (route: PrimaryNavId, contextLabel?: string) => void;
}

function getShortGreetingName(rawName?: string | null): string {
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
export function BerandaView({
  palette = 'nashira-green',
  resolvedDark,
  language = 'ID',
  userName,
  prayerTracker,
  onNavigateRoute,
}: BerandaViewProps) {
  const t = useAppStrings(language);
  const ext = getLocaleExt(language);
  const isEn = language === 'EN';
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
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [insightShareOpen, setInsightShareOpen] = useState(false);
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
  const [pullOffset, setPullOffset] = useState(0);
  const [isRefreshingPull, setIsRefreshingPull] = useState(false);
  const [homePrayers, setHomePrayers] = useState<PrayerRequestItem[]>(() =>
    mergePrayersWithSeeds(loadCachedPrayers(), SEED_PRAYERS).slice(0, 6)
  );
  const [activePrayerIdx, setActivePrayerIdx] = useState(0);
  const [prayerPaused, setPrayerPaused] = useState(false);
  const pullStartYRef = useRef<number | null>(null);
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
    const refreshClock = () => {
      const next = new Date();
      setNowClock((prev) => {
        if (
          prev.getHours() === next.getHours() &&
          prev.getMinutes() === next.getMinutes() &&
          prev.getDate() === next.getDate()
        ) {
          return prev;
        }
        return next;
      });
    };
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

  const calendarBoxes = getCompactCalendarBoxes(
    language,
    regionSelection.region.timezone,
    nowClock
  );
  const { skyPeriod, skyPhase } = resolveRealtimeAtmosphere(
    hasConfiguredLocation ? schedule : null,
    regionSelection.region.timezone,
    nowClock
  );
  const resolvedWidgetColors = resolveAtmosphericWidgetColors({
    period: skyPeriod,
    phase: skyPhase,
    weather: weatherCondition,
    themeStyle: widgetPrefs.themeStyle,
    palette,
    resolvedDark,
  });
  const skyBackdrop = resolvedWidgetColors.gradientCss;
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
      weatherCondition,
      palette,
      resolvedDark,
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
    palette,
    regionSelection,
    resolvedDark,
    schedule,
    t.beranda.prayerAshar,
    t.beranda.prayerDzuhur,
    t.beranda.prayerIsya,
    t.beranda.prayerMaghrib,
    t.beranda.prayerSubuh,
    weatherCondition,
    widgetPrefs,
  ]);

  const handleSelectRegion = (region: IndonesiaRegion) => {
    prayerTracker.selectManualRegion(region);
    setSuccessMessage(`Wilayah jadwal salat diatur ke ${region.name} (${region.timezone}).`);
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
      icon: MessageCircleHeart,
      onClick: () => onNavigateRoute('bacaan', 'Dzikir & Doa'),
    },
    {
      key: 'wirid',
      label: t.beranda.menuTiles.wirid,
      icon: BookText,
      onClick: () => onNavigateRoute('bacaan', 'Wirid'),
    },
    {
      key: 'shalawat',
      label: t.beranda.menuTiles.shalawat,
      icon: Music4,
      onClick: () => onNavigateRoute('bacaan', 'Pintasan Beranda: Shalawat'),
    },
    {
      key: 'maulid',
      label: t.beranda.menuTiles.maulid,
      icon: ScrollText,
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

  const handleTouchStartPull = (e: React.TouchEvent<HTMLDivElement>) => {
    if (isCustomizingMenus || isRefreshingPull || typeof window === 'undefined') return;
    if (window.scrollY <= 2 && e.touches.length === 1) {
      pullStartYRef.current = e.touches[0].clientY;
    } else {
      pullStartYRef.current = null;
    }
  };

  const handleTouchMovePull = (e: React.TouchEvent<HTMLDivElement>) => {
    if (pullStartYRef.current === null || isCustomizingMenus || isRefreshingPull) return;
    const dy = e.touches[0].clientY - pullStartYRef.current;
    if (dy <= 0 || (typeof window !== 'undefined' && window.scrollY > 2)) {
      if (pullOffset > 0) setPullOffset(0);
      if (dy < -8) pullStartYRef.current = null;
      return;
    }
    if (dy > 8) {
      setPullOffset(Math.min(72, Math.round((dy - 8) * 0.46)));
    }
  };

  const handleTouchEndPull = () => {
    pullStartYRef.current = null;
    if (pullOffset >= 48 && !isRefreshingPull) {
      setIsRefreshingPull(true);
      setPullOffset(44);
      setNowClock(new Date());
      reloadDashboardData();
      if (hasConfiguredLocation) {
        const refreshedPayload = buildWidgetStatePayload({
          schedule,
          regionSelection,
          prefs: widgetPrefs,
          nowDate: new Date(),
          language,
          weatherCondition,
          palette,
          resolvedDark,
          localizedPrayerNames,
        });
        syncPrayerWidgetToNativeAndroid(refreshedPayload, true);
      }
      void fetchRealtimeWeather(
        regionSelection.region.latitude,
        regionSelection.region.longitude,
        { forceRefresh: true }
      )
        .then((cond) => setWeatherCondition(cond))
        .finally(() => {
          window.setTimeout(() => {
            setIsRefreshingPull(false);
            setPullOffset(0);
          }, 420);
        });
    } else {
      setPullOffset(0);
    }
  };

  const { recentActivities } = activeSnapshot;
  const pullProgress = Math.min(1, Math.max(0, pullOffset / 48));

  // Subscribe to live Firestore prayers for stacked Titip Doa card (real prayers first, seeds fill behind)
  useEffect(() => {
    const unsub = subscribePrayerRequests(
      (items) => {
        setHomePrayers(mergePrayersWithSeeds(items, SEED_PRAYERS).slice(0, 6));
      },
      () => {
        setHomePrayers((prev) =>
          mergePrayersWithSeeds(
            prev.filter((p) => !p.isSeed),
            SEED_PRAYERS
          ).slice(0, 6)
        );
      }
    );
    return () => unsub();
  }, []);

  // Auto-advance stacked Titip Doa card smoothly every 7.8s (pauses on hover/touch)
  useEffect(() => {
    if (prayerPaused || homePrayers.length <= 1) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const timer = window.setInterval(() => {
      setActivePrayerIdx((prev) => (prev + 1) % homePrayers.length);
    }, 7800);
    return () => window.clearInterval(timer);
  }, [prayerPaused, homePrayers.length]);

  const safePrayerIdx = homePrayers.length > 0 ? activePrayerIdx % homePrayers.length : 0;
  const currentStackedPrayer = homePrayers[safePrayerIdx] ?? null;
  const currentDeceasedLabel = currentStackedPrayer
    ? extractDeceasedNameFromPrayer(currentStackedPrayer)
    : null;

  const dailyDateKey = `${nowClock.getFullYear()}-${nowClock.getMonth()}-${nowClock.getDate()}`;
  const dailyInsight = useMemo(() => {
    void dailyDateKey;
    return resolveDailyInsight(nowClock);
  }, [dailyDateKey, nowClock]);

  const handleShareDailyInsight = useCallback(() => {
    setInsightShareOpen(true);
  }, []);

  return (
    <div
      className="space-y-5 max-w-5xl mx-auto"
      onTouchStart={handleTouchStartPull}
      onTouchMove={handleTouchMovePull}
      onTouchEnd={handleTouchEndPull}
      onTouchCancel={handleTouchEndPull}
    >
      {(pullOffset > 8 || isRefreshingPull) && (
        <div
          aria-live="polite"
          aria-label={isRefreshingPull ? 'Menyegarkan data beranda' : 'Tarik ke bawah untuk menyegarkan'}
          data-pull-refresh="material-circle"
          className="flex items-center justify-center overflow-hidden pointer-events-none transition-[height,opacity] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
          style={{
            height: isRefreshingPull ? 44 : Math.min(44, Math.max(0, Math.round(pullOffset * 0.72))),
            marginBottom: -12,
            opacity: isRefreshingPull ? 1 : Math.min(1, pullOffset / 22),
          }}
        >
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center border shrink-0 transition-transform duration-150 ease-[cubic-bezier(0.34,1.56,0.64,1)]"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              borderColor: 'color-mix(in srgb, var(--nashira-primary) 42%, transparent)',
              color: 'var(--nashira-primary)',
              boxShadow:
                '0 4px 14px color-mix(in srgb, var(--nashira-primary) 26%, transparent), var(--nashira-elevation-2)',
              transform: `scale(${isRefreshingPull ? 1 : 0.74 + pullProgress * 0.26})`,
            }}
          >
            <RefreshCw
              className={`w-4 h-4 ${isRefreshingPull ? 'animate-spin' : ''}`}
              style={
                !isRefreshingPull
                  ? {
                      transform: `rotate(${Math.round(pullProgress * 270)}deg)`,
                      opacity: 0.72 + pullProgress * 0.28,
                    }
                  : undefined
              }
            />
          </div>
        </div>
      )}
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
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            {(() => {
              const shortName = getShortGreetingName(userName);
              const baseGreeting = t.beranda.greeting.replace(/,+$/, '');
              return (
                <h1
                  className="text-[1.4rem] sm:text-[1.85rem] font-extrabold tracking-tight leading-tight min-w-0 max-w-full truncate"
                  style={{ color: 'var(--nashira-text)' }}
                >
                  <span>{shortName ? `${baseGreeting}, ` : baseGreeting}</span>
                  {shortName && (
                    <span
                      style={{
                        backgroundImage:
                          'linear-gradient(120deg, var(--nashira-primary), color-mix(in srgb, var(--nashira-primary) 68%, var(--nashira-text)))',
                        WebkitBackgroundClip: 'text',
                        backgroundClip: 'text',
                        color: 'transparent',
                      }}
                    >
                      {shortName}
                    </span>
                  )}
                </h1>
              );
            })()}
            <span
              className="inline-flex items-center px-2.5 py-0.5 rounded-full border text-[10px] sm:text-[11px] font-semibold tracking-wide shrink-0"
              style={{
                backgroundColor:
                  'color-mix(in srgb, var(--nashira-primary-container) 55%, var(--nashira-surface))',
                borderColor: 'color-mix(in srgb, var(--nashira-primary) 34%, var(--nashira-outline))',
                color: 'var(--nashira-primary)',
              }}
            >
              {t.beranda.heroBadge}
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
        className="relative overflow-hidden rounded-[26px] p-4 sm:p-5 text-white border transition-colors duration-500"
        style={{
          background: skyBackdrop,
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 42%, rgba(255,255,255,0.22))',
          boxShadow: 'var(--nashira-elevation-2)',
        }}
      >
        <h2 id="home-section-prayer-schedule" className="sr-only">
          Jadwal Salat
        </h2>

        {/* Static 24h Mosque Backdrop + Animated Real-Time BMKG Weather Layer */}
        <PrayerCardBackdropSvg
          skyPeriod={skyPeriod}
          skyPhase={skyPhase}
          weatherCondition={weatherCondition}
          timezone={regionSelection.region.timezone}
          hourlyIndex={getHourlyBackdropIndex(regionSelection.region.timezone, nowClock)}
          idPrefix="beranda"
        />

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
              <div className="grid grid-cols-5 gap-1 sm:gap-1.5 text-center">
                {schedule.slots.map((slot) => (
                  <button
                    key={slot.key}
                    type="button"
                    onClick={() => {
                      onNavigateRoute('ibadah');
                    }}
                    className="nashira-tap rounded-xl border py-1.5 px-1 min-w-0 transition-colors cursor-pointer"
                    style={{
                      backgroundColor: slot.isNext
                        ? 'rgba(255,255,255,0.96)'
                        : 'rgba(8, 16, 36, 0.42)',
                      borderColor: slot.isNext
                        ? '#FFFFFF'
                        : 'rgba(255,255,255,0.18)',
                      color: slot.isNext
                        ? resolvedWidgetColors.activeSlotTextColor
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
              onClick={() => {
                setIsCustomizingMenus((prev) => !prev);
              }}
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
              onClick={() => setGlobalSearchOpen(true)}
              aria-label="Pencarian Global NASHIRA"
              className="min-h-[36px] px-3 rounded-full border text-[11px] sm:text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 nashira-tap"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <Search className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
              <span>{language === 'EN' ? 'Search' : 'Cari'}</span>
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

        {/* Active Android 17 Material You Tonal Menu Grid (3-col Phone to 6-col Tablet) */}
        <div className="grid grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2 sm:gap-3">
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
      {/* 2.5 DAILY IBADAH TRACKER (Mutaba'ah Harian & Streak)                 */}
      {/* ===================================================================== */}
      <DailyIbadahTrackerCard
        timezone={regionSelection.region.timezone}
        onOpenQuran={() => onNavigateRoute('bacaan', 'Quran')}
        onOpenWirid={(wiridMode) =>
          onNavigateRoute('bacaan', wiridMode === 'pagi' ? 'Wirid Pagi' : 'Wirid Petang')
        }
      />

      {/* ===================================================================== */}
      {/* 3. STACKED CARDS: TITIP DOA (Real-time + Seed fallback, auto-advance) */}
      {/* ===================================================================== */}
      {currentStackedPrayer && (
        <section
          aria-labelledby="home-section-titip-doa"
          data-home-section="titip-doa"
          onMouseEnter={() => setPrayerPaused(true)}
          onMouseLeave={() => setPrayerPaused(false)}
          onTouchStart={() => setPrayerPaused(true)}
          onTouchEnd={() => setPrayerPaused(false)}
          className="relative pb-3.5"
        >
          {/* Peeking back sheet layer 2 */}
          <div
            aria-hidden="true"
            className="absolute inset-x-6 bottom-0 h-10 rounded-3xl border pointer-events-none transition-colors duration-300"
            style={{
              backgroundColor: resolvedDark
                ? 'color-mix(in srgb, var(--nashira-primary-container) 12%, var(--nashira-surface))'
                : 'color-mix(in srgb, var(--nashira-primary-container) 24%, var(--nashira-surface))',
              borderColor: 'color-mix(in srgb, var(--nashira-outline) 70%, transparent)',
            }}
          />
          {/* Peeking back sheet layer 1 */}
          <div
            aria-hidden="true"
            className="absolute inset-x-3 bottom-1.5 h-10 rounded-3xl border pointer-events-none transition-colors duration-300"
            style={{
              backgroundColor: resolvedDark
                ? 'color-mix(in srgb, var(--nashira-primary-container) 20%, var(--nashira-surface))'
                : 'color-mix(in srgb, var(--nashira-primary-container) 38%, var(--nashira-surface))',
              borderColor: 'color-mix(in srgb, var(--nashira-primary) 28%, var(--nashira-outline))',
            }}
          />

          {/* Main active front card */}
          <div
            className="relative rounded-3xl border p-5 sm:p-6 overflow-hidden transition-colors duration-300"
            style={{
              backgroundColor: resolvedDark
                ? 'color-mix(in srgb, var(--nashira-primary-container) 26%, var(--nashira-surface))'
                : 'color-mix(in srgb, var(--nashira-primary-container) 46%, var(--nashira-surface))',
              borderColor: 'color-mix(in srgb, var(--nashira-primary) 42%, var(--nashira-outline))',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            {/* Header row: Title + Pagination Dots */}
            <div className="flex items-center justify-between gap-3 mb-3.5">
              <div className="flex items-center gap-2 min-w-0">
                <span
                  className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--nashira-primary) 16%, transparent)',
                    color: 'var(--nashira-primary)',
                  }}
                >
                  <HeartHandshake className="w-4 h-4" />
                </span>
                <h2
                  id="home-section-titip-doa"
                  className="text-base sm:text-lg font-bold tracking-tight truncate"
                >
                  {ext.homeCards.titipDoaTitle}
                </h2>
              </div>

              {homePrayers.length > 1 && (
                <div
                  className="flex items-center gap-1.5 shrink-0"
                  role="tablist"
                  aria-label={ext.homeCards.titipDoaTitle}
                >
                  {homePrayers.map((p, idx) => {
                    const isActive = idx === safePrayerIdx;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`${ext.homeCards.titipDoaTitle} ${idx + 1}`}
                        onClick={() => setActivePrayerIdx(idx)}
                        className="h-2 rounded-full cursor-pointer transition-all duration-300"
                        style={{
                          width: isActive ? 18 : 6,
                          backgroundColor: isActive
                            ? 'var(--nashira-primary)'
                            : 'color-mix(in srgb, var(--nashira-primary) 30%, var(--nashira-outline))',
                        }}
                      />
                    );
                  })}
                </div>
              )}
            </div>

            {/* Smooth crossfade + slide body (fixed min-height prevents layout shift) */}
            <div
              key={currentStackedPrayer.id}
              className="nashira-stacked-fade space-y-3 min-h-[148px] flex flex-col justify-between"
            >
              <div className="space-y-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <FramedAvatar
                    frameId={currentStackedPrayer.isAnonymous ? 'none' : currentStackedPrayer.authorFrameId}
                    src={currentStackedPrayer.isAnonymous ? undefined : currentStackedPrayer.authorPhotoUrl}
                    alt={
                      currentStackedPrayer.isAnonymous
                        ? ext.homeCards.hambaAllah
                        : currentStackedPrayer.authorName
                    }
                    initials={getPrayerInitials(
                      currentStackedPrayer.isAnonymous
                        ? ext.homeCards.hambaAllah
                        : currentStackedPrayer.authorName
                    )}
                    size={36}
                    uniformFrameSlot
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1 min-w-0">
                      <span className="text-sm font-bold truncate">
                        {currentStackedPrayer.isAnonymous
                          ? ext.homeCards.hambaAllah
                          : currentStackedPrayer.authorName}
                      </span>
                      {!currentStackedPrayer.isAnonymous && currentStackedPrayer.isVerified && (
                        <VerifiedSealIcon size={14} />
                      )}
                    </div>
                    <div
                      className="text-[11px] font-medium truncate"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      {ext.prayerRoom.catLabels[currentStackedPrayer.category]}
                      {currentStackedPrayer.locationLabel ? ` · ${currentStackedPrayer.locationLabel}` : ''}
                    </div>
                  </div>
                </div>

                {currentDeceasedLabel && (
                  <div className="flex flex-wrap">
                    <span
                      data-deceased-pill="true"
                      className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                      style={{
                        backgroundColor: 'color-mix(in srgb, var(--nashira-primary) 16%, transparent)',
                        color: 'var(--nashira-primary)',
                      }}
                    >
                      <span>{ext.prayerRoom.deceasedBadgePrefix}:</span>
                      <span>{currentDeceasedLabel}</span>
                    </span>
                  </div>
                )}

                <p
                  className="text-xs sm:text-sm leading-relaxed line-clamp-3"
                  style={{ color: 'var(--nashira-text)' }}
                >
                  {currentStackedPrayer.content}
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-1">
                <span
                  className="text-xs font-semibold tabular-nums"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {currentStackedPrayer.amenCount.toLocaleString(isEn ? 'en-US' : 'id-ID')} {ext.prayerRoom.aamiinBtn}
                </span>

                <button
                  type="button"
                  onClick={() => onNavigateRoute('komunitas', 'RuangDoa')}
                  className="nashira-tap min-h-[40px] px-4 py-2 rounded-full text-xs sm:text-sm font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <span>{ext.homeCards.doakanBtn}</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </button>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ===================================================================== */}
      {/* 4. DAILY ISLAMIC INSIGHT CARD (Offline-first, mosque silhouette SVG)  */}
      {/* ===================================================================== */}
      <section
        aria-labelledby="home-section-daily-insight"
        data-home-section="daily-insight"
        className="relative rounded-3xl border p-5 sm:p-6 overflow-hidden"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 26%, var(--nashira-outline))',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        {/* Dynamic theme-tinted mosque silhouette bottom-right */}
        <div
          aria-hidden="true"
          data-home-mosque-silhouette="true"
          className="pointer-events-none select-none absolute bottom-0 right-0 w-[148px] sm:w-[176px]"
          style={{
            height: '92%',
            maxHeight: '92%',
            backgroundColor: 'var(--nashira-primary)',
            opacity: 0.12,
            WebkitMaskImage: 'url(/assets/mosque-silhouette.png)',
            maskImage: 'url(/assets/mosque-silhouette.png)',
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'right bottom',
            maskPosition: 'right bottom',
          }}
        />

        <div className="relative z-10 space-y-3.5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <span
                className="w-8 h-8 rounded-full flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Quote className="w-4 h-4" />
              </span>
              <h2
                id="home-section-daily-insight"
                className="text-base sm:text-lg font-bold tracking-tight truncate"
              >
                {resolveDailyInsightThemeLabel(dailyInsight, language)}
              </h2>
            </div>

            <span
              data-insight-brand-pill="true"
              className="text-[11px] font-bold px-2.5 py-1 rounded-full whitespace-nowrap"
              style={{
                backgroundColor: dailyInsight.isSpecialDay
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface-container)',
                color: dailyInsight.isSpecialDay
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text-muted)',
              }}
            >
              {DAILY_INSIGHT_BRAND_PILL}
            </span>
          </div>

          <blockquote
            className="text-sm sm:text-[15px] leading-relaxed font-medium pr-2"
            style={{ color: 'var(--nashira-text)' }}
          >
            “{isEn ? dailyInsight.entry.textEn : dailyInsight.entry.textId}”
          </blockquote>

          {/* Source & bottom-right round icon-only Share button (NO "Bagikan" text) */}
          <div className="flex items-end justify-between gap-3 pt-1">
            <cite
              className="not-italic text-xs font-bold tracking-tight"
              style={{ color: 'var(--nashira-primary)' }}
            >
              {dailyInsight.entry.source}
            </cite>

            <button
              type="button"
              onClick={handleShareDailyInsight}
              aria-label={ext.homeCards.shareAria}
              title={ext.homeCards.shareAria}
              data-insight-share-btn="icon-only"
              className="nashira-tap w-10 h-10 rounded-full border flex items-center justify-center shrink-0 cursor-pointer transition-colors"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'color-mix(in srgb, var(--nashira-primary) 28%, transparent)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <Share2 className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ===================================================================== */}
      {/* 5. RECENT ACTIVITY                                                    */}
      {/* ===================================================================== */}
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
          <BookMarked className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
          <span>{t.beranda.startReadingActivityBtn}</span>
          <ChevronRight className="w-4 h-4 shrink-0" />
        </button>
      </section>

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
        onOpenGlobalSearch={() => {
          setAllMenusOpen(false);
          setGlobalSearchOpen(true);
        }}
        language={language}
      />

      {/* Unified Global Content & Menu Search */}
      <GlobalSearchModal
        open={globalSearchOpen}
        onClose={() => setGlobalSearchOpen(false)}
        onNavigate={onNavigateRoute}
        language={language}
      />

      {/* Multi-Size Home & Android Screen Prayer Reminder Widget Manager */}
      <PrayerWidgetModal
        open={widgetModalOpen}
        onClose={() => setWidgetModalOpen(false)}
        language={language}
        palette={palette}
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

      {/* Insight Islami Harian Share Studio (PNG Export & Platform Ratios) */}
      <InsightShareStudioModal
        open={insightShareOpen}
        onClose={() => setInsightShareOpen(false)}
        insight={dailyInsight}
        date={nowClock}
        timezone={regionSelection.region.timezone}
        language={language}
        palette={palette}
        resolvedDark={resolvedDark}
      />
    </div>
  );
}
