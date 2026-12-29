import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import { SEED_PRAYERS, computeCumulativeDummyPrayerDays } from '../src/data/seedPrayers';
import { getScopedProfileStorageKey } from '../src/services/profileService';

const read = (rel: string) => fs.readFileSync(rel, 'utf8');

test('v1.4.4 release metadata, versionCode 104045, README, CHANGELOG, VERSIONING & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.4');
  assert.equal(compareAppVersions('1.4.3', 'v1.4.4'), 1);

  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.version, '1.4.4');

  const versionJson = JSON.parse(read('public/version.json'));
  assert.equal(versionJson.version, '1.4.4');
  assert.equal(versionJson.versionCode, 104045);
  assert.equal(versionJson.tagName, 'v1.4.4');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.4/nashira-v1.4.4.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.4'));
  assert.equal(versionJson.highlights.length, 4);

  const workflow = read('.github/workflows/release-apk.yml');
  assert.ok(workflow.includes('"1.4.4": 104045'));
  assert.ok(workflow.includes('v1.4.4'));

  const readme = read('README.md');
  assert.ok(readme.includes('VERSION-V1.4.4'));
  assert.ok(readme.includes('Your Islamic Companion'));

  const changelog = read('CHANGELOG.md');
  assert.ok(changelog.includes('### `v1.4.4`'));
  assert.ok(changelog.includes('### `v1.4.3`'));
  assert.ok(changelog.includes('### `v1.4.2`'));
  assert.ok(changelog.includes('<details>'));

  const versioning = read('docs/VERSIONING.md');
  assert.ok(versioning.includes('104045'));
  assert.ok(versioning.includes('1.4.4'));
});

test('v1.4.4 Dynamic Splash Screen v5, anti-flash cold start & flat onboarding swatches', () => {
  const indexHtml = read('index.html');
  assert.ok(indexHtml.includes("nashira.theme.palette.v1"));
  assert.ok(indexHtml.includes("nashira.theme.mode.v1"));
  assert.ok(indexHtml.includes("'burgundy': '#120A0D'"));
  assert.ok(indexHtml.includes("'burgundy': '#FCF4F6'"));

  const css = read('src/styles/profile-settings.css');
  assert.ok(css.includes('.nashira-onb-root--splash-v5'));
  assert.ok(css.includes('@keyframes nashiraSplashEchoPulse'));
  assert.ok(css.includes('border-radius: 10px'));

  const modal = read('src/components/SplashAndOnboardingModal.tsx');
  assert.ok(modal.includes('nashira-onb-root--splash-v5'));
  assert.ok(modal.includes('nashira-splash-v5-echo'));
  assert.ok(modal.includes('copy.splashTagline'));

  const workflow = read('.github/workflows/release-apk.yml');
  assert.ok(workflow.includes('resolveSavedBgColor'));
  assert.ok(workflow.includes('windowSplashScreenIconBackgroundColor'));
  assert.ok(workflow.includes('webView.setBackgroundColor(savedBgColor)'));
});

test('v1.4.4 dynamic color shortcuts across 10 palettes (no hardcoded #0B4B3A circle)', () => {
  const workflow = read('.github/workflows/release-apk.yml');
  const start = workflow.indexOf('"ic_shortcut_quran.xml"');
  const end = workflow.indexOf('for name, content in widget_drawables.items():');
  assert.ok(start > 0 && end > start);
  const shortcutBlock = workflow.slice(start, end);
  assert.ok(!shortcutBlock.includes('#0B4B3A'), 'Shortcut XMLs must not bake hardcoded #0B4B3A circle');
  assert.ok(workflow.includes('DrawableCompat.setTint(wrapped, primaryColor)'));
  assert.ok(workflow.includes('syncThemeAppearanceFull'));
  assert.ok(workflow.includes('applySavedShortcuts(this)'));
  assert.ok(workflow.includes('case "burgundy": return isDark ? "#591B2C" : "#F4DAE2";'));

  const themeEngine = read('src/design-system/themeEngine.ts');
  assert.ok(themeEngine.includes('syncThemeAppearanceFull'));
});

test('v1.4.4 solid header pill, notification fixes, Mutabaah & cumulative Titip Doa', () => {
  const css = read('src/styles/profile-settings.css');
  assert.ok(css.includes('.nashira-profile-title-pill'));
  assert.ok(css.includes('color-mix(in srgb, var(--primary) 6%, #FFFFFF)'));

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
