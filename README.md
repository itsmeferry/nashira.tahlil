# NASHIRA — Your Islamic Companion

<p align="center">
  <img src="public/nashira-icon-transparent.png" alt="Logo Resmi NASHIRA v0.1.4-alpha" width="112" />
</p>

<p align="center">
  <strong>Pendamping ibadah harian, Al-Qur’an 30 Juz &amp; Tafsir, Wirid &amp; Doa, Tahlil 3 Versi, Alat Islami Nusantara, Widget Jadwal Sholat &amp; Majelis Warga dalam Desain Android 17 Material You</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-0.1.4--alpha-0E7C66?style=for-the-badge" alt="Version 0.1.4-alpha" />
  <img src="https://img.shields.io/badge/Platform-Android%20APK%20%7C%20PWA-0F766E?style=for-the-badge" alt="Android APK and PWA" />
  <img src="https://img.shields.io/badge/Design-Material%20You-4A635D?style=for-the-badge" alt="Material You" />
  <img src="https://img.shields.io/badge/Languages-12%20Active-1B6B52?style=for-the-badge" alt="12 Languages Active" />
  <img src="https://img.shields.io/badge/License-Proprietary-6B5B95?style=for-the-badge" alt="Proprietary License" />
</p>

> **Your Islamic Companion**
>
> *Teman ibadah harian Muslim Nusantara yang tenang, terarah, dan siap luring (offline-first)—menggabungkan Al-Qur’an 30 Juz & Tafsir, 7 Kitab Maulid & Qasidah, Wirid (93) & Doa Harian (180), Tahlil 3 Versi (Ringkas, Lengkap & Kustom), 40 Shalawat, Khutbah, Kalkulator Zakat Tani/Ternak/Emas & Waris Syafi’i, Kalender Hijriah + Weton Jawa, Hitung Selametan 3–1000 Hari, Daftar Ahli Kubur, Masjid Terdekat, Widget Pengingat Sholat 3 Ukuran, serta Pengelola Majelis Tahlil Warga.*

<p align="center">
  <img src="public/nashira-icon-preview.png" alt="Pratinjau Identitas Visual & Ikon Peluncur NASHIRA v0.1.4-alpha" width="680" />
</p>

---

## Sorotan Pembaruan v0.1.4-alpha

- **Ikon Peluncur Proporsional & Safe-Zone Rapi**: Memperbaiki skala *safe-zone* (`inset 20%`) pada aset adaptif Android, ikon navigasi Beranda, serta ikon PWA agar pita **N** NASHIRA tampil utuh, proporsional, dan tidak terpotong di berbagai peluncur HP.
- **Kartu Waktu Sholat Ringkas + Latar Cuaca & Masjid Real-Time**: Memadatkan tinggi kartu jadwal sholat di Beranda agar `Menu Utama` langsung terlihat dalam satu layar, lengkap dengan animasi cuaca nyata (*Cerah, Berawan, Hujan, Badai Petir, Berkabut*) yang menyatu ke langit & siluet masjid (tanpa ikon cuaca tambahan di dekat jam) sekaligus dirender pada gambar `BigPictureStyle` notifikasi HP Android & Web Push.
- **Bebas Double Adzan Saat Aplikasi Terbuka**: Menyatukan *scheduler* pengingat sholat di tingkat aplikasi utama dengan deduplikasi sinkron per waktu sholat dan merutekan audio Adzan di Android APK secara eksklusif melalui kanal notifikasi sistem agar suara Adzan tidak pernah berbunyi ganda bersamaan.
- **Audio Murottal Fokus Pada Al-Qur’an & Surah Yasin + Pustaka Independen**: Menghapus pemutar suara dari menu *Wirid & Doa*, *Asmaul Husna*, *Tahlil*, *MC*, *Doa*, dan *Shalawat* sehingga suara Qari terfokus penuh pada **Al-Qur’an 30 Juz** dan **Surah Yasin**, serta meniadakan atribusi sumber API eksternal dari tampilan pengguna.
- **Alat Islami Nusantara & 40 Shalawat**: Menambah 5 shalawat masyhur Nusantara (*Ya Robbibil Musthofa, Bahriyyah, Tarhim Subuh, Syi’ir Tanpo Waton, Salamullahi Ya Sadah* — total **40 Shalawat**), memperjelas **Weton & Neptu Jawa**, **Zakat Tani/Ternak & Emas/Mal**, serta menghadirkan 3 menu baru di Tab **Ibadah** & **Semua Menu (25 Fitur)**: **Hitung Selametan (Geblag–1000 Hari)**, **Daftar Ahli Kubur & Tawassul Khususon**, dan **Masjid Terdekat**.
- **Pembersihan Duplikat Toggle Tema di `Akun`**: Menghapus tombol gelap/terang berulang di kartu hero `Settings` karena sudah tersedia permanen di bilah atas aplikasi.

