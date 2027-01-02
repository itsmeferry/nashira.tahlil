import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import { SEED_PRAYERS, computeCumulativeDummyPrayerDays } from '../src/data/seedPrayers';
import { getScopedProfileStorageKey } from '../src/services/profileService';

const read = (rel: string) => fs.readFileSync(rel, 'utf8');

test('v1.4.4 / v1.4.18 release metadata, versionCode 104185, README, CHANGELOG, VERSIONING & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.18');
  assert.equal(compareAppVersions('1.4.4', 'v1.4.18'), 1);

  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.version, '1.4.18');

  const versionJson = JSON.parse(read('public/version.json'));
  assert.equal(versionJson.version, '1.4.18');
  assert.equal(versionJson.versionCode, 104185);
  assert.equal(versionJson.tagName, 'v1.4.18');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.18/nashira-v1.4.18.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.18'));
  assert.equal(versionJson.highlights.length, 4);

  const workflow = read('.github/workflows/release-apk.yml') + read('scripts/prepare-android.py') + read('scripts/configure-signing.py') + read('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('v1.4.6'));

  const readme = read('README.md');
  assert.ok(readme.includes('VERSION-V1.4.18'));
  assert.ok(readme.includes('Your Islamic Companion'));

  const changelog = read('CHANGELOG.md');
  assert.ok(changelog.includes('### `v1.4.18`'));
  assert.ok(changelog.includes('`v1.4.6`'));
  assert.ok(changelog.includes('`v1.4.7`'));
  assert.ok(changelog.includes('<details>'));

  const versioning = read('docs/VERSIONING.md');
  assert.ok(versioning.includes('104065'));
  assert.ok(versioning.includes('1.4.6'));
});

test('v1.4.4 Dynamic Splash Screen v5 (moved to cold-start launch in v1.4.6), anti-flash & flat onboarding swatches', () => {
  const indexHtml = read('index.html');
  assert.ok(indexHtml.includes("nashira.theme.palette.v1"));
  assert.ok(indexHtml.includes("nashira.theme.mode.v1"));
  assert.ok(indexHtml.includes("'burgundy': '#120A0D'"));
  assert.ok(indexHtml.includes("'burgundy': '#FCF4F6'"));

  const css = read('src/styles/profile-settings.css');
  assert.ok(css.includes('.nashira-launch-splash-v5'));
  assert.ok(css.includes('@keyframes nashiraSplashEchoPulse'));
  assert.ok(css.includes('border-radius: 10px'));

  const launchSplash = read('src/components/DynamicLaunchSplash.tsx');
  assert.ok(launchSplash.includes('nashira-launch-splash-v5'));
  assert.ok(launchSplash.includes('nashira-splash-v5-echo'));

  const modal = read('src/components/SplashAndOnboardingModal.tsx');
  assert.ok(!modal.includes('nashira-splash-v5-echo'));
  assert.ok(modal.includes('copy.splashTagline'));

  const workflow = read('.github/workflows/release-apk.yml') + read('scripts/prepare-android.py') + read('scripts/configure-signing.py') + read('scripts/release-notes.py');
  assert.ok(workflow.includes('resolveSavedBgColor'));
  assert.ok(workflow.includes('windowSplashScreenIconBackgroundColor'));
  assert.ok(workflow.includes('webView.setBackgroundColor(savedBgColor)'));
});

test('v1.4.4 / v1.4.6 dynamic color shortcuts across 10 palettes via Canvas 108x108 bitmap', () => {
  const workflow = read('.github/workflows/release-apk.yml') + read('scripts/prepare-android.py') + read('scripts/configure-signing.py') + read('scripts/release-notes.py');
  assert.ok(workflow.includes('int size = 108;'));
  assert.ok(workflow.includes('Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)'));
  assert.ok(workflow.includes('removeAllDynamicShortcuts'));
  assert.ok(workflow.includes('syncThemeAppearanceFull'));
  assert.ok(workflow.includes('applySavedShortcuts(this)'));
  assert.ok(workflow.includes('case "burgundy": return isDark ? "#591B2C" : "#F4DAE2";'));

  const themeEngine = read('src/design-system/themeEngine.ts');
  assert.ok(themeEngine.includes('syncThemeAppearanceFull'));
});

test('v1.4.4 solid header pill, notification fixes, Mutabaah & cumulative Titip Doa', () => {
  const css = read('src/styles/profile-settings.css');
  assert.ok(css.includes('.nashira-profile-title-pill'));
  assert.ok(css.includes('rgb(calc(var(--primary-r)*0.06 + 239.7)'), 'pill memakai campuran channel RGB pengganti color-mix');

  const notif = read('src/components/NotificationCenterModal.tsx');
  assert.ok(notif.includes('Hapus'));
  assert.ok(!notif.includes("if (activeTab === 'unread' && unreadItems.length === 0)"));

  const mutabaah = read('src/components/DailyIbadahTrackerCard.tsx');
  assert.ok(mutabaah.includes('Sunrise'));
  assert.ok(mutabaah.includes('Sunset'));

  const prayerRoom = read('src/features/community/PrayerRoomView.tsx');
  assert.ok(prayerRoom.includes('data-deceased-pill="true"'));
  assert.ok(prayerRoom.includes("border: 'none'"));

  const daysA = computeCumulativeDummyPrayerDays(new Date(Date.UTC(2026, 11, 20)));
  const daysB = computeCumulativeDummyPrayerDays(new Date(Date.UTC(2026, 11, 25)));
  assert.ok(daysB > daysA);
  assert.ok(SEED_PRAYERS.length >= 32);
});

test('v1.4.4 sign-up redesign, slim morphing audio pill, synced highlight & Firestore-first profile', () => {
  const authFlow = read('src/components/auth/NashiraAuthFlow.tsx');
  assert.ok(authFlow.includes('Satu akun untuk lanjut ke NASHIRA di semua perangkat.'));
  assert.ok(authFlow.includes('nashira-auth-strength-track'));
  assert.ok(authFlow.includes('nashira-auth-suggest-pill'));

  const audioBar = read('src/components/GlobalMiniAudioBar.tsx');
  assert.ok(audioBar.includes('left-1/2 -translate-x-1/2'));
  assert.ok(audioBar.includes('44px') || audioBar.includes('w-[44px]') || audioBar.includes('h-[44px]'));
  assert.ok(audioBar.includes('104px') || audioBar.includes('w-[104px]'));

  const reader = read('src/components/ContinuousReader.tsx');
  assert.ok(reader.includes('requestAnimationFrame'));
  assert.ok(reader.includes('currentTime'));

  assert.equal(getScopedProfileStorageKey('abc123'), 'nashira_profile_abc123');
  const lainnya = read('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('loadUserProfileForUid'));
  assert.ok(lainnya.includes('saveUserProfileForUid'));
  assert.ok(lainnya.includes('createDefaultUserProfile'));
  assert.ok(lainnya.includes('syncUserProfileToFirestore(authUser.uid, next, true)'));
});
