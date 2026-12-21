import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';

function readText(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.1.4 release metadata, versionCode 101045, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.1.4');
  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.1.4');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
  };
  assert.equal(versionJson.version, '1.1.4');
  assert.equal(versionJson.versionCode, 101045);
  assert.equal(versionJson.tagName, 'v1.1.4');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.1.4/nashira-v1.1.4.apk'));

  const workflow = readText('.github/workflows/release-apk.yml');
  assert.ok(workflow.includes('"1.1.4": 101045'));

  const readme = readText('README.md');
  assert.ok(readme.includes('Version-1.1.4'));
  assert.ok(readme.includes('repeating NASHIRA brand pattern'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('## [1.1.4]'));
});

test('v1.1.4 repeating NASHIRA brand pattern applies ONLY to Profile Hero Card and keeps Manage Profile untouched', () => {
  const backdrop = readText('src/components/profile/DynamicProfileHeroBackdrop.tsx');
  assert.ok(backdrop.includes("variant?: 'frame' | 'brand-pattern'"));
  assert.ok(backdrop.includes('data-profile-hero-motif="nashira-brand-pattern"'));
  assert.ok(backdrop.includes('src="/nashira-icon-transparent.png"'));
  assert.ok(backdrop.includes('BRAND_PATTERN_ROWS'));
  assert.ok(backdrop.includes('BRAND_PIXEL_ACCENTS'));
  assert.ok(backdrop.includes('dark:opacity-'));
  assert.ok(backdrop.includes('var(--nashira-surface)'));
  assert.ok(backdrop.includes('STAGGERED_BRICK_SLOTS'));

  const lainnya = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(
    lainnya.includes('variant="brand-pattern"'),
    'Profile Hero Card in LainnyaView must enable brand-pattern variant'
  );

  const manageProfile = readText('src/features/settings/ProfileSubViews.tsx');
  assert.equal(
    manageProfile.includes('brand-pattern'),
    false,
    'Manage Profile must NOT opt into brand-pattern variant'
  );
  assert.ok(
    manageProfile.includes('<DynamicProfileHeroBackdrop frameId={selectedFrameId} />'),
    'Manage Profile must keep its existing frame-based DynamicProfileHeroBackdrop call'
  );

  assert.ok(fs.existsSync(path.join(process.cwd(), 'public/nashira-icon-transparent.png')));
});
