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

export const DEVELOPER_FRAME_EMAIL = 'fsurya1992@gmail.com';
export const DEVELOPER_FRAME_USERNAME = 'itsmefsw';

export interface AvatarFrameBadgeMeta {
  label: string;
  bgColor: string;
  borderColor: string;
  textColor: string;
}

export function isDeveloperFrameAccount(input?: {
  email?: string | null;
  username?: string | null;
}): boolean {
  if (!input) return false;
  const email = (input.email ?? '').trim().toLowerCase();
  const username = (input.username ?? '').trim().replace(/^@+/, '').toLowerCase();
  return email === DEVELOPER_FRAME_EMAIL || username === DEVELOPER_FRAME_USERNAME;
}

export function getAvatarFrameBadgeMeta(
  frameId: AvatarFrameId,
  resolvedDark = false
): AvatarFrameBadgeMeta | null {
  switch (frameId) {
    case 'none':
      return null;
    case 'verified-seal':
      return resolvedDark
        ? {
            label: 'Verified',
            bgColor: 'rgba(6, 182, 212, 0.18)',
            borderColor: 'rgba(45, 212, 191, 0.48)',
            textColor: '#5EEAD4',
          }
        : {
            label: 'Verified',
            bgColor: 'rgba(8, 145, 178, 0.11)',
            borderColor: 'rgba(13, 148, 136, 0.36)',
            textColor: '#0F766E',
          };
    case 'emerald-minimal':
      return resolvedDark
        ? {
            label: 'Emerald Minimal',
            bgColor: 'rgba(16, 185, 129, 0.18)',
            borderColor: 'rgba(52, 211, 153, 0.46)',
            textColor: '#6EE7B7',
          }
        : {
            label: 'Emerald Minimal',
            bgColor: 'rgba(5, 150, 105, 0.11)',
            borderColor: 'rgba(5, 150, 105, 0.34)',
            textColor: '#047857',
          };
    case 'cahaya-tilawah':
      return resolvedDark
        ? {
            label: 'Cahaya Tilawah',
            bgColor: 'rgba(245, 158, 11, 0.18)',
            borderColor: 'rgba(251, 191, 36, 0.48)',
            textColor: '#FCD34D',
          }
        : {
            label: 'Cahaya Tilawah',
            bgColor: 'rgba(217, 119, 6, 0.11)',
            borderColor: 'rgba(217, 119, 6, 0.36)',
            textColor: '#B45309',
          };
    case 'istiqomah-dzikir':
      return resolvedDark
        ? {
            label: 'Istiqomah Dzikir',
            bgColor: 'rgba(20, 184, 166, 0.18)',
            borderColor: 'rgba(94, 234, 212, 0.45)',
            textColor: '#99F6E4',
          }
        : {
            label: 'Istiqomah Dzikir',
            bgColor: 'rgba(15, 118, 110, 0.11)',
            borderColor: 'rgba(15, 118, 110, 0.34)',
            textColor: '#115E59',
          };
    case 'khatam-majelis':
      return resolvedDark
        ? {
            label: 'Khatam & Majelis',
            bgColor: 'rgba(202, 138, 4, 0.2)',
            borderColor: 'rgba(163, 230, 53, 0.38)',
            textColor: '#FDE68A',
          }
        : {
            label: 'Khatam & Majelis',
            bgColor: 'rgba(161, 98, 7, 0.11)',
            borderColor: 'rgba(21, 128, 61, 0.32)',
            textColor: '#166534',
          };
  }
}

export function evaluateAvatarFrameUnlock(
  frameId: AvatarFrameId,
  ctx: {
    verifiedPercent: number;
    stats: AvatarFrameStats;
    email?: string | null;
    username?: string | null;
    isDeveloper?: boolean;
  }
): AvatarFrameUnlockState {
  if (ctx.isDeveloper || isDeveloperFrameAccount({ email: ctx.email, username: ctx.username })) {
    return {
      unlocked: true,
      progressLabel: 'Terbuka',
      progressPercent: 100,
    };
  }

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
