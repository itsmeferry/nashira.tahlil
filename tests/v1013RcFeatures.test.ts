import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import { useAppStrings } from '../src/data/i18n';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.0.13-rc historical docs & active v1.0.17-rc metadata, versionCode 100173, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.16');
  assert.equal(compareAppVersions('1.0.12-rc', 'v1.0.17-rc'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.16');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    targetPackageId: string;
  };
  assert.equal(versionJson.version, '1.4.16');
  assert.equal(versionJson.versionCode, 104165);
  assert.equal(versionJson.tagName, 'v1.4.16');
  assert.equal(versionJson.targetPackageId, 'com.nashira.fsw');

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));
  assert.equal(workflow.includes('"1.0.12-rc": 100114'), false);

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.13-rc]'));
});

test('Profile Hero Card is non-clickable without chevron and menu renamed to Manage Profile / Kelola Profil', () => {
  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('cursor-default select-none'));
  assert.equal(lainnya.includes('Ketuk untuk lengkapi'), false);
  assert.equal(lainnya.includes('My Profile'), false);
  assert.ok(lainnya.includes('t.profile.manageProfile'));

  const profileSubViews = readWorkspaceFile('src/features/settings/ManageProfileView.tsx');
  assert.equal(profileSubViews.includes('title="My Profile"'), false);
  assert.ok(profileSubViews.includes('title={t.profile.manageProfile}'));

  const appSrc = readWorkspaceFile('src/App.tsx');
  assert.equal(appSrc.includes("return 'My Profile'"), false);
  assert.ok(appSrc.includes('t.profile.manageProfile'));
});

test('Full ID vs EN localization coverage for Profile, Navigation, and Beranda tagline', () => {
  const id = useAppStrings('ID');
  const en = useAppStrings('EN');

  assert.equal(id.nav.akun, 'Profil');
  assert.equal(id.beranda.heroBadge, 'Your Islamic Companion');
  assert.equal(id.profile.title, 'Profil');
  assert.equal(id.profile.groupAccount, 'Akun');
  assert.equal(id.profile.manageProfile, 'Kelola Profil');
  assert.equal(id.profile.cloudSync, 'Sinkronisasi Cloud');
  assert.equal(id.profile.groupPreferences, 'Preferensi');
  assert.equal(id.profile.prayerReminders, 'Jadwal Sholat & Pengingat');
  assert.equal(id.profile.homeWidgets, 'Layar Utama & Widget');
  assert.equal(id.profile.themeDisplay, 'Tema & Mode Tampilan');
  assert.equal(id.profile.readingAudio, 'Bacaan & Audio');
  assert.equal(id.profile.language, 'Bahasa');
  assert.equal(id.profile.quietMode, 'Mode Tenang');
  assert.equal(id.profile.groupSecurityData, 'Keamanan & Data');
  assert.equal(id.profile.passwordSecurity, 'Kata Sandi & Keamanan');
  assert.equal(id.profile.dataBackup, 'Data & Cadangan');
  assert.equal(id.profile.groupSupportInfo, 'Dukungan & Info');
  assert.equal(id.profile.faq, 'Tanya Jawab (FAQ)');
  assert.equal(id.profile.privacyPolicy, 'Kebijakan Privasi');
  assert.equal(id.profile.helpSupport, 'Bantuan & Dukungan');
  assert.equal(id.profile.feedback, 'Masukan');
  assert.equal(id.profile.aboutNashira, 'Tentang NASHIRA');
  assert.equal(id.profile.signOut, 'Keluar');
  assert.equal(id.profile.signIn, 'Masuk');

  assert.equal(en.nav.akun, 'Profile');
  assert.equal(en.beranda.heroBadge, 'Your Islamic Companion');
  assert.equal(en.profile.manageProfile, 'Manage Profile');
  assert.equal(en.profile.passwordSecurity, 'Password & Security');
  assert.equal(en.profile.signOut, 'Sign Out');
  assert.equal(en.profile.signIn, 'Sign In');
});

test('Beranda greeting prioritizes profile.fullName and Pull-to-Refresh is in-flow above greeting', () => {
  const profileService = readWorkspaceFile('src/services/profileService.ts');
  assert.ok(profileService.includes("USER_PROFILE_UPDATED_EVENT = 'nashira-profile-updated'"));
  assert.ok(profileService.includes('window.dispatchEvent(new CustomEvent(USER_PROFILE_UPDATED_EVENT'));

  const appSrc = readWorkspaceFile('src/App.tsx');
  assert.ok(appSrc.includes('profileFullName.trim() || authUser?.displayName || null'));
  assert.ok(appSrc.includes('brandTagline={t.beranda.heroBadge}'));

  const beranda = readWorkspaceFile('src/features/dashboard/BerandaView.tsx');
  assert.ok(beranda.includes('{t.beranda.heroBadge}'));
  assert.equal(beranda.includes('fixed left-1/2 top-[calc('), false);
  assert.ok(beranda.includes('data-pull-refresh="material-circle"'));
  assert.ok(beranda.includes('flex items-center justify-center overflow-hidden'));
});

test('Sticky headers restore frosted-blur fading gradient while preserving z-index 40', () => {
  const indexCss = readWorkspaceFile('src/index.css');
  const headerScrimMatch = indexCss.match(/\.nashira-header-scrim\s*\{[\s\S]*?\}/);
  assert.ok(headerScrimMatch, 'Missing .nashira-header-scrim');
  assert.ok(headerScrimMatch[0].includes('linear-gradient('));
  assert.ok(headerScrimMatch[0].includes('mask-image:'));
  assert.ok(headerScrimMatch[0].includes('blur(14px)'));
  assert.ok(headerScrimMatch[0].includes('border-bottom: none'));

  const profileCss = readWorkspaceFile('src/styles/profile-settings.css');
  assert.ok(profileCss.includes('z-index: 40;'));
  assert.ok(profileCss.includes('linear-gradient('));
  assert.ok(profileCss.includes('blur(22px)'));
  assert.ok(profileCss.includes('border: none;'));

  const headerChrome = readWorkspaceFile('src/components/shell/HeaderChrome.tsx');
  assert.ok(headerChrome.includes('-bottom-3'));
});
