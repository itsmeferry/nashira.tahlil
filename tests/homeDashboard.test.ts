import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  DASHBOARD_SECTION_IDS,
  HOME_BOOKMARKS_KEY,
  HOME_COMMUNITY_SUMMARY_KEY,
  HOME_READING_PROGRESS_KEY,
  HOME_READING_RESUME_KEY,
  HOME_RECENT_ACTIVITY_KEY,
  buildDemoDashboardSnapshot,
  readActualDashboardSnapshot,
  type KeyValueStorageLike,
} from '../src/features/dashboard/homeDashboardService.ts';
import {
  REGION_STORAGE_KEY,
  calculateKemenagPrayerSchedule,
  parseExplicitSavedRegionSelection,
} from '../src/services/prayerTimesService.ts';

const ROOT = process.cwd();

function createMemoryStorage(initial: Record<string, string> = {}): KeyValueStorageLike & {
  writes: number;
} {
  const map = new Map<string, string>(Object.entries(initial));
  const store: KeyValueStorageLike & { writes: number } = {
    writes: 0,
    getItem: (key) => map.get(key) ?? null,
    setItem: (key, value) => {
      store.writes += 1;
      map.set(key, value);
    },
    removeItem: (key) => {
      map.delete(key);
    },
  };
  return store;
}

