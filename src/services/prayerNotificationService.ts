import {
  ADZAN_TONE_OPTIONS,
  PRAYER_LABELS,
  getZoneCalendarParts,
  type AdzanToneId,
  type ComputedPrayerSchedule,
  type PrayerKey,
  type PrayerReminderSettings,
  type RegionSelection,
} from './prayerTimesService';

export type BrowserNotificationPermission = NotificationPermission | 'unsupported';

const DISPATCHED_KEY = 'nashira_prayer_notified_v1';

export interface PrayerAtmosphereInfo {
  prayerKey: PrayerKey;
  sceneUrl: string;
  headline: string;
  reflection: string;
  skyBadge: string;
  accentGradient: string;
}

export const PRAYER_ATMOSPHERE: Record<PrayerKey, PrayerAtmosphereInfo> = {
  subuh: {
    prayerKey: 'subuh',
    sceneUrl: '/notif-scenes/subuh.svg',
    headline: 'Subuh tenang membuka keberkahan hari',
    reflection: 'Dua rakaat fajar lebih baik dari dunia dan seisinya. Mari awali pagi dengan shalat Subuh.',
    skyBadge: 'Fajar Dini Hari',
    accentGradient: 'linear-gradient(135deg, #11102D 0%, #3E3A78 100%)',
  },
  dzuhur: {
    prayerKey: 'dzuhur',
    sceneUrl: '/notif-scenes/dzuhur.svg',
    headline: 'Dzuhur meneduhkan di tengah aktivitas',
    reflection: 'Sejenak berhenti dari kesibukan dunia, tenangkan hati dan raih keberkahan di waktu Dzuhur.',
    skyBadge: 'Siang Cerah',
    accentGradient: 'linear-gradient(135deg, #1B62B3 0%, #469AE0 100%)',
  },
  ashar: {
    prayerKey: 'ashar',
    sceneUrl: '/notif-scenes/ashar.svg',
    headline: 'Ashar menjaga langkah hingga petang',
    reflection: 'Langit keemasan mengingatkan waktu terus berjalan. Sempatkan shalat Ashar tepat waktu.',
    skyBadge: 'Senja Keemasan',
    accentGradient: 'linear-gradient(135deg, #4E3563 0%, #CC7348 100%)',
  },
  maghrib: {
    prayerKey: 'maghrib',
    sceneUrl: '/notif-scenes/maghrib.svg',
    headline: 'Maghrib tiba saat senja memeluk langit',
    reflection: 'Matahari telah terbenam, sambut pergantian malam dengan shalat Maghrib berjamaah.',
    skyBadge: 'Senja Merah',
    accentGradient: 'linear-gradient(135deg, #271039 0%, #BD4735 100%)',
  },
  isya: {
    prayerKey: 'isya',
    sceneUrl: '/notif-scenes/isya.svg',
    headline: 'Isya berjamaah, pahala separuh malam',
    reflection: 'Hati yang lelah seharian akan kembali segar dengan shalat Isya.',
    skyBadge: 'Malam Berbintang',
    accentGradient: 'linear-gradient(135deg, #070D1F 0%, #1B366B 100%)',
  },
};

export function resolveCurrentAtmospherePrayer(
  schedule: ComputedPrayerSchedule,
  nowMs: number = Date.now()
): PrayerKey {
  const map = new Map(schedule.slots.map((s) => [s.key, s.timestampMs]));
  const subuhMs = map.get('subuh') ?? 0;
  const terbitPlusMs = (schedule.terbitTimestampMs || subuhMs) + 45 * 60 * 1000;
  const asharMs = map.get('ashar') ?? 0;
  const maghribMs = map.get('maghrib') ?? 0;
  const maghribEarlyMs = maghribMs - 20 * 60 * 1000;
  const isyaMs = map.get('isya') ?? 0;

  if (nowMs >= isyaMs || nowMs < subuhMs) return 'isya';
  if (nowMs >= subuhMs && nowMs < terbitPlusMs) return 'subuh';
  if (nowMs >= terbitPlusMs && nowMs < asharMs) return 'dzuhur';
  if (nowMs >= asharMs && nowMs < maghribEarlyMs) return 'ashar';
  return 'maghrib';
}

