import type { AvatarFrameId } from '../../services/avatarFrameService';
import { validateUsername } from '../../services/usernameUtils';

export type GenderOption = 'Laki-laki' | 'Perempuan';
export type MajelisRole = 'Jamaah' | 'Pengurus / Admin' | 'Imam / Qari' | 'Pembawa Acara';

export interface NashiraUserProfile {
  fullName: string;
  username?: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: GenderOption | '';
  phone: string;
  email: string;
  city: string;
  majelisName?: string;
  role: MajelisRole;
  avatarUrl?: string;
  avatarFrameId?: AvatarFrameId;
}

export interface VerificationContext {
  /** True when user is signed in via Firebase Google Sign-In. */
  googleConnected?: boolean;
  /** True when App Passcode / PIN is enabled in Password & Security. */
  pinEnabled?: boolean;
  /** Optional fallback photo URL from the connected auth provider. */
  authPhotoUrl?: string;
  /** False when the live Firestore/local check reports the username is already taken. */
  usernameAvailable?: boolean;
}

export interface VerificationCriterion {
  id: 'google' | 'pin' | 'photo' | 'profile';
  label: string;
  detail: string;
  completed: boolean;
}

export interface ProfileVerificationStatus {
  isVerified: boolean;
  percentage: number;
  completedCount: number;
  totalCount: number;
  criteria: VerificationCriterion[];
  missingCount: number;
  missingFields: string[];
}

/**
 * Menghitung status & persentase Verified NASHIRA (0%–100%).
 * Badge Verified 100% hanya tercapai jika SELURUH 4 syarat wajib terpenuhi:
 * 1. Terhubung ke akun Google (Firebase Google Sign-In aktif).
 * 2. PIN Aplikasi sudah diatur (App Passcode / PIN aktif).
 * 3. Foto profil sudah terpasang (bukan avatar inisial default).
 * 4. Data pribadi di My Profile lengkap (Nama Lengkap, @username valid & tersedia,
 *    Tanggal Lahir, Jenis Kelamin, Nomor HP/WhatsApp, Kota / Wilayah Sholat).
 */
export function getProfileVerificationStatus(
  profile: NashiraUserProfile,
  context: VerificationContext = {}
): ProfileVerificationStatus {
  const usernameCheck = validateUsername(profile.username ?? '');
  const isUsernameAvailable = context.usernameAvailable !== false;
  const hasValidUsername = usernameCheck.valid && isUsernameAvailable;

  const personalChecks: Array<[string, boolean]> = [
    ['Nama Lengkap', Boolean(profile.fullName && profile.fullName.trim())],
    ['@username', hasValidUsername],
    ['Tanggal Lahir', Boolean(profile.dateOfBirth && profile.dateOfBirth.trim())],
    ['Jenis Kelamin', Boolean(profile.gender && profile.gender.trim())],
    ['Nomor WhatsApp / HP', Boolean(profile.phone && profile.phone.trim())],
    ['Kota / Wilayah Sholat', Boolean(profile.city && profile.city.trim())],
  ];

  const missingFields = personalChecks
    .filter(([, ok]) => !ok)
    .map(([label]) => label);

  const googleConnected = Boolean(context.googleConnected);
  const pinEnabled = Boolean(context.pinEnabled);
  const hasPhoto = Boolean(
    (profile.avatarUrl && profile.avatarUrl.trim()) ||
      (context.authPhotoUrl && context.authPhotoUrl.trim())
  );
  const profileComplete = missingFields.length === 0;

  const criteria: VerificationCriterion[] = [
    {
      id: 'google',
      label: 'Terhubung ke akun Google',
      detail: googleConnected ? 'Firebase Google Sign-In aktif' : 'Masuk dengan akun Google',
      completed: googleConnected,
    },
    {
      id: 'pin',
      label: 'PIN Aplikasi sudah diatur',
      detail: pinEnabled ? 'App Passcode aktif' : 'Atur di Password & Security',
      completed: pinEnabled,
    },
    {
      id: 'photo',
      label: 'Foto profil sudah terpasang',
      detail: hasPhoto ? 'Foto kustom aktif' : 'Unggah foto selain inisial default',
      completed: hasPhoto,
    },
    {
      id: 'profile',
      label: 'Data pribadi My Profile lengkap',
      detail: profileComplete
        ? 'Semua 6 data & @username lengkap'
        : `Kurang: ${missingFields.slice(0, 3).join(', ')}${missingFields.length > 3 ? '…' : ''}`,
      completed: profileComplete,
    },
  ];

  const completedCount = criteria.filter((c) => c.completed).length;
  const totalCount = criteria.length;
  const percentage = Math.round((completedCount / totalCount) * 100);

  return {
    isVerified: completedCount === totalCount,
    percentage,
    completedCount,
    totalCount,
    criteria,
    missingCount: missingFields.length,
    missingFields,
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
      'Badge segel bintang 8 sudut (Rub el Hizb) aktif saat Progress Verified mencapai 100%: (1) Terhubung ke akun Google, (2) PIN Aplikasi aktif di Password & Security, (3) Foto profil kustom terpasang, dan (4) Data pribadi My Profile lengkap termasuk @username yang tersedia.',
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
      'Pastikan izin notifikasi aktif, mode senyap/Quiet Mode tidak sedang menyala, dan matikan penghemat baterai agresif (Battery Optimization) untuk NASHIRA di Pengaturan Android.',
  },
  {
    id: 'backup-data',
    question: 'Bagaimana cara mencadangkan data lokal?',
    answer:
      'Masuk ke Settings → Data & Backup untuk mengekspor file JSON terenkripsi kapan saja, atau aktifkan Cloud Sync di halaman Profile setelah login Google.',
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
