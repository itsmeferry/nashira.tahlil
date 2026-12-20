export const USERNAME_MIN_LENGTH = 4;
export const USERNAME_MAX_LENGTH = 20;
export const USERNAME_REGEX = /^[a-z0-9._]{4,20}$/;

/** Reserved handles that cannot be registered by regular users. */
const RESERVED_USERNAMES = new Set([
  'admin',
  'administrator',
  'nashira',
  'official',
  'support',
  'help',
  'system',
  'root',
  'moderator',
  'itsmefsw',
]);

const ISLAMIC_SUFFIXES = [
  'nashira',
  'hijri',
  'dzikir',
  'tilawah',
  'berkah',
  'salam',
  'majelis',
  'nur',
  'falah',
  'amal',
  'hikmah',
  'rahma',
  'taqwa',
  'sahabat',
];

export type UsernameValidationResult =
  | { valid: true; normalized: string }
  | { valid: false; normalized: string; error: string };

/**
 * Strips leading `@`, lowercases, and filters strictly to `a-z`, `0-9`, `.`, `_`.
 * Truncates to `USERNAME_MAX_LENGTH` (20 chars).
 */
export function normalizeUsername(raw: string): string {
  return raw
    .trim()
    .replace(/^@+/, '')
    .toLowerCase()
    .replace(/[^a-z0-9._]/g, '')
    .slice(0, USERNAME_MAX_LENGTH);
}

/** Formats a normalized handle with the leading `@` for display. */
export function formatUsernameDisplay(raw?: string): string {
  const clean = normalizeUsername(raw ?? '');
  return clean ? `@${clean}` : '';
}

export function validateUsername(raw: string): UsernameValidationResult {
  const normalized = normalizeUsername(raw);
  if (!normalized) {
    return {
      valid: false,
      normalized: '',
      error: 'Username wajib diisi (4–20 karakter).',
    };
  }
  if (normalized.length < USERNAME_MIN_LENGTH) {
    return {
      valid: false,
      normalized,
      error: `Username minimal ${USERNAME_MIN_LENGTH} karakter.`,
    };
  }
  if (normalized.length > USERNAME_MAX_LENGTH) {
    return {
      valid: false,
      normalized,
      error: `Username maksimal ${USERNAME_MAX_LENGTH} karakter.`,
    };
  }
  if (!USERNAME_REGEX.test(normalized)) {
    return {
      valid: false,
      normalized,
      error: 'Hanya boleh huruf kecil (a-z), angka (0-9), titik (.), dan garis bawah (_).',
    };
  }
  if (normalized.startsWith('.') || normalized.endsWith('.')) {
    return {
      valid: false,
      normalized,
      error: 'Username tidak boleh diawali atau diakhiri titik.',
    };
  }
  if (normalized.includes('..')) {
    return {
      valid: false,
      normalized,
      error: 'Username tidak boleh mengandung dua titik berurutan.',
    };
  }
  if (RESERVED_USERNAMES.has(normalized)) {
    return {
      valid: false,
      normalized,
      error: `Username @${normalized} sudah digunakan sistem. Silakan pilih lainnya.`,
    };
  }
  return { valid: true, normalized };
}

/**
 * Generates deterministic-yet-reshuffleable Islamic/NASHIRA username suggestions
 * based on the user's full name.
 */
export function generateUsernameSuggestions(
  fullName: string,
  seed = 0,
  count = 4
): string[] {
  const cleanedName = fullName
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s]/g, ' ')
    .trim();

  const words = cleanedName.split(/\s+/).filter(Boolean);
  const first = words[0] ?? 'jamaah';
  const second = words[1] ?? '';
  const joined = `${first}${second}`.slice(0, 16);

  const hashBase = Math.abs(
    seed * 2654435761 +
      fullName.split('').reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7)
  );
  const pickSuffix = (offset: number) =>
    ISLAMIC_SUFFIXES[(hashBase + offset * 3) % ISLAMIC_SUFFIXES.length];
  const pickNum = (offset: number) => String(10 + ((hashBase + offset * 17) % 89));

  const candidates = [
    joined,
    `${first}_${pickSuffix(1)}`,
    `${first}.${pickSuffix(2)}`,
    `${first}${pickNum(1)}`,
    second ? `${first}.${second}` : `sahabat_${first}`,
    `nur_${first}`,
    `${first}_nashira`,
    `${first}.${pickNum(2)}`,
    `insan_${first}`,
  ];

  const results: string[] = [];
  const seen = new Set<string>();
  for (const raw of candidates) {
    const normalized = normalizeUsername(raw);
    const check = validateUsername(normalized);
    if (!check.valid || seen.has(check.normalized)) continue;
    seen.add(check.normalized);
    results.push(check.normalized);
    if (results.length >= count) break;
  }

  let fallbackIdx = 0;
  while (results.length < count && fallbackIdx < 12) {
    const suf = pickSuffix(fallbackIdx + 4);
    const num = pickNum(fallbackIdx + 5);
    const candidate = normalizeUsername(`jamaah_${suf}${num}`);
    if (!seen.has(candidate) && validateUsername(candidate).valid) {
      seen.add(candidate);
      results.push(candidate);
    }
    fallbackIdx += 1;
  }

  return results;
}