export function getPrayerAtmosphere(prayerKey: PrayerKey): PrayerAtmosphereInfo {
  return PRAYER_ATMOSPHERE[prayerKey] ?? PRAYER_ATMOSPHERE.isya;
}

let activeAdzanAudio: HTMLAudioElement | null = null;
let activeAdzanStopTimer: number | null = null;
let activeAdzanSessionId = 0;

export function getNotificationPermissionState(): BrowserNotificationPermission {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export function getNotificationPermissionLabel(status: BrowserNotificationPermission): string {
  if (status === 'granted') return 'Aktif';
  if (status === 'denied') return 'Diblokir';
  if (status === 'unsupported') return 'Tidak Didukung';
  return 'Siap';
}

export async function requestPrayerNotificationPermission(): Promise<BrowserNotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  try {
    const result = await Notification.requestPermission();
    return result;
  } catch {
    return Notification.permission;
  }
}

export function stopAdzanAudioPreview(): void {
  activeAdzanSessionId += 1;
  if (activeAdzanStopTimer !== null && typeof window !== 'undefined') {
    window.clearTimeout(activeAdzanStopTimer);
    activeAdzanStopTimer = null;
  }
  if (activeAdzanAudio) {
    try {
      activeAdzanAudio.onended = null;
      activeAdzanAudio.onerror = null;
      activeAdzanAudio.pause();
      activeAdzanAudio.currentTime = 0;
      activeAdzanAudio.removeAttribute('src');
    } catch {
      // Ignore cleanup errors
    }
    activeAdzanAudio = null;
  }
}

function playAdzanHarmonicMotif(tone: AdzanToneId): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    // Hijaz/Bayati-inspired warm resonant motif when offline
    const motifs: Record<AdzanToneId, number[]> = {
      makkah: [293.66, 329.63, 392.0, 440.0, 392.0],
      madinah: [261.63, 311.13, 349.23, 392.0, 349.23],
      mishary: [329.63, 369.99, 440.0, 493.88, 440.0],
    };
    const freqs = motifs[tone] ?? motifs.makkah;
    freqs.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.24;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.09, start + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.55);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.58);
    });
    window.setTimeout(() => {
      void ctx.close();
    }, 1850);
  } catch {
    // Ignore audio context restriction
  }
}

export async function playAdzanSound(
  tone: AdzanToneId,
  options?: { maxPreviewMs?: number; onEnded?: () => void }
): Promise<'mp3' | 'synthesized'> {
  stopAdzanAudioPreview();
  const sessionId = activeAdzanSessionId;
  const meta = ADZAN_TONE_OPTIONS.find((item) => item.id === tone) ?? ADZAN_TONE_OPTIONS[0];
  const candidateUrls = [meta.audioUrl, ...(meta.fallbackAudioUrls ?? [])];
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;

  if (online && typeof Audio !== 'undefined') {
    for (const url of candidateUrls) {
      if (activeAdzanSessionId !== sessionId) {
        return 'mp3';
      }
      try {
        const audio = new Audio(url);
        audio.preload = 'auto';
        activeAdzanAudio = audio;

        const started = await new Promise<boolean>((resolve) => {
          let settled = false;
          audio.onended = () => {
            if (activeAdzanSessionId !== sessionId) return;
            stopAdzanAudioPreview();
            options?.onEnded?.();
          };
          audio.onerror = () => {
            if (!settled) {
              settled = true;
              resolve(false);
            } else if (activeAdzanSessionId === sessionId) {
              stopAdzanAudioPreview();
              options?.onEnded?.();
            }
          };
          const p = audio.play();
          if (p) {
            p.then(() => {
              if (!settled) {
                settled = true;
                resolve(true);
              }
            }).catch(() => {
              if (!settled) {
                settled = true;
                resolve(false);
              }
            });
          } else {
            settled = true;
            resolve(true);
          }
        });

        if (started && activeAdzanSessionId === sessionId) {
          if (options?.maxPreviewMs) {
            activeAdzanStopTimer = window.setTimeout(() => {
              if (activeAdzanSessionId !== sessionId) return;
              stopAdzanAudioPreview();
              options.onEnded?.();
            }, options.maxPreviewMs);
          }
          return 'mp3';
        }
      } catch {
        // Try next mirror URL
      }
    }
  }

  if (activeAdzanSessionId !== sessionId) {
    return 'synthesized';
  }
  playAdzanHarmonicMotif(tone);
  activeAdzanStopTimer = window.setTimeout(() => {
    if (activeAdzanSessionId === sessionId) {
      options?.onEnded?.();
    }
  }, 1750);
  return 'synthesized';
}

