# NASHIRA — Your Islamic Companion

<p align="center">
  <img src="public/nashira-icon-transparent.png" alt="Logo Resmi NASHIRA v0.1.2-alpha" width="112" />
</p>

<p align="center">
  <strong>Pendamping Ibadah Harian, Al-Qur’an 30 Juz &amp; Tafsir, Wirid &amp; Doa, Tahlil 3 Versi, Widget Jadwal Sholat &amp; Majelis Warga dalam Desain Android 17 Material You</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-0.1.2--alpha-0E7C66?style=for-the-badge" alt="Version 0.1.2-alpha" />
  <img src="https://img.shields.io/badge/App%20ID-id.nashira.tahlil.fsw-1B6B52?style=for-the-badge" alt="App ID" />
  <img src="https://img.shields.io/badge/Platform-Android%20APK%20%26%20PWA-0F766E?style=for-the-badge" alt="Platform Android APK & PWA" />
  <img src="https://img.shields.io/badge/Design-Android%2017%20Material%20You-4A635D?style=for-the-badge" alt="Android 17 Material You" />
  <img src="https://img.shields.io/badge/Languages-12%20Active-6B5B95?style=for-the-badge" alt="12 Languages Active" />
</p>

> **Your Islamic Companion**
>
> *Teman ibadah harian Muslim Nusantara yang tenang, terarah, dan siap luring (offline-first)—menggabungkan Al-Qur’an 30 Juz & Tafsir Kemenag RI, 7 Kitab Maulid & Qasidah, Wirid (88) & Doa Harian (180), Tahlil 3 Versi (Ringkas, Lengkap & Kustom), Khutbah, Kalkulator Zakat & Waris Syafi’i, Kalender Hijriah + Pasaran Jawa, Widget Pengingat Sholat 3 Ukuran, serta Pengelola Majelis Tahlil Warga.*

<p align="center">
  <img src="public/nashira-icon-preview.png" alt="Paket Ikon Peluncur Latar Putih Bersih & Splash Screen N-Ribbon NASHIRA v0.1.2-alpha" width="680" />
</p>

---

## Sorotan Pembaruan v0.1.2-alpha

- **Ikon Peluncur Resmi Latar Putih Bersih (`#FFFFFF`)**: Seluruh paket `ic_launcher` adaptif (`mdpi`–`xxxhdpi`, Play Store 512 px, PWA maskable, dan `manifest.background_color`) kini menampilkan pita-N hijau zamrud di atas latar putih bersih agar rapi di layar utama ponsel.
- **Auto-Hide Banner Pasang PWA**: Kartu *"Pasang Aplikasi NASHIRA (PWA)"* di tab **Akun → Settings** disembunyikan otomatis saat aplikasi berjalan di **APK Android / WebView** maupun **PWA terpasang (standalone)**, dan hanya tampil saat dibuka melalui browser biasa.
- **Ikon Langit & Latar Masjid Dinamis Real-Time (`Beranda`)**: Lencana cuaca langit Material You di pojok kanan atas (`Pagi`, `Siang`, `Sore`, `Malam`) serta siluet arsitektur masjid di kartu Waktu Sholat menyesuaikan suasana waktu sholat berjalan tanpa menghalangi teks atau bilah hitung mundur.
- **Widget Pengingat Sholat Multi-Ukuran (`2×1`, `4×1`, `4×2`)**: Dapat diatur langsung untuk tampilan kartu sholat di **Beranda** maupun dipasang ke **Layar Utama HP Android** (`AppWidgetProvider` native) lengkap dengan 3 tema suasana (*Suasana Waktu*, *Material You*, *Gelap Elegan*).

---

## Panduan Fitur per Tab Navigasi

NASHIRA disusun atas **5 tab utama** adaptif (kapsul navigasi bawah pada ponsel, bilah samping pada tablet/desktop):

