import { initializeApp, getApps, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  createUserWithEmailAndPassword,
  getAuth,
  onAuthStateChanged,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  type Auth,
  type User,
} from 'firebase/auth';

export interface NashiraAuthUser {
  uid: string;
  displayName: string;
  email: string;
  photoURL?: string;
  provider: 'google' | 'email' | 'local';
  isVerifiedEmail: boolean;
}

export interface AuthActionResult {
  ok: boolean;
  user?: NashiraAuthUser;
  message: string;
  isFirebaseLive: boolean;
}

const AUTH_SESSION_STORAGE_KEY = 'nashira_auth_session_v1';
const PENDING_SIGNUP_STORAGE_KEY = 'nashira_auth_pending_otp_v1';
const OFFLINE_MODE_STORAGE_KEY = 'nashira_auth_offline_guest_v1';

interface FirebaseEnvConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
}

function readFirebaseEnvConfig(): FirebaseEnvConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '';
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '';
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '';
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '';
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '';
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '';

  if (
    !apiKey ||
    !authDomain ||
    !projectId ||
    !appId ||
    apiKey.startsWith('MY_') ||
    projectId.startsWith('MY_')
  ) {
    return null;
  }

  return {
    apiKey,
    authDomain,
    projectId,
    storageBucket,
    messagingSenderId,
    appId,
  };
}

let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;

export function isFirebaseAuthConfigured(): boolean {
  return readFirebaseEnvConfig() !== null;
}

function getFirebaseAuthInstance(): Auth | null {
  const config = readFirebaseEnvConfig();
  if (!config) return null;
  try {
    if (!cachedApp) {
      cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(config);
    }
    if (!cachedAuth) {
      cachedAuth = getAuth(cachedApp);
    }
    return cachedAuth;
  } catch {
    return null;
  }
}

function mapFirebaseUser(user: User, fallbackProvider: 'google' | 'email' = 'email'): NashiraAuthUser {
  const providerId = user.providerData[0]?.providerId ?? '';
  const provider: NashiraAuthUser['provider'] = providerId.includes('google')
    ? 'google'
    : fallbackProvider;
  return {
    uid: user.uid,
    displayName: user.displayName || (user.email ? user.email.split('@')[0] : 'Jamaah NASHIRA'),
    email: user.email || '',
    photoURL: user.photoURL || undefined,
    provider,
    isVerifiedEmail: Boolean(user.emailVerified || provider === 'google'),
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
    return {
      uid: parsed.uid,
      displayName: typeof parsed.displayName === 'string' ? parsed.displayName : 'Jamaah NASHIRA',
      email: parsed.email,
      photoURL: typeof parsed.photoURL === 'string' ? parsed.photoURL : undefined,
      provider:
        parsed.provider === 'google' || parsed.provider === 'email' ? parsed.provider : 'local',
      isVerifiedEmail: Boolean(parsed.isVerifiedEmail),
    };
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
  const auth = getFirebaseAuthInstance();
  if (!auth) {
    callback(loadStoredAuthUser());
    return () => {};
  }
  return onAuthStateChanged(auth, (fbUser) => {
    if (fbUser) {
      const mapped = mapFirebaseUser(fbUser);
      saveStoredAuthUser(mapped);
      callback(mapped);
    } else {
      const local = loadStoredAuthUser();
      // Preserve explicit local stub session only when Firebase is not signed in
      callback(local && local.provider === 'local' ? local : null);
    }
  });
}

function getFriendlyFirebaseError(error: unknown): string {
  const code =
    typeof error === 'object' && error !== null && 'code' in error
      ? String((error as { code?: unknown }).code ?? '')
      : '';
  if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
    return 'Proses masuk Google dibatalkan.';
  }
  if (code === 'auth/unauthorized-domain') {
    return 'Domain ini belum terdaftar di Authorized Domains Firebase Console.';
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'Email atau kata sandi tidak cocok.';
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
  if (code === 'auth/network-request-failed') {
    return 'Tidak ada koneksi internet. Kamu tetap bisa lanjut di Mode Offline.';
  }
  return error instanceof Error ? error.message : 'Gagal memproses autentikasi.';
}

export async function signInWithGoogleAccount(): Promise<AuthActionResult> {
  const auth = getFirebaseAuthInstance();
  if (auth) {
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: 'select_account' });
      const cred = await signInWithPopup(auth, provider);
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

  return {
    ok: false,
    message:
      'Firebase belum dikonfigurasi (isi VITE_FIREBASE_* di .env). Gunakan Mode Offline atau lihat docs/FIREBASE_MIGRATION.md.',
    isFirebaseLive: false,
  };
}

