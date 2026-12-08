# NASHIRA — Your Islamic Companion

<p align="center">
  <img src="public/nashira-icon-transparent.png" alt="Logo Resmi NASHIRA v0.1.1-alpha" width="112" />
</p>

<p align="center">
  <strong>Pendamping Ibadah Harian, Al-Qur’an, Wirid &amp; Doa, Tahlil 3 Versi, serta Majelis Warga dalam Satu Aplikasi Android 17 Material You</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-0.1.1--alpha-0E7C66?style=for-the-badge" alt="Version 0.1.1-alpha" />
  <img src="https://img.shields.io/badge/App%20ID-id.nashira.tahlil.fsw-1B6B52?style=for-the-badge" alt="App ID" />
  <img src="https://img.shields.io/badge/Design-Android%2017%20Material%20You-4A635D?style=for-the-badge" alt="Design" />
  <img src="https://img.shields.io/badge/PWA-Offline%20First-2E6B5C?style=for-the-badge" alt="PWA" />
  <img src="https://img.shields.io/badge/Languages-12%20Active-6B5B95?style=for-the-badge" alt="Languages" />
</p>

> **Your Islamic Companion**
>
> *Pendamping digital ibadah harian Muslim Indonesia yang lengkap namun tetap ringkas dan fokus—menghadirkan Al-Qur’an 30 Juz & Tafsir, 7 Kitab Maulid & Qasidah, Wirid (88) & Doa (180+), Tahlil 3 Versi (Ringkas, Lengkap & Kustom), Khutbah, Kalkulator Zakat & Waris Syafi’i, Kalender Hijriah Nusantara, serta Jadwal Sholat Kemenag RI.*

<p align="center">
  <img src="public/nashira-icon-preview.png" alt="Paket Ikon Peluncur & Splash N-Ribbon NASHIRA v0.1.1-alpha" width="680" />
</p>

---

## Pembaruan Utama v0.1.1-alpha (UI/UX, Ikon Peluncur Dinamis, Audio Qari Global & Pengingat Pagi/Sore)

- **Header Sapaan Terbuka & Kartu Sholat Dinamis (`BerandaView.tsx`)**: Menghadirkan tajuk sapaan `Assalamu'alaikum,` bergaya terbuka tanpa kotak besar, lencana tagline resmi `"Your Islamic Companion"`, ikon langit pojok kanan atas yang berubah otomatis (*Pagi, Siang, Sore, Malam*), serta latar kartu waktu sholat dinamis lengkap dengan siluet masjid dan kalender Hijriah akurat (`gregorianToHijri`).
- **Logo & Ikon Peluncur Dinamis Mengikuti Tema (`NashiraBrandMark.tsx`, `public/assets/dynamic/`)**: Menampilkan ikon peluncur resmi NASHIRA yang otomatis berubah warna menyesuaikan 9 palet Material You beserta mode Terang/Gelap yang dipilih pengguna, dan turut dikemas untuk build APK + *precache* PWA.
- **Menu Utama Custom Interaktif (Wiggle + Drag 4 Arah + Popup Blur) (`BerandaView.tsx`, `src/index.css`)**: Mode **`Atur`** kini menampilkan animasi *wiggle* lembut pada kartu menu, kartu *drag-follow* mengambang yang bebas dipindah ke atas, bawah, kiri, maupun kanan, tombol hapus cepat `×`, serta popup modal **`Menu Tersedia`** dengan latar belakang *blur* saat mengetuk **`+ Tambah Menu`**.
- **Pengaturan Tentang Ringkas (`LainnyaView.tsx`)**: Merapikan layar *Tentang NASHIRA* dengan menghapus tombol pratinjau pengenalan aplikasi yang berulang serta menjaga tampilan kartu pembaruan APK tetap kontras.
- **Katalog Doa Terpadu (`DzikirDoaView.tsx`)**: Menggabungkan katalog Doa daring terkurasi langsung ke dalam alur menu doa utama (tanpa tombol terpisah).
- **Audio Capsule Ringkas, Sorotan Ayat Sinkron Kecepatan & Bebas Suara AI Robotik (`ContinuousReader.tsx`, `QuranView.tsx`, `recitationPlayer.ts`)**: Menghapus kotak subtitle mengambang yang menghalangi teks, menaikkan posisi bilah audio di atas dock bawah, menyinkronkan sorotan kata di dalam kartu pada kecepatan `0.5×–1.5×`, serta menghapus `speechSynthesis` AI robotik.
- **Pengingat Wirid Pagi/Sore & Pra-Sholat 10 Menit (`prayerNotificationService.ts`, `sw.ts`, `App.tsx`, `release-apk.yml`)**: Menjadwalkan notifikasi rutin Wirid Pagi (`06:00`) dan Wirid Sore (`16:45`) yang langsung membuka halaman Dzikir & Doa sesuai waktunya, serta pengingat terpisah **10 menit sebelum sholat** di aplikasi & HP.
- **Tahlil Kustom Interaktif & Tambahan Doa (`TahlilView.tsx`, `tahlilVersions.ts`, `ApkUpdateModal.tsx`)**: Menambahkan doa *Ya Allah Biha Ya Allah Biha, Ya Allah Bihusnil-Khatimah* pada bacaan Tahlil, serta memperbaiki *drag-and-drop* urutan bacaan dan input angka **Hitungan** manual pada Tahlil Kustom.

