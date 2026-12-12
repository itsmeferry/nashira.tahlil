import type { SkyAtmospherePhase, SkyPeriod } from './prayerWidgetService';

/**
 * 10 Official Indonesian / BMKG Weather Conditions:
 * 1. clear          -> Cerah
 * 2. partly-cloudy  -> Cerah Berawan
 * 3. cloudy         -> Berawan
 * 4. overcast       -> Berawan Tebal / Mendung
 * 5. mist           -> Udara Kabur / Berkabut
 * 6. light-rain     -> Hujan Ringan
 * 7. moderate-rain  -> Hujan Sedang
 * 8. heavy-rain     -> Hujan Lebat
 * 9. storm          -> Hujan Petir
 * 10. windy         -> Berangin / Hujan Angin
 */
export type RealtimeWeatherCondition =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'overcast'
  | 'mist'
  | 'light-rain'
  | 'moderate-rain'
  | 'heavy-rain'
  | 'storm'
  | 'windy';

export const WEATHER_CACHE_STORAGE_KEY = 'nashira.weather.cache.v2';
export const WEATHER_ACTIVE_STORAGE_KEY = 'nashira.weather.active.v1';
const WEATHER_CACHE_TTL_MS = 10 * 60 * 1000;

interface CachedWeatherRecord {
  coordKey: string;
  condition: RealtimeWeatherCondition;
  weatherCode: number;
  fetchedAtMs: number;
}

export function normalizeWeatherCondition(raw: string | null | undefined): RealtimeWeatherCondition {
  switch (raw) {
    case 'clear':
    case 'partly-cloudy':
    case 'cloudy':
    case 'overcast':
    case 'mist':
    case 'light-rain':
    case 'moderate-rain':
    case 'heavy-rain':
    case 'storm':
    case 'windy':
      return raw;
    case 'rain':
      return 'moderate-rain';
    default:
      return 'clear';
  }
}

export function isRainWeather(condition: RealtimeWeatherCondition): boolean {
  return (
    condition === 'light-rain' ||
    condition === 'moderate-rain' ||
    condition === 'heavy-rain' ||
    condition === 'storm'
  );
}

export function mapWmoWeatherCode(code: number): RealtimeWeatherCondition {
  if (!Number.isFinite(code)) return 'clear';
  if (code === 0) return 'clear';
  if (code === 1) return 'partly-cloudy';
  if (code === 2) return 'cloudy';
  if (code === 3) return 'overcast';
  if (code === 45 || code === 48) return 'mist';
  if (code >= 95) return 'storm';
  if (code === 51 || code === 53 || code === 56 || code === 61 || code === 80 || code === 85) {
    return 'light-rain';
  }
  if (code === 55 || code === 57 || code === 63 || code === 66 || code === 81 || code === 71 || code === 73) {
    return 'moderate-rain';
  }
  if (code === 65 || code === 67 || code === 75 || code === 77 || code === 82 || code === 86) {
    return 'heavy-rain';
  }
  return 'cloudy';
}

export function classifyLiveWeatherTelemetry(telemetry: {
  weatherCode: number;
  cloudCover?: number;
  precipitation?: number;
  rain?: number;
  showers?: number;
  windSpeed?: number;
  windGusts?: number;
  visibility?: number;
}): RealtimeWeatherCondition {
  const {
    weatherCode,
    cloudCover = 0,
    precipitation = 0,
    rain = 0,
    showers = 0,
    windSpeed = 0,
    windGusts = 0,
    visibility,
  } = telemetry;

  if (Number.isFinite(weatherCode) && weatherCode >= 95) {
    return 'storm';
  }

  const rainRateMm = Math.max(rain, showers, precipitation);
  const wmoMapped = mapWmoWeatherCode(weatherCode);

  if (
    wmoMapped === 'heavy-rain' ||
    rainRateMm >= 7.5 ||
    (rainRateMm >= 3.5 && (windGusts >= 38 || windSpeed >= 26))
  ) {
    return 'heavy-rain';
  }

  if (wmoMapped === 'moderate-rain' || rainRateMm >= 2.0) {
    return 'moderate-rain';
  }

  if (wmoMapped === 'light-rain' || rainRateMm >= 0.08) {
    return 'light-rain';
  }

  if (weatherCode === 45 || weatherCode === 48 || (typeof visibility === 'number' && visibility > 0 && visibility <= 2200)) {
    return 'mist';
  }

  if (windGusts >= 42 || windSpeed >= 30) {
    return 'windy';
  }

  if (weatherCode === 3 || cloudCover >= 84) {
    return 'overcast';
  }

  if (weatherCode === 2 || cloudCover >= 52) {
    return 'cloudy';
  }

  if (weatherCode === 1 || cloudCover >= 18) {
    return 'partly-cloudy';
  }

  return 'clear';
}

export function getWeatherDisplayLabel(
  condition: RealtimeWeatherCondition,
  isEnglish = false
): string {
  switch (condition) {
    case 'partly-cloudy':
      return isEnglish ? 'Partly Cloudy' : 'Cerah Berawan';
    case 'cloudy':
      return isEnglish ? 'Cloudy' : 'Berawan';
    case 'overcast':
      return isEnglish ? 'Overcast' : 'Berawan Tebal';
    case 'mist':
      return isEnglish ? 'Haze / Misty' : 'Udara Kabur';
    case 'light-rain':
      return isEnglish ? 'Light Rain' : 'Hujan Ringan';
    case 'moderate-rain':
      return isEnglish ? 'Moderate Rain' : 'Hujan Sedang';
    case 'heavy-rain':
      return isEnglish ? 'Heavy Rain' : 'Hujan Lebat';
    case 'storm':
      return isEnglish ? 'Thunderstorm' : 'Hujan Petir';
    case 'windy':
      return isEnglish ? 'Windy' : 'Berangin';
    case 'clear':
    default:
      return isEnglish ? 'Clear' : 'Cerah';
  }
}

