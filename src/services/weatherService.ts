import type { SkyAtmospherePhase, SkyPeriod } from './prayerWidgetService';

export type RealtimeWeatherCondition = 'clear' | 'cloudy' | 'rain' | 'storm' | 'mist';

export const WEATHER_CACHE_STORAGE_KEY = 'nashira.weather.cache.v1';
export const WEATHER_ACTIVE_STORAGE_KEY = 'nashira.weather.active.v1';
const WEATHER_CACHE_TTL_MS = 30 * 60 * 1000;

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
 * with 30-minute caching per coordinates and silent offline fallback.
 */
export async function fetchRealtimeWeather(
  latitude: number,
  longitude: number
): Promise<RealtimeWeatherCondition> {
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) {
    return getActiveRealtimeWeatherCondition();
  }

  const coordKey = `${latitude.toFixed(2)},${longitude.toFixed(2)}`;
  const cached = readCachedWeatherForCoord(coordKey);
  if (cached) {
    saveActiveRealtimeWeatherCondition(cached.condition);
    return cached.condition;
  }

  if (typeof navigator !== 'undefined' && navigator.onLine === false) {
    return getActiveRealtimeWeatherCondition();
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeout =
    typeof window !== 'undefined' && controller
      ? window.setTimeout(() => controller.abort(), 6000)
      : null;

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${encodeURIComponent(
      latitude.toFixed(4)
    )}&longitude=${encodeURIComponent(
      longitude.toFixed(4)
    )}&current=weather_code,is_day&timezone=auto`;

    const response = await fetch(url, {
      signal: controller?.signal,
    });
    if (!response.ok) {
      return getActiveRealtimeWeatherCondition();
    }
    const json = (await response.json()) as {
      current?: { weather_code?: number };
    };
    const code = Number(json?.current?.weather_code ?? 0);
    const condition = mapWmoWeatherCode(code);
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
  const { period, weather, resolvedDark, baseGradient } = params;
  if (weather === 'storm') {
    return period === 'malam'
      ? 'linear-gradient(160deg, #070D1B 0%, #16223A 55%, #1E293B 100%)'
      : 'linear-gradient(160deg, #1E293B 0%, #334155 54%, #1F2937 100%)';
  }
  if (weather === 'rain') {
    if (period === 'malam') {
      return 'linear-gradient(160deg, #091326 0%, #162B4D 56%, #1E3A5F 100%)';
    }
    return resolvedDark
      ? 'linear-gradient(160deg, #1A2F4B 0%, #274463 54%, #314E6E 100%)'
      : 'linear-gradient(160deg, #27476E 0%, #365D82 54%, #476C8A 100%)';
  }
  if (weather === 'mist') {
    return period === 'malam'
      ? 'linear-gradient(160deg, #111D33 0%, #243652 55%, #334155 100%)'
      : 'linear-gradient(160deg, #2B4560 0%, #486581 55%, #5C7388 100%)';
  }
  if (weather === 'cloudy') {
    if (period === 'siang' || period === 'pagi') {
      return resolvedDark
        ? 'linear-gradient(160deg, #163959 0%, #255275 56%, #34627D 100%)'
        : 'linear-gradient(160deg, #1D5A88 0%, #31719C 55%, #4B83A3 100%)';
    }
  }
  return baseGradient;
}