### 1. Tab `Beranda` — Dasbor Ibadah & Akses Cepat

| Fitur Utama | Keterangan |
| --- | --- |
| **Header Sapaan & Ikon Langit** | Logo **NASHIRA** dinamis mengikuti tema aktif, sapaan *Assalamu’alaikum*, tagline **Your Islamic Companion**, serta ikon suasana langit real-time (*Fajar, Pagi, Siang, Ashar, Senja, Malam*). |
| **Kartu Jadwal Sholat & Widget** | Waktu sholat Kemenag RI (120+ kota/kabupaten & GPS akurat), jam lokal detik-nyata, hitung mundur waktu berikutnya, pintasan **Kompas Kiblat**, tombol **Adzan**, pemilih **Widget (`2×1` / `4×1` / `4×2`)**, serta tanggal **Masehi & Hijriah**. |
| **Menu Utama 3×3 Interaktif** | 9 pintasan utama (*Al-Qur’an, Surat Yasin, Tahlil, Dzikir & Doa, Wirid, Shalawat, Maulid, Zakat, Kalender*) dilengkapi mode **`Atur`** (animasi *wiggle* & *drag-and-drop* 4 arah + popup blur **`+ Tambah Menu`**) serta **`Semua Menu`** (22 fitur). |
| **Lanjutkan Bacaan & Aktivitas** | Kartu otomatis untuk melanjutkan posisi bacaan terakhir (Qur’an, Yasin, Tahlil, Doa, MC), jadwal majelis terdekat, dan catatan riwayat ibadah. |

| Beranda (Terang) | Beranda (Gelap Dinamis) | Widget Sholat (3 Ukuran) | Atur Menu (Wiggle & Drag) |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/01-beranda.png" alt="Tab Beranda Terang v0.1.2-alpha" width="190" /> | <img src="docs/screenshots/11-beranda-dark-theme.png" alt="Tab Beranda Tema Gelap Samudra" width="190" /> | <img src="docs/screenshots/13-prayer-widget-modal.png" alt="Modal Widget Pengingat Sholat 3 Ukuran" width="190" /> | <img src="docs/screenshots/12-menu-utama-edit.png" alt="Mode Atur Menu Utama Wiggle & Drag" width="190" /> |

| Popup Menu Tersedia (Blur) | Pusat Notifikasi |
| :---: | :---: |
| <img src="docs/screenshots/03-menu-utama-popup.png" alt="Popup Menu Tersedia dengan Backdrop Blur" width="190" /> | <img src="docs/screenshots/02-notification-center.png" alt="Pusat Notifikasi Waktu Sholat & Wirid" width="190" /> |

---

### 2. Tab `Bacaan` — Pustaka Al-Qur’an, Maulid, Wirid, Doa & Tahlil

| Modul Bacaan | Fitur Unggulan |
| --- | --- |
| **Al-Qur’an 30 Juz & Cari Ayat** | 114 Surah, daftar 30 Juz, Urutan Turun wahyu, Surat Pilihan, Terjemah Indonesia/Inggris + Tafsir Kemenag (Tahlili & Wajiz), serta pencarian frasa atau `surah:ayat`. |
| **12 Qari Murottal Global** | 12 pilihan qari (*Mishary Alafasy, Al-Husary, Al-Husary Mujawwad, Al-Minshawi, Abdul Basit, Maher Al-Muaiqly, Al-Hudhaify, Al-Ajmy, Hani ar-Rifa’i, Sa’ud asy-Syuraim, Abdullah al-Juhani, Ali Jaber, Muammar ZA*) lengkap kontrol kecepatan (`0.5×–1.5×`) & sorotan kata sinkron tanpa suara AI robotik. |
| **Maulid & Qasidah** | **7 Kitab Maulid** (*Diba’, Barzanji, Burdah, Simthud Duror, Adhiyaul Lami’, Syarafil Anam, Maulid al-Azab* — **137 bacaan**) lengkap pemilih Fasal cepat & **Qasidah Li Khamsatun**. |
| **Wirid (88) & Doa Harian (180)** | 180 Doa terstruktur (16 kategori + filter kebutuhan + *Sumber & Keterangan*) + 88 Wirid (*Wirdul Latif, Ratib al-Haddad/al-Attas, Hizib Nashr/Bahr, Istighotsah, Dalailul Khairat, Manaqib*). |
| **Tahlil 3 Versi & Shalawat (35)** | Versi **Ringkas (7)**, **Lengkap (16, termasuk *Ya Allah Biha Ya Allah Bihusnil-Khatimah*)**, dan **Kustom** (*drag-and-drop* susunan + angka **Hitungan** manual + cadangan JSON); serta 35 Shalawat masyhur + tambah/impor kustom, **Asmaul Husna (99)**, **Naskah Khutbah**, dan **Markah Tersimpan**. |

