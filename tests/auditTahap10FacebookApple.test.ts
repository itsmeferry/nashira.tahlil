import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

// Audit tahap 10: Facebook login in the APK + Apple label-only button.
// Final proof is Ferry's phone test after the Meta/Firebase console setup
// (docs/FACEBOOK_LOGIN_SETUP.md); these tests pin the code paths.

const authSvc = readFileSync(join(process.cwd(), 'src/services/authService.ts'), 'utf8');
const authFlow = readFileSync(
  join(process.cwd(), 'src/components/auth/NashiraAuthFlow.tsx'),
  'utf8'
);

test('tahap10: APK uses native Facebook bridge, web keeps popup+redirect', () => {
  assert.ok(authSvc.includes('NashiraAndroidFacebookAuth'));
  assert.ok(authSvc.includes('nashira-native-facebook-auth'));
  assert.ok(authSvc.includes('FacebookAuthProvider.credential(nativeRes.accessToken)'));
  assert.ok(authSvc.includes('signInWithPopup(auth, provider)'));
  assert.ok(authSvc.includes('signInWithRedirect(auth, provider)'));
  // Native WebView without the bridge must not open the broken web flow.
  const fbFn = authSvc.slice(authSvc.indexOf('export async function signInWithFacebook'));
  const nativeGuard = fbFn.indexOf('isNativeAndroidWebView()');
  const popup = fbFn.indexOf('signInWithPopup');
  assert.ok(nativeGuard > -1 && popup > nativeGuard);
  assert.ok(fbFn.includes('memerlukan konfigurasi Meta (App ID)'));
});

test('tahap10: credential conflict names existing method and links Facebook after', () => {
  assert.ok(authSvc.includes('fetchSignInMethodsForEmail'));
  assert.ok(authSvc.includes('describeCredentialConflict'));
  assert.ok(authSvc.includes('Facebook akan ditautkan otomatis'));
  assert.ok(authSvc.includes('linkWithCredential(user, FacebookAuthProvider.credential(accessToken))'));
  assert.ok(authSvc.includes('tryLinkPendingFacebookCredential(cred.user)'));
  assert.ok(authSvc.includes('FacebookAuthProvider.credentialFromError'));
});

test('tahap10: friendly error mapping for Facebook conflicts', () => {
  // Static: importing authService under tsx hits import.meta.glob in firebase.ts.
  for (const [code, text] of [
    ['auth/account-exists-with-different-credential', 'metode masuk lain'],
    ['auth/credential-already-in-use', 'sudah tertaut ke akun NASHIRA lain'],
    ['auth/provider-already-linked', 'Facebook sudah tertaut'],
    ['auth/operation-not-allowed', 'belum diaktifkan di Firebase Console'],
    ['auth/popup-closed-by-user', 'Proses masuk ${providerLabel} dibatalkan.'],
  ]) {
    assert.ok(authSvc.includes(code), code);
    assert.ok(authSvc.includes(text), text);
  }
});

test('tahap10: Apple Coming soon button removed, Google/Facebook/guest stay', () => {
  assert.equal(authFlow.includes('Masuk dengan Apple'), false);
  assert.ok(authFlow.includes('Lanjutkan dengan Google'));
  assert.ok(authFlow.includes('Lanjutkan dengan Facebook'));
  assert.ok(authFlow.includes('Lanjut Tanpa Akun (Mode Offline)'));
});

test('tahap10: provider detection scans all linked providers', () => {
  assert.ok(authSvc.includes('providerIds.some'));
  assert.equal(authSvc.includes('user.providerData[0]?.providerId'), false);
});
