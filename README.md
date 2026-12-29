# NASHIRA — Your Islamic Companion

<p align="center">
  <img src="docs/branding/readme/header.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>

<p align="center">
  <strong>Teman ibadah harian Muslim Nusantara dalam satu aplikasi.</strong><br />
  <a href="docs/BRAND.md">Lihat halaman identitas resmi &amp; panduan logo NASHIRA →</a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.4.1-0E7C66?style=for-the-badge" alt="Version 1.4.1" />
  <img src="https://img.shields.io/badge/Platform-Android%20APK%20%7C%20PWA-0F766E?style=for-the-badge" alt="Android APK and PWA" />
  <img src="https://img.shields.io/badge/Design-Material%20You-4A635D?style=for-the-badge" alt="Material You" />
  <img src="https://img.shields.io/badge/Languages-12%20Active-1B6B52?style=for-the-badge" alt="12 Languages Active" />
  <img src="https://img.shields.io/badge/License-Proprietary-6B5B95?style=for-the-badge" alt="Proprietary License" />
</p>

> **Your Islamic Companion**
>
> *Teman ibadah harian Muslim Nusantara yang tenang, terarah, dan siap luring (offline-first) — memadukan pustaka bacaan autentik, alat ibadah presisi, sinkronisasi cloud opsional, dan ruang kebersamaan umat dalam satu aplikasi modern.*

## Riwayat Perubahan

Lihat riwayat perubahan lengkap di [CHANGELOG.md](CHANGELOG.md).

---

<p align="center"><img src="docs/branding/readme/features.svg" alt="Fitur utama NASHIRA" width="100%" /></p>

## Fitur Utama Saat Ini (`v1.4.1`)

- **Beranda Hidup & `Nashira Daily`**: Sapaan personal *Assalamu’alaikum*, kartu jadwal sholat Kemenag RI real-time 24 jam + 10 cuaca BMKG yang lebih bersih tanpa duplikasi ikon kiblat, **Stacked Cards `Titip Doa`**, serta **105 kutipan `Nashira Daily`** dengan judul tema dinamis (*Hadits Pilihan*, *Ayat Hari Ini*, *Hikmah Ulama*, *Mutiara Senin*, dll), notifikasi push pukul 07:00, dan **Studio Bagikan Insight PNG** (`9:16`, `4:5`, `1:1`, simpan langsung ke Galeri Android) dengan siluet masjid bertema dinamis.
- **Al-Qur’an 30 Juz, Pustaka Bacaan & Tahlil 3 Versi**: 114 Surah, 30 Juz, pill **Juz Amma**, 9 Surat Pilihan harian, terjemah & tafsir, pencarian `surah:ayat`, 12 qari murottal luring, auto-scroll eksklusif **Al-Qur’an & Yasin**, **7 Kitab Maulid**, **180 Doa**, **93 Wirid**, **40 Shalawat**, **99 Asmaul Husna**, **Naskah Khutbah**, serta **Tahlil 3 Versi** (*Ringkas, Lengkap, Kustom*) lengkap **Auto-Injeksi Ahli Kubur** dan **Mode Sesi Majelis** (`MC → Yasin → Tahlil → Doa`).
- **Komunitas `Ruang Doa` & `Ruang Majelis`**: Feed doa real-time terintegrasi Firestore + cache luring, paginasi 10/halaman, **FAB & modal `Titip Doa`** (kuota 3/hari, sinkron chip **Ahli Kubur**, mode anonim *Hamba Allah*), **10 Emoticon Reaksi 3D Glossy Clay** (bar tekan-tahan ala Facebook + chip Telegram), **19 Stiker Santri 3D Clay** di **Balasan & Doa** (picker 2 tab ala WhatsApp), serta **Ruang Majelis** (jadwal tahlil, rotasi 4 peran petugas, generator undangan).
- **Alat Ibadah & Kalender Nusantara Presisi**: **Kompas Kiblat** dengan *engine* sensor native Android (`TYPE_ROTATION_VECTOR`) & panduan kalibrasi `∞`, **Kalender Hijriah & Jawa 3 Lapisan** (`NU / Kemenag` & `Umm al-Qura`, pasaran Jawa, neptu, *Ayyamul Bidh*), **Hitung Selametan 1–1000 Hari** (sinkron ke Majelis & Kalender HP), **Daftar Ahli Kubur**, **Masjid & Mushola Terdekat** GPS 5 km, **Kalkulator Zakat (8 jenis) & Waris Syafi’i**, **Ramadhan**, **Tasbih Digital**, **Panduan Sholat Wajib & Sunnah**, serta **Widget Sholat `2×1` / `4×1` / `4×2`**.
- **Akun, Keamanan & Personalisasi Material You**: Login opsional **Google** (native Android Play Services) & **Facebook** (Firebase Auth) maupun **Mode Offline**, **`ProfileHeaderPill`** borderless frosted glass di seluruh menu Profil, **Global No-Border System** pure CSS (60/120Hz), Hero Profile Card dengan **repeating NASHIRA brand pattern adaptif warna tema**, redesign **Kelola Profil** 3 tab (**Avatar Santri** | **Bingkai** | **Identitas**) lengkap **6 Avatar Santri & Santriwati 3D Soft Clay** luring (`public/assets/avatars/`), Hero Card terpusat bersih dengan **pill `@username` solid beraksen** & bio singkat italic + **`Acak Bio Islami`**, **6 Bingkai Avatar V2**, field terkunci (*Username / Email Google / Kota GPS*), WhatsApp 8 kode negara auto-format, tombol simpan tunggal di bawah, **Biometric Lock + PIN**, **Mode Tenang**, **Backup JSON / AES-GCM 256-bit**, **10 palet tema Material You** (grid `2×5`, termasuk **`Burgundy`** baru), **`CleanSelectDropdown`** seragam, **12 bahasa aktif**, serta **In-App APK Updater**.

