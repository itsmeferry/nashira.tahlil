import {
  FacebookAuthProvider,
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  fetchSignInMethodsForEmail,
  getRedirectResult,
  linkWithCredential,
  onAuthStateChanged,
  reload,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithCredential,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  updateProfile,
  type User,
} from 'firebase/auth';
import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import {
  isLocallyReservedUsername,
  isValidAvatarFrameId,
  normalizeMajelisRole,
  normalizeUsername,
  validateUsername,
  type NashiraUserProfile,
} from '../components/profile';
import {
  OperationType,
  createFacebookProvider,
  createGoogleProvider,
  getFirebaseAuth,
  getFirebaseConfig,
  getFirebaseConfigErrorMessage,
  getFirebaseDb,
  handleFirestoreError,
  isFirebaseConfigured,
} from './firebase';

interface NashiraAndroidGoogleAuthBridge {
  isAvailable?: () => boolean;
  signIn?: (webClientId: string) => void;
  signOut?: () => void;
}

interface NashiraAndroidFacebookAuthBridge {
  isAvailable?: () => boolean;
  signIn?: () => void;
  signOut?: () => void;
}

interface NativeFacebookAuthEventDetail {
  ok?: boolean;
  accessToken?: string;
  cancelled?: boolean;
  message?: string;
}

interface NativeGoogleAuthEventDetail {
  ok?: boolean;
  idToken?: string;
  email?: string;
  displayName?: string;
  photoUrl?: string;
  code?: number;
  cancelled?: boolean;
  message?: string;
}

declare global {
  interface Window {
    NashiraAndroidGoogleAuth?: NashiraAndroidGoogleAuthBridge;
    NashiraAndroidFacebookAuth?: NashiraAndroidFacebookAuthBridge;
    Capacitor?: {
      isNativePlatform?: () => boolean;
      getPlatform?: () => string;
    };
  }
}

function getNativeGoogleAuthBridge(): NashiraAndroidGoogleAuthBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = window.NashiraAndroidGoogleAuth;
  if (!bridge || typeof bridge.signIn !== 'function') return null;
  if (typeof bridge.isAvailable === 'function' && !bridge.isAvailable()) return null;
  return bridge;
}

function getNativeFacebookAuthBridge(): NashiraAndroidFacebookAuthBridge | null {
  if (typeof window === 'undefined') return null;
  const bridge = window.NashiraAndroidFacebookAuth;
  if (!bridge || typeof bridge.signIn !== 'function') return null;
  if (typeof bridge.isAvailable === 'function' && !bridge.isAvailable()) return null;
  return bridge;
}

function requestNativeFacebookAccessToken(
  bridge: NashiraAndroidFacebookAuthBridge
): Promise<NativeFacebookAuthEventDetail> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (detail: NativeFacebookAuthEventDetail) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener('nashira-native-facebook-auth', handleEvent as EventListener);
      resolve(detail);
    };
    const handleEvent = (event: Event) => {
      const custom = event as CustomEvent<NativeFacebookAuthEventDetail>;
      finish(custom.detail ?? { ok: false, message: 'Respons login Facebook kosong.' });
    };
    const timer = window.setTimeout(() => {
      finish({ ok: false, message: 'Waktu tunggu login Facebook habis. Silakan coba lagi.' });
    }, 120_000);
    window.addEventListener('nashira-native-facebook-auth', handleEvent as EventListener);
    try {
      bridge.signIn?.();
    } catch {
      finish({ ok: false, message: 'Gagal membuka halaman masuk Facebook.' });
    }
  });
}

function isNativeAndroidWebView(): boolean {
  if (typeof window === 'undefined') return false;
  if (getNativeGoogleAuthBridge()) return true;
  if (window.Capacitor?.isNativePlatform?.()) return true;
  if (window.Capacitor?.getPlatform?.() === 'android') return true;
  return false;
}

function getGoogleWebClientId(): string {
  const fromConfig = getFirebaseConfig()?.oAuthClientId?.trim() || '';
  if (fromConfig) return fromConfig;
  return import.meta.env.VITE_FIREBASE_OAUTH_CLIENT_ID?.trim() || '';
}

function requestNativeGoogleIdToken(
  bridge: NashiraAndroidGoogleAuthBridge,
  webClientId: string
): Promise<NativeGoogleAuthEventDetail> {
  return new Promise((resolve) => {
    let settled = false;
    const finish = (detail: NativeGoogleAuthEventDetail) => {
      if (settled) return;
      settled = true;
      window.clearTimeout(timer);
      window.removeEventListener('nashira-native-google-auth', handleEvent as EventListener);
      resolve(detail);
    };
    const handleEvent = (event: Event) => {
      const custom = event as CustomEvent<NativeGoogleAuthEventDetail>;
      finish(custom.detail ?? { ok: false, message: 'Respons login Google kosong.' });
    };
    const timer = window.setTimeout(() => {
      finish({ ok: false, message: 'Waktu tunggu login Google habis. Silakan coba lagi.' });
    }, 120_000);
    window.addEventListener('nashira-native-google-auth', handleEvent as EventListener);
    try {
      bridge.signIn?.(webClientId);
    } catch {
      finish({ ok: false, message: 'Gagal membuka pemilih akun Google.' });
    }
  });
}

export interface NashiraAuthUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  provider: 'google' | 'facebook' | 'email' | 'local';
  isVerifiedEmail: boolean;
}

