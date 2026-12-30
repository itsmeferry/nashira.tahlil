import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  LocateFixed,
  MapPin,
  Search,
  WifiOff,
  X,
} from 'lucide-react';
import {
  searchIndonesianRegions,
  type IndonesiaRegion,
  type IndonesiaTimezone,
} from '../data/indonesiaRegions';
import type { GpsDetectionStatus } from '../hooks/usePrayerTracker';
import type { RegionSelection } from '../services/prayerTimesService';

interface RegionPickerModalProps {
  open: boolean;
  regionSelection: RegionSelection;
  gpsStatus: GpsDetectionStatus;
  onDetectGps: () => void;
  onSelectRegion: (region: IndonesiaRegion) => void;
  onClose: () => void;
}

export function RegionPickerModal({
  open,
  regionSelection,
  gpsStatus,
  onDetectGps,
  onSelectRegion,
  onClose,
}: RegionPickerModalProps) {
  const [query, setQuery] = useState('');
  const [tzFilter, setTzFilter] = useState<IndonesiaTimezone | 'ALL'>('ALL');

  useEffect(() => {
    if (!open) return;
    const onHandleBack = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    window.addEventListener('nashira-handle-back', onHandleBack);
    return () => window.removeEventListener('nashira-handle-back', onHandleBack);
  }, [open, onClose]);

  const filteredRegions = useMemo(
    () => searchIndonesianRegions(query, tzFilter),
    [query, tzFilter]
  );

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pilih Wilayah Jadwal Sholat"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4"
      style={{ backgroundColor: 'rgba(0,0,0,0.56)' }}
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-lg max-h-[88vh] rounded-t-3xl sm:rounded-3xl border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
          style={{ borderColor: 'var(--nashira-outline)' }}
        >
          <div>
            <h2 className="text-base sm:text-lg font-bold">Pilih Wilayah Jadwal Sholat</h2>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              Gunakan GPS HP otomatis atau pilih kota/kabupaten Indonesia secara manual.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup pemilih wilayah"
            className="min-h-[40px] min-w-[40px] rounded-xl flex items-center justify-center cursor-pointer"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* GPS Section & Search Controls */}
        <div
          className="p-4 space-y-3 border-b shrink-0"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <button
            type="button"
            disabled={gpsStatus.state === 'locating'}
            onClick={onDetectGps}
            className="w-full min-h-[46px] px-4 py-2.5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-65"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <LocateFixed className="w-4 h-4 shrink-0" />
            <span>
              {gpsStatus.state === 'locating'
                ? 'Mendeteksi Lokasi GPS...'
                : 'Gunakan Lokasi GPS Saat Ini'}
            </span>
          </button>

          {gpsStatus.state === 'success' && (
            <div
              className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              {gpsStatus.message}
            </div>
          )}

          {gpsStatus.state === 'error' && (
            <div
              className="rounded-xl border px-3.5 py-2.5 text-xs leading-relaxed flex items-start gap-2"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-text)',
              }}
            >
              <WifiOff className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--nashira-primary)' }} />
              <span>{gpsStatus.message}</span>
            </div>
          )}

          {/* Manual Search Input */}
          <div className="relative">
            <Search
              className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              style={{ color: 'var(--nashira-text-muted)' }}
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kota, kabupaten, atau provinsi..."
              aria-label="Cari kota atau provinsi Indonesia"
              className="w-full min-h-[42px] pl-10 pr-3 rounded-xl border text-sm outline-none"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </div>

          {/* Timezone Filter */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(['ALL', 'WIB', 'WITA', 'WIT'] as const).map((tz) => {
              const active = tzFilter === tz;
              return (
                <button
                  key={tz}
                  type="button"
                  onClick={() => setTzFilter(tz)}
                  className="min-h-[34px] px-3 py-1 rounded-xl border text-xs font-semibold cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface)',
                    borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: active
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text)',
                  }}
                >
                  {tz === 'ALL' ? 'Semua Wilayah' : tz}
                </button>
              );
            })}
            <span className="ml-auto text-[11px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
              {filteredRegions.length} wilayah
            </span>
          </div>
        </div>

        {/* Scrollable City List */}
        <div className="flex-1 overflow-y-auto divide-y" style={{ borderColor: 'var(--nashira-outline)' }}>
          {filteredRegions.length === 0 ? (
            <div className="p-8 text-center text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              Tidak ditemukan kota/kabupaten yang cocok dengan “{query}”.
            </div>
          ) : (
            filteredRegions.map((region) => {
              const isSelected = regionSelection.region.id === region.id;
              return (
                <button
                  key={region.id}
                  type="button"
                  onClick={() => {
                    onSelectRegion(region);
                    onClose();
                  }}
                  className="w-full px-5 py-3 flex items-center justify-between gap-3 text-left cursor-pointer transition-colors"
                  style={{
                    borderColor: 'var(--nashira-outline)',
                    backgroundColor: isSelected
                      ? 'rgb(calc(var(--nashira-primary-container-r)*0.34 + var(--nashira-surface-r)*0.66), calc(var(--nashira-primary-container-g)*0.34 + var(--nashira-surface-g)*0.66), calc(var(--nashira-primary-container-b)*0.34 + var(--nashira-surface-b)*0.66))'
                      : 'transparent',
                  }}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <MapPin
                      className="w-4 h-4 shrink-0 mt-0.5"
                      style={{
                        color: isSelected
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-text-muted)',
                      }}
                    />
                    <div className="min-w-0">
                      <div className="font-semibold text-sm truncate">{region.name}</div>
                      <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                        {region.province} · {region.latitude.toFixed(2)}, {region.longitude.toFixed(2)}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span
                      className="px-2 py-0.5 rounded-full text-[11px] font-bold"
                      style={{
                        backgroundColor: 'var(--nashira-surface-container)',
                        color: 'var(--nashira-primary)',
                      }}
                    >
                      {region.timezone}
                    </span>
                    {isSelected && (
                      <Check className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                    )}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
