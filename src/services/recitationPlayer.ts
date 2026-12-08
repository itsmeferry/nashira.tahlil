export type RecitationAudioMode = 'murottal' | 'speech' | 'timer';

export type QariId =
  | 'ar.alafasy'
  | 'ar.husary'
  | 'ar.husarymujawwad'
  | 'ar.minshawi'
  | 'ar.mahermuaiqly'
  | 'ar.hudhaify'
  | 'ar.ahmedajamy'
  | 'ar.abdulbasit'
  | 'ar.minshawimujawwad'
  | 'ar.azizalili'
  | 'ar.ghamadi'
  | 'ar.shuraym';

export interface QariOption {
  id: QariId;
  name: string;
  style: string;
  origin: string;
  everyAyahFolder: string;
  everyAyahMirrorFolder?: string;
  cdnBitrate?: 64 | 128;
  cdnSlug?: string;
  speechPitch?: number;
  speechRateBias?: number;
  isNuWeb?: boolean;
  isNuWebDefault?: boolean;
}

export const DEFAULT_QARI_ID: QariId = 'ar.alafasy';
export const NU_WEB_DEFAULT_QARI_ID: QariId = 'ar.husary';

export const QARI_OPTIONS: QariOption[] = [
  {
    id: 'ar.alafasy',
    name: 'Syekh Mishary Rashid Alafasy',
    style: 'Murattal Populer & Jernih',
    origin: 'Kuwait',
    everyAyahFolder: 'Alafasy_128kbps',
    everyAyahMirrorFolder: 'Alafasy_64kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.alafasy',
    speechPitch: 1.0,
    speechRateBias: 1.0,
    isNuWeb: true,
  },
  {
    id: 'ar.husary',
    name: 'Syekh Mahmoud Khalil Al-Husary',
    style: 'Murattal Klasik / Tartil Tajwid (Rekomendasi NU)',
    origin: 'Mesir',
    everyAyahFolder: 'Husary_128kbps',
    everyAyahMirrorFolder: 'Husary_64kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.husary',
    speechPitch: 0.94,
    speechRateBias: 0.94,
    isNuWeb: true,
    isNuWebDefault: true,
  },
  {
    id: 'ar.husarymujawwad',
    name: 'Syekh Al-Husary (Mujawwad)',
    style: 'Qira’ah Berirama Lambat & Mendalam',
    origin: 'Mesir',
    everyAyahFolder: 'Husary_128kbps_Mujawwad',
    cdnBitrate: 128,
    cdnSlug: 'ar.husarymujawwad',
    speechPitch: 0.9,
    speechRateBias: 0.88,
  },
  {
    id: 'ar.minshawi',
    name: 'Syekh Muhammad Siddiq Al-Minshawi',
    style: 'Qira’ah Klasik Penuh Penghayatan',
    origin: 'Mesir',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.minshawi',
    speechPitch: 0.96,
    speechRateBias: 0.96,
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'Syekh Maher Al-Muaiqly',
    style: 'Imam Masjidil Haram Makkah',
    origin: 'Arab Saudi',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
    everyAyahMirrorFolder: 'Maher_AlMuaiqly_64kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.mahermuaiqly',
    speechPitch: 1.02,
    speechRateBias: 1.02,
  },
  {
    id: 'ar.hudhaify',
    name: 'Syekh Ali bin Abdurrahman Al-Hudzaifi',
    style: 'Imam Masjid Nabawi Madinah',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Hudhaify_128kbps',
    everyAyahMirrorFolder: 'Hudhaify_64kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.hudhaify',
    speechPitch: 0.95,
    speechRateBias: 0.95,
    isNuWeb: true,
  },
  {
    id: 'ar.ahmedajamy',
    name: 'Syekh Ahmed ibn Ali Al-Ajmy',
    style: 'Murattal Haromain Merdu',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
    everyAyahMirrorFolder: 'Ahmed_ibn_Ali_al-Ajamy_64kbps_QuranExplorer.Com',
    cdnBitrate: 128,
    cdnSlug: 'ar.ahmedajamy',
    speechPitch: 1.04,
    speechRateBias: 1.0,
  },
  {
    id: 'ar.abdulbasit',
    name: 'Syekh Abdul Basit Abdush Shamad',
    style: 'Murattal Klasik Mesir',
    origin: 'Mesir',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    everyAyahMirrorFolder: 'Abdul_Basit_Murattal_64kbps',
    cdnBitrate: 64,
    cdnSlug: 'ar.abdulbasitmurattal',
    speechPitch: 0.93,
    speechRateBias: 0.95,
    isNuWeb: true,
  },
  {
    id: 'ar.minshawimujawwad',
    name: 'Syekh Al-Minshawi (Mujawwad)',
    style: 'Mujawwad Klasik Penuh Tajwid',
    origin: 'Mesir',
    everyAyahFolder: 'Minshawy_Mujawwad_192kbps',
    everyAyahMirrorFolder: 'Minshawy_Mujawwad_64kbps',
    cdnBitrate: 64,
    cdnSlug: 'ar.minshawimujawwad',
    speechPitch: 0.91,
    speechRateBias: 0.89,
    isNuWeb: true,
  },
  {
    id: 'ar.azizalili',
    name: 'Syekh Aziz Alili',
    style: 'Qira’ah Balkan / NU Online Web',
    origin: 'Bosnia',
    everyAyahFolder: 'Aziz_Alili_128kbps',
    everyAyahMirrorFolder: 'Aziz_Alili_128kbps',
    speechPitch: 0.98,
    speechRateBias: 0.98,
    isNuWeb: true,
  },
  {
    id: 'ar.ghamadi',
    name: 'Syekh Saad Al-Ghamidi',
    style: 'Murattal Halus & Tenang',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Ghamadi_40kbps',
    everyAyahMirrorFolder: 'Ghamadi_40kbps',
    speechPitch: 1.01,
    speechRateBias: 1.01,
    isNuWeb: true,
  },
  {
    id: 'ar.shuraym',
    name: 'Syekh Saud Asy-Syuraim',
    style: 'Imam Masjidil Haram Makkah',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Saood_ash-Shuraym_128kbps',
    everyAyahMirrorFolder: 'Saood_ash-Shuraym_64kbps',
    cdnBitrate: 64,
    cdnSlug: 'ar.saoodshuraym',
    speechPitch: 0.99,
    speechRateBias: 1.04,
    isNuWeb: true,
  },
];

