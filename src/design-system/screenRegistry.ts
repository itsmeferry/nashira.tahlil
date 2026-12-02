export interface ScreenRegistryItem {
  id: string;
  name: string;
  indonesianTitle: string;
  navSection: 'Awal' | 'Beranda' | 'Jadwal' | 'Bacaan' | 'Petugas' | 'Settings' | 'Global';
  subphase: string;
  summary: string;
  onConceptBoard: boolean;
}

export const SCREEN_REGISTRY: ScreenRegistryItem[] = [
  { id: 'SCR-001', name: 'Splash', indonesianTitle: 'Layar Pembuka', navSection: 'Awal', subphase: '01.03', summary: 'Logo transparan, nama NASHIRA, siluet masjid, inisialisasi luring', onConceptBoard: true },
  { id: 'SCR-002', name: 'Onboarding 1', indonesianTitle: 'Pengenalan 1', navSection: 'Awal', subphase: '01.03', summary: 'Tujuan pendampingan tahlil digital', onConceptBoard: true },
  { id: 'SCR-003', name: 'Onboarding 2', indonesianTitle: 'Pengenalan 2', navSection: 'Awal', subphase: '01.03', summary: 'Empat peran petugas utama', onConceptBoard: true },
  { id: 'SCR-004', name: 'Onboarding 3', indonesianTitle: 'Pengenalan 3', navSection: 'Awal', subphase: '01.03', summary: 'Kesiapan offline-first dan tombol mulai', onConceptBoard: true },
  { id: 'SCR-005', name: 'Dashboard', indonesianTitle: 'Beranda', navSection: 'Beranda', subphase: '01.03', summary: 'Jadwal terdekat, 4 kartu peran, lanjut baca, status kosong', onConceptBoard: true },
  { id: 'SCR-006', name: 'Role selection', indonesianTitle: 'Pilih Peran Petugas', navSection: 'Bacaan', subphase: '01.04', summary: 'Pemilih panduan MC, Yasin, Tahlil, Doa', onConceptBoard: true },
  { id: 'SCR-007', name: 'MC guide', indonesianTitle: 'Panduan Pembawa Acara', navSection: 'Bacaan', subphase: '01.04', summary: 'Tahapan terurut, contoh teks, navigasi lanjut', onConceptBoard: true },
  { id: 'SCR-008', name: 'Yasin reader', indonesianTitle: 'Bacaan Surah Yasin', navSection: 'Bacaan', subphase: '01.05', summary: '83 ayat dengan Arab, Latin dominan, terjemahan, progres', onConceptBoard: true },
  { id: 'SCR-009', name: 'Tahlil reader', indonesianTitle: 'Bacaan Tahlil', navSection: 'Bacaan', subphase: '01.05', summary: 'Urutan dzikir terstruktur dan kontrol bacaan', onConceptBoard: true },
  { id: 'SCR-010', name: 'Doa reader', indonesianTitle: 'Bacaan Doa', navSection: 'Bacaan', subphase: '01.05', summary: 'Doa penutup tahlil dan kontrol tampilan teks', onConceptBoard: true },
  { id: 'SCR-011', name: 'Reading preferences', indonesianTitle: 'Preferensi Bacaan', navSection: 'Bacaan', subphase: '01.05', summary: 'Visibilitas dan ukuran huruf Arab, Latin, terjemahan', onConceptBoard: false },
  { id: 'SCR-012', name: 'Schedule calendar', indonesianTitle: 'Kalender Jadwal', navSection: 'Jadwal', subphase: '01.06', summary: 'Navigasi kalender bulanan/mingguan dan acara terdekat', onConceptBoard: true },
  { id: 'SCR-013', name: 'Create/edit event', indonesianTitle: 'Buat / Ubah Jadwal', navSection: 'Jadwal', subphase: '01.06', summary: 'Judul acara, tanggal, waktu, lokasi, catatan', onConceptBoard: false },
  { id: 'SCR-014', name: 'Event detail', indonesianTitle: 'Detail Jadwal', navSection: 'Jadwal', subphase: '01.06', summary: 'Ringkasan acara dan penugasan 4 petugas', onConceptBoard: false },
  { id: 'SCR-015', name: 'Officer roster', indonesianTitle: 'Manajemen Petugas', navSection: 'Petugas', subphase: '01.06', summary: 'Daftar petugas, pencarian, aktif/nonaktif', onConceptBoard: true },
  { id: 'SCR-016', name: 'Officer form', indonesianTitle: 'Formulir Petugas', navSection: 'Petugas', subphase: '01.06', summary: 'Nama tampilan dan kelayakan peran petugas', onConceptBoard: false },
  { id: 'SCR-017', name: 'Rotation settings', indonesianTitle: 'Pengaturan Rotasi', navSection: 'Petugas', subphase: '01.06', summary: 'Antrean terpisah per peran dan kebijakan giliran', onConceptBoard: false },
  { id: 'SCR-018', name: 'Manual assignment', indonesianTitle: 'Penugasan Manual', navSection: 'Petugas', subphase: '01.06', summary: 'Tunjuk atau ganti petugas per peran dengan alasan', onConceptBoard: false },
  { id: 'SCR-019', name: 'Activity history', indonesianTitle: 'Riwayat Kegiatan', navSection: 'Jadwal', subphase: '01.06', summary: 'Kegiatan selesai/dibatalkan dan petugas historis', onConceptBoard: true },
  { id: 'SCR-020', name: 'Bookmarks', indonesianTitle: 'Markah Bacaan', navSection: 'Bacaan', subphase: '01.05', summary: 'Daftar bagian dan ayat tersimpan', onConceptBoard: false },
  { id: 'SCR-021', name: 'Theme settings', indonesianTitle: 'Pengaturan Tema', navSection: 'Settings', subphase: '01.01', summary: 'Empat palet warna dan mode Terang/Gelap/Sistem', onConceptBoard: false },
  { id: 'SCR-022', name: 'General settings', indonesianTitle: 'Pengaturan Umum', navSection: 'Settings', subphase: '01.07', summary: 'Preferensi bacaan, bahasa, pengaturan audio', onConceptBoard: true },
  { id: 'SCR-023', name: 'Backup & restore', indonesianTitle: 'Cadangan & Pulihkan', navSection: 'Settings', subphase: '01.07', summary: 'Ekspor/impor JSON lokal berversi', onConceptBoard: false },
  { id: 'SCR-024', name: 'About', indonesianTitle: 'Tentang Aplikasi', navSection: 'Settings', subphase: '01.07', summary: 'Identitas id.nashira.tahlil.fsw, versi 0.0.5-beta, paket ikon resmi', onConceptBoard: true },
  { id: 'SCR-025', name: 'Empty/error states', indonesianTitle: 'Status Kosong & Galat', navSection: 'Global', subphase: '01.07', summary: 'Keadaan tanpa jadwal, tanpa petugas, dan galat penyimpanan', onConceptBoard: false },
  { id: 'SCR-026', name: 'First-run permissions', indonesianTitle: 'Izin Penggunaan Awal', navSection: 'Global', subphase: '01.07', summary: 'Permintaan izin hanya saat fitur membutuhkannya', onConceptBoard: false },
];
