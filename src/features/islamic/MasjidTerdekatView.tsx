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
  source: 'live';
}

const MASJID_CACHE_KEY = 'nashira.masjid.cache.v2';
const MASJID_CACHE_TTL_MS = 30 * 60 * 1000;
const SEARCH_RADIUS_METERS = 5000;
const MAX_DISPLAY_RADIUS_KM = 15;

const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://overpass.private.coffee/api/interpreter',
];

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

interface OverpassElement {
  id: number;
  type: string;
  lat?: number;
  lon?: number;
  center?: { lat: number; lon: number };
  tags?: Record<string, string>;
}

interface NominatimPlace {
  place_id: number;
  lat: string;
  lon: string;
  display_name?: string;
  name?: string;
  address?: {
    road?: string;
    suburb?: string;
    village?: string;
    city?: string;
    town?: string;
    county?: string;
  };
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
      return parsed.items.filter((m) => m.distanceKm <= MAX_DISPLAY_RADIUS_KM);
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

function mapOverpassElements(
  rawList: OverpassElement[],
  activeLat: number,
  activeLon: number,
  activeCity: string
): NearbyMosqueItem[] {
  const mapped: NearbyMosqueItem[] = [];
  const seenKeys = new Set<string>();

  for (const el of rawList) {
    const lat = el.lat ?? el.center?.lat;
    const lon = el.lon ?? el.center?.lon;
    if (typeof lat !== 'number' || typeof lon !== 'number') continue;

    const distanceKm = calculateDistanceKm(activeLat, activeLon, lat, lon);
    if (distanceKm > MAX_DISPLAY_RADIUS_KM) continue;

    const rawName = (el.tags?.name || el.tags?.['name:id'] || 'Masjid / Musholla').trim();
    const dedupeKey = `${rawName.toLowerCase()}_${lat.toFixed(4)}_${lon.toFixed(4)}`;
    if (seenKeys.has(dedupeKey)) continue;
    seenKeys.add(dedupeKey);

    const street = el.tags?.['addr:street'] || el.tags?.['addr:full'] || '';
    const subdistrict =
      el.tags?.['addr:suburb'] || el.tags?.['addr:village'] || el.tags?.['addr:district'] || '';
    const city = el.tags?.['addr:city'] || el.tags?.['addr:regency'] || activeCity;
    const address =
      [street, subdistrict, city].filter(Boolean).join(', ') ||
      `Sekitar ${activeCity} (${lat.toFixed(4)}, ${lon.toFixed(4)})`;

    const bearing = formatBearingCompass(activeLat, activeLon, lat, lon);
    mapped.push({
      id: `${el.type}_${el.id}`,
      name: rawName,
      address,
      latitude: lat,
      longitude: lon,
      distanceKm,
      compassLabel: bearing.compassLabel,
      source: 'live',
    });
  }

  return mapped.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 25);
}

async function queryOverpassMirrors(
  lat: number,
  lon: number,
  activeCity: string
): Promise<NearbyMosqueItem[]> {
  const query = `[out:json][timeout:8];(
    nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${SEARCH_RADIUS_METERS},${lat},${lon});
    nwr["building"="mosque"](around:${SEARCH_RADIUS_METERS},${lat},${lon});
    nwr["name"~"Masjid|Mushola|Musholla|Surau|Langgar",i](around:${SEARCH_RADIUS_METERS},${lat},${lon});
  );out center 35;`;

  for (const endpoint of OVERPASS_ENDPOINTS) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 5500);
    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=UTF-8' },
        body: query,
        signal: controller.signal,
      });
      if (!resp.ok) continue;
      const json = (await resp.json()) as { elements?: OverpassElement[] };
      const mapped = mapOverpassElements(
        Array.isArray(json.elements) ? json.elements : [],
        lat,
        lon,
        activeCity
      );
      if (mapped.length > 0) return mapped;
    } catch {
      // Try next mirror
    } finally {
      window.clearTimeout(timer);
    }
  }
  return [];
}

