export type AvatarCategory = 'santri' | 'santriwati';

export type SantriAvatarPresetId =
  | 'santri-peci-hitam'
  | 'santri-kacamata'
  | 'ustadz-sorban'
  | 'santriwati-zamrud'
  | 'santriwati-krem'
  | 'santriwati-navy';

export type AvatarSelectionId = SantriAvatarPresetId | 'initials' | 'custom';

export interface SantriAvatarPreset {
  id: SantriAvatarPresetId;
  name: string;
  shortName: string;
  category: AvatarCategory;
  src: string;
}

/**
 * 6 karakter offline-first 3D Soft Clay dari paket `public/assets/avatars/`.
 * Sumber metadata sinkron dengan `public/assets/avatars/manifest.json`.
 */
export const SANTRI_AVATAR_PRESETS: readonly SantriAvatarPreset[] = [
  {
    id: 'santri-peci-hitam',
    name: 'Santri Peci Hitam',
    shortName: 'Peci Hitam',
    category: 'santri',
    src: '/assets/avatars/webp_256/santri-peci-hitam.webp',
  },
  {
    id: 'santri-kacamata',
    name: 'Santri Kacamata',
    shortName: 'Kacamata',
    category: 'santri',
    src: '/assets/avatars/webp_256/santri-kacamata.webp',
  },
  {
    id: 'ustadz-sorban',
    name: 'Ustadz Bersorban',
    shortName: 'Ustadz',
    category: 'santri',
    src: '/assets/avatars/webp_256/ustadz-sorban.webp',
  },
  {
    id: 'santriwati-zamrud',
    name: 'Santriwati Zamrud',
    shortName: 'Zamrud',
    category: 'santriwati',
    src: '/assets/avatars/webp_256/santriwati-zamrud.webp',
  },
  {
    id: 'santriwati-krem',
    name: 'Santriwati Kacamata',
    shortName: 'Krem',
    category: 'santriwati',
    src: '/assets/avatars/webp_256/santriwati-krem.webp',
  },
  {
    id: 'santriwati-navy',
    name: 'Santriwati Navy',
    shortName: 'Navy',
    category: 'santriwati',
    src: '/assets/avatars/webp_256/santriwati-navy.webp',
  },
] as const;

export const BIO_MAX_LENGTH = 120;

export const ISLAMIC_BIO_PRESETS: readonly string[] = [
  'Istiqomah dalam doa, tenang dalam dzikir, saling menguatkan dalam kebaikan.',
  'Sedang belajar ikhlas dan menjaga lisan. Mohon titip doa yang baik.',
  'Hidup sebentar, semoga setiap langkah bernilai ibadah dan keberkahan.',
  'Tahlil, Yasin, dan secangkir syukur setiap hari.',
  'Jangan lupa sholawat hari ini. Semoga hati selalu dilapangkan.',
  'Hanya seorang hamba yang berharap husnul khatimah.',
  'Merawat silaturahmi, menghidupkan majelis, menebar doa dari hati.',
  'Sesulit apa pun harimu, Allah selalu dekat untuk mendengar doa.',
  'Sebaik-baik manusia adalah yang paling bermanfaat bagi sesama.',
  'Berkah dalam usia, lapang dalam rezeki, lembut dalam akhlak.',
  'Belajar sabar saat diuji, belajar syukur saat diberi kelapangan.',
  'Hati tenang dengan mengingat Allah; semoga langkah ini diridhoi-Nya.',
] as const;

export interface PhoneCountryCodeOption {
  code: string;
  flag: string;
  label: string;
  country: string;
}