export function resolveValidQariId(raw?: string | null): QariId {
  if (raw && QARI_OPTIONS.some((q) => q.id === raw)) {
    return raw as QariId;
  }
  return DEFAULT_QARI_ID;
}

export function getQariOption(qariId?: string | null): QariOption {
  const valid = resolveValidQariId(qariId);
  return QARI_OPTIONS.find((q) => q.id === valid) ?? QARI_OPTIONS[0];
}

export interface RecitationTrackItem {
  id: string;
  sequence: number;
  title: string;
  arabic: string | null;
  latin: string | null;
  lang: 'ar-SA' | 'id-ID';
  murottalUrl?: string | null;
}

export interface MurottalAudioTrack {
  primaryUrl: string;
  fallbackUrl: string;
}

/**
 * Exact standard Madinah Mushaf ayah counts for all 114 Surahs (total 6236 ayahs).
 */
const SURAH_AYAH_COUNTS_114 = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112,
  78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59,
  37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52,
  52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21,
  11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
] as const;

export function surahAyahToGlobalAyah(surah: number, ayah: number): number | null {
  if (surah < 1 || surah > 114) return null;
  const maxAyah = SURAH_AYAH_COUNTS_114[surah - 1];
  if (ayah < 1 || ayah > maxAyah) return null;
  let offset = 0;
  for (let i = 0; i < surah - 1; i++) {
    offset += SURAH_AYAH_COUNTS_114[i];
  }
  return offset + ayah;
}

export function globalAyahToSurahAyah(globalAyah: number): { surah: number; ayah: number } | null {
  if (globalAyah < 1 || globalAyah > 6236) return null;
  let rem = globalAyah;
  for (let i = 0; i < SURAH_AYAH_COUNTS_114.length; i++) {
    const count = SURAH_AYAH_COUNTS_114[i];
    if (rem <= count) {
      return { surah: i + 1, ayah: rem };
    }
    rem -= count;
  }
  return null;
}

