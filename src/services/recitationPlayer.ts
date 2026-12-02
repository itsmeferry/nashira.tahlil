export type RecitationAudioMode = 'murottal' | 'speech' | 'timer';

export interface RecitationTrackItem {
  id: string;
  sequence: number;
  title: string;
  arabic: string | null;
  latin: string | null;
  lang: 'ar-SA' | 'id-ID';
  murottalUrl?: string | null;
}

/**
 * Computes direct Quran ayah murottal URL (Sheikh Mishary Rashid Alafasy via Islamic Network CDN)
 * when online, with seamless fallback to offline Web Speech API + smooth timer karaoke.
 */
export function resolveMurottalAudioUrl(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  recordId: string
): string | null {
  if (category === 'yasin' && sequence >= 1 && sequence <= 83) {
    // Surah Ya-Sin is Surah 36; global ayah offset before 36:1 is 3705
    const globalAyahNumber = 3705 + sequence;
    return `https://cdn.islamic.network/quran/audio/128/ar.alafasy/${globalAyahNumber}.mp3`;
  }
  if (category === 'tahlil') {
    if (recordId === 'tahlil_003_kursi') {
      return 'https://cdn.islamic.network/quran/audio/128/ar.alafasy/262.mp3';
    }
  }
  return null;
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
