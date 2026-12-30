import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.0.7-rc historical features & active v1.0.17-rc version metadata, versionCode 100173, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.10');
  assert.equal(compareAppVersions('1.0.7-rc', 'v1.4.10'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.10');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
  };
  assert.equal(versionJson.version, '1.4.10');
  assert.equal(versionJson.versionCode, 104105);
  assert.equal(versionJson.tagName, 'v1.4.10');

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));
  assert.ok(readme.includes('Firebase'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.7-rc]'));
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg'));
});

test('Facebook Login via Firebase FacebookAuthProvider with popup + redirect fallback and friendly Indonesian errors', () => {
  const firebaseSrc = readWorkspaceFile('src/services/firebase.ts');
  assert.ok(firebaseSrc.includes('FacebookAuthProvider'));
  assert.ok(firebaseSrc.includes('createFacebookProvider'));
  assert.ok(firebaseSrc.includes("addScope('email')"));
  assert.ok(firebaseSrc.includes("addScope('public_profile')"));

  const authServiceSrc = readWorkspaceFile('src/services/authService.ts');
  assert.ok(authServiceSrc.includes('export async function signInWithFacebook'));
  assert.ok(authServiceSrc.includes('export async function consumeAuthRedirectResult'));
  assert.ok(authServiceSrc.includes('signInWithPopup'));
  assert.ok(authServiceSrc.includes('signInWithRedirect'));
  assert.ok(authServiceSrc.includes('getRedirectResult'));
  assert.ok(authServiceSrc.includes('auth/account-exists-with-different-credential'));
  assert.ok(authServiceSrc.includes('auth/popup-closed-by-user'));
  assert.ok(authServiceSrc.includes('auth/unauthorized-domain'));
  assert.ok(authServiceSrc.includes('auth/network-request-failed'));
  assert.ok(authServiceSrc.includes('metode masuk lain'));
  assert.ok(authServiceSrc.includes('Proses masuk ${providerLabel} dibatalkan.'));
  assert.ok(authServiceSrc.includes('Authorized Domains'));
  assert.ok(authServiceSrc.includes('koneksi internet'));

  const authFlowSrc = readWorkspaceFile('src/components/auth/NashiraAuthFlow.tsx');
  assert.ok(authFlowSrc.includes('onFacebookSignIn'));
  assert.ok(authFlowSrc.includes('Lanjutkan dengan Facebook'));
  assert.ok(authFlowSrc.includes('Lanjutkan dengan Google'));
  // Audit tahap 10: Apple 'Coming soon' label-only removed (no Apple Developer account).
  assert.equal(authFlowSrc.includes('Masuk dengan Apple'), false);
  assert.ok(authFlowSrc.includes('Lanjut Tanpa Akun (Mode Offline)'));

  const authModalSrc = readWorkspaceFile('src/components/auth/NashiraAuthModal.tsx');
  assert.ok(authModalSrc.includes('signInWithFacebook'));
  assert.ok(authModalSrc.includes('consumeAuthRedirectResult'));

  const appSrc = readWorkspaceFile('src/App.tsx');
  assert.ok(appSrc.includes('consumeAuthRedirectResult'));
});

test('Verified UI adjustments: auto-hide progress card at 100% and Verified badge + text on My Profile row', () => {
  const manageProfile = readWorkspaceFile('src/features/settings/ManageProfileView.tsx');
  const profileSubViews = readWorkspaceFile('src/features/settings/ProfileSubViews.tsx');
  assert.ok(manageProfile.includes('{!verification.isVerified && ('));
  assert.equal(manageProfile.includes('Akun Verified Aktif'), false);
  assert.ok(profileSubViews.includes('Kata sandi dikelola melalui akun Facebook'));

  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.match(
    lainnya,
    /verification\.isVerified\s*\?\s*\(\s*<span[\s\S]*?<VerifiedSealIcon size=\{18\} \/>[\s\S]*?Verified[\s\S]*?<\/span>/
  );
});

test('Reserved username @itsmefsw is blocked for regular/unverified users and allowed only for verified developer account', async () => {
  const { isLocallyReservedUsername } = await import('../src/components/profile/usernameUtils.ts');
  assert.equal(isLocallyReservedUsername('itsmefsw'), true);
  assert.equal(
    isLocallyReservedUsername('itsmefsw', { email: 'user@example.com', isVerifiedEmail: true }),
    true
  );
  assert.equal(
    isLocallyReservedUsername('itsmefsw', { email: 'fsurya1992@gmail.com', isVerifiedEmail: false }),
    true
  );
  assert.equal(
    isLocallyReservedUsername('itsmefsw', { email: 'FSURYA1992@GMAIL.COM', isVerifiedEmail: true }),
    false
  );
  assert.equal(
    isLocallyReservedUsername('admin', { email: 'fsurya1992@gmail.com', isVerifiedEmail: true }),
    true
  );

  const rules = readWorkspaceFile('firestore.rules');
  assert.ok(rules.includes("username != 'itsmefsw'"));
  assert.ok(rules.includes("request.auth.token.email == 'fsurya1992@gmail.com'"));
  assert.ok(rules.includes('request.auth.token.email_verified == true'));
});