function buildEveryAyahUrlFromFolder(folder: string, surah: number, ayah: number): string {
  const sss = String(surah).padStart(3, '0');
  const aaa = String(ayah).padStart(3, '0');
  return `https://everyayah.com/data/${folder}/${sss}${aaa}.mp3`;
}

function buildCdnIslamicAyahUrl(qariId: QariId, globalAyahNumber: number): string | null {
  const qari = getQariOption(qariId);
  if (!qari.cdnSlug) return null;
  const bitrate = qari.cdnBitrate ?? 128;
  return `https://cdn.islamic.network/quran/audio/${bitrate}/${qari.cdnSlug}/${globalAyahNumber}.mp3`;
}

function buildEveryAyahUrl(qariId: QariId, surah: number, ayah: number): string {
  return buildEveryAyahUrlFromFolder(getQariOption(qariId).everyAyahFolder, surah, ayah);
}

/**
 * Builds an exact Qari-matched primary + mirror MurottalAudioTrack for any (surah, ayah).
 * Guarantees fallback stays on the same Qari (never silently switches to a different reciter).
 */
export function buildMurottalTrackForSurahAyah(
  qariId: QariId | string | undefined | null,
  surah: number,
  ayah: number
): MurottalAudioTrack {
  const safeQari = resolveValidQariId(qariId);
  const qariOpt = getQariOption(safeQari);
  const primaryUrl = buildEveryAyahUrl(safeQari, surah, ayah);
  const globalAyah = surahAyahToGlobalAyah(surah, ayah);
  const cdnUrl = globalAyah ? buildCdnIslamicAyahUrl(safeQari, globalAyah) : null;
  if (cdnUrl) {
    return { primaryUrl, fallbackUrl: cdnUrl };
  }
  const mirrorUrl = qariOpt.everyAyahMirrorFolder
    ? buildEveryAyahUrlFromFolder(qariOpt.everyAyahMirrorFolder, surah, ayah)
    : primaryUrl;
  return {
    primaryUrl,
    fallbackUrl: mirrorUrl,
  };
}

function buildTrackForGlobalAyah(qariId: QariId, globalAyahNumber: number): MurottalAudioTrack {
  const mapped = globalAyahToSurahAyah(globalAyahNumber);
  const cdnUrl = buildCdnIslamicAyahUrl(qariId, globalAyahNumber);
  if (!mapped) {
    const safeCdn = cdnUrl ?? '';
    return { primaryUrl: safeCdn, fallbackUrl: safeCdn };
  }
  return buildMurottalTrackForSurahAyah(qariId, mapped.surah, mapped.ayah);
}

/**
 * Computes primary direct Quran ayah murottal URL for a reading item & selected Qira'ah/Qari.
 */
export function resolveMurottalAudioUrl(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  recordId: string,
  qariId: QariId = DEFAULT_QARI_ID
): string | null {
  const tracks = resolveMurottalTrackQueue(category, sequence, recordId, qariId);
  return tracks[0]?.primaryUrl ?? null;
}

/**
 * Computes ordered multi-ayah murottal track pairs (EveryAyah primary + Qari-matched mirror)
 * for Yasin & Quranic Tahlil sections (Ringkas, Lengkap, & Kustom) using the user's chosen Qari.
 */
