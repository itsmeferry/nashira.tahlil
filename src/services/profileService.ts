import {
  BIO_MAX_LENGTH,
  isValidAvatarFrameId,
  isValidAvatarSelectionId,
  normalizeMajelisRole,
  normalizeUsername,
  type GenderOption,
  type NashiraUserProfile,
} from '../components/profile';

export const USER_PROFILE_STORAGE_KEY = 'nashira_user_profile_v1';
export const CLOUD_SYNC_STORAGE_KEY = 'nashira_cloud_sync_enabled_v1';
export const SECURITY_PREFS_STORAGE_KEY = 'nashira_security_prefs_v1';
export const SECURITY_PREFS_UPDATED_EVENT = 'nashira-security-prefs-updated';
export const FEEDBACK_LOG_STORAGE_KEY = 'nashira_feedback_entries_v1';

export interface SecurityPreferences {
  biometricLock: boolean;
  appPasscodeEnabled: boolean;
  appPasscodeHash: string;
  twoFactorEnabled: boolean;
}

export interface FeedbackEntry {
  id: string;
  rating: number;
  category: 'Saran Fitur' | 'Lapor Bug' | 'Koreksi Bacaan' | 'Lainnya';
  message: string;
  createdAt: string;
}

export function createDefaultUserProfile(defaultCity = ''): NashiraUserProfile {
  return {
    fullName: '',
    username: '',
    bio: '',
    dateOfBirth: '',
    gender: '',
    phoneCountryCode: '+62',
    phone: '',
    email: '',
    city: defaultCity,
    majelisName: '',
    role: 'Jamaah',
    avatarUrl: undefined,
    avatarPresetId: undefined,
    avatarFrameId: 'none',
  };
}

export function getScopedProfileStorageKey(uid: string): string {
  return `nashira_profile_${uid}`;
}

function parseStoredProfile(raw: string | null, defaultCity = ''): NashiraUserProfile {
  if (!raw) return createDefaultUserProfile(defaultCity);
  try {
    const parsed = JSON.parse(raw) as Partial<NashiraUserProfile> & { role?: string };
    const gender: GenderOption | '' =
      parsed.gender === 'Laki-laki' || parsed.gender === 'Perempuan' ? parsed.gender : '';
    const role = normalizeMajelisRole(parsed.role);
    const avatarPresetId = isValidAvatarSelectionId(parsed.avatarPresetId)
      ? parsed.avatarPresetId
      : undefined;
    return {
      fullName: typeof parsed.fullName === 'string' ? parsed.fullName : '',
      username: typeof parsed.username === 'string' ? normalizeUsername(parsed.username) : '',
      bio: typeof parsed.bio === 'string' ? parsed.bio.slice(0, BIO_MAX_LENGTH) : '',
      dateOfBirth: typeof parsed.dateOfBirth === 'string' ? parsed.dateOfBirth : '',
      gender,
      phoneCountryCode:
        typeof parsed.phoneCountryCode === 'string' && parsed.phoneCountryCode.startsWith('+')
          ? parsed.phoneCountryCode
          : '+62',
      phone: typeof parsed.phone === 'string' ? parsed.phone : '',
      email: typeof parsed.email === 'string' ? parsed.email : '',
      city: typeof parsed.city === 'string' && parsed.city.trim() ? parsed.city : defaultCity,
      majelisName: typeof parsed.majelisName === 'string' ? parsed.majelisName : '',
      role,
      avatarUrl: typeof parsed.avatarUrl === 'string' && parsed.avatarUrl ? parsed.avatarUrl : undefined,
      avatarPresetId,
      avatarFrameId: isValidAvatarFrameId(parsed.avatarFrameId) ? parsed.avatarFrameId : 'none',
    };
  } catch {
    return createDefaultUserProfile(defaultCity);
  }
}

export function loadUserProfile(defaultCity = ''): NashiraUserProfile {
  if (typeof window === 'undefined') return createDefaultUserProfile(defaultCity);
  try {
    const raw = window.localStorage.getItem(USER_PROFILE_STORAGE_KEY);
    return parseStoredProfile(raw, defaultCity);
  } catch {
    return createDefaultUserProfile(defaultCity);
  }
}

