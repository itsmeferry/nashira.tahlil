import type { AvatarFrameId } from './avatarFrames';
import { resolveEffectiveAvatarSrc, type AvatarSelectionId } from './avatarPresets';
import { validateUsername } from './usernameUtils';

export type GenderOption = 'Laki-laki' | 'Perempuan';
export type MajelisRole =
  | 'Jamaah'
  | 'Santri'
  | 'Pengurus Majelis'
  | 'Imam Tahlil';

export const MAJELIS_ROLE_OPTIONS: readonly MajelisRole[] = [
  'Jamaah',
  'Santri',
  'Pengurus Majelis',
  'Imam Tahlil',
] as const;

export function normalizeMajelisRole(value?: string): MajelisRole {
  if (value === 'Santri') return 'Santri';
  if (value === 'Pengurus Majelis' || value === 'Pengurus / Admin') return 'Pengurus Majelis';
  if (value === 'Imam Tahlil' || value === 'Imam / Qari') return 'Imam Tahlil';
  return 'Jamaah';
}

export interface NashiraUserProfile {
  fullName: string;
  username?: string;
  bio?: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: GenderOption | '';
  phoneCountryCode?: string;
  phone: string;
  email: string;
  city: string;
  majelisName?: string;
  role: MajelisRole;
  avatarUrl?: string;
  avatarPresetId?: AvatarSelectionId;
  avatarFrameId?: AvatarFrameId;
}

export interface VerificationRequirementItem {
  id: 'google' | 'pin' | 'avatar' | 'personal-data';
  label: string;
  detail: string;
  done: boolean;
}

export interface ProfileVerificationContext {
  isGoogleLinked?: boolean;
  appPasscodeEnabled?: boolean;
  avatarUrl?: string;
  usernameAvailable?: boolean;
}

export interface ProfileVerificationResult {
  isVerified: boolean;
  percent: number;
  completedCount: number;
  totalCount: number;
  missingCount: number;
  missingFields: string[];
  items: VerificationRequirementItem[];
}

/**
 * Mengembalikan status verifikasi identitas pengguna NASHIRA (0%–100%).
 * Badge Verified 100% tercapai hanya bila seluruh 4 syarat wajib terpenuhi:
 * 1. Terhubung ke akun Google (Firebase Google Sign-In aktif)
 * 2. PIN Aplikasi sudah diatur (App Passcode / PIN aktif)
 * 3. Foto profil sudah terpasang (bukan avatar inisial default)
 * 4. Data pribadi Kelola Profil lengkap (Nama, @username valid & tersedia,
 *    Tanggal Lahir, Jenis Kelamin, Nomor HP/WhatsApp, Kota / Wilayah Sholat)
 */