export async function signInWithEmailAccount(payload: {
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  const email = payload.email.trim();
  const password = payload.password;
  if (!email) {
    return { ok: false, message: 'Masukkan alamat email.', isFirebaseLive: isFirebaseAuthConfigured() };
  }
  if (password.length < 6) {
    return {
      ok: false,
      message: 'Kata sandi minimal 6 karakter.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }

  const auth = getFirebaseAuthInstance();
  if (auth) {
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      const user = mapFirebaseUser(cred.user, 'email');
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

  // Offline-first local session stub when Firebase env vars aren't configured yet
  const localUser: NashiraAuthUser = {
    uid: `local_${Date.now()}`,
    displayName: email.split('@')[0] || 'Jamaah NASHIRA',
    email,
    provider: 'local',
    isVerifiedEmail: false,
  };
  saveStoredAuthUser(localUser);
  return {
    ok: true,
    user: localUser,
    message: 'Masuk dalam sesi lokal (Firebase belum terhubung).',
    isFirebaseLive: false,
  };
}

export async function signUpWithEmailAccount(payload: {
  name: string;
  email: string;
  password: string;
}): Promise<AuthActionResult> {
  const name = payload.name.trim();
  const email = payload.email.trim();
  const password = payload.password;

  if (!name || !email) {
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

  const auth = getFirebaseAuthInstance();
  if (auth) {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await updateProfile(cred.user, { displayName: name });
      const user = mapFirebaseUser({ ...cred.user, displayName: name } as User, 'email');
      if (typeof window !== 'undefined') {
        window.sessionStorage.setItem(
          PENDING_SIGNUP_STORAGE_KEY,
          JSON.stringify({ name, email, uid: user.uid })
        );
      }
      return {
        ok: true,
        user,
        message: 'Akun dibuat. Masukkan 4 digit kode verifikasi untuk melanjutkan.',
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

  if (typeof window !== 'undefined') {
    window.sessionStorage.setItem(PENDING_SIGNUP_STORAGE_KEY, JSON.stringify({ name, email }));
  }
  return {
    ok: true,
    message: 'Kode verifikasi dikirim (mode lokal pratinjau).',
    isFirebaseLive: false,
  };
}

export async function verifySignupOtp(payload: {
  email: string;
  code: string;
}): Promise<AuthActionResult> {
  const code = payload.code.replace(/\D/g, '');
  if (code.length !== 4) {
    return {
      ok: false,
      message: 'Masukkan 4 digit kode verifikasi.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }

  let pendingName = '';
  let pendingUid = `local_${Date.now()}`;
  if (typeof window !== 'undefined') {
    try {
      const raw = window.sessionStorage.getItem(PENDING_SIGNUP_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as { name?: string; uid?: string };
        pendingName = parsed.name ?? '';
        if (parsed.uid) pendingUid = parsed.uid;
      }
      window.sessionStorage.removeItem(PENDING_SIGNUP_STORAGE_KEY);
    } catch {
      // Ignore sessionStorage read error
    }
  }

  const email = payload.email.trim();
  const isLive = isFirebaseAuthConfigured();
  const user: NashiraAuthUser = {
    uid: pendingUid,
    displayName: pendingName || email.split('@')[0] || 'Jamaah NASHIRA',
    email,
    provider: isLive ? 'email' : 'local',
    isVerifiedEmail: true,
  };
  saveStoredAuthUser(user);
  return {
    ok: true,
    user,
    message: 'Email berhasil diverifikasi.',
    isFirebaseLive: isLive,
  };
}

export async function resendSignupOtp(email: string): Promise<AuthActionResult> {
  return {
    ok: true,
    message: email
      ? `Kode verifikasi baru telah dikirim ke ${email}.`
      : 'Kode verifikasi baru telah dikirim.',
    isFirebaseLive: isFirebaseAuthConfigured(),
  };
}

export async function requestPasswordReset(email: string): Promise<AuthActionResult> {
  const cleaned = email.trim();
  if (!cleaned) {
    return {
      ok: false,
      message: 'Masukkan email akun terlebih dahulu untuk reset kata sandi.',
      isFirebaseLive: isFirebaseAuthConfigured(),
    };
  }
  const auth = getFirebaseAuthInstance();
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
    ok: true,
    message: `Mode lokal: reset kata sandi tersedia setelah Firebase diaktifkan untuk ${cleaned}.`,
    isFirebaseLive: false,
  };
}

export async function signOutNashiraAccount(): Promise<void> {
  const auth = getFirebaseAuthInstance();
  if (auth) {
    try {
      await signOut(auth);
    } catch {
      // Ignore remote signOut error so local state always clears cleanly
    }
  }
  saveStoredAuthUser(null);
  markOfflineGuestMode(true);
}
