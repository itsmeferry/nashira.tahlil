import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  Compass,
  ExternalLink,
  LocateFixed,
  MapPin,
  Navigation,
  RefreshCw,
  RotateCw,
  ShieldAlert,
  Smartphone,
} from 'lucide-react';
import type { usePrayerTracker } from '../../hooks/usePrayerTracker';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  normalizeCompassAngle,
} from '../../services/onlineContentService';
import {
  COMPASS_ABSOLUTE_FALLBACK_DELAY_MS,
  COMPASS_EMA_ALPHA,
  GOOGLE_QIBLA_FINDER_URL,
  QIBLA_ALIGNED_THRESHOLD_DEG,
  getAndroidCompassBridge,
  hasNativeAndroidCompass,
  isDeviceTilted,
  mapAndroidSensorAccuracy,
  mapWebkitAccuracy,
  shortestArcDeltaDeg,
  shouldAcceptFallbackOrientationEvent,
  stepUnwrappedAngle,
  type CompassAccuracyLevel,
  type CompassSourceKind,
  type NativeCompassEventDetail,
} from '../../services/qiblaCompassEngine';

interface QiblaCompassViewProps {
  prayerTracker: ReturnType<typeof usePrayerTracker>;
  onOpenRegionPicker: () => void;
}

function cardinalLabelId(deg: number): string {
  const norm = normalizeCompassAngle(deg);
  if (norm >= 337.5 || norm < 22.5) return 'Utara';
  if (norm < 67.5) return 'Timur Laut';
  if (norm < 112.5) return 'Timur';
  if (norm < 157.5) return 'Tenggara';
  if (norm < 202.5) return 'Selatan';
  if (norm < 247.5) return 'Barat Daya';
  if (norm < 292.5) return 'Barat';
  return 'Barat Laut';
}

interface CardinalMarker {
  letter: string;
  full: string;
  angle: number;
  x: number;
  y: number;
  isNorth?: boolean;
}

const CARDINAL_MARKERS: readonly CardinalMarker[] = [
  { letter: 'U', full: 'UTARA', angle: 0, x: 140, y: 50, isNorth: true },
  { letter: 'T', full: 'TIMUR', angle: 90, x: 230, y: 140 },
  { letter: 'S', full: 'SELATAN', angle: 180, x: 140, y: 230 },
  { letter: 'B', full: 'BARAT', angle: 270, x: 50, y: 140 },
];

