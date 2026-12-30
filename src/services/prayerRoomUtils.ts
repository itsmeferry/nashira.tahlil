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
export const PRAYER_PAGE_SIZE = 10;
export const DEVELOPER_WHITELIST_USERNAME = 'itsmefsw';
export const DEVELOPER_WHITELIST_EMAIL = 'fsurya1992@gmail.com';

export type CorePrayerReactionType = 'aamiin' | 'doa' | 'berkah';
export type ExtendedPrayerReactionType =
  | 'syukur'
  | 'masyaallah'
  | 'alfatihah'
  | 'dzikir'
  | 'mantap'
  | 'semangat'
  | 'haru';
export type PrayerReactionType = CorePrayerReactionType | ExtendedPrayerReactionType;
export type PrayerReactionCounts = Record<CorePrayerReactionType, number> &
  Partial<Record<ExtendedPrayerReactionType, number>>;

export interface PrayerReactionMetaItem {
  id: PrayerReactionType;
  emoji: string;
  labelId: string;
  labelEn: string;
  isCore: boolean;
  webp96: string;
  webp256: string;
}

export const PRAYER_REACTION_META: ReadonlyArray<PrayerReactionMetaItem> = [
  {
    id: 'aamiin',
    emoji: '🤲',
    labelId: 'Aamiin',
    labelEn: 'Ameen',
    isCore: true,
    webp96: '/assets/emoticons/webp_96/01-aamiin.webp',
    webp256: '/assets/emoticons/webp_256/01-aamiin.webp',
  },
  {
    id: 'doa',
    emoji: '🙏',
    labelId: 'Doa',
    labelEn: 'Pray',
    isCore: true,
    webp96: '/assets/emoticons/webp_96/02-doa.webp',
    webp256: '/assets/emoticons/webp_256/02-doa.webp',
  },
  {
    id: 'berkah',
    emoji: '😇',
    labelId: 'Berkah',
    labelEn: 'Blessed',
    isCore: true,
    webp96: '/assets/emoticons/webp_96/03-berkah.webp',
    webp256: '/assets/emoticons/webp_256/03-berkah.webp',
  },
  {
    id: 'syukur',
    emoji: '💚',
    labelId: 'Syukur',
    labelEn: 'Grateful',
    isCore: false,
    webp96: '/assets/emoticons/webp_96/04-syukur-hati.webp',
    webp256: '/assets/emoticons/webp_256/04-syukur-hati.webp',
  },
  {
    id: 'masyaallah',
    emoji: '🌙',
    labelId: 'Masya Allah',
    labelEn: 'MashaAllah',
    isCore: false,
    webp96: '/assets/emoticons/webp_96/05-bulan-sabit.webp',
    webp256: '/assets/emoticons/webp_256/05-bulan-sabit.webp',
  },
  {
    id: 'alfatihah',
    emoji: '📖',
    labelId: 'Al-Fatihah',
    labelEn: 'Al-Fatihah',
    isCore: false,
    webp96: '/assets/emoticons/webp_96/06-al-fatihah.webp',
    webp256: '/assets/emoticons/webp_256/06-al-fatihah.webp',
  },
  {
    id: 'dzikir',
    emoji: '📿',
    labelId: 'Dzikir',
    labelEn: 'Dhikr',
    isCore: false,
    webp96: '/assets/emoticons/webp_96/07-tasbih.webp',
    webp256: '/assets/emoticons/webp_256/07-tasbih.webp',
  },
  {
    id: 'mantap',
    emoji: '👍',
    labelId: 'Mantap',
    labelEn: 'Great',
    isCore: false,
    webp96: '/assets/emoticons/webp_96/08-jempol.webp',
    webp256: '/assets/emoticons/webp_256/08-jempol.webp',
  },
  {
    id: 'semangat',
    emoji: '🏮',
    labelId: 'Semangat',
    labelEn: 'Stay Strong',
    isCore: false,
    webp96: '/assets/emoticons/webp_96/09-lentera.webp',
    webp256: '/assets/emoticons/webp_256/09-lentera.webp',
  },
  {
    id: 'haru',
    emoji: '😢',
    labelId: 'Turut Berduka',
    labelEn: 'Condolences',
    isCore: false,
    webp96: '/assets/emoticons/webp_96/10-haru.webp',
    webp256: '/assets/emoticons/webp_256/10-haru.webp',
  },
];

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
  deceasedName?: string;
  content: string;
  amenCount: number;
  reactionCounts?: PrayerReactionCounts;
  commentCount: number;
  status: 'active' | 'removed';
  dayKey: string;
  createdAtMs: number;
  updatedAtMs: number;
  isSeed?: boolean;
  isDummy?: boolean;
  seedSource?: string;
}

