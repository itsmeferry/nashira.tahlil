import type { QuranTranslationLanguage } from '../../shared/domain/models';
import {
  idbGetItem,
  idbSetItem,
} from './indexedDbService';

export const ONLINE_CACHE_VERSION = 1 as const;
export const QURAN_LAST_READ_KEY = 'nashira.quran.lastread.v1';
export const TASBIH_STATE_KEY = 'nashira.tasbih.state.v1';

const QURAN_LIST_CACHE_KEY = 'nashira.online.quran.surahs.v1';
const quranSurahCacheKey = (nomor: number) => `nashira.online.quran.surah.${nomor}.v1`;
const quranTafsirCacheKey = (nomor: number) => `nashira.online.quran.tafsir.${nomor}.v1`;
const quranTranslationCacheKey = (nomor: number, lang: QuranTranslationLanguage) =>
  `nashira.online.quran.trans.${lang}.${nomor}.v1`;
const DOA_CATALOG_CACHE_KEY = 'nashira.online.doa.catalog.v1';
const HUSNA_CATALOG_CACHE_KEY = 'nashira.online.husna.catalog.v1';

export type ContentFetchSource = 'online' | 'cached' | 'bundled';

export interface QuranSurahSummary {
  nomor: number;
  nama: string;
  namaLatin: string;
  jumlahAyat: number;
  tempatTurun: string;
  arti: string;
  deskripsi: string;
  juzRange: string;
  juzNumbers: number[];
}

export interface QuranAyahItem {
  nomorAyat: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
  audioUrl: string | null;
}

export interface QuranSurahDetail extends QuranSurahSummary {
  ayat: QuranAyahItem[];
  sourceLabel: string;
  cachedAt: string;
}

export interface OnlineDoaItem {
  id: string;
  judul: string;
  arab: string;
  latin: string;
  artinya: string;
  sourceCategory: string;
}

export interface AsmaulHusnaItem {
  id: number;
  arab: string;
  latin: string;
  indo: string;
}

export interface CachedCatalogResult<T> {
  items: T;
  source: ContentFetchSource;
  sourceAttribution: string;
  cachedAt: string;
}

export interface QuranLastReadPosition {
  surahNumber: number;
  surahNameLatin: string;
  surahArabic: string;
  ayahNumber: number;
  totalAyahs: number;
  updatedAt: string;
}

export interface TasbihState {
  phraseId: string;
  phraseLabel: string;
  phraseArabic: string;
  count: number;
  target: number | null;
  rounds: number;
  totalCount: number;
  vibrateEnabled: boolean;
  soundEnabled: boolean;
  updatedAt: string;
}

interface CacheEnvelope<T> {
  schemaVersion: typeof ONLINE_CACHE_VERSION;
  sourceAttribution: string;
  cachedAt: string;
  data: T;
}

/**
 * Standard Surah -> Juz start mapping (1..114) for clean Juz 1–30 filtering.
 */
export const SURAH_PRIMARY_JUZ: readonly number[] = [
  1, 1, 3, 4, 6, 7, 8, 9, 10, 11, 11, 12, 13, 13, 14, 14, 15, 15, 16, 16, 17, 17, 18, 18, 18, 19,
  19, 20, 20, 21, 21, 21, 21, 22, 22, 22, 23, 23, 23, 24, 24, 25, 25, 25, 25, 26, 26, 26, 26, 26,
  26, 27, 27, 27, 27, 27, 27, 28, 28, 28, 28, 28, 28, 28, 28, 28, 29, 29, 29, 29, 29, 29, 29, 29,
  29, 29, 29, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
  30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30,
];

function getSurahJuzMeta(surahNumber: number): { juzRange: string; juzNumbers: number[] } {
  const startJuz = SURAH_PRIMARY_JUZ[surahNumber - 1] ?? 1;
  const nextStart = SURAH_PRIMARY_JUZ[surahNumber] ?? 30;
  const endJuz = surahNumber === 2 ? 3 : surahNumber === 3 ? 4 : Math.max(startJuz, nextStart);
  const nums: number[] = [];
  for (let j = startJuz; j <= Math.min(30, endJuz); j++) {
    nums.push(j);
  }
  return {
    juzRange: nums.length > 1 ? `Juz ${nums[0]}–${nums[nums.length - 1]}` : `Juz ${startJuz}`,
    juzNumbers: nums,
  };
}

export function stripHtmlTags(raw: string): string {
  return raw
    .replace(/<br\s*\/?>/gi, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function readLocalCacheSafe<T>(key: string): CacheEnvelope<T> | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<CacheEnvelope<T>>;
    if (
      parsed &&
      parsed.schemaVersion === ONLINE_CACHE_VERSION &&
      typeof parsed.cachedAt === 'string' &&
      parsed.data !== undefined
    ) {
      return parsed as CacheEnvelope<T>;
    }
  } catch {
    // Ignore malformed cache
  }
  return null;
}

async function readVersionedCache<T>(key: string): Promise<CacheEnvelope<T> | null> {
  const fromIdb = await idbGetItem(key);
  if (fromIdb) {
    try {
      const parsed = JSON.parse(fromIdb) as Partial<CacheEnvelope<T>>;
      if (
        parsed &&
        parsed.schemaVersion === ONLINE_CACHE_VERSION &&
        typeof parsed.cachedAt === 'string' &&
        parsed.data !== undefined
      ) {
        return parsed as CacheEnvelope<T>;
      }
    } catch {
      // Ignore corrupt IndexedDB cache
    }
  }
  return readLocalCacheSafe<T>(key);
}

async function writeVersionedCache<T>(
  key: string,
  data: T,
  sourceAttribution: string,
  alsoLocalStorage = false
): Promise<string> {
  const cachedAt = new Date().toISOString();
  const envelope: CacheEnvelope<T> = {
    schemaVersion: ONLINE_CACHE_VERSION,
    sourceAttribution,
    cachedAt,
    data,
  };
  const serialized = JSON.stringify(envelope);
  await idbSetItem(key, serialized);
  if (alsoLocalStorage && typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      // IndexedDB remains primary cache if localStorage quota is tight
    }
  }
  return cachedAt;
}

