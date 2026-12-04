# NASHIRA — Your Tahlil Companion

<p align="center">
  <img src="public/nashira-icon-transparent.png" alt="Logo Resmi NASHIRA" width="112" />
</p>

<p align="center">
  <strong>Teman Ibadah Harian &amp; Pendamping Majelis Tahlil Warga dalam Satu Aplikasi Android 17 Material You</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-0.0.10--beta-0E7C66?style=for-the-badge" alt="Version 0.0.10-beta" />
  <img src="https://img.shields.io/badge/App%20ID-id.nashira.tahlil.fsw-1B6B52?style=for-the-badge" alt="App ID" />
  <img src="https://img.shields.io/badge/Design-Android%2017%20Material%20You-4A635D?style=for-the-badge" alt="Design" />
  <img src="https://img.shields.io/badge/PWA-Offline%20First-2E6B5C?style=for-the-badge" alt="PWA" />
  <img src="https://img.shields.io/badge/Languages-12%20Active-6B5B95?style=for-the-badge" alt="Languages" />
</p>

> **Your Tahlil Companion**
>
> *Teman digital untuk menemani perjalanan ibadah sehari-hari—mulai dari tahlil, Yasin, shalawat, doa, hingga pengingat sholat dan beragam fitur islami dalam satu aplikasi.*
>
> *(Deskripsi singkat: Teman ibadah dalam satu aplikasi. Menemani setiap langkah, memudahkan setiap amalan.)*

## Dokumentasi Produk & Engineering

Dokumentasi resmi NASHIRA v2.0, Master Builder, riwayat phase, keputusan Owner, ADR, dan spesifikasi UX tersedia di [Master Documentation Index](docs/MASTER/MASTER_INDEX.md). Untuk melanjutkan pekerjaan, baca juga [AI Handover](docs/MASTER/AI_HANDOVER.md) dan [Owner Decision Register](docs/GOVERNANCE/OWNER_DECISION_REGISTER.md).

<p align="center">
  <img src="public/nashira-icon-preview.png" alt="Paket Ikon Peluncur Resmi NASHIRA" width="680" />
</p>

---

## Galeri Layar, Menu & Fitur Utama (`v0.0.7-beta`)

Seluruh tangkapan layar di bawah diambil langsung dari aplikasi **NASHIRA v0.0.7-beta** pada tampilan ponsel Android 17:

