import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Compass,
  LocateFixed,
  MapPin,
  Navigation,
  RefreshCw,
  RotateCw,
  ShieldAlert,
} from 'lucide-react';
import type { usePrayerTracker } from '../../hooks/usePrayerTracker';
import {
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  normalizeCompassAngle,
  signedAngleDiffDeg,
} from '../../services/onlineContentService';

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

export function QiblaCompassView({
  prayerTracker,
  onOpenRegionPicker,
}: QiblaCompassViewProps) {
  const { hasConfiguredLocation, regionSelection, gpsStatus, locationPermission } = prayerTracker;
  const [sensorHeading, setSensorHeading] = useState<number | null>(null);
  const [manualHeading, setManualHeading] = useState<number>(0);
  const [useManualMode, setUseManualMode] = useState(false);
  const [sensorPermissionNeeded, setSensorPermissionNeeded] = useState(false);
  const [sensorError, setSensorError] = useState<string | null>(null);

  const coords = regionSelection.coordinates;
  const qiblaBearing = useMemo(
    () => calculateQiblaBearing(coords.latitude, coords.longitude),
    [coords.latitude, coords.longitude]
  );
  const distanceKm = useMemo(
    () => calculateDistanceToKaabaKm(coords.latitude, coords.longitude),
    [coords.latitude, coords.longitude]
  );

  const attachSensorListener = useCallback(() => {
    if (typeof window === 'undefined') return () => undefined;

    const handleOrientation = (ev: DeviceOrientationEvent) => {
      const webkitHeading = (ev as DeviceOrientationEvent & { webkitCompassHeading?: number })
        .webkitCompassHeading;
      if (typeof webkitHeading === 'number' && Number.isFinite(webkitHeading)) {
        setSensorHeading(normalizeCompassAngle(webkitHeading));
        setUseManualMode(false);
        setSensorError(null);
        return;
      }
      if (typeof ev.alpha === 'number' && Number.isFinite(ev.alpha)) {
        const heading = normalizeCompassAngle(360 - ev.alpha);
        setSensorHeading(heading);
        setUseManualMode(false);
        setSensorError(null);
      }
    };

    window.addEventListener('deviceorientationabsolute', handleOrientation as EventListener, true);
    window.addEventListener('deviceorientation', handleOrientation, true);

    return () => {
      window.removeEventListener(
        'deviceorientationabsolute',
        handleOrientation as EventListener,
        true
      );
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const devOri = window.DeviceOrientationEvent as
      | (typeof DeviceOrientationEvent & {
          requestPermission?: () => Promise<'granted' | 'denied'>;
        })
      | undefined;

    if (devOri && typeof devOri.requestPermission === 'function') {
      setSensorPermissionNeeded(true);
      return;
    }

    return attachSensorListener();
  }, [attachSensorListener]);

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
          attachSensorListener();
        } else {
          setSensorError('Izin sensor kompas ditolak. Gunakan penggeser manual di bawah.');
          setUseManualMode(true);
        }
      }
    } catch {
      setSensorError('Sensor kompas tidak tersedia pada peramban ini. Gunakan mode manual.');
      setUseManualMode(true);
    }
  };

  const activeHeading = !useManualMode && sensorHeading !== null ? sensorHeading : manualHeading;
  const dialRotation = -activeHeading;
  const deltaToQibla = signedAngleDiffDeg(qiblaBearing, activeHeading);
  const absDelta = Math.abs(deltaToQibla);
  const isAligned = hasConfiguredLocation && absDelta <= 5;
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
              Arah Kiblat: <strong style={{ color: 'var(--nashira-primary)' }}>{qiblaBearing.toFixed(1)}° {cardinalLabelId(qiblaBearing)}</strong> · Jarak Ka’bah {distanceKm.toLocaleString('id-ID')} km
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
        className="rounded-3xl border p-5 sm:p-7 flex flex-col items-center gap-5 text-center"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: isAligned ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-1)',
        }}
      >
        {/* Alignment Status Pill */}
        <div
          className="px-4 py-2 rounded-full border text-xs sm:text-sm font-bold inline-flex items-center gap-2 transition-colors"
          style={{
            backgroundColor: isAligned
              ? 'var(--nashira-primary)'
              : 'var(--nashira-surface-container)',
            borderColor: isAligned ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
            color: isAligned ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
          }}
        >
          <Navigation className="w-4 h-4 shrink-0" />
          <span>
            {isAligned
              ? `Arah Kiblat Tepat! (±${absDelta.toFixed(0)}°)`
              : deltaToQibla > 0
                ? `Putar ke kanan ${Math.round(absDelta)}° menuju Kiblat`
                : `Putar ke kiri ${Math.round(absDelta)}° menuju Kiblat`}
          </span>
        </div>

        {/* Fixed Top Heading Triangle Indicator */}
        <div
          data-no-tab-swipe="true"
          className="relative w-64 h-64 sm:w-72 sm:h-72 flex items-center justify-center"
        >
          <div
            aria-hidden="true"
            className="absolute -top-2 left-1/2 -translate-x-1/2 z-10 w-0 h-0 border-l-[9px] border-r-[9px] border-t-[14px] border-l-transparent border-r-transparent"
            style={{
              borderTopColor: 'var(--nashira-primary)',
              filter: isAligned ? 'drop-shadow(0 0 6px var(--nashira-primary))' : undefined,
            }}
          />

          <svg
            viewBox="0 0 260 260"
            className="w-full h-full transition-transform duration-150 ease-out"
            style={{ transform: `rotate(${dialRotation}deg)` }}
            aria-label={`Kompas Kiblat ${qiblaBearing.toFixed(1)} derajat`}
          >
            {/* Outer Bezel */}
            <circle
              cx="130"
              cy="130"
              r="118"
              fill="var(--nashira-surface-container-low)"
              stroke={isAligned ? 'var(--nashira-primary)' : 'var(--nashira-outline)'}
              strokeWidth={isAligned ? '3' : '2'}
            />
            <circle
              cx="130"
              cy="130"
              r="92"
              fill="none"
              stroke="var(--nashira-outline)"
              strokeWidth="1"
              strokeDasharray="3 5"
            />

            {/* 15-degree tick marks */}
            {Array.from({ length: 24 }, (_, idx) => {
              const angle = idx * 15;
              const isMajor = angle % 90 === 0;
              return (
                <line
                  key={angle}
                  x1="130"
                  y1={isMajor ? '16' : '20'}
                  x2="130"
                  y2={isMajor ? '28' : '26'}
                  stroke={isMajor ? 'var(--nashira-primary)' : 'var(--nashira-text-muted)'}
                  strokeWidth={isMajor ? '2.4' : '1.2'}
                  strokeLinecap="round"
                  transform={`rotate(${angle} 130 130)`}
                />
              );
            })}

            {/* Cardinal Labels (U, T, S, B) */}
            <text
              x="130"
              y="44"
              textAnchor="middle"
              fill="var(--nashira-primary)"
              fontSize="14"
              fontWeight="800"
            >
              U
            </text>
            <text
              x="218"
              y="135"
              textAnchor="middle"
              fill="var(--nashira-text-muted)"
              fontSize="12"
              fontWeight="700"
            >
              T
            </text>
            <text
              x="130"
              y="224"
              textAnchor="middle"
              fill="var(--nashira-text-muted)"
              fontSize="12"
              fontWeight="700"
            >
              S
            </text>
            <text
              x="42"
              y="135"
              textAnchor="middle"
              fill="var(--nashira-text-muted)"
              fontSize="12"
              fontWeight="700"
            >
              B
            </text>

            {/* Qibla Vector Needle & Ka'bah Emblem pinned at qiblaBearing */}
            <g transform={`rotate(${qiblaBearing} 130 130)`}>
              <line
                x1="130"
                y1="130"
                x2="130"
                y2="34"
                stroke="#D97706"
                strokeWidth="4"
                strokeLinecap="round"
              />
              {/* Ka'bah Black & Gold Icon Marker */}
              <rect
                x="119"
                y="22"
                width="22"
                height="22"
                rx="5"
                fill="#111827"
                stroke="#F59E0B"
                strokeWidth="2.2"
              />
              <line x1="121" y1="29" x2="139" y2="29" stroke="#FBBF24" strokeWidth="2.2" />
            </g>

            {/* Center Hub */}
            <circle cx="130" cy="130" r="10" fill="var(--nashira-primary)" />
            <circle cx="130" cy="130" r="4" fill="#FFFFFF" />
          </svg>
        </div>

        {/* Heading Readout + iOS Permission / Manual Toggle */}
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
                borderColor: 'var(--nashira-outline)',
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
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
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
              <span className="font-semibold flex items-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                {sensorHeading !== null && !useManualMode
                  ? 'Sensor Magnetometer Aktif'
                  : 'Mode Putar Manual (Desktop / Kalibrasi)'}
              </span>
              {sensorHeading !== null && (
                <button
                  type="button"
                  onClick={() => setUseManualMode((p) => !p)}
                  className="text-xs font-semibold underline cursor-pointer"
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
                setUseManualMode(true);
                setManualHeading(Number(e.target.value));
              }}
              aria-label="Simulasi arah kompas manual"
              className="w-full accent-[var(--nashira-primary)] cursor-pointer"
            />
            <div className="flex items-center justify-between text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
              <span>0° (Utara)</span>
              <button
                type="button"
                onClick={() => {
                  setUseManualMode(true);
                  setManualHeading(Math.round(qiblaBearing));
                }}
                className="font-semibold hover:underline cursor-pointer"
                style={{ color: 'var(--nashira-primary)' }}
              >
                Pratinjau Arah Kiblat ({Math.round(qiblaBearing)}°)
              </button>
              <span>359°</span>
            </div>
          </div>

          <div
            className="rounded-2xl border px-3.5 py-2.5 text-left text-xs leading-relaxed flex items-start gap-2.5"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text-muted)',
            }}
          >
            <RefreshCw className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
            <span>
              <strong>Kalibrasi Akurat:</strong> Letakkan ponsel mendatar, jauhkan dari casing bermagnet atau benda logam, lalu gerakkan membentuk pola angka 8 sebanyak 3 kali jika jarum terasa kurang stabil.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
