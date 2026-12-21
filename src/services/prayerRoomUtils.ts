import type { AvatarFrameId } from '../components/profile/avatarFrames';
import type { AppLanguageCode } from '../data/languages';

export type PrayerCategoryId =
  | 'al-fatihah'
  | 'kesembuhan'
  | 'keselamatan'
  | 'hajat'
  | 'lainnya';

export type PrayerFilterCategory = 'all' | PrayerCategoryId;
export type PrayerReportReason = 'spam' | 'promosi' | 'tidak-pantas' | 'lainnya';

export const PRAYER_MAX_LENGTH = 350;
export const PRAYER_MIN_LENGTH = 8;
export const PRAYER_COMMENT_MAX_LENGTH = 240;
export const PRAYER_DAILY_LIMIT = 3;

export interface PrayerRequestItem {
  id: string;
  authorId: string;
  authorName: string;
  authorUsername?: string;
  authorPhotoUrl?: string;
  authorFrameId: AvatarFrameId;
  isVerified: boolean;
  isAnonymous: boolean;
  locationLabel?: string;
  category: PrayerCategoryId;
  content: string;
  amenCount: number;
  commentCount: number;
  status: 'active' | 'removed';
  dayKey: string;
  createdAtMs: number;
  updatedAtMs: number;
}

export const PRAYER_CATEGORY_META: ReadonlyArray<{
  id: PrayerCategoryId;
  labelId: string;
  labelEn: string;
}> = [
  { id: 'al-fatihah', labelId: 'Al-Fatihah', labelEn: 'Al-Fatihah' },
  { id: 'kesembuhan', labelId: 'Kesembuhan', labelEn: 'Healing' },
  { id: 'keselamatan', labelId: 'Keselamatan', labelEn: 'Safety' },
  { id: 'hajat', labelId: 'Hajat', labelEn: 'Intention' },
  { id: 'lainnya', labelId: 'Lainnya', labelEn: 'Others' },
];

export function getPrayerCategoryLabel(
  category: PrayerCategoryId,
  language: AppLanguageCode = 'ID'
): string {
  const found = PRAYER_CATEGORY_META.find((c) => c.id === category);
  if (!found) return language === 'EN' ? 'Others' : 'Lainnya';
  return language === 'EN' ? found.labelEn : found.labelId;
}

export function buildPrayerTemplate(
  category: PrayerCategoryId,
  language: AppLanguageCode = 'ID',
  ahliKuburName?: string
): string {
  const cleanName = ahliKuburName?.trim();
  const isEn = language === 'EN';

  if (category === 'al-fatihah') {
    if (isEn) {
      const target = cleanName || '[Name of deceased]';
      return `Kindly send Surah Al-Fatihah for the late ${target}. May Allah forgive their sins, widen their grave, and grant them the best place in Jannah. Aamiin.`;
    }
    const target = cleanName || '[Nama almarhum/almarhumah]';
    return `Mohon keikhlasannya untuk membacakan Surah Al-Fatihah bagi almarhum/almarhumah ${target}. Semoga diampuni segala khilafnya, dilapangkan kuburnya, dan ditempatkan di sisi terbaik Allah SWT. Aamiin.`;
  }

  if (category === 'kesembuhan') {
    return isEn
      ? 'Kindly pray for swift and complete recovery for my beloved family member who is currently unwell. May Allah remove the pain, grant strength, and bless them with lasting health. Aamiin.'
      : 'Mohon doa kesembuhan untuk keluarga/kerabat kami yang sedang diuji sakit. Semoga Allah SWT mengangkat penyakitnya, melapangkan hatinya, dan menganugerahkan kesehatan yang sempurna. Aamiin.';
  }

  if (category === 'keselamatan') {
    return isEn
      ? 'Kindly include us in your prayers for safety, protection, and peace during our journey and daily affairs. May Allah keep every step guarded under His mercy. Aamiin.'
      : 'Mohon doa keselamatan, perlindungan, dan kelancaran dalam perjalanan serta aktivitas kami sekeluarga. Semoga Allah SWT senantiasa menjaga setiap langkah dalam rahmat-Nya. Aamiin.';
  }

  if (category === 'hajat') {
    return isEn
      ? 'Kindly pray that Allah eases our good intentions, opens doors of blessed sustenance, and grants the very best outcome for our family. Aamiin.'
      : 'Mohon doanya agar segala hajat baik kami dimudahkan oleh Allah SWT, dibukakan pintu rezeki yang berkah, serta dikaruniai jalan keluar terbaik untuk keluarga. Aamiin.';
  }

  return isEn
    ? 'Kindly keep our family in your sincere prayers for serenity, steadfast faith, and endless blessings from Allah SWT. Aamiin.'
    : 'Mohon titip doa agar kami sekeluarga senantiasa diberikan ketenangan hati, keistiqamahan dalam beribadah, dan keberkahan dari Allah SWT. Aamiin.';
}

