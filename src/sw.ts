/// <reference lib="webworker" />
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

import {
  PWA_PERIODIC_SYNC_TAG,
  PWA_SCHEDULE_CACHE_KEY,
  PWA_SCHEDULE_CACHE_NAME,
  PWA_TIMER_WINDOW_MS,
  PWA_TRIGGER_WINDOW_MS,
  buildPersistedPwaSchedule,
  parsePersistedPwaSchedule,
  selectArmableItems,
  selectDueWithinGrace,
  supportsNotificationTriggers,
  type PersistedPwaSchedule,
  type PwaScheduledReminderItem,
} from './services/pwaReminderSchedule';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
  TimestampTrigger?: new (timestamp: number) => unknown;
};

type ScheduledReminderItem = PwaScheduledReminderItem;

const activeTimers = new Map<string, ReturnType<typeof setTimeout>>();

self.skipWaiting();

self.addEventListener('activate', (event) => {
  // Audit tahap 11: SW yang baru aktif memasang ulang timer dari jadwal
  // persisten, karena timer lama mati bersama SW sebelumnya.
  event.waitUntil(
    (async () => {
      await self.clients.claim();
      await rearmPersistedSchedule();
    })()
  );
});

// Periodic Background Sync (bila browser mendukung dan izin diberikan):
// kesempatan berkala untuk memasang ulang timer tanpa aplikasi dibuka.
// Interval nyata ditentukan browser, ini best-effort, bukan jaminan.
self.addEventListener('periodicsync', (event) => {
  const periodicEvent = event as ExtendableEvent & { tag?: string };
  if (periodicEvent.tag === PWA_PERIODIC_SYNC_TAG) {
    periodicEvent.waitUntil(rearmPersistedSchedule());
  }
});

self.addEventListener('sync', (event) => {
  const syncEvent = event as ExtendableEvent & { tag?: string };
  if (syncEvent.tag === PWA_PERIODIC_SYNC_TAG) {
    syncEvent.waitUntil(rearmPersistedSchedule());
  }
});

cleanupOutdatedCaches();
precacheAndRoute(self.__WB_MANIFEST ?? []);

