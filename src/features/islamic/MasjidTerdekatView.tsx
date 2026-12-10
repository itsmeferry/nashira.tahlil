import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Compass,
  ExternalLink,
  Landmark,
  LocateFixed,
  MapPin,
  RefreshCw,
  Search,
} from 'lucide-react';
import type { usePrayerTracker } from '../../hooks/usePrayerTracker';

export interface NearbyMosqueItem {
  id: string;
  name: string;
  address: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  compassLabel: string;
  source: 'live' | 'offline';
}

const MASJID_CACHE_KEY = 'nashira.masjid.cache.v1';
const MASJID_CACHE_TTL_MS = 30 * 60 * 1000;

export function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const r = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return r * c;
}

export function formatBearingCompass(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): { degrees: number; compassLabel: string } {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;
  const phi1 = toRad(lat1);
  const phi2 = toRad(lat2);
  const dLam = toRad(lon2 - lon1);
  const y = Math.sin(dLam) * Math.cos(phi2);
  const x =
    Math.cos(phi1) * Math.sin(phi2) -
    Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLam);
  const rawDeg = (toDeg(Math.atan2(y, x)) + 360) % 360;
  const labels = [
    'Utara',
    'Timur Laut',
    'Timur',
    'Tenggara',
    'Selatan',
    'Barat Daya',
    'Barat',
    'Barat Laut',
  ];
  const idx = Math.round(rawDeg / 45) % 8;
  return {
    degrees: Math.round(rawDeg),
    compassLabel: labels[idx] ?? 'Utara',
  };
}

const OFFLINE_INDONESIA_MOSQUES: ReadonlyArray<{
  name: string;
  address: string;
  latitude: number;
  longitude: number;
}> = [
  {
    name: 'Masjid Istiqlal Jakarta',
    address: 'Jl. Taman Wijaya Kusuma, Pasar Baru, Jakarta Pusat',
    latitude: -6.17017,
    longitude: 106.83139,
  },
  {
    name: 'Masjid Agung Sunda Kelapa',
    address: 'Jl. Taman Sunda Kelapa No.16, Menteng, Jakarta Pusat',
    latitude: -6.20073,
    longitude: 106.83232,
  },
  {
    name: 'Masjid Cut Meutia',
    address: 'Jl. Cut Mutia No.1, Kebon Sirih, Menteng, Jakarta Pusat',
    latitude: -6.18725,
    longitude: 106.83333,
  },
  {
    name: 'Masjid Agung Al-Azhar',
    address: 'Jl. Sisingamangaraja, Kebayoran Baru, Jakarta Selatan',
    latitude: -6.23514,
    longitude: 106.79886,
  },
  {
    name: 'Masjid Raya Bandung',
    address: 'Jl. Dalem Kaum No.14, Alun-Alun Kota Bandung',
    latitude: -6.92184,
    longitude: 107.60611,
  },
  {
    name: 'Masjid Salman ITB',
    address: 'Jl. Ganesa No.7, Coblong, Kota Bandung',
    latitude: -6.89364,
    longitude: 107.61113,
  },
  {
    name: 'Masjid Gedhe Kauman Yogyakarta',
    address: 'Alun-Alun Keraton, Ngupasan, Gondomanan, Yogyakarta',
    latitude: -7.80397,
    longitude: 110.36222,
  },
  {
    name: 'Masjid Jogokariyan Yogyakarta',
    address: 'Jl. Jogokaryan No.36, Mantrijeron, Yogyakarta',
    latitude: -7.82353,
    longitude: 110.36462,
  },
  {
    name: 'Masjid Agung Jawa Tengah (MAJT)',
    address: 'Jl. Gajah Raya, Sambirejo, Gayamsari, Kota Semarang',
    latitude: -6.98349,
    longitude: 110.44535,
  },
  {
    name: 'Masjid Nasional Al-Akbar Surabaya',
    address: 'Jl. Masjid Al-Akbar Timur No.1, Pagesangan, Surabaya',
    latitude: -7.33658,
    longitude: 112.71522,
  },
  {
    name: 'Masjid Sunan Ampel Surabaya',
    address: 'Jl. Ampel Masjid No.53, Semampir, Surabaya',
    latitude: -7.22976,
    longitude: 112.74298,
  },
  {
    name: 'Masjid Raya Baiturrahman',
    address: 'Jl. Moh. Jam No.1, Baiturrahman, Kota Banda Aceh',
    latitude: 5.55389,
    longitude: 95.31731,
  },
  {
    name: 'Masjid Raya Al-Mashun',
    address: 'Jl. Mahkamah No.74c, Medan Maimun, Kota Medan',
    latitude: 3.57526,
    longitude: 98.68663,
  },
  {
    name: 'Masjid 99 Kubah Makassar',
    address: 'Kawasan Center Point of Indonesia, Losari, Makassar',
    latitude: -5.14452,
    longitude: 119.40219,
  },
];

