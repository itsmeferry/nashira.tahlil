export type StickerCategory = 'doa' | 'salam' | 'dzikir' | 'majelis' | 'takziah' | 'dukungan';

export interface SantriSticker {
  id: string;
  label: string;
  category: StickerCategory;
  webp256: string;
}

export const STICKER_PACK_ID = 'nashira-santri-3d-v1' as const;
export const STICKER_PACK_NAME = 'NASHIRA Santri 3D Clay' as const;

export const SANTRI_STICKER_PACK: readonly SantriSticker[] = [
  { id: '01-aamiin', label: 'Aamiin', category: 'doa', webp256: '/assets/stickers/01-aamiin.webp' },
  { id: '02-assalamualaikum', label: "Assalamu'alaikum", category: 'salam', webp256: '/assets/stickers/02-assalamualaikum.webp' },
  { id: '03-barakallah', label: 'Barakallah', category: 'doa', webp256: '/assets/stickers/03-barakallah.webp' },
  { id: '04-alhamdulillah', label: 'Alhamdulillah', category: 'dzikir', webp256: '/assets/stickers/04-alhamdulillah.webp' },
  { id: '05-al-fatihah', label: 'Al-Fatihah', category: 'doa', webp256: '/assets/stickers/05-al-fatihah.webp' },
  { id: '06-jazakallahu-khairan', label: 'Jazakallahu Khairan', category: 'salam', webp256: '/assets/stickers/06-jazakallahu-khairan.webp' },
  { id: '07-syafakallah', label: 'Syafakallah', category: 'doa', webp256: '/assets/stickers/07-syafakallah.webp' },
  { id: '08-otw-tahlil', label: 'Otw Tahlil', category: 'majelis', webp256: '/assets/stickers/08-otw-tahlil.webp' },
  { id: '09-masya-allah', label: 'Masya Allah', category: 'dzikir', webp256: '/assets/stickers/09-masya-allah.webp' },
  { id: '10-bismillah', label: 'Bismillah', category: 'dzikir', webp256: '/assets/stickers/10-bismillah.webp' },
  { id: '11-subhanallah', label: 'Subhanallah', category: 'dzikir', webp256: '/assets/stickers/11-subhanallah.webp' },
  { id: '12-inna-lillahi', label: 'Inna Lillahi', category: 'takziah', webp256: '/assets/stickers/12-inna-lillahi.webp' },
  { id: '13-jumat-berkah', label: 'Jumat Berkah', category: 'salam', webp256: '/assets/stickers/13-jumat-berkah.webp' },
  { id: '14-titip-doa', label: 'Titip Doa', category: 'doa', webp256: '/assets/stickers/14-titip-doa.webp' },
  { id: '15-ngopi-dulu', label: 'Ngopi Dulu', category: 'majelis', webp256: '/assets/stickers/15-ngopi-dulu.webp' },
  { id: '16-waktunya-ngaji', label: 'Waktunya Ngaji', category: 'majelis', webp256: '/assets/stickers/16-waktunya-ngaji.webp' },
  { id: '17-istighfar-yuk', label: 'Istighfar Yuk', category: 'dzikir', webp256: '/assets/stickers/17-istighfar-yuk.webp' },
  { id: '18-sabar-ya', label: 'Sabar Ya', category: 'dukungan', webp256: '/assets/stickers/18-sabar-ya.webp' },
  { id: '19-selamat-istirahat', label: 'Selamat Istirahat', category: 'salam', webp256: '/assets/stickers/19-selamat-istirahat.webp' },
] as const;

const STICKER_MAP = new Map<string, SantriSticker>(
  SANTRI_STICKER_PACK.map((item) => [item.id, item])
);

const STICKER_TOKEN_PATTERN = /^\[stiker:([0-9]{2}-[a-z0-9-]+)\]$/i;

export function getStickerById(id: string | null | undefined): SantriSticker | null {
  if (!id) return null;
  return STICKER_MAP.get(id.trim().toLowerCase()) ?? null;
}

/**
 * Encodes a sticker comment safely into the existing `content` string field so it
 * remains 100% compatible with live Firestore rules and older APK clients.
 */
export function encodeStickerComment(stickerId: string): string {
  const valid = getStickerById(stickerId);
  if (!valid) {
    throw new Error(`Unknown sticker id: ${stickerId}`);
  }
  return `[stiker:${valid.id}]`;
}

export function parseStickerComment(content: string | null | undefined): SantriSticker | null {
  if (!content) return null;
  const match = content.trim().match(STICKER_TOKEN_PATTERN);
  if (!match?.[1]) return null;
  return getStickerById(match[1]);
}