---

<p align="center"><img src="docs/branding/readme/catalog.svg" alt="Menu dan modul NASHIRA" width="100%" /></p>

## Daftar Lengkap Menu Aplikasi

Seluruh fitur NASHIRA dikelompokkan rapi ke dalam **5 tab utama** dan **26 menu terpadu** (diakses lewat **Menu Utama** maupun tombol **Semua Menu**):

| Kelompok | Nama Menu | Fungsi Utama | Akses Cepat |
| --- | --- | --- | --- |
| **Al-Qur’an & Bacaan** | **1. Al-Qur’an & Tafsir** | 114 Surah, 30 Juz, pill **Juz Amma**, 9 Surat Pilihan, Terjemah 6 bahasa & Tafsir, 12 Qari | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **2. Cari Ayat Al-Qur’an** | Pencarian kata/frasa Arab–Indonesia serta lompat `surah:ayat` | `Semua Menu` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **3. Maulid & Qasidah** | 7 Kitab Maulid (*Diba’, Barzanji, Burdah, Simthud Duror*, dll — 137 fasal) & Qasidah | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **4. Dzikir & Doa** | 180 Doa Harian (16 kategori + filter kebutuhan) & dzikir bakda sholat/pagi-sore | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **5. Wirid, Ratib & Hizib** | 93 bacaan (*Wirdul Latif, Ratib al-Haddad/al-Attas, Hizib, Istighotsah, Manaqib*) | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **6. Surat Yasin** | Surah Yasin lengkap (83 ayat), Arab, Latin, terjemah, murottal 12 Qari & auto-scroll | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **7. Tahlil (3 Versi)** | Pilihan versi **Ringkas (7)**, **Lengkap (16)**, & **Kustom** (*drag-drop* + hitungan manual) | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **8. Kumpulan Shalawat** | 40 Shalawat masyhur Nusantara + tambah & impor shalawat kustom | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **9. Asmaul Husna** | 99 nama Allah lengkap makna & keutamaan | `Bacaan` · `Semua Menu` |
| **Al-Qur’an & Bacaan** | **10. Markah Tersimpan** | Daftar ayat, fasal maulid, khutbah & doa favorit | `Bacaan` · `Semua Menu` |
| **Panduan & Syariah** | **11. Panduan Sholat** | Niat lengkap **Sholat Wajib** & **Sunnah** (Sendiri, Imam, Makmum) + glosarium hukum | `Ibadah` · `Semua Menu` |
| **Panduan & Syariah** | **12. Tutorial Ibadah** | Panduan bersuci, shalat, puasa, tata cara kematian & checklist ringkas | `Ibadah` · `Semua Menu` |
| **Panduan & Syariah** | **13. Khutbah** | Naskah Khutbah Jumat, Idul Fitri & Idul Adha + daftar periksa rukun khutbah | `Bacaan` · `Semua Menu` |
| **Panduan & Syariah** | **14. Kalkulator Zakat** | Hitung otomatis 8 jenis zakat (*Tani, Ternak, Emas/Perak, Perdagangan, Profesi*, dll) | `Beranda` · `Ibadah` |
| **Panduan & Syariah** | **15. Zakat & Sedekah** | Rujukan dalil zakat, infaq, sedekah & penjelasan 8 golongan *mustahik* (Asnaf) | `Ibadah` · `Semua Menu` |
| **Panduan & Syariah** | **16. Kalkulator Waris** | Simulasi pembagian waris (*faraid*) Mazhab Syafi’i lengkap *Hajb, ‘Awl, & Radd* | `Ibadah` · `Semua Menu` |
| **Panduan & Syariah** | **17. Ramadhan** | Hitung mundur Ramadhan, Imsakiyah 123 kota/GPS, niat & amalan harian | `Ibadah` · `Semua Menu` |
| **Panduan & Syariah** | **18. Kalender Hijriah & Jawa** | 3 lapisan (*Hijriah, Masehi, Pasaran Jawa*), **Neptu**, `NU/Kemenag` & `Umm al-Qura` | `Beranda` · `Ibadah` |
| **Panduan & Syariah** | **19. Hitung Selametan** | Otomatis 1–1000 Hari (*Geblag* s/d *Nyewu*), sinkron Majelis & Kalender HP | `Ibadah` · `Semua Menu` |
| **Panduan & Syariah** | **20. Daftar Ahli Kubur** | Kelola nama almarhum/almarhumah (`bin/binti`), tawassul *Khususon* & sinkron **Titip Doa** | `Ibadah` · `Semua Menu` |
| **Ibadah, Majelis & Akun** | **21. Jadwal Sholat & Sunnah** | Waktu Fardhu Kemenag RI (123 kota/GPS), **Tahajud & Dhuha**, Adzan anti-ganda | `Ibadah` · `Semua Menu` |
| **Ibadah, Majelis & Akun** | **22. Masjid & Mushola Terdekat** | Pencarian radius **5 km** (Overpass + Photon) dengan lencana jenis & pin peta presisi | `Ibadah` · `Semua Menu` |
| **Ibadah, Majelis & Akun** | **23. Kompas Kiblat** | Penunjuk arah Ka’bah sensor native Android, peringatan miring & kalibrasi `∞` | `Beranda` · `Ibadah` |
| **Ibadah, Majelis & Akun** | **24. Tasbih Digital** | Penghitung dzikir target (`33×, 99×, 100×, ∞`) dengan umpan balik getar eksklusif | `Ibadah` · `Semua Menu` |
| **Ibadah, Majelis & Akun** | **25. Widget Pengingat Sholat** | Widget **`2×1`**, **`4×1`**, **`4×2`** statis ringan berlatar masjid 24 jam & 10 cuaca BMKG | `Beranda` · `Akun` |
| **Ibadah, Majelis & Akun** | **26. Komunitas & Profil** | **Ruang Doa** + **Ruang Majelis** (rotasi 4 peran), Profil Terverifikasi, Keamanan, Backup & Updater APK | `Komunitas` · `Profil` |

