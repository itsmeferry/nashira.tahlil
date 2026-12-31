import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';

function readText(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.3.1 release metadata, versionCode 104065, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.12');
  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.12');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
  };
  assert.equal(versionJson.version, '1.4.12');
  assert.equal(versionJson.versionCode, 104125);
  assert.equal(versionJson.tagName, 'v1.4.12');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.12/nashira-v1.4.12.apk'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.12/i.test(readme));
  assert.ok(readme.includes('NASHIRA'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.1.4]'));
  assert.ok(changelog.includes('v1.4.6'));
});

test('v1.3.1 repeating NASHIRA brand pattern applies ONLY to Profile Hero Card and Manage Profile uses Personalisasi Profil', () => {
  const backdrop = readText('src/components/profile/DynamicProfileHeroBackdrop.tsx');
  assert.ok(backdrop.includes("variant?: 'frame' | 'brand-pattern'"));
  assert.ok(backdrop.includes('data-profile-hero-motif="nashira-brand-pattern"'));
  assert.ok(backdrop.includes('/nashira-icon-transparent.png'));
  assert.ok(backdrop.includes('BRAND_PATTERN_ROWS'));
  assert.ok(backdrop.includes('BRAND_PIXEL_ACCENTS'));
  assert.ok(backdrop.includes('dark:opacity-'));
  assert.ok(backdrop.includes('var(--nashira-surface-r)')); // channel RGB pengganti color-mix
  assert.ok(backdrop.includes('STAGGERED_BRICK_SLOTS'));

  const lainnya = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(
    lainnya.includes('variant="brand-pattern"'),
    'Profile Hero Card in LainnyaView must enable brand-pattern variant'
  );

  const manageProfile = readText('src/features/settings/ManageProfileView.tsx');
  assert.equal(
    manageProfile.includes('brand-pattern'),
    false,
    'Manage Profile must NOT opt into brand-pattern variant'
  );
  assert.ok(
    manageProfile.includes('data-profile-hero-card="true"'),
    'Manage Profile must render centered Hero Profile card'
  );

  assert.ok(fs.existsSync(path.join(process.cwd(), 'public/nashira-icon-transparent.png')));
});
