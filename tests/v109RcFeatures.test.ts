import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';
import {
  SECURITY_PREFS_STORAGE_KEY,
  loadSecurityPreferences,
  saveSecurityPreferences,
} from '../src/services/profileService.ts';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.0.9-rc release metadata, versionCode 100093, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.0.9-rc');
  assert.equal(compareAppVersions('1.0.8-rc', 'v1.0.9-rc'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.0.9-rc');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
  };
  assert.equal(versionJson.version, '1.0.9-rc');
  assert.equal(versionJson.versionCode, 100093);
  assert.equal(versionJson.tagName, 'v1.0.9-rc');

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('## Sorotan Pembaruan v1.0.9-rc'));
  assert.ok(readme.includes('2-Step Verification'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('## [1.0.9-rc]'));
  assert.ok(changelog.includes('Coming soon'));
});

test('2-Step Verification replaces fake toggle with Coming soon badge and toast without mutating state', () => {
  const profileSubViews = readWorkspaceFile('src/features/settings/ProfileSubViews.tsx');
  assert.ok(profileSubViews.includes('2-Step Verification'));
  assert.ok(profileSubViews.includes('Coming soon'));
  assert.ok(profileSubViews.includes("onToast('Fitur 2-Step Verification segera hadir')"));
  assert.equal(profileSubViews.includes('twoFactorEnabled'), false);
  assert.equal(profileSubViews.includes('2-Step Verification aktif'), false);
  assert.equal(profileSubViews.includes('2-Step Verification nonaktif'), false);

  // Confirm sibling security rows remain intact
  assert.ok(profileSubViews.includes('Biometric Lock'));
  assert.ok(profileSubViews.includes('App Passcode (PIN)'));
  assert.ok(profileSubViews.includes('Change Password'));
  assert.ok(profileSubViews.includes('Linked Devices'));
});

test('LainnyaView renders bottom toast via document.body portal above floating navbar', () => {
  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes("import { createPortal } from 'react-dom'"));
  assert.ok(lainnya.includes('createPortal('));
  assert.ok(lainnya.includes('document.body'));
  assert.ok(lainnya.includes('bottom-[calc(92px+env(safe-area-inset-bottom))]'));
  assert.ok(lainnya.includes('z-[9999]'));
});

test('loadSecurityPreferences and saveSecurityPreferences normalize legacy twoFactorEnabled to false', () => {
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
    assert.equal(loaded.biometricLock, true);
    assert.equal(loaded.appPasscodeEnabled, true);
    assert.equal(loaded.appPasscodeHash, '4:1234');
    assert.equal(loaded.twoFactorEnabled, false);

    saveSecurityPreferences({
      biometricLock: false,
      appPasscodeEnabled: true,
      appPasscodeHash: '4:5678',
      twoFactorEnabled: true,
    });
    const rawSaved = JSON.parse(store.get(SECURITY_PREFS_STORAGE_KEY) || '{}') as {
      twoFactorEnabled?: boolean;
      appPasscodeEnabled?: boolean;
    };
    assert.equal(rawSaved.twoFactorEnabled, false);
    assert.equal(rawSaved.appPasscodeEnabled, true);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
});
