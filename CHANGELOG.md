# Changelog NASHIRA

Seluruh perubahan penting pada proyek **NASHIRA** (`com.nashira.fsw`) dicatat dalam berkas ini sesuai kebijakan versi pada `docs/VERSIONING.md`.

## [1.4.1] — 2026-12-28 (Bugfix Badge Burgundy, ProfileHeaderPill Bersih, Kartu Apa yang Baru, Global No-Border & Widget 4×2)

### Fixed & Changed
- **Badge `BARU` Kartu Palet `Burgundy` (`src/features/settings/LainnyaView.tsx`, `src/styles/profile-settings.css`)**:
  - Memindahkan badge **`BARU`** ke dalam baris header flex normal (tanpa `position: absolute` negatif), menghilangkan titik berdenyut di dalam badge, dan menggunakan gradien `linear-gradient(135deg, #F47299, #C2185B)` dengan `box-shadow` lembut.
  - Saat **Burgundy** aktif, tanda centang tidak lagi bertumpuk dengan badge `BARU` (status aktif ditandai oleh tonal `primary-soft` + glow halus).
- **Penghapusan Titik Samping `ProfileHeaderPill` (`src/components/profile/ProfileHeaderPill.tsx`, `src/styles/profile-settings.css`)**:
  - Menghapus elemen `nashira-profile-title-pill-dot` di seluruh menu dan sub-menu **Profil** dengan padding seimbang `0 18px 0 8px` (`height: 38px`, `gap: 9px`, `backdrop-filter: blur(22px)`).
- **Kartu `Apa yang Baru` pada `Pembaruan Aplikasi` (`src/services/apkUpdateService.ts`, `src/features/settings/LainnyaView.tsx`, `public/version.json`)**:
  - Menampilkan ringkasan **`Apa yang Baru (vX.Y.Z)`** bernomor (`1–4`) dalam lingkaran tonal `22×22px` di dalam kartu **Pembaruan Aplikasi** (**Tentang NASHIRA**) meskipun aplikasi sudah versi terbaru atau sedang *offline*.
  - Mendukung pembacaan dinamis field `highlights` dari `public/version.json` / GitHub Releases dengan fallback lokal otomatis.
- **Global No-Border & Penghapusan Garis Pemisah Baris (`src/index.css`, `src/styles/tokens.css`, `src/styles/profile-settings.css`, `src/features/settings/LainnyaView.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/features/reading/BacaanHub.tsx`)**:
  - Menambahkan token `--app-border: transparent`, `--app-border-subtle: transparent`, dan `--card-border: 0px solid transparent` beserta reset pure CSS global tanpa mengganggu `:focus-visible`.
  - Menghapus seluruh `nashira-row-divider` pada menu Profil, sub-menu Profil, dan kartu preferensi bacaan.
- **Poles Widget Sholat Homescreen `4×2` & `4×1` (`.github/workflows/release-apk.yml`)**:
  - Menghapus seluruh `<stroke>` dari drawable widget, menyamakan radius luar `26dp`, pill/tanggal `999dp`, slot tidak aktif `14dp`, dan slot sholat aktif **`16dp`** membulat penuh.
  - Mengganti `setBackgroundColor` (penyebab sudut tajam) pada `NashiraWidgetHelper.java` dengan rendering bitmap rounded-rect anti-alias (`Canvas.drawRoundRect`) di dalam `FrameLayout` + `ImageView` dengan jarak antarslot `3dp` dan warna dinamis seluruh 10 palet termasuk **Burgundy**.
- **Bump Versi (`package.json`, `public/version.json`, `shared/domain/models.ts`, `.github/workflows/release-apk.yml`, `README.md`, `CHANGELOG.md`, `docs/VERSIONING.md`)**: Naik ke **`v1.4.1`** (`versionCode = 104015`).

## [1.4.0] — 2026-12-28 (Global Floating Header Pill, No-Border System, Palet ke-10 Burgundy & Badge BARU)

### Added & Changed
- **Global Floating Title Pill `ProfileHeaderPill` (`src/components/profile/ProfileHeaderPill.tsx`, `src/styles/profile-settings.css`, `src/features/settings/LainnyaView.tsx`, `src/features/settings/ManageProfileView.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/features/reading/BacaanHub.tsx`, `src/components/PrayerWidgetModal.tsx`)**:
  - Satu komponen header bersama bergaya frosted glass borderless (`border: none`, `border-radius: 999px`, tinggi `38px`, `padding: 0 16px 0 10px`, `backdrop-filter: blur(22px)`, bayangan lembut `0 8px 24px rgba(0,0,0,0.22)`).
  - Susunan ikon mini `24×24px` (berwarna aksen `primary`), judul halaman `13.5px` (`700`, single-line ellipsis), dan titik aksen `6×6px` berpendar lembut di atas fade backdrop `104px` + tombol kembali frosted `40×40px`.
  - Diterapkan global pada halaman utama **Profil** dan seluruh sub-menu Profil (**Kelola Profil**, **Jadwal Sholat & Pengingat**, **Layar Utama & Widget**, **Tema & Mode Tampilan**, **Bacaan & Audio**, **Bahasa**, **Keamanan & PIN**, **Cadangan & Data**, **FAQ**, **Kebijakan Privasi**, **Bantuan & Dukungan**, **Masukan**, dan **Tentang NASHIRA**).
- **Global No-Border System Pure CSS (`src/styles/profile-settings.css`, `src/styles/tokens.css`, `src/components/Android17Controls.tsx`, `src/components/shell/BottomNavigationBar.tsx`, `src/components/NashiraShell.tsx`, `src/components/GlobalToast.tsx`, `src/components/profile/UsernamePill.tsx`, `src/components/PWAInstallBanner.tsx`)**:
  - Menghilangkan border luar di seluruh kartu menu, hero card (tetap mempertahankan watermark, bingkai, lencana `Verified`, `@username`, dan lokasi), status pill, switch M3, kartu mode tampilan (`Sistem`/`Terang`/`Gelap`), kartu `Material You Dynamic Color`, kartu palet, bottom nav bar, dan toast global menggunakan pemisahan tonal surface & bayangan halus.
  - Tanpa `backdrop-filter: blur` pada kartu di dalam daftar scroll (`contain: layout style paint`) untuk menjaga performa 60/120Hz.
- **Palet Warna ke-10 `Burgundy` (`shared/design-tokens/tokens.json`, `public/assets/dynamic/palettes.json`, `src/design-system/tokens.ts`, `src/styles/tokens.css`, `src/components/InsightShareStudioModal.tsx`)**:
  - Menambahkan palet **`Burgundy`** (*Wine & Champagne mewah hangat*) lengkap token Light & Dark lolos kontras **WCAG AA** pada tata letak grid **`2×5`**.
  - Memperbarui hitungan dari **9 → 10 Palet** di seluruh antarmuka dan kamus bahasa (`src/data/i18n.ts`, `src/data/languages.ts`).
- **Badge Pill `BARU`**:
  - Menambahkan badge gradient borderless (`linear-gradient(135deg, #F06288, #B8174E)`) dengan titik putih berdenyut `4×4px` pada sudut kanan atas kartu palet **Burgundy** serta pada baris **Tema & Mode Tampilan** di menu Profil (subjudul dinamis: `<Nama Palet Aktif> · 10 Palet Material You`).
- **Bump Versi (`package.json`, `public/version.json`, `shared/domain/models.ts`, `.github/workflows/release-apk.yml`, `README.md`, `CHANGELOG.md`, `docs/VERSIONING.md`)**: Naik ke **`v1.4.0`** (`versionCode = 104005`).

## [1.3.1] — 2026-12-22 (Host Audio Global Anti-Overlap, Idle Orb 40px, Waveform Real-Time Web Audio API, Auto-Hide & Redesign Preferensi Audio)

### Fixed & Changed
- **Mutual Exclusion Host Audio Global (`src/components/GlobalMiniAudioBar.tsx`, `src/components/ContinuousReader.tsx`, `src/features/reading/QuranView.tsx`, `src/features/reading/BacaanHub.tsx`, `src/App.tsx`)**:
  - Memindahkan seluruh rendering **Morphing 3-Orb Audio Pill** dan **Dynamic Slim Mini Player Capsule** ke satu host global di luar wrapper tab tersembunyi (`hidden`) dengan `if / else if` ketat (`resolveAudioOverlayMode`).
  - **Morphing 3-Orb Audio Pill** hanya dirender pada halaman **Surat Yasin** atau **Al-Qur’an** (mode normal), sedangkan **Mini Player Capsule** hanya dirender di luar halaman bacaan tersebut atau saat mode **Fullscreen**. Tidak mungkin lagi muncul bersamaan/bertumpuk.
  - Menghapus bar audio lama milik `QuranView` sehingga Surat Yasin & Al-Qur’an memakai pengalaman Morphing Pill yang seragam.
- **Lingkaran Play Idle `40×40 px`, Waveform Real-Time & Auto-Hide (`src/services/audioAnalyser.ts`, `src/services/recitationPlayer.ts`, `src/components/DynamicAudioMiniCapsule.tsx`)**:
  - Memperkecil lingkaran Play idle (`▶`) pada Surat Yasin & Al-Qur’an dari `48×48 px` menjadi **`40×40 px`**.
  - Menghubungkan 5-bar waveform Morphing Pill dan 4-bar waveform Mini Player ke Web Audio API `AnalyserNode` (`getByteFrequencyData`) agar bergerak mengikuti suara Qari secara real-time, diam rata saat jeda/hening, serta tetap aman dengan fallback CSS lembut apabila stream remote diblokir CORS.
  - Mengetuk `×` atau menghentikan audio langsung menyetel `hasActiveAudio = false`, `isPlaying = false`, `isDismissed = true` sehingga seluruh pill hilang seketika di semua halaman. Keluar dari halaman bacaan saat audio belum diputar/dijeda otomatis menyembunyikan Mini Player secara default (`Saat Diputar (Auto-Hide)`).
- **Redesign `Preferensi Audio & Bacaan` (`src/features/reading/BacaanHub.tsx`, `shared/domain/models.ts`, `src/services/appStorageService.ts`)**:
  - Mengelompokkan pengaturan ke kartu rapi bergaya **Material 3 Expressive**: **Pemutar & Pill Audio** (toggle *Pill Audio di Halaman Surah*, pilihan *Perilaku Mini Player*, toggle *Gelombang Suara Dinamis*), **Tampilan Bacaan & Subtitle**, **Qari Global & Kecepatan Putar** (+ Auto-Scroll), serta **Murottal Luring**.
- **Bump Versi (`package.json`, `public/version.json`, `shared/domain/models.ts`, `.github/workflows/release-apk.yml`, `README.md`, `CHANGELOG.md`, `docs/VERSIONING.md`)**: Naik ke **`v1.3.1`** (`versionCode = 103015`).

## [1.3.0] — 2026-12-22 (Floating Morphing Audio Pill, Dynamic Slim Mini Player, Onboarding Baru, Tagline Resmi & Retensi Rilis GitHub)

### Added & Changed
- **Hapus Bar Audio Lama di Atas Kartu Ayat (`src/components/ContinuousReader.tsx`)**:
  - Menghapus bar horizontal lama (`Putar Audio`, `Subtitle: ON`, `Arti: ON`) di bawah header halaman bacaan agar kartu ayat tampil lebih lega dan bersih.
- **Floating Morphing Audio + Subtitle Pill (`src/components/ContinuousReader.tsx`, `src/index.css`)**:
  - Menggunakan `createPortal(..., document.body)` dengan `position: fixed; bottom: calc(74px + env(safe-area-inset-bottom, 0px))` dan tinggi **`48px`** agar selalu diam di tempat saat halaman di-scroll.
  - **Mode Collapsed (Idle)**: 1 lingkaran solid aksen (`48×48 px`) berikon Play (`▶`).
  - **Mode Expanded (Aktif)**: mekar dengan animasi spring (`cubic-bezier(0.34, 1.56, 0.64, 1)`) menjadi toggle **Subtitle Latin** (`48×48 px`), kapsul tengah **`112×48 px`** dengan garis progres SVG di tepi luar + animasi **5-bar waveform** (morph ke `▶` + timer `XXs` saat dijeda), toggle **Arti / Terjemahan** (`48×48 px`), dan tombol tutup **`×`** (`34×34 px`).
  - Tetap menjaga highlight kata-per-kata pada teks Arab, Latin, dan Arti sinkron dengan audio murottal.
- **Dynamic Slim Mini Player Capsule untuk Beranda & Mode Fullscreen (`src/components/DynamicAudioMiniCapsule.tsx`, `src/components/GlobalMiniAudioBar.tsx`, `src/components/ContinuousReader.tsx`)**:
  - Komponen kapsul `48px` portaled dengan cincin progres melingkar di tombol kiri (`36×36 px`) membungkus animasi **4-bar Hz/waveform**, tombol Play/Pause bulat (`32×32 px`), dan tombol tutup **`×`** (`28×28 px`).
  - Ukuran dinamis dengan transisi spring: **`326px`** saat diputar (judul + nama Qari) dan otomatis menyusut menjadi **`214px`** saat dijeda (menyembunyikan baris Qari).
  - Pada **Mode Fullscreen** halaman bacaan, audio menggunakan gaya Mini Player yang sama pada `bottom: calc(20px + env(safe-area-inset-bottom, 0px))`.
- **Pembaruan Konten Onboarding (`src/components/SplashAndOnboardingModal.tsx`)**:
  - Menyegarkan 4 kartu fitur unggulan (`Pengenalan 2 dari 3`): *Al-Qur'an Luring, Yasin & Tahlil*, *Pengingat Sholat & Widget Dinamis*, *Komunitas Titip Doa & Ekspresi Islami*, serta *Profil Personal & Tata Letak Bebas*.
- **Penguncian Tagline Resmi `Your Islamic Companion` (`src/data/i18n.ts`, `src/data/languages.ts`, `src/components/InsightShareStudioModal.tsx`, `AGENTS.md`, `docs/VERSIONING.md`)**:
  - Mengganti seluruh terjemahan lama (`Teman Ibadah Islami Anda`, `Teman Ibadah Harian`, dll) menjadi **`Your Islamic Companion`** di seluruh 12 bahasa dan mengunci aturan agar tidak diterjemahkan.
- **Perbaikan & Penguncian Aturan GitHub Releases (`.github/workflows/release-apk.yml`, `docs/VERSIONING.md`, `AGENTS.md`)**:
  - Tag stabil `vX.Y.Z` (tanpa `-alpha`, `-beta`, `-rc`) kini otomatis dipublikasikan dengan `prerelease: false` dan `make_latest: true` (**`Latest release`**).
  - Menambahkan langkah retensi otomatis via `gh release list` & `gh release delete --cleanup-tag --yes` agar jumlah rilis di GitHub Releases **strictly maksimal 10 rilis terbaru**.
  - Memperbaiki status rilis stabil lama (`v1.2.1`, `v1.2.0`, `v1.1.5`) menjadi `prerelease: false` dan menghapus rilis di luar 10 terbaru.
- **Bump Versi (`package.json`, `public/version.json`, `shared/domain/models.ts`, `.github/workflows/release-apk.yml`, `README.md`, `CHANGELOG.md`)**: Naik ke **`v1.3.0`** (`versionCode = 103005`).

## [1.2.1] — 2026-12-22 (Perbaikan Menyeluruh Safe Area, Yasin/Tahlil, Profil, Notifikasi, PIN, Titip Doa & Tema Widget)

### Fixed & Improved
- **Footer / Safe Area Seragam (`src/index.css`, `src/components/shell/AppShell.tsx`, `src/features/settings/ManageProfileView.tsx`, `src/features/settings/LainnyaView.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/features/reading/BacaanHub.tsx`, `src/components/ContinuousReader.tsx`)**:
  - Menetapkan satu token `--nashira-footer-clearance: calc(84px + env(safe-area-inset-bottom, 0px))` dan membersihkan padding bawah ganda (`pb-8`/`pb-28`/`pb-36`/`pb-2`) di seluruh halaman scrollable.
- **Pill Audio + Subtitle Surat Yasin & Pemindahan Tawassul Ahli Kubur ke Tahlil (`src/components/ContinuousReader.tsx`, `src/features/reading/TahlilView.tsx`)**:
  - Mengembalikan bar pill cepat Audio + Subtitle/Transliterasi (+ Arti) pada halaman **Surat Yasin**.
  - Memindahkan kartu **Tawassul Ahli Kubur Tersemat** keluar dari **Surat Yasin** ke **Tahlil** lengkap dengan toggle **`Sisipkan ke Bacaan`** vs **`Kartu Tersemat`**.
- **Pill Nama Bingkai Dinamis & Auto-Unlock Pengembang (`src/components/profile/avatarFrames.ts`, `src/features/settings/ManageProfileView.tsx`)**:
  - Menampilkan 1 pill warna ringkas nama bingkai aktif pada Hero Card **Kelola Profil** (`Verified`, `Emerald Minimal`, `Cahaya Tilawah`, `Istiqomah Dzikir`, `Khatam & Majelis`; tersembunyi untuk *Tanpa Bingkai*).
  - Akun pengembang (`fsurya1992@gmail.com` / `@itsmefsw`) otomatis membuka **`6/6 terbuka`**.
- **Push Notifikasi `Nashira Daily` (`src/services/prayerNotificationService.ts`, `src/components/PrayerReminderPanel.tsx`, `.github/workflows/release-apk.yml`)**:
  - Menggunakan channel khusus **`nashira_daily`** (Web/Capacitor & Android Java), judul dinamis **`Nashira Daily · <Tema>`**, label toggle baru, dan helper `notifyDailyInsightIfDue()` yang patuh Mode Tenang.
- **Seeding Dummy `Titip Doa` 2 Post/Hari (`src/data/seedPrayers.ts`, `src/services/prayerRoomUtils.ts`, `src/services/prayerRoomService.ts`)**:
  - Generator deterministik `generateDailyDummyPrayers()` menghasilkan 2 doa realistis per hari (pagi & sore) lengkap variasi reaksi custom `webp_96`, komentar realistis, bingkai terkunci, serta penanda `isDummy: true` dan `seedSource: 'nashira-dummy'`.
- **Perataan Tombol `Baca Utuh` di Kumpulan Shalawat (`src/features/reading/ShalawatView.tsx`)**:
  - Baris footer kini memakai `flex-nowrap` dengan blok `Anjuran:` `min-w-0 flex-1` dan tombol `Baca Utuh` `shrink-0` agar selalu sejajar rapi.
- **Perbaikan Bug `Nonaktifkan PIN` (`src/services/profileService.ts`, `src/features/settings/ProfileSubViews.tsx`, `src/components/BiometricLockGate.tsx`)**:
  - Membersihkan hash, state React, kunci lama `pinEnabled`/`pinHash`, memancarkan event sinkronisasi `nashira-security-prefs-updated` agar `BiometricLockGate` langsung terbuka, menutup editor, dan menampilkan toast konfirmasi.
- **Tema Dinamis & Proporsi Nyata Widget Pengingat Sholat (`src/services/prayerWidgetService.ts`, `src/components/PrayerWidgetModal.tsx`, `.github/workflows/release-apk.yml`)**:
  - Tema **`Material You`** (permukaan tonal bersih sesuai palet & mode Terang/Gelap) dan **`Gelap Elegan`** (obsidian/charcoal + siluet masjid halus) kini benar-benar **tanpa foto langit**, baik di pratinjau aplikasi maupun renderer native Android.
  - Pratinjau aktif besar memperbarui ukuran (`2×1`, `4×1`, `4×2`) dan tema secara langsung, dengan tombol **`Pasang ke HP`** mengirim `size` + `themeStyle` ke bridge Android.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.2.1`** (`versionCode = 102015`).

## [1.2.0] — 2026-12-22 (Redesign Kelola Profil & 6 Avatar Santri/Santriwati 3D Soft Clay)

### Added & Changed
- **Paket Avatar Santri & Santriwati 3D Soft Clay Offline-First (`public/assets/avatars/`, `src/components/profile/avatarPresets.ts`)**:
  - Menambahkan 6 karakter avatar WebP ringan 256px beserta `manifest.json` luring: `santri-peci-hitam`, `santri-kacamata`, `ustadz-sorban` (kategori *Santri*), serta `santriwati-zamrud`, `santriwati-krem`, `santriwati-navy` (kategori *Santriwati*).
  - Menambahkan resolver terpusat `resolveEffectiveAvatarSrc()` agar avatar preset, foto kustom galeri, dan reset `Inisial Nama` tersinkron penuh di **Kelola Profil**, **Profil**, dan **Ruang Doa**.
- **Header Simetris & Hero Profile Card Terpusat Bersih (`src/features/settings/ManageProfileView.tsx`, `src/components/profile/DynamicProfileHeroBackdrop.tsx`, `src/components/profile/UsernamePill.tsx`)**:
  - Header **Kelola Profil** simetris (tombol Kembali di kiri, judul di tengah, spacer kanan tanpa tombol Simpan atas).
  - Hero Profile Card terpusat tanpa 3 tombol aksi duplikat dan tanpa badge teks nama bingkai, menampilkan latar dinamis mengikuti bingkai aktif (`verified-seal` dengan logo resmi NASHIRA acak besar lembut `0.08–0.14` opacity adaptif tema), avatar `94px` dengan glow lembut, nama lengkap + segel **Verified**, **`UsernamePill` varian solid beraksen**, bio singkat italic, dan badge lokasi/majelis ringkas.
- **Navigasi 3 Tab Segmented Pill (`Avatar Santri` | `Bingkai` | `Identitas`) (`src/features/settings/ManageProfileView.tsx`)**:
  - **Avatar Santri**: Filter pill (`Semua`, `Santri`, `Santriwati`), grid 3 kolom lingkaran (6 karakter 3D Soft Clay, **Inisial Nama**, **Foto Sendiri**), serta kartu readout avatar terpilih dengan badge **`Offline-Ready`**.
  - **Bingkai**: Grid 2 kolom 6 bingkai dengan pratinjau live menggunakan avatar aktif, ikon gembok, dan progres pembukaan.
  - **Identitas**: 3 kartu rounded (*Detail Dasar*, *Detail Kontak*, *Info Jamaah & Lokasi*) dengan `Nama Pengguna` (`Terkunci`), `Email Akun` (`Terhubung · Google`), dan `Kota / Wilayah Sholat` (`Otomatis · GPS`) readonly berbadge rapi; `Jenis Kelamin` segmented pill tunggal berikon; `Bio Singkat` maks. 120 karakter + **`Acak Bio Islami`** (12 kutipan Islami); input WhatsApp dengan dropdown **8 kode negara** + auto-format nasional (`815-8663-2947`); serta peran majelis (`Jamaah`, `Santri`, `Pengurus Majelis`, `Imam Tahlil`).
- **Tombol Simpan Tunggal di Bawah (`src/features/settings/ManageProfileView.tsx`)**:
  - Satu tombol pill full-width **`Simpan Profil`** di bagian bawah yang otomatis berubah menjadi **`Simpan Perubahan Profil`** dengan elevasi aksen aktif saat ada perubahan belum disimpan.
- **Skema & Sinkronisasi Profil (`src/services/profileService.ts`, `src/services/authService.ts`, `firestore.rules`)**:
  - Menambahkan field opsional `bio`, `phoneCountryCode`, dan `avatarPresetId` beserta pemetaan aman peran lama ke peran baru.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.2.0`** (`versionCode = 102005`).

## [1.1.5] — 2026-12-21 (Nashira Daily Dinamis, Personalisasi Profil, Pill Username & Pola Logo Adaptif Tema)

### Added & Changed
- **Hapus Pintasan Kiblat Ganda di Kartu Jam Jadwal Sholat (`src/features/dashboard/BerandaView.tsx`)**:
  - Menghapus tombol ikon kompas kiblat di samping jam digital pada kartu hero jadwal sholat karena pintasan Kompas Kiblat sudah tersedia di bilah header atas.
- **Label `Nashira Daily` & Tema Quotes Dinamis (`src/data/dailyInsights.ts`, `src/features/dashboard/BerandaView.tsx`, `src/components/InsightShareStudioModal.tsx`)**:
  - Menambahkan konstanta `DAILY_INSIGHT_BRAND_PILL = 'Nashira Daily'` dan helper `resolveDailyInsightThemeLabel()` untuk mengklasifikasikan kutipan menjadi **`Ayat Hari Ini`**, **`Hadits Pilihan`**, **`Hikmah Ulama`**, atau label hari khusus (**`Mutiara Senin`**, **`Mutiara Kamis`**, **`Jumat Berkah`**, dll).
  - Pada kartu Insight Beranda dan Studio Bagikan Insight (PNG & pratinjau), pill kini bertuliskan **`Nashira Daily`** sementara judul/subjudul menyesuaikan tema kutipan yang sedang disajikan.
- **Kartu `Personalisasi Profil` Menggantikan Hero Card di Kelola Profil (`src/features/settings/ProfileSubViews.tsx`)**:
  - Menggantikan hero card besar di halaman **Kelola Profil** dengan kartu **`Personalisasi Profil`** yang ringkas dan fungsional lengkap dengan pratinjau bingkai avatar, tombol ikon kamera, tombol **`Ganti Foto`**, pintasan **`Pilih Bingkai`**, dan aksi **`Hapus`** saat foto kustom terpasang.
- **Pill `@username` & Repeating Brand Pattern Adaptif Warna Tema (`src/components/profile/UsernamePill.tsx`, `src/components/profile/DynamicProfileHeroBackdrop.tsx`, `src/features/settings/LainnyaView.tsx`, `src/features/community/PrayerRoomView.tsx`)**:
  - Membungkus `@username` dalam komponen **`UsernamePill`** yang harmonis dengan palet aktif Material You pada **Profil**, **Kelola Profil**, dan **Ruang Doa**.
  - Mengubah pola repeating logo **NASHIRA** serta aksen pixel pada latar Hero Profile Card menggunakan CSS `mask-image` dan token warna tema (`--nashira-primary`, `--nashira-primary-container`) agar otomatis mengikuti seluruh 9 palet warna dan *Dynamic Color* Android.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.1.5`** (`versionCode = 101055`).

## [1.1.4] — 2026-12-21 (Repeating NASHIRA Brand Pattern pada Hero Profile Card)

### Added & Changed
- **Repeating NASHIRA Brand Pattern Eksklusif pada Hero Profile Card (`src/components/profile/DynamicProfileHeroBackdrop.tsx`, `src/features/settings/LainnyaView.tsx`)**:
  - Menambahkan varian `variant="brand-pattern"` yang menampilkan **logo resmi NASHIRA `/nashira-icon-transparent.png` secara penuh** (menjaga bayangan 3D ribbon dan gradasi alami **emerald → hijau NASHIRA → lime green**) dalam pola diagonal *staggered brick* 3 baris × 7 kolom agar penuh rapi dari layar ponsel hingga desktop.
  - Menambahkan *ambient gradient wash* emerald-to-lime serta aksen **pixel persegi kecil** di sepanjang celah diagonal motif.
  - Menambahkan *veil* keterbacaan berbasis token tema (`var(--nashira-surface)`) agar avatar, nama pengguna, `@username`, dan `Verified Badge` tetap tajam dan nyaman dibaca di **Light Mode** maupun **Dark Mode**.
  - Mengaktifkan `variant="brand-pattern"` **hanya** pada Hero Profile Card halaman **Profil** (`LainnyaView.tsx`). Halaman **Kelola Profil / Manage Profile** (`ProfileSubViews.tsx`) tetap memakai varian `frame` tanpa perubahan apa pun.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.1.4`** (`versionCode = 101045`).

