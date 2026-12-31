import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import {
  LOCAL_RELEASE_HIGHLIGHTS,
  compareAppVersions,
  resolveReleaseHighlights,
} from '../src/services/apkUpdateService';
import { OFFICIAL_TAGLINE } from '../src/data/languages';

const root = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

test('v1.4.6 release metadata, versionCode 104065, highlights & locked tagline', () => {
  assert.equal(NASHIRA_VERSION, '1.4.12');
  assert.equal(compareAppVersions('1.4.0', 'v1.4.12'), 1);

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.12');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
    highlights?: Array<{ title: string; description: string }>;
  };
  assert.equal(versionJson.version, '1.4.12');
  assert.equal(versionJson.versionCode, 104125);
  assert.equal(versionJson.tagName, 'v1.4.12');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.12/nashira-v1.4.12.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.12'));
  assert.ok(Array.isArray(versionJson.highlights) && versionJson.highlights.length === 4);

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('v1.4.6'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.11/i.test(readme));
  assert.ok(readme.includes(OFFICIAL_TAGLINE));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));

  const versioning = readText('docs/VERSIONING.md');
  assert.ok(versioning.includes('104065'));
  assert.ok(versioning.includes('1.4.6'));

  assert.equal(OFFICIAL_TAGLINE, 'Your Islamic Companion');
});

test('v1.4.6 fixes Burgundy BARU badge inline and removes ProfileHeaderPill dot', () => {
  const pill = readText('src/components/profile/ProfileHeaderPill.tsx');
  assert.ok(!pill.includes('nashira-profile-title-pill-dot'));

  const css = readText('src/styles/profile-settings.css');
  assert.ok(!css.includes('.nashira-profile-title-pill-dot'));
  assert.ok(!css.includes('.nashira-badge-new--card-corner'));
  assert.ok(!css.includes('.nashira-badge-new-dot'));
  assert.ok(!css.includes('@keyframes nashiraNewDotPulse'));
  assert.ok(css.includes('height: 18px'));
  assert.ok(css.includes('padding: 0 7px'));
  assert.ok(css.includes('.nashira-palette-card-header'));
  assert.ok(css.includes('border: none'));
  assert.ok(css.includes('box-shadow: none'));

  const lainnya = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('nashira-palette-card-header'));
  assert.ok(!lainnya.includes('nashira-badge-new--card-corner'));
  assert.ok(!lainnya.includes('nashira-badge-new-dot'));
});

test('v1.4.6 App Updates card shows Apa yang Baru with offline fallback', () => {
  assert.equal(LOCAL_RELEASE_HIGHLIGHTS.length, 4);
  const offlineFallback = resolveReleaseHighlights({});
  assert.equal(offlineFallback.length, 4);
  assert.equal(offlineFallback[0].title, 'Palet Burgundy');

  const custom = resolveReleaseHighlights({
    highlights: [{ title: 'Test', description: 'Deskripsi ringkas' }],
  });
  assert.equal(custom.length, 1);
  assert.equal(custom[0].title, 'Test');

  const lainnya = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('data-whats-new-card="true"'));
  assert.ok(lainnya.includes('nashira-update-whats-new'));
  assert.ok(lainnya.includes('nashira-update-num'));
  assert.ok(lainnya.includes('resolveReleaseHighlights'));
});

test('v1.4.6 enforces global no-border tokens and removes profile row dividers', () => {
  const tokensCss = readText('src/styles/tokens.css');
  assert.ok(tokensCss.includes('--app-border: transparent'));
  assert.ok(tokensCss.includes('--app-border-subtle: transparent'));
  assert.ok(tokensCss.includes('--card-border: 0px solid transparent'));

  const indexCss = readText('src/index.css');
  assert.ok(indexCss.includes('--app-border: transparent'));
  assert.ok(indexCss.includes(':focus-visible'));

  const lainnya = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(!lainnya.includes('className="nashira-row-divider"'));

  const subViews = readText('src/features/settings/ProfileSubViews.tsx');
  assert.ok(!subViews.includes('className="nashira-row-divider"'));

  const bacaanHub = readText('src/features/reading/BacaanHub.tsx');
  assert.ok(!bacaanHub.includes('className="nashira-row-divider"'));
});

test('v1.4.6 Android prayer widget XML and Java eliminate strokes and keep rounded 16dp active slot', () => {
  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  const startDraw = workflow.indexOf('widget_drawables = {');
  const endDraw = workflow.indexOf('"ic_widget_pin.xml":', startDraw);
  assert.ok(startDraw > 0 && endDraw > startDraw);
  const drawBlock = workflow.slice(startDraw, endDraw);

  assert.ok(!drawBlock.includes('<stroke'), 'Widget shape drawables must not contain <stroke>');
  assert.ok(drawBlock.includes('android:radius="26dp"'));
  assert.ok(drawBlock.includes('android:radius="16dp"'));
  assert.ok(drawBlock.includes('android:radius="999dp"'));

  assert.ok(workflow.includes('slot_bg_img_0'));
  assert.ok(workflow.includes('slot_inner_0'));
  assert.ok(workflow.includes('createRoundedSlotBitmap'));
  assert.ok(workflow.includes('16f * slotRenderScale'));
  assert.ok(
    !workflow.includes('views.setInt(boxId, "setBackgroundColor", activeSlotBgInt)'),
    'Must not overwrite slot_box rounded corners with setBackgroundColor'
  );
});