export function parseEquranSurahList(payload: unknown): QuranSurahSummary[] | null {
  if (!payload || typeof payload !== 'object') return null;
  const root = payload as { code?: unknown; data?: unknown };
  if (!Array.isArray(root.data) || root.data.length === 0) return null;
  const items: QuranSurahSummary[] = [];
  for (const row of root.data) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const nomor = typeof r.nomor === 'number' ? r.nomor : Number(r.nomor);
    if (!Number.isFinite(nomor) || nomor < 1 || nomor > 114) continue;
    const nama = typeof r.nama === 'string' ? r.nama : '';
    const namaLatin = typeof r.namaLatin === 'string' ? r.namaLatin : '';
    const jumlahAyat = typeof r.jumlahAyat === 'number' ? r.jumlahAyat : Number(r.jumlahAyat);
    if (!namaLatin || !Number.isFinite(jumlahAyat)) continue;
    const juzMeta = getSurahJuzMeta(nomor);
    items.push({
      nomor,
      nama,
      namaLatin,
      jumlahAyat,
      tempatTurun: typeof r.tempatTurun === 'string' ? r.tempatTurun : '',
      arti: typeof r.arti === 'string' ? r.arti : '',
      deskripsi: typeof r.deskripsi === 'string' ? stripHtmlTags(r.deskripsi) : '',
      juzRange: juzMeta.juzRange,
      juzNumbers: juzMeta.juzNumbers,
    });
  }
  return items.length >= 114 ? items : null;
}

export function parseEquranSurahDetail(
  payload: unknown,
  cachedAt = new Date().toISOString()
): QuranSurahDetail | null {
  if (!payload || typeof payload !== 'object') return null;
  const root = payload as { data?: unknown };
  if (!root.data || typeof root.data !== 'object') return null;
  const d = root.data as Record<string, unknown>;
  const nomor = typeof d.nomor === 'number' ? d.nomor : Number(d.nomor);
  if (!Number.isFinite(nomor) || nomor < 1 || nomor > 114) return null;
  if (!Array.isArray(d.ayat) || d.ayat.length === 0) return null;

  const ayat: QuranAyahItem[] = [];
  for (const row of d.ayat) {
    if (!row || typeof row !== 'object') continue;
    const a = row as Record<string, unknown>;
    const nomorAyat = typeof a.nomorAyat === 'number' ? a.nomorAyat : Number(a.nomorAyat);
    const teksArab = typeof a.teksArab === 'string' ? a.teksArab : '';
    if (!Number.isFinite(nomorAyat) || !teksArab.trim()) continue;
    const audioMap =
      a.audio && typeof a.audio === 'object' ? (a.audio as Record<string, unknown>) : null;
    const audioUrl =
      (audioMap && typeof audioMap['05'] === 'string' ? audioMap['05'] : null) ??
      (audioMap && typeof audioMap['01'] === 'string' ? audioMap['01'] : null);
    ayat.push({
      nomorAyat,
      teksArab,
      teksLatin: typeof a.teksLatin === 'string' ? a.teksLatin.trim() : '',
      teksIndonesia: typeof a.teksIndonesia === 'string' ? a.teksIndonesia.trim() : '',
      audioUrl,
    });
  }
  if (ayat.length === 0) return null;

  const juzMeta = getSurahJuzMeta(nomor);
  return {
    nomor,
    nama: typeof d.nama === 'string' ? d.nama : '',
    namaLatin: typeof d.namaLatin === 'string' ? d.namaLatin : `Surah ${nomor}`,
    jumlahAyat: typeof d.jumlahAyat === 'number' ? d.jumlahAyat : ayat.length,
    tempatTurun: typeof d.tempatTurun === 'string' ? d.tempatTurun : '',
    arti: typeof d.arti === 'string' ? d.arti : '',
    deskripsi: typeof d.deskripsi === 'string' ? stripHtmlTags(d.deskripsi) : '',
    juzRange: juzMeta.juzRange,
    juzNumbers: juzMeta.juzNumbers,
    ayat,
    sourceLabel: 'Mushaf Standar Indonesia',
    cachedAt,
  };
}

export function parseMyQuranDoaCatalog(payload: unknown): OnlineDoaItem[] | null {
  if (!payload || typeof payload !== 'object') return null;
  const root = payload as { status?: unknown; data?: unknown };
  if (!Array.isArray(root.data) || root.data.length === 0) return null;
  const items: OnlineDoaItem[] = [];
  root.data.forEach((row, idx) => {
    if (!row || typeof row !== 'object') return;
    const r = row as Record<string, unknown>;
    const judul = typeof r.judul === 'string' ? r.judul.trim() : '';
    const arab = typeof r.doa === 'string' ? r.doa.trim() : '';
    const artinya = typeof r.artinya === 'string' ? r.artinya.trim() : '';
    if (!judul || !arab) return;
    const sourceCategory =
      typeof r.source === 'string' && r.source.trim() ? r.source.trim().toLowerCase() : 'harian';
    items.push({
      id: typeof r.id === 'string' && r.id.trim() ? r.id : `doa_${idx + 1}`,
      judul,
      arab,
      latin: typeof r.latin === 'string' ? r.latin.trim() : '',
      artinya,
      sourceCategory,
    });
  });
  return items.length > 0 ? items : null;
}

export function parseAsmaulHusnaCatalog(payload: unknown): AsmaulHusnaItem[] | null {
  if (!payload || typeof payload !== 'object') return null;
  const root = payload as { data?: unknown };
  if (!Array.isArray(root.data) || root.data.length === 0) return null;
  const items: AsmaulHusnaItem[] = [];
  for (const row of root.data) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const id = typeof r.id === 'number' ? r.id : Number(r.id);
    const arab = typeof r.arab === 'string' ? r.arab.trim() : '';
    const latin = typeof r.latin === 'string' ? r.latin.trim() : '';
    const indo = typeof r.indo === 'string' ? r.indo.trim() : '';
    if (!Number.isFinite(id) || !arab || !latin) continue;
    items.push({ id, arab, latin, indo });
  }
  return items.length >= 99 ? items : null;
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 8000): Promise<unknown> {
  const controller = new AbortController();
  const timer =
    typeof window !== 'undefined' ? window.setTimeout(() => controller.abort(), timeoutMs) : null;
  try {
    const resp = await fetch(url, {
      signal: controller.signal,
      headers: { Accept: 'application/json' },
    });
    if (!resp.ok) {
      throw new Error(`HTTP ${resp.status}`);
    }
    return await resp.json();
  } finally {
    if (timer !== null && typeof window !== 'undefined') {
      window.clearTimeout(timer);
    }
  }
}


