import { normalizeCompassAngle } from './onlineContentService';

export const GOOGLE_QIBLA_FINDER_URL = 'https://qiblafinder.withgoogle.com/' as const;
export const QIBLA_ALIGNED_THRESHOLD_DEG = 4;
export const COMPASS_EMA_ALPHA = 0.14;
export const COMPASS_TILT_THRESHOLD_DEG = 35;
export const COMPASS_ABSOLUTE_FALLBACK_DELAY_MS = 1500;

export type CompassSourceKind =
  | 'none'
  | 'native-rotation-vector'
  | 'deviceorientationabsolute'
  | 'webkit-compass'
  | 'deviceorientation-fallback';

export type CompassAccuracyLevel = 'unknown' | 'low' | 'medium' | 'high';

export interface NativeCompassEventDetail {
  azimuth: number;
  pitchDeg?: number;
  rollDeg?: number;
  /** Android SensorManager accuracy: 0 = unreliable, 1 = low, 2 = medium, 3 = high */
  accuracy?: number;
  source?: string;
}

export interface NashiraAndroidCompassBridge {
  isAvailable?: () => boolean;
  start?: () => void;
  stop?: () => void;
}

export function getAndroidCompassBridge(): NashiraAndroidCompassBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    NashiraAndroidCompass?: NashiraAndroidCompassBridge;
  };
  return win.NashiraAndroidCompass ?? null;
}

export function hasNativeAndroidCompass(): boolean {
  const bridge = getAndroidCompassBridge();
  if (!bridge || typeof bridge.start !== 'function') return false;
  if (typeof bridge.isAvailable === 'function') {
    try {
      return Boolean(bridge.isAvailable());
    } catch {
      return false;
    }
  }
  return true;
}

/**
 * Signed shortest-arc delta from currentDeg to targetDeg in [-180, 180].
 * Works cleanly for any finite wrapped or unwrapped degree values.
 */
export function shortestArcDeltaDeg(targetDeg: number, currentDeg: number): number {
  return ((((targetDeg - currentDeg) % 360) + 540) % 360) - 180;
}

/**
 * Advances an unwrapped (continuous) compass angle toward targetDeg using
 * exponential moving average smoothing across the shortest arc so crossing
 * 359° ↔ 0° moves smoothly by 2° instead of spinning backward 358°.
 */
export function stepUnwrappedAngle(
  unwrappedCurrentDeg: number,
  targetDeg: number,
  alpha: number = COMPASS_EMA_ALPHA
): number {
  const clampedAlpha = Math.max(0.01, Math.min(1, alpha));
  const delta = shortestArcDeltaDeg(targetDeg, unwrappedCurrentDeg);
  if (Math.abs(delta) < 0.02) {
    return unwrappedCurrentDeg + delta;
  }
  return unwrappedCurrentDeg + delta * clampedAlpha;
}

export function isDeviceTilted(
  betaDeg: number | null | undefined,
  gammaDeg: number | null | undefined,
  thresholdDeg: number = COMPASS_TILT_THRESHOLD_DEG
): boolean {
  const beta = typeof betaDeg === 'number' && Number.isFinite(betaDeg) ? Math.abs(betaDeg) : 0;
  const gamma = typeof gammaDeg === 'number' && Number.isFinite(gammaDeg) ? Math.abs(gammaDeg) : 0;
  return beta > thresholdDeg || gamma > thresholdDeg;
}

export function mapAndroidSensorAccuracy(accuracy?: number | null): CompassAccuracyLevel {
  if (typeof accuracy !== 'number' || !Number.isFinite(accuracy)) return 'unknown';
  if (accuracy >= 3) return 'high';
  if (accuracy === 2) return 'medium';
  return 'low';
}

export function mapWebkitAccuracy(accuracyDeg?: number | null): CompassAccuracyLevel {
  if (typeof accuracyDeg !== 'number' || !Number.isFinite(accuracyDeg) || accuracyDeg < 0) {
    return 'unknown';
  }
  if (accuracyDeg <= 15) return 'high';
  if (accuracyDeg <= 25) return 'medium';
  return 'low';
}

export function normalizeHeadingForDial(headingDeg: number): number {
  return normalizeCompassAngle(headingDeg);
}

/**
 * Decides whether an incoming plain `deviceorientation` event may be used
 * without ever overriding an active native or `deviceorientationabsolute` stream.
 */
export function shouldAcceptFallbackOrientationEvent(params: {
  hasNativeStream: boolean;
  hasAbsoluteStream: boolean;
  eventIsAbsolute: boolean;
  hasWebkitHeading: boolean;
  fallbackUnlocked: boolean;
}): boolean {
  if (params.hasNativeStream || params.hasAbsoluteStream) return false;
  return params.hasWebkitHeading || params.eventIsAbsolute || params.fallbackUnlocked;
}