---

## Galeri Tampilan Aplikasi (`v0.1.1-alpha`)

| Beranda (Terang) | Beranda (Tema Gelap Dinamis) | Atur Menu (Wiggle & Drag) | Popup Menu Tersedia |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/01-beranda.png" alt="Beranda Terang v0.1.1-alpha" width="190" /> | <img src="docs/screenshots/11-beranda-dark-theme.png" alt="Beranda Tema Gelap Samudra Blue" width="190" /> | <img src="docs/screenshots/12-menu-utama-edit.png" alt="Mode Atur Menu Utama Wiggle" width="190" /> | <img src="docs/screenshots/03-menu-utama-popup.png" alt="Popup Menu Tersedia Blur" width="190" /> |

| Pusat Notifikasi | Hub Bacaan | Pembaca Surah Yasin | Tahlil Kustom |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/02-notification-center.png" alt="Pusat Notifikasi" width="190" /> | <img src="docs/screenshots/04-bacaan-hub.png" alt="Hub Bacaan" width="190" /> | <img src="docs/screenshots/05-reader-yasin.png" alt="Pembaca Yasin" width="190" /> | <img src="docs/screenshots/06-tahlil-custom.png" alt="Tahlil Kustom" width="190" /> |

| Hub Ibadah | Pengaturan Akun | 9 Palet Tema Material You | Tentang & Updater APK |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/07-ibadah-hub.png" alt="Hub Ibadah" width="190" /> | <img src="docs/screenshots/08-akun-settings.png" alt="Pengaturan Akun" width="190" /> | <img src="docs/screenshots/10-theme-palettes.png" alt="9 Palet Tema" width="190" /> | <img src="docs/screenshots/09-about-updater.png" alt="Tentang NASHIRA" width="190" /> |

---

## Fitur Utama v0.1.0-alpha (Baseline Produksi)

### 1. Paket Ikon Peluncur & Splash Screen N-Ribbon 3D
- **Ikon Peluncur Resmi (`N-Ribbon`)**: Menggunakan paket aset `nashira-assets` (*adaptive icon foreground/background/monochrome*, mipmap `mdpi`–`xxxhdpi`, Play Store 512px, serta ikon transparan di dalam aplikasi).
- **Splash Screen Kamera 3D**: Animasi *3D camera-emerge* dengan logo N-ribbon, judul **NASHIRA**, dan tagline **Your Islamic Companion**.

### 2. Perbaikan Bug Kritis & Sinkronisasi Sistem
- **Navigasi Tombol/Gestur Back Anti-Keluar Mendadak (`App.tsx`, `MainActivity.java`)**: Tumpukan Back LIFO menangani modal/drawer terlebih dahulu, mundur dari sub-halaman pembaca/menu ke parent tab, lalu ke **Beranda**, dan menampilkan konfirmasi *“Tekan kembali sekali lagi untuk keluar”* pada root Beranda.
- **Kesamaan Visual Notifikasi Adzan (`BigPictureStyle` & `notif-scenes/*.png`)**: Kartu pengingat di dalam aplikasi, Pusat Notifikasi, Web Push/PWA, dan notifikasi native Android kini menampilkan gambar suasana langit & masjid yang sama persis (`subuh.png`, `dzuhur.png`, `ashar.png`, `maghrib.png`, `isya.png`).
- **Sinkronisasi Wilayah Bawaan (`Jakarta Pusat`)**: `Beranda`, `Ibadah > Jadwal`, dan `Akun > Pengingat` seragam menampilkan **Jakarta Pusat (Manual)** saat awal pemasangan, dan dapat diubah kapan saja via GPS atau pemilih 120+ kota/kabupaten Indonesia.
- **Rilis Produksi Penuh**: Menghapus seluruh penanda dan mode pratinjau demo dari pengalaman utama pengguna.

