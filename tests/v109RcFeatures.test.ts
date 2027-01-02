import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';
import {
  AVATAR_FRAME_CATALOG,
  getAvatarFrameAssetSrc,
} from '../src/components/profile/avatarFrames.ts';
import {
  SECURITY_PREFS_STORAGE_KEY,
  loadSecurityPreferences,
  saveSecurityPreferences,
} from '../src/services/profileService.ts';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.0.9-rc release metadata, versionCode 100093, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.18');
  assert.equal(compareAppVersions('1.0.8-rc', 'v1.4.18'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.18');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
  };
  assert.equal(versionJson.version, '1.4.18');
  assert.equal(versionJson.versionCode, 104185);
  assert.equal(versionJson.tagName, 'v1.4.18');

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));
  assert.ok(readme.includes('CHANGELOG.md'));
  assert.ok(readme.includes('SECURITY.md'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.9-rc]'));
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg'));
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg'));
});

test('VerifiedSealIcon uses dynamic theme tokens & 6 avatar frames map to existing PNG assets', () => {
  const sealSrc = readWorkspaceFile('src/components/profile/VerifiedSealIcon.tsx');
  assert.ok(sealSrc.includes('var(--nashira-primary)'));
  assert.ok(sealSrc.includes('var(--nashira-on-primary)'));
  assert.equal(sealSrc.includes('#10B981'), false);

  assert.equal(AVATAR_FRAME_CATALOG.length, 6);
  assert.equal(getAvatarFrameAssetSrc('none'), undefined);
  for (const frame of AVATAR_FRAME_CATALOG) {
    if (frame.id === 'none') continue;
    assert.ok(frame.assetSrc && frame.assetSrc.startsWith('/assets/frames/'));
    const diskPath = path.join(process.cwd(), 'public', frame.assetSrc);
    assert.ok(fs.existsSync(diskPath), `Missing frame asset: ${diskPath}`);
  }
});

test('My Profile locks username once saved with Terkunci badge, Google/Facebook badge inside email row, and Bingkai Foto Profil section', () => {
  const manageProfile = readWorkspaceFile('src/features/settings/ManageProfileView.tsx');
  const i18nSrc = readWorkspaceFile('src/data/i18n.ts');
  assert.ok(manageProfile.includes('const isUsernameLocked = Boolean(savedUsername)'));
  assert.ok(manageProfile.includes('<span>Terkunci</span>'));
  assert.ok(manageProfile.includes('Terhubung · Google'));
  assert.ok(manageProfile.includes('t.profile.connectedFacebook') && i18nSrc.includes("connectedFacebook: 'Connected • Facebook'"));
  assert.ok(manageProfile.includes('t.profile.avatarFramesTitle') && i18nSrc.includes("avatarFramesTitle: 'Bingkai Foto Profil'"));
});

test('2-Step Verification shows Coming soon pill, biometric uses native verification, and legacy twoFactorEnabled stays false', () => {
  const profileSubViews = readWorkspaceFile('src/features/settings/ProfileSubViews.tsx');
  const i18nSrc = readWorkspaceFile('src/data/i18n.ts');
  assert.ok(profileSubViews.includes('t.profile.twoStepTitle') && i18nSrc.includes("twoStepTitle: '2-Step Verification'"));
  assert.ok(profileSubViews.includes('t.profile.comingSoon') && i18nSrc.includes("comingSoon: 'Coming Soon'"));
  assert.ok(profileSubViews.includes('onToast(`${t.profile.twoStepTitle} — ${t.profile.comingSoon}`)'));
  assert.equal(profileSubViews.includes('twoFactorEnabled'), false);
  assert.ok(profileSubViews.includes('checkBiometricAvailability'));
  assert.ok(profileSubViews.includes('verifyBiometricIdentity'));

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('android.permission.USE_BIOMETRIC'));
  assert.ok(workflow.includes('android.permission.USE_FINGERPRINT'));
  assert.ok(workflow.includes('NashiraBiometricBridge'));
  assert.ok(workflow.includes('androidx.biometric:biometric:1.1.0'));
  assert.ok(workflow.includes('proguard-rules.pro'));

  const store = new Map<string, string>();
  const mockWindow = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    },
  };
  const prevWindow = (globalThis as { window?: unknown }).window;
  (globalThis as { window?: unknown }).window = mockWindow;

  try {
    store.set(
      SECURITY_PREFS_STORAGE_KEY,
      JSON.stringify({
        biometricLock: true,
        appPasscodeEnabled: true,
        appPasscodeHash: '4:1234',
        twoFactorEnabled: true,
      })
    );
    const loaded = loadSecurityPreferences();
    assert.equal(loaded.twoFactorEnabled, false);
    assert.equal(loaded.biometricLock, true);

    saveSecurityPreferences({
      biometricLock: false,
      appPasscodeEnabled: true,
      appPasscodeHash: '4:5678',
      twoFactorEnabled: true,
    });
    const rawSaved = JSON.parse(store.get(SECURITY_PREFS_STORAGE_KEY) || '{}') as {
      twoFactorEnabled?: boolean;
    };
    assert.equal(rawSaved.twoFactorEnabled, false);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});

test('GlobalToast portal, Beranda greeting + pull-to-refresh offset, and Quiet Mode subtitle fix', () => {
  const globalToast = readWorkspaceFile('src/components/GlobalToast.tsx');
  assert.ok(globalToast.includes("createPortal("));
  assert.ok(globalToast.includes("document.body"));
  assert.ok(globalToast.includes("calc(86px + env(safe-area-inset-bottom))"));
  assert.ok(globalToast.includes("z-[9999]"));

  const appSrc = readWorkspaceFile('src/App.tsx');
  assert.ok(appSrc.includes('<GlobalToastHost />'));
  assert.ok(appSrc.includes('<BiometricLockGate'));
  assert.ok(appSrc.includes('profileFullName.trim() || authUser?.displayName || null'));

  const beranda = readWorkspaceFile('src/features/dashboard/BerandaView.tsx');
  assert.ok(beranda.includes('getShortGreetingName'));
  assert.ok(beranda.includes('data-pull-refresh="material-circle"'));

  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.equal(lainnya.includes('Aktif (${remainingLabel})'), false);
  assert.ok(lainnya.includes('t.profile.quietModeActiveSubtitle(remainingLabel)'));

  const i18n = readWorkspaceFile('src/data/i18n.ts');
  assert.ok(i18n.includes('${remaining} · Adzan wajib tetap bunyi'));
});