---

<p align="center"><img src="docs/branding/readme/gallery.svg" alt="Galeri aplikasi NASHIRA" width="100%" /></p>

## Galeri Screenshot

| Beranda Pagi Cerah | Beranda Sore Berawan | Semua Menu (26 Fitur) | Widget Sholat (3 Ukuran) | Pusat Notifikasi |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/01-beranda.png" alt="Beranda Pagi Cerah" width="160" /> | <img src="docs/screenshots/26-beranda-sore-berawan.png" alt="Beranda Sore Ashar Berawan" width="160" /> | <img src="docs/screenshots/03-menu-utama-popup.png" alt="Popup Semua Menu 26 Fitur" width="160" /> | <img src="docs/screenshots/13-prayer-widget-modal.png" alt="Modal Widget Pengingat Sholat 3 Ukuran" width="160" /> | <img src="docs/screenshots/02-notification-center.png" alt="Pusat Notifikasi Waktu Sholat & Wirid" width="160" /> |

| Hub Bacaan | 40 Shalawat Nusantara | Tahlil Bersih | Wirid & Doa | Atur Menu |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/04-bacaan-hub.png" alt="Tab Bacaan Hub" width="160" /> | <img src="docs/screenshots/18-shalawat-40.png" alt="Daftar 40 Shalawat Nusantara" width="160" /> | <img src="docs/screenshots/19-tahlil-clean.png" alt="Pembaca Tahlil Bersih" width="160" /> | <img src="docs/screenshots/20-wirid-doa-clean.png" alt="Wirid 93 dan Doa 180" width="160" /> | <img src="docs/screenshots/12-menu-utama-edit.png" alt="Mode Atur Menu Utama Wiggle & Drag" width="160" /> |

