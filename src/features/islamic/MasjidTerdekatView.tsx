import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

export type NearbyPlaceKind = 'masjid' | 'mushola';

export interface NearbyMosqueItem {
  id: string;
  name: string;
  kind: NearbyPlaceKind;
  address: string;
  latitude: number;
  longitude: number;
  distanceKm: number;
  compassLabel: string;
  source: 'live';
}

const MASJID_CACHE_STORAGE_ID = 'nashira-masjid-cache-v4';
const MASJID_CACHE_TTL_MS = 30 * 60 * 1000;
const TARGET_RADIUS_KM = 5;
const FALLBACK_MAX_RADIUS_KM = 12;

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

export function classifyIslamicPlaceKind(rawName: string): NearbyPlaceKind {
  if (/\b(musholl?a|musall?a|langgar|surau|tajug)\b/i.test(rawName)) {
    return 'mushola';
  }
  return 'masjid';
}

export function formatWorshipPlaceName(
  rawName: string,
  kind: NearbyPlaceKind,
  street?: string,
  area?: string
): string {
  const cleaned = rawName.replace(/\s+/g, ' ').trim();
  const isGenericOnly =
    !cleaned ||
    /^(masjid|mesjid|musholl?a|musall?a|langgar|surau|tajug)$/i.test(cleaned);

  if (!isGenericOnly) {
    return cleaned;
  }

  const baseLabel =
    cleaned ||
    (kind === 'mushola' ? 'Mushola' : 'Masjid');
  const locationHint = (street || area || '').replace(/\s+/g, ' ').trim();
  if (locationHint) {
    return `${baseLabel} ${locationHint}`;
  }
  return baseLabel;
}

export function isValidIslamicWorshipCandidate(
  name: string,
  osmKey?: string,
  osmValue?: string
): boolean {
  const trimmed = name.trim();
  if (!trimmed || trimmed.length < 3) return false;

  // Exclude roads, alleys, transit stops, and non-worship municipal features
  if (
    osmKey === 'highway' ||
    osmValue === 'residential' ||
    osmValue === 'living_street' ||
    osmValue === 'unclassified' ||
    osmValue === 'bus_stop' ||
    osmValue === 'village' ||
    osmValue === 'hamlet' ||
    osmValue === 'suburb' ||
    osmValue === 'school'
  ) {
    return false;
  }

  if (/^(jalan|jl\.?|gang|gg\.?|perumahan|komplek|blok|rt\s|rw\s|stop|halte)\b/i.test(trimmed)) {
    return false;
  }

  // Exclude non-Muslim worship venues
  if (
    /\b(gereja|church|chapel|kapel|cathedral|katedral|gbkp|hkbp|gpdi|gbi|gkjw|gkj|pura|vihara|wihara|vihara|klenteng|kelenteng|litang|synagogue|sinagoga|kuil|temple|pagoda|monastery)\b/i.test(
      trimmed
    )
  ) {
    return false;
  }

  const hasWorshipName =
    /\b(masjid|mesjid|musholl?a|musall?a|langgar|surau|tajug|al[-\s]?hikmah|al[-\s]?ikhlas|at[-\s]?taqwa|baitur|baitul|nurul|darul|jami['’]?)\b/i.test(
      trimmed
    );

  if (osmKey === 'amenity' && osmValue === 'place_of_worship') {
    return (
      hasWorshipName ||
      !/\b(christian|hindu|buddh|jewish|sikh|tao|confucian)/i.test(trimmed)
    );
  }

  if (
    (osmKey === 'building' && (osmValue === 'mosque' || osmValue === 'yes')) ||
    (osmKey === 'landuse' && osmValue === 'religious')
  ) {
    return /\b(masjid|mesjid|musholl?a|musall?a|langgar|surau|tajug)\b/i.test(trimmed);
  }

  return /\b(masjid|mesjid|musholl?a|musall?a|langgar|surau)\b/i.test(trimmed);
}

interface PhotonFeature {
  geometry?: {
    coordinates?: [number, number];
  };
  properties?: {
    osm_id?: number;
    osm_type?: string;
    osm_key?: string;
    osm_value?: string;
    name?: string;
    street?: string;
    housenumber?: string;
    district?: string;
    locality?: string;
    city?: string;
    county?: string;
    state?: string;
  };
}

interface NominatimPlace {
  place_id: number;
  lat: string;
  lon: string;
  category?: string;
  type?: string;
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
    const raw = window.localStorage.getItem(MASJID_CACHE_STORAGE_ID);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MasjidCachePayload;
    if (
      parsed.key === cacheKey &&
      Date.now() - parsed.fetchedAt <= MASJID_CACHE_TTL_MS &&
      Array.isArray(parsed.items)
    ) {
      return parsed.items.filter((m) => m.distanceKm <= FALLBACK_MAX_RADIUS_KM);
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
    window.localStorage.setItem(MASJID_CACHE_STORAGE_ID, JSON.stringify(payload));
  } catch {
    // Ignore storage error
  }
}

function dedupeAndSortPlaces(
  rawItems: NearbyMosqueItem[],
  maxRadiusKm: number
): NearbyMosqueItem[] {
  const within = rawItems.filter((item) => item.distanceKm <= maxRadiusKm);
  within.sort((a, b) => {
    const distDiff = a.distanceKm - b.distanceKm;
    if (Math.abs(distDiff) > 0.005) return distDiff;
    return b.name.length - a.name.length;
  });

  const deduped: NearbyMosqueItem[] = [];
  for (const item of within) {
    const normName = item.name.toLowerCase().replace(/[^a-z0-9]/g, '');
    const duplicate = deduped.some((existing) => {
      const distBetween = calculateDistanceKm(
        existing.latitude,
        existing.longitude,
        item.latitude,
        item.longitude
      );
      if (distBetween < 0.025) {
        return true;
      }
      const existingNorm = existing.name.toLowerCase().replace(/[^a-z0-9]/g, '');
      return (
        existingNorm === normName &&
        distBetween < 0.06
      );
    });
    if (!duplicate) {
      deduped.push(item);
    }
  }
  return deduped.slice(0, 80);
}

interface OverpassElement {
  type?: 'node' | 'way' | 'relation';
  id?: number;
  lat?: number;
  lon?: number;
  center?: { lat?: number; lon?: number };
  tags?: Record<string, string | undefined>;
}

const OVERPASS_MIRRORS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.kumi.systems/api/interpreter',
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter',
] as const;