export interface AuthActionResult {
  ok: boolean;
  user?: NashiraAuthUser;
  redirecting?: boolean;
  cancelled?: boolean;
  /** True when an email/password account still has to click the Firebase verification link. */
  needsEmailVerification?: boolean;
  message: string;
  isFirebaseLive: boolean;
}

export const AUTH_SESSION_STORAGE_KEY = 'nashira_auth_session_v1';
export const AUTH_GATE_DISMISSED_STORAGE_KEY = 'nashira_auth_gate_dismissed';
const EMAIL_VERIFICATION_RESEND_KEY = 'nashira_auth_email_verification_resend_at_v1';
export const EMAIL_VERIFICATION_RESEND_COOLDOWN_MS = 60_000;

/**
 * Only email/password accounts are gated on Firebase email verification.
 * Google/Facebook providers verify the address themselves, and local/offline
 * guest mode has no account to verify, so neither is ever trapped here.
 */
export function requiresEmailVerification(user: {
  provider: NashiraAuthUser['provider'];
  isVerifiedEmail: boolean;
}): boolean {
  return user.provider === 'email' && !user.isVerifiedEmail;
}

function markVerificationEmailSent(): void {
  if (typeof window === 'undefined') return;
  try {
    window.sessionStorage.setItem(EMAIL_VERIFICATION_RESEND_KEY, String(Date.now()));
  } catch {
    // Ignore storage errors; Firebase still rate-limits resends server-side.
  }
}

function verificationResendCooldownLeftMs(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const sentAt = Number(window.sessionStorage.getItem(EMAIL_VERIFICATION_RESEND_KEY) ?? 0);
    if (!sentAt) return 0;
    return Math.max(0, EMAIL_VERIFICATION_RESEND_COOLDOWN_MS - (Date.now() - sentAt));
  } catch {
    return 0;
  }
}
const PENDING_OAUTH_REDIRECT_KEY = 'nashira_auth_pending_redirect_v1';
const OFFLINE_MODE_STORAGE_KEY = 'nashira_auth_offline_guest_v1';

export function isFirebaseAuthConfigured(): boolean {
  return isFirebaseConfigured();
}

function mapFirebaseUser(
  user: User,
  fallbackProvider: 'google' | 'facebook' | 'email' = 'email'
): NashiraAuthUser {
  const providerIds = (user.providerData ?? []).map((entry) => entry.providerId ?? '');
  const provider: NashiraAuthUser['provider'] =
    fallbackProvider !== 'email' && providerIds.some((id) => id.includes(fallbackProvider))
      ? fallbackProvider
      : providerIds.some((id) => id.includes('google'))
        ? 'google'
        : providerIds.some((id) => id.includes('facebook'))
          ? 'facebook'
          : fallbackProvider;
  return {
    uid: user.uid,
    displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'Jamaah NASHIRA'),
    email: user.email || '',
    photoURL: user.photoURL || undefined,
    provider,
    isVerifiedEmail: Boolean(user.emailVerified || provider === 'google' || provider === 'facebook'),
  };
}

export function loadStoredAuthUser(): NashiraAuthUser | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(AUTH_SESSION_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<NashiraAuthUser>;
    if (!parsed || typeof parsed.uid !== 'string' || typeof parsed.email !== 'string') {
      return null;
    }
    const stored: NashiraAuthUser = {
      uid: parsed.uid,
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : 'Jamaah NASHIRA',
      email: parsed.email,
      photoURL: typeof parsed.photoURL === 'string' ? parsed.photoURL : undefined,
      provider:
        parsed.provider === 'google' ||
        parsed.provider === 'facebook' ||
        parsed.provider === 'email'
          ? parsed.provider
          : 'local',
      isVerifiedEmail: Boolean(parsed.isVerifiedEmail),
    };
    // Sessions saved by the old fake-OTP flow may claim an unverified email
    // account as signed in. Gate them honestly; verified users are unaffected.
    if (requiresEmailVerification(stored)) return null;
    return stored;
  } catch {
    return null;
  }
}

export function saveStoredAuthUser(user: NashiraAuthUser | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (user) {
      window.localStorage.setItem(AUTH_SESSION_STORAGE_KEY, JSON.stringify(user));
      window.localStorage.removeItem(OFFLINE_MODE_STORAGE_KEY);
    } else {
      window.localStorage.removeItem(AUTH_SESSION_STORAGE_KEY);
    }
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Auth gate preference:
 * - 'offline' when user explicitly tapped "Lanjut Tanpa Akun (Mode Offline)"
 * - null when user has not dismissed the gate (or just signed out)
 */
export function loadAuthGateDismissed(): 'offline' | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(AUTH_GATE_DISMISSED_STORAGE_KEY) === 'offline'
      ? 'offline'
      : null;
  } catch {
    return null;
  }
}

