import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import {
  PWA_DUE_GRACE_MS,
  PWA_TIMER_WINDOW_MS,
  buildPersistedPwaSchedule,
  filterPwaScheduleItems,
  parsePersistedPwaSchedule,
  selectArmableItems,
  selectDueWithinGrace,
  supportsNotificationTriggers,
  type PwaScheduledReminderItem,
} from '../src/services/pwaReminderSchedule';

const NOW = Date.UTC(2026, 11, 30, 5, 0, 0);

function item(id: string, triggerAtMs: number): PwaScheduledReminderItem {
  return {
    id,
    prayerKey: 'subuh',
    title: `Judul ${id}`,
    body: 'Isi',
    triggerAtMs,
    sound: true,
    vibrate: true,
  };
}

test('tahap 11: jadwal PWA persisten hanya item masa depan dalam horizon, unik dan urut', () => {
  const items = [
    item('b', NOW + 2 * 60 * 60 * 1000),
    item('a', NOW + 60 * 60 * 1000),
    item('a', NOW + 60 * 60 * 1000),
    item('lewat', NOW - 1000),
    item('jauh', NOW + 30 * 24 * 60 * 60 * 1000),
  ];
  assert.deepEqual(
    filterPwaScheduleItems(items, NOW).map((entry) => entry.id),
    ['a', 'b']
  );
});

test('tahap 11: parse jadwal persisten menolak data rusak, menerima yang sah', () => {
  assert.equal(parsePersistedPwaSchedule(null), null);
  assert.equal(parsePersistedPwaSchedule('{rusak'), null);
  assert.equal(parsePersistedPwaSchedule('{"version":2,"items":[]}'), null);
  const schedule = buildPersistedPwaSchedule([item('a', NOW + 1000)], ['a', 'asing'], NOW);
  const parsed = parsePersistedPwaSchedule(JSON.stringify(schedule));
  assert.deepEqual(parsed?.items.map((entry) => entry.id), ['a']);
  assert.deepEqual(parsed?.firedIds, ['a']);
});

test('tahap 11: item baru lewat dalam tenggang ditampilkan sekali, yang lama tidak', () => {
  const schedule = buildPersistedPwaSchedule(
    [
      item('baru-lewat', NOW - 5 * 60 * 1000),
      item('lama', NOW - PWA_DUE_GRACE_MS - 1000),
      item('sudah', NOW - 60 * 1000),
      item('nanti', NOW + 60 * 1000),
    ],
    ['sudah'],
    NOW - PWA_DUE_GRACE_MS
  );
  assert.deepEqual(
    selectDueWithinGrace(schedule, NOW).map((entry) => entry.id),
    ['baru-lewat']
  );
});

test('tahap 11: timer hanya dipasang untuk jendela 24 jam dan belum ditampilkan', () => {
  const schedule = buildPersistedPwaSchedule(
    [
      item('dekat', NOW + 60 * 60 * 1000),
      item('besok-lusa', NOW + PWA_TIMER_WINDOW_MS + 1000),
      item('sudah', NOW + 30 * 60 * 1000),
    ],
    ['sudah'],
    NOW
  );
  assert.deepEqual(
    selectArmableItems(schedule, NOW, PWA_TIMER_WINDOW_MS).map((entry) => entry.id),
    ['dekat']
  );
});

test('tahap 11: Notification Triggers hanya dipakai bila terdeteksi', () => {
  assert.equal(supportsNotificationTriggers(null), false);
  assert.equal(supportsNotificationTriggers({}), false);
  assert.equal(
    supportsNotificationTriggers({
      TimestampTrigger: class {},
      Notification: { prototype: {} },
    }),
    false
  );
  assert.equal(
    supportsNotificationTriggers({
      TimestampTrigger: class {},
      Notification: { prototype: { showTrigger: null } },
    }),
    true
  );
});

test('tahap 11: SW memasang ulang dari jadwal persisten di activate dan periodic sync', () => {
  const sw = readFileSync(new URL('../src/sw.ts', import.meta.url), 'utf8');
  assert.match(sw, /rearmPersistedSchedule/);
  assert.match(sw, /periodicsync/);
  assert.match(sw, /PWA_SCHEDULE_CACHE_NAME/);
  assert.match(sw, /supportsNotificationTriggers\(self\)/);
  const service = readFileSync(
    new URL('../src/services/prayerNotificationService.ts', import.meta.url),
    'utf8'
  );
  assert.match(service, /periodicSync\?\.register\(PWA_PERIODIC_SYNC_TAG/);
  assert.match(service, /isNativeNotificationCapable\(\)\) \{\s*return false;/);
  const hook = readFileSync(new URL('../src/hooks/usePrayerTracker.ts', import.meta.url), 'utf8');
  assert.match(hook, /syncRemindersToServiceWorker\(nativeHorizonItems\)/);
  assert.match(hook, /addEventListener\('online', reschedule\)/);
  assert.match(hook, /visibilityState === 'visible'\) reschedule\(\)/);
});

test('tahap 11: copy PWA jujur best-effort, bukan janji seperti APK', () => {
  const panel = readFileSync(
    new URL('../src/components/PrayerReminderPanel.tsx', import.meta.url),
    'utf8'
  );
  assert.match(panel, /best-effort/);
  assert.match(panel, /gunakan APK Android/);
  assert.match(panel, /!isNativeNotificationCapable\(\)/);
});

test('tahap 11: splash/theme-color mengikuti palet tersimpan sebelum paint', () => {
  const indexHtml = readFileSync(new URL('../index.html', import.meta.url), 'utf8');
  const tokens = JSON.parse(
    readFileSync(new URL('../shared/design-tokens/tokens.json', import.meta.url), 'utf8')
  ) as {
    palettes: Record<
      string,
      {
        light: { background: string; primary: string };
        dark: { background: string; primary: string };
      }
    >;
  };
  // theme-color meta harus sebelum script inline agar bisa diubah pre-paint.
  assert.ok(indexHtml.indexOf('name="theme-color"') < indexHtml.indexOf('nashira_theme_settings_v1'));
  assert.match(indexHtml, /themeMeta\.setAttribute\('content', primary\)/);
  assert.match(indexHtml, /setProperty\('--nashira-bg', bg\)/);
  for (const [paletteId, scheme] of Object.entries(tokens.palettes)) {
    for (const mode of ['light', 'dark'] as const) {
      assert.ok(
        indexHtml.includes(`'${paletteId}': '${scheme[mode].background}'`),
        `${paletteId} ${mode} background splash tidak sinkron token`
      );
      assert.ok(
        indexHtml.includes(`'${paletteId}': '${scheme[mode].primary}'`),
        `${paletteId} ${mode} primary theme-color tidak sinkron token`
      );
    }
  }
  const viteConfig = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8');
  assert.match(
    viteConfig,
    new RegExp(`background_color: '${tokens.palettes['nashira-green'].light.background}'`)
  );
  assert.match(
    viteConfig,
    new RegExp(`theme_color: '${tokens.palettes['nashira-green'].light.primary}'`)
  );
});
