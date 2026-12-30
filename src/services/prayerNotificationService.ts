import {
  DAILY_INSIGHT_BRAND_PILL,
  resolveDailyInsight,
  resolveDailyInsightThemeLabel,
} from '../data/dailyInsights';
import {
  ADZAN_TONE_OPTIONS,
  PRAYER_LABELS,
  SUNNAH_PRAYER_LABELS,
  calculateKemenagPrayerSchedule,
  getZoneCalendarParts,
  type AdzanToneId,
  type ComputedPrayerSchedule,
  type PrayerKey,
  type PrayerReminderSettings,
  type RegionSelection,
  type SunnahPrayerKey,
} from './prayerTimesService';
import { PWA_PERIODIC_SYNC_TAG } from './pwaReminderSchedule';
import {
  getActiveRealtimeWeatherCondition,
  type RealtimeWeatherCondition,
} from './weatherService';

export type BrowserNotificationPermission = NotificationPermission | 'unsupported';

const DISPATCHED_KEY = 'nashira_prayer_notified_v1';
export const DAILY_INSIGHT_SENT_DATE_KEY = 'nashira_daily_insight_last_sent_v1';
export const NASHIRA_DAILY_CHANNEL_ID = 'nashira_daily';
export const QUIET_MODE_STORAGE_KEY = 'nashira_quiet_mode_v1';
export type QuietModePreset = 'manual' | '1h' | '2h';

export interface QuietModeState {
  enabled: boolean;
  preset: QuietModePreset;
  activatedAtMs: number | null;
  expiresAtMs: number | null;
}

const DEFAULT_QUIET_MODE: QuietModeState = {
  enabled: false,
  preset: 'manual',
  activatedAtMs: null,
  expiresAtMs: null,
};

export function saveQuietModeState(state: QuietModeState): QuietModeState {
  if (typeof window !== 'undefined') {
    try {
      window.localStorage.setItem(QUIET_MODE_STORAGE_KEY, JSON.stringify(state));
      window.dispatchEvent(new CustomEvent('nashira-quiet-mode-sync', { detail: state }));
    } catch {
      // Ignore storage quota / restriction
    }
  }
  return state;
}

export function loadQuietModeState(nowMs: number = Date.now()): QuietModeState {
  if (typeof window === 'undefined') return { ...DEFAULT_QUIET_MODE };
  try {
    const raw = window.localStorage.getItem(QUIET_MODE_STORAGE_KEY);
    if (!raw) return { ...DEFAULT_QUIET_MODE };
    const parsed = JSON.parse(raw) as Partial<QuietModeState>;
    const enabled = Boolean(parsed.enabled);
    const preset: QuietModePreset =
      parsed.preset === '1h' || parsed.preset === '2h' ? parsed.preset : 'manual';
    const expiresAtMs =
      typeof parsed.expiresAtMs === 'number' && Number.isFinite(parsed.expiresAtMs)
        ? parsed.expiresAtMs
        : null;
    if (enabled && expiresAtMs !== null && nowMs >= expiresAtMs) {
      return saveQuietModeState({ ...DEFAULT_QUIET_MODE });
    }
    return {
      enabled,
      preset,
      activatedAtMs:
        typeof parsed.activatedAtMs === 'number' && Number.isFinite(parsed.activatedAtMs)
          ? parsed.activatedAtMs
          : null,
      expiresAtMs,
    };
  } catch {
    return { ...DEFAULT_QUIET_MODE };
  }
}

export function isQuietModeActive(nowMs: number = Date.now()): boolean {
  return loadQuietModeState(nowMs).enabled;
}

export function setQuietModePreset(
  enabled: boolean,
  preset: QuietModePreset = 'manual',
  nowMs: number = Date.now()
): QuietModeState {
  if (!enabled) {
    return saveQuietModeState({ ...DEFAULT_QUIET_MODE });
  }
  const durationMs =
    preset === '1h' ? 60 * 60 * 1000 : preset === '2h' ? 2 * 60 * 60 * 1000 : null;
  return saveQuietModeState({
    enabled: true,
    preset,
    activatedAtMs: nowMs,
    expiresAtMs: durationMs ? nowMs + durationMs : null,
  });
}

export function formatQuietModeRemaining(
  state: QuietModeState,
  nowMs: number = Date.now()
): string {
  if (!state.enabled) return 'Nonaktif';
  if (state.expiresAtMs === null) return 'Aktif · Sampai dimatikan';
  const remainingMin = Math.max(1, Math.ceil((state.expiresAtMs - nowMs) / 60000));
  if (remainingMin >= 60) {
    const hrs = Math.floor(remainingMin / 60);
    const mins = remainingMin % 60;
    return mins > 0 ? `Aktif · Sisa ${hrs}j ${mins}m` : `Aktif · Sisa ${hrs} jam`;
  }
  return `Aktif · Sisa ${remainingMin} mnt`;
}

export function isNonCriticalNotification(prayerKey?: string, tag?: string): boolean {
  const key = (prayerKey ?? '').toLowerCase();
  const tagLower = (tag ?? '').toLowerCase();
  if (
    key === 'wirid-pagi' ||
    key === 'wirid-sore' ||
    key === 'daily-insight' ||
    key === 'apk-update' ||
    key === 'event' ||
    key === 'selametan'
  ) {
    return true;
  }
  return (
    tagLower.includes('wirid') ||
    tagLower.includes('daily-insight') ||
    tagLower.includes('apk-update') ||
    tagLower.includes('selametan') ||
    tagLower.includes('h-1')
  );
}

interface CapacitorLocalNotifPlugin {
  checkPermissions?: () => Promise<{ display?: string }>;
  requestPermissions?: () => Promise<{ display?: string }>;
  createChannel?: (channel: {
    id: string;
    name: string;
    description?: string;
    importance?: number;
    sound?: string;
    vibration?: boolean;
    visibility?: number;
  }) => Promise<void>;
  schedule?: (options: {
    notifications: Array<{
      id: number;
      title: string;
      body: string;
      channelId?: string;
      sound?: string;
      schedule?: { at: Date; allowWhileIdle?: boolean };
      extra?: Record<string, string>;
    }>;
  }) => Promise<void>;
  getPending?: () => Promise<{ notifications?: Array<{ id: number }> }>;
  cancel?: (options: { notifications: Array<{ id: number }> }) => Promise<void>;
}

interface NashiraAndroidNotifierBridge {
  hasNotificationPermission?: () => boolean;
  requestNotificationPermission?: () => void;
  ensureChannels?: () => void;
  showNow?: (
    title: string,
    body: string,
    channelId: string,
    prayerKey: string,
    notifId: number
  ) => boolean;
  scheduleAlarmsJson?: (
    itemsJson: string,
    channelId: string,
    vibrate: boolean
  ) => boolean;
  syncScheduleConfigJson?: (
    configJson: string,
    dailyTableJson: string,
    channelId: string,
    vibrate: boolean
  ) => boolean;
  setWeatherCondition?: (condition: string) => void;
  isIgnoringBatteryOptimizations?: () => boolean;
  canScheduleExactAlarms?: () => boolean;
  requestIgnoreBatteryOptimizations?: () => boolean;
  openExactAlarmSettings?: () => boolean;
}

export interface BatteryOptimizationStatus {
  isNativeAndroid: boolean;
  ignoringBatteryOptimization: boolean;
  canScheduleExactAlarms: boolean;
}

function getNativeNotifier(): NashiraAndroidNotifierBridge | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    NashiraAndroidNotifier?: NashiraAndroidNotifierBridge;
  };
  return win.NashiraAndroidNotifier ?? null;
}