export function getActiveRealtimeWeatherCondition(): RealtimeWeatherCondition {
  if (typeof window === 'undefined') return 'clear';
  try {
    const raw = window.localStorage.getItem(WEATHER_ACTIVE_STORAGE_KEY);
    if (raw) {
      return normalizeWeatherCondition(raw);
    }
  } catch {
    // Ignore storage read error
  }
  return 'clear';
}

export function saveActiveRealtimeWeatherCondition(condition: RealtimeWeatherCondition): void {
  if (typeof window === 'undefined') return;
  try {
    const normalized = normalizeWeatherCondition(condition);
    window.localStorage.setItem(WEATHER_ACTIVE_STORAGE_KEY, normalized);
    const nativeBridge = (
      window as unknown as {
        NashiraAndroidNotifier?: { setWeatherCondition?: (cond: string) => void };
      }
    ).NashiraAndroidNotifier;
    nativeBridge?.setWeatherCondition?.(normalized);
    window.dispatchEvent(new CustomEvent('nashira-weather-updated', { detail: normalized }));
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
    return {
      coordKey: parsed.coordKey,
      condition: normalizeWeatherCondition(parsed.condition),
      weatherCode: Number(parsed.weatherCode ?? 0),
      fetchedAtMs: parsed.fetchedAtMs,
    };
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
 * across all 10 Indonesian BMKG weather categories using WMO code, cloud cover,
 * precipitation/rain/showers, wind speed/gusts, and visibility.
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
    )}&current=weather_code,cloud_cover,precipitation,rain,showers,wind_speed_10m,wind_gusts_10m,visibility,is_day&timezone=auto`;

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
        wind_speed_10m?: number;
        wind_gusts_10m?: number;
        visibility?: number;
      };
    };
    const code = Number(json?.current?.weather_code ?? 0);
    const condition = classifyLiveWeatherTelemetry({
      weatherCode: code,
      cloudCover: Number(json?.current?.cloud_cover ?? 0),
      precipitation: Number(json?.current?.precipitation ?? 0),
      rain: Number(json?.current?.rain ?? 0),
      showers: Number(json?.current?.showers ?? 0),
      windSpeed: Number(json?.current?.wind_speed_10m ?? 0),
      windGusts: Number(json?.current?.wind_gusts_10m ?? 0),
      visibility:
        typeof json?.current?.visibility === 'number'
          ? Number(json.current.visibility)
          : undefined,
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

  if (weather === 'heavy-rain') {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #121E36 0%, #263959 54%, #404663 100%)';
      case 'pagi-cerah':
      case 'siang-terik':
        return 'linear-gradient(160deg, #183E61 0%, #2A5B80 54%, #3E6C8A 100%)';
      case 'sore-ashar':
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #1A2B4B 0%, #3C3D5E 54%, #66494D 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #071021 0%, #122340 56%, #1B2F52 100%)';
    }
  }

  if (weather === 'moderate-rain' || weather === 'light-rain') {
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

  if (weather === 'overcast') {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #1B2744 0%, #384464 54%, #645A70 100%)';
      case 'pagi-cerah':
      case 'siang-terik':
        return 'linear-gradient(160deg, #2A4F6E 0%, #486B87 54%, #6E889E 100%)';
      case 'sore-ashar':
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #253454 0%, #4C4666 54%, #7E5652 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #091224 0%, #172540 56%, #233352 100%)';
    }
  }

  if (weather === 'windy') {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #163052 0%, #2E5278 54%, #5E6A85 100%)';
      case 'pagi-cerah':
        return 'linear-gradient(160deg, #16709E 0%, #2B8FB5 54%, #6DB5C4 100%)';
      case 'siang-terik':
        return 'linear-gradient(160deg, #0F6AA1 0%, #1F89B8 54%, #4BA3C7 100%)';
      case 'sore-ashar':
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #1F416E 0%, #4E5880 54%, #9E6B5C 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #0A172E 0%, #162E52 56%, #24406E 100%)';
    }
  }

  // partly-cloudy or cloudy
  if (weather === 'partly-cloudy') {
    switch (phase) {
      case 'subuh-fajar':
        return 'linear-gradient(160deg, #1E325C 0%, #4B4E80 54%, #AD696A 100%)';
      case 'pagi-cerah':
        return 'linear-gradient(160deg, #1574AB 0%, #349BB5 54%, #D49B57 100%)';
      case 'siang-terik':
        return 'linear-gradient(160deg, #106EB0 0%, #268ECA 54%, #55A6C7 100%)';
      case 'sore-ashar':
        return 'linear-gradient(160deg, #274A7A 0%, #6D4E78 54%, #CC7241 100%)';
      case 'senja-maghrib':
        return 'linear-gradient(160deg, #282657 0%, #783A5E 54%, #CE5E3C 100%)';
      case 'malam-berbintang':
      default:
        return 'linear-gradient(160deg, #0A1630 0%, #182C54 56%, #243C69 100%)';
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
