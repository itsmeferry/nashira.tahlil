import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import {
  AVATAR_FRAME_CATALOG,
  UNIFORM_INNER_RATIO,
} from '../src/components/profile/avatarFrames';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.0.17-rc release metadata, versionCode 100173, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.12');
  assert.equal(compareAppVersions('1.0.11-rc', 'v1.4.12'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.12');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    targetPackageId: string;
  };
  assert.equal(versionJson.version, '1.4.12');
  assert.equal(versionJson.versionCode, 104125);
  assert.equal(versionJson.tagName, 'v1.4.12');
  assert.equal(versionJson.targetPackageId, 'com.nashira.fsw');

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.12-rc]'));
});

test('All sticky headers use frosted-blur fading scrim with z-index 40 above scroll content', () => {
  const profileCss = readWorkspaceFile('src/styles/profile-settings.css');
  assert.ok(profileCss.includes('z-index: 40;'));
  assert.ok(profileCss.includes('linear-gradient('));
  assert.ok(profileCss.includes('blur(22px)'));
  assert.ok(profileCss.includes('border: none;'));

  const indexCss = readWorkspaceFile('src/index.css');
  const headerScrimMatch = indexCss.match(/\.nashira-header-scrim\s*\{[\s\S]*?\}/);
  assert.ok(headerScrimMatch, 'Missing .nashira-header-scrim rule');
  assert.ok(headerScrimMatch[0].includes('linear-gradient('));
  assert.ok(headerScrimMatch[0].includes('blur(14px)'));
  assert.ok(headerScrimMatch[0].includes('mask-image:'));

  for (const rel of [
    'src/components/shell/TopAppBar.tsx',
    'src/components/ContinuousReader.tsx',
    'src/features/reading/QuranView.tsx',
  ]) {
    const src = readWorkspaceFile(rel);
    assert.ok(src.includes('z-40'), `Expected sticky header z-40 in ${rel}`);
    assert.equal(src.includes('sticky top-0 z-30'), false, `Found stale z-30 sticky header in ${rel}`);
    assert.equal(src.includes('sticky top-0 z-20'), false, `Found stale z-20 sticky header in ${rel}`);
  }
  const subViewsSrc = readWorkspaceFile('src/features/settings/ProfileSubViews.tsx');
  assert.ok(subViewsSrc.includes('ProfileHeaderPill'), 'ProfileSubViews must delegate sticky header to ProfileHeaderPill');
  assert.equal(subViewsSrc.includes('sticky top-0 z-30'), false);
  assert.equal(subViewsSrc.includes('sticky top-0 z-20'), false);
});

test('Settings merged directly into Profile with zero intermediate screen or duplicate rows', () => {
  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.equal(lainnya.includes("subView === 'settings'"), false);
  assert.equal(lainnya.includes("onChangeSubView('settings')"), false);
  assert.equal(lainnya.includes('Kembali ke Settings'), false);
  for (const key of [
    't.profile.groupAccount',
    't.profile.manageProfile',
    't.profile.groupPreferences',
    't.profile.prayerReminders',
    't.profile.homeWidgets',
    't.profile.themeDisplay',
    't.profile.readingAudio',
    't.profile.language',
    't.profile.quietMode',
    't.profile.groupSecurityData',
    't.profile.passwordSecurity',
    't.profile.dataBackup',
    't.profile.groupSupportInfo',
  ]) {
    assert.ok(lainnya.includes(key), `Missing merged Profile item: ${key}`);
  }

  const appSrc = readWorkspaceFile('src/App.tsx');
  assert.equal(appSrc.includes("'settings'"), false);

  const faq = readWorkspaceFile('src/components/profile/profileData.ts');
  assert.ok(faq.includes('Profil → Data & Cadangan'));
  assert.equal(faq.includes('Settings → Data & Backup'), false);
});

test('Uniform 6-frame avatar ratio, updated emerald description, tidy Manage Profile fields, solid GlobalToast & compact PTR', () => {
  assert.equal(UNIFORM_INNER_RATIO, 0.61);
  const emerald = AVATAR_FRAME_CATALOG.find((f) => f.id === 'emerald-minimal');
  assert.equal(emerald?.description, 'Cincin emerald glossy dual-layer khas NASHIRA');

  const framedAvatar = readWorkspaceFile('src/components/profile/FramedAvatar.tsx');
  assert.ok(framedAvatar.includes('UNIFORM_INNER_RATIO'));
  assert.ok(framedAvatar.includes('overlaySize'));

  const profileSubViews = readWorkspaceFile('src/features/settings/ManageProfileView.tsx');
  assert.ok(profileSubViews.includes('data-profile-hero-card="true"'));
  assert.ok(profileSubViews.includes('data-profile-tabs="true"'));
  assert.ok(profileSubViews.includes('data-profile-save-btn="true"'));

  const globalToast = readWorkspaceFile('src/components/GlobalToast.tsx');
  assert.ok(globalToast.includes('calc(74px + env(safe-area-inset-bottom))'));
  assert.ok(globalToast.includes('min(78vw, 240px)'));
  assert.ok(globalToast.includes('var(--nashira-primary-container-r)')); // channel RGB pengganti color-mix
  assert.equal(globalToast.includes('backdropFilter'), false);

  const beranda = readWorkspaceFile('src/features/dashboard/BerandaView.tsx');
  assert.ok(beranda.includes('w-9 h-9 rounded-full'));
  assert.ok(beranda.includes('data-pull-refresh="material-circle"'));
  assert.ok(beranda.includes("backgroundColor: 'var(--nashira-primary-container)'"));
});
