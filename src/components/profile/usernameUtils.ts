export const USERNAME_MIN_LENGTH = 4;
export const USERNAME_MAX_LENGTH = 20;
export const USERNAME_REGEX = /^[a-z0-9._]{4,20}$/;

/**
 * Daftar cadangan lokal untuk simulasi/fallback offline ketika Firebase belum terhubung.
 */
const RESERVED_LOCAL_USERNAMES = new Set<string>([
  'admin',
  'administrator',
  'nashira',
  'nashira.official',
  'official',
  'support',
  'help',
  'root',
  'system',
  'mod',
  'moderator',
  'verified',
  'itsmefsw',
]);

/**
 * Normalisasi input username menjadi format standar penyimpanan (tanpa prefix '@').
 * - Huruf kecil
 * - Hanya izinkan a-z, 0-9, titik (.), dan garis bawah (_)
 * - Maksimal 20 karakter
 */
export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .toLowerCase()
    .replace(/^@+/, '')
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, USERNAME_MAX_LENGTH);
}

export interface UsernameValidationResult {
  normalized: string;
  valid: boolean;
  error?: string;
}

export function validateUsername(raw: string): UsernameValidationResult {
  const normalized = normalizeUsername(raw);
  if (!normalized) {
    return { normalized, valid: false, error: 'Username wajib diisi.' };
  }
  if (normalized.length < USERNAME_MIN_LENGTH) {
    return {
      normalized,
      valid: false,
      error: `Username minimal ${USERNAME_MIN_LENGTH} karakter.`,
    };
  }
  if (normalized.startsWith('.') || normalized.endsWith('.') || normalized.includes('..')) {
    return {
      normalized,
      valid: false,
      error: 'Username tidak boleh diawali/diakhiri titik atau titik ganda.',
    };
  }
  if (!USERNAME_REGEX.test(normalized)) {
    return {
      normalized,
      valid: false,
      error: 'Gunakan hanya huruf kecil, angka, titik (.), atau garis bawah (_).',
    };
  }
  return { normalized, valid: true };
}

export const DEVELOPER_RESERVED_USERNAME = 'itsmefsw' as const;
export const DEVELOPER_VERIFIED_EMAIL = 'fsurya1992@gmail.com' as const;

export interface UsernameReservationContext {
  email?: string | null;
  isVerifiedEmail?: boolean;
}

export function isVerifiedDeveloperEmail(
  email?: string | null,
  isVerifiedEmail?: boolean
): boolean {
  if (!email || !isVerifiedEmail) return false;
  return email.trim().toLowerCase() === DEVELOPER_VERIFIED_EMAIL;
}

export function isLocallyReservedUsername(
  normalized: string,
  context?: UsernameReservationContext
): boolean {
  if (
    normalized === DEVELOPER_RESERVED_USERNAME &&
    isVerifiedDeveloperEmail(context?.email, context?.isVerifiedEmail)
  ) {
    return false;
  }
  return RESERVED_LOCAL_USERNAMES.has(normalized);
}

const ISLAMIC_SUFFIXES = [
  'nashira',
  'berkah',
  'salam',
  'nur',
  'ihsan',
  'falah',
  'tawfiq',
  'barokah',
  'hidayah',
  'majelis',
  'mukmin',
  'id',
];

const ISLAMIC_PREFIXES = ['abu', 'kang', 'bang', 'ukhti', 'sahabat', 'nur', 'al'];

function sanitizeSeed(fullName: string): string[] {
  const cleaned = fullName
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();
  return cleaned
    .split(/\s+/)
    .map((p) => p.replace(/[^a-z0-9]/g, ''))
    .filter((p) => p.length >= 2);
}

function clampUsername(candidate: string): string {
  const clean = normalizeUsername(candidate).replace(/^\.+|\.+$/g, '').replace(/\.{2,}/g, '.');
  if (clean.length >= USERNAME_MIN_LENGTH) return clean;
  return `${clean}_nsh`.slice(0, USERNAME_MAX_LENGTH);
}

/**
 * Menghasilkan 4 saran @username acak bernuansa Islami / NASHIRA berdasarkan nama pengguna.
 */
export function generateUsernameSuggestions(
  fullName: string,
  count = 4,
  seedOffset = 0
): string[] {
  const parts = sanitizeSeed(fullName);
  const first = parts[0] || 'jamaah';
  const second = parts[1] || '';
  const joined = (first + second).slice(0, 14);
  const rng = (i: number) => Math.abs((seedOffset * 17 + i * 31 + Math.floor(Math.random() * 99)) % 97);

  const candidates: string[] = [];
  const push = (raw: string) => {
    const val = clampUsername(raw);
    if (validateUsername(val).valid && !isLocallyReservedUsername(val) && !candidates.includes(val)) {
      candidates.push(val);
    }
  };

  if (second) {
    push(`${first}.${second}`);
    push(`${first}_${second}`);
  }
  const suffix1 = ISLAMIC_SUFFIXES[rng(1) % ISLAMIC_SUFFIXES.length];
  const suffix2 = ISLAMIC_SUFFIXES[rng(2) % ISLAMIC_SUFFIXES.length];
  const prefix = ISLAMIC_PREFIXES[rng(3) % ISLAMIC_PREFIXES.length];
  const num = 10 + (rng(4) % 89);

  push(`${first}.${suffix1}`);
  push(`${prefix}.${first}`);
  push(`${joined}_${suffix2}`);
  push(`${first}_${num}`);
  push(`${joined}.nsh`);
  push(`hamba.${first}`);
  push(`${first}.${num}`);

  // Acak urutan tipis sesuai seedOffset
  const rotated = [...candidates];
  if (rotated.length > 0 && seedOffset > 0) {
    const shift = seedOffset % rotated.length;
    rotated.push(...rotated.splice(0, shift));
  }

  return rotated.slice(0, count);
}