export function resolveMurottalTrackQueue(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  recordId: string,
  qariId: QariId = DEFAULT_QARI_ID
): MurottalAudioTrack[] {
  const safeQari = resolveValidQariId(qariId);

  if (category === 'yasin' && sequence >= 1 && sequence <= 83) {
    return [buildTrackForGlobalAyah(safeQari, 3705 + sequence)];
  }

  if (category === 'tahlil') {
    const id = recordId || '';
    if (id.includes('tahlil_ringkas_003')) {
      // Ayat Kursi (QS. Al-Baqarah: 255 -> global 262)
      return [buildTrackForGlobalAyah(safeQari, 262)];
    }
    if (id.includes('tahlil_ringkas_007')) {
      // Doa Sapu Jagad (QS. Al-Baqarah: 201 -> global 208) + Al-Fatihah (1..7)
      return [208, 1, 2, 3, 4, 5, 6, 7].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_lengkap_ahzab56')) {
      // QS. Al-Ahzab: 56 -> global 3589
      return [buildTrackForGlobalAyah(safeQari, 3589)];
    }
    if (id.includes('tahlil_001') || id.includes('tahlil_012')) {
      return [1, 2, 3, 4, 5, 6, 7].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_002')) {
      const ayahs: number[] = [];
      for (let n = 6222; n <= 6236; n++) ayahs.push(n);
      return ayahs.map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_003_kursi') || id.includes('tahlil_003')) {
      return [8, 9, 10, 11, 12, 170, 262].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_004')) {
      return [291, 292, 293].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('cat_surat_yasin_pembuka')) {
      return [3706, 3707, 3708, 3709].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('cat_surat_waqiah')) {
      return [1, 2, 3]
        .map((a) => surahAyahToGlobalAyah(56, a))
        .filter((n): n is number => n !== null)
        .map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('cat_surat_mulk')) {
      const n = surahAyahToGlobalAyah(67, 1);
      return n ? [buildTrackForGlobalAyah(safeQari, n)] : [];
    }
    if (id.includes('cat_surat_insyirah')) {
      return [1, 2]
        .map((a) => surahAyahToGlobalAyah(94, a))
        .filter((n): n is number => n !== null)
        .map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('cat_doa_sapu_jagad')) {
      return [buildTrackForGlobalAyah(safeQari, 208)];
    }
  }

  if (category === 'doa') {
    const id = recordId || '';
    if (id.includes('doa_006')) {
      return [surahAyahToGlobalAyah(3, 8), 208]
        .filter((n): n is number => n !== null)
        .map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
  }

  return [];
}

/**
 * Legacy helper returning ordered primary audio URLs for a reading item.
 */
export function resolveMurottalAudioQueue(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  recordId: string,
  qariId: QariId = DEFAULT_QARI_ID
): string[] {
  return resolveMurottalTrackQueue(category, sequence, recordId, qariId).map((t) => t.primaryUrl);
}

let activeQariPreviewAudio: HTMLAudioElement | null = null;
let qariPreviewSession = 0;

export function stopQariPreview(): void {
  qariPreviewSession += 1;
  if (activeQariPreviewAudio) {
    try {
      activeQariPreviewAudio.onended = null;
      activeQariPreviewAudio.onerror = null;
      activeQariPreviewAudio.pause();
      activeQariPreviewAudio.removeAttribute('src');
    } catch {
      // Ignore cleanup errors
    }
    activeQariPreviewAudio = null;
  }
}

export async function previewQariVoice(
  qariId: QariId,
  onEnded?: () => void
): Promise<boolean> {
  stopQariPreview();
  const session = qariPreviewSession;
  const track = buildTrackForGlobalAyah(resolveValidQariId(qariId), 3706); // Yasin verse 1 sample
  const urls = [track.primaryUrl, track.fallbackUrl];

  if (typeof Audio === 'undefined') {
    onEnded?.();
    return false;
  }

  for (const url of urls) {
    if (qariPreviewSession !== session) return false;
    try {
      const audio = new Audio(url);
      activeQariPreviewAudio = audio;
      const started = await new Promise<boolean>((resolve) => {
        let settled = false;
        audio.onended = () => {
          if (qariPreviewSession !== session) return;
          stopQariPreview();
          onEnded?.();
        };
        audio.onerror = () => {
          if (!settled) {
            settled = true;
            resolve(false);
          }
        };
        const p = audio.play();
        if (p) {
          p.then(() => {
            if (!settled) {
              settled = true;
              resolve(true);
            }
          }).catch(() => {
            if (!settled) {
              settled = true;
              resolve(false);
            }
          });
        } else {
          settled = true;
          resolve(true);
        }
      });
      if (started) return true;
    } catch {
      // Try mirror
    }
  }

  if (qariPreviewSession === session) {
    onEnded?.();
  }
  return false;
}

/**
 * Maps any reading stage/verse to its thematic section category label
 * for the sticky Scroll-Spy header bar.
 */
export function getReadingSectionCategory(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  customSectionLabel?: string
): string {
  if (customSectionLabel) return customSectionLabel;
  if (category === 'yasin') {
    if (sequence <= 12) return 'Pembukaan & Sumpah Kenabian (Ayat 1–12)';
    if (sequence <= 32) return 'Kisah Penduduk Negeri Antakiyah (Ayat 13–32)';
    if (sequence <= 50) return 'Bukti Kekuasaan Allah di Alam Semesta (Ayat 33–50)';
    if (sequence <= 68) return 'Gambaran Surga & Hari Kebangkitan (Ayat 51–68)';
    return 'Penegasan Tauhid & Penutup (Ayat 69–83)';
  }
  if (category === 'tahlil') {
    if (sequence === 1) return 'Pembukaan & Hadiah Al-Fatihah';
    if (sequence <= 4) return 'Surat & Ayat Pilihan Al-Qur’an';
    if (sequence <= 8) return 'Istighfar & Dzikir Inti Tahlil';
    return 'Shalawat, Tasbih & Penutup Dzikir';
  }
  if (category === 'mc') {
    if (sequence <= 4) return 'Pembukaan & Susunan Acara';
    if (sequence <= 8) return 'Transisi Rangkaian Pembacaan';
    return 'Penutup & Ramah Tamah';
  }
  if (category === 'doa') {
    if (sequence <= 2) return 'Pembuka & Pengiriman Pahala';
    if (sequence <= 4) return 'Doa Khusus Ahli Kubur & Arwah';
    return 'Doa Keselamatan & Penutup Majelis';
  }
  return 'Bait Shalawat';
}

export function splitKaraokeWords(text: string | null | undefined): string[] {
  if (!text) return [];
  return text.trim().split(/\s+/).filter(Boolean);
}

/**
 * Estimates reasonable fallback recitation duration in milliseconds
 * when neither MP3 metadata nor speechSynthesis boundary duration is fixed upfront.
 */
export function estimateTrackDurationMs(item: RecitationTrackItem, rate: number): number {
  const arabicWords = splitKaraokeWords(item.arabic).length;
  const latinWords = splitKaraokeWords(item.latin).length;
  const wordCount = Math.max(arabicWords, Math.round(latinWords * 0.85), 6);
  const safeRate = Math.max(0.5, Math.min(2, rate));
  // Average ~460ms per Arabic/tahlil word at 1x pace, bounded cleanly
  return Math.max(2800, Math.round((wordCount * 460) / safeRate));
}

export function stopAllAudioPlayback(audioEl: HTMLAudioElement | null): void {
  if (audioEl) {
    try {
      audioEl.onplay = null;
      audioEl.onended = null;
      audioEl.onerror = null;
      audioEl.pause();
      audioEl.removeAttribute('src');
      audioEl.load();
    } catch {
      // Ignore cleanup failures
    }
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore speech cleanup failure
    }
  }
}