export function saveAuthGateDismissed(value: 'offline' | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (value === 'offline') {
      window.localStorage.setItem(AUTH_GATE_DISMISSED_STORAGE_KEY, 'offline');
      window.localStorage.setItem(OFFLINE_MODE_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(AUTH_GATE_DISMISSED_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function markOfflineGuestMode(active: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    if (active) {
      window.localStorage.setItem(OFFLINE_MODE_STORAGE_KEY, '1');
    } else {
      window.localStorage.removeItem(OFFLINE_MODE_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function isOfflineGuestMode(): boolean {
  if (typeof window === 'undefined') return true;
  try {
    return window.localStorage.getItem(OFFLINE_MODE_STORAGE_KEY) === '1' || !loadStoredAuthUser();
  } catch {
    return true;
  }
}

export function subscribeAuthState(callback: (user: NashiraAuthUser | null) => void): () => void {
  const auth = getFirebaseAuth();
  if (!auth) {
    callback(loadStoredAuthUser());
    return () => {};
  }
  return onAuthStateChanged(auth, (fbUser) => {
    if (fbUser) {
      const mapped = mapFirebaseUser(fbUser);
      if (requiresEmailVerification(mapped)) {
        // Keep the Firebase session alive so the verification screen can
        // resend/check, but do not let the account into the app yet.
        saveStoredAuthUser(null);
        callback(null);
        return;
      }
      saveStoredAuthUser(mapped);
      callback(mapped);
    } else {
      const local = loadStoredAuthUser();
      callback(local && local.provider === 'local' ? local : null);
    }
  });
}

export function getFriendlyFirebaseError(
  error: unknown,
  providerLabel: 'Google' | 'Facebook' = 'Google'
): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  if (code === 'auth/account-exists-with-different-credential') {
    return 'Email ini sudah terdaftar menggunakan metode masuk lain (misalnya Google atau Email). Silakan masuk dengan metode yang sudah terdaftar, Facebook akan ditautkan otomatis.';
  }
  if (code === 'auth/credential-already-in-use') {
    return 'Akun Facebook ini sudah tertaut ke akun NASHIRA lain. Masuk dengan akun tersebut atau gunakan Facebook lain.';
  }
  if (code === 'auth/provider-already-linked') {
    return 'Facebook sudah tertaut ke akun ini.';
  }
  if (code === 'auth/invalid-oauth-client-id' || code === 'auth/invalid-app-credential') {
    return 'Konfigurasi login Facebook belum benar di Firebase/Meta. Hubungi pengembang.';
  }
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return `Proses masuk ${providerLabel} dibatalkan.`;
  }
  if (code === 'auth/popup-blocked') {
    return `Popup browser diblokir. Mengalihkan ke halaman masuk ${providerLabel}...`;
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Domain ini belum terdaftar di Authorized Domains Firebase Console.';
  }
  if (code === 'auth/operation-not-allowed') {
    return 'Metode masuk ini belum diaktifkan di Firebase Console (Authentication → Sign-in method).';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Email atau kata sandi tidak cocok.';
  }
  if (code === 'auth/invalid-email') {
    return 'Format alamat email tidak valid.';
  }
  if (code === 'auth/user-not-found') {
    return 'Akun dengan email tersebut belum terdaftar.';
  }
  if (code === 'auth/email-already-in-use') {
    return 'Email sudah terdaftar. Silakan masuk atau gunakan email lain.';
  }
  if (code === 'auth/weak-password') {
    return 'Kata sandi terlalu lemah. Gunakan minimal 6 karakter.';
  }
  if (code === 'auth/too-many-requests') {
    return 'Terlalu banyak percobaan. Tunggu sebentar lalu coba lagi.';
  }
  if (code === 'auth/network-request-failed') {
    return 'Tidak ada koneksi internet. Kamu tetap bisa lanjut di Mode Offline.';
  }
  return error instanceof Error ? error.message : 'Gagal memproses autentikasi.';
}

function isCancelledPopupError(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  return code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request';
}

function shouldFallbackToRedirect(error: unknown): boolean {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  return (
    code === 'auth/popup-blocked' ||
    code === 'auth/operation-not-supported-in-this-environment'
  );
}

function markPendingOAuthRedirect(provider: 'google' | 'facebook' | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (provider) {
      window.sessionStorage.setItem(PENDING_OAUTH_REDIRECT_KEY, provider);
    } else {
      window.sessionStorage.removeItem(PENDING_OAUTH_REDIRECT_KEY);
    }
  } catch {
    // Ignore sessionStorage restrictions
  }
}

function readPendingOAuthRedirect(): 'google' | 'facebook' | null {
  if (typeof window === 'undefined') return null;
  try {
    const val = window.sessionStorage.getItem(PENDING_OAUTH_REDIRECT_KEY);
    return val === 'facebook' || val === 'google' ? val : null;
  } catch {
    return null;
  }
}


const PENDING_FACEBOOK_LINK_KEY = 'nashira_auth_pending_facebook_link_v1';

function authErrorCode(error: unknown): string {
  return typeof error === 'object' && error !== null && 'code' in error
    ? String((error as { code?: unknown }).code ?? '')
    : '';
}

function authErrorEmail(error: unknown): string {
  if (typeof error !== 'object' || error === null) return '';
  const customData = (error as { customData?: { email?: unknown } }).customData;
  return typeof customData?.email === 'string' ? customData.email : '';
}

/** Remember the Facebook access token from a credential conflict so it can be
 * linked automatically after the user signs in with the existing method. */
function rememberPendingFacebookLink(error: unknown): void {
  try {
    const credential = FacebookAuthProvider.credentialFromError(error as never);
    const accessToken = credential?.accessToken;
    if (!accessToken || typeof window === 'undefined') return;
    window.sessionStorage.setItem(
      PENDING_FACEBOOK_LINK_KEY,
      JSON.stringify({ accessToken, at: Date.now() })
    );
  } catch {
    // No pending credential on this error; the message still guides the user.
  }
}

export async function tryLinkPendingFacebookCredential(user: User): Promise<boolean> {
  if (typeof window === 'undefined') return false;
  let accessToken = '';
  try {
    const raw = window.sessionStorage.getItem(PENDING_FACEBOOK_LINK_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { accessToken?: unknown; at?: unknown };
    // Facebook user tokens are short-lived; only link within 30 minutes.
    if (typeof parsed.at !== 'number' || Date.now() - parsed.at > 30 * 60_000) {
      window.sessionStorage.removeItem(PENDING_FACEBOOK_LINK_KEY);
      return false;
    }
    accessToken = typeof parsed.accessToken === 'string' ? parsed.accessToken : '';
  } catch {
    return false;
  }
  if (!accessToken) return false;
  if ((user.providerData ?? []).some((entry) => entry.providerId?.includes('facebook'))) {
    window.sessionStorage.removeItem(PENDING_FACEBOOK_LINK_KEY);
    return false;
  }
  try {
    await linkWithCredential(user, FacebookAuthProvider.credential(accessToken));
    window.sessionStorage.removeItem(PENDING_FACEBOOK_LINK_KEY);
    return true;
  } catch {
    // Keep the pending token for one more sign-in attempt within its window.
    return false;
  }
}

/** Friendly conflict message naming the method the email already uses. */
export async function describeCredentialConflict(error: unknown): Promise<string> {
  rememberPendingFacebookLink(error);
  const email = authErrorEmail(error);
  const auth = getFirebaseAuth();
  if (email && auth) {
    try {
      const methods = await fetchSignInMethodsForEmail(auth, email);
      const label = methods.includes('google.com')
        ? 'Google'
        : methods.includes('password')
          ? 'Email dan kata sandi'
          : methods.includes('facebook.com')
            ? 'Facebook'
            : '';
      if (label) {
        return `Email ${email} sudah terdaftar lewat ${label}. Masuk dengan ${label}, Facebook akan ditautkan otomatis ke akun yang sama.`;
      }
    } catch {
      // Email enumeration protection can hide methods; fall through.
    }
  }
  return getFriendlyFirebaseError(error, 'Facebook');
}

async function facebookSignInErrorResult(error: unknown): Promise<AuthActionResult> {
  if (authErrorCode(error) === 'auth/account-exists-with-different-credential') {
    return {
      ok: false,
      message: await describeCredentialConflict(error),
      isFirebaseLive: true,
    };
  }
  return {
    ok: false,
    cancelled: isCancelledPopupError(error),
    message: getFriendlyFirebaseError(error, 'Facebook'),
    isFirebaseLive: true,
  };
}

/**
 * Completes a pending Google or Facebook redirect sign-in on mobile/WebView/PWA browsers.
 */
export async function consumeAuthRedirectResult(): Promise<AuthActionResult | null> {
  const pendingProvider = readPendingOAuthRedirect();
  if (isNativeAndroidWebView() && !pendingProvider) return null;
  const auth = getFirebaseAuth();
  if (!auth) return null;
  try {
    const result = await getRedirectResult(auth);
    if (!result?.user) {
      markPendingOAuthRedirect(null);
      return null;
    }
    const fallback = pendingProvider ?? 'google';
    markPendingOAuthRedirect(null);
    await tryLinkPendingFacebookCredential(result.user);
    const user = mapFirebaseUser(result.user, fallback);
    saveStoredAuthUser(user);
    return {
      ok: true,
      user,
      message: `Berhasil masuk sebagai ${user.displayName}.`,
      isFirebaseLive: true,
    };
  } catch (error) {
    const label = pendingProvider === 'facebook' ? 'Facebook' : 'Google';
    markPendingOAuthRedirect(null);
    if (pendingProvider === 'facebook') return facebookSignInErrorResult(error);
    return {
      ok: false,
      cancelled: isCancelledPopupError(error),
      message: getFriendlyFirebaseError(error, label),
      isFirebaseLive: true,
    };
  }
}

export const consumeGoogleRedirectResult = consumeAuthRedirectResult;

/**
 * Google Sign-In via Firebase Auth:
 * - Inside the Android APK (Capacitor), uses the native Google Play Services bridge
 *   (`NashiraAndroidGoogleAuth`) + `signInWithCredential` so no broken Chrome popup opens.
 * - On Web / AI Studio Preview, uses `signInWithPopup` with `signInWithRedirect` fallback.
 */
export async function signInWithGoogle(): Promise<AuthActionResult> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return {
      ok: false,
      message: getFirebaseConfigErrorMessage(),
      isFirebaseLive: false,
    };
  }

  const nativeBridge = getNativeGoogleAuthBridge();
  if (nativeBridge) {
    const webClientId = getGoogleWebClientId();
    if (!webClientId) {
      return {
        ok: false,
        message:
          'Google OAuth Client ID belum dikonfigurasi pada build APK. Tambahkan secret VITE_FIREBASE_OAUTH_CLIENT_ID atau gunakan Email/Password & Mode Offline.',
        isFirebaseLive: true,
      };
    }
    const nativeRes = await requestNativeGoogleIdToken(nativeBridge, webClientId);
    if (!nativeRes.ok || !nativeRes.idToken) {
      return {
        ok: false,
        message: nativeRes.message || 'Login Google dibatalkan atau gagal.',
        isFirebaseLive: true,
      };
    }
    try {
      const credential = GoogleAuthProvider.credential(nativeRes.idToken);
      const cred = await signInWithCredential(auth, credential);
      await tryLinkPendingFacebookCredential(cred.user);
      const user = mapFirebaseUser(cred.user, 'google');
      saveStoredAuthUser(user);
      return {
        ok: true,
        user,
        message: `Berhasil masuk sebagai ${user.displayName}.`,
        isFirebaseLive: true,
      };
    } catch (error) {
      return {
        ok: false,
        message: getFriendlyFirebaseError(error),
        isFirebaseLive: true,
      };
    }
  }

  if (isNativeAndroidWebView()) {
    return {
      ok: false,
      message:
        'Google Sign-In native memerlukan APK terbaru (v1.0.5-rc+). Gunakan Email/Password atau Lanjut Tanpa Akun (Mode Offline).',
      isFirebaseLive: true,
    };
  }

  const provider = createGoogleProvider();
  try {
    const cred = await signInWithPopup(auth, provider);
    await tryLinkPendingFacebookCredential(cred.user);
    const user = mapFirebaseUser(cred.user, 'google');
    saveStoredAuthUser(user);
    return {
      ok: true,
      user,
      message: `Berhasil masuk sebagai ${user.displayName}.`,
      isFirebaseLive: true,
    };
  } catch (error) {
    if (shouldFallbackToRedirect(error)) {
      try {
        markPendingOAuthRedirect('google');
        await signInWithRedirect(auth, provider);
        return {
          ok: true,
          redirecting: true,
          message: 'Mengalihkan ke halaman masuk Google...',
          isFirebaseLive: true,
        };
      } catch (redirectError) {
        markPendingOAuthRedirect(null);
        return {
          ok: false,
          cancelled: isCancelledPopupError(redirectError),
          message: getFriendlyFirebaseError(redirectError, 'Google'),
          isFirebaseLive: true,
        };
      }
    }
    return {
      ok: false,
      cancelled: isCancelledPopupError(error),
      message: getFriendlyFirebaseError(error, 'Google'),
      isFirebaseLive: true,
    };
  }
}

/**
 * Facebook Sign-In:
 * - Inside the Android APK, uses the native Facebook SDK bridge
 *   (`NashiraAndroidFacebookAuth`) + `signInWithCredential`, mirroring Google.
 *   The web popup/redirect flow cannot complete inside the Capacitor WebView
 *   (Firebase auth handler + third-party storage), so without the bridge the
 *   APK says so honestly instead of opening a broken flow.
 * - On Web / PWA, uses `signInWithPopup` with `signInWithRedirect` fallback.
 * Credential conflicts (same email via Google/Email) name the existing method
 * and link Facebook automatically after signing in with that method.
 */
export async function signInWithFacebook(): Promise<AuthActionResult> {
  const auth = getFirebaseAuth();
  if (!auth) {
    return {
      ok: false,
      message: getFirebaseConfigErrorMessage(),
      isFirebaseLive: false,
    };
  }

  const nativeBridge = getNativeFacebookAuthBridge();
  if (nativeBridge) {
    const nativeRes = await requestNativeFacebookAccessToken(nativeBridge);
    if (!nativeRes.ok || !nativeRes.accessToken) {
      return {
        ok: false,
        cancelled: Boolean(nativeRes.cancelled),
        message: nativeRes.message || 'Login Facebook dibatalkan atau gagal.',
        isFirebaseLive: true,
      };
    }
    try {
      const credential = FacebookAuthProvider.credential(nativeRes.accessToken);
      const cred = await signInWithCredential(auth, credential);
      const user = mapFirebaseUser(cred.user, 'facebook');
      saveStoredAuthUser(user);
      return {
        ok: true,
        user,
        message: `Berhasil masuk sebagai ${user.displayName}.`,
        isFirebaseLive: true,
      };
    } catch (error) {
      if (authErrorCode(error) === 'auth/account-exists-with-different-credential') {
        // Native token is not on the error object; remember it for linking.
        try {
          window.sessionStorage.setItem(
            PENDING_FACEBOOK_LINK_KEY,
            JSON.stringify({ accessToken: nativeRes.accessToken, at: Date.now() })
          );
        } catch {
          // Ignore storage errors; message still guides the user.
        }
      }
      return facebookSignInErrorResult(error);
    }
  }

  if (isNativeAndroidWebView()) {
    return {
      ok: false,
      message:
        'Login Facebook di aplikasi Android memerlukan konfigurasi Meta (App ID) pada build APK. Gunakan Google, Email/Password, atau Lanjut Tanpa Akun (Mode Offline).',
      isFirebaseLive: true,
    };
  }

  const provider = createFacebookProvider();
  try {
    const cred = await signInWithPopup(auth, provider);
    const user = mapFirebaseUser(cred.user, 'facebook');
    saveStoredAuthUser(user);
    return {
      ok: true,
      user,
      message: `Berhasil masuk sebagai ${user.displayName}.`,
      isFirebaseLive: true,
    };
  } catch (error) {
    if (shouldFallbackToRedirect(error)) {
      try {
        markPendingOAuthRedirect('facebook');
        await signInWithRedirect(auth, provider);
        return {
          ok: true,
          redirecting: true,
          message: 'Mengalihkan ke halaman masuk Facebook...',
          isFirebaseLive: true,
        };
      } catch (redirectError) {
        markPendingOAuthRedirect(null);
        return facebookSignInErrorResult(redirectError);
      }
    }
    return facebookSignInErrorResult(error);
  }
}

export async function signInWithEmail(email: string, password: string): Promise<AuthActionResult> {
  const cleanedEmail = email.trim();
  if (!cleanedEmail) {
    return {
      ok: false,
      message: 'Masukkan alamat email.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }
  if (password.length < 6) {
    return {
      ok: false,
      message: 'Kata sandi minimal 6 karakter.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }

  const auth = getFirebaseAuth();
  if (auth) {
    try {
      const cred = await signInWithEmailAndPassword(auth, cleanedEmail, password);
      try {
        await reload(cred.user);
      } catch {
        // A failed reload keeps the last known emailVerified value.
      }
      const user = mapFirebaseUser(cred.user, 'email');
      if (requiresEmailVerification(user)) {
        let resent = false;
        if (verificationResendCooldownLeftMs() === 0) {
          try {
            await sendEmailVerification(cred.user);
            markVerificationEmailSent();
            resent = true;
          } catch {
            resent = false;
          }
        }
        return {
          ok: false,
          user,
          needsEmailVerification: true,
          message: resent
            ? `Email belum terverifikasi. Tautan verifikasi baru dikirim ke ${cleanedEmail}, buka tautan itu lalu masuk lagi.`
            : 'Email belum terverifikasi. Buka tautan verifikasi di email kamu, lalu masuk lagi.',
          isFirebaseLive: true,
        };
      }
      await tryLinkPendingFacebookCredential(cred.user);
      saveStoredAuthUser(user);
      return {
        ok: true,
        user,
        message: `Selamat datang kembali, ${user.displayName}.`,
        isFirebaseLive: true,
      };
    } catch (error) {
      return {
        ok: false,
        message: getFriendlyFirebaseError(error),
        isFirebaseLive: true,
      };
    }
  }

  return {
    ok: false,
    message: getFirebaseConfigErrorMessage(),
    isFirebaseLive: false,
  };
}

export async function signUpWithEmail(
  name: string,
  email: string,
  password: string
): Promise<AuthActionResult> {
  const cleanedName = name.trim();
  const cleanedEmail = email.trim();

  if (!cleanedName || !cleanedEmail) {
    return {
      ok: false,
      message: 'Lengkapi nama lengkap dan alamat email.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }
  if (password.length < 6) {
    return {
      ok: false,
      message: 'Kata sandi minimal 6 karakter.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }

  const auth = getFirebaseAuth();
  if (auth) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, cleanedEmail, password);
      await updateProfile(cred.user, { displayName: cleanedName });
      const user = mapFirebaseUser({ ...cred.user, displayName: cleanedName } as User, 'email');
      let verificationSent = false;
      try {
        await sendEmailVerification(cred.user);
        markVerificationEmailSent();
        verificationSent = true;
      } catch {
        verificationSent = false;
      }
      return {
        ok: true,
        user,
        needsEmailVerification: true,
        message: verificationSent
          ? `Akun dibuat. Tautan verifikasi dikirim ke ${cleanedEmail}, buka tautan itu untuk mengaktifkan akun.`
          : 'Akun dibuat, tetapi tautan verifikasi belum terkirim. Gunakan tombol kirim ulang di layar verifikasi.',
        isFirebaseLive: true,
      };
    } catch (error) {
      return {
        ok: false,
        message: getFriendlyFirebaseError(error),
        isFirebaseLive: true,
      };
    }
  }

  return {
    ok: false,
    message: getFirebaseConfigErrorMessage(),
    isFirebaseLive: false,
  };
}

/**
 * Re-check the signed-in email/password account after the user clicked the
 * Firebase verification link. Only a real `emailVerified` from Firebase
 * lets the account in; there is no code to type anymore.
 */
export async function checkEmailVerification(): Promise<AuthActionResult> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) {
    return {
      ok: false,
      message: 'Sesi tidak ditemukan. Masuk lagi dengan email dan kata sandi kamu.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }
  try {
    await reload(auth.currentUser);
  } catch {
    // Keep the last known emailVerified value if reload fails.
  }
  const user = mapFirebaseUser(auth.currentUser, 'email');
  if (requiresEmailVerification(user)) {
    return {
      ok: false,
      user,
      needsEmailVerification: true,
      message: 'Email belum terverifikasi. Buka tautan verifikasi di email kamu, lalu coba lagi.',
      isFirebaseLive: true,
    };
  }
  saveStoredAuthUser(user);
  return {
    ok: true,
    user,
    message: 'Email berhasil diverifikasi. Selamat datang di NASHIRA.',
    isFirebaseLive: true,
  };
}

/** Resend the real Firebase verification email, with a 60-second cooldown. */
export async function resendEmailVerification(): Promise<AuthActionResult> {
  const auth = getFirebaseAuth();
  if (!auth?.currentUser) {
    return {
      ok: false,
      message: 'Sesi tidak ditemukan. Masuk lagi untuk mengirim ulang tautan verifikasi.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }
  const user = mapFirebaseUser(auth.currentUser, 'email');
  if (!requiresEmailVerification(user)) {
    return {
      ok: true,
      user,
      message: 'Email kamu sudah terverifikasi.',
      isFirebaseLive: true,
    };
  }
  const cooldownLeftMs = verificationResendCooldownLeftMs();
  if (cooldownLeftMs > 0) {
    return {
      ok: false,
      user,
      needsEmailVerification: true,
      message: `Tunggu ${Math.ceil(cooldownLeftMs / 1000)} detik sebelum mengirim ulang tautan verifikasi.`,
      isFirebaseLive: true,
    };
  }
  try {
    await sendEmailVerification(auth.currentUser);
    markVerificationEmailSent();
    return {
      ok: true,
      user,
      needsEmailVerification: true,
      message: `Tautan verifikasi baru dikirim ke ${user.email}.`,
      isFirebaseLive: true,
    };
  } catch (error) {
    return {
      ok: false,
      user,
      needsEmailVerification: true,
      message: getFriendlyFirebaseError(error),
      isFirebaseLive: true,
    };
  }
}

export async function sendPasswordReset(email: string): Promise<AuthActionResult> {
  const cleaned = email.trim();
  if (!cleaned) {
    return {
      ok: false,
      message: 'Masukkan email akun terlebih dahulu untuk reset kata sandi.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }
  const auth = getFirebaseAuth();
  if (auth) {
    try {
      await sendPasswordResetEmail(auth, cleaned);
      return {
        ok: true,
        message: `Tautan reset kata sandi dikirim ke ${cleaned}.`,
        isFirebaseLive: true,
      };
    } catch (error) {
      return {
        ok: false,
        message: getFriendlyFirebaseError(error),
        isFirebaseLive: true,
      };
    }
  }
  return {
    ok: false,
    message: getFirebaseConfigErrorMessage(),
    isFirebaseLive: false,
  };
}

export async function signOutUser(): Promise<void> {
  const facebookBridge = getNativeFacebookAuthBridge();
  try {
    facebookBridge?.signOut?.();
  } catch {
    // Ignore native signOut error
  }
  const nativeBridge = getNativeGoogleAuthBridge();
  if (nativeBridge && typeof nativeBridge.signOut === 'function') {
    try {
      nativeBridge.signOut();
    } catch {
      // Ignore native signOut error
    }
  }
  const auth = getFirebaseAuth();
  if (auth) {
    try {
      await signOut(auth);
    } catch {
      // Ignore remote signOut error so local state always clears cleanly
    }
  }
  saveStoredAuthUser(null);
  saveAuthGateDismissed(null);
  markOfflineGuestMode(false);
}

// Backward-compatible aliases used by existing components
export const signInWithGoogleAccount = signInWithGoogle;
export const signInWithFacebookAccount = signInWithFacebook;
export const signInWithEmailAccount = (payload: { email: string; password: string }) =>
  signInWithEmail(payload.email, payload.password);
export const signUpWithEmailAccount = (payload: {
  name: string;
  email: string;
  password: string;
}) => signUpWithEmail(payload.name, payload.email, payload.password);
export const requestPasswordReset = sendPasswordReset;
export const signOutNashiraAccount = signOutUser;

/**
 * Optional Firestore profile sync (strictly scoped to /users/{uid} owner document).
 * Never stores large base64 avatar blobs; skips gracefully when offline/unconfigured.
 */
export async function syncUserProfileToFirestore(
  uid: string,
  profile: NashiraUserProfile,
  cloudSyncEnabled: boolean
): Promise<boolean> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) return false;
  const path = `users/${uid}`;
  const safeAvatarUrl =
    profile.avatarUrl &&
    (/^https?:\/\//i.test(profile.avatarUrl) || profile.avatarUrl.startsWith('/assets/avatars/')) &&
    profile.avatarUrl.length <= 600
      ? profile.avatarUrl
      : '';
  try {
    const ref = doc(db, 'users', uid);
    const existingSnap = await getDoc(ref);
    const basePayload = {
      ownerId: uid,
      fullName: profile.fullName.trim().slice(0, 120),
      username: normalizeUsername(profile.username ?? ''),
      bio: (profile.bio ?? '').trim().slice(0, 120),
      email: profile.email.trim().slice(0, 160),
      dateOfBirth: profile.dateOfBirth.trim().slice(0, 20),
      gender: profile.gender === 'Laki-laki' || profile.gender === 'Perempuan' ? profile.gender : '',
      phoneCountryCode: (profile.phoneCountryCode ?? '+62').trim().slice(0, 8),
      phone: profile.phone.trim().slice(0, 32),
      city: profile.city.trim().slice(0, 120),
      majelisName: (profile.majelisName ?? '').trim().slice(0, 140),
      role: profile.role,
      avatarUrl: safeAvatarUrl,
      avatarPresetId: profile.avatarPresetId ?? '',
      avatarFrameId: isValidAvatarFrameId(profile.avatarFrameId) ? profile.avatarFrameId : 'none',
      cloudSyncEnabled,
      updatedAt: serverTimestamp(),
    };
    if (existingSnap.exists()) {
      await setDoc(ref, basePayload, { merge: true });
    } else {
      await setDoc(ref, { ...basePayload, createdAt: serverTimestamp() });
    }
    return true;
  } catch (error) {
    try {
      handleFirestoreError(
        error,
        OperationType.WRITE,
        path
      );
    } catch {
      return false;
    }
  }
}

export async function fetchUserProfileFromFirestore(
  uid: string
): Promise<Partial<NashiraUserProfile> | null> {
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) return null;
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const data = snap.data() as Record<string, unknown>;
    return {
      fullName: typeof data.fullName === 'string' ? data.fullName : undefined,
      username: typeof data.username === 'string' ? normalizeUsername(data.username) : undefined,
      bio: typeof data.bio === 'string' ? data.bio.slice(0, 120) : undefined,
      email: typeof data.email === 'string' ? data.email : undefined,
      dateOfBirth: typeof data.dateOfBirth === 'string' ? data.dateOfBirth : undefined,
      gender:
        data.gender === 'Laki-laki' || data.gender === 'Perempuan' || data.gender === ''
          ? data.gender
          : undefined,
      phoneCountryCode:
        typeof data.phoneCountryCode === 'string' && data.phoneCountryCode.startsWith('+')
          ? data.phoneCountryCode
          : undefined,
      phone: typeof data.phone === 'string' ? data.phone : undefined,
      city: typeof data.city === 'string' ? data.city : undefined,
      majelisName: typeof data.majelisName === 'string' ? data.majelisName : undefined,
      role: typeof data.role === 'string' ? normalizeMajelisRole(data.role) : undefined,
      avatarUrl: typeof data.avatarUrl === 'string' && data.avatarUrl ? data.avatarUrl : undefined,
      avatarPresetId:
        typeof data.avatarPresetId === 'string' && data.avatarPresetId
          ? (data.avatarPresetId as NashiraUserProfile['avatarPresetId'])
          : undefined,
      avatarFrameId: isValidAvatarFrameId(data.avatarFrameId) ? data.avatarFrameId : undefined,
    };
  } catch (error) {
    try {
      handleFirestoreError(error, OperationType.GET, path);
    } catch {
      return null;
    }
  }
}

export type UsernameAvailabilityStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'taken'
  | 'invalid'
  | 'local-fallback';

export interface UsernameAvailabilityResult {
  status: UsernameAvailabilityStatus;
  normalized: string;
  source: 'firestore' | 'local';
  message: string;
}

/**
 * Mengecek ketersediaan @username secara real-time ke Firestore `usernames/{username}`.
 * Otomatis jatuh ke validasi lokal bila offline atau Firebase belum terhubung.
 */
export async function checkUsernameAvailability(
  rawUsername: string,
  currentUid?: string | null,
  currentSavedUsername?: string,
  currentUserEmail?: string | null,
  isVerifiedEmail?: boolean
): Promise<UsernameAvailabilityResult> {
  const check = validateUsername(rawUsername);
  if (!check.valid) {
    return {
      status: 'invalid',
      normalized: check.normalized,
      source: 'local',
      message: check.error || 'Format username belum valid.',
    };
  }

  const normalized = check.normalized;
  const savedNorm = normalizeUsername(currentSavedUsername ?? '');
  if (savedNorm && normalized === savedNorm) {
    return {
      status: 'available',
      normalized,
      source: 'local',
      message: `@${normalized} adalah username Anda saat ini.`,
    };
  }

  if (
    isLocallyReservedUsername(normalized, {
      email: currentUserEmail,
      isVerifiedEmail,
    })
  ) {
    return {
      status: 'taken',
      normalized,
      source: 'local',
      message: `@${normalized} sudah dipakai. Silakan pilih username lain.`,
    };
  }

  const db = getFirebaseDb();
  const isOnline = typeof navigator === 'undefined' ? true : navigator.onLine;
  if (!db || !isOnline) {
    return {
      status: 'local-fallback',
      normalized,
      source: 'local',
      message: `@${normalized} tersedia (dicek lokal / offline).`,
    };
  }

  try {
    const snap = await getDoc(doc(db, 'usernames', normalized));
    if (!snap.exists()) {
      return {
        status: 'available',
        normalized,
        source: 'firestore',
        message: `@${normalized} tersedia!`,
      };
    }
    const data = snap.data() as { ownerId?: unknown };
    if (currentUid && data.ownerId === currentUid) {
      return {
        status: 'available',
        normalized,
        source: 'firestore',
        message: `@${normalized} terdaftar pada akun Anda.`,
      };
    }
    return {
      status: 'taken',
      normalized,
      source: 'firestore',
      message: `@${normalized} sudah dipakai. Silakan pilih yang lain.`,
    };
  } catch {
    return {
      status: 'local-fallback',
      normalized,
      source: 'local',
      message: `@${normalized} valid (pengecekan online tertunda).`,
    };
  }
}

/**
 * Mengklaim dokumen unik `usernames/{username}` di Firestore saat menyimpan profil.
 * Melepas username lama bila pengguna menggantinya.
 */
export async function claimUsernameInFirestore(
  uid: string,
  nextRawUsername: string,
  prevRawUsername?: string,
  currentUserEmail?: string | null,
  isVerifiedEmail?: boolean
): Promise<{ ok: boolean; message?: string }> {
  const check = validateUsername(nextRawUsername);
  if (!check.valid) return { ok: false, message: check.error };
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) {
    return { ok: true };
  }

  const nextName = check.normalized;
  if (
    isLocallyReservedUsername(nextName, {
      email: currentUserEmail ?? auth.currentUser.email,
      isVerifiedEmail: isVerifiedEmail ?? auth.currentUser.emailVerified,
    })
  ) {
    return { ok: false, message: `@${nextName} sudah dipakai. Silakan pilih username lain.` };
  }
  const prevName = normalizeUsername(prevRawUsername ?? '');
  try {
    const ref = doc(db, 'usernames', nextName);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const data = snap.data() as { ownerId?: unknown };
      if (data.ownerId !== uid) {
        return { ok: false, message: `@${nextName} sudah dipakai. Silakan pilih username lain.` };
      }
    } else {
      await setDoc(ref, {
        username: nextName,
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (prevName && prevName !== nextName) {
      try {
        const oldRef = doc(db, 'usernames', prevName);
        const oldSnap = await getDoc(oldRef);
        if (oldSnap.exists() && (oldSnap.data() as { ownerId?: unknown }).ownerId === uid) {
          await deleteDoc(oldRef);
        }
      } catch {
        // Ignore cleanup failure for previous username
      }
    }
    return { ok: true };
  } catch {
    return { ok: true };
  }
}