<table>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/00-splash.png" alt="Splash Screen NASHIRA" width="230" /><br />
      <strong>1. Splash &amp; Onboarding</strong><br />
      <sub>Layar pembuka gradien zamrud, logo transparan resmi, tagline &amp; pengenalan 12 bahasa.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/01-beranda.png" alt="Beranda & Jadwal Sholat Kemenag RI" width="230" /><br />
      <strong>2. Beranda &amp; Jam Ekspresif</strong><br />
      <sub>Kalender Masehi·Jawa·Hijriyah, jadwal sholat Kemenag RI berbasis GPS/manual, jam ekspresif Android 17 &amp; hitung mundur bebas kedipan.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/02-notification-center.png" alt="Pusat Notifikasi Android 17" width="230" /><br />
      <strong>3. Laci Notifikasi Atmosferik</strong><br />
      <sub>Kartu pengingat sholat bergambar suasana langit &amp; masjid real-time, expand/collapse, serta tombol <em>Pengaturan notifikasi</em> &amp; <em>Hapus</em> permanen.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/03-reader-yasin.png" alt="Pembaca Surah Yasin Bersih" width="230" /><br />
      <strong>4. Pembaca Bersih &amp; Audio Pill</strong><br />
      <sub>Header minimalis (Markah, Daftar Isi, <code>Aa</code>), kartu ayat selang-seling, Arab Utsmani, Latin miring beraksen vertikal, serta <em>Floating Compact Audio Pill</em>.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/04-bacaan-hub.png" alt="Menu Bacaan & Panduan 4 Peran" width="230" /><br />
      <strong>5. Hub Bacaan 4 Peran</strong><br />
      <sub>Akses cepat Pembawa Acara MC (10 tahap), Surah Yasin (83 ayat), Tahlil (12 susunan + dzikir counter), Doa Arwah (7 bagian) &amp; Markah.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/10-shalawat.png" alt="Kumpulan Shalawat Masyhur" width="230" /><br />
      <strong>6. Kumpulan Shalawat (14+)</strong><br />
      <sub>Lencana nomor <em>squircle</em>, cuplikan kaligrafi Arab, pencarian instan, filter kategori, pemutar audio, serta modal <code>+ Tambah</code> &amp; <code>Impor</code>.</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/05-jadwal.png" alt="Kalender Jadwal & Riwayat Tahlil" width="230" /><br />
      <strong>7. Kalender Jadwal &amp; Riwayat</strong><br />
      <sub>Kalender pertemuan bulanan, agenda mendatang, riwayat acara selesai/batal, dan detail kesiapan 4 petugas warga.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/06-petugas.png" alt="Daftar Petugas & Rotasi Adil" width="230" /><br />
      <strong>8. Petugas &amp; Rotasi 4 Antrean</strong><br />
      <sub>Manajemen daftar petugas aktif/nonaktif, antrean giliran per peran (MC, Yasin, Tahlil, Doa), dan penugasan manual.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/11-prefs-autoscroll.png" alt="Preferensi Bacaan & Auto-Scroll" width="230" /><br />
      <strong>9. Preferensi &amp; Auto-Scroll</strong><br />
      <sub>Pengaturan independen ukuran huruf Arab/Latin/Terjemahan, kecepatan murottal, dan sakelar <em>Auto-Scroll Bacaan</em> (<code>0.5x–2x</code>).</sub>
    </td>
  </tr>
  <tr>
    <td align="center" width="33%">
      <img src="docs/screenshots/07-settings.png" alt="Settings Android 17 Material You" width="230" /><br />
      <strong>10. Settings Material You</strong><br />
      <sub>Kartu identitas atas dengan tombol cepat Terang/Gelap dan 6 menu terstruktur yang bersih dan responsif.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/09-theme-palettes.png" alt="9 Palet Tema Android 17" width="230" /><br />
      <strong>11. 9 Palet Tema &amp; Mode Tampilan</strong><br />
      <sub>Segmented pill Terang/Gelap/Sistem serta 9 palet Material You lengkap dengan pratinjau kartu UI mini.</sub>
    </td>
    <td align="center" width="33%">
      <img src="docs/screenshots/08-about-updater.png" alt="Tentang NASHIRA & Update APK" width="230" /><br />
      <strong>12. Tentang &amp; Auto-Update APK</strong><br />
      <sub>Identitas aplikasi, tautan portofolio pemilik, daftar fitur utama, serta pemeriksa &amp; pengunduh rilis APK GitHub dengan bilah progres nyata.</sub>
    </td>
  </tr>
</table>

---

## Ringkasan Fitur Lengkap

- **Beranda Terpadu & Anti-Kedip (`PrayerCountdownTicker`)**:
  - Timer hitung mundur sholat per detik diisolasi ke komponen daun tersendiri sehingga antarmuka **bebas kedipan (*zero flicker*)**, dilengkapi tipografi jam ekspresif `Outfit`, satuan hitung mundur yang mengikuti **12 bahasa** secara penuh (contoh `7 h 17 m 16 s left` / `7 j 17 m 16 d lagi`), strip kalender **Masehi · Pasaran Jawa · Hijriyah**, dan akses cepat **Lanjutkan membaca**.