| Beranda Ringkas & Langit Dinamis | Tema Gelap + Latar Cuaca Hujan | Semua Menu (25 Fitur Lengkap) | Settings Bersih (`v0.1.4-alpha`) |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/01-beranda.png" alt="Beranda Ringkas v0.1.4-alpha" width="180" /> | <img src="docs/screenshots/11-beranda-dark-theme.png" alt="Beranda Gelap dengan Animasi Cuaca Hujan" width="180" /> | <img src="docs/screenshots/03-menu-utama-popup.png" alt="Semua Menu 25 Fitur Lengkap" width="180" /> | <img src="docs/screenshots/08-akun-settings.png" alt="Halaman Settings Tanpa Tombol Ganda" width="180" /> |

---

## Panduan Fitur per Tab Navigasi

NASHIRA disusun atas **5 tab utama** adaptif (kapsul navigasi bawah pada ponsel, bilah samping pada tablet/desktop):

### 1. Tab `Beranda` — Dasbor Ibadah & Akses Cepat

| Fitur Utama | Keterangan |
| --- | --- |
| **Header Sapaan & Ikon Peluncur** | Ikon resmi **NASHIRA** dinamis di pojok kiri atas mengikuti palet tema aktif, sapaan *Assalamu’alaikum*, tagline **Your Islamic Companion**, serta ikon suasana langit real-time (*Fajar, Pagi, Siang, Ashar, Senja, Malam*). |
| **Kartu Jadwal Sholat & Cuaca Real-Time** | Waktu sholat Kemenag RI (120+ kota/kabupaten & GPS akurat), jam lokal ringkas + pintasan **Kompas Kiblat**, hitung mundur waktu berikutnya, tombol **Adzan** & **Widget (`2×1` / `4×1` / `4×2`)**, tanggal **Masehi & Hijriah**, serta animasi siluet masjid + cuaca aktif (*cerah, berawan, hujan, petir, kabut*). |
| **Menu Utama 3×3 Interaktif** | 9 pintasan utama (*Al-Qur’an, Surat Yasin, Tahlil, Dzikir & Doa, Wirid, Shalawat, Maulid, Zakat, Kalender*) dilengkapi mode **`Atur`** (*wiggle* & *drag-drop* 4 arah + popup blur **`+ Tambah Menu`**) serta **`Semua Menu`** (25 fitur). |
| **Lanjutkan Bacaan & Aktivitas** | Kartu otomatis untuk melanjutkan posisi bacaan terakhir, jadwal majelis terdekat, dan catatan riwayat ibadah. |

| Widget Sholat (3 Ukuran) | Atur Menu (Wiggle & Drag) | Pusat Notifikasi |
| :---: | :---: | :---: |
| <img src="docs/screenshots/13-prayer-widget-modal.png" alt="Modal Widget Pengingat Sholat 3 Ukuran" width="190" /> | <img src="docs/screenshots/12-menu-utama-edit.png" alt="Mode Atur Menu Utama Wiggle & Drag" width="190" /> | <img src="docs/screenshots/02-notification-center.png" alt="Pusat Notifikasi Waktu Sholat & Wirid" width="190" /> |

---

### 2. Tab `Bacaan` — Pustaka Al-Qur’an, Maulid, 40 Shalawat, Wirid & Tahlil