async function queryOverpassPlaces(
  lat: number,
  lon: number,
  activeCity: string
): Promise<NearbyMosqueItem[]> {
  const radiusM = TARGET_RADIUS_KM * 1000;
  const query = `[out:json][timeout:10];(nwr["amenity"="place_of_worship"]["religion"="muslim"](around:${radiusM},${lat.toFixed(5)},${lon.toFixed(5)});nwr["building"="mosque"](around:${radiusM},${lat.toFixed(5)},${lon.toFixed(5)});nwr["name"~"^(masjid|mesjid|musholl?a|musall?a|langgar|surau)\\\\b",i](around:${radiusM},${lat.toFixed(5)},${lon.toFixed(5)}););out center tags 120;`;

  let elements: OverpassElement[] = [];
  for (const mirrorUrl of OVERPASS_MIRRORS) {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 7000);
    try {
      const resp = await fetch(mirrorUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json',
        },
        body: `data=${encodeURIComponent(query)}`,
        signal: controller.signal,
      });
      if (!resp.ok) continue;
      const json = (await resp.json()) as { elements?: OverpassElement[] };
      if (Array.isArray(json.elements)) {
        elements = json.elements;
        break;
      }
    } catch {
      // Try next Overpass mirror
    } finally {
      window.clearTimeout(timer);
    }
  }

  const collected: NearbyMosqueItem[] = [];
  for (const el of elements) {
    const mLat = typeof el.lat === 'number' ? el.lat : el.center?.lat;
    const mLon = typeof el.lon === 'number' ? el.lon : el.center?.lon;
    if (typeof mLat !== 'number' || typeof mLon !== 'number') continue;
    if (!Number.isFinite(mLat) || !Number.isFinite(mLon)) continue;

    const tags = el.tags ?? {};
    const religion = (tags.religion ?? '').toLowerCase();
    if (religion && religion !== 'muslim') continue;

    const rawCandidate = (
      tags['name:id'] ||
      tags.name ||
      tags.official_name ||
      tags.alt_name ||
      tags.short_name ||
      ''
    ).trim();

    const isExplicitMuslimWorship =
      (tags.amenity === 'place_of_worship' && religion === 'muslim') ||
      tags.building === 'mosque';

    if (rawCandidate) {
      if (
        !isValidIslamicWorshipCandidate(
          rawCandidate,
          tags.amenity ? 'amenity' : tags.building ? 'building' : undefined,
          tags.amenity || tags.building
        )
      ) {
        continue;
      }
    } else if (!isExplicitMuslimWorship) {
      continue;
    }

    const distanceKm = calculateDistanceKm(lat, lon, mLat, mLon);
    if (distanceKm > FALLBACK_MAX_RADIUS_KM) continue;

    const street = [tags['addr:street'], tags['addr:housenumber']].filter(Boolean).join(' ');
    const area = tags['addr:suburb'] || tags['addr:village'] || tags['addr:district'] || '';
    const city = tags['addr:city'] || tags['addr:regency'] || activeCity;
    const kind = classifyIslamicPlaceKind(rawCandidate || (tags.building === 'mosque' ? 'masjid' : 'masjid'));
    const displayName = formatWorshipPlaceName(
      rawCandidate || (kind === 'mushola' ? 'Mushola' : 'Masjid'),
      kind,
      street,
      area
    );

    const address =
      [street, area, city].filter(Boolean).join(', ') ||
      `Sekitar ${activeCity} (${mLat.toFixed(4)}, ${mLon.toFixed(4)})`;

    const bearing = formatBearingCompass(lat, lon, mLat, mLon);
    collected.push({
      id: `ov_${el.type ?? 'n'}_${el.id ?? `${mLat.toFixed(5)}_${mLon.toFixed(5)}`}`,
      name: displayName,
      kind,
      address,
      latitude: mLat,
      longitude: mLon,
      distanceKm,
      compassLabel: bearing.compassLabel,
      source: 'live',
    });
  }

  return collected;
}