export function loadUserProfileForUid(uid: string, defaultCity = ''): NashiraUserProfile {
  if (typeof window === 'undefined') return createDefaultUserProfile(defaultCity);
  try {
    const scopedRaw = window.localStorage.getItem(getScopedProfileStorageKey(uid));
    if (scopedRaw) return parseStoredProfile(scopedRaw, defaultCity);
    return createDefaultUserProfile(defaultCity);
  } catch {
    return createDefaultUserProfile(defaultCity);
  }
}

export const USER_PROFILE_UPDATED_EVENT = 'nashira-profile-updated';

export function saveUserProfile(profile: NashiraUserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent(USER_PROFILE_UPDATED_EVENT, { detail: profile }));
  } catch {
    // Ignore storage quota errors
  }
}

export function saveUserProfileForUid(uid: string, profile: NashiraUserProfile): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(getScopedProfileStorageKey(uid), JSON.stringify(profile));
    window.localStorage.setItem(USER_PROFILE_STORAGE_KEY, JSON.stringify(profile));
    window.dispatchEvent(new CustomEvent(USER_PROFILE_UPDATED_EVENT, { detail: profile }));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadCloudSyncEnabled(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return window.localStorage.getItem(CLOUD_SYNC_STORAGE_KEY) === '1';
  } catch {
    return false;
  }
}

export function saveCloudSyncEnabled(enabled: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CLOUD_SYNC_STORAGE_KEY, enabled ? '1' : '0');
  } catch {
    // Ignore storage errors
  }
}

export function loadSecurityPreferences(): SecurityPreferences {
  if (typeof window === 'undefined') {
    return {
      biometricLock: false,
      appPasscodeEnabled: false,
      appPasscodeHash: '',
      twoFactorEnabled: false,
    };
  }
  try {
    const raw = window.localStorage.getItem(SECURITY_PREFS_STORAGE_KEY);
    if (!raw) {
      return {
        biometricLock: false,
        appPasscodeEnabled: false,
        appPasscodeHash: '',
        twoFactorEnabled: false,
      };
    }
    const parsed = JSON.parse(raw) as Partial<SecurityPreferences>;
    const appPasscodeHash = typeof parsed.appPasscodeHash === 'string' ? parsed.appPasscodeHash.trim() : '';
    return {
      biometricLock: Boolean(parsed.biometricLock),
      appPasscodeEnabled: Boolean(parsed.appPasscodeEnabled && appPasscodeHash),
      appPasscodeHash,
      twoFactorEnabled: false,
    };
  } catch {
    return {
      biometricLock: false,
      appPasscodeEnabled: false,
      appPasscodeHash: '',
      twoFactorEnabled: false,
    };
  }
}

export function saveSecurityPreferences(prefs: SecurityPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    const cleanHash = typeof prefs.appPasscodeHash === 'string' ? prefs.appPasscodeHash.trim() : '';
    const pinActive = Boolean(prefs.appPasscodeEnabled && cleanHash);
    const normalized: SecurityPreferences = {
      biometricLock: Boolean(prefs.biometricLock),
      appPasscodeEnabled: pinActive,
      appPasscodeHash: pinActive ? cleanHash : '',
      twoFactorEnabled: false,
    };
    window.localStorage.setItem(SECURITY_PREFS_STORAGE_KEY, JSON.stringify(normalized));
    if (!pinActive) {
      window.localStorage.removeItem('pinEnabled');
      window.localStorage.removeItem('pinHash');
    }
    window.dispatchEvent(new CustomEvent(SECURITY_PREFS_UPDATED_EVENT, { detail: normalized }));
  } catch {
    // Ignore storage errors
  }
}

export function appendFeedbackEntry(entry: Omit<FeedbackEntry, 'id' | 'createdAt'>): FeedbackEntry {
  const full: FeedbackEntry = {
    id: `fb_${Date.now()}`,
    createdAt: new Date().toISOString(),
    ...entry,
  };
  if (typeof window !== 'undefined') {
    try {
      const raw = window.localStorage.getItem(FEEDBACK_LOG_STORAGE_KEY);
      const list = raw ? (JSON.parse(raw) as FeedbackEntry[]) : [];
      const next = [full, ...(Array.isArray(list) ? list : [])].slice(0, 30);
      window.localStorage.setItem(FEEDBACK_LOG_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }
  return full;
}

export function getInitials(name: string, email?: string): string {
  const source = name.trim() || (email ? email.split('@')[0] : '') || 'N';
  const parts = source.split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
  }
  return source.slice(0, 2).toUpperCase();
}