| Jadwal + Sholat Sunnah | Pengingat Sunnah | Hitung Selametan | Daftar Ahli Kubur | Masjid Terdekat |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/07-ibadah-hub.png" alt="Jadwal Sholat Fardhu dan Sunnah Tahajud Dhuha" width="160" /> | <img src="docs/screenshots/25-pengingat-sunnah.png" alt="Sakelar Sholat Sunnah Tahajud Dhuha" width="160" /> | <img src="docs/screenshots/21-selametan.png" alt="Kalkulator Selametan 3 sampai 1000 Hari" width="160" /> | <img src="docs/screenshots/22-ahli-kubur.png" alt="Daftar Ahli Kubur dan Khususon" width="160" /> | <img src="docs/screenshots/23-masjid-terdekat.png" alt="Masjid Terdekat 5 km" width="160" /> |

| Kalender & Weton | Komunitas & Majelis | 9 Palet Tema Material You | Tentang & Updater APK | Mode Gelap Beranda |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/24-kalender-weton.png" alt="Kalender Hijriah dan Weton Neptu Jawa" width="160" /> | <img src="docs/screenshots/14-komunitas-hub.png" alt="Tab Komunitas: Ruang Majelis, Kalender & Rotasi Petugas" width="160" /> | <img src="docs/screenshots/10-theme-palettes.png" alt="9 Palet Tema Material You" width="160" /> | <img src="docs/screenshots/09-about-updater.png" alt="Tentang NASHIRA & Updater APK" width="160" /> | <img src="docs/screenshots/11-beranda-dark-theme.png" alt="Beranda Mode Gelap" width="160" /> |

---

<p align="center"><img src="docs/branding/readme/technology.svg" alt="Teknologi dan arsitektur NASHIRA" width="100%" /></p>

## Teknologi & Arsitektur

| Area | Teknologi |
| --- | --- |
| Antarmuka | React 19, TypeScript, Tailwind CSS v4 |
| Build & Pengembangan | Vite 8 |
| PWA | `vite-plugin-pwa`, Service Worker, Web App Manifest |
| Android | Capacitor (`com.nashira.fsw`), Material You Dynamic Colors, Edge-to-Edge, `NashiraCompassBridge`, `NashiraGoogleAuthBridge`, `NashiraBiometricBridge`, `NashiraUpdaterBridge`, `FusedLocation`, AppWidgets (`2×1`, `4×1`, `4×2`), `AlarmManager` & `NotificationChannels` |
| Backend / Cloud Opsional | Firebase Authentication (Google, Facebook, Email) & Cloud Firestore (`firestore.rules`, `firebase-blueprint.json`) |
| Perhitungan Sholat | Adhan (`Fajr 20°`, `Isha 18°`, `+2m ihtiyati`, `SunnahTimes`) |
| Penyimpanan Web | `localStorage`, `IndexedDB`, Cache API |
| Animasi & Ikon | Motion, Lucide React |
| Pengujian | Node.js test runner (`145+` test cases via `tsx`), TypeScript |

Dokumentasi terkait:
- Peta jalan & status fase: [docs/ROADMAP.md](docs/ROADMAP.md)
- Kebijakan versi & SemVer: [docs/VERSIONING.md](docs/VERSIONING.md)
- Arsitektur teknis: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md)
- Riwayat perubahan lengkap: [CHANGELOG.md](CHANGELOG.md)

---

<p align="center"><img src="docs/branding/readme/structure.svg" alt="Struktur repository NASHIRA" width="100%" /></p>

## Struktur Direktori