export function getBatteryOptimizationStatus(): BatteryOptimizationStatus {
  const nativeNotifier = getNativeNotifier();
  if (!nativeNotifier) {
    return {
      isNativeAndroid: false,
      ignoringBatteryOptimization: true,
      canScheduleExactAlarms: true,
    };
  }
  let ignoringBatteryOptimization = false;
  let canScheduleExactAlarms = true;
  try {
    ignoringBatteryOptimization = nativeNotifier.isIgnoringBatteryOptimizations
      ? Boolean(nativeNotifier.isIgnoringBatteryOptimizations())
      : false;
  } catch {
    ignoringBatteryOptimization = false;
  }
  try {
    canScheduleExactAlarms = nativeNotifier.canScheduleExactAlarms
      ? Boolean(nativeNotifier.canScheduleExactAlarms())
      : true;
  } catch {
    canScheduleExactAlarms = true;
  }
  return {
    isNativeAndroid: true,
    ignoringBatteryOptimization,
    canScheduleExactAlarms,
  };
}

export function requestIgnoreBatteryOptimization(): boolean {
  const nativeNotifier = getNativeNotifier();
  if (!nativeNotifier?.requestIgnoreBatteryOptimizations) return false;
  try {
    return Boolean(nativeNotifier.requestIgnoreBatteryOptimizations());
  } catch {
    return false;
  }
}

export function openExactAlarmSettings(): boolean {
  const nativeNotifier = getNativeNotifier();
  if (!nativeNotifier?.openExactAlarmSettings) return false;
  try {
    return Boolean(nativeNotifier.openExactAlarmSettings());
  } catch {
    return false;
  }
}

function getCapacitorLocalNotifications(): CapacitorLocalNotifPlugin | null {
  if (typeof window === 'undefined') return null;
  const win = window as unknown as {
    Capacitor?: {
      Plugins?: {
        LocalNotifications?: CapacitorLocalNotifPlugin;
      };
    };
  };
  return win.Capacitor?.Plugins?.LocalNotifications ?? null;
}

export function isNativeNotificationCapable(): boolean {
  return Boolean(getNativeNotifier()?.showNow || getCapacitorLocalNotifications()?.schedule);
}

function mapCapacitorPermission(raw?: string): BrowserNotificationPermission {
  if (raw === 'granted') return 'granted';
  if (raw === 'denied') return 'denied';
  return 'default';
}

export function adzanChannelIdForTone(tone: AdzanToneId): string {
  if (tone === 'madinah') return 'nashira_adzan_madinah';
  if (tone === 'mishary') return 'nashira_adzan_mishary';
  return 'nashira_adzan_makkah';
}

export function adzanRawSoundForTone(tone: AdzanToneId): string {
  if (tone === 'madinah') return 'adzan_madinah.mp3';
  if (tone === 'mishary') return 'adzan_mishary.mp3';
  return 'adzan_makkah.mp3';
}

let channelsInitialized = false;

export async function ensureAndroidNotificationChannels(): Promise<void> {
  if (channelsInitialized) return;
  const nativeNotifier = getNativeNotifier();
  if (nativeNotifier?.ensureChannels) {
    try {
      nativeNotifier.ensureChannels();
    } catch {
      // Ignore native channel init error
    }
  }
  const plugin = getCapacitorLocalNotifications();
  if (!plugin?.createChannel) {
    if (nativeNotifier?.ensureChannels) channelsInitialized = true;
    return;
  }
  channelsInitialized = true;
  try {
    await plugin.createChannel({
      id: 'nashira_adzan_makkah',
      name: 'Adzan Sholat (Makkah)',
      description: 'Pengingat waktu sholat dengan kumandang Adzan Makkah',
      importance: 5,
      sound: 'adzan_makkah.mp3',
      vibration: true,
      visibility: 1,
    });
    await plugin.createChannel({
      id: 'nashira_adzan_madinah',
      name: 'Adzan Sholat (Madinah)',
      description: 'Pengingat waktu sholat dengan kumandang Adzan Madinah',
      importance: 5,
      sound: 'adzan_madinah.mp3',
      vibration: true,
      visibility: 1,
    });
    await plugin.createChannel({
      id: 'nashira_adzan_mishary',
      name: 'Adzan Sholat (Mishary)',
      description: 'Pengingat waktu sholat dengan kumandang Adzan Syekh Mishary',
      importance: 5,
      sound: 'adzan_mishary.mp3',
      vibration: true,
      visibility: 1,
    });
    await plugin.createChannel({
      id: 'nashira_general',
      name: 'Notifikasi NASHIRA',
      description: 'Pengingat tahlil, pembaruan APK, dan notifikasi senyap saat adzan in-app aktif',
      importance: 4,
      vibration: true,
      visibility: 1,
    });
    await plugin.createChannel({
      id: NASHIRA_DAILY_CHANNEL_ID,
      name: 'Nashira Daily',
      description: 'Kutipan Hadits, Ayat Pilihan, dan Hikmah Harian setiap pagi pukul 07:00',
      importance: 3,
      vibration: true,
      visibility: 1,
    });
  } catch {
    channelsInitialized = false;
  }
}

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
    sceneUrl: '/notif-scenes/subuh.png',
    headline: 'Subuh tenang membuka keberkahan hari',
    reflection: 'Dua rakaat fajar lebih baik dari dunia dan seisinya. Mari awali pagi dengan shalat Subuh.',
    skyBadge: 'Fajar Dini Hari',
    accentGradient: 'linear-gradient(135deg, #11102D 0%, #3E3A78 100%)',
  },
  dzuhur: {
    prayerKey: 'dzuhur',
    sceneUrl: '/notif-scenes/dzuhur.png',
    headline: 'Dzuhur meneduhkan di tengah aktivitas',
    reflection: 'Sejenak berhenti dari kesibukan dunia, tenangkan hati dan raih keberkahan di waktu Dzuhur.',
    skyBadge: 'Siang Cerah',
    accentGradient: 'linear-gradient(135deg, #1B62B3 0%, #469AE0 100%)',
  },
  ashar: {
    prayerKey: 'ashar',
    sceneUrl: '/notif-scenes/ashar.png',
    headline: 'Ashar menjaga langkah hingga petang',
    reflection: 'Langit keemasan mengingatkan waktu terus berjalan. Sempatkan shalat Ashar tepat waktu.',
    skyBadge: 'Senja Keemasan',
    accentGradient: 'linear-gradient(135deg, #4E3563 0%, #CC7348 100%)',
  },
  maghrib: {
    prayerKey: 'maghrib',
    sceneUrl: '/notif-scenes/maghrib.png',
    headline: 'Maghrib tiba saat senja memeluk langit',
    reflection: 'Matahari telah terbenam, sambut pergantian malam dengan shalat Maghrib berjamaah.',
    skyBadge: 'Senja Merah',
    accentGradient: 'linear-gradient(135deg, #271039 0%, #BD4735 100%)',
  },
  isya: {
    prayerKey: 'isya',
    sceneUrl: '/notif-scenes/isya.png',
    headline: 'Isya berjamaah, pahala separuh malam',
    reflection: 'Hati yang lelah seharian akan kembali segar dengan shalat Isya.',
    skyBadge: 'Malam Berbintang',
    accentGradient: 'linear-gradient(135deg, #070D1F 0%, #1B366B 100%)',
  },
};