## [1.1.3] — 2026-12-21 (Fix Back Overlay, Toast Ringkas, Simpan Galeri Native, Picker Android 17, Hero Profil Presisi & Push Insight 07:00)

### Fixed & Changed
- **Perbaikan Navigasi Tombol Back di Seluruh Overlay (`PrayerRoomView.tsx`, `TasbihView.tsx`, `ScheduleSyncBundleModal.tsx`, `NashiraAuthModal.tsx`, `InsightShareStudioModal.tsx`)**:
  - Menambahkan handler `nashira-handle-back` berurutan LIFO agar tombol Back menutup **Balasan & Doa**, pemilih reaksi/stiker, composer, dialog lapor, menu opsi, konfirmasi reset Tasbih, serta modal lainnya terlebih dahulu tanpa menutup layar di belakangnya.
- **Toast Lebih Ringkas & Padat (`src/components/GlobalToast.tsx`, `ProfileSubViews.tsx`, `PrayerRoomView.tsx`, `InsightShareStudioModal.tsx`)**:
  - Memperkecil ukuran pill toast (`maxWidth: min(78vw, 240px)`, padding kompak, `text-[11.5px]`) serta memadatkan seluruh teks pesan (mis. `"Bingkai terkunci"`, `"Tersimpan ke Galeri"`, `"Maks. 1,5 MB"`).
- **Simpan PNG Insight ke Galeri Android (`NashiraMediaBridge.java` di `.github/workflows/release-apk.yml`, `InsightShareStudioModal.tsx`)**:
  - Menambahkan *native bridge* `NashiraAndroidMedia.saveImageToGallery` berbasis `MediaStore.Images.Media` (`Pictures/NASHIRA` + `IS_PENDING`) untuk Android 10+, serta fallback `MediaScannerConnection` + izin `WRITE_EXTERNAL_STORAGE` (`maxSdkVersion="28"`) untuk Android lawas.
- **Redesign Picker Reaksi Android 17 & Kunci Maks. 3 Ikon (`src/features/community/PrayerRoomView.tsx`)**:
  - Merapikan ukuran floating reaction bar & panel grid 5 kolom bernuansa Android 17 Material You, **menghapus tombol `"X"`** saat diperluas, dan tetap mengunci maksimal **3 emoticon reaksi** tampil langsung pada kartu doa.
- **Hero Profil: Tombol Ganti Foto Ikon Bulat & Latar Staggered Presisi (`ProfileSubViews.tsx`, `DynamicProfileHeroBackdrop.tsx`)**:
  - Memindahkan tombol ganti foto profil ke pojok kanan atas frame avatar dalam bentuk tombol ikon kamera bulat bersih tanpa teks.
  - Menerapkan tata letak watermark *staggered brick* 3 baris yang presisi dan rapi pada seluruh 5 bingkai aktif dengan tetap mempertahankan ikon & identitas warna tiap bingkai.
- **Notifikasi Push `Insight Harian NASHIRA` Pukul `07:00` (`src/services/prayerNotificationService.ts`, `src/components/PrayerReminderPanel.tsx`, `.github/workflows/release-apk.yml`)**:
  - Memindahkan jadwal notifikasi harian dari `06:30` ke **`07:00`** waktu wilayah lokal dengan **kutipan lengkap hari tersebut** (tanpa dipotong 120 karakter, tampil penuh melalui Android `BigTextStyle`).
  - Menjadwalkan otomatis **7 hari ke depan secara offline** (`ID 1010` dan `1021–1026`), memperbaiki pembersihan `knownIds` serta *deep-link* `daily-insight` pada `NashiraNotificationBridge.java`, dan tetap patuh **Mode Tenang**.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.1.3`** (`versionCode = 101035`).

## [1.1.2] — 2026-12-21 (Penyempurnaan Komunitas, Reaksi, Avatar, Toast/Snackbar & Latar Hero Profil Organik)

### Added & Changed
- **Pengelompokan Komentar & Stiker di `Balasan & Doa` (`src/services/prayerRoomUtils.ts`, `src/features/community/PrayerRoomView.tsx`)**:
  - Mengelompokkan pesan berurutan dari pengirim yang sama dalam jeda 5 menit (`COMMENT_GROUP_WINDOW_MS`) disertai pemisah hari (`data-comment-day-divider="true"`).
  - Avatar, nama, dan lencana terverifikasi tampil cukup pada pesan pertama dalam grup; pesan lanjutan memakai *spacer* kiri `w-9` agar tetap sejajar rapi termasuk stiker dan emoticon.
- **Pemilih Reaksi & Picker Lebih Halus (`src/features/community/PrayerRoomView.tsx`, `src/index.css`)**:
  - Menambahkan animasi masuk/keluar pegas (*spring*) ringkas pada floating reaction bar serta transisi panel picker 2 tab (**Stiker** & **Emoticon**), mendukung *reduced-motion*.
  - Menutup popup reaksi secara otomatis saat ketuk di luar area atau menekan tombol `Escape`.
- **Konsistensi Avatar 1:1 & Maksimal 3 Reaksi di Kartu Doa (`src/components/profile/FramedAvatar.tsx`, `src/features/dashboard/BerandaView.tsx`, `src/features/community/PrayerRoomView.tsx`)**:
  - Menyeragamkan wadah avatar persegi (`aspect-square`, `object-cover object-center`) dengan fallback inisial saat gambar gagal dimuat, serta `uniformFrameSlot` pada kartu bertumpuk `Titip Doa` di Beranda.
  - Menampilkan maksimal **3 jenis reaksi** langsung di postingan (ikon 3D + label singkat + jumlah) disertai tombol **`+N`** untuk membuka reaksi lainnya.
- **Toast Kompak, Snackbar Aksi & Latar Hero Profil Organik (`src/components/GlobalToast.tsx`, `src/components/profile/DynamicProfileHeroBackdrop.tsx`)**:
  - Merampingkan toast mengikuti tema Material 3 dengan dukungan ikon selektif dan pesan ringkas (`Doa terkirim`, `Doa dihapus`, `Teks disalin`, `Koneksi terputus`, `Gagal menghapus`).
  - Menambahkan mode **snackbar interaktif** dengan tombol **Urungkan** saat menyembunyikan doa seed lokal.
  - Memperbarui pola watermark latar hero profil menjadi lebih organik dan bervariasi sesuai warna & identitas masing-masing bingkai tanpa mengganggu area baca utama.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.1.2`** (`versionCode = 101025`).

## [1.1.1] — 2026-12-21 (10 Emoticon Reaksi 3D Glossy Clay, Floating Bar Expand + & Picker 2 Tab Balasan & Doa)

### Added & Changed
- **10 Emoticon Reaksi Khusus NASHIRA 3D Glossy Clay (`public/assets/emoticons/`, `src/data/emoticons.ts`)**:
  - Menyalin seluruh aset transparan offline-first (`webp_96/`, `webp_256/`, dan `manifest.json`) ke `public/assets/emoticons/`.
  - Mengganti 3 reaksi utama (`is_core: true`) — `01-aamiin` (**Aamiin**), `02-doa` (**Doa**), dan `03-berkah` (**Berkah**) — dengan gambar `<img>` (`object-contain select-none pointer-events-none`, `loading="eager"`).
  - Mendaftarkan 7 emoticon reaksi komunitas tambahan (`is_core: false`): `04-syukur-hati` (**Syukur**), `05-bulan-sabit` (**Masya Allah**), `06-al-fatihah` (**Al-Fatihah**), `07-tasbih` (**Dzikir**), `08-jempol` (**Mantap**), `09-lentera` (**Semangat**), dan `10-haru` (**Turut Berduka**).
- **Reaksi Kartu `Titip Doa` & Floating Bar Portal (`src/features/community/PrayerRoomView.tsx`, `src/services/prayerRoomUtils.ts`, `src/data/localeExtensions.ts`)**:
  - Memperbarui chip toggle cepat **Aamiin** dan seluruh chip counter gaya Telegram agar menampilkan ikon `webp_96/*.webp` (`w-5 h-5` / `20×20 px`) + angka hitungan.
  - Memperbarui popup tekan-tahan gaya Facebook (`fixed z-[70]`) agar menampilkan 3 emoticon utama besar (`w-9 h-9` / `36×36 px`, `webp_256`, zoom hover) disertai tombol **`+`** ringkas untuk memperluas/meringkas 7 emoticon komunitas tambahan (`04`–`10`).
- **Picker 2 Tab ala WhatsApp di `Balasan & Doa` (`src/features/community/PrayerRoomView.tsx`)**:
  - Menambahkan tab **Stiker** (19 Stiker Santri 3D Clay, grid 4 kolom) dan tab **Emoticon** (10 Emoticon Reaksi NASHIRA, grid 5 kolom).
  - Mendukung pengiriman dan tampilan komentar bertipe emoticon (`[emoticon:<id>]`, kompatibel penuh dengan aturan Firestore aktif dan APK lama) secara bersih tanpa kotak latar (`w-20 h-20 object-contain`).
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.1.1`** (`versionCode = 101015`).

## [1.1.0] — 2026-12-21 (Studio Bagikan Insight PNG, Stiker Santri 3D Clay, Reaksi Telegram + Portal, Siluet Masjid & Latar Hero Profil Dinamis)

### Added & Changed
- **Studio Bagikan Insight Islami Harian (`src/components/InsightShareStudioModal.tsx`, `src/features/dashboard/BerandaView.tsx`, `public/assets/nashira-mosque-*.png`, `public/assets/nashira-logo-128.png`)**:
  - Modal React Portal (`z-50`/`z-[60]`) dengan pratinjau `<canvas>` langsung, tema dinamis 4 palet Light/Dark, header tanggal Hijriah & Jawa di pojok kanan atas, tanpa garis horizontal di atas sumber kutipan, serta footer logo resmi NASHIRA `84×84` rounded sejajar vertikal.
  - Pilihan gaya **Kembar**, **Kubah**, dan **Polos**; khusus rasio `1:1` siluet menara kembar memotong 10% bagian bawah (`drawH = H - 36`).
  - Tombol platform otomatis mengganti rasio PNG (`Status WA` & `IG Story` `9:16` / `1080×1920`, `IG Feed` `4:5` / `1080×1350`, `FB / X` `1:1` / `1080×1080`), plus `Salin Teks Saja` dan Web Share API `{ files }` dengan fallback download PNG.
- **Paket 19 Stiker Santri 3D Clay & `Balasan & Doa` (`src/data/stickers.ts`, `public/assets/stickers/`, `src/features/community/PrayerRoomView.tsx`)**:
  - Menyimpan seluruh 19 stiker WebP 256px dan `manifest.json` secara lokal (offline-first) dengan encoding aman `[stiker:<id>]` yang kompatibel penuh dengan aturan Firestore aktif dan APK versi lama.
  - Menambahkan tombol pemilih stiker/keyboard ala WhatsApp di sisi kiri dalam input pill; menampilkan grid 4 kolom scrollable (ketuk stiker langsung kirim), komentar stiker tampil bersih tanpa kotak latar (`w-28 h-28 object-contain`), serta auto-hide *quick reply pills* saat input berisi teks.
- **Kartu `Titip Doa` & Pemangkasan Ruang Bawah Komunitas (`src/features/community/PrayerRoomView.tsx`, `src/components/profile/FramedAvatar.tsx`)**:
  - Menghapus garis pemisah `border-t` di atas baris aksi dan menghapus ikon chevron `<ChevronDown />`.
  - Menyeragamkan seluruh avatar feed menjadi `48×48 px` (`w-12 h-12` + `uniformFrameSlot` pada `FramedAvatar` tanpa mengubah `UNIFORM_INNER_RATIO = 0.61` bawaan).
  - Menambahkan *long-press* (~400ms) portal `fixed` viewport-safe untuk pemilih reaksi gaya Facebook (`🤲 Aamiin`, `🙏 Doa`, `😇 Berkah`) serta counter pil terpisah gaya Telegram (`h-8`) untuk tiap reaksi bernilai `> 0`.
  - Memangkas padding bawah ganda (`pb-28` → `pb-5`) agar jarak paginasi ke floating navbar/FAB presisi.
- **Siluet Masjid Insight Beranda & Latar Hero Profil Dinamis (`src/features/dashboard/BerandaView.tsx`, `public/assets/mosque-silhouette.png`, `src/components/profile/DynamicProfileHeroBackdrop.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/features/settings/LainnyaView.tsx`)**:
  - Mengganti siluet SVG inline pada kartu **Insight Islami Harian** dengan aset `/assets/mosque-silhouette.png` bertinta dinamis (`mask-image`, `opacity: 0.12`).
  - Menambahkan latar belakang dinamis Hero Card **Kelola Profil** & **Profil** mengikuti `avatarFrameId` aktif (`none`, `emerald-minimal`, `cahaya-tilawah`, `istiqomah-dzikir`, `khatam-majelis`, `verified-seal`).
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.1.0`** (`versionCode = 101005`).

## [1.0.17-rc] — 2026-12-21 (Transisi Titip Doa 7,8s, Engine Insight 105 Kutipan + Notifikasi 06:30, 32 Doa Seed, Reaksi Emoji, Paginasi & Moderasi)

### Added & Changed
- **Transisi `Titip Doa` Beranda & Engine `Insight Islami Harian` (`src/features/dashboard/BerandaView.tsx`, `src/index.css`, `src/data/dailyInsights.ts`, `src/services/prayerNotificationService.ts`, `src/components/PrayerReminderPanel.tsx`, `src/App.tsx`)**:
  - Memperlambat auto-advance kartu `Titip Doa` menjadi **7,8 detik** (`7800ms`) dengan jeda saat disentuh/hover, `min-h-[148px]` anti *layout shift*, dan kurva GPU `600ms cubic-bezier(0.22, 1, 0.36, 1)`.
  - Memperluas bank kutipan `Insight Islami Harian` menjadi **105 kutipan terkurasi** (`d-01` s/d `d-105`, ayat `QS.`, hadits `HR.`, dan hikmah ulama Nusantara) dengan helper sinkronisasi JSON jarak jauh opsional (`syncRemoteDailyInsights`) ber-cache luring.
  - Menambahkan **notifikasi harian `Insight Islami Harian` pukul 06:30** (`ID 1010`) beserta toggle di **Pengaturan Notifikasi**, menghormati **Mode Tenang**, dan *deep-link* langsung ke kartu Beranda.
- **32 Doa Seed Tersinkronisasi, `Balasan & Doa` M3 Expressive, Reaksi Emoji & FAB Ramping (`src/data/seedPrayers.ts`, `src/features/community/PrayerRoomView.tsx`, `src/services/prayerRoomService.ts`, `src/data/localeExtensions.ts`)**:
  - Memperluas daftar doa seed menjadi **32 entri** dengan variasi reaksi (`🤲`, `🙏`, `😇`) dan komentar sopan tersinkronisasi (`commentCount` dihitung langsung dari jumlah komentar aktual).
  - Memperbarui bottom sheet **`Balasan & Doa`** dengan balon komentar M3 Expressive dan **`quickReplies` pills** di atas input (`ID`, `EN`, `JV`, `SU`, plus fallback regional), serta merendahkan & merampingkan FAB **`Titip Doa`**.
  - Menambahkan **pemilih reaksi emoji mengambang** (`🤲` Aamiin, `🙏` Doa, `😇` Berkah) melalui tekan-tahan atau chevron kecil dengan animasi `.nashira-emoji-pop` (tercakup di `prefers-reduced-motion`).
- **Paginasi `Ruang Doa` (`src/services/prayerRoomUtils.ts`, `src/features/community/PrayerRoomView.tsx`)**:
  - Mengurutkan feed dari terbaru (doa asli Firestore di atas doa seed) dengan **`PRAYER_PAGE_SIZE = 10`**, navigasi pill **`‹ Sebelumnya` | `Hal X / Y` | `Selanjutnya ›`**, dan *smooth scroll* ke atas feed saat berganti halaman.
- **Hak Moderasi Hapus Akun Pengembang (`src/features/community/PrayerRoomView.tsx`, `firestore.rules`)**:
  - Mengizinkan akun pengembang terverifikasi (`fsurya1992@gmail.com` / `@itsmefsw`) menghapus postingan doa maupun komentar melalui `isDeveloperAccount()` pada aturan Firestore `prayer_requests` dan `comments`.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.0.17-rc`** (`versionCode = 100173`).

## [1.0.16-rc] — 2026-12-21 (Lokalisasi 12 Bahasa, Fix Pengaturan Al-Qur'an & Titip Doa, Redesign Beranda, Juz Amma & CleanSelectDropdown)

### Added & Changed
- **Audit Lokalisasi 12 Bahasa (`src/data/localeExtensions.ts`)**: Menambahkan ekstensi kamus lengkap untuk seluruh 12 bahasa aktif (`ID`, `EN`, `MS`, `JV`, `SU`, `MA`, `MI`, `BJ`, `BA`, `BT`, `SA`, `BU`) di Header, Beranda, Al-Qur’an, `Ruang Doa` / `Titip Doa`, dan Kalender tanpa restart.
- **Beranda — Kapsul Atas 3 Ikon Tanpa Divider, Stacked `Titip Doa` & `Insight Islami Harian` (`src/App.tsx`, `src/features/dashboard/BerandaView.tsx`, `src/data/seedPrayers.ts`, `src/data/dailyInsights.ts`)**:
  - Menambahkan ikon **Kompas Kiblat** (`Compass`) ke dalam kapsul kanan atas Beranda bersama Notifikasi dan Mode Gelap tanpa `<HeaderPillDivider />`.
  - Mengganti kartu `Lanjutkan Bacaan` & `Komunitas Saya` dengan **Stacked Cards `Titip Doa`** (layer intip belakang, titik paginasi kanan atas tanpa teks `Doa lain ›`, auto-advance `4,8s` GPU crossfade+slide, 15 doa seed Nusantara yang tidak memakan kuota, pill `deceasedName` pada `Al-Fatihah`, tombol **`Doakan →`** ke `Ruang Doa`).
  - Menambahkan **`Insight Islami Harian`** luring (75 kutipan `QS.`/`HR.`, prioritas hari besar Hijriah / *Ayyamul Bidh* / Jumat Berkah / Senin / Kamis, siluet masjid lembut, tombol Bagikan bulat ikon-saja di kanan bawah).
- **Al-Qur’an — Carousel 9 Surat Pilihan & Pill `Juz Amma` (`src/features/reading/QuranView.tsx`)**:
  - Menghapus `Surah Yasin` dari daftar **Surat Pilihan Harian & Majelis** dan menjadikannya carousel horizontal scroll snap 9 surah (`Al-Kahfi`, `Ar-Rahman`, `Al-Waqi'ah`, `Al-Mulk`, `Ad-Dukhan`, `Luqman`, `Yusuf`, `Maryam`, `Al-Insyirah`).
  - Mengganti pill **`Urutan Turun`** menjadi **`Juz Amma`** (langsung memfilter 37 surah Juz 30) dan menghapus opsi `Juz Amma (Juz 30)` dari dalam dropdown filter Juz.
- **Unifikasi 100% Dropdown (`src/components/ui/CleanSelectDropdown.tsx`)**: Mengganti seluruh **13 elemen `<select>` bawaan** di 10 berkas dengan komponen popover mengambang `CleanSelectDropdown` (`rounded-3xl`, highlight tema aktif tanpa radio circle, scrollbar tersembunyi, portal bebas terpotong).

### Fixed
- **Bug Tombol `Pengaturan` Al-Qur’an (`src/features/reading/QuranView.tsx`)**: Merender `renderSettingsDrawer()` via React Portal (`document.body`, backdrop `z-50`, panel `z-[60]`) sehingga tidak lagi terjebak stacking context ancestor.
- **Modal `Titip Doa` & `firestore.rules` (`src/features/community/PrayerRoomView.tsx`, `src/services/prayerRoomService.ts`, `src/services/prayerRoomUtils.ts`, `firestore.rules`)**: Deteksi otomatis `bin`/`binti` (`Almarhum`/`Almarhumah`) + penyimpanan & badge pill `deceasedName`, textarea auto-grow lega, toggle switch Material 3 anonim, banner jelas saat kuota `0/3` habis (`Kuota Hari Ini Habis`), kuota tak terbatas untuk pengembang terverifikasi (`@itsmefsw`), serta reset `isSubmitting` di `finally` dengan timeout aman.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.0.16-rc`** (`versionCode = 100163`).

## [1.0.15-rc] — 2026-12-20 (Redesign Komunitas: Ruang Doa & Ruang Majelis, Titip Doa + Sinkron Ahli Kubur & Upgrade Kalender Hijriah/Jawa)

### Added & Changed
- **Tab Komunitas — Unified Sliding Segmented Pill (`src/components/ui/SlidingSegmentedPill.tsx`, `src/features/community/KomunitasHub.tsx`)**:
  - Memperbarui navigasi utama tab Komunitas menjadi satu kontainer pill menyatu dengan indikator aktif bergeser mulus (**`Ruang Doa`** / **Prayer Room** sebagai default | **`Ruang Majelis`** / **Majelis Room** dengan seluruh fitur Workspace Selector, Jadwal Tahlil, Petugas & Rotasi, Kalender, Riwayat, dan Sinkron Offline tetap utuh).
  - Filter **`Semua`** | **`Doa Saya`** (*All* | *My Prayers*) pada kartu identitas pengguna juga memakai *unified sliding segmented pill* yang sama.
- **Feed Real-Time `Ruang Doa`, Anti-Spam & Hardened `firestore.rules` (`src/services/prayerRoomService.ts`, `src/features/community/PrayerRoomView.tsx`, `firestore.rules`, `firebase-blueprint.json`)**:
  - Menambahkan koleksi Firestore `prayer_requests`, `prayer_requests/{id}/amens/{userId}`, `prayer_requests/{id}/comments`, `prayer_reports`, serta `prayer_daily_quota` (penegakan atomik maks. **3 kiriman doa/hari/pengguna**).
  - Validasi anti-spam klien & aturan server menolak tautan/URL, nomor telepon/WhatsApp, dan pola promosi/jualan.
  - Kartu doa menampilkan `FramedAvatar` V2, `VerifiedSealIcon` 8-lobe dinamis, opsi Anonim (`Hamba Allah`), lokasi singkat, waktu relatif, badge kategori, tombol **Aamiin** toggle + counter real-time, bottom sheet **Komentar**, **Bagikan** dengan atribusi NASHIRA, **Laporkan**, dan **Hapus** khusus pemilik doa, lengkap cache luring (`localStorage`).
- **FAB & Bottom Sheet `Titip Doa` + Sinkronisasi Menu `Ahli Kubur` (`src/features/community/PrayerRoomView.tsx`)**:
  - Menggunakan istilah **`Titip Doa`** (`Share Prayer`) dengan ikon `PenLine` (tanpa istilah `"Minta Doa"` maupun ikon `Sparkles`).
  - *Auto-fill template* doa sesuai bahasa (`ID`/`EN`) setiap kali modal dibuka atau kategori diketuk (`Al-Fatihah`, `Kesembuhan`, `Keselamatan`, `Hajat`, `Lainnya`).
  - Khusus kategori **`Al-Fatihah`**, menampilkan chip nama dari menu **Ahli Kubur** milik pengguna yang otomatis mengganti nama almarhum/almarhumah di template saat diketuk.
  - Toggle **Kirim sebagai Anonim (Hamba Allah)**, batas 350 karakter dengan penghitung, padding bawah lega, serta toast sukses **`Doa berhasil dititipkan`**.
- **Upgrade `Kalender Hijriah & Jawa` 3 Lapisan (`src/services/hijriCalendarService.ts`, `src/features/islamic/KalenderHijriahView.tsx`)**:
  - Tampilan 3 lapisan langsung di setiap sel tanggal: tanggal **Hijriah** (pojok kanan atas, toggle Latin `11` / Arab `١١`), **Masehi** (tengah, Minggu & libur merah, Jumat hijau/aksen tema), dan **Pasaran Jawa** langsung di bawah sel.
  - Penanda sabit kuning `☾` + border hangat untuk *Ayyamul Bidh* (13–15 H), dot biru *Puasa Senin–Kamis*, dot hijau *Agenda Majelis / Selametan*, dan merah *Hari Libur Nasional*.
  - Header bulan menampilkan Masehi, rentang Hijriah, **Wulan Jawa**, tombol **Hari Ini**, serta pengaturan hisab **`NU / Kemenag`** (default) vs **`Umm al-Qura`** (`21 Des 2026`: `11 Rajab 1448 H` vs `12 Rajab 1448 H`, keduanya tetap `Senin Pahing · Neptu 13`), format angka Latin/Arab, dan koreksi manual `-2` s/d `+2` hari tersimpan lokal.
  - Detail tanggal dengan pill Weton, kotak skor **Neptu**, badge cepat, baris Agenda Majelis / Catatan + tombol `+ Tambah`, serta kartu **Keterangan Libur & Momen** bulan aktif beraksen garis kiri (`24 Des: Cuti Bersama Natal`, `25 Des: Kelahiran Yesus Kristus (Natal)`, awal bulan Hijriah, dll.).
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.0.15-rc`** (`versionCode = 100153`).

## [1.0.14-rc] — 2026-12-20 (Upgrade Total Engine Sensor & UI Kompas Kiblat Digital)

### Added & Changed
- **Engine Sensor Kompas Kiblat Stabil & Akurat (`src/services/qiblaCompassEngine.ts`, `src/features/worship/QiblaCompassView.tsx`, `.github/workflows/release-apk.yml`)**:
  - Menambahkan bridge native Android **`NashiraCompassBridge.java`** (`NashiraAndroidCompass`) berbasis `Sensor.TYPE_ROTATION_VECTOR` (dengan fallback `TYPE_GEOMAGNETIC_ROTATION_VECTOR`, remapping rotasi layar, pembacaan `pitchDeg`/`rollDeg`, tingkat `accuracy`, dan pemulihan otomatis saat `visibilitychange`).
  - Memprioritaskan stream native & `deviceorientationabsolute` secara eksklusif; event `deviceorientation` biasa diblokir agar tidak pernah menimpa heading akurat, dan hanya dipakai bila `ev.absolute === true`, `webkitCompassHeading` tersedia (iOS), atau tidak ada sinyal absolut setelah `1500ms`. Jika tidak ada respons sensor setelah `3200ms`, aplikasi otomatis beralih rapi ke **Mode Manual**.