- **Jadwal Sholat Kemenag RI Akurat GPS & Notifikasi Atmosferik**:
  - Perhitungan astronomis luring (*Fajr 20°, Isha 18°, Syafi'i, ihtiyati +2 mnt*) menggunakan koordinat GPS tepat HP (*Capacitor Geolocation* + reverse geocoding kecamatan/kota Indonesia) serta basis data **120+ kota/kabupaten (`WIB/WITA/WIT`)**.
  - Pengingat 5 waktu (**Tepat Waktu**, **5 Mnt**, **10 Mnt Sebelum**), **Suara Adzan otomatis autentik (Default ON)** sesuai pilihan *Adzan Makkah*, *Adzan Madinah*, dan *Adzan Mishary*, serta kartu notifikasi yang bisa **digeser (*swipe* kiri/kanan)** untuk dihapus 1 per 1.
- **Pembaca Bersih Modern, Auto-Scroll & Auto Baca + Qira'ah (`ContinuousReader`)**:
  - Header bersih hanya menampilkan tombol kembali (`←`), judul + subjudul singkat, dan 3 tombol ringkas (**Markah**, **Daftar Isi**, **`Aa`**), tanpa bar kontrol menumpuk.
  - **Auto-Scroll Bacaan**: Diatur dari Settings (`0.5x–2x`), otomatis mulai menggulir ke bawah pada sentuhan gulir pertama pembaca (*MC, Yasin, Tahlil, Doa, Shalawat*) dan jeda lembut saat disentuh.
  - **Auto Baca dengan Pilihan 7 Qira’ah / Qari & Subtitle Sinkron**: Mendukung pilihan 7 Qari (*Mishary Alafasy, Al-Husary, Al-Husary Mujawwad, Al-Minshawi, Maher Al-Muaiqly, Al-Hudhaify, Ahmed Al-Ajmy*) untuk Surah Yasin (83 ayat) & bacaan Al-Qur'an Tahlil, lengkap dengan **Floating Synchronized Subtitle Bar** Arab, Latin, dan terjemahan.
  - **Navigasi Back Android & Onboarding 1×**: Onboarding hanya tampil saat pemasangan perdana (`localStorage`), dan tombol *Back* menutup modal/sub-halaman secara bertahap sebelum keluar dengan konfirmasi 2 ketukan.
- **Korpus Lengkap, Slider Android 17 & Update APK Langsung di Aplikasi**:
  - **Pembawa Acara / MC (`10 tahap`)**, **Surah Yasin (`83 ayat utuh`)**, **Tahlil (`12 susunan`)**, **Doa Arwah (`7 rangkaian`)**, dan **14+ Shalawat Masyhur** yang bisa ditambah kustom maupun diimpor.
  - Pengaturan huruf menggunakan **Android 17 Expressive Slider**, dan pembaruan APK otomatis mengunduh serta memicu pemasangan langsung di dalam aplikasi Android (`FileProvider` native bridge).

---

## 9 Palet Tema Android 17 Material You

Semua palet mendukung mode **Terang**, **Gelap**, dan **Ikuti Sistem** dengan rasio kontras aksesibilitas WCAG AA ($\ge 4.5:1$):

| # | ID Palet | Nama Tampilan | Karakter Warna |
| --- | --- | --- | --- |
| 1 | `nashira-green` | **Nashira Green (Default)** | Hijau zamrud utama NASHIRA dengan sentuhan hangat klasik |
| 2 | `mint-lavender` | **Mint & Lavender** | Kesegaran hijau mint berpadu aksen lavender lembut Android 17 |
| 3 | `samudra-blue` | **Samudra Blue** | Biru samudra sejuk dan bersih dengan sorotan cyan lembut |
| 4 | `lavender-violet` | **Lavender Violet** | Ungu lavender lembut bergaya Material You pastel modern |
| 5 | `lime-citrus` | **Lime Citrus** | Hijau limau segar dengan aksen emas lembut yang cerah |
| 6 | `krem-hangat` | **Krem Hangat** | Nuansa kertas mushaf krem hangat yang nyaman untuk bacaan lama |
| 7 | `terracotta-coral` | **Terracotta Coral** | Coral terakota hangat yang bersahabat dengan aksen krem lembut |
| 8 | `rose-quartz` | **Rose Quartz** | Merah muda mawar lembut bernuansa elegan dan menenangkan |
| 9 | `slate-monochrome` | **Slate Monochrome** | Abu-abu slate netral minimalis dengan kontras fokus maksimal |

---

## 12 Bahasa Antarmuka Aktif (*Real-Time*)

Perubahan bahasa langsung diterapkan ke seluruh navigasi, Beranda, hitung mundur waktu sholat, Jadwal, Bacaan, Shalawat, Petugas, Pusat Notifikasi, dan Settings (*teks Arab & terjemahan kitab/Al-Qur'an tetap terjaga*):

- **Utama & Internasional**: `ID` Indonesia · `EN` English · `MS` Bahasa Melayu
- **Bahasa Daerah Nusantara**: `JV` Basa Jawa · `SU` Basa Sunda · `MA` Basa Madura · `MI` Baso Minangkabau · `BJ` Bahasa Banjar · `BA` Basa Bali · `BT` Hata Batak · `SA` Basa Sasak · `BU` Basa Ugi (Bugis)

---

## Identitas & Struktur Proyek

| Atribut | Keterangan |
| --- | --- |
| Nama Aplikasi | **NASHIRA** (`Your Tahlil Companion`) |
| Application ID | `id.nashira.tahlil.fsw` |
| Versi Saat Ini | `0.0.8-beta` |
| Pemilik | `itsmefsw` ([Profil Portofolio](https://itsmefsw-portfolio.ai.studio/)) |
| Repositori | https://github.com/itsmeferry/nashira.tahlil |

```text
├── .github/workflows/release-apk.yml   # Otomasi build Web PWA + Capacitor APK & GitHub Release
├── docs/                               # Spesifikasi induk, arsitektur, launcher icons & screenshots/
├── public/                             # Ikon resmi, adegan notifikasi sholat (notif-scenes/), manifest PWA
├── shared/                             # Kontrak domain, JSON Schema & design tokens (9 palet)
├── src/
│   ├── components/                     # Floating Pill Dock, ContinuousReader, PrayerCountdownTicker, NotificationCenter, ApkUpdateModal
│   ├── data/                           # Korpus MC (10), Yasin (83), Tahlil (12), Doa (7), Shalawat (14+), 12 bahasa & 120+ kota RI
│   ├── design-system/                  # Mesin tema Material You & generator variabel CSS
│   ├── features/                       # Beranda, BacaanHub, ShalawatView, JadwalView, PetugasView, Settings/LainnyaView
│   ├── hooks/                          # usePrayerTracker, useApkUpdater
│   └── services/                       # prayerTimesService, prayerNotificationService, recitationPlayer, apkUpdateService
└── tests/                              # Suite pengujian otomatis (node:test via tsx)
```

---

## Menjalankan Secara Lokal, Termux & Build APK

### 1. Pengembangan Lokal (PC / Termux Android)

```bash
npm install
npm test          # Menjalankan seluruh 22 pengujian otomatis
npm run lint      # Pemeriksaan tipe TypeScript (tsc --noEmit)
npm run dev       # Menjalankan server pengembangan Vite di port 3000
npm run build     # Membangun bundel produksi PWA ke folder dist/
```

### 2. Rilis Otomatis APK via GitHub Actions

Alur `.github/workflows/release-apk.yml` memvalidasi kode, membungkus hasil build `dist/` dengan Capacitor Android (`id.nashira.tahlil.fsw`), lalu mengunggah berkas `.apk` secara otomatis setiap kali tag versi dikirim:

```bash
git tag v0.0.8-beta
git push origin v0.0.8-beta
```

Setelah rilis tersedia di GitHub Releases, pengguna dapat memeriksa, mengunduh dengan bilah progres nyata (`0–100%`), dan memasang pembaruan langsung melalui **Settings → Tentang NASHIRA** atau popup otomatis di Beranda.