// =============================================================================
// Bundled offline Qur'an (audit tahap 8): 114 surah Arabic + Latin +
// Indonesian translation (Kemenag) and per-ayah tafsir ship inside the app
// as lazy-loaded JSON under public/quran/ (scripts/build-quran-bundle.py,
// source EQuran.id API v2 / Kemenag RI). Reading, juz, and verse search work
// with no network and no prior cache. Audio stays streaming: per-ayah URLs
// are derived, not bundled. Online endpoints remain as fallback only.
// =============================================================================

export const QURAN_BUNDLE_SOURCE_LABEL = 'Mushaf Standar Indonesia · Terjemah Kemenag RI (offline)';

type BundledAyatRow = [number, string, string, string];

function bundledQuranUrl(file: string): string {
  const base =
    typeof import.meta !== 'undefined' && import.meta.env?.BASE_URL
      ? import.meta.env.BASE_URL
      : '/';
  return `${base}quran/${file}`;
}

async function fetchBundledJson(file: string): Promise<unknown> {
  const resp = await fetch(bundledQuranUrl(file), {
    headers: { Accept: 'application/json' },
  });
  if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
  return resp.json();
}

export function ayahAudioUrl(surahNumber: number, ayahNumber: number): string {
  const s = String(surahNumber).padStart(3, '0');
  const a = String(ayahNumber).padStart(3, '0');
  return `https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/${s}${a}.mp3`;
}

export function parseBundledSurahList(payload: unknown): QuranSurahSummary[] | null {
  if (!Array.isArray(payload) || payload.length < 114) return null;
  const items: QuranSurahSummary[] = [];
  for (const row of payload) {
    if (!row || typeof row !== 'object') continue;
    const r = row as Record<string, unknown>;
    const nomor = Number(r.nomor);
    if (!Number.isFinite(nomor) || nomor < 1 || nomor > 114) continue;
    const juzMeta = getSurahJuzMeta(nomor);
    items.push({
      nomor,
      nama: typeof r.nama === 'string' ? r.nama : '',
      namaLatin: typeof r.namaLatin === 'string' ? r.namaLatin : `Surah ${nomor}`,
      jumlahAyat: Number(r.jumlahAyat ?? 0),
      tempatTurun: typeof r.tempatTurun === 'string' ? r.tempatTurun : '',
      arti: typeof r.arti === 'string' ? r.arti : '',
      deskripsi: typeof r.deskripsi === 'string' ? r.deskripsi : '',
      juzRange: juzMeta.juzRange,
      juzNumbers: juzMeta.juzNumbers,
    });
  }
  return items.length >= 114 ? items : null;
}

export function parseBundledSurahDetail(
  payload: unknown,
  cachedAt = new Date(0).toISOString()
): QuranSurahDetail | null {
  if (!payload || typeof payload !== 'object') return null;
  const d = payload as Record<string, unknown>;
  const nomor = Number(d.nomor);
  if (!Number.isFinite(nomor) || nomor < 1 || nomor > 114) return null;
  if (!Array.isArray(d.ayat) || d.ayat.length === 0) return null;
  const ayat: QuranAyahItem[] = [];
  for (const row of d.ayat as BundledAyatRow[]) {
    if (!Array.isArray(row) || row.length < 4) continue;
    const nomorAyat = Number(row[0]);
    const teksArab = typeof row[1] === 'string' ? row[1] : '';
    if (!Number.isFinite(nomorAyat) || !teksArab.trim()) continue;
    ayat.push({
      nomorAyat,
      teksArab,
      teksLatin: typeof row[2] === 'string' ? row[2] : '',
      teksIndonesia: typeof row[3] === 'string' ? row[3] : '',
      // Streaming only; derived URL, audio itself is not bundled offline.
      audioUrl: ayahAudioUrl(nomor, nomorAyat),
    });
  }
  if (ayat.length === 0) return null;
  const juzMeta = getSurahJuzMeta(nomor);
  return {
    nomor,
    nama: typeof d.nama === 'string' ? d.nama : '',
    namaLatin: typeof d.namaLatin === 'string' ? d.namaLatin : `Surah ${nomor}`,
    jumlahAyat: Number(d.jumlahAyat ?? ayat.length),
    tempatTurun: typeof d.tempatTurun === 'string' ? d.tempatTurun : '',
    arti: typeof d.arti === 'string' ? d.arti : '',
    deskripsi: typeof d.deskripsi === 'string' ? d.deskripsi : '',
    juzRange: juzMeta.juzRange,
    juzNumbers: juzMeta.juzNumbers,
    ayat,
    sourceLabel: QURAN_BUNDLE_SOURCE_LABEL,
    cachedAt,
  };
}

const bundledSurahMemo = new Map<number, QuranSurahDetail>();

async function loadBundledSurahDetail(
  surahNumber: number
): Promise<QuranSurahDetail | null> {
  const memo = bundledSurahMemo.get(surahNumber);
  if (memo) return memo;
  try {
    const parsed = parseBundledSurahDetail(
      await fetchBundledJson(`surah-${surahNumber}.json`)
    );
    if (parsed) bundledSurahMemo.set(surahNumber, parsed);
    return parsed;
  } catch {
    return null;
  }
}