async function queryPhotonPlaces(
  lat: number,
  lon: number,
  activeCity: string
): Promise<NearbyMosqueItem[]> {
  // ~0.065 deg ≈ 7 km bounding box to reliably capture full 5 km radial perimeter
  const dLat = 0.065;
  const dLon = 0.065;
  const bbox = `${(lon - dLon).toFixed(5)},${(lat - dLat).toFixed(5)},${(lon + dLon).toFixed(5)},${(lat + dLat).toFixed(5)}`;

  const endpoints = [
    `https://photon.komoot.io/api/?q=masjid&bbox=${bbox}&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&limit=35&location_bias_scale=0.6`,
    `https://photon.komoot.io/api/?q=musholla&bbox=${bbox}&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&limit=30&location_bias_scale=0.6`,
    `https://photon.komoot.io/api/?q=mushola&bbox=${bbox}&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&limit=30&location_bias_scale=0.6`,
    `https://photon.komoot.io/api/?q=langgar&bbox=${bbox}&lat=${lat.toFixed(5)}&lon=${lon.toFixed(5)}&limit=20&location_bias_scale=0.6`,
    `https://photon.komoot.io/api/?q=masjid&osm_tag=amenity:place_of_worship&bbox=${bbox}&limit=30`,
  ];

  const fetchOne = async (url: string): Promise<PhotonFeature[]> => {
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 6500);
    try {
      const resp = await fetch(url, {
        headers: { Accept: 'application/json' },
        signal: controller.signal,
      });
      if (!resp.ok) return [];
      const json = (await resp.json()) as { features?: PhotonFeature[] };
      return Array.isArray(json.features) ? json.features : [];
    } catch {
      return [];
    } finally {
      window.clearTimeout(timer);
    }
  };

  const results = await Promise.all(endpoints.map(fetchOne));
  const collected: NearbyMosqueItem[] = [];

  for (const feats of results) {
    for (const f of feats) {
      const coords = f.geometry?.coordinates;
      if (!Array.isArray(coords) || coords.length < 2) continue;
      const mLon = Number(coords[0]);
      const mLat = Number(coords[1]);
      if (!Number.isFinite(mLat) || !Number.isFinite(mLon)) continue;

      const props = f.properties ?? {};
      const name = (props.name ?? '').trim();
      if (!isValidIslamicWorshipCandidate(name, props.osm_key, props.osm_value)) {
        continue;
      }

      const distanceKm = calculateDistanceKm(lat, lon, mLat, mLon);
      if (distanceKm > FALLBACK_MAX_RADIUS_KM) continue;

      const street = [props.street, props.housenumber].filter(Boolean).join(' ');
      const area = props.district || props.locality || '';
      const city = props.city || props.county || activeCity;
      const kind = classifyIslamicPlaceKind(name);
      const displayName = formatWorshipPlaceName(name, kind, street, area);
      const address =
        [street, area, city].filter(Boolean).join(', ') ||
        `Sekitar ${activeCity} (${mLat.toFixed(4)}, ${mLon.toFixed(4)})`;

      const bearing = formatBearingCompass(lat, lon, mLat, mLon);
      collected.push({
        id: `ph_${props.osm_type ?? 'n'}_${props.osm_id ?? `${mLat.toFixed(5)}_${mLon.toFixed(5)}`}`,
        name: displayName,
        kind,
        address,
        latitude: mLat,
        longitude: mLon,
        distanceKm,
        compassLabel: bearing.compassLabel,
        source: 'live',
      });
    }
  }

  return collected;
}

