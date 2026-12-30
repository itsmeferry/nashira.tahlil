import type { QuranTranslationLanguage } from '../../../shared/domain/models';

/**
 * Pure QuranView helpers extracted from QuranView (audit tahap 14 giant-file
 * split). No behavior change: same constants and render helpers.
 */

export type QuranIndexTab = 'surah' | 'juz' | 'amma';

export const SURAT_PILIHAN_QUICK = [
  {
    nomor: 18,
    name: 'Al-Kahfi',
    arabic: 'الكهف',
    meta: '110 Ayat · Makkiyah',
  },
  {
    nomor: 55,
    name: 'Ar-Rahman',
    arabic: 'الرحمن',
    meta: '78 Ayat · Madaniyah',
  },
  {
    nomor: 56,
    name: "Al-Waqi'ah",
    arabic: 'الواقعة',
    meta: '96 Ayat · Makkiyah',
  },
  {
    nomor: 67,
    name: 'Al-Mulk',
    arabic: 'الملك',
    meta: '30 Ayat · Makkiyah',
  },
  {
    nomor: 44,
    name: 'Ad-Dukhan',
    arabic: 'الدخان',
    meta: '59 Ayat · Makkiyah',
  },
  {
    nomor: 31,
    name: 'Luqman',
    arabic: 'لقمان',
    meta: '34 Ayat · Makkiyah',
  },
  {
    nomor: 12,
    name: 'Yusuf',
    arabic: 'يوسف',
    meta: '111 Ayat · Makkiyah',
  },
  {
    nomor: 19,
    name: 'Maryam',
    arabic: 'مريم',
    meta: '98 Ayat · Makkiyah',
  },
  {
    nomor: 94,
    name: 'Al-Insyirah',
    arabic: 'الشرح',
    meta: '8 Ayat · Makkiyah',
  },
] as const;

export const QURAN_LANG_OPTIONS: { code: QuranTranslationLanguage; label: string }[] = [
  { code: 'ID', label: 'Indonesia (Kemenag)' },
  { code: 'EN', label: 'English (Sahih)' },
  { code: 'MY', label: 'Melayu (Basmeih)' },
  { code: 'FR', label: 'Français' },
  { code: 'DE', label: 'Deutsch' },
  { code: 'TR', label: 'Türkçe' },
];


/**
 * Colorizes subtle Arabic tajwid hints (Allah/shaddah/tanwin/madd) when Tajwid toggle is ON,
 * keeping harakat contiguous inside Arabic runs.
 */
export function renderTajwidArabic(text: string, tajwidEnabled: boolean, isyaratMode: boolean) {
  if (!tajwidEnabled && !isyaratMode) return text;
  if (!tajwidEnabled && isyaratMode) {
    return `${text}  ۝`;
  }
  const tokens = text.split(/(\s+)/);
  return tokens.map((tok, i) => {
    if (/^\s+$/.test(tok)) return tok;
    // Madd wajib/jaiz marker (madda above) or Allah lam jalalah
    if (tok.includes('ٰ') || tok.includes('ٓ') || tok.includes('اللّٰ')) {
      return (
        <span key={i} style={{ color: '#0e7490' }}>
          {tok}
        </span>
      );
    }
    // Ghunnah / Qalqalah letters with shaddah/sukun
    if (tok.includes('نّ') || tok.includes('مّ')) {
      return (
        <span key={i} style={{ color: '#b45309' }}>
          {tok}
        </span>
      );
    }
    if (tok.includes('ْ') && /[قطبجد]ْ/.test(tok)) {
      return (
        <span key={i} style={{ color: '#047857' }}>
          {tok}
        </span>
      );
    }
    return tok;
  });
}

export function renderHighlightedVerseText(text: string, ratio: number, isArabic = false) {
  const tokens = text.split(/(\s+)/);
  let total = 0;
  for (const tok of tokens) {
    if (tok && !/^\s+$/.test(tok)) total += 1;
  }
  const activeWordIdx =
    total > 0
      ? Math.min(total - 1, Math.max(0, Math.floor(Math.min(0.9999, ratio) * total)))
      : -1;
  let cursor = 0;
  return tokens.map((tok, idx) => {
    if (!tok || /^\s+$/.test(tok)) return tok;
    const wIdx = cursor++;
    if (wIdx === activeWordIdx) {
      return (
        <span
          key={idx}
          style={{
            color: 'var(--nashira-primary)',
            backgroundColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.22)',
            boxShadow: '0 0 0 2px rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.22)',
            borderRadius: '4px',
            fontWeight: isArabic ? undefined : 700,
          }}
        >
          {tok}
        </span>
      );
    }
    if (wIdx < activeWordIdx) {
      return (
        <span key={idx} style={{ color: isArabic ? 'var(--nashira-primary)' : undefined }}>
          {tok}
        </span>
      );
    }
    return (
      <span key={idx} style={{ opacity: 0.6 }}>
        {tok}
      </span>
    );
  });
}