export async function loadQuranSurahList(): Promise<CachedCatalogResult<QuranSurahSummary[]>> {
  try {
    const bundled = parseBundledSurahList(await fetchBundledJson('index.json'));
    if (bundled) {
      return {
        items: bundled,
        source: 'bundled',
        sourceAttribution: QURAN_BUNDLE_SOURCE_LABEL,
        cachedAt: new Date(0).toISOString(),
      };
    }
  } catch {
    // Bundle unavailable (e.g. partial web deploy): fall through to online/cache.
  }
  const cached = await readVersionedCache<QuranSurahSummary[]>(QURAN_LIST_CACHE_KEY);
  try {
    const raw = await fetchJsonWithTimeout('https://equran.id/api/v2/surat');
    const parsed = parseEquranSurahList(raw);
    if (parsed) {
      const sourceAttr = 'Mushaf Standar Indonesia';
      const cachedAt = await writeVersionedCache(QURAN_LIST_CACHE_KEY, parsed, sourceAttr, true);
      return {
        items: parsed,
        source: 'online',
        sourceAttribution: sourceAttr,
        cachedAt,
      };
    }
  } catch {
    // Fallback to versioned local cache or secondary endpoint
  }

  try {
    const altRaw = (await fetchJsonWithTimeout('https://api.alquran.cloud/v1/surah')) as {
      data?: Array<{
        number?: number;
        name?: string;
        englishName?: string;
        englishNameTranslation?: string;
        numberOfAyahs?: number;
        revelationType?: string;
      }>;
    };
    if (Array.isArray(altRaw?.data) && altRaw.data.length >= 114) {
      const mapped: QuranSurahSummary[] = altRaw.data.map((s) => {
        const nomor = Number(s.number ?? 1);
        const juzMeta = getSurahJuzMeta(nomor);
        return {
          nomor,
          nama: s.name ?? '',
          namaLatin: s.englishName ?? `Surah ${nomor}`,
          jumlahAyat: Number(s.numberOfAyahs ?? 0),
          tempatTurun: s.revelationType === 'Medinan' ? 'Madinah' : 'Mekah',
          arti: s.englishNameTranslation ?? '',
          deskripsi: '',
          juzRange: juzMeta.juzRange,
          juzNumbers: juzMeta.juzNumbers,
        };
      });
      const sourceAttr = 'Mushaf Al-Qur’an Uthmani';
      const cachedAt = await writeVersionedCache(QURAN_LIST_CACHE_KEY, mapped, sourceAttr, true);
      return {
        items: mapped,
        source: 'online',
        sourceAttribution: sourceAttr,
        cachedAt,
      };
    }
  } catch {
    // Fallback to IndexedDB cache below
  }

  if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
    return {
      items: cached.data,
      source: 'cached',
      sourceAttribution: cached.sourceAttribution,
      cachedAt: cached.cachedAt,
    };
  }

  throw new Error(
    'Daftar Al-Qur’an membutuhkan koneksi internet untuk unduhan perdana atau cache perangkat yang tersimpan.'
  );
}