// Bundled offline Qur'an JSON (public/quran/): cache-first so the PWA keeps
// every surah/tafsir it has opened available offline. The APK ships the
// files locally and needs no network at all for reading.
registerRoute(
  ({ url }) => url.origin === self.location.origin && url.pathname.includes('/quran/'),
  new CacheFirst({
    cacheName: 'nashira-quran-bundle',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 260,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.origin === 'https://fonts.googleapis.com',
  new CacheFirst({
    cacheName: 'google-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

registerRoute(
  ({ url }) => url.origin === 'https://fonts.gstatic.com',
  new CacheFirst({
    cacheName: 'gstatic-fonts-cache',
    plugins: [
      new ExpirationPlugin({
        maxEntries: 10,
        maxAgeSeconds: 60 * 60 * 24 * 365,
      }),
      new CacheableResponsePlugin({
        statuses: [0, 200],
      }),
    ],
  })
);

async function showPrayerSystemNotification(payload: {
  title: string;
  body: string;
  tag: string;
  prayerKey?: string;
  routeTarget?: string;
  image?: string;
  vibrate?: boolean;
  sound?: boolean;
  showTriggerAtMs?: number;
}) {
  const fallbackScene =
    payload.prayerKey &&
    ['tahajud', 'subuh', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya'].includes(payload.prayerKey)
      ? `/notif-scenes/${payload.prayerKey}.png`
      : payload.prayerKey === 'wirid-pagi'
        ? '/notif-scenes/wirid-pagi.png'
        : payload.prayerKey === 'wirid-sore'
          ? '/notif-scenes/wirid-sore.png'
          : undefined;
  const image = payload.image ?? fallbackScene;

  const options: NotificationOptions & {
    vibrate?: number[];
    renotify?: boolean;
    image?: string;
    showTrigger?: unknown;
  } = {
    body: payload.body,
    icon: '/pwa-192x192.png',
    badge: '/nashira-icon-monochrome.png',
    tag: payload.tag,
    renotify: true,
    silent: payload.sound === false,
    data: {
      url: payload.routeTarget ? `/?open=${payload.routeTarget}` : '/',
      prayerKey: payload.prayerKey ?? 'prayer',
      routeTarget: payload.routeTarget ?? 'ibadah',
    },
  };
  if (image) {
    options.image = image;
  }
  if (payload.vibrate !== false) {
    options.vibrate = [220, 100, 220];
  }
  if (
    payload.showTriggerAtMs &&
    payload.showTriggerAtMs > Date.now() &&
    supportsNotificationTriggers(self) &&
    self.TimestampTrigger
  ) {
    options.showTrigger = new self.TimestampTrigger(payload.showTriggerAtMs);
  }
  await self.registration.showNotification(payload.title, options);
}

function clearAllScheduledTimers() {
  for (const timer of activeTimers.values()) {
    clearTimeout(timer);
  }
  activeTimers.clear();
}

async function loadPersistedSchedule(): Promise<PersistedPwaSchedule | null> {
  try {
    const cache = await caches.open(PWA_SCHEDULE_CACHE_NAME);
    const response = await cache.match(PWA_SCHEDULE_CACHE_KEY);
    if (!response) return null;
    return parsePersistedPwaSchedule(await response.text());
  } catch {
    return null;
  }
}

async function savePersistedSchedule(schedule: PersistedPwaSchedule): Promise<void> {
  try {
    const cache = await caches.open(PWA_SCHEDULE_CACHE_NAME);
    await cache.put(
      PWA_SCHEDULE_CACHE_KEY,
      new Response(JSON.stringify(schedule), {
        headers: { 'Content-Type': 'application/json' },
      })
    );
  } catch {
    // Cache Storage tidak tersedia: timer sesi ini tetap dipasang.
  }
}

async function cancelPendingTriggeredNotifications(): Promise<void> {
  try {
    const pending = await self.registration.getNotifications({
      includeTriggered: true,
    } as GetNotificationOptions & { includeTriggered: boolean });
    for (const notification of pending) {
      const trigger = (
        notification as Notification & { showTrigger?: { timestamp?: number } | null }
      ).showTrigger;
      if (trigger && typeof trigger.timestamp === 'number' && trigger.timestamp > Date.now()) {
        notification.close();
      }
    }
  } catch {
    // Browser tanpa Notification Triggers: tidak ada yang perlu dibatalkan.
  }
}

async function armSchedule(schedule: PersistedPwaSchedule): Promise<void> {
  clearAllScheduledTimers();
  const nowMs = Date.now();
  const firedIds = new Set(schedule.firedIds);

  // Item yang baru lewat saat SW mati: tampilkan sekali dalam tenggang.
  for (const item of selectDueWithinGrace(schedule, nowMs)) {
    firedIds.add(item.id);
    await showPrayerSystemNotification({
      title: item.title,
      body: item.body,
      tag: item.id,
      prayerKey: item.prayerKey,
      routeTarget: item.routeTarget,
      image: item.image,
      sound: item.sound,
      vibrate: item.vibrate,
    });
  }

  const useTriggers = supportsNotificationTriggers(self);
  if (useTriggers) {
    await cancelPendingTriggeredNotifications();
    for (const item of selectArmableItems(schedule, nowMs, PWA_TRIGGER_WINDOW_MS)) {
      await showPrayerSystemNotification({
        title: item.title,
        body: item.body,
        tag: item.id,
        prayerKey: item.prayerKey,
        routeTarget: item.routeTarget,
        image: item.image,
        sound: item.sound,
        vibrate: item.vibrate,
        showTriggerAtMs: item.triggerAtMs,
      });
    }
  } else {
    // Jalur timer: hanya jendela 24 jam. Bila SW dimatikan browser,
    // timer hilang; jadwal persisten dipasang ulang saat SW bangun lagi
    // (activate, periodic sync, atau aplikasi dibuka). Best-effort.
    for (const item of selectArmableItems(schedule, nowMs, PWA_TIMER_WINDOW_MS)) {
      const delayMs = item.triggerAtMs - nowMs;
      const timerId = setTimeout(() => {
        activeTimers.delete(item.id);
        void (async () => {
          const current = (await loadPersistedSchedule()) ?? schedule;
          if (current.firedIds.includes(item.id)) return;
          await savePersistedSchedule(
            buildPersistedPwaSchedule(current.items, [...current.firedIds, item.id], Date.now())
          );
          await showPrayerSystemNotification({
            title: item.title,
            body: item.body,
            tag: item.id,
            prayerKey: item.prayerKey,
            routeTarget: item.routeTarget,
            image: item.image,
            sound: item.sound,
            vibrate: item.vibrate,
          });
        })();
      }, delayMs);
      activeTimers.set(item.id, timerId);
    }
  }

  await savePersistedSchedule(
    buildPersistedPwaSchedule(schedule.items, [...firedIds], Date.now())
  );
}

async function rearmPersistedSchedule(): Promise<void> {
  const schedule = await loadPersistedSchedule();
  if (!schedule || schedule.items.length === 0) return;
  await armSchedule(schedule);
}

self.addEventListener('message', (event) => {
  const data = event.data as
    | {
        type: 'SHOW_PRAYER_NOTIFICATION';
        payload: {
          title: string;
          body: string;
          tag: string;
          prayerKey?: string;
          routeTarget?: string;
          image?: string;
          vibrate?: boolean;
          sound?: boolean;
        };
      }
    | {
        type: 'SCHEDULE_PRAYER_REMINDERS';
        payload: { items: ScheduledReminderItem[] };
      }
    | undefined;

  if (!data) return;

  if (data.type === 'SHOW_PRAYER_NOTIFICATION') {
    event.waitUntil(showPrayerSystemNotification(data.payload));
    return;
  }

  if (data.type === 'SCHEDULE_PRAYER_REMINDERS') {
    event.waitUntil(
      (async () => {
        const previous = await loadPersistedSchedule();
        const schedule = buildPersistedPwaSchedule(
          data.payload.items ?? [],
          previous?.firedIds ?? [],
          Date.now()
        );
        await savePersistedSchedule(schedule);
        await armSchedule(schedule);
      })()
    );
  }
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const notifData = (event.notification.data as { url?: string; routeTarget?: string; prayerKey?: string } | undefined) ?? {};
  const targetUrl = notifData.url ?? '/';

  event.waitUntil(
    self.clients
      .matchAll({ type: 'window', includeUncontrolled: true })
      .then((clientList) => {
        for (const client of clientList) {
          if ('focus' in client) {
            client.postMessage({
              type: 'NASHIRA_NOTIFICATION_CLICK',
              routeTarget: notifData.routeTarget,
              prayerKey: notifData.prayerKey,
            });
            return client.focus();
          }
        }
        return self.clients.openWindow(targetUrl);
      })
  );
});
