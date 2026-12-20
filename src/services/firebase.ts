import { getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import { FacebookAuthProvider, GoogleAuthProvider, getAuth, type Auth } from 'firebase/auth';
import { doc, getDocFromServer, getFirestore, type Firestore } from 'firebase/firestore';

export interface NashiraFirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  firestoreDatabaseId?: string;
  oAuthClientId?: string;
}

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

// Optional runtime config loader for AI Studio Preview where `firebase-applet-config.json`
// is provisioned automatically without being committed to GitHub.
const LOCAL_APPLET_CONFIG_MODULES = import.meta.glob<{ default?: Partial<NashiraFirebaseConfig> }>(
  '/firebase-applet-config.json',
  { eager: true }
);

function isPlaceholderValue(value: string): boolean {
  const upper = value.toUpperCase();
  return (
    !value ||
    upper.startsWith('MY_') ||
    upper.includes('YOUR_FIREBASE') ||
    upper.includes('REPLACE_ME')
  );
}

function readEnvConfig(): NashiraFirebaseConfig | null {
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY?.trim() || '';
  const authDomain = import.meta.env.VITE_FIREBASE_AUTH_DOMAIN?.trim() || '';
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID?.trim() || '';
  const storageBucket = import.meta.env.VITE_FIREBASE_STORAGE_BUCKET?.trim() || '';
  const messagingSenderId = import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID?.trim() || '';
  const appId = import.meta.env.VITE_FIREBASE_APP_ID?.trim() || '';
  const firestoreDatabaseId =
    import.meta.env.VITE_FIREBASE_DATABASE_ID?.trim() || undefined;
  const oAuthClientId =
    import.meta.env.VITE_FIREBASE_OAUTH_CLIENT_ID?.trim() || undefined;

  if (
    isPlaceholderValue(apiKey) ||
    isPlaceholderValue(authDomain) ||
    isPlaceholderValue(projectId) ||
    isPlaceholderValue(appId)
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
    firestoreDatabaseId,
    oAuthClientId,
  };
}

function readLocalAppletConfig(): NashiraFirebaseConfig | null {
  const entries = Object.values(LOCAL_APPLET_CONFIG_MODULES);
  const raw = entries[0]?.default;
  if (!raw) return null;

  const apiKey = typeof raw.apiKey === 'string' ? raw.apiKey.trim() : '';
  const authDomain = typeof raw.authDomain === 'string' ? raw.authDomain.trim() : '';
  const projectId = typeof raw.projectId === 'string' ? raw.projectId.trim() : '';
  const storageBucket = typeof raw.storageBucket === 'string' ? raw.storageBucket.trim() : '';
  const messagingSenderId =
    typeof raw.messagingSenderId === 'string' ? raw.messagingSenderId.trim() : '';
  const appId = typeof raw.appId === 'string' ? raw.appId.trim() : '';
  const firestoreDatabaseId =
    typeof raw.firestoreDatabaseId === 'string' && raw.firestoreDatabaseId.trim()
      ? raw.firestoreDatabaseId.trim()
      : undefined;
  const oAuthClientId =
    typeof raw.oAuthClientId === 'string' && raw.oAuthClientId.trim()
      ? raw.oAuthClientId.trim()
      : undefined;

  if (
    isPlaceholderValue(apiKey) ||
    isPlaceholderValue(authDomain) ||
    isPlaceholderValue(projectId) ||
    isPlaceholderValue(appId)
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
    firestoreDatabaseId,
    oAuthClientId,
  };
}

let cachedConfig: NashiraFirebaseConfig | null | undefined;
let cachedConfigSource: 'env' | 'applet-config' | 'none' = 'none';
let cachedApp: FirebaseApp | null = null;
let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;

export function getFirebaseConfig(): NashiraFirebaseConfig | null {
  if (cachedConfig !== undefined) return cachedConfig;

  const envConfig = readEnvConfig();
  if (envConfig) {
    cachedConfig = envConfig;
    cachedConfigSource = 'env';
    return cachedConfig;
  }

  const appletConfig = readLocalAppletConfig();
  if (appletConfig) {
    cachedConfig = appletConfig;
    cachedConfigSource = 'applet-config';
    return cachedConfig;
  }

  cachedConfig = null;
  cachedConfigSource = 'none';
  return null;
}

export function getFirebaseConfigSource(): 'env' | 'applet-config' | 'none' {
  getFirebaseConfig();
  return cachedConfigSource;
}

export function isFirebaseConfigured(): boolean {
  return getFirebaseConfig() !== null;
}

export function getFirebaseConfigErrorMessage(): string {
  return 'Firebase belum dikonfigurasi. Isi variabel VITE_FIREBASE_* di file .env (atau lihat docs/FIREBASE_MIGRATION.md). Sementara itu Anda tetap dapat menggunakan Mode Offline.';
}

export function getFirebaseApp(): FirebaseApp | null {
  const config = getFirebaseConfig();
  if (!config) return null;
  try {
    if (!cachedApp) {
      cachedApp = getApps().length > 0 ? getApps()[0] : initializeApp(config);
    }
    return cachedApp;
  } catch {
    return null;
  }
}

export function getFirebaseAuth(): Auth | null {
  const app = getFirebaseApp();
  if (!app) return null;
  try {
    if (!cachedAuth) {
      cachedAuth = getAuth(app);
    }
    return cachedAuth;
  } catch {
    return null;
  }
}

export function getFirebaseDb(): Firestore | null {
  const app = getFirebaseApp();
  const config = getFirebaseConfig();
  if (!app || !config) return null;
  try {
    if (!cachedDb) {
      cachedDb = config.firestoreDatabaseId
        ? getFirestore(app, config.firestoreDatabaseId)
        : getFirestore(app);
    }
    return cachedDb;
  } catch {
    return null;
  }
}

export function createGoogleProvider(): GoogleAuthProvider {
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: 'select_account' });
  return provider;
}

export function createFacebookProvider(): FacebookAuthProvider {
  const provider = new FacebookAuthProvider();
  provider.addScope('email');
  provider.addScope('public_profile');
  provider.setCustomParameters({ display: 'popup' });
  return provider;
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const auth = getFirebaseAuth();
  const currentUser = auth?.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo:
        currentUser?.providerData?.map((provider) => ({
          providerId: provider.providerId,
          email: provider.email,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

let connectionProbeStarted = false;

/**
 * Lightweight startup probe to detect Firestore configuration/offline issues early
 * without ever crashing the offline-first app.
 */
export async function testFirestoreConnection(): Promise<boolean> {
  if (connectionProbeStarted) return false;
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();
  if (!db || !auth?.currentUser) return false;
  connectionProbeStarted = true;
  try {
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.toLowerCase().includes('the client is offline')) {
      console.warn('Firestore sedang offline atau konfigurasi belum lengkap.');
    }
    return false;
  }
}