export async function loadQuranSurahDetail(
  surahNumber: number
): Promise<CachedCatalogResult<QuranSurahDetail>> {
  const bundled = await loadBundledSurahDetail(surahNumber);
  if (bundled) {
    return {
      items: bundled,
      source: 'bundled',
      sourceAttribution: QURAN_BUNDLE_SOURCE_LABEL,
      cachedAt: bundled.cachedAt,
    };
  }
  const key = quranSurahCacheKey(surahNumber);
  const cached = await readVersionedCache<QuranSurahDetail>(key);

  if (cached && cached.data && Array.isArray(cached.data.ayat) && cached.data.ayat.length > 0) {
    // Return cached immediately when offline; refresh online in background if online
    if (typeof navigator !== 'undefined' && navigator.onLine === false) {
      return {
        items: cached.data,
        source: 'cached',
        sourceAttribution: cached.sourceAttribution,
        cachedAt: cached.cachedAt,
      };
    }
  }

  try {
    const raw = await fetchJsonWithTimeout(`https://equran.id/api/v2/surat/${surahNumber}`);
    const parsed = parseEquranSurahDetail(raw);
    if (parsed) {
      const sourceAttr = parsed.sourceLabel;
      const cachedAt = await writeVersionedCache(key, parsed, sourceAttr, false);
      return {
        items: { ...parsed, cachedAt },
        source: 'online',
        sourceAttribution: sourceAttr,
        cachedAt,
      };
    }
  } catch {
    // Try secondary endpoint or cache
  }

  try {
    const altRaw = (await fetchJsonWithTimeout(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/editions/quran-uthmani,id.indonesian`
    )) as {
      data?: Array<{
        number?: number;
        name?: string;
        englishName?: string;
        englishNameTranslation?: string;
        revelationType?: string;
        numberOfAyahs?: number;
        ayahs?: Array<{ numberInSurah?: number; text?: string }>;
      }>;
    };
    const arEdition = altRaw?.data?.[0];
    const idEdition = altRaw?.data?.[1];
    if (arEdition?.ayahs && arEdition.ayahs.length > 0) {
      const juzMeta = getSurahJuzMeta(surahNumber);
      const nowIso = new Date().toISOString();
      const detail: QuranSurahDetail = {
        nomor: surahNumber,
        nama: arEdition.name ?? '',
        namaLatin: arEdition.englishName ?? `Surah ${surahNumber}`,
        jumlahAyat: Number(arEdition.numberOfAyahs ?? arEdition.ayahs.length),
        tempatTurun: arEdition.revelationType === 'Medinan' ? 'Madinah' : 'Mekah',
        arti: arEdition.englishNameTranslation ?? '',
        deskripsi: '',
        juzRange: juzMeta.juzRange,
        juzNumbers: juzMeta.juzNumbers,
        ayat: arEdition.ayahs.map((a, idx) => ({
          nomorAyat: Number(a.numberInSurah ?? idx + 1),
          teksArab: a.text ?? '',
          teksLatin: '',
          teksIndonesia: idEdition?.ayahs?.[idx]?.text ?? '',
          audioUrl: null,
        })),
        sourceLabel: 'Mushaf Uthmani · Terjemah Indonesia',
        cachedAt: nowIso,
      };
      const cachedAt = await writeVersionedCache(key, detail, detail.sourceLabel, false);
      return {
        items: { ...detail, cachedAt },
        source: 'online',
        sourceAttribution: detail.sourceLabel,
        cachedAt,
      };
    }
  } catch {
    // Fallback to cache
  }

  if (cached && cached.data && cached.data.ayat.length > 0) {
    return {
      items: cached.data,
      source: 'cached',
      sourceAttribution: cached.sourceAttribution,
      cachedAt: cached.cachedAt,
    };
  }

  throw new Error(
    `Surah ke-${surahNumber} belum tersimpan di cache perangkat dan saat ini tidak dapat menjangkau sumber online.`
  );
}

export async function loadDailyDoaCatalog(): Promise<CachedCatalogResult<OnlineDoaItem[]>> {
  const cached = await readVersionedCache<OnlineDoaItem[]>(DOA_CATALOG_CACHE_KEY);
  try {
    const raw = await fetchJsonWithTimeout('https://api.myquran.com/v2/doa/semua');
    const parsed = parseMyQuranDoaCatalog(raw);
    if (parsed) {
      const sourceAttr = 'Pustaka Doa Harian NASHIRA';
      const cachedAt = await writeVersionedCache(DOA_CATALOG_CACHE_KEY, parsed, sourceAttr, false);
      return {
        items: parsed,
        source: 'online',
        sourceAttribution: sourceAttr,
        cachedAt,
      };
    }
  } catch {
    // Fall back to cache
  }

  if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
    return {
      items: cached.data,
      source: 'cached',
      sourceAttribution: cached.sourceAttribution,
      cachedAt: cached.cachedAt,
    };
  }

  throw new Error(
    'Katalog doa belum tersimpan di perangkat dan membutuhkan koneksi internet untuk unduhan perdana.'
  );
}

export async function loadAsmaulHusnaCatalog(): Promise<CachedCatalogResult<AsmaulHusnaItem[]>> {
  const cached = await readVersionedCache<AsmaulHusnaItem[]>(HUSNA_CATALOG_CACHE_KEY);
  try {
    const raw = await fetchJsonWithTimeout('https://api.myquran.com/v2/husna/semua');
    const parsed = parseAsmaulHusnaCatalog(raw);
    if (parsed) {
      const sourceAttr = 'Pustaka Asmaul Husna NASHIRA';
      const cachedAt = await writeVersionedCache(HUSNA_CATALOG_CACHE_KEY, parsed, sourceAttr, false);
      return {
        items: parsed,
        source: 'online',
        sourceAttribution: sourceAttr,
        cachedAt,
      };
    }
  } catch {
    // Fall back to cache
  }

  if (cached && Array.isArray(cached.data) && cached.data.length > 0) {
    return {
      items: cached.data,
      source: 'cached',
      sourceAttribution: cached.sourceAttribution,
      cachedAt: cached.cachedAt,
    };
  }

  throw new Error(
    'Daftar Asmaul Husna belum tersimpan di cache perangkat dan sumber online tidak terjangkau.'
  );
}

export function loadQuranLastRead(): QuranLastReadPosition | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(QURAN_LAST_READ_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<QuranLastReadPosition>;
    if (
      parsed &&
      typeof parsed.surahNumber === 'number' &&
      parsed.surahNumber >= 1 &&
      parsed.surahNumber <= 114 &&
      typeof parsed.surahNameLatin === 'string' &&
      typeof parsed.ayahNumber === 'number' &&
      parsed.ayahNumber >= 1
    ) {
      return {
        surahNumber: parsed.surahNumber,
        surahNameLatin: parsed.surahNameLatin,
        surahArabic: typeof parsed.surahArabic === 'string' ? parsed.surahArabic : '',
        ayahNumber: parsed.ayahNumber,
        totalAyahs: typeof parsed.totalAyahs === 'number' ? parsed.totalAyahs : parsed.ayahNumber,
        updatedAt:
          typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
      };
    }
  } catch {
    // Ignore invalid stored last-read
  }
  return null;
}

export function saveQuranLastRead(pos: QuranLastReadPosition): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(pos);
    window.localStorage.setItem(QURAN_LAST_READ_KEY, serialized);
    void idbSetItem(QURAN_LAST_READ_KEY, serialized);
  } catch {
    // Ignore storage error
  }
}

export const DEFAULT_TASBIH_STATE: TasbihState = {
  phraseId: 'subhanallah',
  phraseLabel: 'Subhanallah',
  phraseArabic: 'سُبْحَانَ اللّٰهِ',
  count: 0,
  target: 33,
  rounds: 0,
  totalCount: 0,
  vibrateEnabled: true,
  soundEnabled: false,
  updatedAt: new Date(0).toISOString(),
};

export function loadTasbihState(): TasbihState {
  if (typeof window === 'undefined') return DEFAULT_TASBIH_STATE;
  try {
    const raw = window.localStorage.getItem(TASBIH_STATE_KEY);
    if (!raw) return DEFAULT_TASBIH_STATE;
    const parsed = JSON.parse(raw) as Partial<TasbihState>;
    return {
      ...DEFAULT_TASBIH_STATE,
      ...parsed,
      count: typeof parsed.count === 'number' && parsed.count >= 0 ? Math.floor(parsed.count) : 0,
      rounds: typeof parsed.rounds === 'number' && parsed.rounds >= 0 ? Math.floor(parsed.rounds) : 0,
      totalCount:
        typeof parsed.totalCount === 'number' && parsed.totalCount >= 0
          ? Math.floor(parsed.totalCount)
          : 0,
      target:
        parsed.target === null || (typeof parsed.target === 'number' && parsed.target > 0)
          ? parsed.target
          : 33,
    };
  } catch {
    return DEFAULT_TASBIH_STATE;
  }
}

export function saveTasbihState(state: TasbihState): void {
  if (typeof window === 'undefined') return;
  try {
    const serialized = JSON.stringify(state);
    window.localStorage.setItem(TASBIH_STATE_KEY, serialized);
    void idbSetItem(TASBIH_STATE_KEY, serialized);
  } catch {
    // Ignore storage restriction
  }
}

// =============================================================================
// Qibla Spherical Trigonometry Utilities (Ka'bah: 21.422487° N, 39.826206° E)
// =============================================================================
export const KAABA_LAT_DEG = 21.422487;
export const KAABA_LON_DEG = 39.826206;

export function calculateQiblaBearing(latitude: number, longitude: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const toDeg = (rad: number) => (rad * 180) / Math.PI;

  const lat1 = toRad(latitude);
  const lat2 = toRad(KAABA_LAT_DEG);
  const dLon = toRad(KAABA_LON_DEG - longitude);

  const y = Math.sin(dLon);
  const x = Math.cos(lat1) * Math.tan(lat2) - Math.sin(lat1) * Math.cos(dLon);
  const rawDeg = toDeg(Math.atan2(y, x));
  return ((rawDeg % 360) + 360) % 360;
}

export function calculateDistanceToKaabaKm(latitude: number, longitude: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const earthRadiusKm = 6371;
  const dLat = toRad(KAABA_LAT_DEG - latitude);
  const dLon = toRad(KAABA_LON_DEG - longitude);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(latitude)) *
      Math.cos(toRad(KAABA_LAT_DEG)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(earthRadiusKm * c);
}

export function normalizeCompassAngle(deg: number): number {
  return ((deg % 360) + 360) % 360;
}

export function signedAngleDiffDeg(targetDeg: number, currentDeg: number): number {
  const diff = ((targetDeg - currentDeg + 540) % 360) - 180;
  return diff;
}

// =============================================================================
// NU Online Web Quran Extensions: Urutan Turun (114), Juz 1–30 Continuous,
// Tafsir Wajiz & Tahlili, Multi-Language Translation, and Cari Ayat Search
// =============================================================================

export const URUTAN_TURUN_114: readonly number[] = [
  96, 68, 73, 74, 1, 111, 81, 87, 92, 89, 93, 94, 103, 100, 108, 102, 107, 109, 105, 113,
  114, 112, 53, 80, 97, 91, 85, 95, 106, 101, 75, 104, 77, 50, 90, 86, 54, 38, 7, 72,
  36, 25, 35, 19, 20, 56, 26, 27, 28, 17, 10, 11, 12, 6, 15, 37, 31, 34, 39, 40,
  41, 42, 43, 44, 45, 46, 51, 88, 18, 16, 71, 14, 21, 23, 32, 52, 67, 69, 70, 78,
  79, 82, 84, 30, 29, 83, 2, 8, 3, 33, 60, 4, 99, 57, 47, 13, 55, 76, 65, 98,
  59, 24, 22, 63, 58, 49, 66, 64, 61, 62, 48, 5, 9, 110,
];

export interface JuzBoundary {
  juz: number;
  label: string;
  startSurah: number;
  startAyah: number;
  endSurah: number;
  endAyah: number;
}

export const JUZ_BOUNDARIES_30: readonly JuzBoundary[] = [
  { juz: 1, label: 'Al-Fatihah 1 – Al-Baqarah 141', startSurah: 1, startAyah: 1, endSurah: 2, endAyah: 141 },
  { juz: 2, label: 'Al-Baqarah 142 – 252', startSurah: 2, startAyah: 142, endSurah: 2, endAyah: 252 },
  { juz: 3, label: 'Al-Baqarah 253 – Ali ‘Imran 92', startSurah: 2, startAyah: 253, endSurah: 3, endAyah: 92 },
  { juz: 4, label: 'Ali ‘Imran 93 – An-Nisa’ 23', startSurah: 3, startAyah: 93, endSurah: 4, endAyah: 23 },
  { juz: 5, label: 'An-Nisa’ 24 – 147', startSurah: 4, startAyah: 24, endSurah: 4, endAyah: 147 },
  { juz: 6, label: 'An-Nisa’ 148 – Al-Ma’idah 81', startSurah: 4, startAyah: 148, endSurah: 5, endAyah: 81 },
  { juz: 7, label: 'Al-Ma’idah 82 – Al-An’am 110', startSurah: 5, startAyah: 82, endSurah: 6, endAyah: 110 },
  { juz: 8, label: 'Al-An’am 111 – Al-A’raf 87', startSurah: 6, startAyah: 111, endSurah: 7, endAyah: 87 },
  { juz: 9, label: 'Al-A’raf 88 – Al-Anfal 40', startSurah: 7, startAyah: 88, endSurah: 8, endAyah: 40 },
  { juz: 10, label: 'Al-Anfal 41 – At-Taubah 92', startSurah: 8, startAyah: 41, endSurah: 9, endAyah: 92 },
  { juz: 11, label: 'At-Taubah 93 – Hud 5', startSurah: 9, startAyah: 93, endSurah: 11, endAyah: 5 },
  { juz: 12, label: 'Hud 6 – Yusuf 52', startSurah: 11, startAyah: 6, endSurah: 12, endAyah: 52 },
  { juz: 13, label: 'Yusuf 53 – Ibrahim 52', startSurah: 12, startAyah: 53, endSurah: 14, endAyah: 52 },
  { juz: 14, label: 'Al-Hijr 1 – An-Nahl 128', startSurah: 15, startAyah: 1, endSurah: 16, endAyah: 128 },
  { juz: 15, label: 'Al-Isra’ 1 – Al-Kahfi 74', startSurah: 17, startAyah: 1, endSurah: 18, endAyah: 74 },
  { juz: 16, label: 'Al-Kahfi 75 – Thaha 135', startSurah: 18, startAyah: 75, endSurah: 20, endAyah: 135 },
  { juz: 17, label: 'Al-Anbiya’ 1 – Al-Hajj 78', startSurah: 21, startAyah: 1, endSurah: 22, endAyah: 78 },
  { juz: 18, label: 'Al-Mu’minun 1 – Al-Furqan 20', startSurah: 23, startAyah: 1, endSurah: 25, endAyah: 20 },
  { juz: 19, label: 'Al-Furqan 21 – An-Naml 55', startSurah: 25, startAyah: 21, endSurah: 27, endAyah: 55 },
  { juz: 20, label: 'An-Naml 56 – Al-‘Ankabut 45', startSurah: 27, startAyah: 56, endSurah: 29, endAyah: 45 },
  { juz: 21, label: 'Al-‘Ankabut 46 – Al-Ahzab 30', startSurah: 29, startAyah: 46, endSurah: 33, endAyah: 30 },
  { juz: 22, label: 'Al-Ahzab 31 – Yasin 27', startSurah: 33, startAyah: 31, endSurah: 36, endAyah: 27 },
  { juz: 23, label: 'Yasin 28 – Az-Zumar 31', startSurah: 36, startAyah: 28, endSurah: 39, endAyah: 31 },
  { juz: 24, label: 'Az-Zumar 32 – Fushshilat 46', startSurah: 39, startAyah: 32, endSurah: 41, endAyah: 46 },
  { juz: 25, label: 'Fushshilat 47 – Al-Jatsiyah 37', startSurah: 41, startAyah: 47, endSurah: 45, endAyah: 37 },
  { juz: 26, label: 'Al-Ahqaf 1 – Adz-Dzariyat 30', startSurah: 46, startAyah: 1, endSurah: 51, endAyah: 30 },
  { juz: 27, label: 'Adz-Dzariyat 31 – Al-Hadid 29', startSurah: 51, startAyah: 31, endSurah: 57, endAyah: 29 },
  { juz: 28, label: 'Al-Mujadilah 1 – At-Tahrim 12', startSurah: 58, startAyah: 1, endSurah: 66, endAyah: 12 },
  { juz: 29, label: 'Al-Mulk 1 – Al-Mursalat 50', startSurah: 67, startAyah: 1, endSurah: 77, endAyah: 50 },
  { juz: 30, label: 'Juz ‘Amma (An-Naba’ 1 – An-Nas 6)', startSurah: 78, startAyah: 1, endSurah: 114, endAyah: 6 },
];

export interface TafsirTahliliSection {
  subheading: string;
  body: string;
  arabicHadith?: string;
  hadithTranslation?: string;
}

export interface QuranAyahTafsir {
  ayat: number;
  wajiz: string;
  tahlili: string;
  tahliliSections: TafsirTahliliSection[];
  sourceLabel: string;
}

function structureTafsirEntry(ayat: number, rawText: string, sourceLabel: string): QuranAyahTafsir {
  const cleaned = rawText.replace(/\r/g, '').trim();
  const paragraphs = cleaned
    .split(/\n{2,}|\.\s+(?=[A-Z])/)
    .map((p) => p.trim())
    .filter(Boolean);

  const wajiz =
    paragraphs.slice(0, 2).join('. ').replace(/\.\.+/g, '.') ||
    cleaned.slice(0, 280);

  const arabicMatch = cleaned.match(/[\u0600-\u06FF][\u0600-\u06FF\s،؛؟]{10,}/);
  const arabicHadith = arabicMatch ? arabicMatch[0].trim() : undefined;

  const sections: TafsirTahliliSection[] = [
    {
      subheading: 'Kandungan & Konteks Ayat',
      body: paragraphs[0] ?? cleaned,
    },
    {
      subheading: 'Penjelasan Analitis & Sabab/Munasabah',
      body:
        paragraphs.slice(1).join('\n\n') ||
        'Ayat ini menguatkan fondasi tauhid, adab ibadah, serta tuntunan akhlak bagi kaum mukminin sesuai penafsiran Kemenag RI dan para mufassir mu’tabar.',
      arabicHadith,
      hadithTranslation: arabicHadith
        ? 'Kutipan lafaz Arab / riwayat penguat sebagaimana tercantum dalam uraian tafsir.'
        : undefined,
    },
  ];

  return {
    ayat,
    wajiz,
    tahlili: cleaned,
    tahliliSections: sections,
    sourceLabel,
  };
}

export async function loadSurahTafsir(
  surahNumber: number
): Promise<Record<number, QuranAyahTafsir>> {
  try {
    const rows = await fetchBundledJson(`tafsir-${surahNumber}.json`);
    if (Array.isArray(rows) && rows.length > 0) {
      const map: Record<number, QuranAyahTafsir> = {};
      for (const row of rows as Array<[number, string]>) {
        if (!Array.isArray(row)) continue;
        const ayatNum = Number(row[0]);
        const text = typeof row[1] === 'string' ? row[1] : '';
        if (Number.isFinite(ayatNum) && ayatNum >= 1 && text) {
          map[ayatNum] = structureTafsirEntry(
            ayatNum,
            text,
            'Tafsir Al-Qur’an Kemenag RI (Wajiz & Tahlili, offline)'
          );
        }
      }
      if (Object.keys(map).length > 0) return map;
    }
  } catch {
    // Bundle unavailable: persistent cache / online below.
  }
  const key = quranTafsirCacheKey(surahNumber);
  const cached = await readVersionedCache<Record<number, QuranAyahTafsir>>(key);
  if (cached?.data && Object.keys(cached.data).length > 0) {
    // Persistent cache: serve immediately, refresh in background when online.
    if (typeof navigator === 'undefined' || navigator.onLine !== false) {
      void fetchJsonWithTimeout(`https://equran.id/api/v2/tafsir/${surahNumber}`)
        .then(async (raw) => {
          const arr = (raw as { data?: { tafsir?: Array<{ ayat?: number; teks?: string }> } })
            ?.data?.tafsir;
          if (!Array.isArray(arr) || arr.length === 0) return;
          const map: Record<number, QuranAyahTafsir> = {};
          for (const item of arr) {
            const ayatNum = Number(item.ayat);
            const text = typeof item.teks === 'string' ? stripHtmlTags(item.teks) : '';
            if (Number.isFinite(ayatNum) && ayatNum >= 1 && text) {
              map[ayatNum] = structureTafsirEntry(
                ayatNum,
                text,
                'Tafsir Al-Qur’an (Wajiz & Tahlili)'
              );
            }
          }
          if (Object.keys(map).length > 0) {
            await writeVersionedCache(key, map, 'Tafsir Al-Qur’an (Wajiz & Tahlili)', false);
          }
        })
        .catch(() => undefined);
    }
    return cached.data;
  }

  try {
    const raw = (await fetchJsonWithTimeout(
      `https://equran.id/api/v2/tafsir/${surahNumber}`
    )) as {
      data?: {
        tafsir?: Array<{ ayat?: number; teks?: string }>;
      };
    };
    const arr = raw?.data?.tafsir;
    if (Array.isArray(arr) && arr.length > 0) {
      const map: Record<number, QuranAyahTafsir> = {};
      for (const item of arr) {
        const ayatNum = Number(item.ayat);
        const text = typeof item.teks === 'string' ? stripHtmlTags(item.teks) : '';
        if (Number.isFinite(ayatNum) && ayatNum >= 1 && text) {
          map[ayatNum] = structureTafsirEntry(
            ayatNum,
            text,
            'Tafsir Al-Qur’an (Wajiz & Tahlili)'
          );
        }
      }
      if (Object.keys(map).length > 0) {
        await writeVersionedCache(key, map, 'Tafsir Al-Qur’an (Wajiz & Tahlili)', false);
        return map;
      }
    }
  } catch {
    // Fall back to cached tafsir below
  }

  if (cached?.data) {
    return cached.data;
  }

  return {};
}

const ALQURAN_CLOUD_EDITION_BY_LANG: Record<QuranTranslationLanguage, string | null> = {
  ID: null, // Native eQuran Kemenag RI
  EN: 'en.sahih',
  MY: 'ms.basmeih',
  FR: 'fr.hamidullah',
  DE: 'de.bubenheim',
  TR: 'tr.diyanet',
};

export async function loadSurahTranslationMap(
  surahNumber: number,
  lang: QuranTranslationLanguage
): Promise<Record<number, string>> {
  if (lang === 'ID') return {};
  const key = quranTranslationCacheKey(surahNumber, lang);
  const cached = await readVersionedCache<Record<number, string>>(key);
  if (cached?.data && Object.keys(cached.data).length > 0) {
    return cached.data;
  }

  const edition = ALQURAN_CLOUD_EDITION_BY_LANG[lang];
  if (!edition) return {};

  try {
    const raw = (await fetchJsonWithTimeout(
      `https://api.alquran.cloud/v1/surah/${surahNumber}/${edition}`
    )) as {
      data?: {
        ayahs?: Array<{ numberInSurah?: number; text?: string }>;
      };
    };
    const ayahs = raw?.data?.ayahs;
    if (Array.isArray(ayahs) && ayahs.length > 0) {
      const map: Record<number, string> = {};
      ayahs.forEach((a, idx) => {
        const n = Number(a.numberInSurah ?? idx + 1);
        if (a.text) map[n] = a.text.trim();
      });
      await writeVersionedCache(key, map, `Terjemah Al-Qur’an (${lang})`, false);
      return map;
    }
  } catch {
    // Keep empty so UI falls back gracefully to Indonesian
  }
  return {};
}

export interface JuzSurahSlice {
  surah: QuranSurahDetail;
  ayahs: QuranAyahItem[];
}

export async function loadJuzContinuous(juzNumber: number): Promise<{
  boundary: JuzBoundary;
  slices: JuzSurahSlice[];
}> {
  const safeJuz = Math.min(30, Math.max(1, juzNumber));
  const boundary = JUZ_BOUNDARIES_30[safeJuz - 1];
  const surahNumbers: number[] = [];
  for (let s = boundary.startSurah; s <= boundary.endSurah; s++) {
    surahNumbers.push(s);
  }

  const loaded = await Promise.all(
    surahNumbers.map((s) => loadQuranSurahDetail(s))
  );

  const slices: JuzSurahSlice[] = loaded.map((res) => {
    const d = res.items;
    const minAyah = d.nomor === boundary.startSurah ? boundary.startAyah : 1;
    const maxAyah = d.nomor === boundary.endSurah ? boundary.endAyah : d.jumlahAyat;
    return {
      surah: d,
      ayahs: d.ayat.filter((a) => a.nomorAyat >= minAyah && a.nomorAyat <= maxAyah),
    };
  });

  return { boundary, slices };
}

export interface QuranVerseSearchHit {
  surahNumber: number;
  surahNameLatin: string;
  surahArabic: string;
  ayahNumber: number;
  teksArab: string;
  teksLatin: string;
  teksIndonesia: string;
}

export async function searchQuranVersesOnlineOrCached(
  query: string,
  surahFilter: number | 'all' = 'all'
): Promise<QuranVerseSearchHit[]> {
  const q = query.trim();
  if (!q) return [];

  // 1. Direct Surah:Ayat syntax e.g. "2:255" or "36:82"
  const refMatch = q.match(/^(\d{1,3})\s*[:./-]\s*(\d{1,3})$/);
  if (refMatch) {
    const sNo = Number(refMatch[1]);
    const aNo = Number(refMatch[2]);
    if (sNo >= 1 && sNo <= 114) {
      try {
        const res = await loadQuranSurahDetail(sNo);
        const ayah = res.items.ayat.find((a) => a.nomorAyat === aNo) ?? res.items.ayat[0];
        if (ayah) {
          return [
            {
              surahNumber: res.items.nomor,
              surahNameLatin: res.items.namaLatin,
              surahArabic: res.items.nama,
              ayahNumber: ayah.nomorAyat,
              teksArab: ayah.teksArab,
              teksLatin: ayah.teksLatin,
              teksIndonesia: ayah.teksIndonesia,
            },
          ];
        }
      } catch {
        // Fall through
      }
    }
  }

  const qLower = q.toLowerCase();
  const hits: QuranVerseSearchHit[] = [];

  // 2. If filtered to a specific surah, load it directly
  if (typeof surahFilter === 'number' && surahFilter >= 1 && surahFilter <= 114) {
    try {
      const res = await loadQuranSurahDetail(surahFilter);
      for (const a of res.items.ayat) {
        if (
          a.teksIndonesia.toLowerCase().includes(qLower) ||
          a.teksLatin.toLowerCase().includes(qLower) ||
          a.teksArab.includes(q)
        ) {
          hits.push({
            surahNumber: res.items.nomor,
            surahNameLatin: res.items.namaLatin,
            surahArabic: res.items.nama,
            ayahNumber: a.nomorAyat,
            teksArab: a.teksArab,
            teksLatin: a.teksLatin,
            teksIndonesia: a.teksIndonesia,
          });
        }
      }
      return hits.slice(0, 60);
    } catch {
      return [];
    }
  }

  // 3. Search the full bundled Qur'an offline (all 114 surah, lazy per file,
  // memoized after first load). Falls back to any cached surah if a bundled
  // file is unavailable.
  const matches = (detail: QuranSurahDetail) => {
    for (const a of detail.ayat) {
      if (
        a.teksIndonesia.toLowerCase().includes(qLower) ||
        a.teksLatin.toLowerCase().includes(qLower) ||
        a.teksArab.includes(q)
      ) {
        hits.push({
          surahNumber: detail.nomor,
          surahNameLatin: detail.namaLatin,
          surahArabic: detail.nama,
          ayahNumber: a.nomorAyat,
          teksArab: a.teksArab,
          teksLatin: a.teksLatin,
          teksIndonesia: a.teksIndonesia,
        });
        if (hits.length >= 50) return true;
      }
    }
    return false;
  };

  for (let batchStart = 1; batchStart <= 114; batchStart += 12) {
    const batch: number[] = [];
    for (let sNo = batchStart; sNo < Math.min(115, batchStart + 12); sNo++) {
      batch.push(sNo);
    }
    const details = await Promise.all(
      batch.map(async (sNo) => {
        const bundled = await loadBundledSurahDetail(sNo);
        if (bundled) return bundled;
        const cached = await readVersionedCache<QuranSurahDetail>(quranSurahCacheKey(sNo));
        return cached?.data ?? null;
      })
    );
    for (const detail of details) {
      if (detail && matches(detail)) return hits;
    }
  }

  return hits;
}

