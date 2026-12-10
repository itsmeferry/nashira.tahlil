import type { SkyAtmospherePhase, SkyPeriod } from './prayerWidgetService';

export type RealtimeWeatherCondition = 'clear' | 'cloudy' | 'rain' | 'storm' | 'mist';

export const WEATHER_CACHE_STORAGE_KEY = 'nashira.weather.cache.v1';
export const WEATHER_ACTIVE_STORAGE_KEY = 'nashira.weather.active.v1';
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedWeatherRecord {
  coordKey: string;
  condition: RealtimeWeatherCondition;
  weatherCode: number;
  fetchedAtMs: number;
}

export function mapWmoWeatherCode(code: number): RealtimeWeatherCondition {
  if (!Number.isFinite(code)) return 'clear';
  if (code === 0 || code === 1) return 'clear';
  if (code === 2 || code === 3) return 'cloudy';
  if (code === 45 || code === 48) return 'mist';
  if (code >= 95) return 'storm';
  if ((code >= 51 && code <= 86) || code === 80 || code === 81 || code === 82) return 'rain';
  return 'cloudy';
}

export function classifyLiveWeatherTelemetry(telemetry: {
  weatherCode: number;
  cloudCover?: number;
  precipitation?: number;
  rain?: number;
  showers?: number;
}): RealtimeWeatherCondition {
  const { weatherCode, cloudCover = 0, precipitation = 0, rain = 0, showers = 0 } = telemetry;
  if (Number.isFinite(weatherCode) && weatherCode >= 95) {
    return 'storm';
  }
  if (
    (Number.isFinite(weatherCode) && weatherCode >= 51 && weatherCode <= 86) ||
    rain >= 0.05 ||
    showers >= 0.05 ||
    precipitation >= 0.1
  ) {
    return 'rain';
  }
  if (weatherCode === 45 || weatherCode === 48) {
    return 'mist';
  }
  if (weatherCode === 2 || weatherCode === 3 || cloudCover >= 55) {
    return 'cloudy';
  }
  return mapWmoWeatherCode(weatherCode);
}

export function getWeatherDisplayLabel(
  condition: RealtimeWeatherCondition,
  isEnglish = false
): string {
  switch (condition) {
    case 'rain':
      return isEnglish ? 'Rainy' : 'Hujan';
    case 'storm':
      return isEnglish ? 'Thunderstorm' : 'Hujan Petir';
    case 'cloudy':
      return isEnglish ? 'Cloudy' : 'Berawan';
    case 'mist':
      return isEnglish ? 'Misty' : 'Berkabut';
    case 'clear':
    default:
      return isEnglish ? 'Clear' : 'Cerah';
  }
}

export function getActiveRealtimeWeatherCondition(): RealtimeWeatherCondition {
  if (typeof window === 'undefined') return 'clear';
  try {
    const raw = window.localStorage.getItem(WEATHER_ACTIVE_STORAGE_KEY);
    if (
      raw === 'clear' ||
      raw === 'cloudy' ||
      raw === 'rain' ||
      raw === 'storm' ||
      raw === 'mist'
    ) {
      return raw;
    }
  } catch {
    // Ignore storage read error
  }
  return 'clear';
}

export function saveActiveRealtimeWeatherCondition(condition: RealtimeWeatherCondition): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WEATHER_ACTIVE_STORAGE_KEY, condition);
    const nativeBridge = (
      window as unknown as {
        NashiraAndroidNotifier?: { setWeatherCondition?: (cond: string) => void };
      }
    ).NashiraAndroidNotifier;
    nativeBridge?.setWeatherCondition?.(condition);
    window.dispatchEvent(new CustomEvent('nashira-weather-updated', { detail: condition }));
  } catch {
    // Ignore storage quota or bridge error
  }
}

function readCachedWeatherForCoord(coordKey: string): CachedWeatherRecord | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(WEATHER_CACHE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CachedWeatherRecord>;
    if (
      parsed.coordKey !== coordKey ||
      typeof parsed.fetchedAtMs !== 'number' ||
      !parsed.condition
    ) {
      return null;
    }
    if (Date.now() - parsed.fetchedAtMs > WEATHER_CACHE_TTL_MS) {
      return null;
    }
    return parsed as CachedWeatherRecord;
  } catch {
    return null;
  }
}

function writeCachedWeather(record: CachedWeatherRecord): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(WEATHER_CACHE_STORAGE_KEY, JSON.stringify(record));
  } catch {
    // Ignore quota error
  }
}

/**
 * Fetches live local weather condition from Open-Meteo (no API key required)
 * using WMO code, cloud cover percentage, and live precipitation telemetry.
 */
