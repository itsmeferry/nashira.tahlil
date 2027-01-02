import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { OFFICIAL_TAGLINE } from '../src/data/languages';
import { compareAppVersions } from '../src/services/apkUpdateService';

const root = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

test('v1.4.18 release metadata, versionCode 104185, README, CHANGELOG, VERSIONING & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.18');
  assert.equal(compareAppVersions('1.4.2', 'v1.4.18'), 1);

  const pkg = JSON.parse(readText('package.json'));
  assert.equal(pkg.version, '1.4.18');

  const versionJson = JSON.parse(readText('public/version.json'));
  assert.equal(versionJson.version, '1.4.18');
  assert.equal(versionJson.versionCode, 104185);
  assert.equal(versionJson.tagName, 'v1.4.18');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.18/nashira-v1.4.18.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.18'));
  assert.ok(Array.isArray(versionJson.highlights) && versionJson.highlights.length === 4);

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('v1.4.6'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.18/i.test(readme));
  assert.ok(readme.includes(OFFICIAL_TAGLINE));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));
  assert.ok(changelog.includes('v1.4.15'));
  const match = changelog.match(/^### `v1\.4\.18`[^\n]*\n([\s\S]*?)(?=\n## \[|\n### `?v|\n<details>|$)/m);
  assert.ok(match && match[1].trim().length > 0);

  const versioning = readText('docs/VERSIONING.md');
  assert.ok(versioning.includes('104065'));
  assert.ok(versioning.includes('1.4.6'));
  assert.equal(OFFICIAL_TAGLINE, 'Your Islamic Companion');
});

test('v1.4.6 unifies BARU micro pill, Global Borderless, Good Shadow & Light Theme recalibration', () => {
  const profileCss = readText('src/styles/profile-settings.css');
  assert.ok(profileCss.includes('.nashira-badge-new'));
  assert.ok(profileCss.includes('.nashira-update-badge'));
  assert.ok(profileCss.includes('.nashira-onb-pal-new'));
  assert.ok(profileCss.includes('height: 18px'));
  assert.ok(profileCss.includes('padding: 0 7px'));
  assert.ok(profileCss.includes('box-shadow: none'));
  assert.ok(profileCss.includes('border: none'));

  const tokensCss = readText('src/styles/tokens.css');
  assert.ok(tokensCss.includes('--good-shadow-sm'));
  assert.ok(tokensCss.includes('--good-shadow-md'));
  assert.ok(tokensCss.includes('--good-shadow-fab'));
  assert.ok(tokensCss.includes('--app-border: transparent'));
  assert.ok(tokensCss.includes('--app-border-subtle: transparent'));
  assert.ok(tokensCss.includes('--card-border: 0px solid transparent'));
  assert.ok(tokensCss.includes('--nashira-outline: transparent'));

  const indexCss = readText('src/index.css');
  assert.ok(indexCss.includes('.nashira-brand-circle'));
  assert.ok(indexCss.includes('.ibadah-pill-scroller'));
  assert.ok(indexCss.includes('scale(0.97)'));
  assert.ok(indexCss.includes('cubic-bezier(0.2, 0, 0, 1)'));
});

test('v1.4.6 polishes Beranda circular logo, Ibadah zero-bounce scroller, NotificationCenter & ManageProfileView', () => {
  const topBar = readText('src/components/shell/TopAppBar.tsx');
  assert.ok(topBar.includes('variant="circle"'));

  const brandMark = readText('src/components/NashiraBrandMark.tsx');
  assert.ok(brandMark.includes('nashira-brand-circle'));

  const ibadah = readText('src/features/worship/IbadahHub.tsx');
  assert.ok(ibadah.includes('ibadah-pill-scroller'));
  assert.ok(!ibadah.includes('cubic-bezier(0.34, 1.56, 0.64, 1)'));

  const notif = readText('src/components/NotificationCenterModal.tsx');
  assert.ok(!notif.includes('SlidersHorizontal'));
  assert.ok(notif.includes('onMarkOneUnread'));
  assert.ok(notif.includes('requestAnimationFrame'));
  assert.ok(notif.includes('translate3d'));
  assert.ok(notif.includes('Tandai semua dibaca'));

  const manageProfile = readText('src/features/settings/ManageProfileView.tsx');
  assert.ok(manageProfile.includes('CheckCircle2'));
  assert.ok(manageProfile.includes('top-2.5 right-2.5'));

  const lainnya = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('CheckCircle2'));
});

test('v1.4.6 Android native dynamic icons, monochrome notifications, dedupe guard & widget polish', () => {
  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('ic_stat_nashira'));
  assert.ok(workflow.includes('ic_notif_theme_'));
  assert.ok(workflow.includes('MainActivityAlias_nashira_green'));
  assert.ok(workflow.includes('ShortcutManagerCompat'));
  assert.ok(workflow.includes('syncThemeAppearance'));
  assert.ok(workflow.includes('lastNotifiedKey_'));
  assert.ok(workflow.includes('16dp'));

  const themeEngine = readText('src/design-system/themeEngine.ts');
  assert.ok(themeEngine.includes('syncThemeAppearance'));
});