```text
.
├── .github/workflows/      # Otomasi build APK, cek CI (test/typecheck/build), dan pemindaian secret
├── content/                # Templat konten dasar tervalidasi skema
├── docs/                   # Arsitektur, roadmap, kebijakan versi, desain, screenshot & archive/
│   ├── archive/            # Arsip laporan & audit fase awal (Phase 00 – Phase 01.01)
│   └── screenshots/        # Galeri tangkapan layar antarmuka
├── public/                 # Ikon, backdrops 24 jam, aset stiker Santri, emoticon 3D, bingkai avatar V2 & siluet masjid
├── shared/                 # Kontrak domain (models.ts), skema JSON & design tokens
├── src/
│   ├── components/         # Shell adaptif, ContinuousReader, InsightShareStudioModal, CleanSelectDropdown, GlobalToast, BiometricLockGate, dll.
│   ├── data/               # Korpus bacaan, stiker, emoticon, 105 kutipan harian, doa seed & kamus 12 bahasa
│   ├── design-system/      # Mesin tema Android 17 Material You (9 palet + bridge dinamis wallpaper)
│   ├── features/           # dashboard/, reading/, worship/, islamic/, community/ (Ruang Doa & Majelis), settings/ (Profil & Keamanan)
│   ├── hooks/              # Hooks tracker sholat, updater APK, PWA install, mode tenang & gestur tab
│   └── services/           # Firebase, auth, prayerRoom, hijriCalendar, qiblaCompassEngine, biometric, cryptoBackup, widget, notifikasi, dll.
├── tests/                  # Suite pengujian otomatis (145+ test cases via node:test + tsx)
├── CHANGELOG.md            # Riwayat versi lengkap dari awal hingga v1.1.5
├── firebase-blueprint.json # Cetak biru skema koleksi Firestore
├── firestore.rules         # Aturan keamanan Cloud Firestore
├── LICENSE                 # Lisensi Proprietary — All Rights Reserved
├── package.json            # Konfigurasi paket & skrip npm
└── README.md               # Gambaran umum produk (berkas ini)
```

---

<p align="center"><img src="docs/branding/readme/development.svg" alt="Pengembangan dan rilis NASHIRA" width="100%" /></p>

## Menjalankan Secara Lokal, Build & Kontribusi

### Pengembangan Lokal

```bash
npm install
npm test          # Menjalankan seluruh suite pengujian otomatis
npm run lint      # Pemeriksaan tipe TypeScript (tsc --noEmit)
npm run dev       # Menjalankan server pengembangan Vite pada port 3000
npm run build     # Membuat build produksi PWA ke folder dist/
```

### Build & Rilis APK

Build APK Android (`com.nashira.fsw`) dikelola otomatis melalui GitHub Actions (`.github/workflows/release-apk.yml`) setiap kali tag rilis baru didorong:

```bash
# Contoh pembuatan tag rilis baru (jangan buat tag duplikat untuk v1.1.5)
git tag v1.1.6
git push origin v1.1.6
```

### Alur Kontribusi

1. Buat branch baru dari `main` untuk setiap perubahan.
2. Pastikan `npm test`, `npm run lint`, dan `npm run build` lulus tanpa error.
3. Jangan pernah menyimpan atau melakukan commit secret, token GitHub, atau `google-services.json`.
4. Ajukan Pull Request ke `main` dan tunggu seluruh pemeriksaan CI berhasil sebelum *merge*.

Unduh APK terbaru dan pantau rilis stabil di [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

---

<p align="center"><img src="docs/branding/readme/credits.svg" alt="Sumber dan atribusi NASHIRA" width="100%" /></p>

## Sumber Konten, Atribusi & Lisensi

NASHIRA menggunakan atau merujuk layanan, pustaka, dan sumber konten pihak ketiga yang tetap tunduk pada lisensi dan atribusi masing-masing pemiliknya. Fitur berbasis jaringan (seperti sinkronisasi cloud, streaming murottal, dan peta) memerlukan koneksi internet sesuai ketersediaan layanan penyedia.

NASHIRA menggunakan lisensi **Proprietary — All Rights Reserved**. Kode sumber, desain, identitas merek, logo, dan aset orisinal tidak boleh disalin, dimodifikasi, atau didistribusikan ulang tanpa izin tertulis pemegang hak. Lihat [LICENSE](LICENSE) untuk ketentuan lengkap.

## Pemilik & Tautan

- Pemilik proyek: [itsmefsw](https://itsmefsw-portfolio.ai.studio/)
- Repositori: [itsmeferry/nashira.tahlil](https://github.com/itsmeferry/nashira.tahlil)
- Rilis: [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases)