export const SUNNAH_SCENE_URLS: Record<SunnahPrayerKey, string> = {
  tahajud: '/notif-scenes/tahajud.png',
  dhuha: '/notif-scenes/dhuha.png',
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
let audioContextUnlocked = false;

export function unlockAudioPlaybackOnGesture(): void {
  if (audioContextUnlocked || typeof window === 'undefined') return;
  audioContextUnlocked = true;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (AudioCtx) {
      const ctx = new AudioCtx();
      if (ctx.state === 'suspended') {
        void ctx.resume().finally(() => {
          void ctx.close();
        });
      } else {
        void ctx.close();
      }
    }
  } catch {
    // Ignore audio context restriction
  }
}

export function getNotificationPermissionState(): BrowserNotificationPermission {
  if (typeof window === 'undefined') return 'unsupported';
  const nativeNotifier = getNativeNotifier();
  if (nativeNotifier?.hasNotificationPermission) {
    try {
      return nativeNotifier.hasNotificationPermission() ? 'granted' : 'default';
    } catch {
      return 'default';
    }
  }
  if (isNativeNotificationCapable()) {
    return 'default';
  }
  if (!('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export async function checkUnifiedNotificationPermission(): Promise<BrowserNotificationPermission> {
  const nativeNotifier = getNativeNotifier();
  if (nativeNotifier?.hasNotificationPermission) {
    try {
      if (nativeNotifier.hasNotificationPermission()) {
        await ensureAndroidNotificationChannels();
        return 'granted';
      }
    } catch {
      // Check Capacitor plugin below
    }
  }

  const plugin = getCapacitorLocalNotifications();
  if (plugin?.checkPermissions) {
    try {
      const res = await plugin.checkPermissions();
      const mapped = mapCapacitorPermission(res?.display);
      if (mapped === 'granted') {
        await ensureAndroidNotificationChannels();
      }
      return mapped;
    } catch {
      // Fall through to Web Notification
    }
  }
  return getNotificationPermissionState();
}

export function getNotificationPermissionLabel(status: BrowserNotificationPermission): string {
  if (status === 'granted') return 'Aktif';
  if (status === 'denied') return 'Diblokir';
  if (status === 'unsupported') return 'Tidak Didukung';
  return 'Perlu Izin';
}

export async function requestPrayerNotificationPermission(): Promise<BrowserNotificationPermission> {
  const nativeNotifier = getNativeNotifier();
  if (nativeNotifier?.requestNotificationPermission) {
    try {
      nativeNotifier.requestNotificationPermission();
    } catch {
      // Ignore bridge prompt exception
    }
  }

  const plugin = getCapacitorLocalNotifications();
  if (plugin?.requestPermissions) {
    try {
      const res = await plugin.requestPermissions();
      let mapped = mapCapacitorPermission(res?.display);
      if (mapped !== 'granted' && nativeNotifier?.hasNotificationPermission?.()) {
        mapped = 'granted';
      }
      if (mapped === 'granted') {
        await ensureAndroidNotificationChannels();
      }
      return mapped;
    } catch {
      // Fall through
    }
  }

  if (nativeNotifier?.hasNotificationPermission) {
    await new Promise((r) => setTimeout(r, 450));
    try {
      const granted = nativeNotifier.hasNotificationPermission();
      if (granted) {
        await ensureAndroidNotificationChannels();
        return 'granted';
      }
      return 'default';
    } catch {
      return 'default';
    }
  }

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
  const online = typeof navigator === 'undefined' ? true : navigator.onLine;
  const candidateUrls = [
    ...(meta.localAudioUrl ? [meta.localAudioUrl] : []),
    ...(online ? [meta.audioUrl, ...(meta.fallbackAudioUrls ?? [])] : []),
  ];

  if (candidateUrls.length > 0 && typeof Audio !== 'undefined') {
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
        // Try next URL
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

export type ReminderPrayerOrRoutineKey =
  | PrayerKey
  | SunnahPrayerKey
  | 'wirid-pagi'
  | 'wirid-sore'
  | 'daily-insight'
  | 'test'
  | 'apk-update'
  | 'event';

export type NotificationRouteTarget =
  | 'ibadah'
  | 'wirid-pagi'
  | 'wirid-petang'
  | 'daily-insight'
  | 'apk-update';

export interface PrayerNotificationPayload {
  title: string;
  body: string;
  tag: string;
  prayerKey?: ReminderPrayerOrRoutineKey;
  routeTarget?: NotificationRouteTarget;
  image?: string;
  adzanEnabled?: boolean;
  adzanTone?: AdzanToneId;
  sound: boolean;
  vibrate: boolean;
  emitInAppBanner?: boolean;
}

export interface InAppPrayerBannerDetail {
  title: string;
  body: string;
  prayerKey?: ReminderPrayerOrRoutineKey;
  routeTarget?: NotificationRouteTarget;
  adzanPlaying: boolean;
  toneLabel?: string;
}

function emitInAppAlertBanner(detail: InAppPrayerBannerDetail): void {
  if (typeof window === 'undefined') return;
  try {
    window.dispatchEvent(new CustomEvent<InAppPrayerBannerDetail>('nashira-prayer-alert-banner', { detail }));
  } catch {
    // Ignore
  }
}

let dynamicLocalNotifSeq = 2100;
const DISPATCHED_IN_MEMORY = new Set<string>();

async function loadSceneImageElement(url: string): Promise<HTMLImageElement | null> {
  return new Promise<HTMLImageElement | null>((resolve) => {
    const el = new Image();
    el.crossOrigin = 'anonymous';
    el.onload = () => resolve(el);
    el.onerror = () => resolve(null);
    el.src = url;
  });
}

async function renderWeatheredSceneUrl(
  baseSceneUrl: string | undefined,
  weather: RealtimeWeatherCondition
): Promise<string | undefined> {
  if (!baseSceneUrl || weather === 'clear' || typeof document === 'undefined' || typeof Image === 'undefined') {
    return baseSceneUrl;
  }
  const showCloudSprites =
    weather === 'partly-cloudy' ||
    weather === 'cloudy' ||
    weather === 'overcast' ||
    weather === 'light-rain' ||
    weather === 'moderate-rain' ||
    weather === 'heavy-rain' ||
    weather === 'storm' ||
    weather === 'windy';
  try {
    const [img, cloudLeft, cloudRight] = await Promise.all([
      loadSceneImageElement(baseSceneUrl),
      showCloudSprites ? loadSceneImageElement('/weather-clouds/cloud_1.png') : Promise.resolve(null),
      showCloudSprites && weather !== 'partly-cloudy'
        ? loadSceneImageElement('/weather-clouds/cloud_3.png')
        : Promise.resolve(null),
    ]);
    if (!img || !img.naturalWidth) return baseSceneUrl;

    const canvas = document.createElement('canvas');
    canvas.width = 720;
    canvas.height = 300;
    const ctx = canvas.getContext('2d');
    if (!ctx) return baseSceneUrl;

    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);

    const drawRealClouds = (alpha: number, darkTone: boolean) => {
      ctx.save();
      ctx.globalAlpha = alpha;
      if (darkTone && typeof ctx.filter === 'string') {
        ctx.filter = 'brightness(0.64) contrast(1.1)';
      }
      if (cloudLeft?.naturalWidth) {
        ctx.drawImage(cloudLeft, -20, -10, 290, 128);
      } else {
        ctx.fillStyle = darkTone ? 'rgba(30, 41, 59, 0.56)' : 'rgba(241, 245, 249, 0.34)';
        ctx.beginPath();
        ctx.arc(135, 48, 52, 0, Math.PI * 2);
        ctx.arc(200, 42, 60, 0, Math.PI * 2);
        ctx.fill();
      }
      if (weather !== 'partly-cloudy') {
        if (cloudRight?.naturalWidth) {
          ctx.drawImage(cloudRight, 430, -4, 300, 132);
        } else {
          ctx.fillStyle = darkTone ? 'rgba(30, 41, 59, 0.54)' : 'rgba(241, 245, 249, 0.32)';
          ctx.beginPath();
          ctx.arc(520, 52, 58, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.restore();
    };

    if (
      weather === 'light-rain' ||
      weather === 'moderate-rain' ||
      weather === 'heavy-rain' ||
      weather === 'storm'
    ) {
      ctx.fillStyle =
        weather === 'storm'
          ? 'rgba(15, 23, 42, 0.42)'
          : weather === 'heavy-rain'
            ? 'rgba(15, 32, 64, 0.36)'
            : weather === 'moderate-rain'
              ? 'rgba(30, 58, 95, 0.28)'
              : 'rgba(30, 64, 110, 0.18)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawRealClouds(weather === 'storm' || weather === 'heavy-rain' ? 0.74 : 0.78, weather !== 'light-rain');

      const dropCount =
        weather === 'storm' || weather === 'heavy-rain'
          ? 56
          : weather === 'moderate-rain'
            ? 38
            : 22;
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.64)';
      ctx.lineWidth = weather === 'light-rain' ? 1.5 : 2;
      ctx.lineCap = 'round';
      for (let i = 0; i < dropCount; i += 1) {
        const rx = (i * 19 + 15) % canvas.width;
        const ry = ((i * 47) % 180) + 10;
        ctx.beginPath();
        ctx.moveTo(rx, ry);
        ctx.lineTo(rx - 10, ry + 26);
        ctx.stroke();
      }
    } else if (weather === 'overcast') {
      ctx.fillStyle = 'rgba(20, 30, 48, 0.28)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawRealClouds(0.90, true);
    } else if (weather === 'cloudy' || weather === 'partly-cloudy') {
      ctx.fillStyle = weather === 'cloudy' ? 'rgba(30, 41, 59, 0.14)' : 'rgba(30, 41, 59, 0.06)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawRealClouds(weather === 'cloudy' ? 0.84 : 0.62, false);
    } else if (weather === 'windy') {
      ctx.fillStyle = 'rgba(14, 52, 74, 0.12)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      drawRealClouds(0.68, false);
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.62)';
      ctx.lineWidth = 2.4;
      ctx.lineCap = 'round';
      for (let i = 0; i < 4; i += 1) {
        const y = 42 + i * 44;
        ctx.beginPath();
        ctx.moveTo(40 + i * 35, y);
        ctx.quadraticCurveTo(220 + i * 20, y - 14, 420 + i * 35, y);
        ctx.stroke();
      }
    } else if (weather === 'mist') {
      const grad = ctx.createLinearGradient(0, 130, 0, canvas.height);
      grad.addColorStop(0, 'rgba(226, 232, 240, 0)');
      grad.addColorStop(0.55, 'rgba(226, 232, 240, 0.34)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0.35)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 130, canvas.width, canvas.height - 130);
    }

    return canvas.toDataURL('image/png');
  } catch {
    return baseSceneUrl;
  }
}

export async function dispatchPrayerNotification(
  payload: PrayerNotificationPayload
): Promise<{
  delivered: boolean;
  channel: 'native-android' | 'service-worker' | 'web-notification' | 'in-app-only';
  suppressedByQuietMode?: boolean;
}> {
  if (
    isQuietModeActive() &&
    isNonCriticalNotification(payload.prayerKey, payload.tag)
  ) {
    return {
      delivered: false,
      channel: 'in-app-only',
      suppressedByQuietMode: true,
    };
  }

  const weather = getActiveRealtimeWeatherCondition();
  const baseSceneImage =
    payload.image ??
    (payload.prayerKey && payload.prayerKey in PRAYER_ATMOSPHERE
      ? PRAYER_ATMOSPHERE[payload.prayerKey as PrayerKey].sceneUrl
      : payload.prayerKey && payload.prayerKey in SUNNAH_SCENE_URLS
        ? SUNNAH_SCENE_URLS[payload.prayerKey as SunnahPrayerKey]
        : undefined);

  const tone = payload.adzanTone ?? 'makkah';
  const toneMeta = ADZAN_TONE_OPTIONS.find((t) => t.id === tone) ?? ADZAN_TONE_OPTIONS[0];
  const isForeground =
    typeof document === 'undefined' ? true : document.visibilityState === 'visible';

  const nativeNotifier = getNativeNotifier();
  const localPlugin = getCapacitorLocalNotifications();
  const isNativeRuntime = Boolean(nativeNotifier?.showNow || localPlugin?.schedule);

  if (nativeNotifier?.setWeatherCondition) {
    try {
      nativeNotifier.setWeatherCondition(weather);
    } catch {
      // Ignore bridge error
    }
  }

  // Only play HTML5 WebView Adzan when running in pure Web/PWA (Android Native plays clean full-length audio via NashiraAdzanService so sound never doubles!)
  if (!isNativeRuntime) {
    if (payload.adzanEnabled && isForeground) {
      void playAdzanSound(tone);
    } else if (payload.sound && isForeground) {
      playGentleChime();
    }
  }

  if (payload.emitInAppBanner !== false) {
    emitInAppAlertBanner({
      title: payload.title,
      body: payload.body,
      prayerKey: payload.prayerKey,
      routeTarget: payload.routeTarget,
      adzanPlaying: Boolean(payload.adzanEnabled),
      toneLabel: payload.adzanEnabled ? `${toneMeta.label} (${toneMeta.muadzin})` : undefined,
    });
  }

  if (payload.vibrate && typeof navigator !== 'undefined' && 'vibrate' in navigator) {
    try {
      navigator.vibrate([220, 100, 220]);
    } catch {
      // Ignore vibration API restriction
    }
  }

  // 1. Direct Native Android NotificationManagerCompat push (instantaneous, single channel audio — never dual-audio)
  const useAdzanChannel = Boolean(payload.adzanEnabled);
  const targetChannelId = useAdzanChannel
    ? adzanChannelIdForTone(tone)
    : payload.prayerKey === 'daily-insight'
      ? NASHIRA_DAILY_CHANNEL_ID
      : 'nashira_general';
  const isTestTag = payload.tag.startsWith('nashira-test-');
  const mappedPrayerId =
    !isTestTag && payload.prayerKey === 'apk-update'
      ? 1090
      : !isTestTag && payload.prayerKey && payload.prayerKey in NATIVE_PRAYER_NOTIFICATION_IDS
        ? NATIVE_PRAYER_NOTIFICATION_IDS[payload.prayerKey as PrayerKey]
        : null;

  if (nativeNotifier?.showNow) {
    try {
      await ensureAndroidNotificationChannels();
      const resolvedId =
        mappedPrayerId ??
        (dynamicLocalNotifSeq = dynamicLocalNotifSeq >= 2999 ? 2100 : dynamicLocalNotifSeq + 1);
      const posted = nativeNotifier.showNow(
        payload.title,
        payload.body,
        targetChannelId,
        String(payload.prayerKey ?? 'general'),
        resolvedId
      );
      if (posted) {
        return { delivered: true, channel: 'native-android' };
      }
    } catch {
      // Fall through to Capacitor LocalNotifications
    }
  }

  // 2. Capacitor LocalNotifications fallback (+1200ms safe scheduling buffer)
  if (localPlugin?.schedule) {
    try {
      const perm = await checkUnifiedNotificationPermission();
      if (perm === 'granted') {
        await ensureAndroidNotificationChannels();
        const resolvedId =
          mappedPrayerId ??
          (dynamicLocalNotifSeq = dynamicLocalNotifSeq >= 2999 ? 2100 : dynamicLocalNotifSeq + 1);
        await localPlugin.schedule({
          notifications: [
            {
              id: resolvedId,
              title: payload.title,
              body: payload.body,
              channelId: targetChannelId,
              sound: useAdzanChannel ? adzanRawSoundForTone(tone) : undefined,
              schedule: { at: new Date(Date.now() + 1200) },
              extra: { tag: payload.tag, prayerKey: payload.prayerKey ?? 'general' },
            },
          ],
        });
        return { delivered: true, channel: 'native-android' };
      }
    } catch {
      // Fall through to Web/SW Notification
    }
  }

  const sceneImage = await renderWeatheredSceneUrl(baseSceneImage, weather);

  // 2. Web / PWA Notifications
  const webPerm =
    typeof window !== 'undefined' && 'Notification' in window
      ? Notification.permission
      : 'unsupported';
  if (webPerm !== 'granted') {
    return { delivered: false, channel: 'in-app-only' };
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
              sound: !isForeground && (payload.adzanEnabled || payload.sound),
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
          data: {
            url: payload.routeTarget ? `/?open=${payload.routeTarget}` : '/',
            prayerKey: payload.prayerKey,
            routeTarget: payload.routeTarget,
          },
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
      if (payload.routeTarget && typeof window !== 'undefined') {
        window.dispatchEvent(
          new CustomEvent('nashira-notification-route', {
            detail: { routeTarget: payload.routeTarget, prayerKey: payload.prayerKey },
          })
        );
      }
      notif.close();
    };
    return { delivered: true, channel: 'web-notification' };
  } catch {
    return { delivered: false, channel: 'in-app-only' };
  }
}

export interface ScheduledReminderSyncItem {
  id: string;
  prayerKey: PrayerKey | SunnahPrayerKey | 'wirid-pagi' | 'wirid-sore' | 'daily-insight';
  kind?: 'prayer' | 'pre-prayer' | 'wirid' | 'sunnah' | 'insight';
  routeTarget?: NotificationRouteTarget;
  title: string;
  body: string;
  image: string;
  triggerAtMs: number;
  sound: boolean;
  vibrate: boolean;
  nativeId?: number;
}

function getZoneTimestampMs(
  year: number,
  month: number,
  day: number,
  hour: number,
  minute: number,
  timezone: RegionSelection['region']['timezone']
): number {
  const offsetHours = timezone === 'WITA' ? 8 : timezone === 'WIT' ? 9 : 7;
  return Date.UTC(year, month - 1, day, hour - offsetHours, minute, 0, 0);
}

export interface WiridOptimalWindow {
  pagiHour: number;
  pagiMinute: number;
  pagiFormatted: string;
  soreHour: number;
  soreMinute: number;
  soreFormatted: string;
}

/**
 * Computes optimal morning & afternoon Wirid reminder times positioned cleanly in the
 * mid-window gap between adjacent prayer times so they never collide with Adzan or -10m alerts.
 */
export function resolveOptimalWiridTimes(schedule: ComputedPrayerSchedule): WiridOptimalWindow {
  const parseHHMM = (hhmm: string | undefined, fallbackMin: number): number => {
    if (!hhmm) return fallbackMin;
    const [h, m] = hhmm.split(':').map(Number);
    return Number.isFinite(h) && Number.isFinite(m) ? h * 60 + m : fallbackMin;
  };
  const slotMin = (key: PrayerKey, fallbackMin: number): number =>
    parseHHMM(schedule.slots.find((s) => s.key === key)?.timeFormatted, fallbackMin);

  const terbitMin = parseHHMM(schedule.terbitFormatted, 5 * 60 + 35);
  const dhuhaMin = parseHHMM(
    schedule.sunnahSlots?.find((s) => s.key === 'dhuha')?.timeFormatted,
    terbitMin + 20
  );
  const dzuhurMin = slotMin('dzuhur', 11 * 60 + 55);
  const asharMin = slotMin('ashar', 15 * 60 + 15);
  const maghribMin = slotMin('maghrib', 18 * 60);

  // Mid-morning well after Subuh/Terbit/Dhuha and well before Dzuhur (~08:00-09:10 WIB/WITA/WIT)
  const pagiMinRaw = Math.round(dhuhaMin + (dzuhurMin - dhuhaMin) * 0.42);
  const pagiMin = Math.max(dhuhaMin + 90, Math.min(dzuhurMin - 90, pagiMinRaw));

  // Exact midpoint between Ashar & Maghrib (~75-90 mins after Ashar and ~75-90 mins before Maghrib)
  const soreMinRaw = Math.round((asharMin + maghribMin) / 2);
  const soreMin = Math.max(asharMin + 45, Math.min(maghribMin - 45, soreMinRaw));

  const fmt = (min: number) => {
    const wrapped = ((Math.round(min) % 1440) + 1440) % 1440;
    const h = Math.floor(wrapped / 60);
    const m = wrapped % 60;
    return { h, m, label: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` };
  };

  const p = fmt(pagiMin);
  const s = fmt(soreMin);
  return {
    pagiHour: p.h,
    pagiMinute: p.m,
    pagiFormatted: p.label,
    soreHour: s.h,
    soreMinute: s.m,
    soreFormatted: s.label,
  };
}

type ReminderDayMode = 'upcoming' | 'calendarDay';

function buildReminderItemsForDay(
  schedule: ComputedPrayerSchedule,
  regionSelection: RegionSelection,
  settings: PrayerReminderSettings,
  nowDate: Date,
  mode: ReminderDayMode,
  insightDays: number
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
      kind: 'prayer',
      routeTarget: 'ibadah',
      title,
      body,
      image: atmosphere.sceneUrl,
      triggerAtMs,
      sound: settings.adzanEnabled || settings.soundEnabled,
      vibrate: settings.vibrateEnabled,
    });

    if (settings.prePrayer10mEnabled !== false) {
      items.push({
        id: `${dateStamp}:${slot.key}:pre10m`,
        prayerKey: slot.key,
        kind: 'pre-prayer',
        routeTarget: 'ibadah',
        title: `Pengingat 10 Menit Sebelum ${PRAYER_LABELS[slot.key]} (${slot.timeFormatted})`,
        body: `Persiapkan wudhu dan tenangkan hati menuju sholat · ${regionLabel}.`,
        image: atmosphere.sceneUrl,
        triggerAtMs: slot.timestampMs - 10 * 60 * 1000,
        sound: settings.soundEnabled,
        vibrate: settings.vibrateEnabled,
      });
    }
  }

  if (settings.wiridReminderEnabled !== false) {
    const wiridTimes = resolveOptimalWiridTimes(schedule);
    const pagiTriggerBase = getZoneTimestampMs(
      parts.year,
      parts.month,
      parts.day,
      wiridTimes.pagiHour,
      wiridTimes.pagiMinute,
      regionSelection.region.timezone
    );
    const pagiTriggerMs =
      mode === 'upcoming' && pagiTriggerBase <= nowDate.getTime() + 1500
        ? pagiTriggerBase + 24 * 60 * 60 * 1000
        : pagiTriggerBase;

    const soreTriggerBase = getZoneTimestampMs(
      parts.year,
      parts.month,
      parts.day,
      wiridTimes.soreHour,
      wiridTimes.soreMinute,
      regionSelection.region.timezone
    );
    const soreTriggerMs =
      mode === 'upcoming' && soreTriggerBase <= nowDate.getTime() + 1500
        ? soreTriggerBase + 24 * 60 * 60 * 1000
        : soreTriggerBase;

    items.push({
      id: `${dateStamp}:wirid-pagi`,
      prayerKey: 'wirid-pagi',
      kind: 'wirid',
      routeTarget: 'wirid-pagi',
      title: `Waktunya Wirid & Doa Pagi Hari (${wiridTimes.pagiFormatted} ${regionSelection.region.timezone})`,
      body: 'Di antara waktu Dhuha & Dzuhur · Ketuk untuk membuka Dzikir & Doa Pagi.',
      image: '/notif-scenes/wirid-pagi.png',
      triggerAtMs: pagiTriggerMs,
      sound: settings.soundEnabled,
      vibrate: settings.vibrateEnabled,
    });

    items.push({
      id: `${dateStamp}:wirid-sore`,
      prayerKey: 'wirid-sore',
      kind: 'wirid',
      routeTarget: 'wirid-petang',
      title: `Waktunya Wirid & Doa Sore Hari (${wiridTimes.soreFormatted} ${regionSelection.region.timezone})`,
      body: 'Di antara waktu Ashar & Maghrib · Ketuk untuk membuka Dzikir & Doa Petang.',
      image: '/notif-scenes/wirid-sore.png',
      triggerAtMs: soreTriggerMs,
      sound: settings.soundEnabled,
      vibrate: settings.vibrateEnabled,
    });
  }

  // Daily Islamic Insight notifications at 07:00 local region time
  // (full quote text for each day, suppressed in Quiet Mode, works offline even when app is closed)
  if (insightDays > 0 && (settings.dailyInsightEnabled ?? true) && !isQuietModeActive()) {
    const insightBase = getZoneTimestampMs(
      parts.year,
      parts.month,
      parts.day,
      7,
      0,
      regionSelection.region.timezone
    );
    const firstTriggerMs =
      mode === 'upcoming' && insightBase <= nowDate.getTime() + 1500
        ? insightBase + 24 * 60 * 60 * 1000
        : insightBase;

    for (let dayOffset = 0; dayOffset < insightDays; dayOffset += 1) {
      const insightTriggerMs = firstTriggerMs + dayOffset * 24 * 60 * 60 * 1000;
      const targetInsightDate = new Date(insightTriggerMs);
      const targetParts = getZoneCalendarParts(
        targetInsightDate,
        regionSelection.region.timezone
      );
      const insightStamp = `${targetParts.year}-${String(targetParts.month).padStart(2, '0')}-${String(targetParts.day).padStart(2, '0')}`;
      const insight = resolveDailyInsight(targetInsightDate);
      const fullQuote = insight.entry.textId.trim();
      const nativeId = dayOffset === 0 ? 1010 : 1020 + dayOffset;

      items.push({
        id: `${insightStamp}:daily-insight`,
        prayerKey: 'daily-insight',
        kind: 'insight',
        routeTarget: 'daily-insight',
        title: `${DAILY_INSIGHT_BRAND_PILL} · ${resolveDailyInsightThemeLabel(insight, 'ID')}`,
        body: `"${fullQuote}" — ${insight.entry.source}`,
        image: '/notif-scenes/wirid-pagi.png',
        triggerAtMs: insightTriggerMs,
        sound: settings.soundEnabled,
        vibrate: settings.vibrateEnabled,
        nativeId,
      });
    }
  }

  for (const sunnah of schedule.sunnahSlots) {
    const enabled = settings.sunnahEnabled?.[sunnah.key] ?? true;
    if (!enabled) continue;
    const isTahajud = sunnah.key === 'tahajud';
    items.push({
      id: `${dateStamp}:sunnah:${sunnah.key}`,
      prayerKey: sunnah.key,
      kind: 'sunnah',
      routeTarget: 'ibadah',
      title: isTahajud
        ? `Waktu Sholat Sunnah ${SUNNAH_PRAYER_LABELS.tahajud} (${sunnah.timeFormatted} ${regionSelection.region.timezone})`
        : `Waktu Sholat Sunnah ${SUNNAH_PRAYER_LABELS.dhuha} (${sunnah.timeFormatted} ${regionSelection.region.timezone})`,
      body: isTahajud
        ? `Sepertiga malam akhir hingga Subuh · Bangun sejenak bermunajat di ${regionLabel}.`
        : `Waktu Dhuha hingga sebelum Dzuhur · Raih keberkahan pagi di ${regionLabel}.`,
      image: isTahajud ? SUNNAH_SCENE_URLS.tahajud : SUNNAH_SCENE_URLS.dhuha,
      triggerAtMs: mode === 'upcoming' ? sunnah.upcomingTimestampMs : sunnah.timestampMs,
      sound: settings.soundEnabled,
      vibrate: settings.vibrateEnabled,
    });
  }

  return items;
}

export function buildUpcomingReminderItems(
  schedule: ComputedPrayerSchedule,
  regionSelection: RegionSelection,
  settings: PrayerReminderSettings,
  nowDate: Date = new Date()
): ScheduledReminderSyncItem[] {
  return buildReminderItemsForDay(schedule, regionSelection, settings, nowDate, 'upcoming', 7);
}

/**
 * Audit tahap 7: horizon alarm yang terpasang di AlarmManager. Native
 * memperpanjang horizon 14 hari ini sendiri dari konfigurasi tersimpan
 * (lihat buildNativeScheduleConfig), jadi adzan tidak berhenti setelah
 * 14 hari walau aplikasi tidak dibuka. Item JS ini adalah jalur fallback
 * untuk bridge native lama dan plugin Capacitor.
 */
export const PRAYER_SCHEDULE_HORIZON_DAYS = 14;

export function buildMultiDayReminderItems(
  regionSelection: RegionSelection,
  settings: PrayerReminderSettings,
  nowDate: Date = new Date(),
  horizonDays: number = PRAYER_SCHEDULE_HORIZON_DAYS
): ScheduledReminderSyncItem[] {
  if (!settings.masterEnabled || horizonDays <= 0) {
    return [];
  }
  const byId = new Map<string, ScheduledReminderSyncItem>();
  for (let dayOffset = 0; dayOffset < horizonDays; dayOffset += 1) {
    const anchor = new Date(nowDate.getTime() + dayOffset * 24 * 60 * 60 * 1000);
    const daySchedule = calculateKemenagPrayerSchedule(
      regionSelection.coordinates,
      regionSelection.region.timezone,
      anchor
    );
    const dayItems = buildReminderItemsForDay(
      daySchedule,
      regionSelection,
      settings,
      anchor,
      'calendarDay',
      1
    );
    for (const item of dayItems) {
      if (item.triggerAtMs > nowDate.getTime() + 1500 && !byId.has(item.id)) {
        byId.set(item.id, item);
      }
    }
  }
  return [...byId.values()].sort((a, b) => a.triggerAtMs - b.triggerAtMs);
}

const NATIVE_PRAYER_NOTIFICATION_IDS: Record<
  PrayerKey | SunnahPrayerKey | 'wirid-pagi' | 'wirid-sore' | 'daily-insight',
  number
> = {
  subuh: 1001,
  dzuhur: 1002,
  ashar: 1003,
  maghrib: 1004,
  isya: 1005,
  'wirid-pagi': 1006,
  'wirid-sore': 1007,
  tahajud: 1008,
  dhuha: 1009,
  'daily-insight': 1010,
};

export function computeDeterministicPrayerNotifId(
  prayerKey: string,
  dateKey: string
): number {
  const input = `prayer_${prayerKey}_${dateKey}`;
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (Math.imul(31, hash) + input.charCodeAt(i)) | 0;
  }
  return (Math.abs(hash) % 800000) + 20000;
}

/**
 * Request code PendingIntent alarm harus unik per tanggal+jenis: request code yang
 * sama untuk hari berbeda membuat alarm hari berikutnya menimpa hari sebelumnya.
 * ID ini deterministik dari id item, jadi sync ulang mengganti alarm yang sama,
 * bukan menduplikat. ID tampilan notifikasi tetap terpisah (displayNotifId).
 */
export function computeReminderAlarmId(itemId: string): number {
  const input = `alarm_${itemId}`;
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (Math.imul(31, hash) + input.charCodeAt(i)) | 0;
  }
  return (Math.abs(hash) % 800000) + 100000;
}

function getNativeSyncId(item: ScheduledReminderSyncItem): number {
  return computeReminderAlarmId(item.id);
}

function extractDateKeyFromTrigger(triggerAtMs: number): string {
  const d = new Date(triggerAtMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}


/**
 * Audit tahap 7 (revisi tanpa batas): konfigurasi yang disinkronkan ke native
 * Android agar mesin native bisa menghitung jam adzan per tanggal sendiri dari
 * koordinat + metode Kemenag tersimpan dan memperpanjang horizon alarm tanpa
 * aplikasi dibuka. Membuka aplikasi / ganti lokasi / ganti pengaturan
 * menyinkronkan ulang konfigurasi ini.
 */
export interface NativeScheduleConfig {
  version: 2;
  latitude: number;
  longitude: number;
  timezoneOffsetHours: number;
  timezoneLabel: string;
  regionName: string;
  masterEnabled: boolean;
  leadMinutes: number;
  enabled: Record<PrayerKey, boolean>;
  sunnahEnabled: Record<SunnahPrayerKey, boolean>;
  prePrayer10mEnabled: boolean;
  wiridReminderEnabled: boolean;
  dailyInsightEnabled: boolean;
  adzanEnabled: boolean;
  soundEnabled: boolean;
  vibrateEnabled: boolean;
  quietManual: boolean;
  quietExpiresAtMs: number | null;
  atmosphere: Record<PrayerKey, { headline: string; reflection: string }>;
}

export function buildNativeScheduleConfig(
  regionSelection: RegionSelection,
  settings: PrayerReminderSettings,
  nowMs: number = Date.now()
): NativeScheduleConfig {
  const quiet = loadQuietModeState(nowMs);
  const atmosphere = {} as NativeScheduleConfig['atmosphere'];
  (Object.keys(PRAYER_ATMOSPHERE) as PrayerKey[]).forEach((key) => {
    atmosphere[key] = {
      headline: PRAYER_ATMOSPHERE[key].headline,
      reflection: PRAYER_ATMOSPHERE[key].reflection,
    };
  });
  return {
    version: 2,
    latitude: regionSelection.coordinates.latitude,
    longitude: regionSelection.coordinates.longitude,
    timezoneOffsetHours: regionSelection.region.utcOffsetHours,
    timezoneLabel: regionSelection.region.timezone,
    regionName: regionSelection.region.name,
    masterEnabled: settings.masterEnabled,
    leadMinutes: settings.leadMinutes,
    enabled: { ...settings.enabled },
    sunnahEnabled: {
      tahajud: settings.sunnahEnabled?.tahajud ?? true,
      dhuha: settings.sunnahEnabled?.dhuha ?? true,
    },
    prePrayer10mEnabled: settings.prePrayer10mEnabled !== false,
    wiridReminderEnabled: settings.wiridReminderEnabled !== false,
    dailyInsightEnabled: settings.dailyInsightEnabled ?? true,
    adzanEnabled: settings.adzanEnabled,
    soundEnabled: settings.soundEnabled,
    vibrateEnabled: settings.vibrateEnabled,
    quietManual: quiet.enabled && quiet.expiresAtMs === null,
    quietExpiresAtMs: quiet.enabled ? quiet.expiresAtMs : null,
    atmosphere,
  };
}

/**
 * Nashira Daily content depends on the Hijri calendar and the insight pool,
 * so JS precomputes a long table that native arms from during top-up. Adzan,
 * wirid and sunnah are computed natively per date without any table and are
 * therefore indefinite; Daily content covers this many days from last sync.
 */
export const DAILY_INSIGHT_TABLE_DAYS = 1096;

export function buildDailyInsightTableItems(
  regionSelection: RegionSelection,
  settings: PrayerReminderSettings,
  nowDate: Date = new Date(),
  days: number = DAILY_INSIGHT_TABLE_DAYS
): ScheduledReminderSyncItem[] {
  if (!settings.masterEnabled || !(settings.dailyInsightEnabled ?? true) || days <= 0) {
    return [];
  }
  const items: ScheduledReminderSyncItem[] = [];
  const startParts = getZoneCalendarParts(nowDate, regionSelection.region.timezone);
  for (let dayOffset = 0; dayOffset < days; dayOffset += 1) {
    const triggerAtMs = getZoneTimestampMs(
      startParts.year,
      startParts.month,
      startParts.day + dayOffset,
      7,
      0,
      regionSelection.region.timezone
    );
    if (triggerAtMs <= nowDate.getTime() + 1500) continue;
    const targetDate = new Date(triggerAtMs);
    const targetParts = getZoneCalendarParts(targetDate, regionSelection.region.timezone);
    const insightStamp = `${targetParts.year}-${String(targetParts.month).padStart(2, '0')}-${String(targetParts.day).padStart(2, '0')}`;
    const insight = resolveDailyInsight(targetDate);
    items.push({
      id: `${insightStamp}:daily-insight`,
      prayerKey: 'daily-insight',
      kind: 'insight',
      routeTarget: 'daily-insight',
      title: `${DAILY_INSIGHT_BRAND_PILL} · ${resolveDailyInsightThemeLabel(insight, 'ID')}`,
      body: `"${insight.entry.textId.trim()}" — ${insight.entry.source}`,
      image: '/notif-scenes/wirid-pagi.png',
      triggerAtMs,
      sound: settings.soundEnabled,
      vibrate: settings.vibrateEnabled,
    });
  }
  return items;
}

export async function syncRemindersToNativeAndroid(
  items: ScheduledReminderSyncItem[],
  settings: PrayerReminderSettings,
  regionSelection?: RegionSelection
): Promise<boolean> {
  const nativeNotifier = getNativeNotifier();
  const channelId = settings.adzanEnabled
    ? adzanChannelIdForTone(settings.adzanTone)
    : 'nashira_general';
  const nowMs = Date.now();
  const futureItems = !settings.masterEnabled
    ? []
    : items
        .filter((item) => item.triggerAtMs > nowMs + 1500)
        .map((item) => {
          const dateKey = extractDateKeyFromTrigger(item.triggerAtMs);
          const isPrayerSlot =
            item.prayerKey === 'subuh' ||
            item.prayerKey === 'dzuhur' ||
            item.prayerKey === 'ashar' ||
            item.prayerKey === 'maghrib' ||
            item.prayerKey === 'isya' ||
            item.prayerKey === 'wirid-pagi' ||
            item.prayerKey === 'wirid-sore';
          return {
            id: getNativeSyncId(item),
            displayNotifId: isPrayerSlot
              ? computeDeterministicPrayerNotifId(item.prayerKey, dateKey)
              : getNativeSyncId(item),
            dateKey,
            kind: item.kind ?? 'prayer',
            prayerKey: item.prayerKey,
            routeTarget: item.routeTarget ?? 'ibadah',
            title: item.title,
            body: item.body,
            triggerAtMs: item.triggerAtMs,
          };
        });

  let scheduledNative = false;
  if (nativeNotifier?.syncScheduleConfigJson && regionSelection) {
    try {
      await ensureAndroidNotificationChannels();
      nativeNotifier.setWeatherCondition?.(getActiveRealtimeWeatherCondition());
      // Native computes adzan/wirid/sunnah per date from this config and
      // renews the armed horizon by itself; the Daily table only carries
      // precomputed insight content. No app open is needed after this sync.
      const config = buildNativeScheduleConfig(regionSelection, settings);
      const dailyTable = buildDailyInsightTableItems(regionSelection, settings).map(
        (item) => ({
          id: getNativeSyncId(item),
          displayNotifId: getNativeSyncId(item),
          dateKey: extractDateKeyFromTrigger(item.triggerAtMs),
          kind: 'insight',
          prayerKey: item.prayerKey,
          routeTarget: item.routeTarget ?? 'daily-insight',
          title: item.title,
          body: item.body,
          triggerAtMs: item.triggerAtMs,
        })
      );
      scheduledNative = nativeNotifier.syncScheduleConfigJson(
        JSON.stringify(config),
        JSON.stringify(dailyTable),
        channelId,
        settings.vibrateEnabled
      );
    } catch {
      scheduledNative = false;
    }
  }
  if (!scheduledNative && nativeNotifier?.scheduleAlarmsJson) {
    try {
      await ensureAndroidNotificationChannels();
      nativeNotifier.setWeatherCondition?.(getActiveRealtimeWeatherCondition());
      scheduledNative = nativeNotifier.scheduleAlarmsJson(
        JSON.stringify(futureItems),
        channelId,
        settings.vibrateEnabled
      );
    } catch {
      scheduledNative = false;
    }
  }

  const plugin = getCapacitorLocalNotifications();
  if (!plugin?.schedule) return scheduledNative;
  try {
    const perm = await checkUnifiedNotificationPermission();
    if (perm !== 'granted') return scheduledNative;
    await ensureAndroidNotificationChannels();

    // Cancel previously scheduled reminders (multi-day alarm ids + legacy ids)
    // before re-scheduling fresh timestamps, so stale alarms never fire.
    if (plugin.cancel) {
      const legacyIds = [
        ...Object.values(NATIVE_PRAYER_NOTIFICATION_IDS),
        1011, 1012, 1013, 1014, 1015, 1021, 1022, 1023, 1024, 1025, 1026,
      ];
      let pendingIds: number[] = [];
      try {
        const pending = await plugin.getPending?.();
        pendingIds = (pending?.notifications ?? []).map((n) => n.id);
      } catch {
        pendingIds = [];
      }
      await plugin.cancel({
        notifications: [...new Set([...legacyIds, ...pendingIds])].map((id) => ({ id })),
      });
    }

    if (scheduledNative || !settings.masterEnabled || futureItems.length === 0) {
      return true;
    }

    const toSchedule = futureItems.map((item) => {
      const isMainPrayer = item.kind === 'prayer';
      const isDailyInsight = item.prayerKey === 'daily-insight';
      const itemChannel =
        isMainPrayer && settings.adzanEnabled
          ? channelId
          : isDailyInsight
            ? NASHIRA_DAILY_CHANNEL_ID
            : 'nashira_general';
      const itemSound =
        isMainPrayer && settings.adzanEnabled ? adzanRawSoundForTone(settings.adzanTone) : undefined;
      return {
        id: item.id,
        title: item.title,
        body: item.body,
        channelId: itemChannel,
        sound: itemSound,
        schedule: { at: new Date(item.triggerAtMs), allowWhileIdle: true },
        extra: {
          tag: item.prayerKey,
          prayerKey: item.prayerKey,
          routeTarget: item.routeTarget,
        },
      };
    });

    if (toSchedule.length > 0) {
      await plugin.schedule({ notifications: toSchedule });
    }
    return true;
  } catch {
    return scheduledNative;
  }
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

/**
 * Audit tahap 11: sinkron jadwal multi-hari ke service worker PWA.
 * SW menyimpannya persisten dan memasang ulang timer/trigger saat bangun
 * (activate, periodic background sync, aplikasi dibuka). Ini best-effort
 * khas web tanpa server push; jaminan tanpa batas hanya di APK native.
 * Di APK fungsi ini tidak berjalan sama sekali.
 */
export async function syncRemindersToServiceWorker(
  items: ScheduledReminderSyncItem[]
): Promise<boolean> {
  if (typeof navigator === 'undefined' || !('serviceWorker' in navigator)) {
    return false;
  }
  if (isNativeNotificationCapable()) {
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
      // Periodic Background Sync: minta browser membangunkan SW berkala
      // untuk memasang ulang timer. Butuh PWA terpasang + izin browser;
      // kegagalan diabaikan, jalur lain tetap bekerja.
      try {
        const periodicSync = (
          reg as ServiceWorkerRegistration & {
            periodicSync?: {
              register: (tag: string, options: { minInterval: number }) => Promise<void>;
            };
          }
        ).periodicSync;
        await periodicSync?.register(PWA_PERIODIC_SYNC_TAG, {
          minInterval: 12 * 60 * 60 * 1000,
        });
      } catch {
        // Izin periodic sync ditolak/tidak didukung: best-effort saja.
      }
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
  const dispatched = getDispatchedHistory();

  for (const item of items) {
    if (dispatched[item.id] || DISPATCHED_IN_MEMORY.has(item.id)) continue;
    const delta = nowMs - item.triggerAtMs;
    if (delta >= 0 && delta <= 120_000) {
      DISPATCHED_IN_MEMORY.add(item.id);
      markReminderDispatched(item.id);
      const isMainPrayer = (item.kind ?? 'prayer') === 'prayer';
      await dispatchPrayerNotification({
        title: item.title,
        body: item.body,
        tag: item.id,
        prayerKey: item.prayerKey,
        routeTarget: item.routeTarget,
        image: item.image,
        adzanEnabled: isMainPrayer && settings.adzanEnabled,
        adzanTone: settings.adzanTone,
        sound: item.sound,
        vibrate: item.vibrate,
        emitInAppBanner: true,
      });
    }
  }
}

/**
 * Dispatches today's Nashira Daily insight notification at most once per calendar day
 * when enabled, outside Quiet Mode, and local clock is at or past 07:00.
 */
export async function notifyDailyInsightIfDue(
  settings: PrayerReminderSettings,
  nowDate: Date = new Date()
): Promise<boolean> {
  if (!settings.masterEnabled || settings.dailyInsightEnabled === false) return false;
  if (isQuietModeActive(nowDate.getTime())) return false;
  if (nowDate.getHours() < 7) return false;

  const perm = getNotificationPermissionState();
  if (perm !== 'granted') return false;

  const dateStamp = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
  if (typeof window !== 'undefined') {
    try {
      if (window.localStorage.getItem(DAILY_INSIGHT_SENT_DATE_KEY) === dateStamp) {
        return false;
      }
      window.localStorage.setItem(DAILY_INSIGHT_SENT_DATE_KEY, dateStamp);
    } catch {
      return false;
    }
  }

  const insight = resolveDailyInsight(nowDate);
  const res = await dispatchPrayerNotification({
    title: `${DAILY_INSIGHT_BRAND_PILL} · ${resolveDailyInsightThemeLabel(insight, 'ID')}`,
    body: `"${insight.entry.textId.trim()}" — ${insight.entry.source}`,
    tag: `${dateStamp}:daily-insight`,
    prayerKey: 'daily-insight',
    routeTarget: 'daily-insight',
    image: '/notif-scenes/wirid-pagi.png',
    adzanEnabled: false,
    sound: settings.soundEnabled,
    vibrate: settings.vibrateEnabled,
    emitInAppBanner: true,
  });
  return res.delivered;
}
