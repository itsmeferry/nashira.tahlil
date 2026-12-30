import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import {
  DAILY_INSIGHTS_POOL,
  resolveDailyInsight,
  syncRemoteDailyInsights,
} from '../src/data/dailyInsights';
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
import { SEED_PRAYERS, SEED_PRAYER_COMMENTS, seedPrayerBaseId } from '../src/data/seedPrayers';
import {
  PRAYER_PAGE_SIZE,
  PRAYER_REACTION_META,
  mergePrayersWithSeeds,
} from '../src/services/prayerRoomUtils';
import { getLocaleExt } from '../src/data/localeExtensions';

function walkSrc(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkSrc(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

test('v1.0.17-rc release metadata, versionCode 100173, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.10');
  assert.equal(compareAppVersions('1.0.16-rc', 'v1.4.10'), 1);

  const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
  assert.equal(pkg.version, '1.4.10');

  const versionJson = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'public/version.json'), 'utf8')
  );
  assert.equal(versionJson.version, '1.4.10');
  assert.equal(versionJson.versionCode, 104105);
  assert.equal(versionJson.tagName, 'v1.4.10');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.10/nashira-v1.4.10.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.10'));

  const workflow = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const readme = fs.readFileSync(path.join(process.cwd(), 'README.md'), 'utf8');
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = fs.readFileSync(path.join(process.cwd(), 'CHANGELOG.md'), 'utf8');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.17-rc]'));
});

test('v1.0.17-rc dailyInsights has 100+ curated quotes and remote sync rejects non-HTTPS safely', async () => {
  assert.ok(
    DAILY_INSIGHTS_POOL.length >= 100,
    `Expected >= 100 insights, got ${DAILY_INSIGHTS_POOL.length}`
  );
  const insight = resolveDailyInsight(new Date(2026, 11, 21, 6, 30, 0));
  assert.ok(insight.entry.textId.length > 10);
  assert.ok(insight.entry.source.length > 3);
  assert.equal(typeof syncRemoteDailyInsights, 'function');

  // Offline / unconfigured sync should never throw and return { synced: false, addedCount: 0 } cleanly
  const res = await syncRemoteDailyInsights('http://insecure.example.com/insights.json');
  assert.equal(res.synced, false);
  assert.equal(res.addedCount, 0);
});

test('v1.0.17-rc daily-insight notification schedules at 07:00 and respects Quiet Mode', () => {
  assert.equal(DEFAULT_REMINDER_SETTINGS.dailyInsightEnabled, true);
  assert.equal(isNonCriticalNotification('daily-insight'), true);

  const regionSelection = createDefaultRegionSelection();
  const now = new Date('2026-12-20T22:00:00.000Z'); // 05:00 WIB on 21 Dec 2026
  const schedule = calculateKemenagPrayerSchedule(
    regionSelection.region,
    regionSelection.region.timezone,
    now
  );

  const activeItems = buildUpcomingReminderItems(
    schedule,
    regionSelection,
    { ...DEFAULT_REMINDER_SETTINGS, dailyInsightEnabled: true },
    now
  );
  const insightItem = activeItems.find((item) => item.prayerKey === 'daily-insight');
  assert.ok(insightItem, 'Expected daily-insight scheduled notification item');
  assert.equal(insightItem.routeTarget, 'daily-insight');
  assert.equal(
    formatTimeInIndonesianZone(new Date(insightItem.triggerAtMs), regionSelection.region.timezone),
    '07:00'
  );

  const disabledItems = buildUpcomingReminderItems(
    schedule,
    regionSelection,
    { ...DEFAULT_REMINDER_SETTINGS, dailyInsightEnabled: false },
    now
  );
  assert.equal(
    disabledItems.some((item) => item.prayerKey === 'daily-insight'),
    false,
    'daily-insight must not schedule when toggle is disabled'
  );
});