const URL_PATTERN =
  /(https?:\/\/|www\.|bit\.ly|wa\.me|t\.me|[a-z0-9-]+\.(com|net|org|id|co\.id|xyz|shop|store|site|info|link|biz|app|studio)(\/|\s|$))/i;
const PHONE_ID_PATTERN = /(\+62|628|08)[0-9\s\-().]{6,}/;
const PHONE_GENERIC_PATTERN = /[0-9][0-9\s\-().]{7,}[0-9]/;
const PROMO_SPAM_PATTERN =
  /\b(promo|diskon|jual|beli|rekening|transfer|pinjol|slot|gacor|judi|open\s*po|order\s*wa|hubungi\s*wa|ready\s*stock|murah\s*banget|cashback|bonus\s*daftar|whatsapp)\b/i;

export interface PrayerValidationResult {
  valid: boolean;
  reason?: 'empty' | 'too-short' | 'too-long' | 'url' | 'phone' | 'promo';
  message?: string;
}

export function validatePrayerContent(
  rawText: string,
  language: AppLanguageCode = 'ID',
  maxLength: number = PRAYER_MAX_LENGTH,
  minLength: number = PRAYER_MIN_LENGTH
): PrayerValidationResult {
  const isEn = language === 'EN';
  const text = rawText.trim();
  if (!text) {
    return {
      valid: false,
      reason: 'empty',
      message: isEn ? 'Please write your prayer first.' : 'Tuliskan isi doa terlebih dahulu.',
    };
  }
  if (text.length < minLength) {
    return {
      valid: false,
      reason: 'too-short',
      message: isEn
        ? `Minimum ${minLength} characters required.`
        : `Minimal ${minLength} karakter agar doa lebih jelas.`,
    };
  }
  if (text.length > maxLength) {
    return {
      valid: false,
      reason: 'too-long',
      message: isEn
        ? `Maximum ${maxLength} characters allowed.`
        : `Maksimal ${maxLength} karakter.`,
    };
  }
  if (URL_PATTERN.test(text)) {
    return {
      valid: false,
      reason: 'url',
      message: isEn
        ? 'Links or URLs are not permitted in Prayer Room.'
        : 'Tautan/URL tidak diperbolehkan di Ruang Doa.',
    };
  }
  if (PHONE_ID_PATTERN.test(text) || PHONE_GENERIC_PATTERN.test(text)) {
    return {
      valid: false,
      reason: 'phone',
      message: isEn
        ? 'Phone or WhatsApp numbers are not permitted for privacy.'
        : 'Nomor telepon/WhatsApp tidak diperbolehkan demi privasi.',
    };
  }
  if (PROMO_SPAM_PATTERN.test(text)) {
    return {
      valid: false,
      reason: 'promo',
      message: isEn
        ? 'Promotional or sales messages are not allowed in Prayer Room.'
        : 'Pesan promosi atau jualan tidak diperbolehkan di Ruang Doa.',
    };
  }
  return { valid: true };
}

export function buildPrayerShareText(
  item: PrayerRequestItem,
  language: AppLanguageCode = 'ID'
): string {
  const author = item.isAnonymous
    ? language === 'EN'
      ? 'A Servant of Allah'
      : 'Hamba Allah'
    : item.authorName;
  const cat = getPrayerCategoryLabel(item.category, language);
  const header =
    language === 'EN'
      ? `Prayer Request (${cat}) — ${author}`
      : `Titipan Doa (${cat}) — ${author}`;
  const footer =
    language === 'EN'
      ? 'Shared from NASHIRA Prayer Room — Your Islamic Companion'
      : 'Dibagikan dari Ruang Doa NASHIRA — Your Islamic Companion';
  return `${header}\n\n"${item.content}"\n\n— ${footer}`;
}
