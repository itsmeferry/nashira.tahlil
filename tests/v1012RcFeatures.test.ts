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

test('v1.0.12-rc release metadata, versionCode 100114, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.0.12-rc');
  assert.equal(compareAppVersions('1.0.11-rc', 'v1.0.12-rc'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.0.12-rc');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    targetPackageId: string;
  };
  assert.equal(versionJson.version, '1.0.12-rc');
  assert.equal(versionJson.versionCode, 100114);
  assert.equal(versionJson.tagName, 'v1.0.12-rc');
  assert.equal(versionJson.targetPackageId, 'com.nashira.fsw');

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml');
  assert.ok(workflow.includes('v1.0.12-rc'));
  assert.ok(workflow.includes('100114'));

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('## Sorotan Pembaruan v1.0.12-rc'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('## [1.0.12-rc]'));
});

test('All sticky headers are solid-opaque with z-index 40 and no fading transparent gradient', () => {
  const profileCss = readWorkspaceFile('src/styles/profile-settings.css');
  assert.ok(profileCss.includes('z-index: 40;'));
  assert.ok(profileCss.includes('98%'));
  assert.ok(profileCss.includes('blur(18px)'));
  assert.equal(profileCss.includes('transparent 100%'), false);

  const indexCss = readWorkspaceFile('src/index.css');
  const headerScrimMatch = indexCss.match(/\.nashira-header-scrim\s*\{[\s\S]*?\}/);
  assert.ok(headerScrimMatch, 'Missing .nashira-header-scrim rule');
  assert.ok(headerScrimMatch[0].includes('98%'));
  assert.ok(headerScrimMatch[0].includes('blur(18px)'));
  assert.equal(headerScrimMatch[0].includes('transparent 100%'), false);

  for (const rel of [
    'src/components/shell/TopAppBar.tsx',
    'src/components/ContinuousReader.tsx',
    'src/features/reading/QuranView.tsx',
    'src/components/NashiraShell.tsx',
    'src/features/settings/ProfileSubViews.tsx',
  ]) {
    const src = readWorkspaceFile(rel);
    assert.ok(src.includes('z-40'), `Expected sticky header z-40 in ${rel}`);
    assert.equal(src.includes('sticky top-0 z-30'), false, `Found stale z-30 sticky header in ${rel}`);
    assert.equal(src.includes('sticky top-0 z-20'), false, `Found stale z-20 sticky header in ${rel}`);
  }
});

test('Settings merged directly into Profile with zero intermediate screen or duplicate rows', () => {
  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.equal(lainnya.includes("subView === 'settings'"), false);
  assert.equal(lainnya.includes("onChangeSubView('settings')"), false);
  assert.equal(lainnya.includes('Kembali ke Settings'), false);
  for (const label of [
    'Account',
    'Preferences',
    'Security &amp; Data',
    'Support &amp; Info',
    'Prayer Time &amp; Reminders',
    'Home Screen &amp; Widgets',
    'Theme &amp; Display Mode',
    'Reading &amp; Audio',
    'Language',
    'Quiet Mode',
    'Password &amp; Security',
    'Data &amp; Backup',
  ]) {
    assert.ok(lainnya.includes(label), `Missing merged Profile item: ${label}`);
  }

  const appSrc = readWorkspaceFile('src/App.tsx');
  assert.equal(appSrc.includes("'settings'"), false);

  const faq = readWorkspaceFile('src/components/profile/profileData.ts');
  assert.ok(faq.includes('Profile → Data & Backup'));
  assert.equal(faq.includes('Settings → Data & Backup'), false);
});

test('Uniform 6-frame avatar ratio, updated emerald description, tidy My Profile fields, solid GlobalToast & compact PTR', () => {
  assert.equal(UNIFORM_INNER_RATIO, 0.61);
  const emerald = AVATAR_FRAME_CATALOG.find((f) => f.id === 'emerald-minimal');
  assert.equal(emerald?.description, 'Cincin emerald glossy dual-layer khas NASHIRA');

  const framedAvatar = readWorkspaceFile('src/components/profile/FramedAvatar.tsx');
  assert.ok(framedAvatar.includes('UNIFORM_INNER_RATIO'));
  assert.ok(framedAvatar.includes('overlaySize'));

  const profileSubViews = readWorkspaceFile('src/features/settings/ProfileSubViews.tsx');
  assert.ok(profileSubViews.includes('<span>Ubah Foto</span>'));
  assert.ok(profileSubViews.includes('<Award '));
  assert.equal(profileSubViews.includes('<span>Terkunci</span>'), false);
  assert.ok(profileSubViews.includes('id="nashira-hero-geo"'));

  const globalToast = readWorkspaceFile('src/components/GlobalToast.tsx');
  assert.ok(globalToast.includes('calc(74px + env(safe-area-inset-bottom))'));
  assert.ok(globalToast.includes('min(86vw, 310px)'));
  assert.ok(globalToast.includes("'var(--nashira-primary-container)'"));
  assert.equal(globalToast.includes('backdropFilter'), false);

  const beranda = readWorkspaceFile('src/features/dashboard/BerandaView.tsx');
  assert.ok(beranda.includes('w-9 h-9 rounded-full'));
  assert.ok(beranda.includes('top-[calc(max(env(safe-area-inset-top,0px),var(--nashira-safe-top,0px))+44px)]'));
  assert.ok(beranda.includes("backgroundColor: 'var(--nashira-primary-container)'"));
});