function playGentleChime(): void {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;
      const start = ctx.currentTime + idx * 0.14;
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.exponentialRampToValueAtTime(0.08, start + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.36);
    });
    setTimeout(() => {
      void ctx.close();
    }, 900);
  } catch {
    // Ignore autoplay / audio context restrictions
  }
}

export interface PrayerNotificationPayload {
  title: string;
  body: string;
  tag: string;
  prayerKey?: PrayerKey | 'test' | 'apk-update';
  image?: string;
  adzanEnabled?: boolean;
  adzanTone?: AdzanToneId;
  sound: boolean;
  vibrate: boolean;
}

export async function dispatchPrayerNotification(
  payload: PrayerNotificationPayload
): Promise<{ delivered: boolean; channel: 'service-worker' | 'web-notification' | 'blocked' }> {
  const perm = getNotificationPermissionState();
  if (perm !== 'granted') {
    return { delivered: false, channel: 'blocked' };
  }

  const sceneImage =
    payload.image ??
    (payload.prayerKey && payload.prayerKey in PRAYER_ATMOSPHERE
      ? PRAYER_ATMOSPHERE[payload.prayerKey as PrayerKey].sceneUrl
      : undefined);

  if (payload.adzanEnabled) {
    void playAdzanSound(payload.adzanTone ?? 'makkah', { maxPreviewMs: 18000 });
  } else if (payload.sound) {
    playGentleChime();
  }

  if (payload.vibrate && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([220, 100, 220]);
    } catch {
      // Ignore vibration API restriction
    }
  }

  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await Promise.race([
        navigator.serviceWorker.ready,
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
      ]);
      if (reg) {
        if (reg.active) {
          reg.active.postMessage({
            type: 'SHOW_PRAYER_NOTIFICATION',
            payload: {
              ...payload,
              image: sceneImage,
              sound: payload.adzanEnabled || payload.sound,
            },
          });
          return { delivered: true, channel: 'service-worker' };
        }
        const swOptions: NotificationOptions & { image?: string } = {
          body: payload.body,
          icon: '/nashira-icon-transparent.png',
          badge: '/nashira-icon-monochrome.png',
          tag: payload.tag,
          silent: !(payload.adzanEnabled || payload.sound),
          data: { url: '/', prayerKey: payload.prayerKey },
        };
        if (sceneImage) {
          swOptions.image = sceneImage;
        }
        await reg.showNotification(payload.title, swOptions);
        return { delivered: true, channel: 'service-worker' };
      }
    } catch {
      // Fallback to direct Notification constructor below
    }
  }

  try {
    const webOptions: NotificationOptions & { image?: string } = {
      body: payload.body,
      icon: '/nashira-icon-transparent.png',
      tag: payload.tag,
      silent: !(payload.adzanEnabled || payload.sound),
    };
    if (sceneImage) {
      webOptions.image = sceneImage;
    }
    const notif = new Notification(payload.title, webOptions);
    notif.onclick = () => {
      window.focus();
      notif.close();
    };
    return { delivered: true, channel: 'web-notification' };
  } catch {
    return { delivered: false, channel: 'blocked' };
  }
}

export interface ScheduledReminderSyncItem {
  id: string;
  prayerKey: PrayerKey;
  title: string;
  body: string;
  image: string;
  triggerAtMs: number;
  sound: boolean;
  vibrate: boolean;
}

