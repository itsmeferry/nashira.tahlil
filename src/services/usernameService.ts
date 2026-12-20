import {
  deleteDoc,
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
} from 'firebase/firestore';
import { getFirebaseAuth, getFirebaseDb } from './firebase';
import {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_REGEX,
  formatUsernameDisplay,
  generateUsernameSuggestions,
  normalizeUsername,
  validateUsername,
  type UsernameValidationResult,
} from './usernameUtils';

export {
  USERNAME_MAX_LENGTH,
  USERNAME_MIN_LENGTH,
  USERNAME_REGEX,
  formatUsernameDisplay,
  generateUsernameSuggestions,
  normalizeUsername,
  validateUsername,
  type UsernameValidationResult,
};

const LOCAL_USERNAMES_REGISTRY_KEY = 'nashira_usernames_registry_v1';

export type UsernameAvailabilityStatus =
  | 'idle'
  | 'checking'
  | 'available'
  | 'owned'
  | 'taken'
  | 'invalid'
  | 'offline-available';

export interface UsernameAvailabilityResult {
  status: UsernameAvailabilityStatus;
  normalized: string;
  message: string;
}

function loadLocalUsernameRegistry(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(LOCAL_USERNAMES_REGISTRY_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const clean: Record<string, string> = {};
    for (const [k, v] of Object.entries(parsed)) {
      if (typeof v === 'string') clean[k] = v;
    }
    return clean;
  } catch {
    return {};
  }
}

function saveLocalUsernameRegistry(registry: Record<string, string>): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(LOCAL_USERNAMES_REGISTRY_KEY, JSON.stringify(registry));
  } catch {
    // Ignore storage quota errors
  }
}

function saveLocalUsernameReservation(
  nextUsername: string,
  ownerId: string,
  previousUsername?: string
): void {
  const reg = loadLocalUsernameRegistry();
  const prev = normalizeUsername(previousUsername ?? '');
  const next = normalizeUsername(nextUsername);
  if (prev && prev !== next && reg[prev] === ownerId) {
    delete reg[prev];
  }
  if (next) {
    reg[next] = ownerId;
  }
  saveLocalUsernameRegistry(reg);
}

/**
 * Checks username availability against Firestore `/usernames/{username}` when signed in
 * and online, gracefully falling back to the local registry when offline or unconfigured.
 */
export async function checkUsernameAvailability(
  rawUsername: string,
  currentUid?: string
): Promise<UsernameAvailabilityResult> {
  const validation = validateUsername(rawUsername);
  if (!validation.valid) {
    return {
      status: validation.normalized ? 'invalid' : 'idle',
      normalized: validation.normalized,
      message: validation.normalized ? validation.error : 'Belum diatur',
    };
  }

  const normalized = validation.normalized;
  const effectiveUid = currentUid || 'local-device-user';
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();

  const canQueryFirestore = Boolean(
    db &&
      auth?.currentUser &&
      (typeof navigator === 'undefined' || navigator.onLine)
  );

  if (canQueryFirestore && db && auth?.currentUser) {
    try {
      const snap = await getDoc(doc(db, 'usernames', normalized));
      if (!snap.exists()) {
        return {
          status: 'available',
          normalized,
          message: `@${normalized} tersedia dan siap digunakan.`,
        };
      }
      const data = snap.data() as { ownerId?: string };
      if (data?.ownerId === auth.currentUser.uid) {
        return {
          status: 'owned',
          normalized,
          message: `@${normalized} adalah username Anda saat ini.`,
        };
      }
      return {
        status: 'taken',
        normalized,
        message: `@${normalized} sudah digunakan. Silakan ganti dengan username lain.`,
      };
    } catch {
      // Fall back to local registry if network/rules are momentarily unavailable
    }
  }

  const localRegistry = loadLocalUsernameRegistry();
  const owner = localRegistry[normalized];
  if (owner && owner !== effectiveUid) {
    return {
      status: 'taken',
      normalized,
      message: `@${normalized} sudah digunakan. Silakan ganti dengan username lain.`,
    };
  }
  if (owner === effectiveUid) {
    return {
      status: 'owned',
      normalized,
      message: `@${normalized} tersimpan untuk perangkat ini.`,
    };
  }
  return {
    status: 'offline-available',
    normalized,
    message: `@${normalized} tersedia (dicek lokal — disinkronkan saat online).`,
  };
}

/**
 * Reserves the normalized username in Firestore `/usernames/{username}` (and releases
 * the previous reservation if owned by the same user). Also updates the local fallback registry.
 */
export async function reserveUsernameInFirestore(
  rawNextUsername: string,
  uid: string,
  rawPreviousUsername?: string
): Promise<{ ok: boolean; error?: string; normalized: string }> {
  const validation = validateUsername(rawNextUsername);
  if (!validation.valid) {
    return { ok: false, error: validation.error, normalized: validation.normalized };
  }

  const next = validation.normalized;
  const prev = normalizeUsername(rawPreviousUsername ?? '');
  const db = getFirebaseDb();
  const auth = getFirebaseAuth();

  if (!db || !auth?.currentUser || auth.currentUser.uid !== uid) {
    saveLocalUsernameReservation(next, uid || 'local-device-user', prev);
    return { ok: true, normalized: next };
  }

  try {
    const nextRef = doc(db, 'usernames', next);
    const existingSnap = await getDoc(nextRef);

    if (existingSnap.exists()) {
      const data = existingSnap.data() as { ownerId?: string };
      if (data?.ownerId && data.ownerId !== uid) {
        return {
          ok: false,
          error: `@${next} sudah dipakai pengguna lain. Silakan pilih username berbeda.`,
          normalized: next,
        };
      }
      await setDoc(nextRef, { updatedAt: serverTimestamp() }, { merge: true });
    } else {
      await setDoc(nextRef, {
        ownerId: uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    if (prev && prev !== next) {
      try {
        const prevRef = doc(db, 'usernames', prev);
        const prevSnap = await getDoc(prevRef);
        if (prevSnap.exists() && (prevSnap.data() as { ownerId?: string })?.ownerId === uid) {
          await deleteDoc(prevRef);
        }
      } catch {
        // Non-fatal cleanup error
      }
    }

    saveLocalUsernameReservation(next, uid, prev);
    return { ok: true, normalized: next };
  } catch {
    saveLocalUsernameReservation(next, uid, prev);
    return { ok: true, normalized: next };
  }
}
