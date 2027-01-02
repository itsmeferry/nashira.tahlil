import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { resolveDailyInsight } from '../src/data/dailyInsights';
import {
  DEFAULT_REMINDER_SETTINGS,
  calculateKemenagPrayerSchedule,
  createDefaultRegionSelection,
  formatTimeInIndonesianZone,
} from '../src/services/prayerTimesService';
import {
  buildUpcomingReminderItems,
  isNonCriticalNotification,
} from '../src/services/prayerNotificationService';
import { MAX_VISIBLE_POST_REACTIONS } from '../src/services/prayerRoomUtils';

function readText(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.3.1 release metadata, versionCode 104065, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.15');
  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.15');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
  };
  assert.equal(versionJson.version, '1.4.15');
  assert.equal(versionJson.versionCode, 104155);
  assert.equal(versionJson.tagName, 'v1.4.15');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.15/nashira-v1.4.15.apk'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('NashiraMediaBridge'));
  assert.ok(workflow.includes('android.permission.WRITE_EXTERNAL_STORAGE'));
  assert.ok(workflow.includes('android:maxSdkVersion="28"'));
  assert.ok(workflow.includes('else if ("daily-insight".equals(prayerKey)) target = "daily-insight";'));
  assert.ok(workflow.includes('1010, 1011, 1012, 1013, 1014, 1015, 1021, 1022, 1023, 1024, 1025, 1026'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));
});

test('v1.3.1 back navigation listeners guard topmost overlays LIFO across modals and sheets', () => {
  for (const rel of [
    'src/features/community/PrayerRoomView.tsx',
    'src/features/worship/TasbihView.tsx',
    'src/components/ScheduleSyncBundleModal.tsx',
    'src/components/auth/NashiraAuthModal.tsx',
    'src/components/InsightShareStudioModal.tsx',
  ]) {
    const src = readText(rel);
    assert.ok(src.includes('nashira-handle-back'), `Missing nashira-handle-back in ${rel}`);
    assert.ok(src.includes('defaultPrevented'), `Missing defaultPrevented guard in ${rel}`);
  }
});

test('v1.3.1 compact toast, Android gallery bridge, reaction picker without X, max 3 chips & profile hero', () => {
  const toast = readText('src/components/GlobalToast.tsx');
  assert.ok(toast.includes('min(78vw, 240px)'));
  assert.ok(toast.includes('text-[11.5px]'));
  assert.equal(toast.includes('backdropFilter'), false);

  const shareStudio = readText('src/components/InsightShareStudioModal.tsx');
  assert.ok(shareStudio.includes('NashiraAndroidMedia'));
  assert.ok(shareStudio.includes('saveImageToGallery'));
  assert.ok(shareStudio.includes('Tersimpan ke Galeri'));

  const prayerRoom = readText('src/features/community/PrayerRoomView.tsx');
  assert.equal(MAX_VISIBLE_POST_REACTIONS, 3);
  assert.ok(prayerRoom.includes('selectTopPostReactions('));
  assert.equal(prayerRoom.includes('rotate-45'), false, 'Expanded reaction picker must not show X close button');

  const profileSubViews = readText('src/features/settings/ManageProfileView.tsx');
  assert.ok(profileSubViews.includes('data-profile-hero-card="true"'));
  assert.ok(profileSubViews.includes('Bingkai terkunci'));

  const backdrop = readText('src/components/profile/DynamicProfileHeroBackdrop.tsx');
  assert.ok(backdrop.includes('STAGGERED_BRICK_SLOTS'));
  for (const motif of [
    'emerald-minimal',
    'cahaya-tilawah',
    'istiqomah-dzikir',
    'khatam-majelis',
    'verified-seal',
  ]) {
    assert.ok(backdrop.includes(`data-profile-hero-motif="${motif}"`));
  }
});

test('v1.3.1 daily insight pushes full quote of the day every morning at 07:00 for 7 consecutive days offline', () => {
  assert.equal(isNonCriticalNotification('daily-insight'), true);

  const regionSelection = createDefaultRegionSelection();
  const now = new Date('2026-12-20T22:00:00.000Z'); // 05:00 WIB on 21 Dec 2026
  const schedule = calculateKemenagPrayerSchedule(
    regionSelection.region,
    regionSelection.region.timezone,
    now
  );

  const items = buildUpcomingReminderItems(
    schedule,
    regionSelection,
    { ...DEFAULT_REMINDER_SETTINGS, dailyInsightEnabled: true },
    now
  );
  const insightItems = items.filter((item) => item.prayerKey === 'daily-insight');
  assert.equal(insightItems.length, 7, 'Expected 7 consecutive daily-insight alarms');
  assert.equal(insightItems[0].nativeId, 1010);
  assert.deepEqual(
    insightItems.slice(1).map((i) => i.nativeId),
    [1021, 1022, 1023, 1024, 1025, 1026]
  );

  for (const item of insightItems) {
    assert.equal(item.routeTarget, 'daily-insight');
    assert.equal(
      formatTimeInIndonesianZone(new Date(item.triggerAtMs), regionSelection.region.timezone),
      '07:00'
    );
    const resolved = resolveDailyInsight(new Date(item.triggerAtMs));
    assert.ok(
      item.body.includes(resolved.entry.textId.trim()),
      'Notification body must contain the full quote for that exact day'
    );
    assert.ok(item.body.includes(resolved.entry.source));
  }

  const reminderPanel = readText('src/components/PrayerReminderPanel.tsx');
  assert.ok(reminderPanel.includes('07:00'));
  assert.equal(reminderPanel.includes('06:30'), false);
});