- **Smoothing EMA + Rotasi Kontinu Unwrapped (`src/services/qiblaCompassEngine.ts`, `src/features/worship/QiblaCompassView.tsx`)**: Menggunakan `requestAnimationFrame` dengan filter *low-pass* eksponensial (`alpha = 0.14`) serta perhitungan sudut terpendek aman modulo (`shortestArcDeltaDeg`) agar lintasan `359° ↔ 0°` berputar halus `2°` tanpa loncat balik `358°`.
- **Deteksi Kemiringan, Penguncian Kiblat & Arah Mata Angin Tegak (`src/features/worship/QiblaCompassView.tsx`)**:
  - Menampilkan banner peringatan *"Pegang ponsel mendatar untuk akurasi maksimal"* saat `|beta| > 35°` atau `|gamma| > 35°`.
  - Mengubah aksen ring luar & jarum Ka’bah menjadi hijau/primer dengan status **`Tepat ke Arah Kiblat`** dan getaran halus satu kali (`navigator.vibrate?.(40)`) saat `|deltaToQibla| <= 4°`.
  - Merender label mata angin *counter-rotated* tegak **`U` / `UTARA`** (merah tegas `#DC2626`), **`T` / `TIMUR`**, **`S` / `SELATAN`**, dan **`B` / `BARAT`**, penunjuk arah atas yang tegas, serta mempertahankan kartu `Arah Kiblat`, `Hadap Saat Ini`, dan `Jarak Ka’bah`.
- **Google Qibla Finder & Kalibrasi `∞` (`src/features/worship/QiblaCompassView.tsx`)**: Menambahkan tombol Material 3 Expressive **`Gunakan Google Qibla Finder`** (`https://qiblafinder.withgoogle.com/`) dan kartu panduan kalibrasi angka 8 (`∞`) yang otomatis disorot saat akurasi sensor rendah.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.0.14-rc`** (`versionCode = 100143`).

## [1.0.13-rc] — 2026-12-20 (Hero Card Non-Interaktif, Lokalisasi Penuh ID/EN, Sapaan Profil, PTR In-Flow & Header Frosted-Fade)

### Added & Changed
- **Halaman Profil — Hero Card Non-Klik & Rename `Manage Profile` / `Kelola Profil` (`src/features/settings/LainnyaView.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/App.tsx`, `src/components/profile/profileData.ts`)**: Mengubah Hero Profile Card menjadi elemen ringkasan statis (`<div>`, `cursor-default`, tanpa `onClick` / efek tekan / chevron `>`) dan mengubah label menu **`My Profile`** menjadi **`Manage Profile`** (`EN`) / **`Kelola Profil`** (`ID`).
- **Lokalisasi Penuh `ID` vs `EN` (`src/data/i18n.ts`, `src/features/settings/LainnyaView.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/features/dashboard/BerandaView.tsx`, `src/App.tsx`)**: Menambahkan namespace kamus `profile` lengkap pada `ID_STRINGS` dan `EN_STRINGS`, memperbarui `ID_STRINGS.nav.akun` (`Profil`), `ID_STRINGS.beranda.heroBadge` (`Teman Ibadah Islami Anda`), `brandTagline` sidebar, seluruh sub-halaman (`Kelola Profil`, `Kata Sandi & Keamanan`, `Tanya Jawab (FAQ)`, `Kebijakan Privasi`, `Bantuan & Dukungan`, `Masukan`, `Tentang NASHIRA`), tombol kembali, pill provider email, dan toast.

### Fixed
- **Sumber Nama Sapaan Beranda (`src/services/profileService.ts`, `src/App.tsx`)**: Memprioritaskan `profile.fullName` (sinkron real-time melalui `nashira-profile-updated`) sebagai sumber nama sapaan `"Assalamu’alaikum, ..."` sebelum fallback ke `authUser.displayName`, sehingga menampilkan nama depan pengguna (mis. `Ferry`) bukan nama akun Google mentah.
- **Posisi Pull-to-Refresh Beranda (`src/features/dashboard/BerandaView.tsx`)**: Mengganti indikator `fixed` yang menimpa chip lokasi pada kartu jadwal sholat menjadi indikator *in-flow* ringkas tepat di atas sapaan `"Assalamu’alaikum,"` yang mengembang halus saat ditarik/disegarkan.
- **Sticky Header Frosted-Blur Fading (`src/index.css`, `src/styles/profile-settings.css`, `src/components/shell/HeaderChrome.tsx`)**: Mengembalikan efek gradasi *frosted-blur* memudar transparan tanpa `border-bottom`/`box-shadow` keras di seluruh header dengan `-bottom-3` pada layer scrim sambil mempertahankan `z-index: 40` agar bebas bleed-through avatar/tombol.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.0.13-rc`** (`versionCode = 100133`).

## [1.0.12-rc] — 2026-12-20 (Header Solid-Opaque, Navigasi Profile 1-Tahap, Normalisasi 6 Bingkai Avatar & Toast/PTR Presisi)

### Added & Changed
- **Penggabungan `Settings` ke Halaman `Profile` (`src/features/settings/LainnyaView.tsx`, `src/App.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/components/profile/profileData.ts`)**: Menghapus layar perantara **Settings** dan menyusun seluruh menu langsung di **Profile** dalam 4 grup tanpa duplikasi (**Account**, **Preferences**, **Security & Data**, **Support & Info**); seluruh tombol *Back* sub-halaman kini kembali langsung ke **Profile**.
- **Perapihan Field `Email Akun` & `Username` (`src/features/settings/ProfileSubViews.tsx`)**: Memindahkan pill **`Connected • Google` / `Connected • Facebook` / `Email`** ke sisi kanan di dalam kotak input email menggantikan ikon gembok dengan teks *muted accent*, serta menghapus pill `Terkunci` dan ikon gembok dari field `Username` terkunci sambil mempertahankan status *read-only* dengan aksen warna primer lembut.
- **Normalisasi 6 Bingkai Avatar, Hero Card & Chip `Ubah Foto` (`src/components/profile/avatarFrames.ts`, `src/components/profile/FramedAvatar.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/features/settings/LainnyaView.tsx`)**: Menetapkan diameter foto bulat 100% seragam (`UNIFORM_INNER_RATIO = 0.61`) di seluruh 6 bingkai, memperbarui deskripsi `emerald-minimal` ke cincin emerald glossy dual-layer, memindahkan tombol kamera keluar dari medali `N` menjadi chip **`Ubah Foto`**, mengganti ikon judul **Bingkai Foto Profil** menjadi `Award`, dan menambahkan ambient glow + pola geometris islami + chip peran/kota pada Hero Card **My Profile**.

### Fixed
- **Sticky Header Solid-Opaque (`src/styles/profile-settings.css`, `src/index.css`, `src/components/shell/HeaderChrome.tsx`, `src/components/shell/TopAppBar.tsx`, `src/components/ContinuousReader.tsx`, `src/features/reading/QuranView.tsx`, `src/components/NashiraShell.tsx`, `src/features/settings/ProfileSubViews.tsx`)**: Mengganti header gradasi transparan dengan latar solid rapat (`98%` + `blur(18px)` + border bawah halus) dan `z-index: 40` agar tidak pernah tembus atau tertindih konten scroll.
- **Toast Solid-Opaque Ringkas (`src/components/GlobalToast.tsx`)**: Memperkecil padding/font, mengatur `maxWidth: min(86vw, 310px)`, menurunkan posisi ke `calc(74px + env(safe-area-inset-bottom))`, dan memakai latar solid-opaque sesuai token tema aktif.
- **Pull-to-Refresh Beranda (`src/features/dashboard/BerandaView.tsx`)**: Memperkecil indikator menjadi `36px` (`w-9 h-9`), menaikkan posisi tepat di bawah header Beranda, dan menyesuaikan warna dinamis `var(--nashira-primary-container)` / `var(--nashira-primary)`.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `.github/workflows/release-apk.yml`)**: Naik ke **`v1.0.12-rc`** (`versionCode = 100114`).

## [1.0.11-rc] — 2026-12-20 (Bingkai Profil V2, Segel Verified Dinamis & Penggantian Penuh Seluruh Ikon `Sparkles`)

### Added & Changed
- **Segel `Verified` Dinamis (`src/components/profile/VerifiedSealIcon.tsx`)**: Memperbarui path inline SVG segel 8-lekuk tumpul membulat (*soft scalloped seal*) dengan centang tebal membulat persis referensi, memakai `--nashira-primary` dan `--nashira-on-primary` di seluruh palet Light & Dark mode serta tampil konsisten di Hero Card **Profile**, Hero Card **My Profile**, dan pill **`Verified`** menu **My Profile**.
- **Audit & Penggantian Penuh Seluruh Ikon `Sparkles` (`src/`)**: Mengganti 100% ikon `Sparkles` yang tersisa di seluruh 13 berkas aplikasi (`DailyIbadahTrackerCard`, `BerandaView`, `DzikirDoaView`, `CariAyatView`, `QuranView`, `PanduanSholatView`, `TutorialIbadahView`, `KalenderHijriahView`, `KomunitasHub`, `PrayerWidgetModal`, `NotificationCenterModal`, `PrayerReminderPanel`, `InAppPrayerAlertBanner`) dengan ikon `lucide-react` yang spesifik dan unik (`Sunrise`, `Sunset`, `BookMarked`, `Feather`, `ScrollText`, `BookmarkCheck`, `HelpCircle`, `HandHeart`, `MoonStar`, `FolderPlus`, `LayoutDashboard`, `SunMedium`, `SunMoon`).
- **Pembaruan Bingkai Foto Profil V2 (`public/assets/frames/*.png`, `src/components/profile/avatarFrames.ts`, `src/components/profile/FramedAvatar.tsx`)**: Memasang seluruh 5 PNG transparan `512×512` RGBA versi V2 (`emerald-mihrab.png`, `verified-nashira.png`, `cahaya-tilawah.png`, `istiqomah-dzikir.png`, `khatam-majelis.png`) disertai kalibrasi presisi `innerScale` dan `innerCenterYPercent` sesuai bukaan transparan tiap bingkai.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.11-rc`** (`versionCode = 100113`).

## [1.0.10-rc] — 2026-12-20 (Ikon Pembaruan & About Baru + Live Progress Bar APK In-App & Notification Bar)

### Added & Changed
- **Penggantian Ikon `Sparkles` (`src/components/ApkUpdateModal.tsx`, `src/features/settings/LainnyaView.tsx`)**: Mengganti ikon `Sparkles` pada header bottom sheet **Pembaruan Tersedia** menjadi **`ArrowDownToLine`** dan ikon `Sparkles` pada judul **Fitur Utama NASHIRA** di halaman **About NASHIRA** menjadi **`Layers`** sehingga tampil tegas, unik, dan bebas duplikasi.
- **Live Progress Bar Unduhan APK Material 3 Expressive (`src/components/ApkDownloadProgressCard.tsx`, `src/components/ApkUpdateModal.tsx`, `src/features/settings/LainnyaView.tsx`, `src/services/apkUpdateService.ts`, `src/hooks/useApkUpdater.ts`)**: Mengganti spinner statis dengan linear progress bar Material 3 Expressive lengkap dengan persentase real-time (`0%–100%`), ukuran terunduh/total (`MB`), kecepatan transfer, urutan status (*Menyiapkan pembaruan…* → *Mengunduh APK…* → *Membuka pemasang…*), tombol **Pasang Sekarang** (dengan reset otomatis bila dialog batal ditutup), serta penanganan error ramah Bahasa Indonesia + tombol **Coba Lagi**.
- **Progress Unduhan APK Native di Notification Bar Android (`.github/workflows/release-apk.yml`)**: Mengupgrade `NashiraUpdaterBridge.java` dengan channel khusus **`nashira_apk_updates`** (`IMPORTANCE_LOW`, senyap, `setOnlyAlertOnce(true)`), `NotificationCompat.Builder.setProgress(100, pct, false)`, pengecekan aman izin `POST_NOTIFICATIONS` Android 13+, notifikasi selesai dengan `PendingIntent` ke pemasang APK (`FileProvider`), serta notifikasi error ramah pengguna.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.10-rc`** (`versionCode = 100103`).

## [1.0.9-rc] — 2026-12-20 (Sapaan Beranda, Segel Verified Dinamis, Bingkai Avatar PNG, Kunci Username/Email, Biometric Lock Native, Coming soon 2FA & Global Toast Portal)

### Added & Changed
- **Sapaan Nama Pengguna & Pull-to-Refresh Beranda (`src/features/dashboard/BerandaView.tsx`, `src/App.tsx`)**: Menampilkan nama panggilan singkat pengguna login dengan aksen gradien `--nashira-primary` di samping `"Assalamu’alaikum,"` (fallback bersih tanpa koma menggantung saat Mode Offline), serta memosisikan lingkaran *pull-to-refresh* tepat di bawah bilah header Beranda dengan animasi pegas Material 3 Expressive agar tidak menutupi kartu jadwal sholat.
- **Segel `Verified` Dinamis & Hero Card Tonal (`src/components/profile/VerifiedSealIcon.tsx`, `src/features/settings/LainnyaView.tsx`, `src/features/settings/ProfileSubViews.tsx`)**: Mengganti SVG segel menjadi bentuk 8-lekuk tumpul membulat dinamis mengikuti `--nashira-primary` dan `--nashira-on-primary` di semua palet Light & Dark, serta memberi *tinted surface* harmonis ber-border halus dan ambient glow lembut pada kartu hero **Profile** & **My Profile**.
- **Integrasi 5 Bingkai Avatar PNG `512×512` (`src/components/profile/avatarFrames.ts`, `src/components/profile/FramedAvatar.tsx`, `public/assets/frames/*.png`)**: Memasang `emerald-mihrab.png`, `verified-nashira.png`, `cahaya-tilawah.png`, `istiqomah-dzikir.png`, dan `khatam-majelis.png` pada 6 slot bingkai dengan kompatibilitas `avatarFrameId` Firestore tetap terjaga, serta mengganti ikon judul **Bingkai Foto Profil** menjadi `Frame` yang presisi.
- **Kunci Username & Email Akun + Pill Provider (`src/features/settings/ProfileSubViews.tsx`)**: Mengunci **Username** secara permanen setelah disimpan (label `Terkunci` + menyembunyikan `x/20`, saran, chip, dan tombol acak ulang), serta mengunci **Email Akun** (`readOnly`) lengkap pill **`Connected • Google`**, **`Connected • Facebook`**, atau **`Email`**.
- **Biometric Lock Native Android + Lock Gate (`src/services/biometricService.ts`, `src/components/BiometricLockGate.tsx`, `.github/workflows/release-apk.yml`)**: Menambahkan `NashiraBiometricBridge` berbasis `androidx.biometric:biometric:1.1.0` (`USE_BIOMETRIC`, `USE_FINGERPRINT`, keep rules R8/ProGuard), verifikasi asli sebelum aktivasi toggle, degradasi halus di browser/PWA, serta *Lock Gate* otomatis saat launch/resume (dengan toleransi jeda dialog OAuth/kamera) dan fallback **App Passcode (PIN)**.
- **2-Step Verification → `Coming soon` (`src/features/settings/ProfileSubViews.tsx`, `src/services/profileService.ts`)**: Menghapus toggle ON/OFF palsu dan menggantinya dengan pill **`Coming soon`** bertema Material You yang menampilkan toast `"Fitur 2-Step Verification segera hadir"` saat diketuk, serta menormalisasi nilai lama `twoFactorEnabled` ke `false`.

### Fixed
- **Global Toast Portal (`src/components/GlobalToast.tsx`, `src/App.tsx`, `src/features/settings/LainnyaView.tsx`, `src/components/auth/NashiraAuthFlow.tsx`, `src/components/auth/NashiraAuthModal.tsx`)**: Menyatukan seluruh toast via `createPortal(..., document.body)` agar selalu muncul rapi di bagian bawah di atas *floating pill navbar* tanpa bertumpuk atau menutupi kartu menu.
- **Teks Duplikat Quiet Mode (`src/features/settings/LainnyaView.tsx`)**: Memperbaiki subjudul dari `"Aktif (Aktif · Sisa 2 jam) · Adzan wajib tetap bunyi"` menjadi **`"Aktif · Sisa 2 jam · Adzan wajib tetap bunyi"`**.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.9-rc`** (`versionCode = 100093`).

## [1.0.8-rc] — 2026-12-20 (Reservasi Username Developer `@itsmefsw`)

### Fixed & Secured
- **Pengecualian Reserve `@itsmefsw` untuk Developer (`src/components/profile/usernameUtils.ts`, `src/services/authService.ts`, `src/features/settings/ProfileSubViews.tsx`, `firestore.rules`)**: Menjaga **`@itsmefsw`** tetap terblokir bagi pengguna biasa atau email belum terverifikasi, namun mengizinkannya khusus bagi email developer terverifikasi (`fsurya1992@gmail.com`) baik saat pengecekan *real-time* maupun klaim dokumen `/usernames/itsmefsw` di Firestore.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.8-rc`** (`versionCode = 100083`).

## [1.0.7-rc] — 2026-12-20 (Login Facebook Firebase Auth, Auto-Hide Progress Verified & Badge Teks Verified)

### Added & Changed
- **Login Facebook via Firebase Authentication (`src/services/firebase.ts`, `src/services/authService.ts`, `src/components/auth/NashiraAuthFlow.tsx`, `src/components/auth/NashiraAuthModal.tsx`, `src/styles/auth.css`, `src/App.tsx`)**:
  - Mengganti toast *Coming soon* pada tombol sosial Facebook dengan `signInWithFacebook()` berbasis Firebase **`FacebookAuthProvider`** (scope: `email`, `public_profile`).
  - Memakai `signInWithPopup` sebagai alur utama dengan fallback otomatis ke `signInWithRedirect` dan pemulihan sesi `consumeAuthRedirectResult()` (`getRedirectResult`) saat aplikasi dimuat pada browser mobile, WebView, atau PWA.
  - Penanganan error ramah Bahasa Indonesia untuk `auth/account-exists-with-different-credential`, `auth/popup-closed-by-user` (toast ringan tanpa error keras), `auth/unauthorized-domain`, serta gangguan jaringan.
  - Profil dasar (`displayName`, `email`, `photoURL`) otomatis tersinkronisasi ke state dan Firestore `/users/{uid}` seperti alur Google Sign-In; tombol **Apple** tetap *Coming soon*, tombol **Google** dan **Lanjut Tanpa Akun (Mode Offline)** tetap utuh tanpa secret/token di kode sumber.
- **Auto-Hide Kartu Progress `Verified` di My Profile (`src/features/settings/ProfileSubViews.tsx`)**: Menyembunyikan otomatis kartu progress bar beserta daftar 4 syarat wajib ketika progress mencapai **100%** tanpa celah kosong berlebih di antara hero card dan bagian **Bingkai Foto Profil**.
- **Badge + Teks `Verified` di Baris Menu My Profile (`src/features/settings/LainnyaView.tsx`)**: Menampilkan kembali ikon segel bintang 8 sudut emerald beserta teks **`Verified`** sejajar rapi di kanan baris **My Profile** (grup *Account*) sebelum ikon chevron `>` ketika akun berstatus verified.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.7-rc`** (`versionCode = 100073`).

## [1.0.6-rc] — 2026-12-20 (Profile Verified Islami, `@username`, 6 Bingkai Avatar, Perapihan Update APK & Perbaikan Ikon Password)

### Added & Changed
- **Kontak Pengembang About NASHIRA (`src/features/settings/LainnyaView.tsx`)**: Mengubah baris **Kontak Pengembang** menjadi **`itsmefsw`** dengan hyperlink ke `https://itsmefsw-portfolio.ai.studio` (`target="_blank" rel="noopener noreferrer"`) beserta ikon `ExternalLink` yang seragam dengan baris **Repositori**.
- **Perapihan Notifikasi Update APK (`src/components/ApkUpdateModal.tsx`, `src/services/apkUpdateService.ts`, `public/version.json`)**: Menghapus seluruh banner/peringatan migrasi paket lama (`id.nashira.tahlil.fsw` → `com.nashira.fsw`) dan properti `requiresFreshInstall` karena aplikasi sudah berjalan penuh di `com.nashira.fsw`.
- **Redesign Kartu Atas Profile + Segel Verified Islami + `@username` (`src/features/settings/LainnyaView.tsx`, `src/features/settings/ProfileSubViews.tsx`, `src/components/profile/VerifiedSealIcon.tsx`, `src/components/profile/usernameUtils.ts`, `src/services/authService.ts`, `src/services/profileService.ts`, `firebase-blueprint.json`, `firestore.rules`)**:
  - Menghapus pill `● Online` dan menyembunyikan email dari kartu hero atas Profile, menggantinya dengan `@username` di atas gradien emerald *primary-container* lembut.
  - Mengganti pill `Verified` dengan segel bintang 8 sudut (*Rub el Hizb*) emerald-mint bercentang putih.
  - Menambahkan input `Username` di **My Profile** dengan normalisasi otomatis (`a-z`, `0-9`, `.`, `_`, 4–20 karakter), cek ketersediaan *real-time* (debounced) ke koleksi Firestore `/usernames/{username}` (+ fallback lokal), peringatan merah jika sudah dipakai, serta saran username islami acak (chip siap ketuk + tombol **Acak ulang**).
- **4 Syarat Wajib Badge Verified + Progress Bar (`src/components/profile/profileData.ts`, `src/features/settings/ProfileSubViews.tsx`, `src/features/settings/LainnyaView.tsx`)**: Badge `Verified` 100% hanya tercapai jika Google Sign-In aktif, PIN/Passcode aplikasi aktif, foto profil terpasang, dan seluruh data diri My Profile lengkap (dilengkapi progress bar rounded pill `0%–100%` dan checklist interaktif).
- **6 Bingkai Avatar Islami (`src/components/profile/avatarFrames.ts`, `src/components/profile/FramedAvatar.tsx`, `src/services/frameProgressService.ts`)**: Menambahkan katalog bingkai **Tanpa Bingkai**, **Emerald Minimal**, **Bingkai Verified**, **Cahaya Tilawah** (7 sesi baca), **Istiqomah Dzikir** (streak 7 hari), dan **Khatam & Majelis** (1 majelis aktif non-contoh / 1 khatam selesai), terhubung otomatis ke pembacaan Al-Qur'an/Yasin/Tahlil/Doa, Tasbih, dan Mutaba'ah.

### Fixed
- **Sinkronisasi Ikon Mata Kata Sandi (`src/components/auth/NashiraAuthFlow.tsx`)**: Memperbaiki toggle visibilitas password agar independen antara form **Masuk** (`showLoginPw`) dan **Buat Akun** (`showRegPw`), dengan `Eye` saat tersembunyi (`type="password"`) dan `EyeOff` saat terlihat (`type="text"`).
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.6-rc`** (`versionCode = 100063`).

## [1.0.5-rc] — 2026-12-19 (Native Android Google Sign-In & Fingerprints SHA-1/SHA-256 Otomatis)

### Fixed & Added
- **Native Android Google Sign-In Bridge (`.github/workflows/release-apk.yml`, `src/services/authService.ts`, `src/services/firebase.ts`)**: Menambahkan `NashiraGoogleAuthBridge` (Google Play Services `play-services-auth:21.3.0`) dengan `ActivityResultLauncher` di `MainActivity` sehingga login Google di APK Android **`com.nashira.fsw`** menggunakan pemilih akun bawaan Android + `signInWithCredential` — tanpa melempar pengguna ke tab Chrome rusak (`The requested action is invalid.`) atau error `Authorized Domains`.
- **Pengaman WebView & Durasi Toast Error (`src/services/authService.ts`, `src/components/auth/NashiraAuthModal.tsx`)**: Mencegah fallback `signInWithPopup` / `getRedirectResult` berjalan di dalam WebView Android native, meneruskan secret opsional `VITE_FIREBASE_OAUTH_CLIENT_ID`, dan memperpanjang durasi toast error menjadi 6,5 detik agar panduan perbaikan mudah dibaca.
- **Sidik Jari Publik SHA-1 & SHA-256 Otomatis (`.github/workflows/release-apk.yml`)**: Mencetak `SHA-1` dan `SHA-256` dari keystore rilis ke `$GITHUB_STEP_SUMMARY` tanpa menampilkan kata sandi agar mudah disalin ke Firebase Console (*Project Settings → Add app → Android*).
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.5-rc`** (`versionCode = 100053`).

## [1.0.4-rc] — 2026-12-19 (Injeksi GitHub Secrets `VITE_FIREBASE_*` ke Build APK)

