/// <reference lib="webworker" />
import { CacheableResponsePlugin } from 'workbox-cacheable-response';
import { ExpirationPlugin } from 'workbox-expiration';
import { cleanupOutdatedCaches, precacheAndRoute } from 'workbox-precaching';
import { registerRoute } from 'workbox-routing';
import { CacheFirst } from 'workbox-strategies';

declare const self: ServiceWorkerGlobalScope & {
  __WB_MANIFEST: Array<{ url: string; revision: string | null }>;
};

interface ScheduledReminderItem {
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

const activeTimers = new Map<string, ReturnType<typeof setTimeout>>();

self.skipWaiting();

self.addEventListener('activate', (event) => {
  event.waitUntil(self.clients.claim());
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
  await self.registration.showNotification(payload.title, options);
}

function clearAllScheduledTimers() {
  for (const timer of activeTimers.values()) {
    clearTimeout(timer);
  }
  activeTimers.clear();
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
    clearAllScheduledTimers();
    const nowMs = Date.now();
    for (const item of data.payload.items ?? []) {
      const delayMs = item.triggerAtMs - nowMs;
      if (delayMs > 0 && delayMs <= 24 * 60 * 60 * 1000) {
        const timerId = setTimeout(() => {
          activeTimers.delete(item.id);
          void showPrayerSystemNotification({
            title: item.title,
            body: item.body,
            tag: item.id,
            prayerKey: item.prayerKey,
            routeTarget: item.routeTarget,
            image: item.image,
            sound: item.sound,
            vibrate: item.vibrate,
          });
        }, delayMs);
        activeTimers.set(item.id, timerId);
      }
    }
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