async function queryNominatimFallback(
  lat: number,
  lon: number,
  activeCity: string
): Promise<NearbyMosqueItem[]> {
  // ~0.055 deg ≈ 6 km bounding box around active GPS/city coordinates
  const dLat = 0.055;
  const dLon = 0.055;
  const left = (lon - dLon).toFixed(5);
  const top = (lat + dLat).toFixed(5);
  const right = (lon + dLon).toFixed(5);
  const bottom = (lat - dLat).toFixed(5);

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), 5500);
  try {
    const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=masjid&bounded=1&viewbox=${left},${top},${right},${bottom}&limit=20&addressdetails=1`;
    const resp = await fetch(url, {
      headers: { Accept: 'application/json' },
      signal: controller.signal,
    });
    if (!resp.ok) return [];
    const data = (await resp.json()) as NominatimPlace[];
    if (!Array.isArray(data)) return [];

    const mapped: NearbyMosqueItem[] = [];
    const seen = new Set<string>();
    for (const p of data) {
      const mLat = Number.parseFloat(p.lat);
      const mLon = Number.parseFloat(p.lon);
      if (!Number.isFinite(mLat) || !Number.isFinite(mLon)) continue;
      const distanceKm = calculateDistanceKm(lat, lon, mLat, mLon);
      if (distanceKm > MAX_DISPLAY_RADIUS_KM) continue;

      const name = (p.name || p.display_name?.split(',')[0] || 'Masjid / Musholla').trim();
      const dedupeKey = `${name.toLowerCase()}_${mLat.toFixed(4)}`;
      if (seen.has(dedupeKey)) continue;
      seen.add(dedupeKey);

      const address =
        [p.address?.road, p.address?.suburb || p.address?.village, p.address?.city || p.address?.county || activeCity]
          .filter(Boolean)
          .join(', ') || p.display_name || activeCity;

      const bearing = formatBearingCompass(lat, lon, mLat, mLon);
      mapped.push({
        id: `nom_${p.place_id}`,
        name,
        address,
        latitude: mLat,
        longitude: mLon,
        distanceKm,
        compassLabel: bearing.compassLabel,
        source: 'live',
      });
    }
    return mapped.sort((a, b) => a.distanceKm - b.distanceKm).slice(0, 20);
  } catch {
    return [];
  } finally {
    window.clearTimeout(timer);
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

  const [mosques, setMosques] = useState<NearbyMosqueItem[]>(() => {
    const cacheKey = `${activeLat.toFixed(3)},${activeLon.toFixed(3)}`;
    return loadCachedMasjid(cacheKey) ?? [];
  });
  const [loading, setLoading] = useState(false);
  const [statusError, setStatusError] = useState<'offline' | 'empty' | null>(null);
  const [search, setSearch] = useState('');

  const fetchNearbyMosques = useCallback(
    async (forceRefresh = false) => {
      const cacheKey = `${activeLat.toFixed(3)},${activeLon.toFixed(3)}`;
      if (!forceRefresh) {
        const cached = loadCachedMasjid(cacheKey);
        if (cached && cached.length > 0) {
          setMosques(cached);
          setStatusError(null);
          return;
        }
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        const cached = loadCachedMasjid(cacheKey);
        setMosques(cached ?? []);
        setStatusError(cached && cached.length > 0 ? null : 'offline');
        return;
      }

      setLoading(true);
      setStatusError(null);
      try {
        let found = await queryOverpassMirrors(activeLat, activeLon, activeCity);
        if (found.length === 0) {
          found = await queryNominatimFallback(activeLat, activeLon, activeCity);
        }

        if (found.length > 0) {
          setMosques(found);
          setStatusError(null);
          saveCachedMasjid(cacheKey, found);
        } else {
          setMosques([]);
          setStatusError('empty');
        }
      } catch {
        setMosques([]);
        setStatusError('empty');
      } finally {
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

  const handleOpenMap = (m: NearbyMosqueItem) => {
    const bridge = (
      window as unknown as {
        NashiraAndroidLocation?: {
          openMaps?: (lat: number, lon: number, label: string) => boolean;
        };
      }
    ).NashiraAndroidLocation;

    if (bridge?.openMaps) {
      try {
        if (bridge.openMaps(m.latitude, m.longitude, m.name)) {
          return;
        }
      } catch {
        // Fallback to URL anchor below
      }
    }

    const url = `https://www.google.com/maps/search/?api=1&query=${m.latitude},${m.longitude}`;
    window.location.assign(url);
  };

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
              Titik acuan: <strong>{activeCity}</strong> ({activeLat.toFixed(4)}, {activeLon.toFixed(4)})
            </span>
          </div>
          <span
            className="px-2.5 py-0.5 rounded-full font-semibold"
            style={{
              backgroundColor:
                mosques.length > 0
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface-container)',
              color:
                mosques.length > 0
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text-muted)',
            }}
          >
            {loading
              ? 'Memindai Radius 5 km…'
              : mosques.length > 0
                ? `${mosques.length} Masjid Radius 5 km`
                : 'Radius 5 km'}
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
        {loading && mosques.length === 0 ? (
          <div
            className="rounded-3xl border p-6 text-center text-xs"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text-muted)',
            }}
          >
            Sedang mencari masjid &amp; musholla radius 5 km di sekitar {activeCity}…
          </div>
        ) : filteredMosques.length === 0 ? (
          <div
            className="rounded-3xl border p-6 text-center space-y-3 text-xs"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text-muted)',
            }}
          >
            <div>
              {search.trim()
                ? `Tidak ditemukan masjid yang cocok dengan kata kunci “${search}”.`
                : statusError === 'offline'
                  ? 'Perangkat sedang luring. Sambungkan internet untuk mencari masjid terdekat di sekitar titik GPS Anda.'
                  : `Belum ditemukan data masjid dalam radius 5 km di sekitar ${activeCity} (${activeLat.toFixed(4)}, ${activeLon.toFixed(4)}).`}
            </div>
            {!search.trim() && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void prayerTracker.detectGpsLocation();
                  }}
                  className="nashira-tap min-h-[38px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <LocateFixed className="w-3.5 h-3.5" />
                  <span>Perbarui Lokasi GPS</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    void fetchNearbyMosques(true);
                  }}
                  className="nashira-tap min-h-[38px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text)',
                  }}
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Coba Lagi</span>
                </button>
              </div>
            )}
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

              <button
                type="button"
                onClick={() => handleOpenMap(m)}
                className="nashira-tap min-h-[38px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 shrink-0 self-start sm:self-center cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text)',
                }}
              >
                <span>Buka Peta</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          ))
        )}
      </section>
    </div>
  );
}
