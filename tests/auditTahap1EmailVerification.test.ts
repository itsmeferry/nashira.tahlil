import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';

const read = (rel: string) => fs.readFileSync(rel, 'utf8');
const authService = read('src/services/authService.ts');
const authFlow = read('src/components/auth/NashiraAuthFlow.tsx');
const authModal = read('src/components/auth/NashiraAuthModal.tsx');

test('tahap 1: jalur OTP 4 digit palsu sudah tidak ada', () => {
  for (const source of [authService, authFlow, authModal]) {
    assert.ok(!source.includes('verifySignupOtp'));
    assert.ok(!source.includes('resendSignupOtp'));
    assert.ok(!source.includes('onVerifyOtp'));
    assert.ok(!source.includes('onResendOtp'));
    assert.ok(!source.includes('4 digit kode'));
    assert.ok(!source.includes('kode OTP'));
  }
  assert.ok(!authFlow.includes('otpDigits'));
  assert.ok(!authService.includes('PENDING_SIGNUP_STORAGE_KEY'));
});

test('tahap 1: daftar email mengirim verifikasi Firebase asli', () => {
  assert.ok(authService.includes('sendEmailVerification'));
  const signUp = authService.slice(
    authService.indexOf('export async function signUpWithEmail'),
    authService.indexOf('export async function checkEmailVerification')
  );
  assert.ok(signUp.includes('createUserWithEmailAndPassword'));
  assert.ok(signUp.includes('await sendEmailVerification(cred.user)'));
  assert.ok(signUp.includes('needsEmailVerification: true'));
  assert.ok(!signUp.includes('saveStoredAuthUser(user)'));
});

test('tahap 1: login email belum terverifikasi digerbang + tautan dikirim ulang', () => {
  const signIn = authService.slice(
    authService.indexOf('export async function signInWithEmail'),
    authService.indexOf('export async function signUpWithEmail')
  );
  assert.ok(signIn.includes('await reload(cred.user)'));
  assert.ok(signIn.includes('requiresEmailVerification(user)'));
  assert.ok(signIn.includes('await sendEmailVerification(cred.user)'));
  assert.ok(signIn.includes('needsEmailVerification: true'));
  assert.ok(signIn.includes('ok: false'));
});

test('tahap 1: cek verifikasi hanya lolos dengan emailVerified asli', () => {
  const check = authService.slice(
    authService.indexOf('export async function checkEmailVerification'),
    authService.indexOf('export async function resendEmailVerification')
  );
  assert.ok(check.includes('await reload(auth.currentUser)'));
  assert.ok(check.includes('requiresEmailVerification(user)'));
  assert.ok(check.includes('saveStoredAuthUser(user)'));
  // isVerifiedEmail berasal dari emailVerified Firebase / provider sosial,
  // bukan klaim sendiri seperti jalur OTP lama.
  assert.ok(
    authService.includes(
      "isVerifiedEmail: Boolean(user.emailVerified || provider === 'google' || provider === 'facebook')"
    )
  );
});

test('tahap 1: kirim ulang nyata dengan cooldown 60 detik', () => {
  assert.ok(authService.includes('EMAIL_VERIFICATION_RESEND_COOLDOWN_MS = 60_000'));
  const resend = authService.slice(
    authService.indexOf('export async function resendEmailVerification'),
    authService.indexOf('export async function sendPasswordReset')
  );
  assert.ok(resend.includes('verificationResendCooldownLeftMs()'));
  assert.ok(resend.includes('await sendEmailVerification(auth.currentUser)'));
  assert.ok(authFlow.includes('Kirim ulang tautan'));
  assert.ok(authFlow.includes('resendCooldown'));
});

test('tahap 1: sesi lama belum terverifikasi digerbang, Google/Facebook/offline tidak terjebak', () => {
  assert.ok(authService.includes("return user.provider === 'email' && !user.isVerifiedEmail"));
  const loadStored = authService.slice(
    authService.indexOf('export function loadStoredAuthUser'),
    authService.indexOf('export function saveStoredAuthUser')
  );
  assert.ok(loadStored.includes('if (requiresEmailVerification(stored)) return null'));
  const subscribe = authService.slice(
    authService.indexOf('export function subscribeAuthState'),
    authService.indexOf('export function getFriendlyFirebaseError')
  );
  assert.ok(subscribe.includes('if (requiresEmailVerification(mapped))'));
  // Jalur sosial & offline tetap ada apa adanya.
  assert.ok(authService.includes('export async function signInWithGoogle'));
  assert.ok(authService.includes('export async function signInWithFacebook'));
  assert.ok(authFlow.includes('Lanjut Tanpa Akun (Mode Offline)'));
  assert.ok(authModal.includes('needsEmailVerification'));
});

test('tahap 1: layar verifikasi email menggantikan layar kode', () => {
  assert.ok(authFlow.includes('Verifikasi Email'));
  assert.ok(authFlow.includes('tautan verifikasi'));
  assert.ok(authFlow.includes('Saya Sudah Verifikasi'));
  assert.ok(authFlow.includes('onCheckEmailVerification'));
  assert.ok(authFlow.includes('onResendEmailVerification'));
  assert.ok(!authFlow.includes('Verifikasi Kode'));
});
