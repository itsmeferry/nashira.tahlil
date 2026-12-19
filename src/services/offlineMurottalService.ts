import {
  SURAH_AYAH_COUNTS_114,
  buildMurottalTrackForSurahAyah,
  resolveValidQariId,
  type QariId,
} from './recitationPlayer';
import { idbSetItem } from './indexedDbService';

export const OFFLINE_MUROTTAL_CACHE_NAME = 'nashira-murottal-offline-v1';
export const OFFLINE_MUROTTAL_MANIFEST_KEY = 'nashira.offline.murottal.v1';

export type OfflineMurottalPackId = 'yasin' | 'kahfi' | 'waqiah' | 'mulk' | 'juz-amma';

export interface OfflineMurottalPackDefinition {
  id: OfflineMurottalPackId;
  title: string;
  subtitle: string;
  surahNumbers: number[];
  totalAyahs: number;
  estimatedMb: number;
}

export interface OfflineMurottalDownloadedEntry {
  packId: OfflineMurottalPackId;
  qariId: QariId;
  ayahCount: number;
  cachedUrls: string[];
  totalBytes: number;
  downloadedAt: string;
}

export interface OfflineMurottalManifest {
  entries: Record<string, OfflineMurottalDownloadedEntry>;
}

export interface OfflineDownloadProgress {
  packId: OfflineMurottalPackId;
  qariId: QariId;
  completedAyahs: number;
  totalAyahs: number;
  downloadedBytes: number;
  percent: number;
}

const JUZ_AMMA_SURAHS = Array.from({ length: 37 }, (_, i) => 78 + i);

function sumSurahAyahs(surahNumbers: number[]): number {
  return surahNumbers.reduce((acc, s) => acc + (SURAH_AYAH_COUNTS_114[s - 1] ?? 0), 0);
}

export const OFFLINE_MUROTTAL_PACKS: readonly OfflineMurottalPackDefinition[] = [
  {
    id: 'yasin',
    title: 'Surah Yasin (QS 36)',
    subtitle: '83 ayat · Cocok untuk Tahlil & Yasinan',
    surahNumbers: [36],
    totalAyahs: SURAH_AYAH_COUNTS_114[35],
    estimatedMb: 6.5,
  },
  {
    id: 'mulk',
    title: 'Surah Al-Mulk (QS 67)',
    subtitle: '30 ayat · Amalan sebelum tidur',
    surahNumbers: [67],
    totalAyahs: SURAH_AYAH_COUNTS_114[66],
    estimatedMb: 2.5,
  },
  {
    id: 'waqiah',
    title: 'Surah Al-Waqi’ah (QS 56)',
    subtitle: '96 ayat · Pembuka pintu rezeki',
    surahNumbers: [56],
    totalAyahs: SURAH_AYAH_COUNTS_114[55],
    estimatedMb: 5.8,
  },
  {
    id: 'kahfi',
    title: 'Surah Al-Kahfi (QS 18)',
    subtitle: '110 ayat · Sunnah malam/hari Jumat',
    surahNumbers: [18],
    totalAyahs: SURAH_AYAH_COUNTS_114[17],
    estimatedMb: 12.2,
  },
  {
    id: 'juz-amma',
    title: 'Juz ‘Amma (Juz 30)',
    subtitle: 'Surah 78–114 (37 surah pendek · 564 ayat)',
    surahNumbers: JUZ_AMMA_SURAHS,
    totalAyahs: sumSurahAyahs(JUZ_AMMA_SURAHS),
    estimatedMb: 24.5,
  },
];

export function makeOfflinePackKey(packId: OfflineMurottalPackId, qariId: QariId): string {
  return `${packId}::${resolveValidQariId(qariId)}`;
}

export function loadOfflineMurottalManifest(): OfflineMurottalManifest {
  if (typeof window === 'undefined') return { entries: {} };
  try {
    const raw = window.localStorage.getItem(OFFLINE_MUROTTAL_MANIFEST_KEY);
    if (!raw) return { entries: {} };
    const parsed = JSON.parse(raw) as Partial<OfflineMurottalManifest>;
    if (!parsed || typeof parsed !== 'object' || !parsed.entries) return { entries: {} };
    return { entries: parsed.entries };
  } catch {
    return { entries: {} };
  }
}

export function saveOfflineMurottalManifest(manifest: OfflineMurottalManifest): void {
  const serialized = JSON.stringify(manifest);
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(OFFLINE_MUROTTAL_MANIFEST_KEY, serialized);
    } catch {
      // Ignore storage quota restrictions
    }
    void idbSetItem(OFFLINE_MUROTTAL_MANIFEST_KEY, serialized);
    window.dispatchEvent(new CustomEvent('nashira-offline-murottal-updated'));
  }
}