export function isDeveloperPrayerAccount(input?: {
  username?: string | null;
  email?: string | null;
  emailVerified?: boolean | null;
} | null): boolean {
  if (!input) return false;
  const cleanUser = (input.username ?? '').trim().replace(/^@+/, '').toLowerCase();
  const cleanEmail = (input.email ?? '').trim().toLowerCase();
  if (cleanUser === DEVELOPER_WHITELIST_USERNAME) return true;
  if (cleanEmail === DEVELOPER_WHITELIST_EMAIL && input.emailVerified !== false) return true;
  return false;
}

/**
 * Auto-detects Almarhum vs Almarhumah using `bin`/`binti` tokens or optional gender/relation metadata.
 */
export function detectDeceasedHonorific(
  rawName: string,
  options?: {
    relasiBin?: 'bin' | 'binti' | string;
    gender?: string;
    language?: AppLanguageCode;
  }
): string {
  const isEn = options?.language === 'EN';
  const rel = (options?.relasiBin ?? '').trim().toLowerCase();
  const gen = (options?.gender ?? '').trim().toLowerCase();
  const text = rawName.trim();

  if (/\bbinti\b/i.test(text) || rel === 'binti' || gen === 'perempuan' || gen === 'female' || gen === 'p') {
    return isEn ? 'the late' : 'Almarhumah';
  }
  if (/\bbin\b/i.test(text) || rel === 'bin' || gen === 'laki-laki' || gen === 'male' || gen === 'l') {
    return isEn ? 'the late' : 'Almarhum';
  }
  return isEn ? 'the late' : 'Almarhum/Almarhumah';
}

export function formatDeceasedWithHonorific(
  rawName: string,
  options?: {
    relasiBin?: 'bin' | 'binti' | string;
    gender?: string;
    language?: AppLanguageCode;
  }
): string {
  const cleaned = rawName
    .trim()
    .replace(/^(almarhumah|almarhum\/almarhumah|almarhum|alm\.?|the late)\s+/i, '')
    .trim();
  if (!cleaned) return '';
  const honorific = detectDeceasedHonorific(cleaned, options);
  return `${honorific} ${cleaned}`;
}

export function extractDeceasedNameFromPrayer(
  item: Pick<PrayerRequestItem, 'category' | 'deceasedName' | 'content'>
): string | null {
  if (item.category !== 'al-fatihah') return null;
  if (item.deceasedName && item.deceasedName.trim()) {
    return item.deceasedName.trim();
  }
  // Fallback extraction from natural template text for legacy Firestore docs
  const matchId = item.content.match(
    /(?:bagi|untuk)\s+((?:Almarhumah|Almarhum\/Almarhumah|Almarhum)\s+[^.,\n]{3,90}?)(?:\.|\s+Semoga|\s+dalam\s+peringatan|,|$)/i
  );
  if (matchId?.[1]) return matchId[1].trim();
  const matchEn = item.content.match(
    /for\s+(the late\s+[^.,\n]{3,90}?)(?:\.|\s+May\s+Allah|,|$)/i
  );
  if (matchEn?.[1]) return matchEn[1].trim();
  return null;
}

/**
 * One shared timeline: real prayers and the daily seed prayers interleaved
 * strictly by entry time, latest on top. A brand-new real prayer lands at
 * its own timestamp position, seed posts enter at their scheduled slot, and
 * seed posts scheduled in the future are not shown yet.
 */
