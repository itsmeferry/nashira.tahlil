import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { getProfileVerificationStatus, type NashiraUserProfile } from '../src/components/profile/profileData.ts';
import { AVATAR_FRAMES_CATALOG, evaluateAvatarFrameUnlocks } from '../src/services/avatarFrameService.ts';
import {
  formatUsernameDisplay,
  generateUsernameSuggestions,
  normalizeUsername,
  validateUsername,
} from '../src/services/usernameUtils.ts';

function readFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.0.6-rc username normalization, validation, and Islamic suggestion chips', () => {
  assert.equal(normalizeUsername('  @Ferry_Surya! 99  '), 'ferry_surya99');
  assert.equal(normalizeUsername('A'.repeat(30)).length, 20);
  assert.equal(formatUsernameDisplay('ferry.surya'), '@ferry.surya');

  assert.equal(validateUsername('ab').valid, false);
  assert.equal(validateUsername('admin').valid, false);
  assert.equal(validateUsername('.ferry').valid, false);
  assert.equal(validateUsername('ferry..surya').valid, false);
  assert.equal(validateUsername('ferrysurya').valid, true);
  assert.equal(validateUsername('ferry_surya.01').valid, true);

  const s1 = generateUsernameSuggestions('Ferry Surya', 0, 4);
  const s2 = generateUsernameSuggestions('Ferry Surya', 3, 4);
  assert.equal(s1.length, 4);
  assert.equal(s2.length, 4);
  for (const item of [...s1, ...s2]) {
    assert.equal(validateUsername(item).valid, true, `Suggestion @${item} must be valid`);
  }
  assert.notDeepEqual(s1, s2, 'Reshuffling suggestion seed should change suggestions');
});

test('v1.0.6-rc Verified 100% requires all 4 mandatory criteria and tracks progress percentage', () => {
  const fullProfile: NashiraUserProfile = {
    fullName: 'Ferry Surya',
    username: 'ferrysurya',
    dateOfBirth: '1992-05-10',
    gender: 'Laki-laki',
    phone: '+628123456789',
    email: 'fsurya1992@gmail.com',
    city: 'Kota Malang',
    majelisName: 'Mushola Al-Ikhlas',
    role: 'Pengurus / Admin',
    avatarUrl: 'https://example.com/avatar.png',
    avatarFrameId: 'emerald-minimal',
  };

  // All 4 complete -> 100% Verified
  const verified = getProfileVerificationStatus(fullProfile, {
    googleConnected: true,
    pinEnabled: true,
    usernameAvailable: true,
  });
  assert.equal(verified.isVerified, true);
  assert.equal(verified.percentage, 100);
  assert.equal(verified.completedCount, 4);
  assert.equal(verified.totalCount, 4);

  // Missing PIN -> 75%
  const noPin = getProfileVerificationStatus(fullProfile, {
    googleConnected: true,
    pinEnabled: false,
    usernameAvailable: true,
  });
  assert.equal(noPin.isVerified, false);
  assert.equal(noPin.percentage, 75);

  // Taken username breaks personal data criterion -> 75%
  const takenHandle = getProfileVerificationStatus(fullProfile, {
    googleConnected: true,
    pinEnabled: true,
    usernameAvailable: false,
  });
  assert.equal(takenHandle.isVerified, false);
  assert.equal(takenHandle.percentage, 75);
  assert.ok(takenHandle.missingFields.includes('@username'));

  // Default empty profile & offline -> 0%
  const empty = getProfileVerificationStatus(
    {
      fullName: '',
      username: '',
      dateOfBirth: '',
      gender: '',
      phone: '',
      email: '',
      city: '',
      role: 'Jamaah',
    },
    { googleConnected: false, pinEnabled: false }
  );
  assert.equal(empty.isVerified, false);
  assert.equal(empty.percentage, 0);
});

test('v1.0.6-rc 6 Islamic avatar frames unlock rules', () => {
  assert.equal(AVATAR_FRAMES_CATALOG.length, 6);

  const lockedAll = evaluateAvatarFrameUnlocks({
    isVerified100: false,
    readingSessionsCount: 3,
    dzikirStreakDays: 2,
    majelisRoomCount: 0,
    completedKhatams: 0,
  });
  assert.equal(lockedAll.none.unlocked, true);
  assert.equal(lockedAll['emerald-minimal'].unlocked, true);
  assert.equal(lockedAll['verified-seal'].unlocked, false);
  assert.equal(lockedAll['cahaya-tilawah'].unlocked, false);
  assert.equal(lockedAll['cahaya-tilawah'].progressLabel, '3/7 sesi');
  assert.equal(lockedAll['istiqomah-dzikir'].unlocked, false);
  assert.equal(lockedAll['istiqomah-dzikir'].progressLabel, '2/7 hari');
  assert.equal(lockedAll['khatam-majelis'].unlocked, false);

  const unlockedAll = evaluateAvatarFrameUnlocks({
    isVerified100: true,
    readingSessionsCount: 7,
    dzikirStreakDays: 7,
    majelisRoomCount: 1,
    completedKhatams: 0,
  });
  for (const frame of AVATAR_FRAMES_CATALOG) {
    assert.equal(unlockedAll[frame.id].unlocked, true, `${frame.id} should be unlocked`);
  }
});

test('v1.0.6-rc UI updates: itsmefsw link, clean ApkUpdateModal, eye icon sync, hero card & Firestore rules', () => {
  const lainnya = readFile('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('itsmefsw'));
  assert.ok(lainnya.includes('https://itsmefsw-portfolio.ai.studio'));
  assert.ok(lainnya.includes('nashira-profile-hero-card'));
  assert.ok(lainnya.includes('VerifiedSealBadge'));
  assert.ok(lainnya.includes('FramedAvatar'));
  assert.equal(lainnya.includes('>Online<'), false);
  assert.equal(lainnya.includes('Online\n'), false);

  const authFlow = readFile('src/components/auth/NashiraAuthFlow.tsx');
  assert.ok(authFlow.includes("import { Eye, EyeOff } from 'lucide-react'"));
  assert.ok(authFlow.includes('showLoginPw ? ('));
  assert.ok(authFlow.includes('showRegPw ? ('));

  const modal = readFile('src/components/ApkUpdateModal.tsx');
  assert.equal(modal.includes('Pemberitahuan Migrasi Paket'), false);
  assert.equal(modal.includes('isPackageMigrationRelease'), false);
  assert.equal(modal.includes('Pasang APK Baru'), false);

  const manifest = JSON.parse(readFile('public/version.json')) as Record<string, unknown>;
  assert.equal(manifest.version, '1.0.6-rc');
  assert.equal(manifest.versionCode, 100063);
  assert.equal('requiresFreshInstall' in manifest, false);
  assert.equal('migratedFromPackageId' in manifest, false);

  const rules = readFile('firestore.rules');
  assert.ok(rules.includes('match /usernames/{username}'));
  assert.ok(rules.includes('allow list: if false;'));
  assert.ok(rules.includes('avatarFrameId'));
});