export function buildPackAyahTracks(
  packId: OfflineMurottalPackId,
  qariId: QariId
): Array<{ surah: number; ayah: number; primaryUrl: string; fallbackUrl: string }> {
  const safeQari = resolveValidQariId(qariId);
  const pack = OFFLINE_MUROTTAL_PACKS.find((p) => p.id === packId);
  if (!pack) return [];

  const tracks: Array<{ surah: number; ayah: number; primaryUrl: string; fallbackUrl: string }> = [];
  for (const surah of pack.surahNumbers) {
    const total = SURAH_AYAH_COUNTS_114[surah - 1] ?? 0;
    for (let ayah = 1; ayah <= total; ayah++) {
      const t = buildMurottalTrackForSurahAyah(safeQari, surah, ayah);
      tracks.push({
        surah,
        ayah,
        primaryUrl: t.primaryUrl,
        fallbackUrl: t.fallbackUrl,
      });
    }
  }
  return tracks;
}

export function isPackDownloaded(packId: OfflineMurottalPackId, qariId: QariId): boolean {
  const manifest = loadOfflineMurottalManifest();
  return Boolean(manifest.entries[makeOfflinePackKey(packId, qariId)]);
}

export function formatAudioMb(bytes: number): string {
  if (!bytes || bytes <= 0) return '0 MB';
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(mb >= 10 ? 1 : 2)} MB`;
}

export async function downloadOfflineMurottalPack(
  packId: OfflineMurottalPackId,
  qariIdInput: QariId | string,
  options?: {
    signal?: AbortSignal;
    onProgress?: (progress: OfflineDownloadProgress) => void;
  }
): Promise<{ ok: boolean; aborted?: boolean; error?: string; entry?: OfflineMurottalDownloadedEntry }> {
  if (typeof caches === 'undefined') {
    return {
      ok: false,
      error: 'Cache API tidak tersedia di lingkungan browser saat ini.',
    };
  }

  const qariId = resolveValidQariId(qariIdInput);
  const tracks = buildPackAyahTracks(packId, qariId);
  if (tracks.length === 0) {
    return { ok: false, error: 'Paket murottal tidak ditemukan.' };
  }

  const cache = await caches.open(OFFLINE_MUROTTAL_CACHE_NAME);
  const cachedUrls: string[] = [];
  let completedAyahs = 0;
  let downloadedBytes = 0;
  let failedCount = 0;

  const emitProgress = () => {
    options?.onProgress?.({
      packId,
      qariId,
      completedAyahs,
      totalAyahs: tracks.length,
      downloadedBytes,
      percent: Math.round((completedAyahs / tracks.length) * 100),
    });
  };

  emitProgress();

  // Download with controlled concurrency (4 parallel fetches)
  let cursor = 0;
  const worker = async () => {
    while (cursor < tracks.length) {
      if (options?.signal?.aborted) {
        return;
      }
      const idx = cursor++;
      const track = tracks[idx];

      let stored = false;
      for (const candidateUrl of [track.primaryUrl, track.fallbackUrl]) {
        if (!candidateUrl || options?.signal?.aborted) break;
        try {
          const existing = await cache.match(candidateUrl);
          if (existing) {
            const buf = await existing.clone().arrayBuffer();
            downloadedBytes += buf.byteLength;
            cachedUrls.push(candidateUrl);
            stored = true;
            break;
          }

          const resp = await fetch(candidateUrl, { signal: options?.signal });
          if (resp.ok) {
            const clone = resp.clone();
            const buf = await resp.arrayBuffer();
            await cache.put(candidateUrl, clone);
            downloadedBytes += buf.byteLength;
            cachedUrls.push(candidateUrl);
            stored = true;
            break;
          }
        } catch (err) {
          if (err instanceof DOMException && err.name === 'AbortError') {
            return;
          }
        }
      }

      if (!stored) {
        failedCount += 1;
      }
      completedAyahs += 1;
      emitProgress();
    }
  };

  await Promise.all(Array.from({ length: 4 }, () => worker()));

  if (options?.signal?.aborted) {
    // Clean partial entries if canceled cleanly
    for (const url of cachedUrls) {
      try {
        await cache.delete(url);
      } catch {
        // Ignore cleanup failure
      }
    }
    return { ok: false, aborted: true };
  }

  if (cachedUrls.length === 0 || failedCount > tracks.length * 0.25) {
    return {
      ok: false,
      error: 'Unduhan gagal karena jaringan terputus atau server audio sibuk. Coba lagi saat online.',
    };
  }

  const entry: OfflineMurottalDownloadedEntry = {
    packId,
    qariId,
    ayahCount: tracks.length,
    cachedUrls,
    totalBytes: downloadedBytes,
    downloadedAt: new Date().toISOString(),
  };

  const manifest = loadOfflineMurottalManifest();
  manifest.entries[makeOfflinePackKey(packId, qariId)] = entry;
  saveOfflineMurottalManifest(manifest);

  return { ok: true, entry };
}

export async function deleteOfflineMurottalPack(
  packId: OfflineMurottalPackId,
  qariIdInput: QariId | string
): Promise<void> {
  const qariId = resolveValidQariId(qariIdInput);
  const key = makeOfflinePackKey(packId, qariId);
  const manifest = loadOfflineMurottalManifest();
  const entry = manifest.entries[key];

  if (entry && typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(OFFLINE_MUROTTAL_CACHE_NAME);
      const otherUrls = new Set<string>();
      for (const [k, other] of Object.entries(manifest.entries)) {
        if (k === key) continue;
        for (const u of other.cachedUrls) otherUrls.add(u);
      }
      await Promise.all(
        entry.cachedUrls
          .filter((u) => !otherUrls.has(u))
          .map((u) => cache.delete(u))
      );
    } catch {
      // Ignore cache delete failure
    }
  }

  delete manifest.entries[key];
  saveOfflineMurottalManifest(manifest);
}

export interface OfflineAudioStorageSummary {
  manifestBytes: number;
  manifestPackCount: number;
  cachedTrackCount: number;
  orphanedTrackCount: number;
  browserUsageBytes: number | null;
  browserQuotaBytes: number | null;
}

/**
 * Pure helper returning cache URLs that are no longer referenced by any saved pack manifest.
 */
export function findOrphanedCacheUrls(
  cachedUrls: string[],
  manifest: OfflineMurottalManifest
): string[] {
  const referenced = new Set<string>();
  for (const entry of Object.values(manifest.entries)) {
    for (const url of entry.cachedUrls) {
      referenced.add(url);
    }
  }
  return cachedUrls.filter((url) => !referenced.has(url));
}

export async function inspectOfflineAudioStorage(): Promise<OfflineAudioStorageSummary> {
  const manifest = loadOfflineMurottalManifest();
  const entries = Object.values(manifest.entries);
  const manifestBytes = entries.reduce((sum, e) => sum + (e.totalBytes || 0), 0);

  let cachedTrackCount = 0;
  let orphanedTrackCount = 0;

  if (typeof caches !== 'undefined') {
    try {
      const cache = await caches.open(OFFLINE_MUROTTAL_CACHE_NAME);
      const keys = await cache.keys();
      const urls = keys.map((req) => req.url);
      cachedTrackCount = urls.length;
      orphanedTrackCount = findOrphanedCacheUrls(urls, manifest).length;
    } catch {
      // Ignore Cache API inspection failures
    }
  }

  let browserUsageBytes: number | null = null;
  let browserQuotaBytes: number | null = null;
  if (typeof navigator !== 'undefined' && navigator.storage?.estimate) {
    try {
      const est = await navigator.storage.estimate();
      if (typeof est.usage === 'number') browserUsageBytes = est.usage;
      if (typeof est.quota === 'number') browserQuotaBytes = est.quota;
    } catch {
      // Ignore StorageManager estimate failures
    }
  }

  return {
    manifestBytes,
    manifestPackCount: entries.length,
    cachedTrackCount,
    orphanedTrackCount,
    browserUsageBytes,
    browserQuotaBytes,
  };
}

export async function cleanupOrphanedOfflineAudioCache(): Promise<number> {
  if (typeof caches === 'undefined') return 0;
  const manifest = loadOfflineMurottalManifest();
  try {
    const cache = await caches.open(OFFLINE_MUROTTAL_CACHE_NAME);
    const keys = await cache.keys();
    const orphaned = findOrphanedCacheUrls(
      keys.map((req) => req.url),
      manifest
    );
    await Promise.all(orphaned.map((url) => cache.delete(url)));
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('nashira-offline-murottal-updated'));
    }
    return orphaned.length;
  } catch {
    return 0;
  }
}

export async function clearAllOfflineMurottalCache(): Promise<void> {
  if (typeof caches !== 'undefined') {
    try {
      await caches.delete(OFFLINE_MUROTTAL_CACHE_NAME);
    } catch {
      // Ignore Cache API delete errors
    }
  }
  saveOfflineMurottalManifest({ entries: {} });
}

/**
 * Checks Cache API for an offline cached murottal audio track before network streaming.
 * Returns `{ url, isBlob }` so caller can revoke any created ObjectURL after playback finishes.
 */
export async function resolvePlayableMurottalUrl(
  networkUrl: string
): Promise<{ url: string; isBlob: boolean }> {
  if (!networkUrl || typeof caches === 'undefined') {
    return { url: networkUrl, isBlob: false };
  }
  try {
    const cache = await caches.open(OFFLINE_MUROTTAL_CACHE_NAME);
    const matched = await cache.match(networkUrl);
    if (matched) {
      const blob = await matched.blob();
      if (blob.size > 0) {
        return {
          url: URL.createObjectURL(blob),
          isBlob: true,
        };
      }
    }
  } catch {
    // Fallback cleanly to network URL
  }
  return { url: networkUrl, isBlob: false };
}
