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
  assert.ok(workflow.includes('"1.4.5": 104055'));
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

test('v1.4.6 Item 1: Per-palette Android 12+ native splash themes on all 10 activity-alias entries & Echo Pulse polish', () => {
  const workflow = read('.github/workflows/release-apk.yml') + read('scripts/prepare-android.py') + read('scripts/configure-signing.py') + read('scripts/release-notes.py');
  const expectedStyles = [
    'NashiraGreen',
    'MintLavender',
    'SamudraBlue',
    'LavenderViolet',
    'LimeCitrus',
    'KremHangat',
    'TerracottaCoral',
    'RoseQuartz',
    'SlateMonochrome',
    'Burgundy',
  ];
  assert.ok(workflow.includes('Theme.Nashira.Splash.{style_name}'));
  for (const styleName of expectedStyles) {
    assert.ok(workflow.includes(`"${styleName}"`), `Missing palette style name ${styleName}`);
  }
  assert.ok(workflow.includes('adaptive-foreground-432.png'));
  assert.ok(workflow.includes('ic_splash_logo_${slug}.png'));
  assert.ok(workflow.includes('android:theme="@style/Theme.Nashira.Splash.{style_name}"'));
  assert.ok(workflow.includes('values-v31'));
  assert.ok(workflow.includes('values-night-v31'));
  assert.ok(workflow.includes('android:windowSplashScreenAnimatedIcon'));
  assert.ok(workflow.includes('android:windowSplashScreenIconBackgroundColor'));
  assert.ok(workflow.includes('nashira_neutral_splash_bg'));
  assert.ok(!workflow.includes('@mipmap/ic_launcher_foreground'));
  // Ensure static shortcuts remain excluded
  assert.ok(!workflow.includes('android:resource="@xml/shortcuts"'));

  const css = read('src/styles/profile-settings.css');
  const echoBlock = css.slice(css.indexOf('.nashira-splash-v5-echo {'), css.indexOf('.nashira-splash-v5-echo--1'));
  assert.ok(echoBlock.includes('background: transparent;'));
  assert.ok(echoBlock.includes('border: none;'));
  assert.ok(echoBlock.includes('box-shadow: none;'));
});

test('v1.4.6 Item 2: All 5 Bottom Navigation icons use the uniform SVG family (idle outline + active solid)', () => {
  const nav = read('src/components/shell/BottomNavigationBar.tsx');
  assert.ok(!nav.includes('const OutlineIcon = item.icon;'));
  assert.ok(nav.includes('M4.2 10.6a2.6 2.6 0 0 1 1-2l5.2-4.2')); // beranda idle
  assert.ok(nav.includes('M13.6 3.7a2.6 2.6 0 0 0-3.2 0')); // beranda active
  assert.ok(nav.includes('M12 6.8C10.7 5.2 8.7 4.5 6 4.5')); // bacaan idle
  assert.ok(nav.includes('M11.1 6.2C9.8 4.8 7.9 4.2 5.7 4.2')); // bacaan active
  assert.ok(nav.includes('M19.8 14.3A7.8 7.8 0 0 1 9.7 4.2')); // ibadah idle
  assert.ok(nav.includes('M20.2 14.2a.8.8 0 0 0-.96-.98')); // ibadah active
  assert.ok(nav.includes('cx="9.2" cy="7.7" r="3.1"')); // komunitas idle
  assert.ok(nav.includes('cx="16.3" cy="8.4" r="2.65"')); // komunitas active
  assert.ok(nav.includes('cx="12" cy="7.5" r="3.6"')); // profil idle
  assert.ok(nav.includes('cx="12" cy="7.5" r="3.8"')); // profil active
});

test('v1.4.6 Item 3: WhatsApp Dukungan opens +62 815-8663-2947 externally without placeholder toast', () => {
  const subViews = read('src/features/settings/ProfileSubViews.tsx');
  assert.ok(!subViews.includes('WA belum diatur'));
  assert.ok(subViews.includes('081586632947'));
  assert.ok(!subViews.includes('+62 815-8663-2947'));
  assert.ok(subViews.includes('6281586632947'));
  assert.ok(subViews.includes('https://wa.me/'));
  assert.ok(subViews.includes('openExternalUrl'));

  const workflow = read('.github/workflows/release-apk.yml') + read('scripts/prepare-android.py') + read('scripts/configure-signing.py') + read('scripts/release-notes.py');
  assert.ok(workflow.includes('public boolean openExternalUrl(final String rawUrl)'));
  assert.ok(workflow.includes('Intent.ACTION_VIEW'));
});
