export type GenderOption = 'Laki-laki' | 'Perempuan';
export type MajelisRole = 'Jamaah' | 'Pengurus / Admin' | 'Imam / Qari' | 'Pembawa Acara';

export interface NashiraUserProfile {
  fullName: string;
  dateOfBirth: string; // YYYY-MM-DD
  gender: GenderOption | '';
  phone: string;
  email: string;
  city: string;
  majelisName?: string;
  role: MajelisRole;
  avatarUrl?: string;
}

/**
 * Mengembalikan status verifikasi identitas pengguna NASHIRA.
 * Badge Verified aktif otomatis ketika 6 kolom wajib terisi lengkap.
 */
export function getProfileVerificationStatus(profile: NashiraUserProfile): {
  isVerified: boolean;
  missingCount: number;
  missingFields: string[];
} {
  const checks: Array<[string, string]> = [
    ['Nama Lengkap', profile.fullName],
    ['Tanggal Lahir', profile.dateOfBirth],
    ['Jenis Kelamin', profile.gender],
    ['Nomor WhatsApp / HP', profile.phone],
    ['Email Akun', profile.email],
    ['Kota / Wilayah Sholat', profile.city],
  ];
  const missingFields = checks
    .filter(([, value]) => !value || !value.trim())
    .map(([label]) => label);

  return {
    isVerified: missingFields.length === 0,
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
      'Buka menu My Profile lalu lengkapi kolom wajib (Nama Lengkap, Tanggal Lahir, Jenis Kelamin, Nomor HP/WhatsApp, Email, dan Kota/Wilayah Sholat). Badge Verified akan aktif otomatis setelah disimpan.',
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
