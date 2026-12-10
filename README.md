# NASHIRA — Your Islamic Companion

NASHIRA adalah aplikasi pendamping ibadah harian untuk Muslim. Aplikasi menggabungkan pustaka bacaan Islam, jadwal sholat, alat bantu ibadah, kalender Hijriah, dan pengelolaan majelis tahlil dalam antarmuka Android 17 Material You.

<p align="center">
  <img src="public/nashira-icon-transparent.png" alt="Logo NASHIRA" width="112" />
</p>

<p align="center"><strong>Pendamping ibadah harian dalam satu aplikasi.</strong></p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-0.1.2--alpha-0E7C66?style=for-the-badge" alt="Version 0.1.2-alpha" />
  <img src="https://img.shields.io/badge/Platform-Android%20APK%20%7C%20PWA-0F766E?style=for-the-badge" alt="Android APK and PWA" />
  <img src="https://img.shields.io/badge/Design-Material%20You-4A635D?style=for-the-badge" alt="Material You" />
  <img src="https://img.shields.io/badge/License-Proprietary-6B5B95?style=for-the-badge" alt="Proprietary License" />
</p>

<p align="center">
  <img src="public/nashira-icon-preview.png" alt="Pratinjau identitas visual NASHIRA" width="680" />
</p>

## Fitur

NASHIRA memiliki lima bagian utama.

### 1. Beranda
- Dasbor jadwal sholat, tanggal Masehi dan Hijriah, serta hitung mundur waktu sholat berikutnya.
- Deteksi lokasi melalui GPS atau pemilihan kota/kabupaten manual.
- Akses cepat ke Al-Qur’an, Yasin, Tahlil, dzikir, doa, wirid, shalawat, maulid, zakat, dan kalender.
- Menu utama yang dapat diatur, bacaan terakhir, aktivitas, dan jadwal majelis.
- Widget pengingat sholat berukuran 2×1, 4×1, dan 4×2.

### 2. Bacaan
- **Al-Qur’an:** 114 surah, 30 juz, terjemahan, tafsir Kemenag RI, pencarian ayat, dan audio murottal.
- **Murottal:** pilihan qari, pengaturan kecepatan, dan pemutaran audio.
- **Maulid dan qasidah:** koleksi tujuh kitab maulid dan bacaan pilihan.
- **Wirid dan doa:** koleksi wirid dan doa harian berdasarkan kategori.
- **Tahlil:** versi ringkas, lengkap, dan kustom dengan pengaturan urutan bacaan.
- **Konten lainnya:** shalawat, Asmaul Husna, naskah khutbah, dan markah bacaan.

### 3. Ibadah
- Jadwal sholat dengan metode perhitungan Kemenag RI dan dukungan lokasi Indonesia.
- Pengingat sebelum waktu sholat dan notifikasi adzan.
- Kompas kiblat dan tasbih digital.
- Panduan ibadah dan materi Ramadhan.
- Kalkulator zakat untuk beberapa kategori harta.
- Kalkulator waris berdasarkan kaidah fikih Mazhab Syafi’i.
- Kalender Hijriah, konversi tanggal, dan pasaran Jawa.

### 4. Komunitas
- Pengelolaan beberapa ruang majelis.
- Pembuatan jadwal kegiatan tahlil.
- Daftar petugas dan rotasi untuk peran MC, pembaca Yasin, pembaca Tahlil, dan pemimpin doa.
- Pengaturan giliran, penunjukan manual, dan riwayat kegiatan.

### 5. Akun dan Pengaturan
- Mode terang, gelap, dan mengikuti sistem.
- Sembilan palet tema Material You dan dukungan 12 bahasa.
- Pengaturan notifikasi dan widget sholat.
- Ekspor dan impor cadangan data dalam format JSON.
- Informasi aplikasi dan pemeriksaan pembaruan APK.

## Tangkapan Layar

| Beranda | Bacaan | Tahlil |
|:---:|:---:|:---:|
| ![Beranda](docs/screenshots/01-beranda.png) | ![Hub Bacaan](docs/screenshots/04-bacaan-hub.png) | ![Tahlil Kustom](docs/screenshots/06-tahlil-custom.png) |

| Ibadah | Komunitas | Pengaturan |
|:---:|:---:|:---:|
| ![Ibadah](docs/screenshots/07-ibadah-hub.png) | ![Komunitas](docs/screenshots/14-komunitas-hub.png) | ![Pengaturan](docs/screenshots/08-akun-settings.png) |

