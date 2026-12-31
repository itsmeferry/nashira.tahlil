import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import {
  DEVELOPER_FRAME_EMAIL,
  DEVELOPER_FRAME_USERNAME,
  evaluateAvatarFrameUnlock,
  getAvatarFrameBadgeMeta,
  isDeveloperFrameAccount,
} from '../src/components/profile/avatarFrames';
import {
  NASHIRA_DAILY_CHANNEL_ID,
  buildUpcomingReminderItems,
} from '../src/services/prayerNotificationService';
import {
  DEFAULT_REMINDER_SETTINGS,
  calculateKemenagPrayerSchedule,
  createDefaultRegionSelection,
} from '../src/services/prayerTimesService';
import {
  DUMMY_PRAYER_SEED_SOURCE,
  SEED_PRAYERS,
  SEED_PRAYER_COMMENTS,
  generateDailyDummyPrayers,
} from '../src/data/seedPrayers';
import { resolveAtmosphericWidgetColors } from '../src/services/prayerWidgetService';

const root = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

test('v1.3.1 release metadata, versionCode 104065, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.12');
  assert.equal(compareAppVersions('1.2.0', 'v1.4.12'), 1);

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.12');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
  };
  assert.equal(versionJson.version, '1.4.12');
  assert.equal(versionJson.versionCode, 104125);
  assert.equal(versionJson.tagName, 'v1.4.12');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.12/nashira-v1.4.12.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.12'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('nashira_daily'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.12/i.test(readme));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));
});

test('v1.3.1 unifies footer safe area clearance token across scrollable views', () => {
  const css = readText('src/index.css');
  assert.ok(css.includes('--nashira-footer-clearance: calc(84px + env(safe-area-inset-bottom, 0px));'));

  const appShell = readText('src/components/shell/AppShell.tsx');
  assert.ok(appShell.includes('pb-[var(--nashira-footer-clearance)]'));

  const manageProfile = readText('src/features/settings/ManageProfileView.tsx');
  assert.equal(manageProfile.includes('max-w-2xl mx-auto pb-8'), false);

  const profileSubViews = readText('src/features/settings/ProfileSubViews.tsx');
  assert.equal(profileSubViews.includes('max-w-2xl mx-auto pb-8'), false);
});

test('v1.3.1 restores Yasin audio+subtitle bar and moves Tawassul Ahli Kubur to Tahlil with toggle', () => {
  const reader = readText('src/components/ContinuousReader.tsx');
  const globalBar = readText('src/components/GlobalMiniAudioBar.tsx');
  assert.ok(globalBar.includes('data-floating-audio-pill="true"'));
  assert.ok(reader.includes("tawassulMode?: 'embedded-card' | 'inline'"));
  assert.ok(reader.includes('data-tahlil-tawassul="inline"'));
  assert.equal(reader.includes("categoryKey === 'yasin'"), true);
  assert.equal(
    reader.includes("categoryKey === 'yasin' || categoryKey === 'tahlil'"),
    false,
    'Tawassul Ahli Kubur card must not render inside Surat Yasin'
  );

  const tahlilView = readText('src/features/reading/TahlilView.tsx');
  assert.ok(tahlilView.includes('data-tahlil-tawassul-toggle="true"'));
  assert.ok(tahlilView.includes('tawassulMode={tawassulMode}'));
});

test('v1.3.1 dynamic frame pill meta & developer auto-unlock 6/6 frames', () => {
  assert.equal(getAvatarFrameBadgeMeta('none', false), null);
  assert.equal(getAvatarFrameBadgeMeta('verified-seal', false)?.label, 'Verified');
  assert.equal(getAvatarFrameBadgeMeta('emerald-minimal', false)?.label, 'Emerald Minimal');
  assert.equal(getAvatarFrameBadgeMeta('cahaya-tilawah', false)?.label, 'Cahaya Tilawah');
  assert.equal(getAvatarFrameBadgeMeta('istiqomah-dzikir', false)?.label, 'Istiqomah Dzikir');
  assert.equal(getAvatarFrameBadgeMeta('khatam-majelis', false)?.label, 'Khatam & Majelis');

  assert.equal(isDeveloperFrameAccount({ email: DEVELOPER_FRAME_EMAIL }), true);
  assert.equal(isDeveloperFrameAccount({ username: `@${DEVELOPER_FRAME_USERNAME}` }), true);
  assert.equal(isDeveloperFrameAccount({ email: 'user@example.com', username: 'jamaah' }), false);

  const lockedFrames = ['verified-seal', 'cahaya-tilawah', 'istiqomah-dzikir', 'khatam-majelis'] as const;
  for (const frameId of lockedFrames) {
    const devStatus = evaluateAvatarFrameUnlock(frameId, {
      verifiedPercent: 0,
      email: DEVELOPER_FRAME_EMAIL,
      stats: {
        readingSessions: 0,
        dzikirStreakDays: 0,
        activeMajelisRooms: 0,
        completedKhatams: 0,
      },
    });
    assert.equal(devStatus.unlocked, true, `Developer should auto-unlock ${frameId}`);
  }
});