export function QiblaCompassView({
  prayerTracker,
  onOpenRegionPicker,
}: QiblaCompassViewProps) {
  const { hasConfiguredLocation, regionSelection, gpsStatus, locationPermission } = prayerTracker;
  const [sensorHeading, setSensorHeading] = useState<number | null>(null);
  const [displayDialDeg, setDisplayDialDeg] = useState<number>(0);
  const [manualHeading, setManualHeading] = useState<number>(0);
  const [useManualMode, setUseManualMode] = useState(false);
  const [sensorPermissionNeeded, setSensorPermissionNeeded] = useState(false);
  const [sensorError, setSensorError] = useState<string | null>(null);
  const [sensorSource, setSensorSource] = useState<CompassSourceKind>('none');
  const [accuracyLevel, setAccuracyLevel] = useState<CompassAccuracyLevel>('unknown');
  const [isTilted, setIsTilted] = useState(false);
  const [isWaitingSensor, setIsWaitingSensor] = useState(true);

  // Refs for low-latency 60fps EMA + shortest-arc unwrapped rotation
  const targetHeadingRef = useRef<number | null>(null);
  const unwrappedHeadingRef = useRef<number>(0);
  const hasSeededUnwrappedRef = useRef<boolean>(false);
  const useManualModeRef = useRef<boolean>(false);
  const manualHeadingRef = useRef<number>(0);
  const hasNativeStreamRef = useRef<boolean>(false);
  const hasAbsoluteStreamRef = useRef<boolean>(false);
  const fallbackUnlockedRef = useRef<boolean>(false);
  const lastUiHeadingCommitRef = useRef<number>(0);
  const wasAlignedRef = useRef<boolean>(false);

  useManualModeRef.current = useManualMode;
  manualHeadingRef.current = manualHeading;

  const coords = regionSelection.coordinates;
  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(coords.latitude, coords.longitude),
    [coords.latitude, coords.longitude]
  );
  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(coords.latitude, coords.longitude),
    [coords.latitude, coords.longitude]
  );

  // Continuous shortest-arc EMA smoothing loop driven by requestAnimationFrame
  useEffect(() => {
    if (typeof window === 'undefined') return;
    let rafId = 0;

    const tick = () => {
      const target =
        !useManualModeRef.current && targetHeadingRef.current !== null
          ? targetHeadingRef.current
          : manualHeadingRef.current;

      if (!hasSeededUnwrappedRef.current) {
        unwrappedHeadingRef.current = target;
        hasSeededUnwrappedRef.current = true;
        setDisplayDialDeg(target);
      } else {
        const next = stepUnwrappedAngle(unwrappedHeadingRef.current, target, COMPASS_EMA_ALPHA);
        if (Math.abs(next - unwrappedHeadingRef.current) > 0.03) {
          unwrappedHeadingRef.current = next;
          setDisplayDialDeg(next);
        }
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(rafId);
  }, []);

  const pushHeadingSample = useCallback(
    (rawHeading: number, source: CompassSourceKind, nextAccuracy?: CompassAccuracyLevel) => {
      const norm = normalizeCompassAngle(rawHeading);
      targetHeadingRef.current = norm;
      if (!hasSeededUnwrappedRef.current) {
        unwrappedHeadingRef.current = norm;
        hasSeededUnwrappedRef.current = true;
      }

      const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
      if (now - lastUiHeadingCommitRef.current >= 90) {
        lastUiHeadingCommitRef.current = now;
        setSensorHeading(norm);
        setSensorSource(source);
        setIsWaitingSensor(false);
        setSensorError(null);
        if (nextAccuracy) setAccuracyLevel(nextAccuracy);
      }
    },
    []
  );

  const attachSensorListener = useCallback(() => {
    if (typeof window === 'undefined') return () => undefined;

    hasNativeStreamRef.current = false;
    hasAbsoluteStreamRef.current = false;
    fallbackUnlockedRef.current = false;
    setIsWaitingSensor(true);

    // 1. Native Android Rotation Vector sensor bridge (highest accuracy, fused gyro+accel+mag)
    const nativeBridge = getAndroidCompassBridge();
    const nativeAvailable = hasNativeAndroidCompass();
    const onNativeCompass = (ev: Event) => {
      const detail = (ev as CustomEvent<NativeCompassEventDetail>).detail;
      if (!detail || typeof detail.azimuth !== 'number' || !Number.isFinite(detail.azimuth)) {
        return;
      }
      hasNativeStreamRef.current = true;
      setIsTilted(isDeviceTilted(detail.pitchDeg, detail.rollDeg));
      pushHeadingSample(
        detail.azimuth,
        'native-rotation-vector',
        mapAndroidSensorAccuracy(detail.accuracy)
      );
    };

    if (nativeAvailable && nativeBridge?.start) {
      window.addEventListener('nashira-native-compass', onNativeCompass);
      try {
        nativeBridge.start();
      } catch {
        hasNativeStreamRef.current = false;
      }
    }

    // 2. Exclusive Web `deviceorientationabsolute` handler
    const onAbsoluteOrientation = (ev: Event) => {
      if (hasNativeStreamRef.current) return;
      const doe = ev as DeviceOrientationEvent;
      if (typeof doe.alpha !== 'number' || !Number.isFinite(doe.alpha)) return;
      hasAbsoluteStreamRef.current = true;
      setIsTilted(isDeviceTilted(doe.beta, doe.gamma));
      const heading = normalizeCompassAngle(360 - doe.alpha);
      pushHeadingSample(heading, 'deviceorientationabsolute');
    };

    // 3. Fallback `deviceorientation` handler — strictly blocked when native/absolute stream is active
    const onFallbackOrientation = (ev: DeviceOrientationEvent) => {
      const ext = ev as DeviceOrientationEvent & {
        webkitCompassHeading?: number;
        webkitCompassAccuracy?: number;
      };
      const hasWebkit =
        typeof ext.webkitCompassHeading === 'number' && Number.isFinite(ext.webkitCompassHeading);
      const allowed = shouldAcceptFallbackOrientationEvent({
        hasNativeStream: hasNativeStreamRef.current,
        hasAbsoluteStream: hasAbsoluteStreamRef.current,
        eventIsAbsolute: Boolean(ev.absolute),
        hasWebkitHeading: hasWebkit,
        fallbackUnlocked: fallbackUnlockedRef.current,
      });
      if (!allowed) return;

      setIsTilted(isDeviceTilted(ev.beta, ev.gamma));

      if (hasWebkit && typeof ext.webkitCompassHeading === 'number') {
        pushHeadingSample(
          ext.webkitCompassHeading,
          'webkit-compass',
          mapWebkitAccuracy(ext.webkitCompassAccuracy)
        );
        return;
      }

      if (typeof ev.alpha === 'number' && Number.isFinite(ev.alpha)) {
        const heading = normalizeCompassAngle(360 - ev.alpha);
        pushHeadingSample(heading, 'deviceorientation-fallback');
      }
    };

    window.addEventListener('deviceorientationabsolute', onAbsoluteOrientation, true);
    window.addEventListener('deviceorientation', onFallbackOrientation, true);

    // Allow fallback `deviceorientation` only if no absolute/native event arrived within 1.5s
    const fallbackTimer = window.setTimeout(() => {
      if (!hasNativeStreamRef.current && !hasAbsoluteStreamRef.current) {
        fallbackUnlockedRef.current = true;
      }
    }, COMPASS_ABSOLUTE_FALLBACK_DELAY_MS);

    // Auto-switch gracefully to Manual Mode if no sensor hardware responds after 3.2s
    const noSensorTimer = window.setTimeout(() => {
      if (targetHeadingRef.current === null) {
        setIsWaitingSensor(false);
        setUseManualMode(true);
        setSensorError(
          'Sensor kompas belum terdeteksi pada perangkat/peramban ini. Mode Manual diaktifkan otomatis.'
        );
      }
    }, 3200);

    const onVisibilityChange = () => {
      if (!nativeAvailable || !nativeBridge) return;
      try {
        if (document.visibilityState === 'hidden') {
          nativeBridge.stop?.();
        } else if (document.visibilityState === 'visible') {
          nativeBridge.start?.();
        }
      } catch {
        // Ignore native lifecycle errors
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);

    return () => {
      document.removeEventListener('visibilitychange', onVisibilityChange);
      window.clearTimeout(fallbackTimer);
      window.clearTimeout(noSensorTimer);
      window.removeEventListener('deviceorientationabsolute', onAbsoluteOrientation, true);
      window.removeEventListener('deviceorientation', onFallbackOrientation, true);
      if (nativeAvailable && nativeBridge?.stop) {
        window.removeEventListener('nashira-native-compass', onNativeCompass);
        try {
          nativeBridge.stop();
        } catch {
          // Ignore native stop errors
        }
      }
    };
  }, [pushHeadingSample]);

  useEffect(() => {
    if (typeof window === 'undefined' || !hasConfiguredLocation) return;
    const devOri = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & {
          requestPermission?: () => Promise<'granted' | 'denied'>;
        })
      | undefined;

    if (!hasNativeAndroidCompass() && devOri && typeof devOri.requestPermission === 'function') {
      setSensorPermissionNeeded(true);
      setIsWaitingSensor(false);
      return;
    }

    return attachSensorListener();
  }, [attachSensorListener, hasConfiguredLocation]);

  const handleRequestSensorPermission = async () => {
    setSensorError(null);
    try {
      const devOri = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
        requestPermission?: () => Promise<'granted' | 'denied'>;
      };
      if (devOri?.requestPermission) {
        const result = await devOri.requestPermission();
        if (result === 'granted') {
          setSensorPermissionNeeded(false);
          setUseManualMode(false);
          attachSensorListener();
        } else {
          setSensorError('Izin sensor kompas ditolak. Gunakan Mode Manual di bawah.');
          setUseManualMode(true);
        }
      }
    } catch {
      setSensorError('Sensor kompas tidak tersedia pada peramban ini. Gunakan Mode Manual.');
      setUseManualMode(true);
    }
  };

  const activeHeading = !useManualMode && sensorHeading !== null ? sensorHeading : manualHeading;
  const dialRotation = -displayDialDeg;
  const deltaToQibla = shortestArcDeltaDeg(qiblaBearing, activeHeading);
  const absDelta = Math.abs(deltaToQibla);
  const isAligned = hasConfiguredLocation && absDelta <= QIBLA_ALIGNED_THRESHOLD_DEG;
  const isLowAccuracy = accuracyLevel === 'low' && !useManualMode && sensorHeading !== null;

  // One-shot short haptic feedback when entering the aligned Qibla lock zone
  useEffect(() => {
    if (isAligned && !wasAlignedRef.current) {
      try {
        if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
          navigator.vibrate(40);
        }
      } catch {
        // Ignore devices without vibration permission
      }
    }
    wasAlignedRef.current = isAligned;
  }, [isAligned]);

  const isLocationDenied =
    locationPermission === 'denied' ||
    (gpsStatus.state === 'error' && gpsStatus.reason === 'denied');

  if (!hasConfiguredLocation) {
    return (
      <div
        className="rounded-3xl border p-5 sm:p-6 space-y-4"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <div className="flex items-start gap-3.5">
          <div
            className="w-11 h-11 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            {isLocationDenied ? <ShieldAlert className="w-5 h-5" /> : <Compass className="w-5 h-5" />}
          </div>
          <div className="space-y-1 min-w-0">
            <h3 className="text-base sm:text-lg font-semibold">
              {isLocationDenied
                ? 'Izin Lokasi Ditolak — Pilih Kota Manual'
                : 'Atur Lokasi untuk Menghitung Arah Kiblat'}
            </h3>
            <p className="text-xs sm:text-sm leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              Kompas Kiblat menghitung sudut akurat menuju Ka’bah menggunakan koordinat lokasi Anda saat ini atau kota/kabupaten pilihan tanpa asumsi lokasi bawaan.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              void prayerTracker.detectGpsLocation();
            }}
            disabled={gpsStatus.state === 'locating'}
            className="nashira-tap min-h-[44px] px-4 py-2 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer disabled:opacity-65"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <LocateFixed className="w-4 h-4 shrink-0" />
            <span>
              {gpsStatus.state === 'locating' ? 'Mendeteksi GPS...' : 'Gunakan GPS Saat Ini'}
            </span>
          </button>
          <button
            type="button"
            onClick={onOpenRegionPicker}
            className="nashira-tap min-h-[44px] px-4 py-2 rounded-full border text-xs sm:text-sm font-semibold inline-flex items-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          >
            <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>Pilih Kota Manual</span>
          </button>
        </div>
      </div>
    );
  }

  const sensorSourceLabel =
    sensorSource === 'native-rotation-vector'
      ? 'Sensor Rotasi Presisi Android Aktif'
      : sensorSource === 'deviceorientationabsolute'
        ? 'Sensor Kompas Absolut Aktif'
        : sensorSource === 'webkit-compass'
          ? 'Sensor Kompas Perangkat Aktif'
          : sensorSource === 'deviceorientation-fallback'
            ? 'Sensor Orientasi (Fallback) Aktif'
            : isWaitingSensor
              ? 'Mencari sensor kompas…'
              : 'Mode Putar Manual (Desktop / Kalibrasi)';

  const northAccentColor = 'var(--nashira-error, #DC2626)';
  const alignedAccentColor = '#16A34A';

  return (
    <div className="space-y-5">
      {/* Location Header Bar */}
      <div
        className="rounded-3xl border p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <MapPin className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-sm font-bold truncate">
              {regionSelection.region.name} ({coords.latitude.toFixed(2)}°, {coords.longitude.toFixed(2)}°)
            </div>
            <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
              Arah Kiblat:{' '}
              <strong style={{ color: 'var(--nashira-primary)' }}>
                {qiblaBearing.toFixed(1)}° {cardinalLabelId(qiblaBearing)}
              </strong>{' '}
              · Jarak Ka’bah {distanceKm.toLocaleString('id-ID')} km
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void prayerTracker.detectGpsLocation();
            }}
            disabled={gpsStatus.state === 'locating'}
            className="nashira-tap min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <LocateFixed className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
            <span>GPS</span>
          </button>
          <button
            type="button"
            onClick={onOpenRegionPicker}
            className="nashira-tap min-h-[40px] px-3.5 py-1.5 rounded-full border text-xs font-semibold cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            Ganti Kota
          </button>
        </div>
      </div>

      {/* Interactive Compass Card */}
      <div
        className="rounded-3xl border p-5 sm:p-7 flex flex-col items-center gap-4 text-center transition-colors duration-200"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: isAligned ? alignedAccentColor : 'var(--nashira-outline)',
          boxShadow: isAligned
            ? '0 0 0 1px rgba(22, 163, 74, 0.4), 0 12px 30px -12px rgba(22, 163, 74, 0.45)'
            : 'var(--nashira-elevation-1)',
        }}
      >
        {/* Alignment Status Pill */}
        <div
          className="px-4 py-2 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors duration-200"
          style={{
            backgroundColor: isAligned
              ? alignedAccentColor
              : 'var(--nashira-surface-container)',
            borderColor: isAligned ? alignedAccentColor : 'var(--nashira-outline)',
            color: isAligned ? '#FFFFFF' : 'var(--nashira-text)',
          }}
          role="status"
          aria-live="polite"
        >
          {isAligned ? (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          ) : (
            <Navigation className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
          )}
          <span>
            {isAligned
              ? `Tepat ke Arah Kiblat (±${absDelta.toFixed(0)}°)`
              : deltaToQibla > 0
                ? `Putar ke kanan ${Math.round(absDelta)}° menuju Kiblat`
                : `Putar ke kiri ${Math.round(absDelta)}° menuju Kiblat`}
          </span>
        </div>

        {/* Tilt / Flat Warning Banner */}
        {isTilted && !useManualMode && sensorHeading !== null && (
          <div
            className="w-full max-w-md rounded-2xl border px-3.5 py-2 text-xs font-medium inline-flex items-center justify-center gap-2"
            style={{
              backgroundColor: 'rgb(calc(34.3 + var(--nashira-surface-container-r)*0.86), calc(22.12 + var(--nashira-surface-container-g)*0.86), calc(1.54 + var(--nashira-surface-container-b)*0.86))',
              borderColor: 'rgba(217, 119, 6, 0.45)',
              color: 'var(--nashira-text)',
            }}
          >
            <Smartphone className="w-4 h-4 shrink-0" style={{ color: '#D97706' }} />
            <span>Pegang ponsel mendatar untuk akurasi maksimal</span>
          </div>
        )}

        {/* High-Precision Compass Dial */}
        <div
          data-no-tab-swipe="true"
          className="relative w-72 h-72 sm:w-80 sm:h-80 flex items-center justify-center my-1"
        >
          {/* Fixed Top Phone-Heading Pointer & Axis Line */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-2.5 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center"
          >
            <div
              className="w-0 h-0 border-l-[10px] border-r-[10px] border-t-[15px] border-l-transparent border-r-transparent"
              style={{
                borderTopColor: isAligned ? alignedAccentColor : 'var(--nashira-primary)',
                filter: isAligned ? `drop-shadow(0 0 8px ${alignedAccentColor})` : undefined,
              }}
            />
            <div
              className="w-[2.5px] h-5 rounded-full -mt-0.5"
              style={{
                backgroundColor: isAligned ? alignedAccentColor : 'var(--nashira-primary)',
              }}
            />
          </div>

          <svg
            viewBox="0 0 280 280"
            className="w-full h-full will-change-transform"
            style={{ transform: `rotate(${dialRotation}deg)` }}
            aria-label={`Kompas Kiblat ${qiblaBearing.toFixed(1)} derajat`}
          >
            {/* Outer Glow Ring when aligned */}
            {isAligned && (
              <circle
                cx="140"
                cy="140"
                r="131"
                fill="none"
                stroke={alignedAccentColor}
                strokeWidth="4"
                opacity="0.32"
              />
            )}

            {/* Outer Bezel */}
            <circle
              cx="140"
              cy="140"
              r="125"
              fill="var(--nashira-surface-container-low)"
              stroke={isAligned ? alignedAccentColor : 'var(--nashira-outline)'}
              strokeWidth={isAligned ? '3.5' : '2'}
            />
            <circle
              cx="140"
              cy="140"
              r="98"
              fill="none"
              stroke="var(--nashira-outline)"
              strokeWidth="1"
              strokeDasharray="3 5"
              opacity="0.7"
            />
            <circle
              cx="140"
              cy="140"
              r="64"
              fill="none"
              stroke="var(--nashira-outline)"
              strokeWidth="0.9"
              opacity="0.4"
            />

            {/* Fine 5-degree & major 30/90-degree tick marks */}
            {Array.from({ length: 72 }, (_, idx) => {
              const angle = idx * 5;
              const isCardinal = angle % 90 === 0;
              const isMajor = angle % 30 === 0;
              const isNorthTick = angle === 0;
              return (
                <line
                  key={angle}
                  x1="140"
                  y1={isCardinal ? '17' : isMajor ? '19' : '22'}
                  x2="140"
                  y2={isCardinal ? '31' : isMajor ? '28' : '26'}
                  stroke={
                    isNorthTick
                      ? northAccentColor
                      : isCardinal
                        ? 'var(--nashira-text)'
                        : 'var(--nashira-text-muted)'
                  }
                  strokeWidth={isNorthTick ? '3.2' : isCardinal ? '2.5' : isMajor ? '1.6' : '0.9'}
                  strokeLinecap="round"
                  opacity={isCardinal ? 1 : isMajor ? 0.85 : 0.45}
                  transform={`rotate(${angle} 140 140)`}
                />
              );
            })}

            {/* Bold North Chevron at 0° */}
            <polygon
              points="140,8 134,18 146,18"
              fill={northAccentColor}
            />

            {/* Counter-rotated Upright Cardinal Labels (U / T / S / B + full label) */}
            {CARDINAL_MARKERS.map((c) => (
              <g
                key={c.letter}
                transform={`rotate(${-dialRotation} ${c.x} ${c.y})`}
              >
                <text
                  x={c.x}
                  y={c.y - 1}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={c.isNorth ? northAccentColor : 'var(--nashira-text)'}
                  fontSize={c.isNorth ? '18' : '15'}
                  fontWeight="800"
                >
                  {c.letter}
                </text>
                <text
                  x={c.x}
                  y={c.y + 11}
                  textAnchor="middle"
                  dominantBaseline="middle"
                  fill={c.isNorth ? northAccentColor : 'var(--nashira-text-muted)'}
                  fontSize="6.8"
                  fontWeight="800"
                  letterSpacing="0.5"
                >
                  {c.full}
                </text>
              </g>
            ))}

            {/* Qibla Vector Needle & Ka'bah Emblem pinned at qiblaBearing */}
            <g transform={`rotate(${qiblaBearing} 140 140)`}>
              {/* Highlighted aligned track arc line */}
              <line
                x1="140"
                y1="140"
                x2="140"
                y2="37"
                stroke={isAligned ? alignedAccentColor : '#D97706'}
                strokeWidth={isAligned ? '5' : '4'}
                strokeLinecap="round"
              />
              <polygon
                points="140,29 133,44 147,44"
                fill={isAligned ? alignedAccentColor : '#D97706'}
              />
              {/* Ka'bah Black & Gold Icon Marker (counter-rotated upright inside badge) */}
              <g transform={`rotate(${-dialRotation - qiblaBearing} 140 24)`}>
                <rect
                  x="128"
                  y="12"
                  width="24"
                  height="24"
                  rx="6"
                  fill="#111827"
                  stroke={isAligned ? alignedAccentColor : '#F59E0B'}
                  strokeWidth="2.4"
                />
                <line x1="130" y1="19.5" x2="150" y2="19.5" stroke="#FBBF24" strokeWidth="2.2" />
                <rect x="137.5" y="24" width="5" height="7" rx="1" fill="#F59E0B" opacity="0.9" />
              </g>
            </g>

            {/* Center Hub */}
            <circle
              cx="140"
              cy="140"
              r="11"
              fill={isAligned ? alignedAccentColor : 'var(--nashira-primary)'}
            />
            <circle cx="140" cy="140" r="4.5" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Heading Readout Cards */}
        <div className="w-full max-w-md space-y-3">
          <div className="grid grid-cols-3 gap-2 text-center">
            <div
              className="rounded-2xl border p-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                Arah Kiblat
              </div>
              <div className="text-sm sm:text-base font-bold tabular-nums">
                {qiblaBearing.toFixed(1)}°
              </div>
            </div>
            <div
              className="rounded-2xl border p-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: isAligned ? alignedAccentColor : 'var(--nashira-outline)',
              }}
            >
              <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                Hadap Saat Ini
              </div>
              <div className="text-sm sm:text-base font-bold tabular-nums">
                {Math.round(activeHeading)}°
              </div>
            </div>
            <div
              className="rounded-2xl border p-2.5"
              style={{
                backgroundColor: 'var(--nashira-surface-container-low)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
                Jarak Ka’bah
              </div>
              <div className="text-sm sm:text-base font-bold tabular-nums">
                {distanceKm.toLocaleString('id-ID')} km
              </div>
            </div>
          </div>

          {/* Google Qibla Finder External AR Verification Button */}
          <a
            href={GOOGLE_QIBLA_FINDER_URL}
            target="_blank"
            rel="noopener noreferrer"
            className="nashira-tap w-full min-h-[46px] px-4 rounded-2xl border text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.45)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <Compass className="w-4 h-4 shrink-0" />
            <span>Gunakan Google Qibla Finder</span>
            <ExternalLink className="w-3.5 h-3.5 shrink-0 opacity-85" />
          </a>

          {sensorPermissionNeeded && (
            <button
              type="button"
              onClick={() => {
                void handleRequestSensorPermission();
              }}
              className="nashira-tap w-full min-h-[44px] px-4 rounded-full text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <Compass className="w-4 h-4" />
              <span>Aktifkan Sensor Kompas Perangkat</span>
            </button>
          )}

          {sensorError && (
            <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {sensorError}
            </p>
          )}

          {/* Fallback / Desktop Interactive Heading Slider */}
          <div
            data-no-tab-swipe="true"
            className="rounded-2xl border p-3.5 text-left space-y-2"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold flex items-center gap-1.5 min-w-0">
                <RotateCw className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                <span className="truncate">
                  {sensorHeading !== null && !useManualMode
                    ? sensorSourceLabel
                    : 'Mode Putar Manual (Desktop / Kalibrasi)'}
                </span>
              </span>
              {sensorHeading !== null && (
                <button
                  type="button"
                  onClick={() => setUseManualMode((p) => !p)}
                  className="text-xs font-semibold underline cursor-pointer shrink-0"
                  style={{ color: 'var(--nashira-primary)' }}
                >
                  {useManualMode ? 'Gunakan Sensor' : 'Mode Manual'}
                </button>
              )}
            </div>
            <input
              type="range"
              min={0}
              max={359}
              value={Math.round(activeHeading)}
              onChange={(e) => {
                const nextVal = Number(e.target.value);
                setUseManualMode(true);
                setManualHeading(nextVal);
                manualHeadingRef.current = nextVal;
              }}
              aria-label="Simulasi arah kompas manual"
              className="w-full accent-[var(--nashira-primary)] cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
              <span>0° (Utara)</span>
              <button
                type="button"
                onClick={() => {
                  const target = Math.round(qiblaBearing);
                  setUseManualMode(true);
                  setManualHeading(target);
                  manualHeadingRef.current = target;
                }}
                className="font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--nashira-primary)' }}
              >
                Pratinjau Arah Kiblat ({Math.round(qiblaBearing)}°)
              </button>
              <span>359°</span>
            </div>
          </div>

          {/* Figure-8 (∞) Calibration Guidance */}
          <div
            className="rounded-2xl border px-3.5 py-2.5 text-left text-xs leading-relaxed flex items-start gap-2.5"
            style={{
              backgroundColor: isLowAccuracy
                ? 'rgb(calc(34.3 + var(--nashira-surface-container-r)*0.86), calc(22.12 + var(--nashira-surface-container-g)*0.86), calc(1.54 + var(--nashira-surface-container-b)*0.86))'
                : 'var(--nashira-surface-container)',
              borderColor: isLowAccuracy
                ? 'rgba(217, 119, 6, 0.45)'
                : 'var(--nashira-outline)',
              color: isLowAccuracy ? 'var(--nashira-text)' : 'var(--nashira-text-muted)',
            }}
          >
            <RefreshCw
              className="w-4 h-4 shrink-0 mt-0.5"
              style={{ color: isLowAccuracy ? '#D97706' : 'var(--nashira-primary)' }}
            />
            <span>
              <strong>
                {isLowAccuracy ? 'Akurasi Sensor Rendah — Kalibrasi ∞:' : 'Kalibrasi Angka 8 (∞):'}
              </strong>{' '}
              Pegang ponsel mendatar, jauhkan dari casing bermagnet atau benda logam, lalu gerakkan membentuk pola angka <strong>8 (∞)</strong> sebanyak 3 kali agar arah kompas kembali stabil dan akurat.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