## Teknologi

| Area | Teknologi |
| --- | --- |
| Antarmuka | React 19, TypeScript, Tailwind CSS v4 |
| Build dan pengembangan | Vite 8 |
| PWA | vite-plugin-pwa, Service Worker, Web App Manifest |
| Android | Capacitor dan integrasi Android |
| Perhitungan sholat | Adhan |
| Penyimpanan web | localStorage, IndexedDB, Cache API |
| Animasi dan ikon | Motion, Lucide React |
| Pengujian | Node.js test runner, tsx, TypeScript |

## Arsitektur

Kode aplikasi web berada di `src/` dan menggunakan modul berbasis fitur. Kontrak domain, model, skema data, dan token desain bersama berada di `shared/`. Aset publik dan konfigurasi PWA berada di `public/`, sedangkan dokumentasi teknis berada di `docs/`.

Penyimpanan lokal digunakan untuk preferensi, markah, progres bacaan, jadwal, petugas, rotasi, dan riwayat. Konten online yang telah diakses dapat menggunakan cache lokal sesuai dukungan modul terkait.

Dokumentasi teknis: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Menjalankan Secara Lokal

### Persyaratan
- Node.js yang kompatibel dengan versi Vite pada proyek.
- npm dan Git.

### Instalasi
```bash
git clone https://github.com/itsmeferry/nashira.tahlil.git
cd nashira.tahlil
npm install
```

### Perintah
```bash
npm run dev       # Menjalankan server pengembangan
npm run lint      # Pemeriksaan TypeScript
npm test          # Menjalankan pengujian otomatis
npm run build     # Membuat build produksi
npm run preview   # Meninjau build produksi
```

Server pengembangan Vite menggunakan port 3000.

## Build dan Rilis Android

Build APK dikelola melalui GitHub Actions:
- `.github/workflows/release-apk.yml` — build dan rilis APK.
- `.github/workflows/npm-quality.yml` — pemeriksaan kualitas kode dan build.
- `.github/workflows/secret-scan.yml` — pemindaian secret repositori.

Contoh membuat tag rilis:

```bash
git tag v0.1.2-alpha
git push origin v0.1.2-alpha
```

Unduh APK dan lihat catatan versi melalui [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

## Struktur Direktori

```text
.
├── .github/workflows/  # Otomasi build, kualitas, dan pemindaian secret
├── android/            # Proyek dan integrasi Android
├── docs/               # Dokumentasi teknis dan screenshot
├── public/             # Ikon, aset visual, audio, dan aset PWA
├── shared/             # Model, skema domain, dan token desain
├── src/
│   ├── components/     # Komponen antarmuka
│   ├── data/           # Data dan korpus bacaan
│   ├── design-system/  # Sistem tema dan desain
│   ├── features/       # Modul fitur aplikasi
│   ├── hooks/          # React hooks
│   └── services/       # Layanan aplikasi
└── tests/              # Pengujian otomatis
```

## Sumber Konten dan Atribusi

NASHIRA menggunakan atau merujuk layanan, pustaka, dan sumber konten pihak ketiga. Setiap komponen pihak ketiga tetap tunduk pada lisensi, ketentuan penggunaan, dan atribusi pemiliknya. Lisensi NASHIRA tidak mengalihkan hak atas materi pihak ketiga.

Fitur yang mengambil data dari layanan eksternal memerlukan koneksi internet. Ketersediaan layanan tersebut bergantung pada penyedia masing-masing.

## Lisensi dan Hak Cipta

NASHIRA menggunakan lisensi **Proprietary — All Rights Reserved**. Kode sumber, desain, identitas merek, logo, dan aset orisinal proyek ini tidak boleh digunakan ulang, disalin, dimodifikasi, atau didistribusikan tanpa izin tertulis dari pemegang hak.

Lihat [LICENSE](LICENSE) untuk ketentuan lengkap. Lisensi ini tidak menggantikan lisensi komponen pihak ketiga.

## Pemilik dan Tautan

- Pemilik proyek: [itsmefsw](https://itsmefsw-portfolio.ai.studio/)
- Repositori: [itsmeferry/nashira.tahlil](https://github.com/itsmeferry/nashira.tahlil)
- Rilis: [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases)