export const PHONE_COUNTRY_CODES: readonly PhoneCountryCodeOption[] = [
  { code: '+62', flag: '🇮🇩', label: '🇮🇩 +62', country: 'Indonesia' },
  { code: '+60', flag: '🇲🇾', label: '🇲🇾 +60', country: 'Malaysia' },
  { code: '+65', flag: '🇸🇬', label: '🇸🇬 +65', country: 'Singapura' },
  { code: '+673', flag: '🇧🇳', label: '🇧🇳 +673', country: 'Brunei Darussalam' },
  { code: '+966', flag: '🇸🇦', label: '🇸🇦 +966', country: 'Arab Saudi' },
  { code: '+81', flag: '🇯🇵', label: '🇯🇵 +81', country: 'Jepang' },
  { code: '+44', flag: '🇬🇧', label: '🇬🇧 +44', country: 'Inggris' },
  { code: '+1', flag: '🇺🇸', label: '🇺🇸 +1', country: 'Amerika Serikat' },
] as const;

export function getSantriAvatarPreset(id?: string): SantriAvatarPreset | undefined {
  if (!id) return undefined;
  return SANTRI_AVATAR_PRESETS.find((preset) => preset.id === id);
}

export function isValidAvatarSelectionId(value: unknown): value is AvatarSelectionId {
  if (value === 'initials' || value === 'custom') return true;
  return typeof value === 'string' && SANTRI_AVATAR_PRESETS.some((p) => p.id === value);
}

/**
 * Memformat nomor nasional langsung di dalam input (mis. `081586632947` -> `815-8663-2947`).
 * Otomatis membuang nol di depan dan karakter non-angka.
 */
export function formatNationalPhoneInput(raw: string): string {
  let digits = (raw || '').replace(/\D/g, '');
  if (digits.startsWith('0')) {
    digits = digits.replace(/^0+/, '');
  }
  digits = digits.slice(0, 13);
  if (!digits) return '';
  if (digits.length <= 3) return digits;
  if (digits.length <= 7) return `${digits.slice(0, 3)}-${digits.slice(3)}`;
  return `${digits.slice(0, 3)}-${digits.slice(3, 7)}-${digits.slice(7)}`;
}

/**
 * Memisahkan kode negara & digit nasional dari string nomor yang tersimpan.
 */
export function splitStoredPhone(
  rawPhone: string,
  preferredCountryCode?: string
): { countryCode: string; nationalFormatted: string } {
  const validCodes = PHONE_COUNTRY_CODES.map((c) => c.code);
  const trimmed = (rawPhone || '').trim();
  const sortedCodes = [...validCodes].sort((a, b) => b.length - a.length);

  if (trimmed.startsWith('+')) {
    for (const code of sortedCodes) {
      if (trimmed.startsWith(code)) {
        const rest = trimmed.slice(code.length);
        return {
          countryCode: code,
          nationalFormatted: formatNationalPhoneInput(rest),
        };
      }
    }
  }

  const fallback =
    preferredCountryCode && validCodes.includes(preferredCountryCode)
      ? preferredCountryCode
      : '+62';

  return {
    countryCode: fallback,
    nationalFormatted: formatNationalPhoneInput(trimmed),
  };
}

/**
 * Menentukan URL foto avatar efektif di seluruh aplikasi (Kelola Profil, Profil, Ruang Doa).
 * - `initials`: selalu mengembalikan `undefined` agar `FramedAvatar` menampilkan inisial tema aktif.
 * - Preset Santri/Santriwati: mengembalikan path lokal offline `/assets/avatars/webp_256/*.webp`.
 * - Custom / URL Google: mengembalikan `avatarUrl` atau `fallbackPhotoUrl`.
 */
export function resolveEffectiveAvatarSrc(
  profile: { avatarUrl?: string; avatarPresetId?: string },
  fallbackPhotoUrl?: string
): string | undefined {
  if (profile.avatarPresetId === 'initials') {
    return undefined;
  }
  const preset = getSantriAvatarPreset(profile.avatarPresetId);
  if (preset && (!profile.avatarUrl || profile.avatarPresetId !== 'custom')) {
    return preset.src;
  }
  const direct = (profile.avatarUrl ?? '').trim();
  if (direct) return direct;
  const fallback = (fallbackPhotoUrl ?? '').trim();
  return fallback || undefined;
}