| Hub Bacaan | Pembaca Surah Yasin | Tahlil Kustom (Susun Urutan) |
| :---: | :---: | :---: |
| <img src="docs/screenshots/04-bacaan-hub.png" alt="Tab Bacaan Hub" width="190" /> | <img src="docs/screenshots/05-reader-yasin.png" alt="Pembaca Surah Yasin & Kapsul Audio" width="190" /> | <img src="docs/screenshots/06-tahlil-custom.png" alt="Builder Tahlil Kustom" width="190" /> |

---

### 3. Tab `Ibadah` — Jadwal Sholat, Kiblat, Zakat, Waris & Kalender Hijriah

| Sub-Fitur | Fitur Unggulan |
| --- | --- |
| **Jadwal Sholat & Pengingat** | Kalkulasi Kemenag RI (`Fajr 20°`, `Isha 18°`, `+2 menit ihtiyati`) untuk 120+ kota/GPS, pengingat **10 menit sebelum sholat**, audio **Adzan Makkah / Madinah / Mishary** luring, dan notifikasi rutin **Wirid Pagi (`06:00`) & Sore (`16:45`)** dengan *deep-link* langsung ke halaman doa. |
| **Kompas Kiblat & Tasbih Digital** | Kompas arah kiblat berbasis trigonometri sferis + kalibrasi; serta penghitung dzikir target `33×`, `99×`, `100×`, `∞` lengkap getar sentuh. |
| **Tutorial Ibadah & Ramadhan** | Panduan *Bersuci, Shalat, Puasa, Tata Cara Kematian, & Zakat* berchecklist, serta hitung mundur Ramadhan/Syawal & tabel Imsakiyah per kota. |
| **Kalkulator Zakat (8) & Waris Syafi’i** | Kalkulator zakat *Perdagangan, Pertanian (10%/5%), Emas & Perak, Peternakan, Tambak, Perusahaan, Profesi, Properti* + 8 Asnaf; serta kalkulator faraid Mazhab Syafi’i (*Ashabul Furudh, Mahjub, Ashabah, ‘Awl, Radd*). |
| **Kalender Hijriah & Pasaran Jawa** | Konverter tanggal **Masehi ↔ Hijriah**, **Pasaran Jawa** (*Legi, Pahing, Pon, Wage, Kliwon*), penanda puasa sunnah, dan catatan hari besar. |

<p align="center">
  <img src="docs/screenshots/07-ibadah-hub.png" alt="Tab Ibadah Hub: Jadwal, Kiblat, Tasbih, Zakat, Waris, Kalender" width="210" />
</p>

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

| Pengaturan Akun (APK Mode) | 9 Palet Tema Material You | Tentang & Updater APK |
| :---: | :---: | :---: |
| <img src="docs/screenshots/08-akun-settings.png" alt="Tab Akun Tanpa Banner PWA saat Terpasang" width="190" /> | <img src="docs/screenshots/10-theme-palettes.png" alt="9 Palet Tema Material You" width="190" /> | <img src="docs/screenshots/09-about-updater.png" alt="Tentang NASHIRA & Updater APK v0.1.2-alpha" width="190" /> |