export function mergePrayersWithSeeds(
  realPrayers: ReadonlyArray<PrayerRequestItem>,
  seedPrayers: ReadonlyArray<PrayerRequestItem>,
  nowMs: number = Date.now()
): PrayerRequestItem[] {
  const seen = new Set<string>();
  const timeline: PrayerRequestItem[] = [
    ...realPrayers,
    ...seedPrayers
      .filter((seed) => seed.createdAtMs <= nowMs)
      .map((seed) => ({ ...seed, isSeed: true })),
  ].sort((a, b) => b.createdAtMs - a.createdAtMs);
  const out: PrayerRequestItem[] = [];
  for (const item of timeline) {
    if (seen.has(item.id)) continue;
    seen.add(item.id);
    out.push(item);
  }
  return out;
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
  ahliKuburName?: string,
  meta?: { relasiBin?: 'bin' | 'binti' | string; gender?: string }
): string {
  const cleanName = ahliKuburName?.trim();
  const isEn = language === 'EN';

  if (category === 'al-fatihah') {
    if (isEn) {
      const target = cleanName
        ? formatDeceasedWithHonorific(cleanName, { ...meta, language: 'EN' })
        : 'the late [Name of deceased]';
      return `Kindly send Surah Al-Fatihah for ${target}. May Allah forgive their sins, widen their grave, and grant them the best place in Jannah. Aamiin.`;
    }
    const target = cleanName
      ? formatDeceasedWithHonorific(cleanName, { ...meta, language: 'ID' })
      : 'Almarhum/Almarhumah [Nama]';
    return `Mohon keikhlasannya untuk membacakan Surah Al-Fatihah bagi ${target}. Semoga diampuni segala khilafnya, dilapangkan kuburnya, dan ditempatkan di sisi terbaik Allah SWT. Aamiin.`;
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

export const COMMENT_GROUP_WINDOW_MS = 5 * 60 * 1000; // 5 minutes
export const MAX_VISIBLE_POST_REACTIONS = 3;

export interface GroupedCommentEntry<T extends { authorId: string; createdAtMs: number }> {
  comment: T;
  isGroupStart: boolean;
  isGroupEnd: boolean;
  isSingleInGroup: boolean;
  startsNewDay: boolean;
}

/**
 * Groups consecutive comments from the same author sent within `windowMs` on the same local day.
 * Preserves the original message order and timestamp semantics.
 */
export function groupConsecutiveComments<T extends { authorId: string; createdAtMs: number }>(
  comments: ReadonlyArray<T>,
  windowMs: number = COMMENT_GROUP_WINDOW_MS
): GroupedCommentEntry<T>[] {
  if (comments.length === 0) return [];
  const entries: GroupedCommentEntry<T>[] = [];
  for (let i = 0; i < comments.length; i += 1) {
    const curr = comments[i];
    const prev = i > 0 ? comments[i - 1] : null;
    const sameAuthor = Boolean(prev && prev.authorId === curr.authorId);
    const sameDay = Boolean(
      prev && new Date(prev.createdAtMs).toDateString() === new Date(curr.createdAtMs).toDateString()
    );
    const withinWindow = Boolean(
      prev && Math.abs(curr.createdAtMs - prev.createdAtMs) <= windowMs
    );
    const isGroupStart = !prev || !sameAuthor || !sameDay || !withinWindow;
    const startsNewDay = Boolean(prev && !sameDay);
    entries.push({
      comment: curr,
      isGroupStart,
      isGroupEnd: true,
      isSingleInGroup: isGroupStart,
      startsNewDay,
    });
    if (!isGroupStart && i > 0) {
      entries[i - 1].isGroupEnd = false;
      entries[i - 1].isSingleInGroup = false;
      entries[i].isSingleInGroup = false;
    }
  }
  return entries;
}

export interface TopPostReactionsResult {
  visible: Array<{ meta: PrayerReactionMetaItem; count: number }>;
  overflowCount: number;
  overflowTypes: number;
  totalCount: number;
}

/**
 * Returns at most `maxVisible` (default 3) reaction types with count > 0, sorted descending
 * by count while preserving `PRAYER_REACTION_META` order on ties. If the current user's active
 * reaction has count > 0 and falls outside the top 3, it replaces the last visible slot so the
 * user always sees their own reaction directly on the post.
 */
export function selectTopPostReactions(
  counts: PrayerReactionCounts,
  userActiveReaction?: PrayerReactionType | null,
  maxVisible: number = MAX_VISIBLE_POST_REACTIONS
): TopPostReactionsResult {
  const nonZero = PRAYER_REACTION_META.map((meta, idx) => ({
    meta,
    count: Math.max(0, counts[meta.id] ?? 0),
    idx,
  })).filter((item) => item.count > 0);

  const totalCount = nonZero.reduce((sum, item) => sum + item.count, 0);
  if (nonZero.length === 0 || maxVisible <= 0) {
    return {
      visible: [],
      overflowCount: 0,
      overflowTypes: 0,
      totalCount,
    };
  }

  nonZero.sort((a, b) => (b.count !== a.count ? b.count - a.count : a.idx - b.idx));

  const chosen = nonZero.slice(0, maxVisible);
  if (
    userActiveReaction &&
    !chosen.some((item) => item.meta.id === userActiveReaction)
  ) {
    const activeEntry = nonZero.find((item) => item.meta.id === userActiveReaction);
    if (activeEntry) {
      chosen[chosen.length - 1] = activeEntry;
    }
  }

  const chosenIds = new Set(chosen.map((item) => item.meta.id));
  const overflowItems = nonZero.filter((item) => !chosenIds.has(item.meta.id));
  const overflowCount = overflowItems.reduce((sum, item) => sum + item.count, 0);

  return {
    visible: chosen.map(({ meta, count }) => ({ meta, count })),
    overflowCount,
    overflowTypes: overflowItems.length,
    totalCount,
  };
}
