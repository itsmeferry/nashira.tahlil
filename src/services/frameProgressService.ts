import { loadWorkspaceStore } from './appStorageService';
import { getLocalDateKey, loadKhatamFastingState } from './dailyIbadahService';

export const FRAME_PROGRESS_STORAGE_KEY = 'nashira.profile.frameProgress.v1';

export interface FrameActivityLog {
  /** Total sesi bacaan Al-Qur'an / Yasin / Tahlil yang tercatat */
  readingSessions: number;
  /** Cap waktu sesi bacaan terakhir untuk mencegah double-count cepat */
  lastReadingKey: string;
  /** Tanggal aktif dzikir / tasbih (YYYY-MM-DD, maks 30 terakhir) */
  dzikirActiveDates: string[];
  updatedAt: string;
}

export interface AvatarFrameStats {
  readingSessions: number;
  dzikirStreakDays: number;
  activeMajelisRooms: number;
  completedKhatams: number;
}

const DEFAULT_ACTIVITY_LOG: FrameActivityLog = {
  readingSessions: 0,
  lastReadingKey: '',
  dzikirActiveDates: [],
  updatedAt: '',
};

export function loadFrameActivityLog(): FrameActivityLog {
  if (typeof window === 'undefined') return { ...DEFAULT_ACTIVITY_LOG };
  try {
    const raw = window.localStorage.getItem(FRAME_PROGRESS_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_ACTIVITY_LOG };
    const parsed = JSON.parse(raw) as Partial<FrameActivityLog>;
    const dates = Array.isArray(parsed.dzikirActiveDates)
      ? Array.from(
          new Set(
            parsed.dzikirActiveDates.filter(
              (d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)
            )
          )
        )
          .sort()
          .slice(-30)
      : [];
    return {
      readingSessions:
        typeof parsed.readingSessions === 'number' && Number.isFinite(parsed.readingSessions)
          ? Math.max(0, Math.round(parsed.readingSessions))
          : 0,
      lastReadingKey: typeof parsed.lastReadingKey === 'string' ? parsed.lastReadingKey : '',
      dzikirActiveDates: dates,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : '',
    };
  } catch {
    return { ...DEFAULT_ACTIVITY_LOG };
  }
}

function saveFrameActivityLog(log: FrameActivityLog): FrameActivityLog {
  const next: FrameActivityLog = {
    ...log,
    dzikirActiveDates: Array.from(new Set(log.dzikirActiveDates)).sort().slice(-30),
    updatedAt: new Date().toISOString(),
  };
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(FRAME_PROGRESS_STORAGE_KEY, JSON.stringify(next));
      window.dispatchEvent(new CustomEvent('nashira-frame-progress-updated'));
    } catch {
      // Ignore storage quota restrictions
    }
  }
  return next;
}

/**
 * Mencatat 1 sesi bacaan (Al-Qur'an / Yasin / Tahlil) per hari per kategori
 * agar hitungan akurat dan tidak melonjak hanya karena berpindah ayat.
 */
export function recordReadingSession(source: 'quran' | 'yasin' | 'tahlil' | 'doa'): FrameActivityLog {
  const todayKey = getLocalDateKey();
  const sessionKey = `${todayKey}:${source}`;
  const current = loadFrameActivityLog();
  if (current.lastReadingKey === sessionKey) {
    return current;
  }
  return saveFrameActivityLog({
    ...current,
    readingSessions: current.readingSessions + 1,
    lastReadingKey: sessionKey,
  });
}

/**
 * Mencatat aktivitas dzikir / tasbih hari ini untuk menghitung streak harian berturut-turut.
 */
export function recordDzikirActivityDay(dateKey: string = getLocalDateKey()): FrameActivityLog {
  const current = loadFrameActivityLog();
  if (current.dzikirActiveDates.includes(dateKey)) {
    return current;
  }
  return saveFrameActivityLog({
    ...current,
    dzikirActiveDates: [...current.dzikirActiveDates, dateKey],
  });
}

/**
 * Menghitung streak hari berturut-turut yang berakhir hari ini atau kemarin.
 */
export function computeConsecutiveDayStreak(
  dateKeys: readonly string[],
  todayKey: string = getLocalDateKey()
): number {
  if (!dateKeys.length) return 0;
  const set = new Set(dateKeys);
  const parseDay = (key: string) => Date.parse(`${key}T00:00:00Z`);
  const formatDay = (ms: number) => new Date(ms).toISOString().slice(0, 10);

  let cursor = parseDay(todayKey);
  if (!Number.isFinite(cursor)) return 0;

  if (!set.has(formatDay(cursor))) {
    const yesterday = formatDay(cursor - 86_400_000);
    if (!set.has(yesterday)) return 0;
    cursor -= 86_400_000;
  }

  let streak = 0;
  while (set.has(formatDay(cursor))) {
    streak += 1;
    cursor -= 86_400_000;
  }
  return streak;
}

export function getAvatarFrameStats(): AvatarFrameStats {
  const log = loadFrameActivityLog();
  let activeMajelisRooms = 0;
  try {
    const store = loadWorkspaceStore();
    activeMajelisRooms = store.workspaces.filter((ws) => !ws.isSample).length;
    if (activeMajelisRooms === 0 && store.activeWorkspaceId) {
      activeMajelisRooms = store.workspaces.some((ws) => ws.id === store.activeWorkspaceId && !ws.isSample)
        ? 1
        : 0;
    }
  } catch {
    activeMajelisRooms = 0;
  }

  let completedKhatams = 0;
  try {
    const khatam = loadKhatamFastingState();
    completedKhatams = khatam.completedKhatams;
  } catch {
    completedKhatams = 0;
  }

  return {
    readingSessions: log.readingSessions,
    dzikirStreakDays: computeConsecutiveDayStreak(log.dzikirActiveDates),
    activeMajelisRooms,
    completedKhatams,
  };
}