function buildOfflineDirectory(
  centerLat: number,
  centerLon: number,
  cityName: string
): NearbyMosqueItem[] {
  const mapped: NearbyMosqueItem[] = OFFLINE_INDONESIA_MOSQUES.map((m, idx) => {
    const distanceKm = calculateDistanceKm(centerLat, centerLon, m.latitude, m.longitude);
    const bearing = formatBearingCompass(centerLat, centerLon, m.latitude, m.longitude);
    return {
      id: `offline_${idx}`,
      name: m.name,
      address: m.address,
      latitude: m.latitude,
      longitude: m.longitude,
      distanceKm,
      compassLabel: bearing.compassLabel,
      source: 'offline',
    };
  });

  const nearestDist = mapped.reduce(
    (min, item) => Math.min(min, item.distanceKm),
    Number.POSITIVE_INFINITY
  );

  if (nearestDist > 15 && cityName.trim()) {
    mapped.unshift({
      id: 'offline_city_center',
      name: `Masjid Agung ${cityName}`,
      address: `Pusat Kota / Kecamatan ${cityName} (Acuan Luring Wilayah)`,
      latitude: centerLat,
      longitude: centerLon,
      distanceKm: 0.35,
      compassLabel: 'Utara',
      source: 'offline',
    });
  }

  return mapped.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 12);
}

interface OverpassElement {
  id: number;
  type: string;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface MasjidCachePayload {
  key: string;
  fetchedAt: number;
  items: NearbyMosqueItem[];
}

function loadCachedMasjid(cacheKey: string): NearbyMosqueItem[] | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(MASJID_CACHE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MasjidCachePayload;
    if (
      parsed.key === cacheKey &&
      Date.now() - parsed.fetchedAt <= MASJID_CACHE_TTL_MS &&
      Array.isArray(parsed.items)
    ) {
      return parsed.items;
    }
    return null;
  } catch {
    return null;
  }
}