### 3. Fitur Baru Islami Terintegrasi (`Bacaan` & `Ibadah`)
- **Al-Qur’an 30 Juz Lengkap + Tafsir + Cari Ayat (`QuranView.tsx`, `CariAyatView.tsx`)**:
  - Daftar **Surah (114)**, **Juz (30)**, **Urutan Turun**, dan **Surat Pilihan** (*Yasin, Al-Waqi'ah, Al-Mulk, Al-Kahfi, Ar-Rahman, Al-Insyirah*).
  - **Mode Terjemahan & Tafsir** (Indonesia `equran.id`, Tafsir Tahlili/Wajiz Kemenag, dan dukungan Inggris `quran.com`).
  - **12 Qari Murottal**: 7 qari bawaan + **5 qari tambahan** (*Hani ar-Rifa'i, Sa'ud asy-Syuraim, Abdullah al-Juhani, Ali Jaber, Muammar ZA*) dengan pemutaran berkelanjutan & kontrol kecepatan.
  - **Cari Ayat Al-Qur’an**: Pencarian kata kunci terjemahan maupun nomor surah/ayat (`2:255`) beserta chip cepat.
- **Maulid & Qasidah (`MaulidView.tsx`, `maulidData.ts`)**:
  - **7 Kitab Maulid (137 bacaan)** (*Maulid Diba', Maulid Barzanji, Qasidah Burdah, Simthud Duror, Adhiyaul Lami', Syarafil Anam, Maulid al-Azab*) lengkap dengan pemilih Fasal cepat, serta **Qasidah Li Khamsatun Uthfii Biha**.
- **Wirid & Doa Diperluas (`DzikirDoaView.tsx`, `doaNuData.ts`, `wiridNuData.ts`, `shalawatData.ts`)**:
  - **180 Doa** terstruktur dalam **16 kategori** (termasuk filter kebutuhan harian, pembaca dengan pager `1/N`, *Sumber & Keterangan*, serta `Do'a Selamat`, `Do'a Sapu Jagad`, dan `Doa Husnul Khatimah`).
  - **88 Wirid** dalam **8 kategori** (*Wirdul Latif, 35 Shalawat, Asmaul Husna, Istighotsah, Ratib al-Haddad & al-Attas, Hizib Nashr & Bahr, Dalailul Khairat, Manaqib*), serta kartu Al-Waqi'ah dan Li Khamsatun.
  - **35 Shalawat Masyhur** bawaan (`shl_01`–`shl_35`) dengan fitur tambah/impor kustom.
- **Tahlil 3 Versi + Multi-Template Kustom (`TahlilView.tsx`, `tahlilVersions.ts`)**:
  - **Ringkas (7 bacaan)**, **Lengkap (15 bacaan dengan Tasbih/Tahmid/Takbir terpisah)**, dan **Kustom (Multi-Template)**.
  - Pembangun **Susunan Saya** mendukung *drag-and-drop*, ubah urutan (`↑`/`↓`), pengatur jumlah ulangan (`3×`/`33×`/`100×`), modal **Tambah Bacaan Sendiri**, pencadangan **JSON Lokal**, serta pemilihan **Versi Bacaan Tahlil** saat membuat **Jadwal Tahlil** di Komunitas.
- **Naskah Khutbah (`KhutbahView.tsx`, `khutbahData.ts`)**:
  - Naskah khutbah *Jumat*, *Idul Fitri*, dan *Idul Adha* lengkap dengan tab **Khutbah 1 / Khutbah 2** dan **Checklist Rukun Khutbah**.
- **Tutorial Ibadah (`TutorialIbadahView.tsx`, `tutorialIbadahData.ts`)**:
  - Panduan praktis *Bersuci*, *Shalat*, *Puasa*, *Tata Cara Kematian*, dan *Ringkasan Zakat* lengkap dengan checklist langkah & tautan langsung ke Doa serta Kalkulator Zakat.
- **Kalkulator Zakat (8 Jenis) & Zakat/Sedekah (`ZakatView.tsx`)**:
  - Kalkulator interaktif untuk *Perdagangan, Pertanian (10%/5%), Emas & Perak (harga emas dapat diedit), Peternakan, Tambak, Perusahaan, Profesi, Properti*, riwayat lokal, dan panduan **8 Asnaf Mustahik**.
- **Kalkulator Waris Syafi'i (`WarisView.tsx`)**:
  - Kalkulator Faraid Mazhab Syafi'i (*Ashabul Furudh, Hajb/penghalang, Ashabah 2:1, 'Awl, Radd*) dilengkapi penjelasan logika per ahli waris dan disclaimer konsultasi ahli faraid.