export async function fetchRealtimeWeather(
  latitude: number,
  longitude: number,
  options?: { forceRefresh?: boolean }
): Promise<RealtimeWeatherCondition> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return getActiveRealtimeWeatherCondition();
  }

  const coordKey = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  if (!options?.forceRefresh) {
    const cached = readCachedWeatherForCoord(coordKey);
    if (cached) {
      saveActiveRealtimeWeatherCondition(cached.condition);
      return cached.condition;
    }
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return getActiveRealtimeWeatherCondition();
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeout =
    typeof window !== 'undefined' && controller
      ? window.setTimeout(() => controller.abort(), 6500)
      : null;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      latitude.toFixed(4)
    )}&longitude=${encodeURIComponent(
      longitude.toFixed(4)
    )}&current=weather_code,cloud_cover,precipitation,rain,showers,is_day&timezone=auto`;

    const response = await fetch(url, {
      signal: controller?.signal,
      cache: 'no-store',
    });
    if (!response.ok) {
      return getActiveRealtimeWeatherCondition();
    }
    const json = (await response.json()) as {
      current?: {
        weather_code?: number;
        cloud_cover?: number;
        precipitation?: number;
        rain?: number;
        showers?: number;
      };
    };
    const code = Number(json?.current?.weather_code ?? 0);
    const condition = classifyLiveWeatherTelemetry({
      weatherCode: code,
      cloudCover: Number(json?.current?.cloud_cover ?? 0),
      precipitation: Number(json?.current?.precipitation ?? 0),
      rain: Number(json?.current?.rain ?? 0),
      showers: Number(json?.current?.showers ?? 0),
    });
    writeCachedWeather({
      coordKey,
      condition,
      weatherCode: code,
      fetchedAtMs: Date.now(),
    });
    saveActiveRealtimeWeatherCondition(condition);
    return condition;
  } catch {
    return getActiveRealtimeWeatherCondition();
  } finally {
    if (timeout !== null && typeof window !== 'undefined') {
      window.clearTimeout(timeout);
    }
  }
}

export function getWeatherAwareSkyGradient(params: {
  period: SkyPeriod;
  phase: SkyAtmospherePhase;
  weather: RealtimeWeatherCondition;
  resolvedDark: boolean;
  baseGradient: string;
}): string {
  const { phase, weather, baseGradient } = params;
  if (weather === 'clear') {
    return baseGradient;
  }

  if (weather === 'storm') {
    switch (phase) {
      case 'pagi-cerah':
      case 'siang-terik':
        return 'linear-gradient(160deg, #1E324A 0%, #31475E 54%, #40556B 100%)';
      case 'sore-ashar':
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #1B243B 0%, #353754 54%, #57414C 100%)';
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #121A30 0%, #26314D 54%, #3D415E 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #060B17 0%, #111C33 56%, #1B2742 100%)';
    }
  }

  if (weather === 'rain') {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #16233E 0%, #2E4263 54%, #4E5170 100%)';
      case 'pagi-cerah':
        return 'linear-gradient(160deg, #215175 0%, #386F91 54%, #5A869E 100%)';
      case 'siang-terik':
        return 'linear-gradient(160deg, #1B4E78 0%, #306A94 54%, #487F9E 100%)';
      case 'sore-ashar':
        return 'linear-gradient(160deg, #233E63 0%, #484C6E 54%, #7E5B58 100%)';
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #1D2140 0%, #433757 54%, #73444A 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #081224 0%, #142847 56%, #1D3559 100%)';
    }
  }

  if (weather === 'mist') {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #243352 0%, #465775 54%, #7D788C 100%)';
      case 'pagi-cerah':
        return 'linear-gradient(160deg, #2E6785 0%, #528BA1 54%, #8EB0BA 100%)';
      case 'siang-terik':
        return 'linear-gradient(160deg, #2C678A 0%, #4F88A6 54%, #7BA5BA 100%)';
      case 'sore-ashar':
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #2E4666 0%, #5B5D7A 54%, #917471 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #111D33 0%, #243854 55%, #374A66 100%)';
    }
  }

  // weather === 'cloudy'
  switch (phase) {
    case 'subuh-fajar':
      return 'linear-gradient(160deg, #1D2B4D 0%, #3F4E73 54%, #786A80 100%)';
    case 'pagi-cerah':
      return 'linear-gradient(160deg, #216694 0%, #438BB0 54%, #80A8B8 100%)';
    case 'siang-terik':
      return 'linear-gradient(160deg, #1F6396 0%, #3E84B3 54%, #659BB8 100%)';
    case 'sore-ashar':
      return 'linear-gradient(160deg, #2C4E78 0%, #5E5A82 54%, #AD785E 100%)';
    case 'senja-maghrib':
      return 'linear-gradient(160deg, #26274F 0%, #5E3D5E 54%, #A35B4B 100%)';
    case 'malam-berbintang':
    default:
      return 'linear-gradient(160deg, #0C162B 0%, #1B2D4D 56%, #293D61 100%)';
  }
}
