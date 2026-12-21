import type { PrayerReactionType } from '../services/prayerRoomUtils';

export interface NashiraEmoticon {
  id: string;
  reactionType: PrayerReactionType;
  label: string;
  labelEn: string;
  isCore: boolean;
  replacesEmoji: string;
  description: string;
  webp96: string;
  webp256: string;
}

export const EMOTICON_PACK_ID = 'nashira-emoticons-3d-v1' as const;
export const EMOTICON_PACK_NAME = 'NASHIRA Reaksi 3D Glossy Clay' as const;

export const NASHIRA_EMOTICON_PACK: readonly NashiraEmoticon[] = [
  {
    id: '01-aamiin',
    reactionType: 'aamiin',
    label: 'Aamiin',
    labelEn: 'Aamiin',
    isCore: true,
    replacesEmoji: '🤲',
    description: 'Dua telapak tangan menengadah (reaksi utama Aamiin)',
    webp96: '/assets/emoticons/webp_96/01-aamiin.webp',
    webp256: '/assets/emoticons/webp_256/01-aamiin.webp',
  },
  {
    id: '02-doa',
    reactionType: 'doa',
    label: 'Doa',
    labelEn: 'Pray',
    isCore: true,
    replacesEmoji: '🙏',
    description: 'Kedua tangan terkatup berdoa (reaksi utama Doa)',
    webp96: '/assets/emoticons/webp_96/02-doa.webp',
    webp256: '/assets/emoticons/webp_256/02-doa.webp',
  },
  {
    id: '03-berkah',
    reactionType: 'berkah',
    label: 'Berkah',
    labelEn: 'Blessings',
    isCore: true,
    replacesEmoji: '😇',
    description: 'Wajah senyum halo cahaya berkah (reaksi utama Berkah)',
    webp96: '/assets/emoticons/webp_96/03-berkah.webp',
    webp256: '/assets/emoticons/webp_256/03-berkah.webp',
  },
  {
    id: '04-syukur-hati',
    reactionType: 'syukur',
    label: 'Syukur',
    labelEn: 'Grateful',
    isCore: false,
    replacesEmoji: '💚',
    description: 'Hati zamrud 3D glossy',
    webp96: '/assets/emoticons/webp_96/04-syukur-hati.webp',
    webp256: '/assets/emoticons/webp_256/04-syukur-hati.webp',
  },
  {
    id: '05-bulan-sabit',
    reactionType: 'masyaallah',
    label: 'Masya Allah',
    labelEn: 'MashaAllah',
    isCore: false,
    replacesEmoji: '🌙',
    description: 'Bulan sabit & bintang emas zamrud',
    webp96: '/assets/emoticons/webp_96/05-bulan-sabit.webp',
    webp256: '/assets/emoticons/webp_256/05-bulan-sabit.webp',
  },
  {
    id: '06-al-fatihah',
    reactionType: 'alfatihah',
    label: 'Al-Fatihah',
    labelEn: 'Al-Fatihah',
    isCore: false,
    replacesEmoji: '📖',
    description: 'Mushaf Al-Quran mini terbuka',
    webp96: '/assets/emoticons/webp_96/06-al-fatihah.webp',
    webp256: '/assets/emoticons/webp_256/06-al-fatihah.webp',
  },
  {
    id: '07-tasbih',
    reactionType: 'dzikir',
    label: 'Dzikir',
    labelEn: 'Dhikr',
    isCore: false,
    replacesEmoji: '📿',
    description: 'Untaian tasbih mutiara zamrud',
    webp96: '/assets/emoticons/webp_96/07-tasbih.webp',
    webp256: '/assets/emoticons/webp_256/07-tasbih.webp',
  },
  {
    id: '08-jempol',
    reactionType: 'mantap',
    label: 'Mantap',
    labelEn: 'Great',
    isCore: false,
    replacesEmoji: '👍',
    description: 'Jempol setuju / apresiasi',
    webp96: '/assets/emoticons/webp_96/08-jempol.webp',
    webp256: '/assets/emoticons/webp_256/08-jempol.webp',
  },
  {
    id: '09-lentera',
    reactionType: 'semangat',
    label: 'Semangat',
    labelEn: 'Stay Strong',
    isCore: false,
    replacesEmoji: '🏮',
    description: 'Lentera hangat cahaya semangat',
    webp96: '/assets/emoticons/webp_96/09-lentera.webp',
    webp256: '/assets/emoticons/webp_256/09-lentera.webp',
  },
  {
    id: '10-haru',
    reactionType: 'haru',
    label: 'Turut Berduka',
    labelEn: 'Condolences',
    isCore: false,
    replacesEmoji: '😢',
    description: 'Wajah haru empati / turut berduka',
    webp96: '/assets/emoticons/webp_96/10-haru.webp',
    webp256: '/assets/emoticons/webp_256/10-haru.webp',
  },
] as const;

export const CORE_REACTION_EMOTICONS: readonly NashiraEmoticon[] =
  NASHIRA_EMOTICON_PACK.filter((e) => e.isCore);

export const EXTENDED_REACTION_EMOTICONS: readonly NashiraEmoticon[] =
  NASHIRA_EMOTICON_PACK.filter((e) => !e.isCore);

const EMOTICON_BY_ID = new Map<string, NashiraEmoticon>(
  NASHIRA_EMOTICON_PACK.map((item) => [item.id, item])
);

const EMOTICON_BY_REACTION = new Map<PrayerReactionType, NashiraEmoticon>(
  NASHIRA_EMOTICON_PACK.map((item) => [item.reactionType, item])
);

const EMOTICON_TOKEN_PATTERN = /^\[emoticon:([0-9]{2}-[a-z0-9-]+)\]$/i;

export function getEmoticonById(id: string | null | undefined): NashiraEmoticon | null {
  if (!id) return null;
  return EMOTICON_BY_ID.get(id.trim().toLowerCase()) ?? null;
}

export function getEmoticonByReactionType(
  reactionType: PrayerReactionType
): NashiraEmoticon {
  return EMOTICON_BY_REACTION.get(reactionType) ?? NASHIRA_EMOTICON_PACK[0];
}

/**
 * Encodes an emoticon comment safely into the existing `content` string field so it
 * stays 100% compatible with live Firestore rules and older APK clients.
 */
export function encodeEmoticonComment(emoticonId: string): string {
  const valid = getEmoticonById(emoticonId);
  if (!valid) {
    throw new Error(`Unknown emoticon id: ${emoticonId}`);
  }
  return `[emoticon:${valid.id}]`;
}

export function parseEmoticonComment(content: string | null | undefined): NashiraEmoticon | null {
  if (!content) return null;
  const match = content.trim().match(EMOTICON_TOKEN_PATTERN);
  if (!match?.[1]) return null;
  return getEmoticonById(match[1]);
}