---

## Ringkasan Fitur Unggulan & Keamanan Sistem

- **Navigasi Tombol/Gestur Back Aman**: Tumpukan Back bertingkat (`App.tsx` + `OnBackPressedCallback` Android) menutup modal/menu aktif lalu mundur ke Beranda dan meminta ketuk 2× sebelum keluar aplikasi.
- **Notifikasi Visual Identik (`BigPictureStyle`)**: Notifikasi sistem HP Android, Web Push/PWA, dan Pusat Notifikasi menampilkan adegan suasana waktu sholat yang seragam (`notif-scenes/*.png`).
- **Offline-First Storage**: Seluruh preferensi, markah, jadwal, riwayat, dan korpus bacaan disimpan di `localStorage` + `IndexedDB` (`nashira_local_db`) serta ter-*precache* oleh Service Worker PWA.
- **Batasan Cakupan Terkurasi**: Sengaja menjaga aplikasi bebas iklan, login/cloud wajib, pembayaran daring, maupun konten luar yang tidak terverifikasi.

---

## Identitas & Struktur Proyek

| Atribut | Keterangan |
| --- | --- |
| Aplikasi | **NASHIRA** (`Your Islamic Companion`) |
| Application ID | `id.nashira.tahlil.fsw` |
| Versi Terbaru | `0.1.2-alpha` |
| Pemilik | `itsmefsw` ([Profil Portofolio](https://itsmefsw-portfolio.ai.studio/)) |
| Repositori | https://github.com/itsmeferry/nashira.tahlil |

```text
├── .github/workflows/
│   ├── release-apk.yml                 # Build Web PWA + Capacitor Android + Widget & APK GitHub Release
│   ├── npm-quality.yml                 # Cek lint, tes otomatis & build produksi pada PR
│   └── secret-scan.yml                 # Pemindaian keamanan riwayat repositori (Gitleaks)
├── docs/                               # Spesifikasi arsitektur, paket ikon peluncur & tangkapan layar
├── public/                             # Ikon N-Ribbon latar putih, aset dinamis tema, notif-scenes/*.png, audio adzan
├── shared/                             # Kontrak domain (models.ts), JSON Schema & design tokens
├── src/
│   ├── components/                     # Adaptive Shell, ContinuousReader, PrayerWidgetModal, NotificationCenter, SplashModal
│   ├── data/                           # Korpus Yasin, Tahlil (3 versi), Maulid (7 kitab), 180 Doa, 88 Wirid, 35 Shalawat, Khutbah, Tutorial, 12 Bahasa
│   ├── design-system/                  # Mesin tema Android 17 Material You (9 palet)
│   ├── features/                       # dashboard/, reading/, worship/, islamic/, community/, settings/
│   ├── hooks/                          # usePrayerTracker, useApkUpdater, usePWAInstall
│   └── services/                       # prayerTimesService, prayerNotificationService, prayerWidgetService, recitationPlayer, apkUpdateService, appStorageService
└── tests/                              # Suite pengujian otomatis (48 test cases via tsx)
```

---

## Menjalankan Secara Lokal & Rilis APK

```bash
npm install
npm test          # Menjalankan seluruh suite pengujian otomatis (48 tests via node:test + tsx)
npm run lint      # Pemeriksaan tipe TypeScript (tsc --noEmit)
npm run dev       # Menjalankan server pengembangan Vite di http://localhost:3000
npm run build     # Membangun bundel produksi PWA ke folder dist/
```

Untuk merilis APK baru secara otomatis melalui GitHub Actions (`.github/workflows/release-apk.yml`):

```bash
git tag v0.1.2-alpha
git push origin release/v0.1.2-alpha v0.1.2-alpha
```