| Modul Bacaan | Fitur Unggulan |
| --- | --- |
| **Al-Qur’an 30 Juz & Cari Ayat** | 114 Surah, daftar 30 Juz, Urutan Turun wahyu, Surat Pilihan, Terjemah Indonesia/Inggris + Tafsir, serta pencarian frasa atau `surah:ayat`. |
| **12 Qari Murottal Global (Al-Qur’an & Yasin)** | 12 pilihan qari murottal lengkap kontrol kecepatan (`0.5×–1.5×`) khusus pada pembacaan ayat **Al-Qur’an** & **Surah Yasin**. |
| **Maulid & Qasidah** | **7 Kitab Maulid** (*Diba’, Barzanji, Burdah, Simthud Duror, Adhiyaul Lami’, Syarafil Anam, Maulid al-Azab* — **137 bacaan**) lengkap pemilih Fasal cepat & **Qasidah Li Khamsatun**. |
| **Wirid (93) & Doa Harian (180)** | 180 Doa terstruktur (16 kategori + filter kebutuhan) + 93 Wirid (*Wirdul Latif, Ratib al-Haddad/al-Attas, Hizib Nashr/Bahr, Istighotsah, Dalailul Khairat, Manaqib*). |
| **Tahlil 3 Versi & 40 Shalawat** | Versi **Ringkas (7)**, **Lengkap (16)**, dan **Kustom** (*drag-and-drop* susunan + angka **Hitungan** manual + cadangan JSON); serta **40 Shalawat** masyhur + tambah/impor kustom, **Asmaul Husna (99)**, **Naskah Khutbah**, dan **Markah Tersimpan**. |

| Hub Bacaan | 40 Shalawat Nusantara | Tahlil Bersih | Wirid & Doa (180 / 93) |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/04-bacaan-hub.png" alt="Tab Bacaan Hub" width="180" /> | <img src="docs/screenshots/18-shalawat-40.png" alt="Daftar 40 Shalawat Nusantara" width="180" /> | <img src="docs/screenshots/19-tahlil-clean.png" alt="Pembaca Tahlil Bersih" width="180" /> | <img src="docs/screenshots/20-wirid-doa-clean.png" alt="Wirid 93 dan Doa 180" width="180" /> |

---

### 3. Tab `Ibadah` — Jadwal Sholat, Alat Islami Nusantara, Zakat, Waris & Masjid

| Sub-Fitur | Fitur Unggulan |
| --- | --- |
| **Jadwal Sholat & Anti-Double Adzan** | Kalkulasi Kemenag RI (`Fajr 20°`, `Isha 18°`, `+2 menit ihtiyati`) untuk 120+ kota/GPS, pengingat **10 menit sebelum sholat**, audio **Adzan Makkah / Madinah / Mishary** tunggal anti-ganda, notifikasi visual bercuaca real-time, serta pengingat **Wirid Pagi (`06:00`) & Sore (`16:45`)**. |
| **Hitung Selametan (3–1000 Hari)** | Penghitung otomatis hari peringatan tahlil (*Geblag, 3, 7, 40, 100 Hari, Pendhak 1–2, hingga Nyewu 1000 Hari*) lengkap tanggal Masehi, Hijriah, Weton Jawa + Neptu, serta simpan catatan keluarga & salin jadwal. |
| **Daftar Ahli Kubur** | Simpan nama almarhum/almarhumah keluarga (`bin` / `binti`) secara luring dengan pratinjau otomatis lafadz tawassul **Khususon ila ruhi** siap salin & pintasan ke bacaan Tahlil. |
| **Masjid Terdekat** | Pencarian masjid & musholla radius **5 km** dari koordinat GPS/kota aktif beserta jarak, arah mata angin, direktori luring cadangan, serta tautan navigasi peta. |
| **Kompas Kiblat, Tasbih, Tutorial, Zakat & Waris** | Kompas Kiblat, Tasbih Digital, Tutorial Ibadah, Ramadhan, **Kalkulator Zakat (8 jenis termasuk Zakat Tani, Ternak & Emas/Mal)**, **Kalkulator Waris Syafi’i**, serta **Kalender Hijriah & Weton + Neptu Jawa**. |

