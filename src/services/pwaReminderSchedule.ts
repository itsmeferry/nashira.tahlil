/**
 * Audit tahap 11: jadwal pengingat PWA yang persisten.
 *
 * Berbeda dengan APK (alarm native Android yang memperpanjang dirinya
 * tanpa batas, tahap 7), PWA tidak punya server push dan service worker
 * bisa dimatikan browser kapan saja. Modul ini murni logika jadwal yang
 * dipakai bersama klien dan service worker supaya:
 * - jadwal tersimpan persisten (Cache Storage di SW), bukan hanya timer
 *   di memori yang hilang saat SW mati;
 * - saat SW hidup lagi (activate / periodic background sync / pesan
 *   klien), timer dipasang ulang dari jadwal tersimpan;
 * - item yang baru saja lewat (dalam masa tenggang) tetap ditampilkan
 *   sekali, item lama tidak dihidupkan lagi.
 * Ini best-effort khas web, bukan jaminan seperti APK.
 */

export interface PwaScheduledReminderItem {
  id: string;
  prayerKey: string;
  routeTarget?: string;
  title: string;
  body: string;
  image?: string;
  triggerAtMs: number;
  sound: boolean;
  vibrate: boolean;
}

export interface PersistedPwaSchedule {
  version: 1;
  savedAtMs: number;
  items: PwaScheduledReminderItem[];
  firedIds: string[];
}

/** Horizon jadwal yang disimpan untuk PWA (item multi-hari dari klien). */
export const PWA_SCHEDULE_HORIZON_MS = 14 * 24 * 60 * 60 * 1000;
/** Timer SW hanya dipasang untuk jendela ini; sisanya menunggu re-arm. */
export const PWA_TIMER_WINDOW_MS = 24 * 60 * 60 * 1000;
/** Notification Triggers (bila browser mendukung) boleh lebih jauh. */
export const PWA_TRIGGER_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;
/** Item yang lewat dalam tenggang ini masih ditampilkan sekali saat SW bangun. */
export const PWA_DUE_GRACE_MS = 10 * 60 * 1000;
export const PWA_PERIODIC_SYNC_TAG = 'nashira-prayer-reschedule';
export const PWA_SCHEDULE_CACHE_NAME = 'nashira-pwa-schedule-v1';
export const PWA_SCHEDULE_CACHE_KEY = '/__nashira_pwa_schedule__';

function isValidItem(value: unknown): value is PwaScheduledReminderItem {
  if (!value || typeof value !== 'object') return false;
  const item = value as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    item.id.length > 0 &&
    typeof item.prayerKey === 'string' &&
    typeof item.title === 'string' &&
    typeof item.body === 'string' &&
    typeof item.triggerAtMs === 'number' &&
    Number.isFinite(item.triggerAtMs)
  );
}

/** Item masa depan dalam horizon, unik per id, urut waktu. */
export function filterPwaScheduleItems(
  items: readonly PwaScheduledReminderItem[],
  nowMs: number,
  horizonMs: number = PWA_SCHEDULE_HORIZON_MS
): PwaScheduledReminderItem[] {
  const byId = new Map<string, PwaScheduledReminderItem>();
  for (const item of items) {
    if (!isValidItem(item)) continue;
    if (item.triggerAtMs <= nowMs) continue;
    if (item.triggerAtMs > nowMs + horizonMs) continue;
    if (!byId.has(item.id)) {
      byId.set(item.id, {
        ...item,
        sound: item.sound !== false,
        vibrate: item.vibrate !== false,
      });
    }
  }
  return [...byId.values()].sort((a, b) => a.triggerAtMs - b.triggerAtMs);
}

export function buildPersistedPwaSchedule(
  items: readonly PwaScheduledReminderItem[],
  firedIds: readonly string[],
  nowMs: number
): PersistedPwaSchedule {
  const kept = filterPwaScheduleItems(items, nowMs - PWA_DUE_GRACE_MS);
  const keptIds = new Set(kept.map((item) => item.id));
  return {
    version: 1,
    savedAtMs: nowMs,
    items: kept,
    firedIds: [...new Set(firedIds)].filter((id) => keptIds.has(id)),
  };
}

export function parsePersistedPwaSchedule(raw: string | null): PersistedPwaSchedule | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<PersistedPwaSchedule>;
    if (parsed.version !== 1 || !Array.isArray(parsed.items)) return null;
    const items = parsed.items.filter(isValidItem);
    const firedIds = Array.isArray(parsed.firedIds)
      ? parsed.firedIds.filter((id): id is string => typeof id === 'string')
      : [];
    return {
      version: 1,
      savedAtMs: typeof parsed.savedAtMs === 'number' ? parsed.savedAtMs : 0,
      items,
      firedIds,
    };
  } catch {
    return null;
  }
}

/** Item yang jatuh tempo dalam masa tenggang dan belum pernah ditampilkan. */
export function selectDueWithinGrace(
  schedule: PersistedPwaSchedule,
  nowMs: number,
  graceMs: number = PWA_DUE_GRACE_MS
): PwaScheduledReminderItem[] {
  const fired = new Set(schedule.firedIds);
  return schedule.items
    .filter(
      (item) =>
        !fired.has(item.id) &&
        item.triggerAtMs <= nowMs &&
        nowMs - item.triggerAtMs <= graceMs
    )
    .sort((a, b) => a.triggerAtMs - b.triggerAtMs);
}

/** Item masa depan yang layak dipasang timer/trigger sekarang. */
export function selectArmableItems(
  schedule: PersistedPwaSchedule,
  nowMs: number,
  windowMs: number
): PwaScheduledReminderItem[] {
  const fired = new Set(schedule.firedIds);
  return schedule.items
    .filter(
      (item) =>
        !fired.has(item.id) &&
        item.triggerAtMs > nowMs &&
        item.triggerAtMs <= nowMs + windowMs
    )
    .sort((a, b) => a.triggerAtMs - b.triggerAtMs);
}

/**
 * Notification Triggers API (TimestampTrigger) hanya ada di sebagian
 * browser Chromium dan di balik flag/origin-trial di banyak versi.
 * Deteksi fitur, jangan pernah diasumsikan ada.
 */
export function supportsNotificationTriggers(scope: unknown): boolean {
  if (!scope || typeof scope !== 'object') return false;
  const candidate = scope as {
    TimestampTrigger?: unknown;
    Notification?: { prototype?: object };
  };
  return (
    typeof candidate.TimestampTrigger === 'function' &&
    Boolean(candidate.Notification?.prototype) &&
    'showTrigger' in (candidate.Notification?.prototype as object)
  );
}
