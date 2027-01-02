import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';

const read = (rel: string) => fs.readFileSync(rel, 'utf8');

test('v1.4.18 release metadata, versionCode 104185, README, CHANGELOG (3 visible + 5 details) & VERSIONING', () => {
  assert.equal(NASHIRA_VERSION, '1.4.18');
  assert.equal(compareAppVersions('1.4.6', 'v1.4.18'), 1);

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
  const detailsIdx = changelog.indexOf('<details>');
  assert.ok(detailsIdx > 0, 'CHANGELOG must contain <details> archive block');
  const visibleSection = changelog.slice(0, detailsIdx);
  const archiveSection = changelog.slice(detailsIdx);
  const visibleCount = (visibleSection.match(/^### `v\d+\.\d+\.\d+`/gm) || []).length;
  const archiveCount = (archiveSection.match(/^- `v\d+\.\d+\.\d+`/gm) || []).length;
  assert.equal(visibleCount, 3, 'CHANGELOG must show 3 latest versions outside <details>');
  assert.equal(archiveCount, 5, 'CHANGELOG must archive 5 older versions inside <details>');
  assert.ok(visibleSection.includes('### `v1.4.18`'));
  assert.ok(visibleSection.includes('### `v1.4.17`'));
  assert.ok(visibleSection.includes('### `v1.4.16`'));
  assert.ok(archiveSection.includes('- `v1.4.15`'));

  const versioning = read('docs/VERSIONING.md');
  assert.ok(versioning.includes('104065'));
  assert.ok(versioning.includes('1.4.6'));
});

test('v1.4.6 Item 1: Dynamic Splash Screen v5 lives on cold-start launch, NOT Onboarding Slide 1', () => {
  const launchSplash = read('src/components/DynamicLaunchSplash.tsx');
  assert.ok(launchSplash.includes('data-launch-splash="v5"'));
  assert.ok(launchSplash.includes('nashira-launch-splash-v5'));
  assert.ok(launchSplash.includes('nashira-splash-v5-echo'));
  assert.ok(launchSplash.includes('OFFICIAL_TAGLINE'));

  const app = read('src/App.tsx');
  assert.ok(app.includes('<DynamicLaunchSplash'));
  assert.ok(app.includes('launchSplashVisible'));

  const modal = read('src/components/SplashAndOnboardingModal.tsx');
  assert.ok(!modal.includes('nashira-onb-root--splash-v5'));
  assert.ok(!modal.includes('nashira-splash-v5-echo'));
  assert.ok(!modal.includes('nashira-splash-v5-stage'));

  const css = read('src/styles/profile-settings.css');
  assert.ok(css.includes('.nashira-launch-splash-v5'));
  assert.ok(css.includes('@keyframes nashiraSplashEchoPulse'));
});

test('v1.4.6 Item 2: Single deterministic prayer notification ID & exactly one displayed icon (system small icon only)', () => {
  const prayerSvc = read('src/services/prayerNotificationService.ts');
  assert.ok(prayerSvc.includes('computeDeterministicPrayerNotifId'));
  assert.ok(prayerSvc.includes('extractDateKeyFromTrigger'));
  assert.ok(prayerSvc.includes('displayNotifId'));
  assert.ok(prayerSvc.includes('dateKey'));

  const workflow = read('.github/workflows/release-apk.yml') + read('scripts/prepare-android.py') + read('scripts/configure-signing.py') + read('scripts/release-notes.py');
  assert.ok(workflow.includes('resolveDisplayNotifId'));
  assert.ok(workflow.includes('notif_custom_collapsed.xml'));
  assert.ok(workflow.includes('notif_custom_expanded.xml'));
  assert.ok(workflow.includes('setCustomContentView'));
  assert.ok(workflow.includes('setCustomBigContentView'));
  assert.ok(workflow.includes('setCustomHeadsUpContentView'));
  assert.ok(!workflow.includes('DecoratedCustomViewStyle'));
  // Exactly one icon is displayed: Android/One UI draws setSmallIcon in the
  // notification header, so the custom RemoteViews must not add a second icon
  // (no left icon view, no large icon) — otherwise the icon shows twice.
  assert.ok(workflow.includes('.setSmallIcon(smallIconRes)'));
  assert.ok(!workflow.includes('notif_left_icon'));
  assert.ok(!workflow.includes('setLargeIcon'));
  assert.ok(!workflow.includes('renderCircularIconBitmap'));
  // Custom views stay for the scene banner and the stop-adzan button.
  assert.ok(workflow.includes('notif_scene_image'));
  assert.ok(workflow.includes('notif_stop_btn'));
});

test('v1.4.6 Item 3: Dynamic 108x108 Canvas shortcuts without immutable static manifest metadata', () => {
  const workflow = read('.github/workflows/release-apk.yml') + read('scripts/prepare-android.py') + read('scripts/configure-signing.py') + read('scripts/release-notes.py');
  assert.ok(workflow.includes('int size = 108;'));
  assert.ok(workflow.includes('Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)'));
  assert.ok(workflow.includes('pickReadableGlyphColor'));
  assert.ok(workflow.includes('removeAllDynamicShortcuts'));
  assert.ok(workflow.includes('dyn_nashira_quran'));
  assert.ok(workflow.includes('dyn_nashira_kiblat'));
  assert.ok(workflow.includes('dyn_nashira_tasbih'));
  assert.ok(workflow.includes('dyn_nashira_jadwal'));
  // Ensure static android.app.shortcuts meta-data is stripped rather than injected
  assert.ok(!workflow.includes('android:resource="@xml/shortcuts"'));
});