| Tab Ibadah & Alat Nusantara | Hitung Selametan (3–1000 Hari) | Daftar Ahli Kubur | Masjid Terdekat |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/07-ibadah-hub.png" alt="Tab Ibadah Hub" width="180" /> | <img src="docs/screenshots/21-selametan.png" alt="Kalkulator Selametan 3 sampai 1000 Hari" width="180" /> | <img src="docs/screenshots/22-ahli-kubur.png" alt="Daftar Ahli Kubur dan Khususon" width="180" /> | <img src="docs/screenshots/23-masjid-terdekat.png" alt="Masjid Terdekat 5 km" width="180" /> |

| Kalender Hijriah & Weton Jawa |
| :---: |
| <img src="docs/screenshots/24-kalender-weton.png" alt="Kalender Hijriah dan Weton Neptu Jawa" width="200" /> |

---

### 4. Tab `Komunitas` — Majelis Tahlil & Rotasi Petugas

| Modul Majelis | Fitur Unggulan |
| --- | --- |
| **Workspace Selector Majelis** | Kelola lebih dari satu ruang majelis warga/musala dengan penyimpanan lokal IndexedDB yang terjaga rapi. |
| **Kalender Jadwal Tahlil** | Buat jadwal acara lengkap tanggal, waktu, lokasi, pilihan versi bacaan tahlil (*Ringkas / Lengkap / Kustom*), serta riwayat status *Selesai* atau *Dibatalkan*. |
| **Regu Petugas & Rotasi 4 Peran** | Pengelolaan daftar petugas dan giliran otomatis yang adil untuk 4 peran (**MC**, **Yasin**, **Tahlil**, **Doa**), fitur **Lewati/Pulihkan Giliran**, serta penunjukan manual dengan alasan (*override*). |

<p align="center">
  <img src="docs/screenshots/14-komunitas-hub.png" alt="Tab Komunitas: Ruang Majelis, Kalender & Rotasi Petugas" width="210" />
</p>

---

### 5. Tab `Akun` — Personalisasi, Widget, Cadangan & Pembaruan APK

| Menu Pengaturan | Keterangan |
| --- | --- |
| **Pengingat & Widget Sholat** | Atur notifikasi Adzan, Wirid Pagi/Sore, pra-sholat 10 menit, dan **Widget Pengingat Sholat (`2×1`, `4×1`, `4×2`)** untuk Beranda maupun layar utama Android. |
| **9 Palet Tema & 12 Bahasa** | 9 tema Android 17 Material You (*Nashira Green, Mint Lavender, Samudra Blue, Lavender Violet, Lime Citrus, Krem Hangat, Terracotta Coral, Rose Quartz, Slate Monochrome*) + mode *Terang / Gelap / Sistem*, serta 12 bahasa aktif (`ID, EN, MS, JV, SU, MA, MI, BJ, BA, BT, SA, BU`). |
| **Cadangan & Pulihkan JSON** | Ekspor cadangan penuh (`officers, schedules, rotationQueues, history, bookmarks, preferences`) dan impor dengan dialog pilih **Gabungkan (Merge)** atau **Timpa Semua (Replace)**. |
| **Tentang Aplikasi & Updater APK** | Pemeriksaan rilis GitHub otomatis (`v*` APK), pengunduhan APK di dalam aplikasi Android dengan bilah progres Android 17, dan auto-hide kartu pemasangan PWA ketika sudah terpasang. |

| 9 Palet Tema Material You | Tentang & Updater APK |
| :---: | :---: |
| <img src="docs/screenshots/10-theme-palettes.png" alt="9 Palet Tema Material You" width="190" /> | <img src="docs/screenshots/09-about-updater.png" alt="Tentang NASHIRA & Updater APK" width="190" /> |

---

## Teknologi & Arsitektur