test('v1.0.17-rc seedPrayers has 30+ entries with synced commentCount and reactionCounts', () => {
  assert.ok(SEED_PRAYERS.length >= 30);
  let commentedSeeds = 0;

  for (const seed of SEED_PRAYERS) {
    const comments = SEED_PRAYER_COMMENTS[seedPrayerBaseId(seed.id)] ?? [];
    assert.equal(
      seed.commentCount,
      comments.length,
      `commentCount mismatch for ${seed.id}`
    );
    if (comments.length > 0) commentedSeeds += 1;

    assert.ok(seed.reactionCounts, `Missing reactionCounts on ${seed.id}`);
    const totalReactions =
      seed.reactionCounts.aamiin + seed.reactionCounts.doa + seed.reactionCounts.berkah;
    assert.equal(
      totalReactions,
      seed.amenCount,
      `reactionCounts sum mismatch for ${seed.id}`
    );
  }
  assert.ok(commentedSeeds >= 28, `Expected almost all seeds commented, got ${commentedSeeds}`);
});

test('v1.0.17-rc pagination size 10, one timeline latest-on-top, reaction meta & quickReplies', () => {
  assert.equal(PRAYER_PAGE_SIZE, 10);
  assert.equal(PRAYER_REACTION_META.find((r) => r.id === 'aamiin')?.emoji, '🤲');
  assert.equal(PRAYER_REACTION_META.find((r) => r.id === 'doa')?.emoji, '🙏');
  assert.equal(PRAYER_REACTION_META.find((r) => r.id === 'berkah')?.emoji, '😇');

  const realOlder = {
    ...SEED_PRAYERS[0],
    id: 'real_older',
    isSeed: false,
    createdAtMs: 1000,
  };
  const realNewer = {
    ...SEED_PRAYERS[0],
    id: 'real_newer',
    isSeed: false,
    createdAtMs: 5000,
  };
  const merged = mergePrayersWithSeeds([realOlder, realNewer], SEED_PRAYERS);
  for (let i = 1; i < merged.length; i += 1) {
    assert.ok(merged[i - 1].createdAtMs >= merged[i].createdAtMs);
  }
  assert.ok(merged.some((p) => p.id === 'real_newer'));
  assert.ok(merged.some((p) => p.isSeed === true));

  const idExt = getLocaleExt('ID');
  const enExt = getLocaleExt('EN');
  assert.ok(idExt.prayerRoom.quickReplies.length >= 4);
  assert.ok(enExt.prayerRoom.quickReplies.length >= 4);
  assert.ok(idExt.prayerRoom.paginationPrev.length > 0);
  assert.ok(idExt.prayerRoom.paginationNext.length > 0);
});

test('v1.0.17-rc Beranda slow transition, PrayerRoomView pagination/FAB/emoji/moderation & firestore.rules', () => {
  const berandaSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );
  assert.ok(berandaSrc.includes('7800'));

  const cssSrc = fs.readFileSync(path.join(process.cwd(), 'src/index.css'), 'utf8');
  assert.ok(cssSrc.includes('600ms cubic-bezier(0.22, 1, 0.36, 1)'));
  assert.ok(cssSrc.includes('.nashira-emoji-pop'));

  const prayerViewSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/community/PrayerRoomView.tsx'),
    'utf8'
  );
  assert.ok(prayerViewSrc.includes('PRAYER_PAGE_SIZE'));
  assert.ok(prayerViewSrc.includes('canModerateAll'));
  assert.ok(prayerViewSrc.includes('quickReplies'));
  assert.ok(prayerViewSrc.includes('komunitas-action-dock'));
  assert.ok(prayerViewSrc.includes('fab-row'));
  assert.ok(prayerViewSrc.includes('fab-titip-doa'));

  const rulesSrc = fs.readFileSync(path.join(process.cwd(), 'firestore.rules'), 'utf8');
  assert.ok(
    rulesSrc.includes('isOwner(existing().authorId) || isDeveloperAccount()'),
    'prayer_requests delete must allow developer moderation'
  );
  assert.ok(
    rulesSrc.includes('|| isDeveloperAccount()'),
    'comments delete must allow developer moderation'
  );

  // Global hygiene audit
  for (const file of walkSrc(path.join(process.cwd(), 'src'))) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(/<select\b/.test(content), false, `Found native <select> in ${file}`);
    assert.equal(/Minta Doa/.test(content), false, `Found "Minta Doa" in ${file}`);
    assert.equal(/\bSparkles\b/.test(content), false, `Found Sparkles in ${file}`);
  }
});