function saveCachedMasjid(cacheKey: string, items: NearbyMosqueItem[]) {
  if (typeof window === 'undefined') return;
  try {
    const payload: MasjidCachePayload = {
      key: cacheKey,
      fetchedAt: Date.now(),
      items,
    };
    window.localStorage.setItem(MASJID_CACHE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage error
  }
}

interface MasjidTerdekatViewProps {
  prayerTracker: ReturnType<typeof usePrayerTracker>;
}

export function MasjidTerdekatView({ prayerTracker }: MasjidTerdekatViewProps) {
  const { regionSelection, gpsStatus } = prayerTracker;
  const activeLat = regionSelection.coordinates?.latitude ?? regionSelection.region.latitude;
  const activeLon = regionSelection.coordinates?.longitude ?? regionSelection.region.longitude;
  const activeCity = regionSelection.region.name;

  const [mosques, setMosques] = useState<NearbyMosqueItem[]>(() =>
    buildOfflineDirectory(activeLat, activeLon, activeCity)
  );
  const [loading, setLoading] = useState(false);
  const [isLiveSource, setIsLiveSource] = useState(false);
  const [search, setSearch] = useState('');

  const fetchNearbyMosques = useCallback(
    async (forceRefresh = false) => {
      const cacheKey = `${activeLat.toFixed(2)},${activeLon.toFixed(2)}`;
      if (!forceRefresh) {
        const cached = loadCachedMasjid(cacheKey);
        if (cached && cached.length > 0) {
          setMosques(cached);
          setIsLiveSource(true);
          return;
        }
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setMosques(buildOfflineDirectory(activeLat, activeLon, activeCity));
        setIsLiveSource(false);
        return;
      }

      setLoading(true);
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 7000);

      try {
        const query = `[out:json][timeout:6];(node["amenity"="place_of_worship"]["religion"="muslim"](around:5000,${activeLat},${activeLon});way["amenity"="place_of_worship"]["religion"="muslim"](around:5000,${activeLat},${activeLon}););out center 25;`;
        const resp = await fetch('https://overpass-api.de/api/interpreter', {
          method: 'POST',
          headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
          body: query,
          signal: controller.signal,
        });
        if (!resp.ok) {
          throw new Error(`HTTP ${resp.status}`);
        }
        const json = (await resp.json()) as { elements?: OverpassElement[] };
        const rawList = Array.isArray(json.elements) ? json.elements : [];

        const mapped: NearbyMosqueItem[] = [];
        const seenNames = new Set<string>();
        for (const el of rawList) {
          const lat = el.lat ?? el.center?.lat;
          const lon = el.lon ?? el.center?.lon;
          if (typeof lat !== 'number' || typeof lon !== 'number') continue;

          const name = (el.tags?.name || 'Masjid / Musholla').trim();
          const dedupeKey = `${name.toLowerCase()}_${lat.toFixed(4)}`;
          if (seenNames.has(dedupeKey)) continue;
          seenNames.add(dedupeKey);

          const street = el.tags?.['addr:street'] || el.tags?.['addr:full'] || '';
          const city = el.tags?.['addr:city'] || el.tags?.['addr:suburb'] || activeCity;
          const address = [street, city].filter(Boolean).join(', ') || activeCity;

          const distanceKm = calculateDistanceKm(activeLat, activeLon, lat, lon);
          const bearing = formatBearingCompass(activeLat, activeLon, lat, lon);
          mapped.push({
            id: `${el.type}_${el.id}`,
            name,
            address,
            latitude: lat,
            longitude: lon,
            distanceKm,
            compassLabel: bearing.compassLabel,
            source: 'live',
          });
        }

        if (mapped.length > 0) {
          const sorted = mapped.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 20);
          setMosques(sorted);
          setIsLiveSource(true);
          saveCachedMasjid(cacheKey, sorted);
        } else {
          setMosques(buildOfflineDirectory(activeLat, activeLon, activeCity));
          setIsLiveSource(false);
        }
      } catch {
        setMosques(buildOfflineDirectory(activeLat, activeLon, activeCity));
        setIsLiveSource(false);
      } finally {
        window.clearTimeout(timer);
        setLoading(false);
      }
    },
    [activeCity, activeLat, activeLon]
  );

  useEffect(() => {
    void fetchNearbyMosques(false);
  }, [fetchNearbyMosques]);

  const filteredMosques = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return mosques;
    return mosques.filter(
      (m) =>
        m.name.toLowerCase().includes(q) || m.address.toLowerCase().includes(q)
    );
  }, [mosques, search]);

  const formatDist = (km: number) =>
    km < 1 ? `${Math.max(10, Math.round(km * 1000))} m` : `${km.toFixed(1)} km`;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">Masjid Terdekat</h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            Pencarian masjid dan musholla radius 5 km di sekitar lokasi aktif Anda ({activeCity}).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              void prayerTracker.detectGpsLocation();
            }}
            disabled={gpsStatus.state === 'locating'}
            className="nashira-tap min-h-[40px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary)',
            }}
          >
            <LocateFixed className="w-3.5 h-3.5" />
            <span>{gpsStatus.state === 'locating' ? 'Mencari GPS...' : 'Deteksi GPS'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              void fetchNearbyMosques(true);
            }}
            disabled={loading}
            className="nashira-tap min-h-[40px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Muat Ulang</span>
          </button>
        </div>
      </div>

      {/* Location Summary + Search */}
      <section
        className="rounded-3xl border p-4 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2">
            <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>
              Titik acuan: <strong>{activeCity}</strong> ({activeLat.toFixed(3)}, {activeLon.toFixed(3)})
            </span>
          </div>
          <span
            className="px-2.5 py-0.5 rounded-full font-semibold"
            style={{
              backgroundColor: isLiveSource
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              color: isLiveSource
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text-muted)',
            }}
          >
            {isLiveSource ? 'Radius 5 km Aktif' : 'Direktori Luring Nusantara'}
          </span>
        </div>

        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
            style={{ color: 'var(--nashira-text-muted)' }}
          />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama masjid atau jalan..."
            className="w-full min-h-[40px] pl-10 pr-4 rounded-xl border text-sm"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          />
        </div>
      </section>

      {/* Mosque Cards */}
      <section className="space-y-2.5">
        {filteredMosques.length === 0 ? (
          <div
            className="rounded-3xl border p-6 text-center text-xs"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text-muted)',
            }}
          >
            Tidak ditemukan masjid yang cocok dengan kata kunci “{search}”.
          </div>
        ) : (
          filteredMosques.map((m) => (
            <div
              key={m.id}
              className="rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <Landmark className="w-5 h-5" />
                </div>
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-bold leading-snug">{m.name}</div>
                  <div className="text-xs leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
                    {m.address}
                  </div>
                  <div className="flex items-center gap-2 text-[11px] font-semibold pt-0.5" style={{ color: 'var(--nashira-primary)' }}>
                    <span className="tabular-nums">{formatDist(m.distanceKm)}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Compass className="w-3 h-3" />
                      {m.compassLabel}
                    </span>
                  </div>
                </div>
              </div>

              <a
                href={`https://www.google.com/maps/search/?api=1&query=${m.latitude},${m.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="nashira-tap min-h-[38px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-center"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text)',
                }}
              >
                <span>Buka Peta</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
