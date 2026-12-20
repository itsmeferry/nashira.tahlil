import type { AvatarFrameStats } from '../../services/frameProgressService';

export type AvatarFrameId =
  | 'none'
  | 'emerald-minimal'
  | 'verified-seal'
  | 'cahaya-tilawah'
  | 'istiqomah-dzikir'
  | 'khatam-majelis';

export interface AvatarFrameDefinition {
  id: AvatarFrameId;
  label: string;
  description: string;
  requirementLabel: string;
  alwaysUnlocked?: boolean;
}

export interface AvatarFrameUnlockState {
  unlocked: boolean;
  progressLabel: string;
  progressPercent: number;
}

export const AVATAR_FRAME_CATALOG: readonly AvatarFrameDefinition[] = [
  {
    id: 'none',
    label: 'Tanpa Bingkai',
    description: 'Polos bersih',
    requirementLabel: 'Terbuka',
    alwaysUnlocked: true,
  },
  {
    id: 'emerald-minimal',
    label: 'Emerald Minimal',
    description: 'Cincin tipis gradien hijau khas NASHIRA',
    requirementLabel: 'Terbuka',
    alwaysUnlocked: true,
  },
  {
    id: 'verified-seal',
    label: 'Bingkai Verified',
    description: 'Segel bintang 8 sudut (Rub el Hizb) emerald-mint',
    requirementLabel: 'Progress Verified 100%',
  },
  {
    id: 'cahaya-tilawah',
    label: 'Cahaya Tilawah',
    description: 'Aksen lengkungan mihrab bernuansa emas lembut',
    requirementLabel: 'Min. 7 sesi bacaan Qur’an / Yasin / Tahlil',
  },
  {
    id: 'istiqomah-dzikir',
    label: 'Istiqomah Dzikir',
    description: 'Cincin geometris Islami perak-emerald',
    requirementLabel: 'Streak dzikir/tasbih 7 hari berturut-turut',
  },
  {
    id: 'khatam-majelis',
    label: 'Khatam & Majelis',
    description: 'Rub el Hizb ganda emerald-emas eksklusif',
    requirementLabel: 'Aktif di 1 Ruang Majelis atau 1 target khatam',
  },
] as const;

export function isValidAvatarFrameId(value: unknown): value is AvatarFrameId {
  return (
    typeof value === 'string' && AVATAR_FRAME_CATALOG.some((item) => item.id === value)
  );
}

export function evaluateAvatarFrameUnlock(
  frameId: AvatarFrameId,
  ctx: {
    verifiedPercent: number;
    stats: AvatarFrameStats;
  }
): AvatarFrameUnlockState {
  switch (frameId) {
    case 'none':
    case 'emerald-minimal':
      return {
        unlocked: true,
        progressLabel: 'Terbuka',
        progressPercent: 100,
      };
    case 'verified-seal': {
      const pct = Math.max(0, Math.min(100, Math.round(ctx.verifiedPercent)));
      return {
        unlocked: pct >= 100,
        progressLabel: pct >= 100 ? 'Terbuka' : `${pct}%`,
        progressPercent: pct,
      };
    }
    case 'cahaya-tilawah': {
      const cur = Math.min(7, Math.max(0, ctx.stats.readingSessions));
      return {
        unlocked: ctx.stats.readingSessions >= 7,
        progressLabel: ctx.stats.readingSessions >= 7 ? 'Terbuka' : `${cur}/7 sesi`,
        progressPercent: Math.round((cur / 7) * 100),
      };
    }
    case 'istiqomah-dzikir': {
      const cur = Math.min(7, Math.max(0, ctx.stats.dzikirStreakDays));
      return {
        unlocked: ctx.stats.dzikirStreakDays >= 7,
        progressLabel: ctx.stats.dzikirStreakDays >= 7 ? 'Terbuka' : `${cur}/7 hari`,
        progressPercent: Math.round((cur / 7) * 100),
      };
    }
    case 'khatam-majelis': {
      const done = ctx.stats.activeMajelisRooms >= 1 || ctx.stats.completedKhatams >= 1;
      return {
        unlocked: done,
        progressLabel: done ? 'Terbuka' : '0/1',
        progressPercent: done ? 100 : 0,
      };
    }
  }
}
