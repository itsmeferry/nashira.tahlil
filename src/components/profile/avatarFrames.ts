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
  assetSrc?: string;
  /** Rasio diameter foto bulat relatif terhadap ukuran luar bingkai V2 (hasil ukur bukaan alfa transparan). */
  innerScale?: number;
  /** Posisi vertikal titik tengah bukaan transparan bingkai (%) agar foto bulat presisi di tengah. */
  innerCenterYPercent?: number;
  alwaysUnlocked?: boolean;
}

export interface AvatarFrameUnlockState {
  unlocked: boolean;
  progressLabel: string;
  progressPercent: number;
}

/** Rasio diameter foto bulat seragam untuk seluruh 6 slot bingkai agar ukuran foto identik. */
export const UNIFORM_INNER_RATIO = 0.61;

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
    description: 'Cincin emerald glossy dual-layer khas NASHIRA',
    requirementLabel: 'Terbuka',
    assetSrc: '/assets/frames/emerald-mihrab.png',
    innerScale: 0.84,
    innerCenterYPercent: 50,
    alwaysUnlocked: true,
  },
  {
    id: 'verified-seal',
    label: 'Bingkai Verified',
    description: 'Bingkai eksklusif medali N resmi NASHIRA',
    requirementLabel: 'Progress Verified 100%',
    assetSrc: '/assets/frames/verified-nashira.png',
    innerScale: 0.61,
    innerCenterYPercent: 46.5,
  },
  {
    id: 'cahaya-tilawah',
    label: 'Cahaya Tilawah',
    description: 'Aksen Al-Qur’an & bulan sabit bernuansa emas lembut',
    requirementLabel: 'Min. 7 sesi bacaan Qur’an / Yasin / Tahlil',
    assetSrc: '/assets/frames/cahaya-tilawah.png',
    innerScale: 0.61,
    innerCenterYPercent: 46.3,
  },
  {
    id: 'istiqomah-dzikir',
    label: 'Istiqomah Dzikir',
    description: 'Aksen butiran tasbih perak-emerald',
    requirementLabel: 'Streak dzikir/tasbih 7 hari berturut-turut',
    assetSrc: '/assets/frames/istiqomah-dzikir.png',
    innerScale: 0.61,
    innerCenterYPercent: 46.7,
  },
  {
    id: 'khatam-majelis',
    label: 'Khatam & Majelis',
    description: 'Aksen Rub el Hizb & kubah masjid eksklusif',
    requirementLabel: 'Aktif di 1 Ruang Majelis atau 1 target khatam',
    assetSrc: '/assets/frames/khatam-majelis.png',
    innerScale: 0.61,
    innerCenterYPercent: 46.5,
  },
] as const;

export function getAvatarFrameDefinition(frameId: AvatarFrameId): AvatarFrameDefinition | undefined {
  return AVATAR_FRAME_CATALOG.find((item) => item.id === frameId);
}

export function getAvatarFrameAssetSrc(frameId: AvatarFrameId): string | undefined {
  return getAvatarFrameDefinition(frameId)?.assetSrc;
}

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