export function buildUpcomingReminderItems(
  schedule: ComputedPrayerSchedule,
  regionSelection: RegionSelection,
  settings: PrayerReminderSettings,
  nowDate: Date = new Date()
): ScheduledReminderSyncItem[] {
  if (!settings.masterEnabled) {
    return [];
  }

  const parts = getZoneCalendarParts(nowDate, regionSelection.region.timezone);
  const dateStamp = `${parts.year}-${String(parts.month).padStart(2, '0')}-${String(parts.day).padStart(2, '0')}`;
  const regionLabel = `${regionSelection.region.name} (${regionSelection.region.timezone})`;

  const items: ScheduledReminderSyncItem[] = [];
  const leadMs = settings.leadMinutes * 60 * 1000;

  for (const slot of schedule.slots) {
    if (!settings.enabled[slot.key]) continue;
    const triggerAtMs = slot.timestampMs - leadMs;
    const atmosphere = getPrayerAtmosphere(slot.key);
    const title =
      settings.leadMinutes === 0
        ? `${atmosphere.headline} (${slot.timeFormatted} ${regionSelection.region.timezone})`
        : `${settings.leadMinutes} Menit Menuju ${PRAYER_LABELS[slot.key]} · ${slot.timeFormatted}`;
    const body =
      settings.leadMinutes === 0
        ? `${atmosphere.reflection} (${regionLabel})`
        : `Persiapkan diri menuju waktu ${PRAYER_LABELS[slot.key]} di ${regionLabel}.`;

    items.push({
      id: `${dateStamp}:${slot.key}:${settings.leadMinutes}`,
      prayerKey: slot.key,
      title,
      body,
      image: atmosphere.sceneUrl,
      triggerAtMs,
      sound: settings.adzanEnabled || settings.soundEnabled,
      vibrate: settings.vibrateEnabled,
    });
  }

  return items;
}

function getDispatchedHistory(): Record<string, number> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(DISPATCHED_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as Record<string, number>;
  } catch {
    return {};
  }
}

function markReminderDispatched(id: string): void {
  if (typeof window === 'undefined') return;
  try {
    const history = getDispatchedHistory();
    const cutoff = Date.now() - 36 * 60 * 60 * 1000;
    const cleaned: Record<string, number> = {};
    for (const [k, ts] of Object.entries(history)) {
      if (ts > cutoff) cleaned[k] = ts;
    }
    cleaned[id] = Date.now();
    window.localStorage.setItem(DISPATCHED_KEY, JSON.stringify(cleaned));
  } catch {
    // Ignore storage restriction
  }
}

export async function syncRemindersToServiceWorker(
  items: ScheduledReminderSyncItem[]
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }
  try {
    const reg = await Promise.race([
      navigator.serviceWorker.ready,
      new Promise<null>((resolve) => setTimeout(() => resolve(null), 1200)),
    ]);
    if (reg?.active) {
      reg.active.postMessage({
        type: 'SCHEDULE_PRAYER_REMINDERS',
        payload: { items },
      });
      return true;
    }
  } catch {
    // Ignore SW sync errors
  }
  return false;
}

export async function checkAndFireDuePrayerReminders(
  items: ScheduledReminderSyncItem[],
  settings: PrayerReminderSettings,
  nowMs: number = Date.now()
): Promise<void> {
  if (!settings.masterEnabled) return;
  if (getNotificationPermissionState() !== 'granted') return;
  const dispatched = getDispatchedHistory();

  for (const item of items) {
    if (dispatched[item.id]) continue;
    const delta = nowMs - item.triggerAtMs;
    if (delta >= 0 && delta <= 90_000) {
      markReminderDispatched(item.id);
      await dispatchPrayerNotification({
        title: item.title,
        body: item.body,
        tag: item.id,
        prayerKey: item.prayerKey,
        adzanEnabled: settings.adzanEnabled,
        adzanTone: settings.adzanTone,
        sound: settings.soundEnabled,
        vibrate: settings.vibrateEnabled,
      });
    }
  }
}
