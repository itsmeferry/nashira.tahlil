import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { BRAND_ICON_THEME_DIR, getBrandIconUrl, OFFICIAL_HD_LOGO_URL } from '../src/design-system/brandIcons';
import {
  OFFICIAL_TAGLINE,
  OFFICIAL_DESCRIPTION_SHORT,
  OFFICIAL_DESCRIPTION_LONG,
} from '../src/data/languages';
import { compareAppVersions } from '../src/services/apkUpdateService';

const root = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');
const exists = (rel: string) => fs.existsSync(path.join(root, rel));

test('v1.4.18 release metadata, versionCode 104185, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.18');
  assert.equal(compareAppVersions('1.4.1', 'v1.4.18'), 1);

  const pkg = JSON.parse(readText('package.json'));
  assert.equal(pkg.version, '1.4.18');

  const versionJson = JSON.parse(readText('public/version.json'));
  assert.equal(versionJson.version, '1.4.18');
  assert.equal(versionJson.versionCode, 104185);
  assert.equal(versionJson.tagName, 'v1.4.18');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.18/nashira-v1.4.18.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.18'));
  assert.equal(versionJson.highlights.length, 4);

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('docs/android-launcher-pack/res'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));
  assert.ok(changelog.includes('v1.4.15'));
  assert.ok(changelog.includes('v1.4.18'));
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg'));
  assert.ok(changelog.includes('docs/branding/readme/footer.svg'));
  assert.ok(changelog.includes('<details>'));

  // Verify workflow regex extracts v1.4.18 bullets from Package 4 CHANGELOG format
  const match = changelog.match(/^### `v1\.4\.18`[^\n]*\n([\s\S]*?)(?=\n## \[|\n### `?v|\n<details>|$)/m);
  assert.ok(match && match[1].trim().length > 0);
  const versioningDoc = readText('docs/VERSIONING.md');
  assert.ok(versioningDoc.includes('Nashira Icon Launcher Pack v2'));

  const versioning = readText('docs/VERSIONING.md');
  assert.ok(versioning.includes('104065'));
  assert.ok(versioning.includes('1.4.6'));
});

test('Icon Launcher Pack v2: master HD logo, 10 dynamic theme icons, PWA icons & Android mipmaps', () => {
  assert.ok(exists('public/assets/brand-icons/manifest.json'));
  assert.ok(exists(`public${OFFICIAL_HD_LOGO_URL}`));

  const palettes = Object.keys(BRAND_ICON_THEME_DIR);
  assert.equal(palettes.length, 10);
  for (const palette of palettes) {
    const dir = BRAND_ICON_THEME_DIR[palette as keyof typeof BRAND_ICON_THEME_DIR];
    for (const variant of ['transparent-512', 'squircle-512', 'round-512', 'adaptive-foreground-432'] as const) {
      assert.ok(exists(`public/assets/brand-icons/themes/${dir}/${variant}.png`), `Missing ${dir}/${variant}.png`);
    }
    assert.ok(getBrandIconUrl(palette as keyof typeof BRAND_ICON_THEME_DIR, 'squircle').startsWith('/assets/brand-icons/themes/'));
  }

  for (const pwa of [
    'public/apple-touch-icon.png',
    'public/favicon-32x32.png',
    'public/favicon-64x64.png',
    'public/pwa-192x192.png',
    'public/pwa-512x512.png',
    'public/pwa-512x512-maskable.png',
  ]) {
    assert.ok(exists(pwa), `Missing ${pwa}`);
  }

  assert.ok(exists('docs/android-launcher-pack/res/mipmap-xxxhdpi/ic_launcher_monochrome.png'));
  assert.ok(exists('docs/android-launcher-pack/res/mipmap-xxxhdpi/ic_launcher.png'));
  assert.ok(exists('docs/android-launcher-pack/res/mipmap-anydpi-v26/ic_launcher.xml'));

  const brandMark = readText('src/components/NashiraBrandMark.tsx');
  assert.ok(brandMark.includes("getBrandIconUrl(theme.palette, isCircle ? 'transparent' : 'squircle')"));
  const themeEngine = readText('src/design-system/themeEngine.ts');
  assert.ok(themeEngine.includes("getBrandIconUrl(palette, 'squircle')"));
});

test('Onboarding Redesign v4: Global No-Border, Good Shadow, 6 feature pills, 2x5 palette grid & 5 feature cards', () => {
  const onboarding = readText('src/components/SplashAndOnboardingModal.tsx');
  assert.ok(onboarding.includes('data-onboarding-version="v4"'));
  assert.ok(onboarding.includes('data-splash-feature-pills="6"'));
  assert.ok(onboarding.includes('data-onboarding-palette-grid="2x5"'));
  assert.ok(onboarding.includes('data-onboarding-features="5"'));
  assert.ok(onboarding.includes('nashira-onb-root'));
  assert.ok(onboarding.includes('Kalender Nusantara & Kalkulator Ibadah'));
  assert.ok(onboarding.includes('10 palet warna Material You (termasuk Burgundy)'));
  assert.ok(onboarding.includes('copy.splashTagline'));

  const css = readText('src/styles/profile-settings.css');
  assert.ok(css.includes('.nashira-onb-root'));
  assert.ok(css.includes('.nashira-onb-palette-grid'));
  assert.ok(css.includes('.nashira-onb-pal-new'));
  assert.ok(css.includes('box-shadow: none'));
});

test('Official branding & GitHub README/Docs Nashira Green SVG packs', () => {
  assert.equal(OFFICIAL_TAGLINE, 'Your Islamic Companion');
  assert.equal(
    OFFICIAL_DESCRIPTION_SHORT,
    'Pendamping ibadah harian yang tenang, lengkap, dan siap menemani tanpa koneksi.',
  );
  assert.ok(OFFICIAL_DESCRIPTION_LONG.includes('10 palet warna Material You'));

  const metadata = JSON.parse(readText('metadata.json'));
  assert.ok(metadata.description.includes(OFFICIAL_TAGLINE) && metadata.description.includes(OFFICIAL_DESCRIPTION_SHORT));

  const indexHtml = readText('index.html');
  assert.ok(indexHtml.includes(OFFICIAL_DESCRIPTION_SHORT));
  assert.ok(indexHtml.includes('favicon-32x32.png'));
  assert.ok(indexHtml.includes('favicon-64x64.png'));

  const readme = readText('README.md');
  assert.ok(readme.includes('VERSION-V1.4.18'));
  assert.ok(readme.includes('docs/branding/readme/header.svg'));
  assert.ok(readme.includes('docs/branding/readme/footer.svg'));
  assert.ok(readme.includes(OFFICIAL_TAGLINE));

  for (const doc of [
    'LICENSE.md',
    'COPYRIGHT.md',
    'NOTICE.md',
    'SECURITY.md',
    'CONTRIBUTING.md',
    'CHANGELOG.md',
    'docs/BRAND.md',
  ]) {
    assert.ok(exists(doc), `Missing ${doc}`);
  }
  assert.ok(exists('docs/branding/docs/license.svg'));
  assert.ok(exists('docs/branding/docs/changelog.svg'));
});