export function getProfileVerificationStatus(
  profile: NashiraUserProfile,
  context: ProfileVerificationContext = {}
): ProfileVerificationResult {
  const personalChecks: Array<[string, string]> = [
    ['Nama Lengkap', profile.fullName],
    ['Tanggal Lahir', profile.dateOfBirth],
    ['Jenis Kelamin', profile.gender],
    ['Nomor WhatsApp / HP', profile.phone],
    ['Kota / Wilayah Sholat', profile.city],
  ];

  const missingPersonal = personalChecks
    .filter(([, value]) => !value || !value.trim())
    .map(([label]) => label);

  const usernameCheck = validateUsername(profile.username ?? '');
  const usernameOk = usernameCheck.valid && context.usernameAvailable !== false;
  if (!usernameOk) {
    missingPersonal.unshift('@username valid');
  }

  const isGoogleLinked = Boolean(context.isGoogleLinked);
  const hasPin = Boolean(context.appPasscodeEnabled);
  const effectiveAvatar = (
    context.avatarUrl !== undefined
      ? context.avatarUrl
      : resolveEffectiveAvatarSrc(profile) ?? ''
  ).trim();
  const hasAvatar = effectiveAvatar.length > 0;
  const hasCompleteData = missingPersonal.length === 0;

  const items: VerificationRequirementItem[] = [
    {
      id: 'google',
      label: 'Akun Google Terhubung',
      detail: isGoogleLinked ? 'Google Sign-In aktif' : 'Masuk dengan Google',
      done: isGoogleLinked,
    },
    {
      id: 'pin',
      label: 'PIN Aplikasi Aktif',
      detail: hasPin ? 'App Passcode terpasang' : 'Atur di Password & Security',
      done: hasPin,
    },
    {
      id: 'avatar',
      label: 'Foto Profil Terpasang',
      detail: hasAvatar ? 'Foto profil aktif' : 'Unggah foto (bukan inisial)',
      done: hasAvatar,
    },
    {
      id: 'personal-data',
      label: 'Data Pribadi Lengkap',
      detail: hasCompleteData
        ? 'Semua kolom & @username lengkap'
        : `Kurang: ${missingPersonal.join(', ')}`,
      done: hasCompleteData,
    },
  ];

  const completedCount = items.filter((item) => item.done).length;
  const totalCount = items.length;
  const percent = Math.round((completedCount / totalCount) * 100);
  const missingCount = totalCount - completedCount;

  return {
    isVerified: completedCount === totalCount,
    percent,
    completedCount,
    totalCount,
    missingCount,
    missingFields: missingPersonal,
    items,
  };
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const NASHIRA_FAQ_ITEMS: FaqItem[] = [
  {
    id: 'login-optional',
    question: 'Apakah NASHIRA wajib login?',
    answer:
      'Tidak wajib. Seluruh bacaan Al-Qur’an, Yasin, Tahlil, Maulid, Wirid, dan Doa tetap bisa diakses 100% offline tanpa akun. Login hanya dibutuhkan untuk sinkronisasi cloud lintas perangkat dan fitur Ruang Majelis.',
  },
  {
    id: 'verified-badge',
    question: 'Bagaimana cara mendapat badge Verified?',
    answer:
      'Badge Verified (segel bintang 8 sudut emerald) terbuka otomatis saat progress mencapai 100%: terhubung ke akun Google, mengaktifkan PIN Aplikasi di Kata Sandi & Keamanan, memasang foto profil, serta melengkapi data pribadi Kelola Profil termasuk @username unik yang tersedia.',
  },
  {
    id: 'prayer-source',
    question: 'Dari mana sumber jadwal sholat?',
    answer:
      'Jadwal sholat dihitung mengikuti standar resmi Kementerian Agama Republik Indonesia (Kemenag RI) dan tersedia offline berdasarkan kota/wilayah yang kamu pilih atau GPS perangkat.',
  },
  {
    id: 'adhan-sound',
    question: 'Kenapa suara adzan kadang tidak bunyi?',
    answer:
      'Pastikan izin notifikasi aktif, mode senyap/Mode Tenang tidak sedang menyala, dan matikan penghemat baterai agresif (Battery Optimization) untuk NASHIRA di Pengaturan Android.',
  },
  {
    id: 'backup-data',
    question: 'Bagaimana cara mencadangkan data lokal?',
    answer:
      'Buka tab Profil → Data & Cadangan untuk mengekspor file JSON terenkripsi kapan saja, atau aktifkan Sinkronisasi Cloud di halaman Profil setelah login Google.',
  },
];

export const NASHIRA_PRIVACY_SECTIONS = [
  {
    title: '1. Komitmen Privasi',
    body: 'NASHIRA dirancang dengan prinsip offline-first. Kami hanya mengumpulkan data minimum yang benar-benar diperlukan untuk fitur sinkronisasi akun, jadwal sholat, dan koordinasi majelis.',
  },
  {
    title: '2. Data Akun Google',
    body: 'Saat kamu memilih masuk dengan Google, NASHIRA hanya membaca nama tampilan, alamat email, dan foto profil dasar. Kami tidak mengakses kontak, file Drive pribadi, ataupun isi email kamu.',
  },
  {
    title: '3. Izin Lokasi & Notifikasi',
    body: 'Akses lokasi (GPS) dipakai semata-mata untuk menentukan waktu sholat, arah kiblat, dan masjid terdekat. Kamu tetap bisa memilih kota secara manual tanpa mengaktifkan GPS.',
  },
  {
    title: '4. Tidak Dijual ke Pihak Ketiga',
    body: 'Catatan ibadah, riwayat khatam, markah ayat, dan daftar selametan tidak pernah dijual, disewakan, atau dibagikan untuk kepentingan iklan pihak ketiga.',
  },
  {
    title: '5. Kendali & Hapus Data',
    body: 'Kamu dapat mengekspor cadangan JSON terenkripsi atau menghapus seluruh data lokal dan akun cloud kapan saja melalui menu Data & Backup atau menghubungi tim dukungan.',
  },
];