test('HOME-01 BerandaView enforces Owner layout (Top Assalamu’alaikum Hero -> Prayer Schedule -> Menu Utama -> Continue Reading -> Community -> Recent) and reuses v1 components', () => {
  assert.deepEqual(
    DASHBOARD_SECTION_IDS,
    [
      'prayer-schedule',
      'quick-access',
      'continue-reading',
      'my-community',
      'recent-activity',
    ]
  );

  const berandaTsx = fs.readFileSync(
    path.join(ROOT, 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );

  const idxHero = berandaTsx.indexOf('data-home-supporting="welcome-header"');
  const idxPrayer = berandaTsx.indexOf('data-home-section="prayer-schedule"');
  const idxQuick = berandaTsx.indexOf('data-home-section="quick-access"');
  const idxContinue = berandaTsx.indexOf('data-home-section="continue-reading"');
  const idxCommunity = berandaTsx.indexOf('data-home-section="my-community"');
  const idxActivity = berandaTsx.indexOf('data-home-section="recent-activity"');

  assert.ok(idxHero > 0 && idxHero < idxPrayer);
  assert.ok(idxPrayer < idxQuick);
  assert.ok(idxQuick < idxContinue);
  assert.ok(idxContinue < idxCommunity);
  assert.ok(idxCommunity < idxActivity);

  // Verify reuse of existing NASHIRA components rather than reimplementation
  for (const reusedSymbol of [
    'usePrayerTracker',
    'PrayerCountdownTicker',
    'RegionPickerModal',
    'PrayerReminderModal',
    'EmptyAndErrorState',
    'Android17ProgressBar',
  ]) {
    assert.ok(berandaTsx.includes(reusedSymbol), `BerandaView must reuse ${reusedSymbol}`);
  }
});

test('HOME-01 Data Integrity: empty local storage yields zero fake PREVIEW_* data or default lastReading', () => {
  const emptyStorage = createMemoryStorage();
  const result = readActualDashboardSnapshot({ storage: emptyStorage });

  assert.equal(result.storageError, false);
  assert.equal(result.snapshot.continueReading, null);
  assert.equal(result.snapshot.bookmarkCount, 0);
  assert.equal(result.snapshot.bookmarksIsDemo, false);
  assert.equal(result.snapshot.community, null);
  assert.deepEqual(result.snapshot.recentActivities, []);
  assert.ok(result.snapshot.shalawatCount >= 14);

  // Prayer location must NOT silently fall back to Jakarta when REGION_STORAGE_KEY is unset
  const regionCheck = parseExplicitSavedRegionSelection(emptyStorage.getItem(REGION_STORAGE_KEY));
  assert.equal(regionCheck.selection, null);
  assert.equal(regionCheck.malformed, false);
});

test('HOME-01 validates real user records and isolates read-only DEMO mode without writing to storage', () => {
  const userStorage = createMemoryStorage({
    [HOME_READING_RESUME_KEY]: JSON.stringify({
      category: 'tahlil',
      contentId: 'tahlil_004',
      sequence: 4,
      updatedAt: '2026-12-04T08:00:00.000Z',
    }),
    [HOME_READING_PROGRESS_KEY]: JSON.stringify({
      tahlil: {
        completedCount: 4,
        totalCount: 12,
        lastContentId: 'tahlil_004',
        updatedAt: '2026-12-04T08:00:00.000Z',
      },
    }),
    [HOME_BOOKMARKS_KEY]: JSON.stringify([
      {
        id: 'bmk-user-1',
        category: 'yasin',
        contentId: 'yasin_036',
        title: 'Surah Yasin · Ayat 36',
        savedAt: '2026-12-04T07:00:00.000Z',
      },
    ]),
    [HOME_COMMUNITY_SUMMARY_KEY]: JSON.stringify({
      workspaceName: 'Majelis Warga RW 04',
      roleSummary: 'Koordinator jadwal',
      officerCount: 5,
    }),
    [HOME_RECENT_ACTIVITY_KEY]: JSON.stringify([
      {
        id: 'usr-act-1',
        kind: 'reading',
        title: 'Membaca Tahlil',
        progressLabel: 'Bagian 4 dari 12',
        timestamp: '2026-12-04T08:00:00.000Z',
      },
    ]),
    [REGION_STORAGE_KEY]: JSON.stringify({
      mode: 'manual',
      region: {
        id: 'makassar',
        name: 'Kota Makassar',
        province: 'Sulawesi Selatan',
        timezone: 'WITA',
        ianaTimezone: 'Asia/Makassar',
        utcOffsetHours: 8,
        latitude: -5.1477,
        longitude: 119.4327,
      },
      coordinates: { latitude: -5.1477, longitude: 119.4327 },
      updatedAt: '2026-12-04T08:00:00.000Z',
    }),
  });

  const actualRes = readActualDashboardSnapshot({ storage: userStorage });
  assert.equal(actualRes.storageError, false);
  assert.equal(actualRes.snapshot.continueReading?.category, 'tahlil');
  assert.equal(actualRes.snapshot.continueReading?.sequence, 4);
  assert.equal(actualRes.snapshot.continueReading?.progressPercent, 33);
  assert.equal(actualRes.snapshot.continueReading?.isDemo, false);
  assert.equal(actualRes.snapshot.bookmarkCount, 1);
  assert.equal(actualRes.snapshot.community?.workspaceName, 'Majelis Warga RW 04');
  assert.equal(actualRes.snapshot.community?.isDemo, false);
  assert.equal(actualRes.snapshot.recentActivities[0]?.isDemo, false);

  const regionRes = parseExplicitSavedRegionSelection(userStorage.getItem(REGION_STORAGE_KEY));
  assert.equal(regionRes.malformed, false);
  assert.equal(regionRes.selection?.region.timezone, 'WITA');
  const witaSchedule = calculateKemenagPrayerSchedule(
    regionRes.selection!.coordinates,
    regionRes.selection!.region.timezone,
    new Date('2026-12-04T04:00:00.000Z')
  );
  assert.equal(witaSchedule.slots.length, 5);

  // Demo overlay must stay strictly read-only, labeled DEMO, and never mutate storage or real snapshot
  const writesBefore = userStorage.writes;
  const demoSnapshot = buildDemoDashboardSnapshot(actualRes.snapshot);
  assert.equal(userStorage.writes, writesBefore);
  assert.equal(demoSnapshot.continueReading?.isDemo, true);
  assert.equal(demoSnapshot.bookmarksIsDemo, true);
  assert.equal(demoSnapshot.community?.isDemo, true);
  assert.ok(demoSnapshot.recentActivities.every((a) => a.isDemo));
  // Original actual snapshot remains unchanged
  assert.equal(actualRes.snapshot.continueReading?.category, 'tahlil');
  assert.equal(actualRes.snapshot.bookmarkCount, 1);
});

test('HOME-01 detects malformed storage payloads safely and keeps Task 02 App scope intact', () => {
  const brokenStorage = createMemoryStorage({
    [HOME_READING_RESUME_KEY]: '{"category":"invalid","sequence":999}',
    [HOME_RECENT_ACTIVITY_KEY]: '{broken',
  });
  const res = readActualDashboardSnapshot({ storage: brokenStorage });
  assert.equal(res.storageError, true);
  assert.equal(res.snapshot.continueReading, null);
  assert.deepEqual(res.snapshot.recentActivities, []);

  const brokenRegion = parseExplicitSavedRegionSelection('{broken');
  assert.equal(brokenRegion.malformed, true);
  assert.equal(brokenRegion.selection, null);

  const appTsx = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.ok(appTsx.includes('BerandaView'), 'App.tsx must mount refined BerandaView');
  assert.ok(!appTsx.includes('NashiraShell'), 'App.tsx must use AppShell rather than legacy NashiraShell');
  for (const routeTarget of ['BacaanHub', 'IbadahHub', 'KomunitasHub', 'LainnyaView']) {
    assert.ok(appTsx.includes(routeTarget), `App.tsx must map dashboard routes to ${routeTarget}`);
  }
});