- **Ramadhan (`RamadhanView.tsx`) & Kalender Hijriah Lengkap (`KalenderHijriahView.tsx`)**:
  - Hitung mundur **1 Ramadhan & 1 Syawal**, jadwal imsakiyah sesuai kota aktif, niat/doa Ramadhan, konverter **Masehi ↔ Hijriah**, **Pasaran Jawa** (*Legi, Pahing, Pon, Wage, Kliwon*), penanda puasa sunnah (*Senin-Kamis, Ayyamul Bidh, Tasu'a, Asyura, Arafah*), momen hari besar Islam/NU/Nasional, dan catatan tanggal lokal.

### Batasan Cakupan yang Sengaja Tidak Disertakan (`v0.1.0-alpha`)
Untuk menjaga aplikasi tetap fokus dan terkurasi secara lokal tanpa ketergantungan konten luar yang tidak terverifikasi, fitur berikut **sengaja tidak ditambahkan**:
- `NUpedia` (Kamus istilah), menu terpisah `Video`, `Topik/Artikel`, `Kalam`, panduan lengkap `Haji & Umrah`, panduan `Ziarah`, dan panduan `Qurban`, maupun fitur *login/cloud sync*, iklan, atau pembayaran daring/QRIS.

---

## Arsitektur 5 Navigasi Global & 9 Palet Material You

- **Navigasi Adaptif**: `Beranda`, `Bacaan`, `Ibadah`, `Komunitas` (*Jadwal Tahlil & Regu Petugas + Workspace Selector*), dan `Akun` (*Tema, Preferensi Bacaan, Bahasa, Cadangan JSON, Pengingat & Tentang NASHIRA*).
- **9 Palet Tema Terang/Gelap/Sistem**: `nashira-green`, `mint-lavender`, `samudra-blue`, `lavender-violet`, `lime-citrus`, `krem-hangat`, `terracotta-coral`, `rose-quartz`, dan `slate-monochrome`.
- **12 Bahasa Antarmuka Aktif**: `ID`, `EN`, `MS`, `JV`, `SU`, `MA`, `MI`, `BJ`, `BA`, `BT`, `SA`, `BU`.

---

## Identitas & Struktur Proyek

| Atribut | Keterangan |
| --- | --- |
| Aplikasi | **NASHIRA** (`Your Islamic Companion`) |
| Application ID | `id.nashira.tahlil.fsw` |
| Versi Saat Ini | `0.1.1-alpha` |
| Pemilik | `itsmefsw` ([Profil Portofolio](https://itsmefsw-portfolio.ai.studio/)) |
| Repositori | https://github.com/itsmeferry/nashira.tahlil |

```text
├── .github/workflows/release-apk.yml   # Otomasi build Web PWA + Capacitor APK & GitHub Release
├── docs/                               # Spesifikasi arsitektur, ikon peluncur & tangkapan layar
├── public/                             # Paket ikon N-Ribbon, notif-scenes/*.png, audio adzan & manifest PWA
├── shared/                             # Kontrak domain, JSON Schema & design tokens (9 palet)
├── src/
│   ├── components/                     # Adaptive Shell, ContinuousReader, NotificationCenter, SplashModal
│   ├── data/                           # Korpus Yasin, Tahlil (3 versi), Maulid (7 kitab), 180 Doa, 88 Wirid, 35 Shalawat, Khutbah, Tutorial
│   ├── design-system/                  # Mesin tema Material You & generator variabel CSS
│   ├── features/                       # reading/ (Quran, Maulid, DzikirDoa, Tahlil, Khutbah), islamic/ (Zakat, Waris, Ramadhan, Kalender, Tutorial), worship/, community/, settings/
│   ├── hooks/                          # usePrayerTracker, useApkUpdater
│   └── services/                       # prayerTimesService, prayerNotificationService, recitationPlayer, apkUpdateService, appStorageService
└── tests/                              # Suite pengujian otomatis (node:test via tsx)
```

---

## Menjalankan Secara Lokal & Rilis APK

```bash
npm install
npm test          # Menjalankan seluruh suite pengujian otomatis (node:test via tsx)
npm run lint      # Pemeriksaan tipe TypeScript (tsc --noEmit)
npm run dev       # Menjalankan server pengembangan Vite di port 3000
npm run build     # Membangun bundel produksi PWA ke folder dist/
```

Untuk membangun dan merilis APK otomatis melalui GitHub Actions (`.github/workflows/release-apk.yml`):

```bash
git add .
git commit -m "chore(release): prepare NASHIRA v0.1.1-alpha"
git tag v0.1.1-alpha
git push origin main --tags
```