| Area | Teknologi |
| --- | --- |
| Antarmuka | React 19, TypeScript, Tailwind CSS v4 |
| Build dan pengembangan | Vite 8 |
| PWA | `vite-plugin-pwa`, Service Worker, Web App Manifest |
| Android | Capacitor (`id.nashira.tahlil.fsw`), AppWidgets (`2×1`, `4×1`, `4×2`), AlarmManager & NotificationChannels |
| Perhitungan sholat | Adhan (`Fajr 20°`, `Isha 18°`, `+2m ihtiyati`) |
| Penyimpanan web | `localStorage`, `IndexedDB`, Cache API |
| Animasi dan ikon | Motion, Lucide React |
| Pengujian | Node.js test runner (`50` test cases via `tsx`), TypeScript |

Dokumentasi teknis arsitektur: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Struktur Direktori

```text
.
├── .github/workflows/  # Otomasi build APK, cek kualitas kode, dan pemindaian secret
├── docs/               # Spesifikasi arsitektur, paket ikon peluncur & tangkapan layar
├── public/             # Ikon N-Ribbon safe-zone, aset dinamis tema, notif-scenes/*.png, audio adzan
├── shared/             # Kontrak domain (models.ts), skema JSON & design tokens
├── src/
│   ├── components/     # Adaptive Shell, ContinuousReader, QariAudioBar, PrayerWidgetModal, SplashModal
│   ├── data/           # Korpus Yasin, Tahlil (3 versi), Maulid (7 kitab), 180 Doa, 93 Wirid, 40 Shalawat, Khutbah, Tutorial, 12 Bahasa
│   ├── design-system/  # Mesin tema Android 17 Material You (9 palet)
│   ├── features/       # dashboard/, reading/, worship/, islamic/ (Zakat, Waris, Ramadhan, Kalender Weton, Selametan, Ahli Kubur, Masjid), community/, settings/
│   ├── hooks/          # usePrayerTracker, useApkUpdater, usePWAInstall
│   └── services/       # prayerTimesService, weatherService, prayerNotificationService, prayerWidgetService, recitationPlayer, apkUpdateService, appStorageService
└── tests/              # Suite pengujian otomatis (50 test cases via node:test + tsx)
```

## Menjalankan Secara Lokal & Rilis APK

```bash
npm install
npm test          # Menjalankan seluruh suite pengujian otomatis (50 tests)
npm run lint      # Pemeriksaan tipe TypeScript (tsc --noEmit)
npm run dev       # Menjalankan server pengembangan Vite pada port 3000
npm run build     # Membuat build produksi PWA ke folder dist/
```

Build APK dikelola otomatis melalui GitHub Actions (`.github/workflows/release-apk.yml`):

```bash
git tag v0.1.4-alpha
git push origin v0.1.4-alpha
```

Unduh APK dan lihat catatan versi melalui [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases) dan [CHANGELOG.md](CHANGELOG.md).

## Sumber Konten dan Atribusi

NASHIRA menggunakan atau merujuk layanan, pustaka, dan sumber konten pihak ketiga. Setiap komponen pihak ketiga tetap tunduk pada lisensi, ketentuan penggunaan, dan atribusi pemiliknya. Lisensi NASHIRA tidak mengalihkan hak atas materi pihak ketiga.

Fitur yang mengambil data tambahan dari layanan eksternal (mis. murottal audio streaming atau peta/direktori daring) memerlukan koneksi internet dan ketersediaannya bergantung pada penyedia masing-masing.

## Lisensi dan Hak Cipta

NASHIRA menggunakan lisensi **Proprietary — All Rights Reserved**. Kode sumber, desain, identitas merek, logo, dan aset orisinal proyek ini tidak boleh digunakan ulang, disalin, dimodifikasi, atau didistribusikan tanpa izin tertulis dari pemegang hak.

Lihat [LICENSE](LICENSE) untuk ketentuan lengkap. Lisensi ini tidak menggantikan lisensi komponen pihak ketiga.

## Pemilik dan Tautan

- Pemilik proyek: [itsmefsw](https://itsmefsw-portfolio.ai.studio/)
- Repositori: [itsmeferry/nashira.tahlil](https://github.com/itsmeferry/nashira.tahlil)
- Rilis: [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases)