test('v1.3.1 Nashira Daily notification uses dynamic title and dedicated nashira_daily channel', () => {
  assert.equal(NASHIRA_DAILY_CHANNEL_ID, 'nashira_daily');

  const regionSelection = createDefaultRegionSelection();
  const now = new Date('2026-12-21T01:00:00.000Z');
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
  const insights = items.filter((item) => item.prayerKey === 'daily-insight');
  assert.equal(insights.length, 7);
  for (const item of insights) {
    assert.ok(item.title.startsWith('Nashira Daily · '));
  }

  const reminderPanel = readText('src/components/PrayerReminderPanel.tsx');
  assert.ok(reminderPanel.includes('Nashira Daily · Insight Islami Harian'));
});

test('v1.3.1 daily dummy Titip Doa generator seeds 2 posts/day with extended webp_96 reactions & flags', () => {
  const generated = generateDailyDummyPrayers(new Date('2026-12-22T12:00:00.000Z'), 16);
  // 2 slots/day, but today's evening slot has not arrived at midday yet.
  assert.equal(generated.length, 31);
  assert.ok(generated.every((p) => p.createdAtMs <= Date.parse('2026-12-22T12:00:00.000Z')));
  assert.ok(SEED_PRAYERS.every((p) => p.isDummy === true && p.seedSource === DUMMY_PRAYER_SEED_SOURCE));

  const hasExtendedReaction = generated.some((p) => {
    const r = p.reactionCounts;
    return Boolean(r && (r.syukur || r.masyaallah || r.alfatihah || r.dzikir || r.mantap || r.semangat || r.haru));
  });
  assert.equal(hasExtendedReaction, true);

  const hasLockedFrame = generated.some((p) =>
    ['cahaya-tilawah', 'istiqomah-dzikir', 'khatam-majelis'].includes(p.authorFrameId)
  );
  assert.equal(hasLockedFrame, true);

  const firstComments = SEED_PRAYER_COMMENTS.seed_doa_01 ?? [];
  assert.ok(firstComments.length > 0);
  assert.ok(firstComments.every((c) => c.isDummy === true && c.seedSource === DUMMY_PRAYER_SEED_SOURCE));
});

test('v1.3.1 keeps Shalawat Baca Utuh aligned and fixes PIN disable sync event', () => {
  const shalawat = readText('src/features/reading/ShalawatView.tsx');
  assert.ok(shalawat.includes('flex items-center justify-between gap-3 flex-nowrap'));

  const profileSvc = readText('src/services/profileService.ts');
  assert.ok(profileSvc.includes("export const SECURITY_PREFS_UPDATED_EVENT = 'nashira-security-prefs-updated';"));
  assert.ok(profileSvc.includes("removeItem('pinEnabled')"));
  assert.ok(profileSvc.includes("removeItem('pinHash')"));

  const lockGate = readText('src/components/BiometricLockGate.tsx');
  assert.ok(lockGate.includes('SECURITY_PREFS_UPDATED_EVENT'));

  const subViews = readText('src/features/settings/ProfileSubViews.tsx');
  assert.ok(subViews.includes('data-disable-pin-button="true"'));
});

test('v1.3.1 PrayerWidget dynamic themes differentiate Material You & Dark Elegant cleanly without sky photos', () => {
  const matLight = resolveAtmosphericWidgetColors({
    period: 'siang',
    phase: 'siang-terik',
    weather: 'heavy-rain',
    themeStyle: 'material-you',
    palette: 'samudra-blue',
    resolvedDark: false,
  });
  const matDark = resolveAtmosphericWidgetColors({
    period: 'siang',
    phase: 'siang-terik',
    weather: 'heavy-rain',
    themeStyle: 'material-you',
    palette: 'samudra-blue',
    resolvedDark: true,
  });
  const darkEle = resolveAtmosphericWidgetColors({
    period: 'siang',
    phase: 'siang-terik',
    weather: 'heavy-rain',
    themeStyle: 'dark-elegant',
    palette: 'nashira-green',
    resolvedDark: false,
  });

  assert.notEqual(matLight.bgTopColor, matDark.bgTopColor);
  assert.notEqual(matLight.textColor, matDark.textColor);
  assert.equal(darkEle.bgTopColor, '#090C12');

  const modalSrc = readText('src/components/PrayerWidgetModal.tsx');
  assert.ok(modalSrc.includes("'data-widget-featured-preview': size"));
  assert.ok(modalSrc.includes('requestPinAndroidWidget(size, prefs.themeStyle)'));
  assert.ok(modalSrc.includes('DarkElegantMosqueWatermark'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('boolean useSkyPhoto = !isMaterialYou && !isDarkElegant;'));
  assert.ok(workflow.includes('public boolean requestPinWidget(String size, String themeStyle)'));
});