### Fixed & Changed
- **Injeksi `VITE_FIREBASE_*` di Build APK (`.github/workflows/release-apk.yml`)**: Menambahkan 7 encrypted GitHub Actions Secrets (`VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_DATABASE_ID`) dan meneruskannya ke langkah `npm run build` sehingga konfigurasi Firebase aktif langsung di dalam APK Android.
- **Bump Versi (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.4-rc`** (`versionCode = 100043`).

## [1.0.3-rc] — 2026-12-19 (Full-Screen Auth Gate & Integrasi Penuh Firebase Google/Email Auth)

### Added & Changed
- **Full-Screen Front Auth Gate (`App.tsx`, `NashiraAuthModal.tsx`, `authService.ts`)**: Memindahkan `<NashiraAuthFlow />` menjadi gerbang masuk penuh di depan aplikasi tepat setelah splash/onboarding selesai — tanpa *bottom navigation bar*, tanpa header aplikasi, dan tanpa tombol tutup `X`. Pilihan **Lanjut Tanpa Akun (Mode Offline)** disimpan di `localStorage` (`nashira_auth_gate_dismissed = 'offline'`). Tombol **Sign In** di tab **Profile** membuka ulang halaman login dengan tombol kembali, sementara **Sign Out** menghapus sesi dan mengembalikan pengguna ke Auth Gate.
- **Integrasi Penuh Firebase Authentication & Cloud Sync (`src/services/firebase.ts`, `src/services/authService.ts`, `firebase-blueprint.json`, `firestore.rules`)**: Inisialisasi aman dari variabel `VITE_FIREBASE_*` (atau konfigurasi lokal AI Studio Preview tanpa commit secret), `signInWithGoogle()` (`signInWithPopup` + fallback `signInWithRedirect` untuk mobile/WebView), `signInWithEmail()`, `signUpWithEmail()` + `updateProfile()`, `sendPasswordReset()`, `signOutUser()`, listener `onAuthStateChanged`, aturan keamanan Firestore ketat (`/users/{userId}`), serta sinkronisasi profil opsional saat **Cloud Sync** aktif.
- **Sinkronisasi Status Akun ke `Profile` & `My Profile` (`LainnyaView.tsx`)**: Menampilkan lencana **`Online`** serta mengisi otomatis nama, email, foto profil/inisial, dan mengaktifkan **Cloud Sync** saat berhasil login; saat offline tetap menampilkan **Mode Offline · Belum masuk akun** dan tombol **Sign In**.
- **Bump Versi & Manifest (`shared/domain/models.ts`, `package.json`, `public/version.json`, `release-apk.yml`)**: Naik ke **`v1.0.3-rc`** (`versionCode = 100033` sesuai rumus `docs/VERSIONING.md`).

## [1.0.2-rc] — 2026-12-19 (Migrasi `com.nashira.fsw` & Redesign Auth/Profile/Settings)

- **Migrasi Application ID & Kontak Pengembang**: Application ID resmi berpindah dari `id.nashira.tahlil.fsw` ke **`com.nashira.fsw`** dan email pengembang diperbarui ke **`fsurya1992@gmail.com`** (nama repositori tetap `itsmeferry/nashira.tahlil`).
- **Notifikasi Update Lintas Paket (`public/version.json`, `apkUpdateService.ts`, `ApkUpdateModal.tsx`)**: Endpoint cek update GitHub Releases tetap tidak berubah agar APK lama tetap menerima notifikasi pembaruan dengan banner migrasi paket berbahasa Indonesia, tombol **Unduh APK Baru**, dan pintasan cepat **Data & Backup**.
- **Urutan Aman Migrasi Pengguna Lama**:
  1. **Export Backup JSON** di APK lama melalui menu **Data & Backup** (atau aktifkan Cloud Sync).
  2. **Install APK `com.nashira.fsw`** (terpasang berdampingan tanpa menimpa versi lama).
  3. **Import JSON / Login Google** di APK baru untuk memulihkan seluruh data.
  4. **Uninstall APK lama (`id.nashira.tahlil.fsw`)** setelah data dipastikan aman.
- **Laman Masuk 3 Layar (`NashiraAuthFlow.tsx`, `NashiraAuthModal.tsx`, `authService.ts`)**: Integrasi Masuk, Buat Akun, dan Verifikasi Kode OTP 4 digit dengan logo dinamis resmi, Google Sign-In aktif, Apple/Facebook *Coming soon*, dan tombol **Lanjut Tanpa Akun (Mode Offline)**.
- **Redesign Profile, My Profile & Settings Tanpa Duplikasi (`LainnyaView.tsx`, `ProfileSubViews.tsx`)**: Tab **Profile** dengan kartu pengguna & badge `✓ Verified` otomatis, halaman **My Profile**, **Settings** bergrup (tanpa kartu login inline), **Password & Security**, **FAQ**, **Privacy Policy**, **Help & Support**, **Feedback**, dan **About NASHIRA**.

## [1.0.1-rc] — 2026-12-19 (Release Candidate Pertama: Backup AES-GCM Opsional, UI Login & Sinkron Jadwal Offline, Pembersih Cache Audio, Akurasi Widget & Polesan Material You)

### Added — Keamanan Backup & Sinkronisasi Jadwal Offline
- **Backup Terenkripsi AES-GCM 256-bit Opsional (`cryptoBackupService.ts`, `LainnyaView.tsx`, `App.tsx`)**: Pengguna dapat mengunci berkas cadangan dengan kata sandi (PBKDF2-SHA256, 120.000 iterasi) atau tetap mengekspor JSON biasa; saat impor, berkas terenkripsi otomatis terdeteksi dengan prompt pembuka kata sandi aman di dalam aplikasi.
- **Kartu Akun & Login Google Opsional (`AccountSyncCard.tsx`, `LainnyaView.tsx`)**: Menampilkan status **Mode Lokal** yang transparan tanpa memblokir fitur ibadah harian serta tombol **Masuk dengan Google** siap hubung ketika layanan cloud diaktifkan pada tahap berikutnya.
- **Sinkronisasi Paket Jadwal Majelis Offline (`ScheduleSyncBundleModal.tsx`, `KomunitasHub.tsx`)**: Pengurus & anggota dapat membagikan atau mengimpor paket jadwal + petugas (`.json` / `.enc.json` AES-GCM) beserta ringkasan teks siap kirim WhatsApp dengan penggabungan otomatis anti-duplikat.

### Improved — Manajer Audio Luring, Akurasi Widget & Transisi Material You
- **Ringkasan Kuota & Pembersih Cache Audio (`offlineMurottalService.ts`, `OfflineMurottalManagerPanel.tsx`)**: Menambahkan deteksi berkas cache yatim (`findOrphanedCacheUrls`), ringkasan penggunaan `navigator.storage.estimate()`, tombol **Bersihkan Cache Usang**, serta **Hapus Semua** dengan konfirmasi dua langkah.
- **Akurasi Pergantian Waktu Widget Android & Kontras Siang (`release-apk.yml`, `PrayerWidgetModal.tsx`)**: `NashiraWidgetHelper.java` kini menghitung ulang `nextLabel`, `nextTime`, dan sorotan slot `isNext` langsung terhadap jam zona waktu aktif agar tidak tertahan pada jadwal lama setelah waktu sholat lewat, disertai penguatan scrim keterbacaan siang hari.
- **Polesan Kurva Animasi Material You (`src/index.css`)**: Menyeragamkan kurva *emphasized decelerate* (`cubic-bezier(0.2, 0, 0, 1)`) pada transisi halaman (`nashira-view-enter`), tab swipe, lembar bawah, dialog, dan umpan balik sentuh `.nashira-tap` dengan tetap menghormati `prefers-reduced-motion`.

## [0.4.1-beta] — 2026-12-19 (Presisi Header Home, Scrim Blur Header/Footer, Gestur Geser Tab Horizontal, dan Audit Ikon Unik)

### Improved — Header Presisi 44px & Scrim Blur Halus
- **Penyelarasan Header Home Piksel-Demi-Piksel (`TopAppBar.tsx`, `HeaderChrome.tsx`, `App.tsx`, `ContinuousReader.tsx`)**: Menetapkan ukuran `NashiraBrandMark` `44px`, judul `"Home"` (`text-[20px] sm:text-[22px] leading-none`), dan tinggi luar `HeaderActionPill` tepat `44px` agar garis atas dan bawah logo sejajar persis dengan kapsul Notifikasi | Light/Dark.
- **Scrim Blur + Gradasi Gelap Halus Header & Footer (`src/index.css`, `HeaderChrome.tsx`, `BottomNavigationBar.tsx`)**: Memperkaya `.nashira-header-scrim` dan menambahkan `.nashira-footer-scrim` bercermin di belakang bilah navigasi bawah dengan `blur(14px) saturate(1.1)` serta gradasi pudar halus untuk mode terang maupun gelap.

### Added — Gestur Swipe Horizontal Antar-Tab
- **Hook `useHorizontalTabSwipe` (`src/hooks/useHorizontalTabSwipe.ts`)**: Mendukung navigasi usap kiri/kanan dengan ambang jarak/dominansi sumbu ketat serta pengaman anti-bentrok untuk input, slider, guliran horizontal, dan elemen `data-no-tab-swipe="true"` (seperti dial & slider Kompas Kiblat di `QiblaCompassView.tsx`).
- **Penerapan pada Dzikir & Doa, Khutbah & Ibadah (`DzikirDoaView.tsx`, `KhutbahView.tsx`, `IbadahHub.tsx`)**: Menghubungkan geser antar-tab lengkap animasi geser/pudar GPU (`prefers-reduced-motion` aman) dan gulir otomatis tombol tab aktif ke dalam bar horizontalnya.

### Fixed — Konsistensi & Keunikan Ikon Lintas Menu
- **Audit Deduplikasi Ikon (`SemuaMenuModal.tsx`, `BerandaView.tsx`, `IbadahHub.tsx`, `BacaanHub.tsx`, `LainnyaView.tsx`, `MaulidView.tsx`, `GlobalSearchModal.tsx`)**: Menghilangkan ikon kembar seperti `Sparkles`, `Feather`, `HeartHandshake`, dan `HandHeart` dengan pemetaan unik di 26 item Semua Menu, 9 ubin Menu Utama Beranda, dan 13 item Hub Ibadah.

## [0.4.0-beta] — 2026-12-17 (Mode Sesi Majelis Berurutan, Mode Tenang / Saat Majelis, Sinkronisasi Audio & Auto-Scroll 160Hz, dan Perapihan Header & Mini Audio)

### Added — Mode Sesi Majelis Sekali Ketuk & Toggle Mode Tenang
- **Mode Sesi Majelis Berurutan (`shared/domain/models.ts`, `JadwalView.tsx`, `SelametanView.tsx`, `ContinuousReader.tsx`, `TahlilView.tsx`, `BacaanHub.tsx`, `App.tsx`)**: Tombol **Mulai Sesi Majelis** pada kartu & detail **Jadwal Tahlil** serta kartu milestone **Hitung Selametan** langsung membuka rangkaian **MC → Surah Yasin → Tahlil → Doa** dengan *stage stepper* ringkas di pembaca, tombol pindah ke tahap berikutnya, serta injeksi otomatis nama **Tuan Rumah**, **Ahli Kubur**, dan **4 Peran Resmi**.
- **Toggle Cepat Mode Tenang / Saat Majelis (`prayerNotificationService.ts`, `useQuietMode.ts`, `NotificationCenterModal.tsx`, `LainnyaView.tsx`, `InAppPrayerAlertBanner.tsx`, `useApkUpdater.ts`, `ContinuousReader.tsx`)**: Menyediakan kontrol cepat **Mode Tenang** di Pusat Notifikasi, Pengaturan Pengingat Sholat, dan bilah Sesi Majelis dengan preset **Sampai Dimatikan**, **1 Jam**, dan **2 Jam** (auto-kadaluwarsa) untuk meredam suara, getar, toast dalam aplikasi, dan popup APK otomatis tanpa menghapus riwayat notifikasi serta tanpa mengganggu alarm Adzan sholat wajib.

### Fixed — Header Home, Tumpukan Mini Audio & Sinkronisasi Qira’ah + Auto-Scroll
- **Penyeimbangan Logo & Judul "Home" (`TopAppBar.tsx`)**: Memperbesar `NashiraBrandMark` (`38px`) dan menyelaraskan tipografi judul **"Home"** (`text-[18px] sm:text-[22px]`) dengan tinggi kapsul `HeaderActionPill` di pojok kanan atas tanpa mengganggu ukuran judul panjang di layar `360px`.
- **Penghapusan Tumpukan `GlobalMiniAudioBar` di Pembaca Aktif (`App.tsx`)**: Menyembunyikan `GlobalMiniAudioBar` saat pengguna sedang membuka pembaca kontinu (`continuousReaderActive`) atau mode layar penuh (`readingFullscreen`) agar bilah kapsul pembaca bawah tampil lapang tanpa bertumpuk, sementara mini-bar tetap muncul di luar halaman baca.
- **Kecepatan Qira’ah Natural, Highlight RAF & Auto-Scroll Tersinkron Audio (`recitationPlayer.ts`, `QuranView.tsx`, `ContinuousReader.tsx`)**: Menambahkan helper `applyAudioPlaybackRate` dengan `preservesPitch = true` agar kecepatan `0.5×–1.5×` berubah halus seketika tanpa mereset posisi audio, beralih ke loop `requestAnimationFrame` untuk sorotan kata 60–160Hz, dan mengaitkan kecepatan Auto-Scroll Al-Qur’an & Surah Yasin ke progres kata ayat aktif saat murottal diputar.

## [0.3.9-beta] — 2026-12-16 (Kapsul Bawah Ringkas, Auto-Scroll Yasin & Al-Qur’an, Otomatisasi Selametan 1–1000 Hari & Riwayat Navigasi Kembali)

### Improved — Pengalaman Membaca, Kapsul Navigasi & Panel Pengaturan Cepat
- **Miniaturisasi & Penempatan Ulang Kapsul Audio/Navigasi (`ContinuousReader.tsx`, `QuranView.tsx`)**: Memperkecil padding, tombol, ikon, dan teks counter pada kapsul navigasi bawah pembaca kontinu maupun mini-bar audio Al-Qur’an serta menurunkannya lebih dekat ke bilah navigasi bawah (`bottom-[calc(67px+...)]`) dengan celah aman terjaga.
- **Penghapusan `FloatingTypographyPill` & Pembatasan Auto-Scroll ke Al-Qur’an + Yasin (`BacaanHub.tsx`, `QuranView.tsx`, `ContinuousReader.tsx`)**: Menghapus pill pengaturan huruf mengambang agar tampilan bacaan lebih lapang dan membatasi mesin `requestAnimationFrame` Auto-Scroll hanya ketika pembaca **Al-Qur’an** (`QuranView`) atau **Surah Yasin** (`ContinuousReader` dengan `categoryKey === 'yasin'`) aktif, serta menghentikannya seketika saat tab tidak aktif, berpindah menu, atau aplikasi masuk latar belakang (`visibilitychange`).
- **Panel Pengaturan Cepat & Mode Layar Penuh Lebih Ringkas (`ContinuousReader.tsx`)**: Mengganti tombol pilihan kecepatan bacaan qari menjadi slider Material You `Android17Slider` (`0.5×–1.5×`, step `0.25×`), menutup panel pengaturan cepat otomatis ketika pengguna menggulir halaman ke bawah, serta merapatkan header dan kapsul navigasi di mode Layar Penuh (`fullscreen`).

### Fixed — Tata Letak Doa, Komunitas, Scroll Awal Atas, Tombol Kembali & Header `360px`
- **Penghapusan Celah Atas pada Tampilan Doa (`DzikirDoaView.tsx`)**: Menghilangkan baris ruang kosong di atas kartu detail Doa dan Wirid dengan menyatukan lencana nomor urutan (`12/19`) dan tombol **Bookmark** ke dalam satu kapsul pill di pojok kanan atas kartu.
- **Penyederhanaan Tampilan Komunitas (`KomunitasHub.tsx`)**: Menyembunyikan deretan chip pemilih ruang majelis ketika hanya ada 1 workspace (`workspaces.length > 1`) serta menyatukan tombol **Panduan 4 Peran** ke baris yang sama dengan kontrol segmen `Jadwal Tahlil | Petugas & Rotasi`.
- **Reset Posisi Scroll Atas, Riwayat Tombol Kembali & Responsivitas Header Qur’an (`App.tsx`, `TopAppBar.tsx`, seluruh hub bacaan)**: Memastikan perpindahan tab, sub-menu, dan pembaca selalu dimulai dari bagian teratas layar (kecuali lompat ke nomor ayat spesifik `surah:ayat`), melengkapi tumpukan riwayat tab (`navHistoryRef`) agar tombol Kembali menelusuri tab sebelumnya secara berurutan sebelum mengonfirmasi keluar di Beranda, dan menyesuaikan ukuran judul & pill header `TopAppBar` agar `"Al-Qur’an & Tafsir"` muat utuh tanpa terpotong bersama kapsul `Cari Ayat | Pengaturan` di layar `360px`.

### Added — Otomatisasi Penuh Hitung Selametan 1–1000 Hari (Aplikasi & Kalender HP)
- **Sinkronisasi Otomatis Simpan, Edit & Hapus (`SelametanView.tsx`, `selametanReminderService.ts`, `KalenderHijriahView.tsx`, `IbadahHub.tsx`, `App.tsx`, `release-apk.yml`)**: Menekan **Simpan Catatan** kini otomatis menjadwalkan seluruh 8 milestone Selametan (*Geblag Hari ke-1* hingga *Nyewu 1000 Hari*) ke **Jadwal Majelis**, **Kalender Hijriah aplikasi** (lengkap titik penanda & kartu agenda harian), **Pengingat H-1**, serta **Kalender HP** (melalui bridge native Android `CalendarContract` atau unduhan `.ics` multi-acara di Web/PWA); menambahkan tombol **Edit** catatan untuk memperbarui seluruh agenda terhubung tanpa duplikasi; menghapus berantai otomatis saat catatan dihapus; serta membersihkan tombol manual `Jadwalkan ke Majelis` dari setiap kartu milestone.

## [0.3.8-beta] — 2026-12-16 (Header Kontekstual Home & Pill Cari Ayat/Pengaturan Al-Qur’an)

### Changed — Kapsul Aksi Kontekstual `TopAppBar` & Header Direktori Al-Qur’an
- **Pill Notifikasi & Toggle Light/Dark Khusus di Home (`App.tsx`)**: Membatasi tampilan kapsul `HeaderActionPill` (**Bel Notifikasi + Toggle Terang/Gelap**) agar hanya dirender saat berada di halaman utama **Home / Beranda** (`activeNav === 'beranda' && !hasNestedBack`), sehingga seluruh tab utama lain dan sub-menu tampil lebih bersih tanpa tombol berulang di sudut kanan atas.
- **Pemindahan "Cari Ayat" & "Pengaturan" ke Header Al-Qur’an & Tafsir (`QuranView.tsx`, `BacaanHub.tsx`, `App.tsx`, `TopAppBar.tsx`)**: Menghapus baris tombol `Cari Ayat` & `Pengaturan` dari badan halaman direktori 114 surah sehingga teks deskripsi tampil langsung rapi di bawah header, lalu memindahkannya ke slot `topBarActions` pada `TopAppBar` dalam satu kontainer `HeaderActionPill` (`rounded-full` berkaca halus dengan pembatas `HeaderPillDivider`) yang terhubung langsung ke navigasi `cari-ayat` dan drawer pengaturan Al-Qur’an serta tetap responsif dengan judul `min-w-0 truncate` di layar `360px`.

## [0.3.7-beta] — 2026-12-16 (Penyeragaman Header Scrim & Kapsul Aksi Terpadu di Seluruh Halaman)

### Changed — Konsistensi Visual Header & Action Pill Lintas Halaman
- **Utilitas Bersama Header Scrim & Kapsul Aksi (`src/index.css`, `HeaderChrome.tsx`, `TopAppBar.tsx`)**: Mengekstrak kelas `.nashira-header-scrim` dan `.nashira-action-pill` beserta komponen bersama `HeaderScrimLayer`, `HeaderActionPill`, dan `HeaderPillDivider` agar seluruh header di aplikasi berbagi token, ketajaman gradasi, dan efek *backdrop blur* yang identik.
- **Penyeragaman Header Reader Kontinu (`ContinuousReader.tsx`)**: Menghapus `border-b`, `boxShadow`, dan latar `94%` solid pada header pembaca *Yasin, Tahlil, Wirid, Doa, Maulid, dan Khutbah*; menerapkan `HeaderScrimLayer`; serta menyatukan keempat tombol kanan (*Bookmark/Star*, *Daftar Isi*, *Fullscreen*, dan *Aa*) ke dalam satu kapsul `HeaderActionPill` bebas border individu dengan highlight aktif `primary-container` yang tetap ringkas di layar HP `360px`.
- **Penyeragaman Header Al-Qur’an Juz & Surah (`QuranView.tsx`)**: Menghapus `border-b` dan latar solid pada header mode **Juz** maupun **Surah**; menggabungkan tombol *Pilih Surah* dan *Pengaturan* di pembaca Surah ke dalam satu `HeaderActionPill` dengan pemisah `HeaderPillDivider` dan penempatan dropdown `surahPickerOpen` sejajar di bawah pill; serta menerapkan gaya kapsul dan tombol kembali yang seragam pada pembaca Juz.
- **Penyelarasan Header Legacy Shell (`NashiraShell.tsx`)**: Mengganti header `border-b` solid pada `NashiraShell` dengan `HeaderScrimLayer`, *safe-area* atas yang konsisten, serta pembungkus `HeaderActionPill`.

## [0.3.6-beta] — 2026-12-16 (Header Scrim Gradasi Halus, Kapsul Aksi Gabungan & Auto-Download APK Latar Belakang)

### Changed — Header Scrim Tanpa Garis Potong & Action Pill Terpadu
- **Header Gradient Scrim Halus (`TopAppBar`, `AppShell`)**: Menghapus `border-b` dan latar buram solid pada `<header>` lalu menggantinya dengan lapisan *smooth gradient scrim* bertahap (`--nashira-bg` ke `transparent` dengan `maskImage` + `backdrop-blur-[6px]`) sehingga konten gulir mengalir mulus di belakang header tanpa potongan garis kaku sembari tetap menjaga jarak atas awal (`scrollY = 0`) dan *safe-area* atas perangkat.
- **Penggabungan Kapsul Bel Notifikasi & Toggle Light/Dark (`App`)**: Menggabungkan tombol **Bel Notifikasi** dan tombol **Toggle Terang/Gelap** pada `topBarActions` menjadi satu kapsul *floating pill* `rounded-full` Material You berlapis kaca halus dengan jarak sentuh nyaman (`min-w-[42px] min-h-[42px]`), efek tekan `nashira-tap`, serta badge angka notifikasi belum dibaca yang tetap utuh di tepi bel.

### Changed — Alur Auto-Download APK Latar Belakang & Instalasi Manual
- **Pemisahan Unduhan Latar Belakang & Pemicu Instalasi Android (`NashiraUpdaterBridge`, `apkUpdateService`, `useApkUpdater`)**: Menambahkan `@JavascriptInterface downloadApkInBackground` pada `NashiraUpdaterBridge` (via helper unduhan ke berkas `.part` lalu rename aman) yang memancarkan status `ready` tanpa langsung memicu `triggerInstallIntent`; memperbarui `useApkUpdater` agar langsung mengunduh APK di latar belakang saat rilis baru terdeteksi (dengan penjagaan anti-duplikasi tag versi), membiarkan fallback non-native menyimpan `downloadedObjectUrl` tanpa memasang otomatis, dan hanya menjalankan pemasangan melalui `installDownloadedApk()` saat tombol **Update Sekarang** diklik.
- **Tampilan Modal Pembaruan Ringkas (`ApkUpdateModal`, `LainnyaView`)**: Menyembunyikan kotak bar progres unduhan beserta tombol **Batalkan Unduhan** sambil tetap mempertahankan header versi, kartu **Apa yang Baru** beserta badge ukuran APK, indikator tunggu ringkas *Menyiapkan Pembaruan…* saat unduhan latar belakang masih berjalan, tombol **Update Sekarang** begitu siap, serta pesan error + tautan unduh langsung via browser bila terjadi kendala.

## [0.3.5-beta] — 2026-12-16 (Kalender Hijriah Umm al-Qura Presisi, Sinkronisasi Tanggal Zona Waktu & Perbaikan Kalender/UI Menyeluruh)

### Fixed — Penanggalan Hijriah Umm al-Qura, Weton Konverter, Zona Waktu & Tampilan Kalender
- **Mesin Kalender Hijriah Presisi Umm al-Qura (`hijriCalendarService.ts`, `KalenderHijriahView.tsx`)**: Mengganti perhitungan aritmatika tabular yang bergeser −1 hari dengan tabel presisi Umm al-Qura (1356–1500 H / 1937–2077 M), sehingga `1 Desember 2026` tepat menjadi **21 Jumadil Akhir 1448 H**, `9 Desember 2026` = **29 Jumadil Akhir 1448 H**, `10 Desember 2026` = **1 Rajab 1448 H**, dan Ayyamul Bidh Rajab jatuh tepat pada `22–24 Desember 2026` (13–15 Rajab 1448 H).
- **Perbaikan Kalender Hijriah & Konverter (`KalenderHijriahView.tsx`)**: Menampilkan rentang dua bulan Hijriah pada header bulan (*Jumadil Akhir – Rajab 1448 H*), membatasi tanggal terpilih serta input konverter sesuai jumlah hari bulan (28–31 Masehi / 29–30 Hijriah), melengkapi nama hari pada hasil Weton konverter Hijriah → Masehi, serta membedakan visual **Hari Ini** (*ring*), **Tanggal Dipilih**, dan titik penanda **Momen / Puasa / Catatan**.
- **Sinkronisasi Tanggal Zona Waktu & Pergantian Tengah Malam (`BerandaView.tsx`, `prayerWidgetService.ts`, `RamadhanView.tsx`, `SelametanView.tsx`, `JadwalView.tsx`, `NashiraWidgetHelper.java`)**: Menghitung tanggal Masehi dan Hijriah di Beranda maupun Widget Android tepat sesuai zona waktu aktif (`WIB`/`WITA`/`WIT`), menambahkan penyegaran tanggal otomatis saat melewati pukul 00:00 di seluruh tab *keep-alive* dan widget layar utama Android, menyimpan status Tarawih Ramadhan secara persisten per tanggal, serta menghitung mundur Ramadhan/Syawal bebas selisih DST.
- **Pelokalan Judul Sub-Menu Ibadah & Tautan Peta Web (`App.tsx`, `IbadahHub.tsx`, `MasjidTerdekatView.tsx`)**: Melokalkan seluruh judul sub-menu Ibadah di `TopAppBar` (seperti *Hijri Calendar & Weton* / *Adhan Reminders* / *Qibla Compass* saat berbahasa Inggris), meneruskan bahasa aktif ke tampilan Kalender & Ramadhan, dan mencegah pengalihan tab SPA saat membuka tautan Google Maps di browser web.

## [0.3.4-beta] — 2026-12-13 (Panel Notifikasi Terstruktur + Swipe Hapus/Arsip, Blur Geser Bulat Halus, Perbaikan Toggle Dynamic Color & Judul Sub-Menu di Header Atas)

### Added — Pusat Notifikasi Tersegmentasi & Gestur Geser Dua Arah
- **Tata Letak Baru Pusat Notifikasi (`NotificationCenterModal`, `appStorageService`)**: Memperbarui panel notifikasi dengan pengelompokan tab **Belum Dibaca**, **Sudah Dibaca**, dan **Diarsipkan**, grup kategori **Hari Ini** & **Jadwal & Aktivitas** berpenghitung jumlah + tombol **Lihat Semua**, titik penanda belum dibaca, tombol cepat **Buka** / **Tandai Dibaca**, serta bilah bawah **Tandai semua dibaca** + **Atur** + **Hapus**.
- **Gestur Geser Kanan Hapus & Geser Kiri Arsipkan**: Menggeser kartu notifikasi **ke kanan** membuka panel merah **Hapus**, sedangkan menggeser **ke kiri** membuka panel **Arsipkan** (atau **Pulihkan** pada tab Arsip) dengan penyimpanan persisten ke IndexedDB/localStorage.

### Fixed — Ujung Menu Geser Horizontal, Toggle Material You Dynamic Color & Judul Sub-Menu Header
- **Transisi Ujung Geser Bulat Lembut (`HorizontalScrollMenu`)**: Menghilangkan efek potongan kotak kaca di dekat tombol `<` dan `>` pada WebView Android dengan lapisan pudar radial elips (`rounded-full`) dan micro-blur tepi melengkung.
- **Konsistensi Toggle Material You Dynamic Color (`LainnyaView`)**: Memperbaiki konflik saat Dynamic Color aktif di Android 12+—kini mengetuk salah satu dari 9 palet preset otomatis menonaktifkan Dynamic Color agar palet pilihan langsung diterapkan, dan indikator centang hanya muncul saat palet manual benar-benar aktif.
- **Judul Sub-Menu Langsung di Header Menempel (`App`, `BacaanHub`, `IbadahHub`, `KomunitasHub`, `LainnyaView`)**: Mempromosikan judul aktif seluruh sub-menu (*Wirid & Doa*, *Tema & Mode Tampilan*, *Zakat*, *Panduan Sholat*, *Naskah Khutbah*, *99 Asmaul Husna*, *Kalender Hijriah & Weton*, *Pengaturan Huruf*, dll.) ke `TopAppBar` teratas sambil membersihkan judul duplikat pada badan layar.

## [0.3.3-beta] — 2026-12-13 (Kapsul Bawah Outline-to-Filled, Blur Geser Rounded, Perapihan Pembaca & Filter Doa, Gabung Kartu Tahlil Kustom & Edit/Hapus Instan di Pembaca Tahlil)

### Changed — UI/UX Navigasi, Kartu Sholat & Geser Horizontal
- **Bilah Navigasi Bawah Dinamis Outline → Solid (`BottomNavigationBar`)**: Ikon menu nonaktif tampil minimalis hanya garis (*outline*) tanpa label dan tanpa bingkai lingkaran, lalu saat dipilih kapsul melebar dinamis menampilkan ikon terisi penuh (*filled/solid*) beserta nama tab (`Beranda`, `Bacaan`, `Ibadah` berikon bulan sabit, `Komunitas` berikon komunitas, `Akun`).
- **Pembersihan Kartu Jadwal Sholat & Pembaca Kontinu (`BerandaView`, `ContinuousReader`, `FloatingTypographyPill`)**: Menghapus tombol *reset/sync* di sudut kartu jadwal sholat Beranda (tetap tersedia rapi di Pengaturan), serta menghapus bilah cepat `(Arab | Latin | Arti ...)` yang menumpuk pada pemutar audio bawah di pembaca Yasin, Tahlil, Doa, dan MC agar ruang baca lebih lapang.
- **Filter Kebutuhan Doa Satu Baris & Ujung Geser Rounded Blur (`DzikirDoaView`, `HorizontalScrollMenu`)**: Menata deretan *chip* filter kebutuhan Doa menjadi satu baris geser yang rapi, sekaligus memperhalus ujung kiri/kanan `HorizontalScrollMenu` di dekat tombol panah `<` `>` menjadi lintasan membulat (`rounded-full`) dengan efek transisi *gradient mask* + `backdrop-blur` lembut.

### Added — Gabung Bacaan Tahlil & Edit/Hapus Instan Saat Membaca
- **Tahan & Geser untuk Menggabungkan Bacaan (`TahlilView`)**: Menghapus ikon titik enam (`GripVertical`) di atas nomor urut kartu Editor Tahlil Kustom serta menambahkan interaksi tekan-tahan lalu geser ke kartu lain untuk menampilkan **dialog konfirmasi penggabungan bacaan** lengkap penyuntingan judul & jumlah ulangan sebelum menyatukan teks Arab, Latin, dan terjemahan.
- **Edit & Hapus Ayat/Bacaan Langsung di Halaman Baca Tahlil (`TahlilView`, `ContinuousReader`)**: Setiap kartu bacaan Tahlil (baik *Tahlil Ringkas*, *Tahlil Lengkap*, maupun *Tahlil Kustom*) kini dilengkapi tombol **Edit** dan **Hapus** ringkas; mengedit atau menghapus bagian dari *Ringkas* maupun *Lengkap* akan otomatis menggandakan dan menyimpannya langsung sebagai **Tahlil Kustom baru** tanpa kehilangan posisi bacaan.

## [0.3.2-beta] — 2026-12-13 (Desain Kapsul Dinamis Android 17 Material You, Floating Pill Huruf, Auto-Scroll Eksklusif Al-Qur’an, Safe-Area Sticky Header & Performa Scroll 160Hz+)

### Added — UI/UX & Navigasi Material You
- **Bottom Navbar Kapsul Dinamis (`BottomNavigationBar`, `navigationConfig`)**: Mengubah bilah navigasi bawah ponsel menjadi kapsul mengambang *pill-in-pill* bergaya Android 17 Material You—tab aktif melebar dengan kapsul penuh berisi ikon & label, sementara tab tidak aktif tampil ringkas dan selaras (`Home`, `BookOpenText`, `MoonStar`, `Users`, `UserRound`).
- **Floating Pill Pengaturan Huruf (`FloatingTypographyPill`, `ContinuousReader`, `QuranView`, `BacaanHub`)**: Menambahkan kapsul kontrol mengambang untuk mengubah tampilan Arab/Latin/Terjemah, ukuran huruf cepat, Mode Lansia, dan kontrol Auto-Scroll Al-Qur’an tanpa harus kembali menggulir ke atas layar.
- **Tombol Navigasi Geser `<` `>` (`HorizontalScrollMenu`, `IbadahHub`, `TasbihView`, `ShalawatView`)**: Menyediakan tombol panah kiri/kanan pada deretan menu *pill* horizontal agar pengguna tidak perlu menggeser layar berulang kali hingga ujung.
- **Menu Appearance & Pemilihan Tema Ringkas (`LainnyaView`, `Android17Controls`)**: Memperbarui pilihan mode **Sistem / Terang / Gelap** dengan tiga kartu pratinjau visual antarmuka mini, menambahkan komponen `Android17Switch` berikon centang di dalam thumb, serta memadatkan grid kartu palet warna Material You agar lebih ringkas digulir.

### Fixed — Auto-Scroll, Safe-Area Status Bar, Sticky Header & Tata Letak
- **Pembatasan Auto-Scroll Eksklusif di Al-Qur’an (`QuranView`, `ContinuousReader`)**: Menghapus mesin Auto-Scroll dari pembaca Yasin/Tahlil/MC/Doa/Shalawat sehingga Auto-Scroll berkecepatan sub-piksel hanya berjalan di halaman pembacaan **Surah dan Juz Al-Qur’an**.
- **Perbaikan Safe-Area & Sticky Header (`AppShell`, `TopAppBar`, `MainActivity`, `main.tsx`)**: Mengganti `overflow-x-hidden` menjadi `overflow-x-clip` agar header menempel (*sticky*) stabil saat scroll, menambahkan sinkronisasi `WindowInsetsCompat` Android native + `env(safe-area-inset-top/bottom)` agar bilah atas tidak bertabrakan dengan status bar HP, serta merapikan *padding* bawah daftar dan pemilih Surah di layar kecil.

### Changed — Performa Scroll & Kurasi Fitur Utama
- **Optimasi Scroll Laju Tinggi (`index.css`, `QuranView`, `ContinuousReader`)**: Menambahkan isolasi rendering `.nashira-scroll-card` (`content-visibility: auto`, `contain: layout style`), lapisan komposit GPU pada header menempel, serta akumulasi koordinat pecahan pada `requestAnimationFrame` agar guliran terasa mulus di layar 120Hz–160Hz+.
- **Kurasi Daftar Fitur Utama NASHIRA (`i18n.ts`)**: Merampingkan daftar *Fitur Utama NASHIRA* di menu *Tentang Aplikasi* menjadi **6 fitur unggulan paling relevan** dan memperjelas deskripsi Auto-Scroll khusus Al-Qur’an di seluruh 12 bahasa.

## [0.3.1-beta] — 2026-12-13 (Perbaikan Celah Bawah Latar & Notifikasi, Pembaruan 24 Latar Masjid + Banner Notifikasi, serta Penjadwalan Jeda Wirid Pagi–Sore)

### Fixed — Tata Letak Latar Kartu Sholat, Widget & Banner Notifikasi
- Menghilangkan celah warna terpotong di bagian bawah kartu jadwal sholat Beranda dan ketiga pratinjau widget (`2×1`, `4×1`, `4×2`) dengan memindahkan aturan spasi ke pembungkus konten dalam (`PrayerCardBackdropSvg`, `BerandaView`, `PrayerWidgetModal`).
- Menambahkan pemangkasan tepi presisi (`clipToOutline`) serta bingkai luar pada tata letak widget layar utama Android (`widget_prayer_compact`, `widget_prayer_medium`, `widget_prayer_large`, dan `NashiraWidgetHelper`) agar gambar latar 24 jam penuh tepi ke tepi tanpa bocoran warna dasar di sudut maupun sisi bawah.
- Merapikan rasio tampilan banner notifikasi (`aspect-[12/5]`) di Pusat Notifikasi serta menonaktifkan penskalaan DPI berlebih pada bitmap `BigPictureStyle` Android.

### Changed — Pembaruan Visual 24 Jam & Penjadwalan Ulang Wirid Pagi–Sore
- Mengganti seluruh **24 gambar latar masjid 24 jam (`jam_00`–`jam_23`)** serta **ilustrasi banner notifikasi** seluruh waktu sholat dengan aset terbarukan yang selaras waktu setempat dan bebas artefak di sisi bawah, lengkap banner khusus **Wirid Pagi** dan **Wirid Sore**.
- Memindahkan waktu notifikasi **Wirid & Doa Pagi** ke jeda tenang antara Dhuha dan Dzuhur serta **Wirid & Doa Sore** ke titik tengah antara Ashar dan Maghrib agar tidak muncul berdekatan dengan pengingat Subuh, -10 menit pra-sholat, maupun Adzan (`prayerNotificationService`, `NotificationCenterModal`, `PrayerReminderPanel`).

## [0.3.0-beta] — 2026-12-13 (Otomatisasi Ahli Kubur & Majelis, Unduh Murottal Luring, Pelacak Khatam & Puasa/Qadha, Pencarian Global, Mode Lansia & Optimasi Baterai Adzan)

### Added — Otomatisasi Ibadah & Majelis Warga
- **Auto-Injeksi Ahli Kubur ke Tahlil, MC & Yasin**: Daftar nama almarhum/almarhumah dari *Daftar Ahli Kubur* otomatis masuk ke bacaan **Khususon** di pembuka Yasin & Tahlil serta mengisi nama di naskah **MC** dengan satu tombol salin.
- **Integrasi Selametan ke Jadwal Majelis & Pengingat H-1**: Setiap tanggal peringatan (*3, 7, 40, 100 Hari, Pendhak, Nyewu*) dapat dijadwalkan langsung menjadi **Jadwal Majelis** dan menyalakan pengingat otomatis **H-1** di notifikasi perangkat serta Pusat Notifikasi.
- **Generator Undangan Majelis Siap Sebar**: Buat dan bagikan undangan majelis tahlil berisi jadwal, lokasi, daftar petugas, dan nama ahli kubur dalam format teks WhatsApp siap salin serta kartu gambar PNG yang dapat diunduh langsung.

### Added — Pendamping Qur’an, Khatam, Puasa & Kemudahan Baca
- **Unduh Audio Murottal Luring Pilihan**: Unduh paket murottal **Surah Yasin, Al-Mulk, Al-Waqi’ah, Al-Kahfi, dan Juz ‘Amma** sesuai Qari aktif ke penyimpanan perangkat sehingga tetap dapat diputar tanpa koneksi internet.
- **Pelacak Khatam Al-Qur’an & Puasa/Qadha**: Pantau kemajuan bacaan menuju **604 halaman** dengan target harian (*5, 10, atau 20 halaman/hari*), estimasi hari selesai, serta catatan puasa *Senin/Kamis, Ayyamul Bidh, dan Qadha Ramadhan* di Beranda maupun Kalender Hijriah.
- **Pencarian Global Satu Pintu & Mode Ramah Lansia**: Bilah cari cepat di Beranda untuk lompat `surah:ayat` serta menelusuri **114 Surah, 180 Doa, 93 Wirid, 40 Shalawat, Panduan Sholat, dan 26 Menu**, ditambah **Mode Ramah Lansia** (*teks Arab ≥36px, Latin ≥19px, kontras tinggi*) pada pengaturan bacaan.

### Added — Keandalan Adzan & Widget Android
- **Panduan Optimasi Baterai Adzan & Widget**: Pemeriksaan status *Battery Optimization* dan izin *Exact Alarm* langsung di Android disertai tombol pembebasan baterai sekali ketuk serta panduan ringkas per merek HP (*Samsung, Xiaomi, OPPO/Realme, Vivo*) agar alarm Adzan dan Widget selalu tepat waktu.

## [0.2.1-beta] — 2026-12-12 (Perbaikan Tampilan Bilah Atas Android & Penerapan Permanen Aturan Versi 4-Fase)

### Fixed — Tampilan Bilah Atas Aplikasi Android (`.github/workflows/release-apk.yml`)
- Menghilangkan bilah putih *ActionBar* dan logo biru tertekan di bagian paling atas layar aplikasi dengan menonaktifkan `windowActionBar`/`windowNoTitle`, menghapus aset `drawable*/splash.png` bawaan Capacitor, dan memaksa `android:theme="@style/AppTheme.NoActionBar"` di `AndroidManifest.xml`.
- Memperbaiki urutan inisialisasi `MainActivity.onCreate` (`SplashScreen.installSplashScreen(this)` + `setTheme(R.style.AppTheme_NoActionBar)` sebelum `super.onCreate`, lalu `EdgeToEdge.enable(this)` setelah `super.onCreate`) agar `PhoneWindow` tidak merender bilah judul ganda saat startup.
- Mengonfigurasi petunjuk `SystemBars` (`initialViewportFitValueHint: "cover"`, `insetsHandling: "native"`) serta menyelaraskan warna `DecorView` dan `colors.xml`/`values-night/colors.xml` dengan tema aktif Material You agar tidak ada celah latar putih di belakang bilah status.

### Changed — Standar Penomoran Versi Permanen 4-Fase (`docs/VERSIONING.md`, `.github/workflows/release-apk.yml`, `apkUpdateService.ts`)
- Mengadopsi secara permanen standar global 4 fase (**`alpha` → `beta` → `rc` → `stable`**: `0.0.1-alpha`–`0.0.9-alpha`, `0.1.0-beta`–`0.9.0-beta` beserta patch `0.2.1-beta`, `1.0.1-rc`–`1.0.9-rc`, hingga rilis stabil `1.1.0` dan pasca-rilis `1.1.1`/`1.2.0`/`2.1.0`).
- Menyesuaikan formula `versionCode` CI Android (`0.2.1-beta` = `2012` > `2000` pada `0.2.0-beta`) agar seluruh rilis mendatang selalu meningkat secara monoton.

## [0.2.0-beta] — 2026-12-12 (Masjid & Mushola Terdekat Presisi + Pin Peta Akurat, Tarik-Segarkan Material You Dinamis, Perbaikan Getar Tasbih Eksklusif, Kebijakan Versi 3-Tahap & Mesin Android 17 Material You)

### Masjid & Mushola Terdekat Akurat, Nama Jelas & Pin Peta Presisi (`MasjidTerdekatView.tsx`, `usePrayerTracker.ts`, `NashiraLocationBridge.java`)
- Menggabungkan pencarian multi-sumber **Overpass API (OpenStreetMap)** dan **Photon** (*fallback* Nominatim) untuk menemukan puluhan masjid dan mushola asli dalam radius **5 km** secara akurat serta menyegarkan titik GPS berpresisi tinggi melalui Google `FusedLocationProviderClient`.
- Merapikan nama masjid/mushola (*memperkaya tag generik dengan nama jalan/wilayah*) bersama lencana *pill* **Masjid** / **Mushola** yang bersih serta indikator status acuan (**GPS Aktif** vs **Kota Manual**).
- Memperbaiki pembukaan aplikasi peta (`geo:0,0?q=lat,lon(label)` dan koordinat 6 desimal di browser) agar **Buka Peta** menancapkan pin tepat pada lokasi masjid/mushola yang dipilih.

### Tarik-untuk-Segarkan Material You Dinamis & Getar Tasbih Eksklusif (`BerandaView.tsx`, `BottomNavigationBar.tsx`, `TasbihView.tsx`)
- Mengganti spanduk teks tarik-untuk-segarkan di Beranda menjadi indikator **lingkaran mengambang Material You** (`44×44 px`) yang otomatis mengikuti warna tema aktif (`--nashira-primary`).
- Menghapus pemicu getar pada bilah navigasi bawah, rail, sidebar, serta seluruh tab menu lain sehingga umpan balik getar haptik kini bekerja **eksklusif pada tombol ketuk Tasbih Digital** sesuai pengaturan getar pengguna.

### Kebijakan Versi 3-Tahap & Pembaruan Mesin Android 17 Material You (`VERSIONING.md`, `apkUpdateService.ts`, `themeEngine.ts`, `.github/workflows/release-apk.yml`)
- Menetapkan kebijakan versi 3-tahap (masing-masing maksimal 10 peningkatan per tahap: `0.0.1-alpha`–`0.1.0-alpha`, `0.1.0-beta`–`1.0.0-beta`, dan `1.0.0`+) serta memulai fase rilis **`0.2.0-beta`** (`versionCode: 2000`).
- Meningkatkan mesin **Android 17 Material You** dan komponen native: ekstraksi palet warna dinamis wallpaper sistem (`NashiraThemeBridge`), **Edge-to-Edge** bilah status/navigasi otomatis (`EdgeToEdge.enable`), `DynamicColors`, akselerasi perangkat keras WebView + *offscreen pre-raster*, serta pembaruan ketergantungan Capacitor Android terbaru.

## [0.1.10-alpha] — 2026-12-12 (Masjid & Mushola Terdekat Akurat + GPS Anti-Loop, Latar 24 Jam & Widget HP Statis Ringan, serta Animasi 10 Kondisi Cuaca Resmi BMKG)

### Masjid & Mushola Terdekat Akurat & GPS Stabil (`MasjidTerdekatView.tsx`, `usePrayerTracker.ts`)
- Memperluas fitur menjadi **Masjid & Mushola Terdekat** dengan klasifikasi otomatis & filter tab (*Semua*, *Masjid*, *Mushola*), pencarian paralel *bbox* Photon + cadangan Nominatim, penyaringan tempat non-ibadah, serta pengurutan jarak & kompas presisi radius 5–12 km.
- Menambahkan *mutex* pencarian koordinat sekali jalan (`coordKey`), kunci deteksi GPS (`isDetectingGpsRef`), pencegah pantulan event (`suppressSelfSyncRef`), dan pembacaan payload jembatan Android ganda (`latitude`/`longitude` & `lat`/`lon`) agar layar tidak terus melakukan *reload* GPS berulang.

### Latar 24 Jam & Widget HP Statis Ringan (`PrayerCardBackdropSvg.tsx`, `NashiraWidgetHelper.java`)
- Menyinkronkan langsung indeks jam lokal zona waktu aktif (`jam_00.webp`–`jam_23.webp`) ke kartu jadwal sholat Beranda, pratinjau widget, dan widget layar utama HP.
- Mengembalikan latar foto masjid 24 jam dan widget layar utama HP menjadi **statis ringan** dengan menghapus animasi *ViewFlipper* / lintas-fading multi-frame (`widget_weather_flipper`), sekaligus mengkalibrasi *edge scrim* tipis agar warna asli fajar, siang, senja, dan malam tetap hidup.

### Animasi 10 Kondisi Cuaca Resmi BMKG Real-Time (`weatherService.ts`, `BerandaView.tsx`, `PrayerCardBackdropSvg.tsx`, `PrayerWidgetModal.tsx`)
- Mendukung penuh **10 kondisi cuaca standar Indonesia / BMKG** (*Cerah, Cerah Berawan, Berawan, Berawan Tebal/Mendung, Udara Kabur/Berkabut, Hujan Ringan, Hujan Sedang, Hujan Lebat, Hujan Petir, Berangin/Hujan Angin*) berdasarkan data `weather_code`, tutupan awan, curah hujan, kecepatan/hembusan angin, dan jarak pandang Open-Meteo.
- Menyelaraskan animasi cuaca di kartu Beranda, lencana sudut kanan atas, modal pratinjau widget, notifikasi sholat bercuaca, serta ikon + overlay statis ringan pada widget Android.

## [0.1.9-alpha] — 2026-12-11 (Performa & Code-Splitting, Keep-Alive Tab + Mini Audio Player, Mutaba'ah Ibadah Harian, Wake Lock Baca & Widget Alarm/Shortcuts)

### Optimasi Performa, Bundle Ringan & Widget Anti-Boros Baterai
- Menghentikan pembaruan ulang widget layar utama setiap 15 detik melalui sidik jari status widget & penjadwalan alarm otomatis tepat pada pergantian jam dan waktu sholat berikutnya.
- Menyatukan pelacak waktu sholat menjadi sumber tunggal di akar aplikasi serta menerapkan *code-splitting* (`React.lazy` & `Suspense`) untuk memuat modul Bacaan, Ibadah, Komunitas, dan Pengaturan sesuai kebutuhan.
- Menambahkan *precaching* luring latar 24 jam (`.webp`) serta memangkas berkas pratinjau non-produksi dari paket rilis APK.

### Navigasi Halus, Crossfade Cuaca, Mini Audio Bar & Tarik-untuk-Segarkan
- Menjaga status tampilan & posisi gulir (*scroll*) tiap tab saat berpindah antar menu, memperhalus animasi *crossfade* perubahan cuaca di Beranda maupun widget (`ViewFlipper`), serta menambahkan gestur **Tarik untuk Segarkan** di Beranda dan tata letak responsif ponsel hingga tablet.
- Menambahkan **Pemutar Audio Mengambang (Mini Audio Bar)** yang terhubung ke murottal Al-Qur'an, Yasin, Tahlil, MC, dan Doa dari mana saja.

### Fitur Ibadah Harian, Layar Tetap Menyala, Haptik & Pintasan Ikon Aplikasi
- Menambahkan kartu **Mutaba’ah Ibadah Harian** di Beranda lengkap pelacak **5 Sholat Wajib + Tahajud & Dhuha**, penghitung **Tilawah**, penanda **Wirid Pagi/Petang**, pergantian hari lokal otomatis, serta penghitung **Streak** harian.
- Menambahkan fitur **Layar Tetap Menyala Saat Membaca** (*Wake Lock* native Android & Web) pada pembaca Al-Qur'an dan Tahlil/Yasin, umpan balik getar halus terpadu (*micro-haptics*), serta **Pintasan Cepat Ikon Aplikasi** (tekan lama ikon untuk lompat ke *Al-Qur'an, Kompas Kiblat, Tasbih Digital,* atau *Jadwal Sholat*).

## [0.1.8-alpha] — 2026-12-11 (Panduan Sholat Wajib & Sunnah, Latar Masjid 24 Jam + Awan Real-Time, Widget Dinamis Animasi & Perbaikan Tasbih/Masjid GPS)

### Menu Baru Panduan Sholat & Penataan Kartu Pengingat Sholat
- Menu baru **Panduan Sholat** lengkap bacaan niat **Sendiri, Imam, dan Makmum** yang dipisahkan rapi ke kategori **Sholat Wajib** (*Fardhu Ain, Wajib Nazar, Fardhu Kifayah*) dan **Sholat Sunnah** (*Sunnah Muakkad, Sunnah Ghairu Muakkad, Sunnah Lainnya*).
- Penataan kartu **Sholat Wajib** dan **Sholat Sunnah** (*Tahajud* & *Dhuha*) yang bersih tanpa sub-teks berulang.

### Latar Masjid 24 Jam, Animasi Cuaca, Notifikasi & Widget Dinamis
- Latar kartu sholat dan seluruh ukuran widget (`2×1`, `4×1`, `4×2`) kini memakai visual langit & masjid **24 jam real-time** (`00:00–23:59`), awan cuaca berlapis, serta animasi kondisi cuaca aktif yang tetap bergerak di widget layar utama.
- Ukuran huruf, padding, dan baris tanggal pada widget Android otomatis menyesuaikan saat pengguna mengubah ukuran widget di layar utama.
- Ilustrasi notifikasi kini mencakup seluruh 7 waktu utama (**Tahajud, Subuh, Dhuha, Dzuhur, Ashar, Maghrib, Isya**) lengkap efek cuaca terkini.
- Ringkasan pembaruan APK disederhanakan menjadi poin fitur inti berbahasa Indonesia yang mudah dibaca.

### Perbaikan Getar Tasbih Digital & Akurasi GPS Masjid Terdekat
- Menjalankan umpan balik getar **Tasbih Digital** secara sinkron langsung saat ketukan + jembatan vibrator native Android untuk pola ketukan dan target tercapai.
- Memperketat **Masjid Terdekat** agar murni menggunakan titik GPS presisi perangkat & hasil peta terdekat radius **5 km** tanpa data kota jauh atau nama masjid buatan.

## [0.1.7-alpha] — 2026-12-11 (Keselarasan 1:1 Widget & Pratinjau One UI, Pembaruan APK Real-Time dengan Notifikasi HP + Sorotan Fitur, serta Perbaikan Deteksi Versi Pasca-Update)

### Keselarasan 1:1 Widget & Pratinjau Peluncur Android (`PrayerWidgetModal.tsx`, `prayerWidgetService.ts`, `BerandaView.tsx`, `.github/workflows/release-apk.yml`)
- **Pratinjau & Ukuran Widget Konsisten di Semua Lokasi (`res/xml-v31/`, `widget_preview_*.png`, `NashiraWidgetBridge.java`)**: Menambahkan gambar pratinjau beresolusi tinggi untuk ukuran `2×1` (Ringkas), `4×1` (Sedang), dan `4×2` (Lengkap) beserta `EXTRA_APPWIDGET_PREVIEW` agar pemilih widget HP, dialog *Tambah ke Layar depan?*, kartu pratinjau di aplikasi, dan widget aktif menampilkan desain identik tanpa salah label ukuran maupun gambar kosong.
- **Keselarasan Warna Tema & Siluet Masjid Proporsional (`resolveAtmosphericWidgetColors`, `NashiraWidgetHelper.java`, `widget_prayer_*.xml`)**: Menyelaraskan gradien latar waktu + cuaca serta warna teks waktu sholat aktif dengan palet Material You / Mode Gelap di aplikasi, merapikan ukuran kapsul lokasi agar tidak melebar penuh, mengecilkan bitmap latar di bawah batas transaksi Android agar pembaruan widget tidak pernah gagal, serta menggambar siluet kubah bawang dan awan halus proporsional tanpa menutup jadwal.

### Updater APK Real-Time, Catatan Fitur Bersih & Fix Versi Pasca-Update (`apkUpdateService.ts`, `useApkUpdater.ts`, `ApkUpdateModal.tsx`, `LainnyaView.tsx`, `src/main.tsx`, `.github/workflows/release-apk.yml`)
- **Sorotan "Apa yang Baru" Jelas Tanpa Tautan Mentah (`extractReleaseFeatureBullets`, `Prepare Clean Indonesian Release Notes`)**: Memformat ringkasan fitur pembaruan berbahasa Indonesia langsung di popup updater, halaman *Tentang & Updater*, dan deskripsi rilis resmi tanpa menampilkan daftar tautan mentah.
- **Notifikasi Status Bar HP & Popup Otomatis Real-Time (`useApkUpdater.ts`, `NashiraNotificationBridge.java`, `App.tsx`)**: Memeriksa rilis terbaru secara berkala saat aplikasi aktif dan mengirim notifikasi ke bilah status HP yang membuka popup pembaruan saat diketuk, sekaligus memunculkan jendela updater otomatis ketika pengguna sedang membuka aplikasi.
- **Perbaikan Bug Prompt Update Berulang Pasca-Update (`getEffectiveInstalledVersion`, `loadCachedApkCheck`, `MainActivity.java`, `src/main.tsx`)**: Membaca langsung `PackageInfo.versionName` Android, membersihkan cache Service Worker & WebView secara otomatis saat `versionCode` berubah, serta menyesuaikan cache pembaruan lokal agar versi yang sudah terpasang tidak pernah diminta mengunduh dirinya lagi.

### Verifikasi & Pengujian (`53 Tests Lulus`)
- Menambahkan unit test `v0.1.7-alpha` untuk validasi pembersihan catatan fitur APK, rekonsiliasi cache pasca-update, keselarasan warna widget per palet, pratinjau widget `res/xml-v31/`, serta pembersihan cache WebView pasca-pembaruan.

## [0.1.6-alpha] — 2026-12-10 (Penghapusan Total Scrollbar, Notifikasi Adzan Sekilas + Audio Adzan Penuh Sampai Selesai di Notifbar HP, serta Widget Pengingat Sholat Atmosferik Masjid & Cuaca Real-Time)

### Penghapusan Total Scrollbar Web & APK (`src/index.css`, `.github/workflows/release-apk.yml`)
- **Zero Scrollbars Vertikal & Horizontal (`src/index.css`, `MainActivity.java`)**: Mengatur `scrollbar-width: none !important`, `-ms-overflow-style: none !important`, serta `::-webkit-scrollbar` tersembunyi di seluruh elemen CSS bersama penonaktifan scrollbar & overscroll WebView Android (`setVerticalScrollBarEnabled(false)`, `setHorizontalScrollBarEnabled(false)`, `OVER_SCROLL_NEVER`).

### Notifikasi Adzan Sekilas, Pemutaran Penuh Sampai Selesai & Tetap di Notifbar HP (`InAppPrayerAlertBanner.tsx`, `prayerNotificationService.ts`, `.github/workflows/release-apk.yml`)
- **Toast Pengingat Adzan Sekilas di Dalam Aplikasi (`InAppPrayerAlertBanner.tsx`)**: Mengganti overlay spanduk besar pada Beranda menjadi kapsul pengingat ringkas di bagian atas (`4,2 detik`) yang otomatis hilang tanpa menutupi kartu waktu sholat dan tanpa menghentikan audio atau notifikasi sistem HP.
- **Layanan Audio Adzan Penuh & Notifbar Persisten (`NashiraAdzanService.java`, `NashiraNotificationBridge.java`, `prayerNotificationService.ts`)**: Menghapus batas pratinjau 45 detik pada pemicu adzan langsung web/PWA serta menambahkan `NashiraAdzanService` (`FOREGROUND_SERVICE_MEDIA_PLAYBACK` + `MediaPlayer` + `WakeLock` + saluran visual senyap `nashira_adzan_visual`) agar MP3 adzan resmi berputar **100% sampai selesai** sementara notifikasi visual bercuaca tetap tampil di *notifbar* HP hingga ditindaklanjuti pengguna.

### Widget Pengingat Sholat Atmosferik Masjid & Cuaca Real-Time (`PrayerCardBackdropSvg.tsx`, `prayerWidgetService.ts`, `PrayerWidgetModal.tsx`, `BerandaView.tsx`, `.github/workflows/release-apk.yml`)
- **Komponen Latar Atmosferik Bersama (`PrayerCardBackdropSvg.tsx`, `prayerWidgetService.ts`, `PrayerWidgetModal.tsx`)**: Mengekstrak komponen vektor langit, cuaca (*cerah, berawan, hujan, petir, kabut*), dan siluet masjid berkubah dengan *idPrefix* terisolasi agar **Widget `2×1`, `4×1`, dan `4×2`** tampil seragam seperti kartu waktu sholat Beranda.
- **Widget Layar Utama Native Android (`NashiraWidgetHelper.java`, `widget_prayer_*.xml`)**: Merender latar atmosferik masjid + fase waktu + cuaca langsung via Android `Canvas` (`renderAtmosphericBackdropBitmap`) ke seluruh ukuran widget, menambahkan jam hidup `<TextClock>` dengan zona waktu `WIB`/`WITA`/`WIT`, serta menyegarkan layout ketika ukuran widget diubah di *One UI Home*.

### Verifikasi & Pengujian (`52 Tests Lulus`)
- Menambahkan unit test `v0.1.6-alpha` untuk validasi CSS/WebView bebas scrollbar, toast adzan ringkas tanpa memotong audio penuh, layanan `NashiraAdzanService`, serta sinkronisasi `weatherCondition` pada seluruh ukuran widget.

## [0.1.5-alpha] — 2026-12-10 (Sholat Sunnah Tahajud & Dhuha di Ibadah/Pengingat, Latar & Ikon Langit + Cuaca Benar-Benar Real-Time, Pembersihan Wirid Daring, Perbaikan Toast Tombol Back & Pembaruan Daftar Menu)

### Penambahan Sholat Sunnah & Pembersihan Tampilan (`IbadahHub.tsx`, `PrayerReminderPanel.tsx`, `DzikirDoaView.tsx`)
- **Sholat Sunnah Tahajud & Dhuha (`prayerTimesService.ts`, `IbadahHub.tsx`, `PrayerReminderPanel.tsx`, `prayerNotificationService.ts`, `.github/workflows/release-apk.yml`)**: Menghitung waktu anjuran harian **Sholat Sunnah Tahajud** (*sepertiga malam akhir* hingga Subuh memakai `SunnahTimes`) dan **Sholat Sunnah Dhuha** (*20 menit pasca Terbit* hingga menjelang Dzuhur), menampilkannya pada kartu jadwal **Tab Ibadah** serta menambahkan sakelar pengingat lembut terpisah pada panel **Pengingat Sholat & Adzan**—seraya menjaga kartu Sholat Beranda dan Widget Layar Utama tetap ringkas hanya menampilkan 5 waktu Fardhu.
- **Penghapusan Label *"Tersinkron Daring"* (`DzikirDoaView.tsx`)**: Menghapus teks status *"Tersinkron Daring"* / *"Tersimpan Luring"* di atas judul **Wirid & Doa** agar antarmuka pembaca bersih dan konsisten mandiri.

### Perbaikan Langit Real-Time, Animasi Ikon Suasana & Bug Tombol Back (`BerandaView.tsx`, `weatherService.ts`, `src/index.css`, `App.tsx`)
- **Nuansa Langit & Cuaca Real-Time Beragam (`weatherService.ts`, `BerandaView.tsx`)**: Memperkaya `getWeatherAwareSkyGradient()` dan `getSkyPeriodBackdrop()` sehingga suasana *Subuh Fajar, Pagi Cerah, Siang Terik, Sore Ashar, Senja Maghrib,* dan *Malam Tenang* tidak lagi jatuh menjadi warna biru gelap datar ketika cuaca *Berawan*, *Hujan*, atau mode *Gelap* aktif, disertai klasifikasi telemetri awan/presipitasi langsung (`classifyLiveWeatherTelemetry`) dan penyegaran otomatis tiap 10 menit / saat aplikasi aktif kembali.
- **Lencana Animasi Cuaca & Waktu Pojok Kanan Atas (`BerandaView.tsx`, `src/index.css`)**: Memperbarui `renderDynamicCelestialCorner()` agar menampilkan animasi SVG GPU-composited (*denyut matahari, putaran sinar, bulan melayang, awan melintas, tetes hujan jatuh, kilat petir,* serta *kabut bergerak*) dengan palet latar gradien yang berubah real-time mengikuti pasangan `(fase waktu, kondisi cuaca)`.
- **Perbaikan Bug Toast *"Tekan kembali sekali lagi untuk keluar"* (`App.tsx`)**: Memisahkan timer otomatis `2000ms` ke dalam efek `[exitPromptVisible]` tersendiri, menstabilkan callback `handleStepBack` memakai referensi `stateRef`/`dismissApkPopupRef`, dan menambahkan *debounce* `90ms` untuk mencegah toast konfirmasi keluar tersangkut terus di layar.

### Dokumentasi & Rilis (`README.md`, `CHANGELOG.md`, `tests/v010Features.test.ts` — `51 Tests Lulus`)
- Menambahkan unit test `v0.1.5-alpha` untuk jadwal/pengingat Tahajud & Dhuha, isolasi 5 waktu di Beranda, kebersihan UI `Wirid & Doa`, gradien cuaca multi-fase, serta efek timer exit prompt.
- Memperbarui **README.md** dengan galeri tangkapan layar terbaru dan **Daftar Lengkap 25 Menu Aplikasi** per kelompok tab.

## [0.1.4-alpha] — 2026-12-09 (Perbaikan Safe-Zone Ikon Peluncur, Kartu Sholat Ringkas + Cuaca Real-Time & Notifikasi HP, Anti-Double Adzan, Audio Terfokus Qur’an/Yasin, 40 Shalawat & Alat Islami Nusantara)

### Perbaikan UI Beranda, Ikon Peluncur & Pengaturan
- **Safe-Zone Ikon Peluncur & Navigasi (`docs/android-launcher-pack/`, `public/`, `NashiraBrandMark.tsx`)**: Menyempurnakan margin aman (*inset 20%*) agar logo pita **N** NASHIRA tampil utuh tanpa terpotong di peluncur HP maupun pojok atas aplikasi.
- **Kartu Waktu Sholat Ringkas & Latar Cuaca Real-Time (`BerandaView.tsx`, `PrayerCountdownTicker.tsx`, `weatherService.ts`, `src/index.css`)**: Memadatkan tinggi kartu jadwal sholat sehingga *Menu Utama* terlihat jelas dalam satu layar, serta menyematkan kondisi cuaca langsung (*Cerah, Berawan, Hujan, Badai Petir, Berkabut*) berupa animasi awan/hujan/kilat/kabut pada langit siluet masjid tanpa menambah ikon cuaca di dekat jam.
- **Notifikasi HP Android & Web Bercuaca Real-Time (`prayerNotificationService.ts`, `.github/workflows/release-apk.yml`)**: Menyinkronkan cuaca aktif (`NashiraAndroidNotifier.setWeatherCondition`) sehingga gambar `BigPictureStyle` notifikasi HP ikut menampilkan atmosfer cuaca terkini sesuai lokasi pengguna.
- **Hapus Toggle Tema Ganda di `Settings` (`LainnyaView.tsx`)**: Menghilangkan tombol gelap/terang berulang di kartu hero `Settings` karena kontrol tersebut sudah selalu tersedia di bilah atas.

### Perbaikan Bug Double Adzan, Audio Bacaan & Kemandirian Aplikasi
- **Perbaikan Bug Suara Adzan Ganda (`usePrayerTracker.ts`, `BerandaView.tsx`, `prayerNotificationService.ts`, `.github/workflows/release-apk.yml`)**: Membatasi scheduler aktif hanya di level akar aplikasi, menerapkan deduplikasi sinkron dalam memori & *cooldown* 90 detik pada receiver alarm Android, serta mematikan pemutaran `<audio>` WebView saat berjalan di APK agar audio Adzan hanya berbunyi satu kali melalui saluran notifikasi sistem HP.
- **Audio Murottal Khusus Al-Qur’an & Surah Yasin (`ContinuousReader.tsx`, `DzikirDoaView.tsx`, `AsmaulHusnaView.tsx`, `ShalawatView.tsx`)**: Menghapus tombol audio suara dari *Wirid & Doa*, *Asmaul Husna*, *Tahlil*, *MC*, *Doa*, dan *Shalawat* sehingga audio qari terfokus secara akurat pada **Al-Qur’an 30 Juz** dan **Surah Yasin**.
- **Pembersihan Label Sumber API Eksternal (`QuranView.tsx`, `DzikirDoaView.tsx`, `AsmaulHusnaView.tsx`, `onlineContentService.ts`)**: Menghapus tulisan *“eQuran.id”*, *“MyQuran API”*, *“AlQuran Cloud”*, dan *“Online & Cached”* agar seluruh antarmuka bacaan terasa menyatu dan mandiri di dalam NASHIRA.

### Alat Islami Nusantara Baru & Penambahan Shalawat (`50 Tests Lulus`)
- **40 Shalawat Masyhur Nusantara (`shalawatData.ts`, `wiridNuData.ts`)**: Menambahkan 5 bacaan shalawat tradisi Nusantara (*Shalawat Ya Robbibil Musthofa, Bahriyyah, Tarhim Subuh, Syi’ir Tanpo Waton, Salamullahi Ya Sadah*), melengkapi total menjadi **40 Shalawat** & **93 Wirid**.
- **Hitung Selametan 3–1000 Hari (`SelametanView.tsx`)**: Menghitung otomatis tanggal peringatan *Geblag, 3, 7, 40, 100 Hari, Pendhak 1–2, dan Nyewu (1000 Hari)* dalam kalender Masehi, Hijriah, serta Weton & Neptu Jawa beserta simpan catatan keluarga & salin jadwal.
- **Daftar Ahli Kubur & Tawassul Khususon (`AhliKuburView.tsx`)**: Manajemen daftar almarhum/almarhumah (`bin`/`binti`) tersimpan lokal lengkap pembuat lafadz tawassul **Khususon ila ruhi** siap salin & pintasan ke bacaan Tahlil.
- **Masjid Terdekat Radius 5 km (`MasjidTerdekatView.tsx`)**: Pencarian masjid & musholla sekitar titik GPS/kota aktif menggunakan data peta radius 5 km beserta jarak, arah kompas, direktori luring cadangan, dan tautan arah peta.
- **Penegasan Weton Jawa + Neptu & Zakat Tani/Ternak (`KalenderHijriahView.tsx`, `ZakatView.tsx`, `IbadahHub.tsx`, `SemuaMenuModal.tsx`)**: Menampilkan lencana **Weton Jawa & Neptu** pada kalender dan konverter tanggal, memperjelas label **Pertanian (Tani), Ternak & Emas/Mal** di Zakat, serta memperluas katalog **Semua Menu** menjadi **25 fitur**.

## [0.1.3-alpha] — 2026-12-09 (Penandatanganan APK Anti-Konflik, Onboarding Wajib + Tema + GPS & Notifikasi, Widget Layar Utama 1:1, Animasi Masjid Real-Time & Audio Qari Global 100%)

### Perbaikan Rilis APK, Onboarding Wajib & Izin Sistem
- **Penandatanganan APK Persisten & VersionCode Berurutan (`.github/workflows/release-apk.yml`)**: Menambahkan konfigurasi *signing* PKCS12 persisten (`NASHIRA_SIGNING_KEYSTORE_B64`, `NASHIRA_SIGNING_STORE_PASS`, `NASHIRA_SIGNING_KEY_ALIAS`, `NASHIRA_SIGNING_KEY_PASS`) serta penghitungan `versionCode` terstruktur (`1030` untuk `0.1.3-alpha`) untuk menghilangkan error `INSTALL_FAILED_UPDATE_INCOMPATIBLE` (*paket bentrok*) pada pembaruan versi ke depan.
- **Onboarding Wajib Perdana, Pemilih Tema & Sorotan Fitur (`SplashAndOnboardingModal.tsx`, `App.tsx`)**: Menghapus tombol lewati (`Lewati` / `Masuk Beranda`) serta memblokir penutupan tombol Back/Escape saat instalasi perdana, menyematkan pemilih **9 Palet Tema Material You + Terang/Gelap/Sistem** langsung pada langkah ke-1, serta menampilkan sorotan fitur utama (*Custom Menu Beranda, Pengingat & Widget Sholat, Suara Qari Global, Al-Qur’an & Tahlil Kustom*) pada langkah ke-2.
- **Aktivasi Wajib Izin GPS & Notifikasi (`SplashAndOnboardingModal.tsx`, `usePrayerTracker.ts`, `.github/workflows/release-apk.yml`)**: Langsung memunculkan dialog izin lokasi & notifikasi Android saat aplikasi baru dipasang serta mengunci akses masuk ke Beranda sebelum izin Lokasi GPS dan Notifikasi aktif.

### Tampilan Masjid Animasi Real-Time, Keselarasan Widget & Audio Qari Global
- **Animasi Masjid & Gurun Pasir Real-Time (`BerandaView.tsx`, `src/index.css`)**: Mengubah latar kartu Jadwal Sholat menjadi ilustrasi vektor animasi masjid & gurun pasir 6 fase waktu (*Fajar, Pagi, Siang, Ashar, Maghrib, Isya*) lengkap pendar pintu gerbang, bintang berkedip, dan ikon suasana matahari/bulan sabit yang berganti otomatis sepanjang hari.
- **Keselarasan 1:1 Widget Aplikasi & Layar Utama Android (`PrayerWidgetModal.tsx`, `.github/workflows/release-apk.yml`)**: Menyeragamkan tata letak XML, radius lengkung, proporsi huruf, dan 3 skema warna pada widget Android `2×1`, `4×1`, serta `4×2` agar persis sama dengan pratinjau di aplikasi.
- **Audio Qari Pilihan Global 100% Tanpa Suara AI (`recitationPlayer.ts`, `ContinuousReader.tsx`, `QariAudioBar.tsx`, `DzikirDoaView.tsx`, `AsmaulHusnaView.tsx`)**: Memastikan seluruh bacaan (*MC, Yasin, Tahlil 3 Versi, Maulid, Shalawat, Wirid & Dzikir, Doa Harian, dan Asmaul Husna*) memutar audio MP3 resmi Qari pilihan (`prefs.qariId`) sesuai kecepatan (`0.5×–1.5×`) tanpa fallback nada bip 528Hz maupun suara AI `speechSynthesis`.

## [0.1.2-alpha] — 2026-12-08 (Ikon Peluncur Latar Putih Bersih, Auto-Hide Banner PWA Saat Terpasang, Latar Masjid & Ikon Langit Real-Time, Widget Pengingat Sholat 3 Ukuran + Native Android AppWidget & Pembaruan README per Tab)

### Tampilan Peluncur, PWA & Suasana Beranda Real-Time
- **Ikon Peluncur Resmi Latar Putih Bersih (`docs/android-launcher-pack/`, `public/`, `vite.config.ts`)**: Memperbarui latar belakang ikon adaptif Android (`ic_launcher_background` `#FFFFFF`), ikon `mipmap-*` (Play Store 512 px, `ic_launcher`, `ic_launcher_round`), serta manifest PWA (`background_color: #FFFFFF`) agar logo pita-N tampil bersih dengan latar putih sesuai master resmi saat dipasang di layar utama HP.
- **Auto-Hide Banner Pemasangan PWA (`src/hooks/usePWAInstall.ts`, `src/components/PWAInstallBanner.tsx`)**: Menyempurnakan deteksi aplikasi terpasang untuk mencakup WebView APK Android (`wv` & jembatan native `NashiraAndroidWidget`/`NashiraAndroidBack`/`NashiraAndroidNotifier`/`NashiraAndroidUpdater`) serta PWA *standalone* sehingga kartu *"Pasang Aplikasi NASHIRA (PWA)"* otomatis hilang ketika sudah terpasang dan tetap tampil saat dibuka melalui browser web.
- **Ikon Langit Material You & Siluet Masjid Real-Time Tak Menghalangi Teks (`src/features/dashboard/BerandaView.tsx`)**: Mengganti ikon langit pojok kanan atas yang sebelumnya redup dengan lencana kaca Material You bertahap (*Pagi, Siang, Sore, Malam*) yang sinkron dengan batas waktu sholat daerah aktif, serta mendesain ulang lanskap siluet masjid ke pita cakrawala bawah agar teks hitung mundur (*“menuju Maghrib”*) selalu jelas terbaca.

### Widget Pengingat Sholat Multi-Ukuran (Beranda & Layar Utama Android)
- **Mesin Suasana Waktu & Konfigurasi Widget (`src/services/prayerWidgetService.ts`, `src/components/PrayerWidgetModal.tsx`)**: Menghadirkan pengelola **Widget Pengingat Sholat** dalam **3 ukuran** (**Ringkas `2×1`**, **Sedang `4×1`**, **Lengkap `4×2`**) dengan **3 gaya tema** (*Suasana Waktu*, *Material You*, *Gelap Elegan*), pratinjau langsung, pemilih cepat dari tombol **`Widget`** di Beranda, **`Semua Menu`**, maupun **`Akun → Settings`**.
- **Widget Layar Utama Native Android (`AppWidgetProvider` di `.github/workflows/release-apk.yml`)**: Menambahkan `NashiraPrayerWidgetCompactProvider` (`2×1`), `NashiraPrayerWidgetMediumProvider` (`4×1`), `NashiraPrayerWidgetLargeProvider` (`4×2`), `NashiraWidgetHelper`, dan jembatan JS `NashiraAndroidWidget` dengan dukungan `requestPinAppWidget` langsung ke layar utama HP Android serta sinkronisasi jadwal sholat & suasana waktu otomatis.

### Dokumentasi, Kualitas & Pengujian (`README.md`, `CHANGELOG.md`, `tests/v010Features.test.ts`, `.github/workflows/`)
- **Struktur Baru `README.md` per Tab + Galeri `v0.1.2-alpha`**: Menata ulang dokumentasi utama menjadi rincian jelas per tab navigasi (**`Beranda`**, **`Bacaan`**, **`Ibadah`**, **`Komunitas`**, **`Akun`**) beserta sorotan fitur unggulan dan seluruh tangkapan layar terbaru `412×915`.
- **Pengujian Otomatis & Alur CI/CD**: Menambahkan unit test resolusi fase langit real-time & payload widget (`tests/v010Features.test.ts`), memverifikasi 48/48 test cases, serta melengkapi konfigurasi pengecekan PR & keamanan repositori (`.github/workflows/npm-quality.yml`, `secret-scan.yml`).

## [0.1.1-alpha] — 2026-12-08 (Ikon Peluncur Dinamis Mengikuti Tema, Header Beranda & Kartu Sholat Atmosferik, Menu Utama Wiggle + Drag 4 Arah + Popup Blur, Audio Qari Global, Notif Wirid Pagi/Sore + Pra-Sholat 10 Menit & Perbaikan Tahlil Kustom)

### Tampilan Beranda, Ikon Dinamis & Menu Utama Interaktif
- **Ikon Peluncur Resmi Dinamis (`NashiraBrandMark.tsx`, `public/assets/dynamic/`)**: Mengganti logo geometris di pojok kiri atas Beranda, laci, dan header aplikasi dengan **Ikon Peluncur Resmi NASHIRA** (`/assets/dynamic/<palette>/<light|dark>/`) yang otomatis mengikuti tema dari 9 palet Material You maupun mode Terang/Gelap.
- **Header Sapaan Terbuka & Kartu Sholat Dinamis (`BerandaView.tsx`)**: Menata ulang sapaan `Assalamu'alaikum,` dengan lencana resmi `"Your Islamic Companion"`, mengganti tanggal pada sapaan dengan ikon langit dinamis di pojok kanan atas (*Pagi / Siang / Sore / Malam*), menyesuaikan kalender Hijriah ke `gregorianToHijri`, serta menghadirkan latar kartu waktu sholat dinamis berlatar siluet masjid dan nuansa langit sesuai waktu berjalan.
- **Menu Utama Custom: Animasi Wiggle, Drag 4 Arah & Popup Blur (`BerandaView.tsx`, `src/index.css`)**: Menghilangkan bilah aksen samping, menambahkan efek goyangan tipis (`.nashira-menu-wiggle`) saat mode **`Atur`** aktif, menghadirkan kartu *drag-follow* mengambang yang responsif saat digeser ke atas, bawah, kiri, maupun kanan (dengan ambang 8px agar tidak mudah bergeser tidak sengaja), tombol hapus cepat `×`, serta popup modal **`Menu Tersedia`** dengan efek *backdrop blur* saat menekan **`+ Tambah Menu`**.
- **Penyederhanaan Tentang Aplikasi & Katalog Doa Terpadu (`LainnyaView.tsx`, `DzikirDoaView.tsx`)**: Menghapus tombol pratinjau pengenalan aplikasi dari layar **Tentang NASHIRA**, memperjelas kontras kartu pembaruan APK, serta menyatukan katalog Doa daring terkurasi langsung ke dalam menu Doa utama.
- **Galeri Tangkapan Layar Terbaru (`docs/screenshots/*.png`, `README.md`)**: Memperbarui seluruh dokumentasi antarmuka aplikasi (`v0.1.1-alpha`) meliputi Beranda Terang, Beranda Tema Gelap Dinamis, Mode Edit Menu Utama, Popup Menu Tersedia, Pembaca Yasin, Tahlil Kustom, dan Pengaturan.

### Audio Pembaca, Pengingat & Perbaikan Fitur
- **Audio Pill Ringkas & Bebas Suara AI Robotik (`ContinuousReader.tsx`, `QuranView.tsx`, `recitationPlayer.ts`)**: Menghapus kotak subtitle mengambang di atas kapsul audio, menaikkan posisi audio bar agar tidak menumpuk dengan navigasi bawah, meningkatkan *ticker* sorotan kata di dalam kartu (60ms, sinkron `0.5×–1.5×`), memperluas pemetaan murottal untuk doa Al-Qur’an (`doa_006`), dan menghapus pemakaian `window.speechSynthesis`.
- **Notifikasi Wirid Pagi/Sore & 10 Menit Sebelum Sholat (`prayerNotificationService.ts`, `NotificationCenterModal.tsx`, `InAppPrayerAlertBanner.tsx`, `sw.ts`, `App.tsx`, `.github/workflows/release-apk.yml`)**: Menambahkan penjadwalan otomatis Wirid Pagi (`06:00`) dan Wirid Sore (`16:45`) yang menavigasi langsung ke tab Pagi/Petang saat diketuk, serta pengingat terpisah 10 menit sebelum setiap waktu sholat.
- **Tahlil Kustom & Tambahan Doa (`TahlilView.tsx`, `tahlilVersions.ts`, `ApkUpdateModal.tsx`)**: Menambahkan doa *Ya Allah Biha Ya Allah Biha, Ya Allah Bihusnil-Khatimah* pada bacaan Tahlil, memperbaiki konflik pointer/touch pada *drag-and-drop* urutan bacaan, serta menyempurnakan input manual **Hitungan** (dukungan tombol Enter & stepper).
- **Paket Ikon Dinamis & PWA (`public/apple-touch-icon.png`, `index.html`, `vite.config.ts`, `.github/workflows/release-apk.yml`)**: Menghapus mipmap bawaan sebelum menyalin `docs/android-launcher-pack/res/*` saat build APK serta menambahkan `assets/dynamic/**` ke *precache* PWA.

## [0.1.0-alpha] — 2026-12-06 (Rilis Produksi Awal: Paket Ikon N-Ribbon, Perbaikan Back Stack & Notifikasi Visual Sama, Maulid, Al-Qur'an Tafsir + Cari Ayat + 12 Qari, Wirid 88 & Doa 180, Tahlil 3 Versi, Khutbah, Tutorial, Zakat, Waris Syafi'i, Ramadhan & Kalender Hijriah)

### Pembaruan Identitas, Splash & Perbaikan Sistem Inti
- **Paket Ikon Peluncur Resmi & Splash N-Ribbon (`public/`, `android/app/src/main/res/`, `SplashAndOnboardingModal.tsx`)**: Mengganti aset peluncur dengan paket resmi N-Ribbon (`mipmap-*` adaptive icons, Play Store 512px, ikon transparan) serta menyempurnakan layar pembuka animasi *3D camera-emerge* untuk versi **`0.1.0-alpha`**.
- **Perbaikan Tombol/Gestur Back Anti-Keluar (`App.tsx`, `MainActivity.java`)**: Menyusun tumpukan Back LIFO agar tombol Back menutup modal/panel aktif, kembali ke sub-tampilan atau tab sebelumnya menuju `Beranda`, dan baru keluar setelah konfirmasi ganda 2 detik pada root `Beranda`.
- **Kesamaan Visual Notifikasi Waktu Sholat (`prayerNotificationService.ts`, `NashiraNotificationBridge.java`, `public/notif-scenes/*.png`, `NotificationCenterModal.tsx`)**: Mengonversi aset adegan sholat ke PNG dan menyambungkan `BigPictureStyle` Android + properti `image` notifikasi web/PWA agar tampilan notifikasi di HP identik dengan banner dan Pusat Notifikasi di dalam aplikasi.
- **Sinkronisasi Wilayah Bawaan (`prayerTimesService.ts`, `usePrayerTracker.ts`)**: Menyeragamkan wilayah bawaan awal ke **Jakarta Pusat (Manual)** di seluruh layar `Beranda`, `Ibadah > Jadwal`, dan `Akun > Pengingat`.
- **Rilis Produksi Tanpa Status Demo (`BerandaView.tsx`, `homeDashboardService.ts`, `SemuaMenuModal.tsx`)**: Menghapus tombol dan flag `demoMode` dari aplikasi produksi.

### Fitur Islami Baru & Perluasan Konten (`Bacaan` & `Ibadah`)
- **#1 Maulid & Qasidah (`MaulidView.tsx`, `maulidData.ts`)**: Menghadirkan **7 kitab Maulid** (*Diba', Barzanji, Burdah, Simthud Duror, Adhiyaul Lami', Syarafil Anam, Maulid al-Azab* — **137 bacaan**) lengkap dengan daftar fasal cepat serta **Qasidah Li Khamsatun Uthfii Biha**.
- **#2 Al-Qur’an Terjemah & Tafsir + Cari Ayat + 12 Qari (`QuranView.tsx`, `CariAyatView.tsx`, `recitationPlayer.ts`, `onlineContentService.ts`)**: Menambahkan tab **Surat Pilihan**, **Urutan Turun**, mode **Terjemahan & Tafsir** (Indonesia & Inggris), **5 qari baru** (total **12 Qari Murottal**), dan layar **Cari Ayat** khusus.
- **Wirid & Doa Diperluas (`DzikirDoaView.tsx`, `doaNuData.ts`, `wiridNuData.ts`, `shalawatData.ts`, `dzikirData.ts`)**: Memperluas menjadi **180 Doa** (16 kategori + filter kebutuhan harian + pager + *Sumber & Keterangan*), **88 Wirid** (8 kategori termasuk *Wirdul Latif, Ratib, Hizib, Dalailul Khairat, Istighotsah, Manaqib*), **35 Shalawat**, serta membersihkan seluruh keterangan literal `(review_required)`.
- **Tahlil 3 Versi + Multi-Template Kustom (`TahlilView.tsx`, `tahlilVersions.ts`, `JadwalView.tsx`, `appStorageService.ts`)**: Menyediakan versi **Ringkas (7 bacaan)**, **Lengkap (15 bacaan dengan Tasbih/Tahmid/Takbir terpisah)**, dan **Kustom** dengan drag-and-drop builder, tambah bacaan kustom, pencadangan JSON lokal, dan pilihan versi bacaan pada jadwal majelis.
- **Khutbah & Tutorial Ibadah (`KhutbahView.tsx`, `khutbahData.ts`, `TutorialIbadahView.tsx`, `tutorialIbadahData.ts`)**: Menambahkan naskah Khutbah *Jumat, Idul Fitri, Idul Adha* dengan checklist rukun, serta panduan terstruktur *Bersuci, Shalat, Puasa, Tata Cara Kematian, dan Ringkasan Zakat*.
- **Kalkulator Zakat (8 Jenis), Waris Syafi'i, Ramadhan & Kalender Hijriah (`ZakatView.tsx`, `WarisView.tsx`, `RamadhanView.tsx`, `KalenderHijriahView.tsx`)**: Menghadirkan 8 kalkulator zakat + panduan 8 Asnaf, kalkulator faraid Mazhab Syafi'i (*Hajb, Ashabah 2:1, 'Awl, Radd*), dasbor imsakiyah Ramadhan, dan kalender Hijriah + Pasaran Jawa + konverter tanggal.

### Cakupan yang Sengaja Tidak Disertakan
- Tidak menyertakan `NUpedia`, menu terpisah `Video`, `Topik/Artikel`, `Kalam`, panduan lengkap `Haji & Umrah`, `Ziarah`, `Qurban`, login/cloud sync, iklan, maupun pembayaran daring/QRIS.

## [0.0.10-beta] — 2026-12-05 (Reposisi Global `Your Islamic Companion`, Redesign Beranda Hero & Menu Utama, serta Modul Al-Qur'an, Dzikir-Doa, Asmaul Husna, Kiblat & Tasbih)

### Desain Beranda Baru & Hierarki Visual (`BerandaView.tsx`, `PrayerCountdownTicker.tsx`, `homeDashboardService.ts`)
- **Top Hero `"Assalamu'alaikum,"` Bergelombang Lengkung**: Banner zamrud dengan sapaan hangat, siluet kubah masjid keemasan SVG, pemisah gelombang *S-curve* halus ke latar kanvas, serta tombol **Pratinjau Demo** baca-saja.
- **Kartu Jadwal Sholat di Posisi Teratas (`clean-hero`)**: Kartu hijau hutan bergaya bersih dengan pil lokasi, jam lokal besar real-time + pintasan **Kompas Kiblat**, bilah hitung mundur transparan dengan ikon jam amber, kartu tanggal berdampingan **Masehi & Hijriyah**, serta bilah 5 waktu sholat *(tetap menjaga status persiapan jujur tanpa fallback Jakarta bawaan bila lokasi belum disetel)*.
- **Menu Utama 3×3 (`grid-cols-3`)**: Sembilan ubin ikon warna serasi (`Al-Qur'an`, `Dzikir & Doa`, `Surat Yasin`, `Tahlil`, `Shalawat`, `Asmaul Husna`, `Kompas Kiblat`, `Tasbih Digital`, `Komunitas`) + sinkronisasi **Lanjutkan Bacaan** untuk Al-Qur'an maupun Yasin/Tahlil/MC/Doa.

### Modul Inti `Your Islamic Companion` Online-First & Cache Terversi (`onlineContentService.ts`)
- **Identitas Resmi Terbaru (`languages.ts`, `metadata.json`, `index.html`, `NavigationSidebar.tsx`)**: Tagline diperbarui menjadi **`Your Islamic Companion`** (`Core Islamic Companion` + `Mode Komunitas Opsional`).
- **Bacaan Inti (`QuranView.tsx`, `DzikirDoaView.tsx`, `AsmaulHusnaView.tsx`, `dzikirData.ts`)**: Direktori **Al-Qur'an 30 Juz (114 Surah)** (`equran.id/api/v2/surat` + cadangan `api.alquran.cloud/v1` + cache IndexedDB `ONLINE_CACHE_VERSION = 1` + audio per ayat + lompat ayat), **Dzikir Setelah Sholat / Pagi & Petang** *(berlabel `review_required` & atribusi sumber)* + **108 Doa Harian Online-First** (`api.myquran.com/v2/doa/semua`), dan **99 Asmaul Husna** (`api.myquran.com/v2/husna/semua`).
- **Ibadah Inti (`QiblaCompassView.tsx`, `TasbihView.tsx`, `IbadahHub.tsx`)**: Menambahkan **Kompas Kiblat** berbasis trigonometri sferis (`DeviceOrientationEvent` + izin iOS + slider manual fallback + panduan kalibrasi) dan **Tasbih Digital** (`33`/`99`/`100`/∞, getar/suara lembut, dialog konfirmasi reset, persistensi IndexedDB).

## [0.0.10-beta] — 2026-12-04 (Penerapan Global Master Builder di atas Global App Shell v2 & Beranda UX-04/UX-11)

### Global App Shell v2 & HOME-01 Beranda Refinement (`AppShell`, `BerandaView`, `IbadahHub`, `KomunitasHub`)
- **Arsitektur 5 Destinasi Global v2 (`src/components/shell/`)**: Menetapkan tepat 5 tujuan utama (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun`) dengan *Floating Rounded Capsule Bottom Bar* (`<600px`), *Rounded Navigation Rail* (`Tablet` portrait/landscape/lebar >= 1024px & `Foldable`), serta *Persistent Rounded Sidebar* (`Desktop`), tanpa mempertahankan `Jadwal`, `Petugas`, atau `Lainnya` di navigasi global.
- **Isolasi Data UX-11 (`BerandaView.tsx`, `homeDashboardService.ts`)**: Menghapus asumsi fallback lokasi Jakarta maupun "Surat Yasin Ayat 1" saat penyimpanan kosong, serta mengisolasi data pratinjau RT 17 ke mode **`Pratinjau Demo`** baca-saja berlabel `DEMO`.
- **Komposisi Hub Fitur Utuh**: Menghubungkan `BacaanHub`, `IbadahHub`, `KomunitasHub` (memuat **Workspace Selector**, `JadwalView`, dan `PetugasView`), dan `LainnyaView` (`Akun`) tanpa menghapus fitur v1.

### Penerapan Penuh Spesifikasi Master Builder (`indexedDbService`, `rotationService`, `appStorageService`, `ContinuousReader`, `LainnyaView`)
- **Onboarding & Banner Luring (`App.tsx`, `SplashAndOnboardingModal.tsx`, `PWAInstallBanner.tsx`)**: Mengintegrasikan kembali `SplashAndOnboardingModal` (`SCR-001`–`SCR-004` dengan ringkasan fitur v2 terbaru, pemilih `ID`/`EN`/`MS`, & dukungan tombol *Back*/*Escape*), memicu pemutaran ulang dari **Akun → Tentang NASHIRA**, dan menampilkan `<OfflineIndicator />` saat jaringan terputus.
- **Lapisan Persistensi Lokal + IndexedDB Hydration (`indexedDbService.ts`, `appStorageService.ts`)**: Mencerminkan penulisan seluruh data aplikasi ke `IndexedDB` (`nashira_local_db`) secara asinkron dan memulihkan kunci yang hilang ke `localStorage` saat boot.
- **Pembaca Fullscreen & Navigasi Sebelum/Berikut (`ContinuousReader.tsx`)**: Menghubungkan tombol **Layar Penuh** (`hideChrome` pada `AppShell`) baik di header pembaca maupun panel `Aa`, serta melengkapi kapsul kendali bawah dengan tombol **Sebelumnya** (`SkipBack`) dan **Selanjutnya** (`SkipForward`).
- **Mesin Rotasi Petugas & Aturan Keamanan (`rotationService.ts`, `PetugasView.tsx`, `JadwalView.tsx`)**:
  - Validasi duplikat nama petugas (*case-insensitive*) dan penunjukan minimal 1 peran.
  - Aksi **Lewati / Pulihkan Giliran** (`skippedOfficerIds`) per antrean peran serta pratinjau petugas berikutnya yang melewati anggota nonaktif maupun dilewati.
  - Penunjukan manual wajib mengisi **Alasan Override** bila menunjuk petugas nonaktif atau di luar kelayakan peran.
  - Kebijakan transisi acara: hanya status `completed` yang memajukan antrean rotasi; **`cancelled` tidak pernah memajukan giliran**, dan penghapusan petugas mempertahankan **`ActivityHistoryRecord.assignmentsSnapshot` historis secara utuh** serta mendukung penghapusan jadwal terjadwal (`JadwalView.tsx`, bebas default `'RT 17'`).
- **Cadangan JSON Tervalidasi & Konfirmasi 2-Langkah (`appStorageService.ts`, `LainnyaView.tsx`)**: Validasi skema `BackupArchive` (`schemaVersion === 1`, `appId === 'com.nashira.fsw'`) sebelum impor serta dialog konfirmasi eksplisit **`Gabungkan (Merge)`** vs **`Timpa Semua (Replace)`** dengan pratinjau jumlah entitas sebelum data ditulis.

## [0.0.10-beta] — 2026-12-03 (Perbaikan 13 Bug Menyeluruh: Reader Jernih + Speed 0.5×–1.5×, Native Push AlarmManager, Back Gesture Android 17, Persistensi Penuh & Updater Prerelease)

### Pembaca Jernih, Speed Control Real-Time & Anti-Tabrakan Scroll (`ContinuousReader.tsx`, `BacaanHub.tsx`)
- **Teks Bacaan Jernih Tanpa Highlight Mengganggu**: Menghilangkan kotak sorotan kata (*word-by-word highlight*) yang memecah teks Arab/Latin maupun kartu *overlay* `Subtitle Aktif` yang menutupi layar pembaca, lalu menggantinya dengan bingkai kartu aktif Material You + lencana `Dibaca`/`Dijeda` serta perguliran otomatis sinkron ke kartu ayat/bagian yang sedang dibaca.
- **Kontrol Kecepatan Bacaan (`0.5×`, `0.75×`, `1×`, `1.25×`, `1.5×`)**: Tersedia langsung pada *Floating Audio Pill* (tombol cepat kecepatan) serta menu `Aa` dan *Settings → Preferensi Bacaan & Audio*, memengaruhi laju `HTMLAudioElement.playbackRate` dan estimasi waktu sinkronisasi secara *real-time*.
- **Pencegahan Tabrakan `Auto-Follow` vs `Auto-Scroll`**: Menjeda *auto-scroll* otomatis ketika audio sedang memimpin perguliran (`autoFollow`) agar layar pembaca halus tanpa lompatan berebut posisi.

### Native Android Push Notification, AlarmManager Tepat Waktu & Audio Adzan Offline (`NashiraNotificationBridge.java`, `NashiraPrayerAlarmReceiver.java`, `prayerNotificationService.ts`, `usePrayerTracker.ts`)
- **Push Notifikasi HP Andal & Instan**: Menambahkan *Native Android Bridge* (`NashiraNotificationBridge` + `NashiraPrayerAlarmReceiver`) dengan `AlarmManager` presisi (`canScheduleExactAlarms()` + `WakeLock`), saluran notifikasi Android terpisah per suara Adzan (`nashira_adzan_makkah`, `nashira_adzan_madinah`, `nashira_adzan_mishary`, `nashira_general`), serta permintaan izin `POST_NOTIFICATIONS` otomatis pada Android 13+.
- **Bundle Audio Adzan Offline `/audio/adzan_*.mp3`**: Mengemas berkas MP3 asli Adzan Makkah, Madinah, dan Mishary ke bundel aplikasi sekaligus `res/raw/` Android sehingga audio Adzan tetap berbunyi meski perangkat luring.
- **Timer Sholat Presisi >1 Jam**: Memperbaiki `exactTimer` pada `usePrayerTracker` dengan rantai penjadwalan ulang setiap 55 menit agar tidak mengalami *drift* pada OS mobile yang menidurkan timer panjang.

### Navigasi Back Native Android 17 & Kelancaran UI (`MainActivity.java`, `NashiraBackBridge.java`, `App.tsx`, `Android17Controls.tsx`, `NashiraShell.tsx`)
- **Perbaikan Total Tombol Back Langsung Keluar Apps**: Menambahkan AndroidX `OnBackPressedCallback(true)` di `MainActivity` + `android:enableOnBackInvokedCallback="false"` + hook `window.__nashiraOnNativeBack` sehingga tombol/gestur *Back* menutup modal (*Roadmap*, *Panduan iOS*, *Daftar Isi*, `Aa`, *Notification Center*, *Pengingat Sholat*, *Pemilih Wilayah*, *ApkUpdateModal*), mundur dari sub-layar/tab menuju `Beranda`, dan meminta ketukan ganda 2 detik sebelum keluar aplikasi.
- **Perbaikan Bug Slider Tumpang-Tindih Saat Scroll**: Menambahkan `isolate z-0` pada `Android17Slider` serta menaikkan header sticky `NashiraShell` & `ContinuousReader` ke `z-30` agar slider tidak menembus bilah atas saat digulir.
- **Transisi Android 17 Lebih Halus**: Menambahkan animasi masuk halaman `nashira-view-enter`, `overscroll-behavior-y: contain`, serta `touch-action: manipulation` untuk respons sentuh cepat tanpa penundaan *double-tap*.

### Persistensi Data, APK Updater Beta, Kalender & Notification Center (`App.tsx`, `apkUpdateService.ts`, `JadwalView.tsx`, `PetugasView.tsx`, `NotificationCenterModal.tsx`)
- **Persistensi `localStorage` & Pulihkan Cadangan Lengkap**: Menyimpan permanen daftar Petugas, Jadwal, Riwayat, Antrean Rotasi, Markah, dan Posisi Baca Terakhir, serta melengkapi *Impor JSON Cadangan* untuk memulihkan `rotationQueues`, `lastReadingPosition`, `readingIndices`, dan seluruh preferensi tema/bahasa/bacaan.
- **Deteksi Update APK `-beta` (`apkUpdateService.ts`)**: Mengambil daftar rilis GitHub (`/releases?per_page=15`) alih-alih `/releases/latest` agar pembaruan versi `-beta` (*prerelease*) terdeteksi otomatis dan dapat langsung diunduh serta dipasang di dalam aplikasi.
- **Kalender Jadwal Dinamis, Sinkronisasi Form & Zona Waktu Laci Notifikasi**: Kalender `JadwalView` kini otomatis membuka bulan/tahun hari ini dengan filter klik tanggal yang jelas; form Jadwal & Petugas disinkronkan saat berpindah dari `Beranda`; dan jam pada `NotificationCenterModal` diperbarui langsung sesuai zona waktu (`WIB`/`WITA`/`WIT`).

## [0.0.9-beta] — 2026-12-03 (Push Notifikasi HP Native + Izin Akses, Adzan Tepat Waktu Sinkron, Murottal Qari 128kbps & Pemutaran Berkelanjutan Penuh)

### Push Notifikasi HP Native, Izin Akses & Pemicu Adzan Tepat Waktu (`prayerNotificationService.ts`, `usePrayerTracker.ts`, `PrayerReminderPanel.tsx`, `NotificationCenterModal.tsx`, `App.tsx`, `release-apk.yml`)
- **Push Notifikasi Native Android (`@capacitor/local-notifications`)**: Mengintegrasikan `@capacitor/local-notifications` + izin `POST_NOTIFICATIONS`, `SCHEDULE_EXACT_ALARM`, `WAKE_LOCK`, `VIBRATE`, dan `RECEIVE_BOOT_COMPLETED` agar pengingat sholat, jadwal tahlil, dan info update APK mendorong notifikasi sistem ke bilah notifikasi HP bahkan saat layar mati/latar belakang.
- **Bundling Audio Adzan Offline `res/raw/` & Saluran Android**: Mengemas MP3 asli *Adzan Makkah*, *Adzan Madinah*, dan *Adzan Mishary* (`adzan_makkah.mp3`, `adzan_madinah.mp3`, `adzan_mishary.mp3`) sebagai saluran notifikasi prioritas tinggi di Android APK.
- **Izin Akses Notifikasi & Tes Push Langsung**: Menambahkan tombol **Izinkan** dan **Tes Push** di panel *Pengingat Sholat* serta banner permintaan izin di *Pusat Notifikasi*, serta permintaan izin otomatis saat menyelesaikan onboarding perdana.
- **Sinkronisasi Adzan + Notifikasi Tepat Saat Masuk Waktu**: Menambahkan penjadwalan `setTimeout` presisi milidetik ke detik masuk sholat, *unlock* audio pada sentuhan pertama, dan *Live Alert Banner* di atas aplikasi yang menyala bersamaan dengan kumandang Adzan dan push notifikasi sistem.

### Pemutaran Otomatis Penuh Tanpa Berhenti & Suara Qari 128kbps Sesuai Nama (`recitationPlayer.ts`, `ContinuousReader.tsx`, `BacaanHub.tsx`, `ShalawatView.tsx`)
- **Perbaikan Pemutaran Berhenti Setelah 1 Ayat**: Menghilangkan re-alokasi referensi `items` di `BacaanHub` & `ShalawatView` via `useMemo` serta menghapus `items` dari efek pembersihan `stopPlayback` di `ContinuousReader`, memindahkan timer ke `setInterval`, dan menambah tombol **Pause/Resume** nyata sehingga **Surat Yasin (1–83)**, **Tahlil (1–12)**, **Doa (1–7)**, **MC (1–10)**, dan **Shalawat** berlanjut otomatis sampai bait terakhir.
- **Murottal Qari 128kbps Sesuai Pilihan Nama**: Memakai sumber terverifikasi **EveryAyah 128kbps** sesuai nama Qari (*Alafasy*, *Al-Husary*, *Al-Husary Mujawwad*, *Al-Minshawi*, *Maher Al-Muaiqly*, *Al-Hudhaify*, *Ahmed Al-Ajmy*) dengan *fallback* otomatis **Islamic Network**, tombol **Pratinjau Suara** pada tiap kartu Qari di Settings, serta pergantian suara langsung saat mengganti Qari di menu `Aa`.

## [0.0.8-beta] — 2026-12-03 (Perbaikan 8 Bug Utama, 7 Qira'ah + Subtitle Sinkron, Auto-Scroll, GPS Akurat, Native APK Updater & Slider Android 17)

### Perbaikan Navigasi Back, Onboarding Perdana & Notification Center (`App.tsx`, `NotificationCenterModal.tsx`, `RegionPickerModal.tsx`, `ShalawatView.tsx`)
- **Swipe-to-Dismiss Notifikasi (`NotificationCenterModal.tsx`)**: Setiap kartu di Pusat Notifikasi kini dapat digeser (*swipe*) ke kiri maupun ke kanan untuk dihapus satu per satu (atau lewat tombol hapus `×`) dan tersimpan permanen di `localStorage`.
- **Onboarding 1× Per Instalasi (`App.tsx`)**: Status penyelesaian onboarding dipindah ke `localStorage` (`nashira_onboarding_completed_v1`) sehingga layar pembuka/onboarding hanya tampil sekali saat instalasi perdana dan tidak muncul berulang kali.
- **Tumpukan Navigasi Back Android/Browser (`App.tsx`)**: Menambahkan penjaga riwayat `popstate` + *listener* `App.backButton` Capacitor agar tombol *Back* menutup modal (`Daftar Isi`, `Aa`, *Pusat Notifikasi*, *Pengingat Sholat*, *Pemilih Wilayah*, modal *Shalawat*) atau kembali dari sub-layar/tab menuju `Beranda`, dengan konfirmasi *Tekan kembali sekali lagi untuk keluar* agar aplikasi tidak langsung tertutup mendadak.

### Audio Adzan Autentik, 7 Pilihan Qira'ah/Qari, Subtitle Sinkron & Auto-Scroll Nyata (`prayerTimesService.ts`, `recitationPlayer.ts`, `ContinuousReader.tsx`, `BacaanHub.tsx`)
- **Audio Adzan Sesuai Pilihan (`prayerTimesService.ts`, `prayerNotificationService.ts`)**: Memperbarui sumber MP3 terverifikasi untuk *Adzan Makkah*, *Adzan Madinah*, dan *Adzan Mishary* lengkap dengan cermin cadangan dan pembersihan sesi audio agar tidak bertumpuk.
- **Auto-Scroll Akurat Sub-Pixel (`ContinuousReader.tsx`)**: Memperbaiki kegagalan pemotongan sub-piksel pada Android WebView memakai akumulator piksel pecahan dan pemicu otomatis saat pengguna pertama kali menggulir layar (`MC`, `Yasin`, `Tahlil`, `Doa`, `Shalawat`), dilengkapi jeda sentuh otomatis dan lencana status cepat.
- **Auto Baca + 7 Qira'ah & Subtitle Sinkron (`recitationPlayer.ts`, `ContinuousReader.tsx`, `BacaanHub.tsx`)**: Menambahkan pilihan 7 Qari (*Alafasy, Al-Husary, Al-Husary Mujawwad, Al-Minshawi, Maher Al-Muaiqly, Al-Hudhaify, Ahmed Al-Ajmy*), memperbaiki pemetaan antrean multi-ayat Tahlil (`tahlil_001`–`tahlil_004`), menambahkan *Floating Synchronized Subtitle Card* berjenjang (Arab + Latin + Terjemahan) selama pembacaan aktif, serta *cadence cue* untuk bacaan non-murottal.

### Akurasi GPS, Updater APK In-App Native & Desain Kontrol Android 17 (`usePrayerTracker.ts`, `apkUpdateService.ts`, `release-apk.yml`, `Android17Controls.tsx`)
- **GPS Akurat Sesuai Lokasi HP (`usePrayerTracker.ts`, `prayerTimesService.ts`, `release-apk.yml`)**: Mengintegrasikan `@capacitor/geolocation` + izin lokasi Android (`ACCESS_FINE_LOCATION` / `ACCESS_COARSE_LOCATION`), memakai koordinat GPS tepat perangkat untuk kalkulasi Kemenag RI, serta *reverse geocoding* nama kecamatan/kota setempat.
- **In-App APK Download & Install Langsung (`.github/workflows/release-apk.yml`, `useApkUpdater.ts`)**: Menambahkan *native Android bridge* (`NashiraUpdaterBridge.java`) dengan `FileProvider` dan `REQUEST_INSTALL_PACKAGES` sehingga pengunduhan `.apk` rilis GitHub dan pembukaan pemasang Android terjadi langsung di dalam aplikasi tanpa terhambat CORS, disertai *fallback* unduhan langsung di browser PWA.
- **Android 17 Expressive Sliders & Loaders (`Android17Controls.tsx`, `BacaanHub.tsx`, `SplashAndOnboardingModal.tsx`, `ApkUpdateModal.tsx`, `LainnyaView.tsx`)**: Mengganti seluruh slider tipis dan *loading bar* standar dengan desain Android 17 Expressive (trek kapsul tebal, indikator ujung kontras, ibu jari bulat berbingkai, serta animasi *indeterminate sweep*).

## [0.0.7-beta] — 2026-12-02 (Android 17 UI Polish, Clean Reader, Rich Sholat Notification & Anti-Flicker Fix)

### Perbaikan Kritis Anti-Kedip & Penghilangan Scrollbar (`PrayerCountdownTicker.tsx`, `usePrayerTracker.ts`, `index.css`)
- **Isolasi Timer 1 Detik (`PrayerCountdownTicker.tsx`, `usePrayerTracker.ts`)**: Memindahkan detak hitung mundur 1 detik dari *root hook* `usePrayerTracker` ke komponen daun `PrayerCountdownTicker` sehingga `App` dan `BerandaView` tidak pernah melakukan *re-render* berulang setiap detik (*zero flicker*). Pergantian waktu sholat pada `usePrayerTracker` kini dijadwalkan tepat pada batas waktu berikutnya (`setTimeout`) plus pemeriksaan visibilitas tab.
- **Sembunyikan Seluruh Scrollbar Global (`src/index.css`)**: Menambahkan aturan CSS lintas-browser dan Android WebView (`scrollbar-width: none`, `-ms-overflow-style: none`, `*::-webkit-scrollbar { display: none; }`) agar seluruh bilah gulir vertikal maupun horizontal tersembunyi rapi tanpa mematikan gulir sentuh.

### Pembaruan Pembaca Berkelanjutan & Floating Audio Pill (`ContinuousReader.tsx`, `BacaanHub.tsx`, `App.tsx`)
- **Header Pembaca Minimalis**: Menyembunyikan bilah atas ganda `NashiraShell` saat pembaca aktif (`hideTopBar`) sehingga tampil satu header bersih (`←`, judul + subjudul singkat, serta 3 ikon ringkas: **Markah**, **Daftar Isi**, dan **`Aa`**), tanpa tumpukan toolbar kontrol atas.
- **Kartu Ayat Android 17 Selang-Seling**: Setiap ayat/bagian kini tampil pada kartu `rounded-3xl` dengan latar permukaan bergantian (`--nashira-surface-container-low` dan `--nashira-surface-container`), lencana nomor bulat kecil di kanan atas, Arab Utsmani berharakat jelas, transliterasi Latin miring dengan garis aksen vertikal kiri, dan terjemahan lembut.
- **Pemindahan Auto-Scroll ke Settings**: Menghapus tombol `Auto-Scroll` dan `0.5x–2x` dari layar pembaca, lalu menempatkan kartu pengaturan **Auto-Scroll Bacaan** (*switch* aktif otomatis + *segmented pill* kecepatan `0.5x`–`2x` dengan *Smart Touch Pause*) di **Settings → Preferensi Bacaan & Audio** (`ReadingPreferences.autoScrollEnabled`).
- **Floating Compact Audio Pill**: Memasang kapsul audio mengambang (`rounded-full`) di atas *Floating Dock* dengan tombol bulat **Play/Pause**, nomor bagian/ayat aktif, **Next**, dan **Stop (`X`)** lengkap dengan sorotan karaoke Arab & Latin.

### Laci Notifikasi Android 17, Adegan Atmosferik Sholat & Jam Ekspresif (`NotificationCenterModal.tsx`, `prayerNotificationService.ts`, `sw.ts`, `public/notif-scenes/*.svg`)
- **Laci Notifikasi Android 17 + Hapus Nyata**: Menghadirkan header jam/tanggal ringkas, kartu notifikasi membulat `rounded-3xl` yang dapat dilipat (*expand/collapse*), serta dua tombol kapsul bawah: **`Pengaturan notifikasi`** (membuka langsung Settings → Pengingat Sholat) dan **`Hapus` / `Clear Notification`** yang menyimpan ID terhapus ke `localStorage` (`nashira_cleared_notifications_v1`) agar tetap bersih saat panel dibuka kembali hingga ada notifikasi baru.
- **Notifikasi Pengingat Sholat Atmosferik**: Menyediakan 5 ilustrasi langit dan siluet masjid (`subuh.svg`, `dzuhur.svg`, `ashar.svg`, `maghrib.svg`, `isya.svg`) yang berganti otomatis mengikuti waktu sholat saat itu pada kartu *Rich Big-Picture* di Notification Center maupun properti `image` notifikasi Service Worker HP.
- **Jam Ekspresif & Hitung Mundur Multi-Bahasa (`BerandaView.tsx`, `prayerTimesService.ts`, `i18n.ts`)**: Memperbarui jam sholat dan jam lokal menggunakan font display `Outfit` (`font-extrabold tracking-tight tabular-nums`) serta memformat satuan hitung mundur sesuai 12 bahasa aktif (mis. `7 h 17 m 16 s left` pada mode `EN` dan `7 j 17 m 16 d lagi` pada `ID`).

### Konsolidasi Update APK ke `About NASHIRA`, Navigasi & Dokumentasi (`LainnyaView.tsx`, `App.tsx`, `README.md`)
- **Penghapusan Kartu Update APK Terpisah**: Menghapus kartu `Pembaruan Aplikasi (Update APK)` dari daftar menu utama Settings (menjadi 6 kartu ringkas) dan menanamkan seluruh pemeriksa rilis GitHub `itsmeferry/nashira.tahlil`, bilah progres unduhan nyata (`0–100%`, `MB/MB`, kecepatan), dan pemicu pasang APK langsung di dalam **Tentang NASHIRA** (`subView === 'about'`).
- **Reset Gulir Otomatis Antar Menu (`App.tsx`)**: Mengatur ulang posisi gulir ke paling atas secara otomatis setiap berpindah tab utama maupun sub-halaman sehingga setiap layar selalu terbuka rapi dari awal.
- **Tipografi Global & Tactile Spring Click (`index.html`, `index.css`)**: Memuat `Plus Jakarta Sans`, `Outfit`, `Amiri`, `Scheherazade New`, dan `Noto Naskh Arabic` serta menerapkan kelas `.nashira-tap` (`active:scale-[0.97]`) dan sudut membulat `rounded-3xl`/`rounded-full` secara konsisten di seluruh antarmuka.
- **Dokumentasi & Galeri Layar Nyata (`README.md`, `docs/screenshots/`)**: Memperbarui `README.md` dengan 12 tangkapan layar asli seluruh menu dan fitur aplikasi `v0.0.7-beta` beserta panduan lengkap Termux & rilis APK.

## [0.0.6-beta] — 2026-12-02 (Redesign Android 17 Material You, Pusat Notifikasi, Suara Adzan & Auto-Update APK)

### Redesign Android 17 Material You (`NashiraShell.tsx`, `LainnyaView.tsx`, `tokens.json`)
- **Floating Pill Dock (`NashiraShell.tsx`)**: Mengganti bilah navigasi bawah ponsel statis menjadi **Floating Pill Dock** melayang (`rounded-full`, *backdrop blur*, elevasi lembut, serta indikator aktif bercahaya di bawah tab aktif) dan menambahkan label versi `v0.0.6-beta` pada *Navigation Rail*.
- **9 Palet Tema Android 17 & Pratinjau UI Mini (`tokens.json`, `tokens.ts`, `tokens.css`, `LainnyaView.tsx`)**: Memperluas sistem tema dari 4 menjadi **9 palet Material You terkoordinasi** untuk mode **Terang**, **Gelap**, dan **Sistem** (seluruhnya lulus kontras WCAG AA $\ge 4.5:1$): `nashira-green` (*Default*), `mint-lavender`, `samudra-blue`, `lavender-violet`, `lime-citrus`, `krem-hangat`, `terracotta-coral`, `rose-quartz`, dan `slate-monochrome`. Layar Tema kini menampilkan **Segmented Pill** mode tampilan horizontal serta kisi palet lengkap dengan **3 titik warna** (*Primary, Secondary, Tertiary*) dan **pratinjau kartu UI mini**.
- **Halaman Settings Berbasis Kartu Individual (`LainnyaView.tsx`)**: Menambahkan kartu identitas **NASHIRA** teratas dengan tombol cepat mode Terang/Gelap serta 7 kartu terpisah berikon *squircle* pastel dan lencana status (*Pengingat Sholat*, *Tema & Mode Tampilan*, *Preferensi Bacaan & Audio*, *Bahasa Antarmuka*, *Pembaruan Aplikasi APK*, *Cadangan JSON*, dan *Tentang Aplikasi*).

### Modal Pengingat Sholat & Suara Adzan (`PrayerReminderPanel.tsx`, `prayerTimesService.ts`, `prayerNotificationService.ts`)
- **Penghapusan Kotak Izin Browser**: Menghapus seluruh kartu `Izin Notifikasi HP / Browser`, tombol `Tes Notifikasi`, dan teks peringatan browser; diganti dengan kartu fungsional ringkas berisi **Wilayah & Zona Waktu aktif**, tombol **Pratinjau Suara**, dan **Sakelar Utama Pengingat Sholat**.
- **Waktu Pengingat Horizontal**: Mengubah 3 pilihan waktu pengingat (`Tepat Waktu`, `5 Mnt Sebelum`, `10 Mnt Sebelum`) menjadi *segmented pill* 3 kolom horizontal dengan indikator geser halus.
- **Prioritas Audio Adzan**: Menempatkan sakelar **Suara Adzan** di urutan paling atas (**Default ON** untuk instalasi baru dengan pilihan *Adzan Makkah*, *Adzan Madinah*, dan *Adzan Mishary*, serta *fallback* nada Web Audio luring), sementara **Bunyi Pengingat Standar** dan **Getar Perangkat** diatur **Default OFF**.

### Pusat Notifikasi Terpusat (`NotificationCenterModal.tsx`, `App.tsx`)
- **Ikon Lonceng di Header Beranda**: Menempatkan tombol Lonceng notifikasi beserta lencana jumlah belum dibaca tepat di sebelah kiri pemilih bahasa (`ID v`).
- **Feed Aktivitas & Navigasi Langsung**: Menghimpun pengingat waktu sholat berikutnya, kegiatan tahlil & kesiapan 4 petugas, posisi bacaan terakhir & jumlah markah, serta info pembaruan APK—lengkap dengan tombol **Tandai Semua Dibaca** dan navigasi satu ketuk ke layar tujuan.

### Auto-Updater APK & Otomasi CI/CD (`apkUpdateService.ts`, `useApkUpdater.ts`, `ApkUpdateModal.tsx`, `.github/workflows/release-apk.yml`)
- **Pemeriksaan Rilis GitHub Otomatis**: Memeriksa rilis `.apk` terbaru secara otomatis pada `https://api.github.com/repos/itsmeferry/nashira.tahlil/releases/latest` saat membuka Beranda maupun manual lewat **Settings → Pembaruan Aplikasi (Update APK)**.
- **Unduhan Progres Nyata & Notifikasi**: Menampilkan popup otomatis saat versi baru tersedia, mengirim notifikasi SW, mengunduh APK via `fetch()` + `ReadableStream` (`getReader()`) untuk menampilkan **persentase nyata (`0–100%`), ukuran (`MB / MB`), dan kecepatan transfer**, serta memicu pemasangan paket APK.
- **GitHub Actions Workflow & Dokumentasi**: Menambahkan `.github/workflows/release-apk.yml` untuk membangun PWA & membungkus APK Android secara otomatis pada push tag `v*`, serta memperbarui `README.md` secara menyeluruh.

## [0.0.5-beta] — 2026-12-02 (12 Bahasa Aktif, ContinuousReader Audio/Karaoke, Shalawat 14+ & Penyederhanaan Beranda/Settings)

### Pembaruan Gabungan (Reader, Shalawat, 12 Bahasa Aktif, Beranda & Settings)
- **Aktivasi Nyata 12 Bahasa Antarmuka (`src/data/i18n.ts`)**: Melokalisasi navigasi (*Beranda/Jadwal/Bacaan/Petugas/Settings*), sapaan & kartu Beranda, label 5 waktu sholat, kontrol pembaca & audio, jadwal, petugas, serta Settings dan Tentang secara *real-time* untuk seluruh 12 bahasa (`ID`, `EN`, `MS`, `JV`, `SU`, `MA`, `MI`, `BJ`, `BA`, `BT`, `SA`, `BU`).
- **Penyederhanaan Beranda & Aktivasi Shalawat (`BerandaView.tsx`)**: Memindahkan strip tanggal ke atas kartu pengingat sholat, membersihkan baris status notifikasi serta panel detail lipat agar kartu Sholat ringkas, dan mengaktifkan kartu **Shalawat** langsung dari Beranda maupun menu Bacaan.
- **Settings Bersih & Tentang NASHIRA (`LainnyaView.tsx`)**: Menghapus menu duplikat/nonaktif (`Status Kosong`, `Layar Pembuka`, dan baris `Audio Bacaan` nonaktif), menggabungkan kendali audio & scroll ke **Preferensi Bacaan & Audio**, melengkapi **Cadangan & Pulihkan Data** dengan ekspor/impor berkas JSON nyata, serta merapikan **Tentang NASHIRA** dengan tautan Pemilik (`itsmefsw`) ke `https://itsmefsw-portfolio.ai.studio/` dan daftar **Fitur Utama NASHIRA**.
- **Pembaca Berkelanjutan Modern (`ContinuousReader.tsx`, `src/services/recitationPlayer.ts`)**: Kartu tonal bergantian, **Scroll-Spy Bar** kategori menempel otomatis di bawah header yang membuka **Daftar Isi**, **Auto-Scroll** `requestAnimationFrame` (`0.5x`/`1x`/`1.5x`/`2x`) dengan *Smart Touch Pause*, serta **Pemutar Audio Bacaan Langsung** (audio murottal Surah Yasin & Ayat Kursi + *fallback* `Web Speech API` luring) lengkap dengan **penyorotan karaoke kata demi kata Arab (tanpa memutus sambungan huruf) & Latin** dan *Auto-Follow Scroll*.
- **Fitur Shalawat Material You (`ShalawatView.tsx`, `src/data/shalawatData.ts`)**: Kumpulan **14+ Shalawat Masyhur** lengkap Arab berharakat, Latin, dan terjemahan Indonesia dengan lencana nomor *Squircle*, pencarian instan, filter kategori (`Harian`, `Maulid`, `Tahlil`, `Doa`, `Mahallul Qiyam`), modal `+ Tambah` kustom, `Impor` JSON/teks, serta tombol `Putar Audio`.

### Aktivasi Jadwal Sholat Wilayah & Notifikasi HP (`BerandaView.tsx`, `LainnyaView.tsx`, `src/sw.ts`)
- **Database Wilayah Indonesia & Deteksi GPS (`src/data/indonesiaRegions.ts`, `RegionPickerModal.tsx`)**: Menyediakan 120+ kota/kabupaten di 38 provinsi Indonesia (`WIB` / `WITA` / `WIT`), pencocokan koordinat GPS otomatis via rumus Haversine (`navigator.geolocation.getCurrentPosition`) dengan penanganan izin ditolak/luring menuju pemilihan manual, serta pencarian wilayah cepat melalui tombol `Ganti` dan penyimpanan preferensi di `localStorage`.
- **Kalkulasi Kemenag RI Real-Time & Offline (`src/services/prayerTimesService.ts`, `usePrayerTracker.ts`)**: Menghitung **Imsak, Subuh, Terbit, Dzuhur, Ashar, Maghrib, dan Isya** secara luring menggunakan pustaka `adhan` dengan parameter resmi **Kemenag RI** (Subuh `20°`, Isya `18°`, Mazhab Syafi'i, *ihtiyati* `+2` menit), hitungan mundur per detik (*live countdown*), bilah progres antarwaktu, dan pergantian otomatis ke Subuh esok hari setelah Isya / pukul `00:00`.
- **Notifikasi HP & PWA Service Worker (`src/sw.ts`, `prayerNotificationService.ts`, `PrayerReminderPanel.tsx`, `PWAInstallBanner.tsx`)**: Mengintegrasikan `vite-plugin-pwa` (Manifest lengkap, ikon `192x192` + `512x512` `any`/`maskable`, kartu instalasi PWA & indikator luring), panel kontrol pengingat pada ikon `⚙️` Beranda & **Settings → Pengingat & Notifikasi Sholat** (izin `Notification.requestPermission()`, toggle per 5 waktu, pengingat `0`/`5`/`10` menit sebelum adzan, suara pengingat Web Audio, getar, serta tombol **Tes Notifikasi**), dan dokumentasi spesifikasi Android Native (`AlarmManager` / `WorkManager` + `NotificationChannel`) di `docs/ARCHITECTURE.md`.

### Pengisian Lengkap Konten Bacaan & Panduan (`src/data/*`, `BacaanHub.tsx`)
- **Pembawa Acara / MC (`src/data/mcDoaData.ts` — `10 tahap`)**: Mengisi naskah lisan Bahasa Indonesia lengkap untuk seluruh 10 tahapan MC tahlilan warga (Salam Pembuka & Muqaddimah berharakat Arab + terjemah, Penghormatan & Sapaan, Penyampaian Hajat Tuan Rumah dengan penanda `[Nama Almarhum/Almarhumah]`, Susunan Acara lengkap, Pengantar Tawassul, Transisi Yasin, Transisi Tahlil, Transisi Doa, Ucapan Terima Kasih Tuan Rumah, hingga Salam Penutup & Kafaratul Majelis).
- **Surah Yasin Lengkap 83 Ayat (`src/data/yasinData.ts` — `83 ayat`)**: Mengisi seluruh Ayat 1 sampai Ayat 83 secara utuh tanpa pemotongan, dilengkapi teks Arab Rasm Utsmani berharakat lengkap (RTL), transliterasi Latin dominan, terjemahan Bahasa Indonesia standar Kemenag RI, serta opsi tampilan per kelompok 20 ayat atau `Semua (83)` sekaligus.
- **Bacaan Tahlil Lengkap (`src/data/tahlilData.ts` — `12 bagian`)**: Mengisi susunan lengkap 12 tahap tahlilan Indonesia (Tawassul & Al-Fatihah, Al-Ikhlas 3× / Al-Falaq / An-Nas + tahlil-takbir, Al-Baqarah 1–5 + Wa Ilahukum + Ayat Kursi, Al-Baqarah 284–286 + Irhamna, Istighfar 3×, Afdhaludz Dzikri, Tahlil 33×, Syahadat penutup tahlil, Shalawat 3×, Tasbih 33×, Shalawat Rahmat, dan Al-Fatihah penutup menuju doa) lengkap dengan tombol penghitung dzikir ketuk (`+ Hitung`).
- **Doa Penutup & Doa Arwah (`src/data/mcDoaData.ts` — `7 bagian`)**: Mengisi 7 rangkaian doa lengkap (Pembuka doa, Doa penerimaan pahala bacaan, Doa khusus ahli kubur/arwah dengan catatan `[Nama Almarhum/Almarhumah]`, Doa kelapangan kubur & leluhur, Doa keselamatan tuan rumah & jamaah, Doa kebaikan dunia & akhirat, serta Shalawat penutup & Al-Fatihah).
- **Optimasi Bundle & Pembaruan Pembaca (`App.tsx`, `BacaanHub.tsx`, `BerandaView.tsx`)**: Memisahkan seluruh korpus bacaan ke chunk malas (`BacaanHub`) agar bundel utama tetap ramping, memperbarui bilah status validasi konten secara dinamis (`review_required`), membersihkan label mock lama pada Markah dan Preferensi Bacaan, serta menyempurnakan tampilan multibaris untuk MC, Tahlil, dan Doa.

### Pembaruan Identitas Merek & Revisi Pemilik (0.0.5-beta sebelumnya)
- **Identitas & Deskripsi Resmi Merek (`index.html`, `metadata.json`, `src/data/languages.ts`, `docs/*`)**: Memperbarui tagline resmi menjadi **`Your Tahlil Companion`** beserta deskripsi utama dan deskripsi singkat sebagai aplikasi **Pendamping Ibadah Islami** (*Tahlil & Bacaan*, *Ibadah Harian*, *Ruang Ilmu*, dan *Personal & Tools*).
- **Pemilih Bahasa Onboarding & Layar Bahasa Lengkap (`SplashAndOnboardingModal.tsx`, `LainnyaView.tsx`)**: Menambahkan pemilih **3 Bahasa Utama (`ID` Indonesia, `EN` English, `MS` Bahasa Melayu)** langsung di bilah atas Onboarding, serta layar **Settings → Bahasa** lengkap yang mencakup 3 bahasa utama dan 9 bahasa daerah Nusantara (*Jawa, Sunda, Madura, Minangkabau, Banjar, Bali, Batak, Sasak, Bugis*).
- **Beranda Tersinkronisasi Gambar 3 + Fitur NASHIRA (`BerandaView.tsx`, `App.tsx`)**: Menyinkronkan tata letak *Beranda* dengan gambar acuan ke-3 sambil tetap mempertahankan identitas Material You 4 palet dan seluruh fitur inti NASHIRA: pemilih bahasa ringkas (`ID`/`EN`/`MS` + pintasan 12 bahasa) di kanan header Beranda tanpa tombol Tema, kartu pratinjau jadwal sholat (*Jakarta · WIB* dengan label jujur `Pratinjau · Segera Hadir`), strip tanggal *Masehi · Pasaran Jawa · Hijriyah*, banner *Lanjutkan membaca*, kisi kartu berlingkaran kaligrafi Arab (**Surat Yasin**, **Tahlil**, **Pembawa Acara MC**, **Doa Penutup**, **Shalawat**, **Maulid & Ratib**, **Ruang Ilmu**, **Penanda Ayat & Fasal**), serta kartu *Kegiatan Tahlil Berikutnya* dan akses pengurus.
- **Paket Ikon Peluncur Resmi Lengkap (`docs/android-launcher-pack/`, `public/nashira-icon*.png`)**: Mengintegrasikan seluruh 40 berkas paket ikon resmi (*Adaptive Icon `res/mipmap-*`*, `master/1024px`, `playstore/512px`, `custom-launcher-pack/512px`, dan `PREVIEW_VERIFICATION.png`) dengan versi transparan pada Home, *Navigation Rail*, dan *Splash*.
- **Splash Screen Baru (`SplashAndOnboardingModal.tsx`, `SCR-001`)**: Layar pembuka gradien zamrud-toska dengan logo transparan, siluet masjid, tagline `Your Tahlil Companion`, dan deskripsi singkat resmi.
- **Navigasi & Header Lebih Bersih (`NashiraShell.tsx`, `App.tsx`, `LainnyaView.tsx`)**: Mengubah label tab **`Lainnya`** menjadi **`Settings`** dan menghapus tombol **`Tema`** dari header Home.
- **Pembaca Tampilan Utuh (`BacaanHub.tsx`) & Optimasi Phase 01.08 (`App.tsx`)**: Mode default tampilan utuh (*scrollable*) untuk MC, Doa, Tahlil, dan Yasin serta *code-splitting* (`React.lazy` + `Suspense`).

## [0.0.4-beta] — 2026-12-01 (Phase 01.02–01.07 — Implementasi Antarmuka Mockup 26 Layar)

### Fitur UI/UX Foundation (`SCR-001` – `SCR-026`)
- **Phase 01.02 (`NashiraShell.tsx`)**: Mengimplementasikan navigasi adaptif 5 tab (`Beranda`, `Jadwal`, `Bacaan`, `Petugas`, `Lainnya`) dengan bilah bawah ponsel ($\le 15\%$ tinggi viewport) dan *Navigation Rail* pada tablet/desktop, serta bilah atas kontekstual dengan tombol kembali.
- **Phase 01.03 (`SplashAndOnboardingModal.tsx`, `BerandaView.tsx`)**: Membangun `SCR-001`–`SCR-004` (Splash & Onboarding 1–3) dan `SCR-005` Dashboard *Beranda* sesuai mockup (salam *Assalamu'alaikum*, kartu *Kegiatan Berikutnya*, grid 2×2/4-kolom *Pilih Panduan Petugas*, serta kartu *Lanjut Membaca*).
- **Phase 01.04–01.05 (`BacaanHub.tsx`)**: Membangun *Pilih Peran Petugas* (`SCR-006`), *Panduan MC* 10 tahap (`SCR-007`), pembaca *Surah Yasin* 83 slot struktur (`SCR-008`), *Bacaan Tahlil* dengan penghitung ketuk dzikir (`SCR-009`), *Doa Penutup* (`SCR-010`), *Preferensi Bacaan* (`SCR-011`), *Markah* (`SCR-020`), serta mode layar penuh.
- **Phase 01.06 (`JadwalView.tsx`, `PetugasView.tsx`)**: Membangun *Kalender Jadwal* bulanan (`SCR-012`), formulir acara (`SCR-013`), *Detail Jadwal* (`SCR-014`), *Riwayat Kegiatan* (`SCR-019`), *Manajemen Petugas* (`SCR-015`), formulir petugas (`SCR-016`), *Pengaturan Rotasi* terpisah per peran (`SCR-017`), dan *Penugasan Manual* (`SCR-018`).
- **Phase 01.07 (`LainnyaView.tsx`)**: Membangun hub *Pengaturan Umum* (`SCR-022`), *Pengaturan Tema* (`SCR-021`), pratinjau *Cadangan & Pulihkan* (`SCR-023`), *Tentang Aplikasi* (`SCR-024`), serta pratinjau *Status Kosong/Galat* & *Izin Awal* (`SCR-025`, `SCR-026`).
- **Data Pratinjau Aman (`src/data/previewMockData.ts`)**: Seluruh dataset UI berstatus eksplisit `draft` / `pending` tanpa fabrikasi ayat Al-Qur'an maupun doa otoritatif.

## [0.0.1-beta] — 2026-12-01 (Revisi Audit Phase 00 + Phase 01.00–01.01)

### Perbaikan Hasil Audit (`docs/archive/PHASE_00_PHASE_01_01_REVISION_AUDIT.md`)
- **REV-001 (Dynamic Header Theme)**: Menghapus warna gelap/terang yang hardcoded di header `src/App.tsx` dan menggantinya dengan permukaan berbasis token aktif (`var(--nashira-surface)`) agar keempat palet pada mode Terang dan Gelap konsisten.
- **REV-002 (Krem Hangat & Sinkronisasi Dokumen)**: Menyelaraskan `docs/DESIGN_SYSTEM.md` ke warna utama `#7C5B3A` (WCAG AA `6.15:1`) dan menyamakan seluruh nilai permukaan terang/gelap dengan `shared/design-tokens/tokens.json` dan `src/styles/tokens.css`.
- **REV-003 (DECISIONS.md)**: Melengkapi tabel `OPEN-001`–`OPEN-010` dengan kolom `Owner`, `Impact on Phase 01`, `Impact on Phase 02–07`, `Current Blocking Status`, dan `Recommended Resolution Phase` tanpa mengambil keputusan sepihak.
- **REV-004 (Design Tokens Lengkap)**: Menambahkan token elevasi tonal (`level0`–`level3`), variabel CSS spasi (`--nashira-space-*`) dan radius (`--nashira-radius-*`) di `tokens.json`, `tokens.ts`, dan `tokens.css`, serta mendokumentasikan dan memasang kontrol perilaku `dynamicColor` (Android vs fallback Web) dan strategi font fallback luring.
- **REV-005 (Kelengkapan Skema Domain)**: Menambahkan `lastReadingPosition`, `readingProgress`, `onboardingCompleted`, dan `ActivityHistoryRecord` (`completedAt`, `actualRunNotes`, `assignmentsSnapshot`) pada `shared/schemas/domain.schema.json` dan `shared/domain/models.ts`, serta mendokumentasikan implikasi migrasi terkait `OPEN-004`.
- **REV-006 (Automated Tests)**: Menambahkan suite pengujian otomatis di `tests/` dan skrip `npm test` (`tsx --test`) untuk validasi JSON Schema, templat konten, model domain, integritas token, kelengkapan palet, dan konsistensi CSS/JSON.
- **REV-007 (Master Documentation)**: Mengisi `docs/MASTER_BUILD.md` dengan spesifikasi induk lengkap agar terdapat satu sumber kebenaran otoritatif.
- **OPEN-001 (`RESOLVED` — Opsi C)**: Keputusan resmi Pemilik (`itsmefsw`) menetapkan **Sistem Desain NASHIRA** sebagai referensi desain **utama dan otoritatif** (`DECISIONS.md`, `DESIGN_SYSTEM.md`, `UI_UX_GUIDELINES.md`, `MASTER_BUILD.md`), sedangkan `WargaKITA-17` hanya menjadi referensi visual tambahan opsional.
- **Perbaikan Tambahan**: Memisahkan data pratinjau bacaan ke `src/data/previewMockData.ts`, menambahkan pratinjau status kosong dan galat (`SCR-025` / `CMP-13`), serta mengganti `__dirname` di `vite.config.ts` dengan `fileURLToPath(import.meta.url)` untuk menghilangkan peringatan Vite 8.

### Phase 00 & Phase 01.00–01.01 Awal (Baseline)
- Audit ruang kerja awal, penyusunan dokumentasi fondasi, kontrak skema bersama (`content.schema.json`, `domain.schema.json`, `models.ts`, `tokens.json`), templat `content/*/template.json` berstatus `draft`/`pending`, integrasi font `Roboto` + `Noto Naskh Arabic`, ikon peluncur `public/icon.svg`, dan pratinjau fondasi interaktif.
