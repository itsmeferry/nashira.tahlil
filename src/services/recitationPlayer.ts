export type RecitationAudioMode = 'murottal' | 'speech' | 'timer';

export type QariId =
  | 'ar.alafasy'
  | 'ar.husary'
  | 'ar.husarymujawwad'
  | 'ar.minshawi'
  | 'ar.mahermuaiqly'
  | 'ar.hudhaify'
  | 'ar.ahmedajamy';

export interface QariOption {
  id: QariId;
  name: string;
  style: string;
  origin: string;
  everyAyahFolder: string;
}

export const DEFAULT_QARI_ID: QariId = 'ar.alafasy';

export const QARI_OPTIONS: QariOption[] = [
  {
    id: 'ar.alafasy',
    name: 'Syekh Mishary Rashid Alafasy',
    style: 'Murattal Populer & Jernih',
    origin: 'Kuwait',
    everyAyahFolder: 'Alafasy_128kbps',
  },
  {
    id: 'ar.husary',
    name: 'Syekh Mahmoud Khalil Al-Husary',
    style: 'Murattal Klasik / Tartil Tajwid',
    origin: 'Mesir',
    everyAyahFolder: 'Husary_128kbps',
  },
  {
    id: 'ar.husarymujawwad',
    name: 'Syekh Al-Husary (Mujawwad)',
    style: 'Qira’ah Berirama Lambat & Mendalam',
    origin: 'Mesir',
    everyAyahFolder: 'Husary_128kbps_Mujawwad',
  },
  {
    id: 'ar.minshawi',
    name: 'Syekh Muhammad Siddiq Al-Minshawi',
    style: 'Qira’ah Klasik Penuh Penghayatan',
    origin: 'Mesir',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'Syekh Maher Al-Muaiqly',
    style: 'Imam Masjidil Haram Makkah',
    origin: 'Arab Saudi',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
  },
  {
    id: 'ar.hudhaify',
    name: 'Syekh Ali Al-Hudhaify',
    style: 'Imam Masjid Nabawi Madinah',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Hudhaify_128kbps',
  },
  {
    id: 'ar.ahmedajamy',
    name: 'Syekh Ahmed ibn Ali Al-Ajmy',
    style: 'Murattal Haromain Merdu',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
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

function buildCdnIslamicAyahUrl(qariId: QariId, globalAyahNumber: number): string {
  return `https://cdn.islamic.network/quran/audio/128/${qariId}/${globalAyahNumber}.mp3`;
}

function buildEveryAyahUrl(qariId: QariId, surah: number, ayah: number): string {
  const folder = getQariOption(qariId).everyAyahFolder;
  const sss = String(surah).padStart(3, '0');
  const aaa = String(ayah).padStart(3, '0');
  return `https://everyayah.com/data/${folder}/${sss}${aaa}.mp3`;
}

/**
 * Maps global Quran ayah numbers used in Yasin & Tahlil to (surah, ayahInSurah)
 * so every Qari has true 128kbps EveryAyah primary + Islamic Network fallback.
 */
function globalAyahToSurahAyah(globalAyah: number): { surah: number; ayah: number } | null {
  if (globalAyah >= 1 && globalAyah <= 7) {
    return { surah: 1, ayah: globalAyah };
  }
  if (globalAyah >= 8 && globalAyah <= 293) {
    return { surah: 2, ayah: globalAyah - 7 };
  }
  if (globalAyah >= 3706 && globalAyah <= 3788) {
    return { surah: 36, ayah: globalAyah - 3705 };
  }
  if (globalAyah >= 6222 && globalAyah <= 6225) {
    return { surah: 112, ayah: globalAyah - 6221 };
  }
  if (globalAyah >= 6226 && globalAyah <= 6230) {
    return { surah: 113, ayah: globalAyah - 6225 };
  }
  if (globalAyah >= 6231 && globalAyah <= 6236) {
    return { surah: 114, ayah: globalAyah - 6230 };
  }
  return null;
}

function buildTrackForGlobalAyah(qariId: QariId, globalAyahNumber: number): MurottalAudioTrack {
  const mapped = globalAyahToSurahAyah(globalAyahNumber);
  const cdnUrl = buildCdnIslamicAyahUrl(qariId, globalAyahNumber);
  if (!mapped) {
    return { primaryUrl: cdnUrl, fallbackUrl: cdnUrl };
  }
  const everyAyahUrl = buildEveryAyahUrl(qariId, mapped.surah, mapped.ayah);
  return {
    primaryUrl: everyAyahUrl,
    fallbackUrl: cdnUrl,
  };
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
 * Computes ordered multi-ayah murottal track pairs (EveryAyah primary + Islamic Network fallback)
 * for Yasin & Quranic Tahlil sections using the exact Qari selected by the user.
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
    if (recordId === 'tahlil_001' || recordId === 'tahlil_012') {
      return [1, 2, 3, 4, 5, 6, 7].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (recordId === 'tahlil_002') {
      const ayahs: number[] = [];
      for (let n = 6222; n <= 6236; n++) ayahs.push(n);
      return ayahs.map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (recordId === 'tahlil_003' || recordId === 'tahlil_003_kursi') {
      return [8, 9, 10, 11, 12, 170, 262].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (recordId === 'tahlil_004') {
      return [291, 292, 293].map((n) => buildTrackForGlobalAyah(safeQari, n));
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

export function selectPreferredVoice(langPrefix: 'ar' | 'id'): SpeechSynthesisVoice | null {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return null;
  try {
    const voices = window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;
    return (
      voices.find((v) => v.lang.toLowerCase().startsWith(langPrefix)) ??
      voices.find((v) => v.lang.toLowerCase().includes(langPrefix)) ??
      null
    );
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
