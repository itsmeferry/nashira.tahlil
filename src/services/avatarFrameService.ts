import { loadDailyIbadahRecord, loadKhatamFastingState } from './dailyIbadahService';

export type AvatarFrameId =
  | 'none'
  | 'emerald-minimal'
  | 'verified-seal'
  | 'cahaya-tilawah'
  | 'istiqomah-dzikir'
  | 'khatam-majelis';

export interface AvatarFrameDefinition {
  id: AvatarFrameId;
  name: string;
  description: string;
  unlockRequirement: string;
  alwaysUnlocked: boolean;
}

export const AVATAR_FRAMES_CATALOG: readonly AvatarFrameDefinition[] = [
  {
    id: 'none',
    name: 'Tanpa Bingkai',
    description: 'Polos bersih minimalis',
    unlockRequirement: 'Terbuka otomatis',
    alwaysUnlocked: true,
  },
  {
    id: 'emerald-minimal',
    name: 'Emerald Minimal',
    description: 'Cincin gradien hijau khas NASHIRA',
    unlockRequirement: 'Terbuka otomatis',
    alwaysUnlocked: true,
  },
  {
    id: 'verified-seal',
    name: 'Bingkai Verified',
    description: 'Segel Rub el Hizb emerald-mint',
    unlockRequirement: 'Progress Verified 100%',
    alwaysUnlocked: false,
  },
  {
    id: 'cahaya-tilawah',
    name: 'Cahaya Tilawah',
    description: 'Aksen lengkungan mihrab emas lembut',
    unlockRequirement: 'Minimal 7 sesi bacaan Qur’an / Yasin / Tahlil',
    alwaysUnlocked: false,
  },
  {
    id: 'istiqomah-dzikir',
    name: 'Istiqomah Dzikir',
    description: 'Cincin geometris perak-emerald',
    unlockRequirement: 'Streak dzikir / tasbih 7 hari berturut-turut',
    alwaysUnlocked: false,
  },
  {
    id: 'khatam-majelis',
    name: 'Khatam & Majelis',
    description: 'Rub el Hizb ganda emerald-emas eksklusif',
    unlockRequirement: 'Aktif di 1 Ruang Majelis atau 1 target khatam',
    alwaysUnlocked: false,
  },
] as const;

export const READING_SESSIONS_STORAGE_KEY = 'nashira_reading_sessions_count_v1';
export const DZIKIR_STREAK_STORAGE_KEY = 'nashira_dzikir_streak_v1';
const WORKSPACES_STORAGE_KEY = 'nashira-community-workspaces-v1';

interface DzikirStreakRecord {
  streakDays: number;
  lastActiveDateKey: string;
}

export interface AvatarFrameUnlockMetrics {
  isVerified100: boolean;
  readingSessionsCount: number;
  dzikirStreakDays: number;
  majelisRoomCount: number;
  completedKhatams: number;
}

export interface AvatarFrameUnlockState {
  frameId: AvatarFrameId;
  unlocked: boolean;
  progressLabel: string;
}

export function isValidAvatarFrameId(value: unknown): value is AvatarFrameId {
  return (
    typeof value === 'string' &&
    AVATAR_FRAMES_CATALOG.some((item) => item.id === value)
  );
}

function getTodayIsoDateKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function isYesterdayIsoDateKey(prevKey: string, currentKey: string): boolean {
  const p = Date.parse(`${prevKey}T00:00:00Z`);
  const c = Date.parse(`${currentKey}T00:00:00Z`);
  if (!Number.isFinite(p) || !Number.isFinite(c)) return false;
  return Math.round((c - p) / 86_400_000) === 1;
}

export function getReadingSessionsCount(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(READING_SESSIONS_STORAGE_KEY);
    const parsed = raw ? Number.parseInt(raw, 10) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  } catch {
    return 0;
  }
}

/** Records a completed/meaningful reading session (Al-Qur'an, Yasin, or Tahlil). */
export function recordReadingSession(delta = 1): number {
  if (typeof window === 'undefined') return 0;
  try {
    const next = Math.max(0, getReadingSessionsCount() + Math.max(1, Math.round(delta)));
    window.localStorage.setItem(READING_SESSIONS_STORAGE_KEY, String(next));
    window.dispatchEvent(new CustomEvent('nashira-frame-progress-updated'));
    return next;
  } catch {
    return 0;
  }
}

