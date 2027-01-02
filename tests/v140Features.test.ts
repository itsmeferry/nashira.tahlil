import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import {
  BURGUNDY_SWATCH_PREVIEW,
  NASHIRA_PALETTES,
  PALETTE_LIST,
} from '../src/design-system/tokens';
import { OFFICIAL_TAGLINE } from '../src/data/languages';

const root = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

function relativeLuminance(hex: string): number {
  const parts = hex
    .replace('#', '')
    .match(/.{2}/g)
    ?.map((x) => parseInt(x, 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  assert.ok(parts && parts.length === 3, `Invalid hex color: ${hex}`);
  return 0.2126 * parts[0] + 0.7152 * parts[1] + 0.0722 * parts[2];
}

function contrastRatio(hexA: string, hexB: string): number {
  const l1 = Math.max(relativeLuminance(hexA), relativeLuminance(hexB));
  const l2 = Math.min(relativeLuminance(hexA), relativeLuminance(hexB));
  return (l1 + 0.05) / (l2 + 0.05);
}

test('v1.4.0 release metadata, versionCode 104065, README, CHANGELOG, DESIGN_SYSTEM & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.17');
  assert.equal(compareAppVersions('1.3.1', 'v1.4.17'), 1);

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.17');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
  };
  assert.equal(versionJson.version, '1.4.17');
  assert.equal(versionJson.versionCode, 104175);
  assert.equal(versionJson.tagName, 'v1.4.17');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.17/nashira-v1.4.17.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.17'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('v1.4.6'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.17/i.test(readme));
  assert.ok(readme.includes('10%20PALET%20WARNA'));
  assert.ok(readme.includes('Burgundy'));
  assert.ok(readme.includes(OFFICIAL_TAGLINE));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));
  assert.ok(changelog.includes('v1.4.6'));

  const versioning = readText('docs/VERSIONING.md');
  assert.ok(versioning.includes('104065'));
  assert.ok(versioning.includes('1.4.6'));

  const designDoc = readText('docs/DESIGN_SYSTEM.md');
  assert.ok(designDoc.includes('burgundy'));
  assert.ok(designDoc.includes('ProfileHeaderPill'));
  assert.ok(designDoc.includes('Your Islamic Companion'));
});

test('v1.4.0 adds 10th palette Burgundy with valid swatch preview, schema enum & WCAG AA contrast', () => {
  assert.equal(PALETTE_LIST.length, 10);
  const burgundy = NASHIRA_PALETTES.burgundy;
  assert.ok(burgundy, 'Burgundy palette missing from NASHIRA_PALETTES');
  assert.equal(burgundy.label, 'Burgundy');
  assert.equal(burgundy.description, 'Wine & Champagne mewah hangat');

  assert.equal(burgundy.light.primary, '#801531');
  assert.equal(burgundy.dark.primary, '#E8829C');

  assert.equal(BURGUNDY_SWATCH_PREVIEW.barBg, '#230D14');
  assert.equal(BURGUNDY_SWATCH_PREVIEW.pillBg, '#6E142D');
  assert.equal(BURGUNDY_SWATCH_PREVIEW.inner, '#EE8DA6');
  assert.deepEqual(BURGUNDY_SWATCH_PREVIEW.dots, ['#EE8DA6', '#D9BAC3', '#E7C39B']);

  for (const mode of ['light', 'dark'] as const) {
    const scheme = burgundy[mode];
    assert.ok(contrastRatio(scheme.onSurface, scheme.surface) >= 4.5);
    assert.ok(contrastRatio(scheme.onSurfaceMuted, scheme.surface) >= 4.5);
    assert.ok(contrastRatio(scheme.onPrimary, scheme.primary) >= 4.5);
    assert.ok(contrastRatio(scheme.onPrimaryContainer, scheme.primaryContainer) >= 4.5);
  }

  const schema = JSON.parse(readText('shared/schemas/domain.schema.json')) as {
    properties?: {
      preferences?: { properties?: { palette?: { enum?: string[] } } };
    };
  };
  assert.ok(schema.properties?.preferences?.properties?.palette?.enum?.includes('burgundy'));

  const sharedTokens = JSON.parse(readText('shared/design-tokens/tokens.json')) as {
    palettes: Record<string, unknown>;
  };
  assert.ok('burgundy' in sharedTokens.palettes);

  const dynamicPalettes = JSON.parse(readText('public/assets/dynamic/palettes.json')) as {
    palettes: Record<string, unknown>;
  };
  assert.ok('burgundy' in dynamicPalettes.palettes);

  const tokensCss = readText('src/styles/tokens.css');
  assert.ok(tokensCss.includes("[data-palette='burgundy']"));
  assert.ok(tokensCss.includes(".dark[data-palette='burgundy']"));
});

test('v1.4.0 ProfileHeaderPill, Global No-Border System CSS, 2x5 palette grid & BARU badges', () => {
  const pill = readText('src/components/profile/ProfileHeaderPill.tsx');
  assert.ok(pill.includes('nashira-profile-header-wrap'));
  assert.ok(pill.includes('nashira-profile-title-pill'));
  assert.ok(pill.includes('data-profile-header-pill="true"'));
  assert.ok(pill.includes('data-profile-back-btn="true"'));

  const css = readText('src/styles/profile-settings.css');
  assert.ok(css.includes('height: 38px'));
  assert.ok(css.includes('padding: 0 7px'));
  assert.ok(css.includes('backdrop-filter: blur(22px)'));
  assert.ok(css.includes('var(--good-shadow-md)'));
  assert.ok(css.includes('height: 104px'));
  assert.ok(css.includes('grid-template-columns: repeat(2, minmax(0, 1fr))'));
  assert.ok(css.includes('border: none'));
  assert.ok(css.includes('box-shadow: none'));
  assert.ok(!css.includes('nashira-profile-title-pill-dot'));
  assert.ok(css.includes('contain: layout style paint'));

  const lainnya = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('data-palette-grid="2x5"'));
  assert.ok(lainnya.includes('data-palette-badge="new"'));
  assert.ok(lainnya.includes('data-menu-badge="theme-new"'));
  assert.ok(lainnya.includes('BURGUNDY_SWATCH_PREVIEW'));
  assert.ok(lainnya.includes('themePalettesSubtitle(activePaletteMeta.label, PALETTE_LIST.length)'));

  const subViews = readText('src/features/settings/ProfileSubViews.tsx');
  assert.ok(subViews.includes('ProfileHeaderPill'));

  const manageProfile = readText('src/features/settings/ManageProfileView.tsx');
  assert.ok(manageProfile.includes('nashira-profile-hero-card'));

  const bacaanHub = readText('src/features/reading/BacaanHub.tsx');
  assert.ok(bacaanHub.includes('ProfileHeaderPill'));

  const widgetModal = readText('src/components/PrayerWidgetModal.tsx');
  assert.ok(widgetModal.includes('ProfileHeaderPill'));
  assert.ok(widgetModal.includes('inModal'));

  const i18n = readText('src/data/i18n.ts');
  assert.ok(i18n.includes("'10 Palet'"));
  assert.ok(i18n.includes("'10 Palettes'"));
  assert.ok(!i18n.includes("'9 Palet'"));
  assert.ok(!i18n.includes("'9 Palettes'"));

  assert.equal(OFFICIAL_TAGLINE, 'Your Islamic Companion');
});