async function queryNominatimBackup(
  lat: number,
  lon: number,
  activeCity: string
): Promise<NearbyMosqueItem[]> {
  const dLat = 0.055;
  const dLon = 0.055;
  const left = (lon - dLon).toFixed(5);
  const top = (lat + dLat).toFixed(5);
  const right = (lon + dLon).toFixed(5);
  const bottom = (lat - dLat).toFixed(5);

  const queries = ['masjid', 'musholla', 'mushola'];
  const collected: NearbyMosqueItem[] = [];

  await Promise.all(
    queries.map(async (q) => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 5500);
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
          q
        )}&bounded=1&viewbox=${left},${top},${right},${bottom}&limit=20&addressdetails=1`;
        const resp = await fetch(url, {
          headers: { Accept: 'application/json' },
          signal: controller.signal,
        });
        if (!resp.ok) return;
        const data = (await resp.json()) as NominatimPlace[];
        if (!Array.isArray(data)) return;

        for (const p of data) {
          const mLat = Number.parseFloat(p.lat);
          const mLon = Number.parseFloat(p.lon);
          if (!Number.isFinite(mLat) || !Number.isFinite(mLon)) continue;
          const name = (p.name || p.display_name?.split(',')[0] || '').trim();
          if (!isValidIslamicWorshipCandidate(name, p.category, p.type)) continue;

          const distanceKm = calculateDistanceKm(lat, lon, mLat, mLon);
          if (distanceKm > FALLBACK_MAX_RADIUS_KM) continue;

          const streetRoad = p.address?.road || '';
          const areaLabel = p.address?.suburb || p.address?.village || '';
          const kind = classifyIslamicPlaceKind(name);
          const displayName = formatWorshipPlaceName(name, kind, streetRoad, areaLabel);
          const address =
            [
              streetRoad,
              areaLabel,
              p.address?.city || p.address?.county || activeCity,
            ]
              .filter(Boolean)
              .join(', ') ||
            p.display_name ||
            activeCity;

          const bearing = formatBearingCompass(lat, lon, mLat, mLon);
          collected.push({
            id: `nom_${p.place_id}`,
            name: displayName,
            kind,
            address,
            latitude: mLat,
            longitude: mLon,
            distanceKm,
            compassLabel: bearing.compassLabel,
            source: 'live',
          });
        }
      } catch {
        // Ignore blocked/failed Nominatim fallback
      } finally {
        window.clearTimeout(timer);
      }
    })
  );

  return collected;
}

interface MasjidTerdekatViewProps {
  prayerTracker: ReturnType<typeof usePrayerTracker>;
}

export function MasjidTerdekatView({ prayerTracker }: MasjidTerdekatViewProps) {
  const { regionSelection, gpsStatus } = prayerTracker;
  const activeLat = regionSelection.coordinates?.latitude ?? regionSelection.region.latitude;
  const activeLon = regionSelection.coordinates?.longitude ?? regionSelection.region.longitude;
  const activeCity = regionSelection.region.name;
  const coordKey = `${activeLat.toFixed(3)},${activeLon.toFixed(3)}`;

  const activeCityRef = useRef(activeCity);
  activeCityRef.current = activeCity;
  const activeLatRef = useRef(activeLat);
  activeLatRef.current = activeLat;
  const activeLonRef = useRef(activeLon);
  activeLonRef.current = activeLon;
  const inFlightCoordRef = useRef<string | null>(null);

  const [mosques, setMosques] = useState<NearbyMosqueItem[]>(() => {
    return loadCachedMasjid(coordKey) ?? [];
  });
  const [loading, setLoading] = useState(false);
  const [statusError, setStatusError] = useState<'offline' | 'empty' | null>(null);
  const [search, setSearch] = useState('');
  const [kindFilter, setKindFilter] = useState<'all' | 'masjid' | 'mushola'>('all');

  const fetchNearbyMosques = useCallback(
    async (forceRefresh = false) => {
      const targetLat = activeLatRef.current;
      const targetLon = activeLonRef.current;
      const targetCity = activeCityRef.current;
      const key = `${targetLat.toFixed(3)},${targetLon.toFixed(3)}`;

      if (!forceRefresh && inFlightCoordRef.current === key) {
        return;
      }

      if (!forceRefresh) {
        const cached = loadCachedMasjid(key);
        if (cached && cached.length > 0) {
          setMosques(cached);
          setStatusError(null);
          return;
        }
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        const cached = loadCachedMasjid(key);
        setMosques(cached ?? []);
        setStatusError(cached && cached.length > 0 ? null : 'offline');
        return;
      }

      inFlightCoordRef.current = key;
      setLoading(true);
      setStatusError(null);
      try {
        const [overpassRes, photonRes] = await Promise.allSettled([
          queryOverpassPlaces(targetLat, targetLon, targetCity),
          queryPhotonPlaces(targetLat, targetLon, targetCity),
        ]);
        let merged: NearbyMosqueItem[] = [
          ...(overpassRes.status === 'fulfilled' ? overpassRes.value : []),
          ...(photonRes.status === 'fulfilled' ? photonRes.value : []),
        ];
        if (merged.length < 8) {
          const nominatimItems = await queryNominatimBackup(targetLat, targetLon, targetCity);
          merged = [...merged, ...nominatimItems];
        }

        let finalItems = dedupeAndSortPlaces(merged, TARGET_RADIUS_KM);
        if (finalItems.length === 0) {
          finalItems = dedupeAndSortPlaces(merged, FALLBACK_MAX_RADIUS_KM);
        }

        if (finalItems.length > 0) {
          setMosques(finalItems);
          setStatusError(null);
          saveCachedMasjid(key, finalItems);
        } else {
          setMosques([]);
          setStatusError('empty');
        }
      } catch {
        setMosques([]);
        setStatusError('empty');
      } finally {
        if (inFlightCoordRef.current === key) {
          inFlightCoordRef.current = null;
        }
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    void fetchNearbyMosques(false);
  }, [coordKey, fetchNearbyMosques]);

  const counts = useMemo(() => {
    let masjid = 0;
    let mushola = 0;
    for (const m of mosques) {
      if (m.kind === 'mushola') mushola += 1;
      else masjid += 1;
    }
    return { all: mosques.length, masjid, mushola };
  }, [mosques]);

  const filteredMosques = useMemo(() => {
    const q = search.trim().toLowerCase();
    return mosques.filter((m) => {
      if (kindFilter !== 'all' && m.kind !== kindFilter) return false;
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.address.toLowerCase().includes(q) ||
        m.kind.includes(q)
      );
    });
  }, [kindFilter, mosques, search]);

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
        // Fallback to Google Maps web query below
      }
    }

    const url = `https://www.google.com/maps/search/?api=1&query=${m.latitude.toFixed(6)},${m.longitude.toFixed(6)}`;
    if (typeof document !== 'undefined') {
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.target = '_blank';
      anchor.rel = 'noopener noreferrer';
      anchor.style.display = 'none';
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      return;
    }
    window.location.assign(url);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm flex-1 min-w-[200px]" style={{ color: 'var(--nashira-text-muted)' }}>
          Pencarian masjid dan mushola radius 5 km di sekitar lokasi aktif Anda ({activeCity}).
        </p>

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

      {/* Location Summary + Filter + Search */}
      <section
        className="rounded-3xl border p-4 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 flex-wrap">
            <MapPin className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>
              Titik acuan: <strong>{activeCity}</strong> ({activeLat.toFixed(4)}, {activeLon.toFixed(4)})
            </span>
            <span
              className="px-2 py-0.5 rounded-full text-[10px] font-semibold border"
              style={{
                backgroundColor:
                  regionSelection.mode === 'gps'
                    ? 'var(--nashira-primary-container)'
                    : 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color:
                  regionSelection.mode === 'gps'
                    ? 'var(--nashira-on-primary-container)'
                    : 'var(--nashira-text-muted)',
              }}
            >
              {regionSelection.mode === 'gps' ? 'GPS Aktif' : 'Kota Manual'}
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
                ? `${mosques.length} Lokasi Ditemukan`
                : 'Radius 5 km'}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { id: 'all', label: `Semua (${counts.all})` },
              { id: 'masjid', label: `Masjid (${counts.masjid})` },
              { id: 'mushola', label: `Mushola (${counts.mushola})` },
            ] as const
          ).map((tab) => {
            const active = kindFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setKindFilter(tab.id)}
                className="nashira-tap min-h-[32px] px-3 rounded-full border text-[11px] font-semibold cursor-pointer transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-surface-container)',
                  borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                {tab.label}
              </button>
            );
          })}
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
            placeholder="Cari nama masjid, mushola, atau jalan..."
            className="w-full min-h-[40px] pl-10 pr-4 rounded-xl border text-sm"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
              color: 'var(--nashira-text)',
            }}
          />
        </div>
      </section>

      {/* Mosque & Mushola Cards */}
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
            Sedang memindai masjid &amp; mushola radius 5 km di sekitar {activeCity}…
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
                ? `Tidak ditemukan masjid atau mushola yang cocok dengan kata kunci “${search}”.`
                : kindFilter !== 'all' && mosques.length > 0
                  ? `Belum ada data ${kindFilter === 'mushola' ? 'mushola' : 'masjid'} tersaring di sekitar ${activeCity}. Coba tab Semua.`
                  : statusError === 'offline'
                    ? 'Perangkat sedang luring. Sambungkan internet untuk mencari masjid & mushola terdekat di sekitar titik GPS Anda.'
                    : `Belum ditemukan data masjid atau mushola dalam radius 5 km di sekitar ${activeCity} (${activeLat.toFixed(4)}, ${activeLon.toFixed(4)}).`}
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
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold leading-snug">{m.name}</span>
                    <span
                      className="px-2.5 py-0.5 rounded-full text-[11px] font-bold tracking-wide shrink-0 border"
                      style={{
                        backgroundColor:
                          m.kind === 'mushola'
                            ? 'var(--nashira-secondary-container, var(--nashira-surface-container))'
                            : 'var(--nashira-primary-container)',
                        borderColor:
                          m.kind === 'mushola'
                            ? 'var(--nashira-outline)'
                            : 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.28)',
                        color:
                          m.kind === 'mushola'
                            ? 'var(--nashira-on-secondary-container, var(--nashira-text))'
                            : 'var(--nashira-on-primary-container)',
                      }}
                    >
                      {m.kind === 'mushola' ? 'Mushola' : 'Masjid'}
                    </span>
                  </div>
                  <div className="text-xs leading-snug" style={{ color: 'var(--nashira-text-muted)' }}>
                    {m.address}
                  </div>
                  <div
                    className="flex flex-wrap items-center gap-2 text-[11px] font-semibold pt-0.5"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    <span className="tabular-nums">{formatDist(m.distanceKm)}</span>
                    <span>·</span>
                    <span className="inline-flex items-center gap-1">
                      <Compass className="w-3 h-3" />
                      {m.compassLabel}
                    </span>
                    <span className="opacity-60 font-normal tabular-nums">
                      ({m.latitude.toFixed(4)}, {m.longitude.toFixed(4)})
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
