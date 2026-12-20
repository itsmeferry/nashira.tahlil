import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';
import {
  normalizeUsername,
  validateUsername,
  isLocallyReservedUsername,
  generateUsernameSuggestions,
} from '../src/components/profile/usernameUtils.ts';
import {
  getProfileVerificationStatus,
  type NashiraUserProfile,
} from '../src/components/profile/profileData.ts';
import {
  AVATAR_FRAME_CATALOG,
  evaluateAvatarFrameUnlock,
  isValidAvatarFrameId,
} from '../src/components/profile/avatarFrames.ts';
import { computeConsecutiveDayStreak } from '../src/services/frameProgressService.ts';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

const COMPLETE_PROFILE: NashiraUserProfile = {
  fullName: 'Ferry Surya',
  username: 'ferrysurya',
  dateOfBirth: '1992-05-10',
  gender: 'Laki-laki',
  phone: '081234567890',
  email: 'ferry@example.com',
  city: 'Jakarta Pusat',
  role: 'Jamaah',
  avatarUrl: 'https://example.com/avatar.png',
  avatarFrameId: 'emerald-minimal',
};

test('v1.0.6-rc historical cleanup & active v1.0.10-rc version metadata, and About itsmefsw portfolio link', () => {
  assert.equal(NASHIRA_VERSION, '1.0.10-rc');
  assert.equal(compareAppVersions('1.0.7-rc', 'v1.0.10-rc'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.0.10-rc');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as Record<string, unknown>;
  assert.equal(versionJson.version, '1.0.10-rc');
  assert.equal(versionJson.versionCode, 100103);
  assert.equal(versionJson.tagName, 'v1.0.10-rc');
  assert.equal('migratedFromPackageId' in versionJson, false);
  assert.equal('requiresFreshInstall' in versionJson, false);
  assert.equal('migrationNotice' in versionJson, false);

  const apkModal = readWorkspaceFile('src/components/ApkUpdateModal.tsx');
  assert.equal(apkModal.includes('Pemberitahuan Migrasi Paket'), false);
  assert.equal(apkModal.includes('requiresFreshInstall'), false);
  assert.equal(apkModal.includes('id.nashira.tahlil.fsw'), false);
  assert.equal(apkModal.includes('onOpenBackup'), false);

  const apkService = readWorkspaceFile('src/services/apkUpdateService.ts');
  assert.equal(apkService.includes('isPackageMigrationRelease'), false);
  assert.equal(apkService.includes('requiresFreshInstall'), false);

  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('https://itsmefsw-portfolio.ai.studio'));
  assert.ok(lainnya.includes('itsmefsw'));
  assert.ok(lainnya.includes('VerifiedSealIcon'));
  assert.ok(lainnya.includes('FramedAvatar'));
});

test('NashiraAuthFlow password visibility icons Eye and EyeOff stay independently synced', () => {
  const authFlow = readWorkspaceFile('src/components/auth/NashiraAuthFlow.tsx');
  assert.ok(authFlow.includes('Eye'));
  assert.ok(authFlow.includes('EyeOff'));
  assert.ok(authFlow.includes('showLoginPw'));
  assert.ok(authFlow.includes('showRegPw'));
  assert.match(authFlow, /showLoginPw\s*\?\s*\(\s*<EyeOff/);
  assert.match(authFlow, /showRegPw\s*\?\s*\(\s*<EyeOff/);
  assert.equal(authFlow.includes("aria-pressed={showLoginPw}"), true);
  assert.equal(authFlow.includes("aria-pressed={showRegPw}"), true);
});

test('username normalization, validation, reserved check, and Islamic suggestion chips', () => {
  assert.equal(normalizeUsername('  @Ferry Surya!_92 '), 'ferrysurya_92');
  assert.equal(normalizeUsername('@@@A.B-C*D'), 'a.bcd');
  assert.equal(normalizeUsername('abcdefghijklmnopqrstuvwxyz'), 'abcdefghijklmnopqrst');

  assert.equal(validateUsername('ferry.surya').valid, true);
  assert.equal(validateUsername('ab').valid, false);
  assert.equal(validateUsername('.ferry').valid, false);
  assert.equal(validateUsername('ferry.').valid, false);
  assert.equal(validateUsername('ferry..surya').valid, false);
  assert.equal(validateUsername('').valid, false);

  assert.equal(isLocallyReservedUsername('admin'), true);
  assert.equal(isLocallyReservedUsername('nashira'), true);
  assert.equal(isLocallyReservedUsername('ferrysurya'), false);

  const suggestions = generateUsernameSuggestions('Ferry Surya', 4, 1);
  assert.equal(suggestions.length, 4);
  for (const s of suggestions) {
    assert.equal(validateUsername(s).valid, true);
    assert.equal(isLocallyReservedUsername(s), false);
  }
});

test('Verified status requires all 4 mandatory criteria and reports exact progress percentages', () => {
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
    { isGoogleLinked: false, appPasscodeEnabled: false }
  );
  assert.equal(empty.isVerified, false);
  assert.equal(empty.percent, 0);
  assert.equal(empty.completedCount, 0);
  assert.equal(empty.totalCount, 4);

  const oneOfFour = getProfileVerificationStatus(COMPLETE_PROFILE, {
    isGoogleLinked: false,
    appPasscodeEnabled: false,
    avatarUrl: '',
    usernameAvailable: true,
  });
  assert.equal(oneOfFour.isVerified, false);
  assert.equal(oneOfFour.percent, 25);

  const twoOfFour = getProfileVerificationStatus(COMPLETE_PROFILE, {
    isGoogleLinked: true,
    appPasscodeEnabled: false,
    avatarUrl: '',
    usernameAvailable: true,
  });
  assert.equal(twoOfFour.percent, 50);

  const threeOfFour = getProfileVerificationStatus(COMPLETE_PROFILE, {
    isGoogleLinked: true,
    appPasscodeEnabled: true,
    avatarUrl: COMPLETE_PROFILE.avatarUrl,
    usernameAvailable: false,
  });
  assert.equal(threeOfFour.isVerified, false);
  assert.equal(threeOfFour.percent, 75);

  const full = getProfileVerificationStatus(COMPLETE_PROFILE, {
    isGoogleLinked: true,
    appPasscodeEnabled: true,
    avatarUrl: COMPLETE_PROFILE.avatarUrl,
    usernameAvailable: true,
  });
  assert.equal(full.isVerified, true);
  assert.equal(full.percent, 100);
  assert.equal(full.missingCount, 0);
});

test('6 Islamic avatar frames catalog, unlock conditions, and consecutive day streak helper', () => {
  assert.equal(AVATAR_FRAME_CATALOG.length, 6);
  assert.equal(isValidAvatarFrameId('none'), true);
  assert.equal(isValidAvatarFrameId('emerald-minimal'), true);
  assert.equal(isValidAvatarFrameId('verified-seal'), true);
  assert.equal(isValidAvatarFrameId('cahaya-tilawah'), true);
  assert.equal(isValidAvatarFrameId('istiqomah-dzikir'), true);
  assert.equal(isValidAvatarFrameId('khatam-majelis'), true);
  assert.equal(isValidAvatarFrameId('unknown-frame'), false);

  const lockedCtx = {
    verifiedPercent: 50,
    stats: {
      readingSessions: 3,
      dzikirStreakDays: 4,
      activeMajelisRooms: 0,
      completedKhatams: 0,
    },
  };
  assert.equal(evaluateAvatarFrameUnlock('none', lockedCtx).unlocked, true);
  assert.equal(evaluateAvatarFrameUnlock('emerald-minimal', lockedCtx).unlocked, true);
  assert.equal(evaluateAvatarFrameUnlock('verified-seal', lockedCtx).unlocked, false);
  assert.equal(evaluateAvatarFrameUnlock('cahaya-tilawah', lockedCtx).unlocked, false);
  assert.equal(evaluateAvatarFrameUnlock('istiqomah-dzikir', lockedCtx).unlocked, false);
  assert.equal(evaluateAvatarFrameUnlock('khatam-majelis', lockedCtx).unlocked, false);

  const unlockedCtx = {
    verifiedPercent: 100,
    stats: {
      readingSessions: 7,
      dzikirStreakDays: 7,
      activeMajelisRooms: 1,
      completedKhatams: 0,
    },
  };
  assert.equal(evaluateAvatarFrameUnlock('verified-seal', unlockedCtx).unlocked, true);
  assert.equal(evaluateAvatarFrameUnlock('cahaya-tilawah', unlockedCtx).unlocked, true);
  assert.equal(evaluateAvatarFrameUnlock('istiqomah-dzikir', unlockedCtx).unlocked, true);
  assert.equal(evaluateAvatarFrameUnlock('khatam-majelis', unlockedCtx).unlocked, true);

  assert.equal(
    computeConsecutiveDayStreak(
      ['2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18', '2026-12-19', '2026-12-20'],
      '2026-12-20'
    ),
    7
  );
  assert.equal(
    computeConsecutiveDayStreak(['2026-12-17', '2026-12-18', '2026-12-19'], '2026-12-20'),
    3
  );
  assert.equal(computeConsecutiveDayStreak(['2026-12-10', '2026-12-11'], '2026-12-20'), 0);
});

test('Firestore rules secure /usernames/{username} and include username + avatarFrameId on /users/{userId}', () => {
  const rules = readWorkspaceFile('firestore.rules');
  assert.ok(rules.includes('match /usernames/{username}'));
  assert.ok(rules.includes('allow list: if false'));
  assert.ok(rules.includes('username'));
  assert.ok(rules.includes('avatarFrameId'));
});