export function getQariSpeechProfile(qariId?: string | null): { pitch: number; rateBias: number } {
  const opt = getQariOption(qariId);
  return {
    pitch: opt.speechPitch ?? 1.0,
    rateBias: opt.speechRateBias ?? 1.0,
  };
}

export function selectPreferredVoice(
  langPrefix: 'ar' | 'id',
  qariId?: string | null
): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    const matched = voices.filter((v) => v.lang.toLowerCase().startsWith(langPrefix));
    if (matched.length > 0) {
      if (qariId) {
        const qIdx = QARI_OPTIONS.findIndex((q) => q.id === resolveValidQariId(qariId));
        return matched[(qIdx >= 0 ? qIdx : 0) % matched.length];
      }
      return matched[0];
    }
    return voices.find((v) => v.lang.toLowerCase().includes(langPrefix)) ?? null;
  } catch {
    return null;
  }
}

/**
 * Soft acoustic cadence chime when Web Speech API is unavailable (e.g., certain Android WebViews)
 * so guided Auto-Read always gives clear auditory cues at each verse/stage transition.
 */
export function playGuidedCadenceCue(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 528;
    const now = ctx.currentTime;
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
    window.setTimeout(() => {
      void ctx.close();
    }, 450);
  } catch {
    // Ignore audio context restriction
  }
}
