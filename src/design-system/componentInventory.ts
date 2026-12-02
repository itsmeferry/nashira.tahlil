export interface ReusableComponentSpec {
  id: string;
  name: string;
  category: 'Navigasi' | 'Bacaan' | 'Jadwal & Petugas' | 'Sistem & Status';
  purpose: string;
  subphase: string;
}

export const REUSABLE_COMPONENT_INVENTORY: ReusableComponentSpec[] = [
  {
    id: 'CMP-01',
    name: 'AdaptiveNavigationShell',
    category: 'Navigasi',
    purpose: 'Bottom Navigation Bar 5 tab (Beranda, Jadwal, Bacaan, Petugas, Lainnya) pada ponsel dan Material 3 Navigation Rail pada tablet/desktop.',
    subphase: '01.02',
  },
  {
    id: 'CMP-02',
    name: 'TopContextAppBar',
    category: 'Navigasi',
    purpose: 'Bilah atas kontekstual dengan tombol kembali, judul layar, dan indikator progres ringkas.',
    subphase: '01.02',
  },
  {
    id: 'CMP-03',
    name: 'NextEventHeroCard',
    category: 'Jadwal & Petugas',
    purpose: 'Kartu kegiatan tahlil berikutnya di Beranda beserta tanggal, waktu lokal, lokasi, dan aksi Atur Petugas.',
    subphase: '01.03',
  },
  {
    id: 'CMP-04',
    name: 'OfficerRoleGridCard',
    category: 'Jadwal & Petugas',
    purpose: 'Kartu akses cepat untuk empat peran petugas (Pembawa Acara, Pembaca Yasin, Pembaca Tahlil, Pembaca Doa).',
    subphase: '01.04',
  },
  {
    id: 'CMP-05',
    name: 'ReadingVerseCard',
    category: 'Bacaan',
    purpose: 'Kartu bacaan dengan teks Arab RTL di atas, transliterasi Latin dominan di tengah, terjemahan Indonesia di bawah, serta tombol Markah.',
    subphase: '01.05',
  },
  {
    id: 'CMP-06',
    name: 'McStageGuideCard',
    category: 'Bacaan',
    purpose: 'Kartu tahapan Panduan Pembawa Acara lengkap dengan nomor tahap, instruksi, dan kotak contoh naskah.',
    subphase: '01.04',
  },
  {
    id: 'CMP-07',
    name: 'ReadingStepperFooter',
    category: 'Bacaan',
    purpose: 'Kontrol jempol bawah berisi indikator posisi (1 dari N) dan tombol Sebelumnya / Selanjutnya.',
    subphase: '01.05',
  },
  {
    id: 'CMP-08',
    name: 'TasbihRepeatCounter',
    category: 'Bacaan',
    purpose: 'Penghitung ketuk interaktif untuk bacaan dzikir tahlil berulang.',
    subphase: '01.05',
  },
  {
    id: 'CMP-09',
    name: 'ScheduleCalendarGrid',
    category: 'Jadwal & Petugas',
    purpose: 'Grid kalender 7 hari dengan navigasi bulan dan penanda tanggal kegiatan tahlil.',
    subphase: '01.06',
  },
  {
    id: 'CMP-10',
    name: 'OfficerRosterRow',
    category: 'Jadwal & Petugas',
    purpose: 'Baris daftar petugas dengan avatar inisial, peran yang dikuasai, dan status aktif.',
    subphase: '01.06',
  },
  {
    id: 'CMP-11',
    name: 'ThemePaletteSelector',
    category: 'Sistem & Status',
    purpose: 'Pemilih 4 palet warna NASHIRA (Nashira Green, Samudra Blue, Zamrud Natural, Krem Hangat) dan mode Terang/Gelap/Sistem.',
    subphase: '01.01',
  },
  {
    id: 'CMP-12',
    name: 'ContentValidationNotice',
    category: 'Sistem & Status',
    purpose: 'Penanda eksplisit status validasi konten (Pratinjau / Draft vs Terverifikasi) agar tidak ada teks keagamaan palsu.',
    subphase: '01.00',
  },
  {
    id: 'CMP-13',
    name: 'EmptyAndErrorState',
    category: 'Sistem & Status',
    purpose: 'Tampilan terstruktur saat jadwal kosong, petugas belum terdaftar, atau terjadi galat penyimpanan lokal.',
    subphase: '01.07',
  },
];