export function getDzikirStreakDays(now: Date = new Date()): number {
  if (typeof window === 'undefined') return 0;
  try {
    const todayKey = getTodayIsoDateKey(now);
    const raw = window.localStorage.getItem(DZIKIR_STREAK_STORAGE_KEY);
    let dzikirStreak = 0;
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<DzikirStreakRecord>;
      if (
        typeof parsed.streakDays === 'number' &&
        typeof parsed.lastActiveDateKey === 'string' &&
        (parsed.lastActiveDateKey === todayKey ||
          isYesterdayIsoDateKey(parsed.lastActiveDateKey, todayKey))
      ) {
        dzikirStreak = Math.max(0, Math.round(parsed.streakDays));
      }
    }
    const ibadahStreak = loadDailyIbadahRecord('WIB', now).streakDays;
    return Math.max(dzikirStreak, ibadahStreak);
  } catch {
    return 0;
  }
}

/** Records dzikir/tasbih activity for today and maintains a consecutive-day streak. */
export function recordDzikirActivity(now: Date = new Date()): number {
  if (typeof window === 'undefined') return 0;
  try {
    const todayKey = getTodayIsoDateKey(now);
    const raw = window.localStorage.getItem(DZIKIR_STREAK_STORAGE_KEY);
    let prev: DzikirStreakRecord | null = null;
    if (raw) {
      prev = JSON.parse(raw) as DzikirStreakRecord;
    }
    if (prev && prev.lastActiveDateKey === todayKey) {
      return Math.max(1, prev.streakDays);
    }
    const nextStreak =
      prev && isYesterdayIsoDateKey(prev.lastActiveDateKey, todayKey)
        ? Math.max(1, prev.streakDays + 1)
        : 1;
    const record: DzikirStreakRecord = {
      streakDays: nextStreak,
      lastActiveDateKey: todayKey,
    };
    window.localStorage.setItem(DZIKIR_STREAK_STORAGE_KEY, JSON.stringify(record));
    window.dispatchEvent(new CustomEvent('nashira-frame-progress-updated'));
    return nextStreak;
  } catch {
    return 0;
  }
}

export function getActiveMajelisRoomCount(majelisName?: string): number {
  let count = 0;
  if (majelisName && majelisName.trim().length > 0) {
    count += 1;
  }
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(WORKSPACES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { workspaces?: unknown[] };
        if (Array.isArray(parsed?.workspaces) && parsed.workspaces.length > 0) {
          count = Math.max(count, parsed.workspaces.length);
        }
      }
    } catch {
      // Ignore malformed storage
    }
  }
  return count;
}

export function collectAvatarFrameMetrics(
  isVerified100: boolean,
  majelisName?: string
): AvatarFrameUnlockMetrics {
  const khatamState = loadKhatamFastingState();
  return {
    isVerified100,
    readingSessionsCount: getReadingSessionsCount(),
    dzikirStreakDays: getDzikirStreakDays(),
    majelisRoomCount: getActiveMajelisRoomCount(majelisName),
    completedKhatams: khatamState.completedKhatams,
  };
}

/**
 * Evaluates unlock status for all 6 Islamic avatar frames.
 */
export function evaluateAvatarFrameUnlocks(
  metrics: AvatarFrameUnlockMetrics
): Record<AvatarFrameId, AvatarFrameUnlockState> {
  const readingCount = Math.min(7, Math.max(0, metrics.readingSessionsCount));
  const dzikirStreak = Math.min(7, Math.max(0, metrics.dzikirStreakDays));
  const hasMajelisOrKhatam = metrics.majelisRoomCount >= 1 || metrics.completedKhatams >= 1;

  return {
    none: {
      frameId: 'none',
      unlocked: true,
      progressLabel: 'Terbuka',
    },
    'emerald-minimal': {
      frameId: 'emerald-minimal',
      unlocked: true,
      progressLabel: 'Terbuka',
    },
    'verified-seal': {
      frameId: 'verified-seal',
      unlocked: metrics.isVerified100,
      progressLabel: metrics.isVerified100 ? 'Terbuka' : 'Verified 100%',
    },
    'cahaya-tilawah': {
      frameId: 'cahaya-tilawah',
      unlocked: metrics.readingSessionsCount >= 7,
      progressLabel:
        metrics.readingSessionsCount >= 7 ? 'Terbuka' : `${readingCount}/7 sesi`,
    },
    'istiqomah-dzikir': {
      frameId: 'istiqomah-dzikir',
      unlocked: metrics.dzikirStreakDays >= 7,
      progressLabel:
        metrics.dzikirStreakDays >= 7 ? 'Terbuka' : `${dzikirStreak}/7 hari`,
    },
    'khatam-majelis': {
      frameId: 'khatam-majelis',
      unlocked: hasMajelisOrKhatam,
      progressLabel: hasMajelisOrKhatam ? 'Terbuka' : '0/1 majelis',
    },
  };
}
