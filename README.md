# NASHIRA — Your Islamic Companion

<p align="center">
  <img src="public/nashira-icon-transparent.png" alt="Logo Resmi NASHIRA v1.0.1-rc" width="112" />
</p>

<p align="center">
  <strong>Pendamping ibadah harian, Al-Qur’an 30 Juz &amp; Murottal Luring, Panduan Sholat Wajib &amp; Sunnah, Mutaba’ah + Khatam &amp; Puasa/Qadha, Wirid &amp; Doa, Tahlil 3 Versi + Auto-Injeksi Ahli Kubur &amp; Mode Sesi Majelis, Pencarian Global, Mode Ramah Lansia, Jadwal Sholat Real-Time 24 Jam + Mode Tenang, Widget Statis Ringan &amp; Majelis Warga dalam Desain Android 17 Material You</strong>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.1.1-0E7C66?style=for-the-badge" alt="Version 1.1.1" />
  <img src="https://img.shields.io/badge/Platform-Android%20APK%20%7C%20PWA-0F766E?style=for-the-badge" alt="Android APK and PWA" />
  <img src="https://img.shields.io/badge/Design-Material%20You-4A635D?style=for-the-badge" alt="Material You" />
  <img src="https://img.shields.io/badge/Languages-12%20Active-1B6B52?style=for-the-badge" alt="12 Languages Active" />
  <img src="https://img.shields.io/badge/License-Proprietary-6B5B95?style=for-the-badge" alt="Proprietary License" />
</p>

> **Your Islamic Companion**
>
> *Teman ibadah harian Muslim Nusantara yang tenang, terarah, dan siap luring (offline-first)—menggabungkan Al-Qur’an 30 Juz & Tafsir + Unduh Murottal Luring Pilihan, Mode Ramah Lansia, Pencarian Global Satu Pintu, Panduan Sholat Wajib & Sunnah (lengkap niat Sendiri, Imam, Makmum), Mutaba’ah Ibadah Harian + Pelacak Khatam (604 hal) & Puasa/Qadha, 7 Kitab Maulid & Qasidah, Wirid (93) & Doa Harian (180), Tahlil 3 Versi + Auto-Injeksi Ahli Kubur, 40 Shalawat, Khutbah, Jadwal & Pengingat Sholat Fardhu + Sunnah + Panduan Optimasi Baterai Adzan, Kalkulator Zakat & Waris Syafi’i, Kalender Hijriah + Weton Jawa, Hitung Selametan 3–1000 Hari dengan Pengingat H-1, Masjid & Mushola Terdekat GPS Presisi, Widget 24 Jam Statis Ringan, Pemutar Audio Mengambang, serta Majelis Tahlil Warga lengkap Generator Undangan.*

<p align="center">
  <img src="public/nashira-icon-preview.png" alt="Pratinjau Identitas Visual & Ikon Peluncur NASHIRA v1.0.1-rc" width="680" />
</p>

---

## Sorotan Pembaruan v1.1.1

- **10 Emoticon Reaksi Khusus NASHIRA 3D Glossy Clay (`public/assets/emoticons/`, `src/data/emoticons.ts`)**: Aset transparan luring (`webp_96` & `webp_256` + `manifest.json`) menggantikan 3 reaksi utama (`Aamiin`, `Doa`, `Berkah`) dengan `loading="eager"` serta menambahkan 7 reaksi komunitas lanjutan (`Syukur`, `Masya Allah`, `Al-Fatihah`, `Dzikir`, `Mantap`, `Semangat`, `Turut Berduka`).
- **Floating Reaction Bar & Counter Telegram 3D (`PrayerRoomView.tsx`, `prayerRoomUtils.ts`, `localeExtensions.ts`)**: Chip counter gaya Telegram menampilkan ikon `webp_96` (`20×20 px`), popup tekan-tahan gaya Facebook menampilkan 3 ikon utama besar `webp_256` (`36×36 px`) dengan efek zoom + tombol **`+`** untuk membuka 7 emoticon komunitas tambahan.
- **Pemilih 2 Tab ala WhatsApp di `Balasan & Doa` (`PrayerRoomView.tsx`)**: Panel di bawah input komentar kini terbagi menjadi tab **Stiker** (19 Stiker Santri 3D Clay, grid 4 kolom) dan tab **Emoticon** (10 Emoticon Reaksi NASHIRA, grid 5 kolom) untuk mengirim emoticon besar bersih tanpa kotak latar (`[emoticon:<id>]`).

## Sorotan Pembaruan v1.1.0

- **Studio Bagikan Insight Islami Harian (`InsightShareStudioModal.tsx`, `BerandaView.tsx`)**: Modal portal (`z-50`/`z-[60]`) dengan pratinjau `<canvas>` langsung, tema dinamis 4 palet Light/Dark, header tanggal Hijriah & Jawa, footer logo resmi NASHIRA `84×84`, pilihan siluet **Kembar** / **Kubah** / **Polos** (dengan crop bawah 10% pada rasio `1:1`), tombol platform otomatis (`Status WA` & `IG Story` `9:16`, `IG Feed` `4:5`, `FB / X` `1:1`), `Salin Teks Saja`, serta Web Share API + fallback unduh PNG.
- **19 Stiker Santri 3D Clay Luring & Upgrade `Balasan & Doa` (`src/data/stickers.ts`, `public/assets/stickers/`, `PrayerRoomView.tsx`)**: Menambahkan paket stiker offline-first dengan tombol pemilih stiker ala WhatsApp di sisi kiri dalam kolom input (grid 4 kolom, ketuk langsung kirim), komentar stiker bersih tanpa kotak latar (`w-28 h-28`), serta auto-hide *quick reply pills* saat mengetik.
- **Kartu `Titip Doa` & Komunitas Lebih Rapi (`PrayerRoomView.tsx`, `FramedAvatar.tsx`)**: Avatar seragam `48×48 px` (`uniformFrameSlot`), tanpa garis pemisah horizontal `border-t`, tanpa ikon chevron pada reaksi, reaksi gaya Facebook tekan-tahan melalui portal `fixed` bebas terpotong, counter pil terpisah gaya Telegram per emoji (`🤲`, `🙏`, `😇`), dan ruang kosong bawah tab Komunitas dipangkas (`pb-5`).
- **Siluet Masjid Beranda & Latar Hero Profil Dinamis (`BerandaView.tsx`, `DynamicProfileHeroBackdrop.tsx`, `ProfileSubViews.tsx`, `LainnyaView.tsx`)**: Kartu **Insight Islami Harian** memakai siluet masjid transparan bertinta tema dinamis (`mask-image`), sedangkan Hero Card **Kelola Profil** & **Profil** menampilkan motif latar dinamis sesuai bingkai avatar aktif (`none`, cincin minimalis, Al-Qur'an, tasbih, masjid, atau logo NASHIRA).

## Sorotan Pembaruan v1.0.17-rc

- **Kartu `Titip Doa` Beranda Lebih Halus & Engine `Insight Islami Harian` 105 Kutipan (`BerandaView.tsx`, `index.css`, `dailyInsights.ts`, `prayerNotificationService.ts`)**: Pergantian kartu otomatis `Titip Doa` diperlambat menjadi **7,8 detik** dengan jeda sentuh/hover serta animasi GPU crossfade + slide (`600ms cubic-bezier(0.22, 1, 0.36, 1)`) tanpa lonjakan tinggi. Bank kutipan `Insight Islami Harian` diperluas menjadi **105 kutipan valid** (ayat Al-Qur’an, hadits shahih, & hikmah ulama Nusantara) lengkap sinkronisasi JSON jarak jauh opsional ber-cache luring serta **notifikasi harian pukul 06:30** yang menghormati **Mode Tenang** dan *deep-link* langsung ke kartu Beranda.
- **32 Doa Seed Realistis, Balasan & Doa M3 Expressive & Reaksi Emoji (`seedPrayers.ts`, `PrayerRoomView.tsx`, `prayerRoomService.ts`, `localeExtensions.ts`)**: Menambahkan **32 doa seed Nusantara** dengan **komentar sopan tersinkronisasi** (`commentCount` selalu akurat terhadap isi utas). Bottom sheet **Balasan & Doa** tampil segar dengan *quick reply pills* di atas kolom ketik, **FAB `Titip Doa`** lebih rendah & ramping, serta **pemilih reaksi emoji mengambang** (`🤲` Aamiin, `🙏` Doa, `😇` Berkah) via tekan-tahan atau tombol panah dengan animasi *pop*.
- **Paginasi `Ruang Doa` 10/Halaman (`PrayerRoomView.tsx`, `prayerRoomUtils.ts`)**: Urutan feed terbaru di atas (doa asli Firestore selalu di atas doa seed) dengan navigasi pill **`‹ Sebelumnya` | `Hal X / Y` | `Selanjutnya ›`** dan auto-scroll halus ke puncak feed saat berpindah halaman.
- **Moderasi Hapus Akun Pengembang (`PrayerRoomView.tsx`, `firestore.rules`)**: Akun pengembang terverifikasi (`fsurya1992@gmail.com` / `@itsmefsw`) kini dapat menghapus postingan doa maupun komentar untuk moderasi baik di UI maupun melalui aturan `isDeveloperAccount()` di `firestore.rules`.

## Sorotan Pembaruan v1.0.16-rc

- **Audit Lokalisasi 12 Bahasa Termasuk Bahasa Daerah (`src/data/localeExtensions.ts`)**: Melengkapi kamus terjemahan live untuk `ID`, `EN`, `MS`, `JV`, `SU`, `MA`, `MI`, `BJ`, `BA`, `BT`, `SA`, dan `BU` pada Header, Beranda, Al-Qur’an, Ruang Doa, `Titip Doa`, dan Kalender tanpa restart.
- **Perbaikan Bug `Pengaturan` Al-Qur’an & Penyempurnaan `Titip Doa` (`QuranView.tsx`, `PrayerRoomView.tsx`, `prayerRoomService.ts`, `firestore.rules`)**: Drawer `Pengaturan` Al-Qur’an kini dirender via React Portal (`document.body`, backdrop `z-50`, panel `z-[60]`). Modal `Titip Doa` otomatis mendeteksi `bin`/`binti` (`Almarhum`/`Almarhumah`) + pill aksen dinamis `deceasedName`, textarea auto-grow lega, Material 3 switch anonim, banner kuota `0/3`, bypass kuota tak terbatas untuk akun pengembang terverifikasi (`@itsmefsw`), serta reset tombol `Kirim Doa` ketat di blok `finally`.
- **Redesign Beranda & Kapsul Kanan Atas Tanpa Pembatas (`App.tsx`, `BerandaView.tsx`, `dailyInsights.ts`, `seedPrayers.ts`)**: Menambahkan tombol **Kompas Kiblat** ke dalam kapsul kanan atas bersama Notifikasi dan Mode Gelap tanpa garis vertikal pemisah. Kartu bawah kini menampilkan **Stacked Cards `Titip Doa`** (15 doa seed realistis, titik paginasi, auto-advance GPU `4,8s`, tombol `Doakan →`) serta **`Insight Islami Harian`** (75 kutipan luring, prioritas hari istimewa, siluet masjid lembut, dan tombol bagikan ikon bulat di kanan bawah).
- **Upgrade Al-Qur’an & `CleanSelectDropdown` Seragam (`QuranView.tsx`, `CleanSelectDropdown.tsx`)**: Menghapus **Surah Yasin** dari **Surat Pilihan Harian & Majelis** dan mengubahnya menjadi carousel horizontal **9 surah pilihan** (`Al-Kahfi`, `Ar-Rahman`, `Al-Waqi'ah`, `Al-Mulk`, `Ad-Dukhan`, `Luqman`, `Yusuf`, `Maryam`, `Al-Insyirah`). Pill `Urutan Turun` diganti **`Juz Amma`** (37 surah Juz 30), opsi `Juz Amma (Juz 30)` dihapus dari dropdown Juz, dan **100% `<select>` bawaan** di seluruh aplikasi telah diganti ke popover **`CleanSelectDropdown`**.

## Sorotan Pembaruan v1.0.15-rc

- **Redesign Tab Komunitas — `Ruang Doa` & `Ruang Majelis` (`SlidingSegmentedPill.tsx`, `KomunitasHub.tsx`, `PrayerRoomView.tsx`)**: Menghadirkan satu kontainer *unified sliding segmented pill* dengan indikator geser mulus (**`Ruang Doa`** / **Prayer Room** sebagai default, dan **`Ruang Majelis`** / **Majelis Room** yang mempertahankan seluruh fitur Workspace Selector, Jadwal Tahlil, Petugas & Rotasi, Kalender, Riwayat, dan Sinkron Offline).
- **Feed Real-Time `Ruang Doa`, Anti-Spam & `firestore.rules` (`prayerRoomService.ts`, `firestore.rules`, `firebase-blueprint.json`)**: Koleksi Firestore `prayer_requests`, `amens`, `comments`, `prayer_reports`, serta kuota atomik `prayer_daily_quota` (maks. **3 doa/hari/pengguna**), validasi penolakan URL/nomor HP/promosi, cache luring otomatis, kartu `FramedAvatar` V2 + `VerifiedSealIcon`, tombol **Aamiin**, **Komentar** thread, **Bagikan**, **Laporkan**, dan **Hapus** khusus pemilik.
- **FAB & Modal `Titip Doa` + Sinkronisasi Menu `Ahli Kubur` (`PrayerRoomView.tsx`, `prayerRoomService.ts`)**: Tombol mengambang **Titip Doa** (`PenLine`) di atas navbar dengan *bottom sheet* ber-padding bawah lega, *auto-fill template* doa (`ID`/`EN`) untuk tiap kategori (`Al-Fatihah`, `Kesembuhan`, `Keselamatan`, `Hajat`, `Lainnya`), baris chip sinkron langsung dari daftar **Ahli Kubur** khusus kategori `Al-Fatihah`, toggle **Anonim (Hamba Allah)**, batas 350 karakter, serta toast sukses **`Doa berhasil dititipkan`**.
- **Upgrade `Kalender Hijriah & Jawa` 3 Lapisan (`hijriCalendarService.ts`, `KalenderHijriahView.tsx`)**: Setiap sel tanggal kini langsung menampilkan **Hijriah** (pojok kanan atas, format Latin `11` / Arab `١١`), **Masehi** (tengah, Minggu & libur merah, Jumat hijau/aksen tema), dan **Pasaran Jawa** (*Legi, Pahing, Pon, Wage, Kliwon* di bawah), penanda sabit kuning `☾` *Ayyamul Bidh*, dot biru Senin–Kamis, dot hijau Agenda Majelis, header **Wulan Jawa**, metode hisab **`NU / Kemenag`** (default) vs **`Umm al-Qura`** (`21 Des 2026`: `11` vs `12 Rajab 1448 H`, tetap `Senin Pahing · Neptu 13`), koreksi manual `-2..+2 hari`, kotak skor **Neptu**, serta kartu **Keterangan Libur & Momen**.

## Sorotan Pembaruan v1.0.14-rc

- **Engine Sensor Kompas Kiblat Stabil & Akurat (`qiblaCompassEngine.ts`, `QiblaCompassView.tsx`, `release-apk.yml`)**: Menambahkan bridge native Android **`NashiraCompassBridge`** (`Sensor.TYPE_ROTATION_VECTOR` dengan fallback `TYPE_GEOMAGNETIC_ROTATION_VECTOR` & remapping rotasi layar) dan memprioritaskan `deviceorientationabsolute` secara eksklusif agar event `deviceorientation` biasa tidak pernah menimpa heading akurat. Fallback aktif hanya bila `ev.absolute === true`, `webkitCompassHeading` tersedia (iOS), atau tidak ada event absolut setelah `1,5` detik, dan otomatis berpindah ke **Mode Manual** bila perangkat tanpa sensor setelah `3,2` detik.
- **Smooth Low-Pass Filter & Sudut Terpendek Unwrapped (`qiblaCompassEngine.ts`, `QiblaCompassView.tsx`)**: Menggerakkan piringan kompas di atas `requestAnimationFrame` dengan smoothing eksponensial (EMA, `alpha = 0.14`) dan rotasi kontinu *unwrapped* (`shortestArcDeltaDeg`) sehingga melewati batas `359° ↔ 0°` berputar halus `2°` tanpa loncatan balik `358°`.
- **Peringatan Kemiringan, Penguncian Arah Kiblat & Label Mata Angin Tegak (`QiblaCompassView.tsx`)**: Menampilkan banner peringatan saat ponsel miring (`|beta| > 35°` atau `|gamma| > 35°`), status hijau **`Tepat ke Arah Kiblat`** lengkap getaran singkat satu kali (`40ms`) saat selisih `<= 4°`, serta label mata angin *counter-rotated* tegak **`U` / `UTARA`** (merah `#DC2626`), **`T` / `TIMUR`**, **`S` / `SELATAN`**, dan **`B` / `BARAT`**.
- **Google Qibla Finder & Panduan Kalibrasi `∞` (`QiblaCompassView.tsx`)**: Menambahkan tombol Material 3 Expressive **`Gunakan Google Qibla Finder`** menuju `https://qiblafinder.withgoogle.com/` serta kartu panduan kalibrasi angka 8 (`∞`) yang disorot otomatis saat akurasi sensor rendah.

## Sorotan Pembaruan v1.0.13-rc

- **Hero Card Non-Interaktif & `Manage Profile` / `Kelola Profil` (`LainnyaView.tsx`, `ProfileSubViews.tsx`, `App.tsx`, `profileData.ts`)**: Menonaktifkan klik, efek *hover/press*, dan ikon *chevron* pada kartu Hero **Profil**, serta mengubah label menu **`My Profile`** menjadi **`Manage Profile`** (`EN`) / **`Kelola Profil`** (`ID`).
- **Audit Lokalisasi Penuh `ID` & `EN` (`i18n.ts`, `LainnyaView.tsx`, `ProfileSubViews.tsx`, `BerandaView.tsx`, `App.tsx`)**: Menghubungkan seluruh menu, sub-halaman, tombol kembali, lencana, *toast*, dan *tagline* UI ke kamus bahasa aktif (`t.profile.*` & `t.beranda.heroBadge`) sehingga mode **ID** tampil 100% dalam Bahasa Indonesia natural dan mode **EN** konsisten dalam Bahasa Inggris.
- **Prioritas Nama Sapaan & Pull-to-Refresh In-Flow (`profileService.ts`, `App.tsx`, `BerandaView.tsx`)**: Memprioritaskan nama depan dari **`profile.fullName`** (sinkron instan melalui event `nashira-profile-updated`) untuk sapaan **`Assalamu’alaikum, ...`**, serta memindahkan indikator *pull-to-refresh* ke aliran halaman di atas sapaan agar tidak pernah menutupi chip lokasi atau kartu jadwal sholat.
- **Sticky Header Frosted-Blur Fading (`index.css`, `profile-settings.css`, `HeaderChrome.tsx`)**: Mengembalikan efek *frosted-blur* gradasi memudar transparan tanpa garis potong keras di seluruh sticky header sambil tetap mempertahankan `z-index: 40` agar foto profil dan tombol kamera tidak pernah menumpuk di atas judul header.

## Sorotan Pembaruan v1.0.12-rc

- **Sticky Header Solid-Opaque & Anti Bleed-Through (`profile-settings.css`, `index.css`, `TopAppBar.tsx`, `HeaderChrome.tsx`, `ProfileSubViews.tsx`, `ContinuousReader.tsx`, `QuranView.tsx`, `NashiraShell.tsx`)**: Mengganti seluruh header transparan bergradien dengan latar solid rapat (`98%` + `blur(18px)` + garis bawah halus) ber-`z-index: 40` dan *safe-area* atas konsisten agar judul, Hero Card, foto profil, dan tombol tidak pernah bertumpuk saat di-scroll.
- **Penggabungan `Settings` Langsung ke Halaman `Profile` (`LainnyaView.tsx`, `App.tsx`, `ProfileSubViews.tsx`, `profileData.ts`)**: Menghapus layar perantara **Settings** agar navigasi ringkas 1 tahap dengan 4 grup rapi tanpa duplikasi menu (**Account**, **Preferences**, **Security & Data**, **Support & Info**) serta mengarahkan seluruh tombol *Back* langsung kembali ke **Profile**.
- **Perapihan `Email Akun`, `Username`, Hero Card & Normalisasi 6 Bingkai Avatar (`avatarFrames.ts`, `FramedAvatar.tsx`, `ProfileSubViews.tsx`)**: Memindahkan pill dinamis **`Connected • Google` / `Facebook` / `Email`** ke sisi kanan di dalam kotak input email tanpa ikon gembok, membersihkan label `Terkunci` & ikon gembok pada `@username` beku beraksen primer lembut, menyamakan diameter foto bulat (`UNIFORM_INNER_RATIO = 0.61`) di seluruh 6 slot bingkai, memindahkan tombol kamera menjadi chip **`Ubah Foto`** di bawah bingkai, mengganti ikon judul **Bingkai Foto Profil** menjadi `Award`, dan memperkaya Hero Card dengan pola geometris islami + chip peran/kota.
- **Toast Solid-Opaque Ringkas & Pull-to-Refresh Beranda Presisi (`GlobalToast.tsx`, `BerandaView.tsx`)**: Memperkecil ukuran toast (`min(86vw, 310px)`), menurunkannya ke `calc(74px + env(safe-area-inset-bottom))`, serta memakai latar *solid-opaque* dinamis sesuai tema; indikator *pull-to-refresh* Beranda diperkecil (`36px`), diangkat tepat di bawah header, dan diberi warna *primary-container* tema aktif.

## Sorotan Pembaruan v1.0.11-rc

- **Segel `Verified` Dinamis Presisi (`VerifiedSealIcon.tsx`)**: Menyempurnakan siluet SVG murni segel 8-lekuk tumpul membulat (*soft scalloped seal*) dengan centang tebal membulat persis referensi, berpewarnaan dinamis penuh (`--nashira-primary` / `--nashira-on-primary`) di seluruh 4 palet Light & Dark mode, diterapkan konsisten pada Hero Card **Profile**, Hero Card **My Profile**, dan pill **`Verified`** di menu **My Profile**.
- **Audit & Penggantian Penuh Seluruh Ikon `Sparkles` (`src/`)**: Menghapus 100% sisa ikon `Sparkles` di seluruh halaman aplikasi dan menggantinya dengan ikon `lucide-react` unik sesuai fungsi — termasuk **Wirid Pagi** (`Sunrise`), **Wirid Petang** (`Sunset`), **Mulai Aktivitas Bacaan** (`BookMarked`), **Qasidah Li Khamsatun** (`Feather`), **Doa, Wirid & Maulid** (`ScrollText`), **Surat Pilihan** (`BookmarkCheck`), **Catatan Niat** (`HelpCircle`), **Doa Terkait** (`HandHeart`), **Kalender Hijriah** (`MoonStar`), **Data Contoh Majelis** (`FolderPlus`), **Widget 4×2** (`LayoutDashboard`), **Sky Badge** (`SunMedium`), serta kategori/pengingat **Wirid** (`SunMoon`).
- **Bingkai Foto Profil V2 (`public/assets/frames/*.png`, `avatarFrames.ts`, `FramedAvatar.tsx`)**: Mengganti seluruh 5 aset PNG transparan `512×512` RGBA ke versi V2 (`emerald-mihrab`, `verified-nashira` berlogo `N`, `cahaya-tilawah`, `istiqomah-dzikir`, `khatam-majelis`) lengkap kalibrasi diameter dan titik tengah vertikal bukaan alfa transparan agar foto bulat selalu presisi di Hero Card maupun grid bingkai.

## Sorotan Pembaruan v1.0.10-rc

- **Pembaruan Ikon Modal Pembaruan & Fitur Utama About NASHIRA (`ApkUpdateModal.tsx`, `LainnyaView.tsx`)**: Mengganti ikon *Sparkles* pada header bottom sheet **Pembaruan Tersedia** menjadi ikon unduhan tegas **`ArrowDownToLine`** dan mengganti ikon *Sparkles* di samping judul **Fitur Utama NASHIRA** pada halaman **About NASHIRA** menjadi **`Layers`** agar unik tanpa duplikasi dengan menu lain.
- **Progress Bar Unduhan APK Live In-App (`ApkDownloadProgressCard.tsx`, `ApkUpdateModal.tsx`, `LainnyaView.tsx`, `apkUpdateService.ts`, `useApkUpdater.ts`)**: Menampilkan linear progress bar Material 3 Expressive lengkap dengan persentase real-time (`0%–100%`), ukuran terunduh/total (`MB`), kecepatan transfer, serta urutan status jelas (*Menyiapkan pembaruan…* → *Mengunduh APK…* → *Membuka pemasang…*) dan tombol **Pasang Sekarang** / **Coba Lagi**.
- **Progress Bar Unduhan APK di Notification Bar Android (`release-apk.yml`)**: Mengupgrade `NashiraUpdaterBridge.java` dengan channel khusus **`nashira_apk_updates`** (`NotificationCompat.Builder.setProgress(100, progress, false)`), penanganan aman izin `POST_NOTIFICATIONS` Android 13+, dan aksi ketuk langsung ke pemasang APK saat unduhan selesai.

## Sorotan Pembaruan v1.0.9-rc

- **Sapaan Nama Pengguna & Pull-to-Refresh Beranda (`BerandaView.tsx`, `App.tsx`)**: Menampilkan nama panggilan singkat pengguna login di samping `"Assalamu’alaikum,"` dengan aksen gradien `--nashira-primary` (otomatis tanpa koma menggantung saat Mode Offline) dan merapikan posisi indikator *pull-to-refresh* tepat di bawah bilah header Beranda.
- **Segel `Verified` Dinamis, Hero Card Tonal & 6 Bingkai Avatar PNG (`VerifiedSealIcon.tsx`, `avatarFrames.ts`, `FramedAvatar.tsx`, `public/assets/frames/*.png`)**: Memperbarui segel `Verified` menjadi inline SVG 8-lekuk tumpul membulat dengan warna dinamis (`--nashira-primary` / `--nashira-on-primary`) di seluruh palet Light & Dark, memberi latar tonal lembut pada kartu hero **Profile** & **My Profile**, mengintegrasikan 5 PNG transparan `512×512` ke katalog 6 slot bingkai (dengan ikon judul `Frame` proporsional), mengunci **Username** setelah disimpan (menyembunyikan saran & penghitung karakter), dan mengunci **Email Akun** lengkap pill **`Connected • Google`**, **`Connected • Facebook`**, atau **`Email`**.
- **Biometric Lock Native, `2-Step Verification` `Coming soon`, Global Toast Portal & Perbaikan Quiet Mode (`biometricService.ts`, `BiometricLockGate.tsx`, `GlobalToast.tsx`, `ProfileSubViews.tsx`, `profileService.ts`, `LainnyaView.tsx`, `NashiraAuthFlow.tsx`, `NashiraAuthModal.tsx`, `release-apk.yml`)**: Mengintegrasikan `NashiraBiometricBridge` (`androidx.biometric:biometric:1.1.0`, izin `USE_BIOMETRIC` & `USE_FINGERPRINT`, aturan R8/ProGuard aman) dengan *Lock Gate* otomatis & fallback **App Passcode (PIN)**, mengubah **2-Step Verification** menjadi pill **`Coming soon`** (toast `"Fitur 2-Step Verification segera hadir"` & normalisasi `twoFactorEnabled: false`), menyatukan seluruh toast via *React Portal* di atas *floating pill navbar*, serta memperbaiki duplikasi teks **Quiet Mode** menjadi `"Aktif · Sisa 2 jam · Adzan wajib tetap bunyi"`.

## Sorotan Pembaruan v1.0.8-rc

- **Reservasi Username Developer `@itsmefsw` (`usernameUtils.ts`, `authService.ts`, `ProfileSubViews.tsx`, `firestore.rules`)**: Username **`@itsmefsw`** tetap ditolak untuk pengguna umum guna mencegah peniruan akun (*impersonation*), namun kini diizinkan khusus bagi akun developer terverifikasi (`fsurya1992@gmail.com`) baik di cek ketersediaan klien maupun aturan keamanan Firestore.

## Sorotan Pembaruan v1.0.7-rc

- **Integrasi Login Facebook (`firebase.ts`, `authService.ts`, `NashiraAuthFlow.tsx`, `NashiraAuthModal.tsx`)**: Tombol **Facebook** kini terhubung ke Firebase **`FacebookAuthProvider`** (scope `email` dan `public_profile`) menggunakan `signInWithPopup` dengan fallback otomatis ke `signInWithRedirect` + `getRedirectResult` saat popup diblokir atau berjalan di mobile WebView/PWA. Dilengkapi pesan error Bahasa Indonesia ramah (termasuk `auth/account-exists-with-different-credential`, `auth/popup-closed-by-user`, `auth/unauthorized-domain`, dan gangguan jaringan) tanpa secret di kode sumber. Tombol **Apple** tetap *Coming soon*, tombol **Google** dan **Mode Offline** tetap dipertahankan.
- **Auto-Hide Kartu Progress `Verified` di My Profile (`ProfileSubViews.tsx`)**: Kartu **Progress Verifikasi Akun** beserta progress bar dan daftar 4 syarat wajib otomatis disembunyikan ketika progress mencapai **100%** tanpa meninggalkan ruang kosong berlebih sebelum bagian **Bingkai Foto Profil**, dan otomatis muncul kembali bila ada syarat yang belum lengkap.
- **Badge + Teks `Verified` di Menu My Profile (`LainnyaView.tsx`)**: Baris menu **My Profile** di bawah grup **Account** pada tab **Profile** kini menampilkan ikon segel bintang 8 sudut emerald berdampingan dengan teks **`Verified`** tepat sebelum panah `>` ketika akun sudah terverifikasi.

## Sorotan Pembaruan v1.0.6-rc

- **Redesign Kartu Profile, Segel `Verified` Islami & `@username` (`LainnyaView.tsx`, `ProfileSubViews.tsx`, `VerifiedSealIcon.tsx`, `usernameUtils.ts`, `firestore.rules`)**: Kartu hero atas Profile memakai gradien *primary-container* emerald lembut (tanpa pill `● Online` dan tanpa menampilkan email), mengganti pill biasa dengan segel bintang 8 sudut (*Rub el Hizb*) emerald-mint, serta mendukung `@username` unik dengan normalisasi otomatis, cek ketersediaan *real-time* (Firestore `/usernames/{username}` + fallback lokal), dan chip saran islami acak.
- **4 Syarat Wajib `Verified` + Progress Bar & 6 Bingkai Avatar Islami (`profileData.ts`, `avatarFrames.ts`, `FramedAvatar.tsx`, `frameProgressService.ts`)**: Status `Verified` 100% hanya terbuka bila Google Sign-In aktif, PIN/Passcode aplikasi aktif, foto profil terpasang, dan seluruh data diri My Profile lengkap (lengkap progress bar `0%–100%`). Tersedia 6 bingkai avatar islami SVG/CSS ringan yang terbuka berdasarkan pencapaian ibadah (Tilawah, streak Dzikir 7 hari, Khatam/Majelis aktif, dan Verified).
- **Perapihan Update APK, Sinkron Ikon Mata Kata Sandi & Kontak About `itsmefsw` (`ApkUpdateModal.tsx`, `apkUpdateService.ts`, `NashiraAuthFlow.tsx`, `LainnyaView.tsx`)**: Menghapus seluruh banner migrasi paket lama (`id.nashira.tahlil.fsw` → `com.nashira.fsw`), memperbaiki sinkronisasi ikon mata (`Eye` ↔ `EyeOff`) secara independen di Masuk & Buat Akun, serta memperbarui baris Kontak Pengembang di About NASHIRA ke tautan **`itsmefsw`** (`https://itsmefsw-portfolio.ai.studio`).

## Sorotan Pembaruan v1.0.5-rc

- **Native Android Google Sign-In (`NashiraGoogleAuthBridge`, `authService.ts`)**: Login Google di APK **`com.nashira.fsw`** (`versionCode = 100053`) kini memakai pemilih akun bawaan Android (`play-services-auth:21.3.0`) + Firebase `signInWithCredential` sehingga bebas error `Authorized Domains` dan halaman invalid Chrome.
- **Otomatisasi SHA-1 & SHA-256 Keystore (`release-apk.yml`)**: Sidik jari publik sertifikat APK dicetak otomatis ke ringkasan GitHub Actions agar siap disalin ke Firebase Console, dilengkapi dukungan secret `VITE_FIREBASE_OAUTH_CLIENT_ID`.

## Sorotan Pembaruan v1.0.4-rc

- **Injeksi Aman `VITE_FIREBASE_*` ke Build APK (`.github/workflows/release-apk.yml`)**: Seluruh 7 variabel konfigurasi Firebase (`VITE_FIREBASE_*`) kini tersimpan sebagai *encrypted GitHub Actions Secrets* dan disuntikkan otomatis ke `npm run build` saat merilis APK **`com.nashira.fsw`** (`versionCode = 100043`).

## Sorotan Pembaruan v1.0.3-rc

- **Full-Screen Auth Gate (`App.tsx`, `NashiraAuthModal.tsx`)**: Laman masuk `<NashiraAuthFlow />` kini tampil penuh di depan aplikasi setelah splash/onboarding selesai — tanpa *bottom navigation bar*, tanpa header aplikasi, dan tanpa tombol tutup `X`. Pilihan **Mode Offline** tersimpan di `localStorage` (`nashira_auth_gate_dismissed = 'offline'`).
- **Integrasi Penuh Firebase Authentication & Cloud Sync (`src/services/firebase.ts`, `authService.ts`, `firestore.rules`)**: Dukungan Google Sign-In (`signInWithPopup` + fallback `signInWithRedirect` WebView), Email/Password, lupa kata sandi, `onAuthStateChanged`, dan sinkronisasi profil opsional ke Firestore (`/users/{userId}`) berbasis variabel `VITE_FIREBASE_*` tanpa secret yang di-commit ke repositori publik.
- **Sinkronisasi Tab `Profile` & `My Profile` (`LainnyaView.tsx`)**: Otomatis menampilkan status **`Online`**, nama, email, foto profil/inisial, serta mengaktifkan **Cloud Sync** saat login berhasil; saat offline tetap menampilkan **Mode Offline · Belum masuk akun** dan tombol **Sign In**.
- **Migrasi Identitas Resmi**: Application ID diperbarui ke **`com.nashira.fsw`** (`versionCode = 100033`) dan kontak maintainer ke **`fsurya1992@gmail.com`**, lengkap notifikasi migrasi aman bagi pengguna APK lama (`id.nashira.tahlil.fsw`).

## Sorotan Pembaruan v1.0.1-rc

- **Backup Terenkripsi Opsional AES-GCM 256-bit (`cryptoBackupService.ts`, `LainnyaView.tsx`, `App.tsx`)**: Mendukung ekspor & impor berkas cadangan dengan kata sandi AES-GCM (PBKDF2-SHA256) opsional maupun format JSON standar, lengkap dialog pembuka kata sandi dalam aplikasi.
- **UI Login Opsional Google & Sinkronisasi Paket Jadwal Majelis Offline (`AccountSyncCard.tsx`, `ScheduleSyncBundleModal.tsx`, `KomunitasHub.tsx`)**: Menyediakan kartu Akun & Sinkronisasi Majelis (Mode Lokal 100% *offline-first* tanpa wajib login) serta ekspor/berbagi/impor **Paket Jadwal Majelis** terenkripsi/JSON antar-anggota lewat WhatsApp atau berkas dengan penggabungan anti-duplikat.
- **Manajer Audio Luring & Pembersih Cache Usang (`offlineMurottalService.ts`, `OfflineMurottalManagerPanel.tsx`)**: Menampilkan ringkasan penggunaan kuota penyimpanan, pendeteksian & pembersihan berkas cache audio yatim (*orphaned*), serta tombol **Hapus Semua** dengan konfirmasi dua langkah.
- **Akurasi Widget Layar Utama Android & Polesan Gerak Material You (`release-apk.yml`, `PrayerWidgetModal.tsx`, `index.css`)**: Memperbaiki pembaruan otomatis jadwal sholat berikutnya & sorotan slot aktif di widget Android saat melewati batas waktu sholat, memperkuat scrim kontras siang hari, serta menyeragamkan kurva transisi Material You *emphasized decelerate* (`cubic-bezier(0.2, 0, 0, 1)`).

## Sorotan Pembaruan v0.4.1-beta

- **Presisi Sejajar Header Home & Scrim Blur Halus di Header/Footer (`TopAppBar.tsx`, `HeaderChrome.tsx`, `BottomNavigationBar.tsx`, `index.css`, `App.tsx`)**: Menyelaraskan `NashiraBrandMark` (`44px`), judul **"Home"**, dan kapsul aksi kanan atas `HeaderActionPill` (`44px`) sejajar piksel-demi-piksel, serta meningkatkan `.nashira-header-scrim` dan menambahkan `.nashira-footer-scrim` bercermin dengan `backdrop-filter: blur(14px) saturate(1.1)` dan gradasi gelap halus di mode terang maupun gelap.
- **Gestur Geser Horizontal Antar-Tab (`useHorizontalTabSwipe.ts`, `DzikirDoaView.tsx`, `KhutbahView.tsx`, `IbadahHub.tsx`, `QiblaCompassView.tsx`)**: Memungkinkan perpindahan tab kiri/kanan dengan usapan jari yang responsif & aman (mengabaikan input, slider, area kompas kiblat, serta strip gulir horizontal), lengkap transisi geser/pudar GPU 160Hz dan gulir otomatis tombol tab aktif.
- **Audit & Deduplikasi Ikon Lintas Menu (`SemuaMenuModal.tsx`, `BerandaView.tsx`, `IbadahHub.tsx`, `BacaanHub.tsx`, `LainnyaView.tsx`, `MaulidView.tsx`, `GlobalSearchModal.tsx`)**: Memastikan seluruh 26 ikon di modal Semua Menu, 9 ubin Beranda, dan 13 item Ibadah tampil unik tanpa duplikasi ikon antar-menu.

## Sorotan Pembaruan v0.4.0-beta

- **Mode Sesi Majelis Sekali Ketuk (`MC → Yasin → Tahlil → Doa`) (`JadwalView.tsx`, `SelametanView.tsx`, `ContinuousReader.tsx`, `App.tsx`)**: Menjalankan alur majelis berurutan langsung dari kartu **Jadwal Tahlil** maupun milestone **Hitung Selametan**, lengkap *stepper* antar-tahap yang ringkas serta pengisian otomatis nama **Tuan Rumah**, **Ahli Kubur**, dan petugas **4 Peran Resmi**.
- **Toggle Cepat Mode Tenang / Saat Majelis (`prayerNotificationService.ts`, `useQuietMode.ts`, `NotificationCenterModal.tsx`, `LainnyaView.tsx`, `ContinuousReader.tsx`)**: Meredam suara, getaran, dan popup non-kritis (*wirid, update APK, acara*) dengan pilihan durasi (**Sampai Dimatikan**, **1 Jam**, **2 Jam**) tanpa menghapus riwayat notifikasi dan tetap menjaga **Adzan sholat wajib** aktif.
- **Kecepatan Qira’ah Alami, Sorotan Subtitle 160Hz & Auto-Scroll Tersinkron Audio (`recitationPlayer.ts`, `QuranView.tsx`, `ContinuousReader.tsx`)**: Menjaga warna suara tetap natural dengan `preservesPitch` aktif saat mengganti kecepatan baca (`0.5×–1.5×`) secara *real-time*, menghaluskan sorotan kata demi kata memakai `requestAnimationFrame`, serta menyinkronkan guliran Auto-Scroll Al-Qur’an & Surah Yasin dengan progres audio ayat yang sedang dibaca.
- **Penyelarasan Header Home & Penghapusan Tumpukan Mini Audio (`TopAppBar.tsx`, `App.tsx`)**: Menyeimbangkan ukuran logo & judul **"Home"** dengan kapsul kanan atas `HeaderActionPill` serta menyembunyikan `GlobalMiniAudioBar` saat berada di dalam pembaca aktif agar kapsul navigasi bacaan tampil bersih tanpa bertumpuk.

## Sorotan Pembaruan v0.3.9-beta

- **Kapsul Audio/Navigasi Ringkas, Penghapusan Pill Mengambang & Auto-Scroll Eksklusif Qur’an + Yasin (`ContinuousReader.tsx`, `QuranView.tsx`, `BacaanHub.tsx`)**: Memperkecil dan menurunkan posisi bilah kapsul audio/navigasi agar pas tepat di atas *bottom navbar*, menghapus `FloatingTypographyPill` agar ruang baca bersih, serta memastikan Auto-Scroll hanya berjalan di pembacaan **Al-Qur’an** & **Surah Yasin** lalu langsung berhenti saat berpindah tab atau keluar pembaca.
- **Integrasi Otomatis Selametan 1–1000 Hari (Simpan, Edit, Hapus → Majelis, Kalender Aplikasi & Kalender HP) (`SelametanView.tsx`, `selametanReminderService.ts`, `KalenderHijriahView.tsx`, `release-apk.yml`)**: Menjadwalkan otomatis 8 milestone (Hari ke-1 *Geblag* sampai *Nyewu* 1000 Hari) ke Jadwal Majelis, Kalender Hijriah aplikasi, pengingat H-1, serta Kalender perangkat (`CalendarContract` Android & unduhan `.ics` multi-acara); lengkap tombol **Edit** untuk memperbarui tanpa duplikat dan hapus berantai otomatis.
- **Perapihan Tata Letak Doa, Komunitas, Panel Cepat & Mode Fullscreen (`DzikirDoaView.tsx`, `KomunitasHub.tsx`, `ContinuousReader.tsx`)**: Menyatukan lencana halaman & *Bookmark* ke kanan atas kartu Doa tanpa ruang kosong berlebih, merapikan *Workspace Selector* & tombol `4 Peran` di Komunitas, mengganti kecepatan qari panel cepat menjadi `Android17Slider` + auto-tutup saat scroll, serta memperketat tampilan Layar Penuh.
- **Reset Posisi Scroll Puncak, Riwayat Tombol Kembali Beruntun & Header `360px` (`App.tsx`, `TopAppBar.tsx`)**: Memastikan pembukaan setiap menu, sub-menu, dan halaman bacaan selalu dimulai dari atas (`scrollY = 0`), membangun tumpukan riwayat tab untuk tombol Kembali Android yang natural, dan memastikan judul `Al-Qur’an & Tafsir` beserta kapsul header `Cari Ayat | Pengaturan` muat utuh di layar `360px`.

## Sorotan Pembaruan v0.3.8-beta

- **Kapsul Notifikasi & Light/Dark Khusus di Home (`App.tsx`)**: Menjaga tampilan bilah header di menu Bacaan, Ibadah, Komunitas, Akun, dan sub-menunya tetap bersih dengan menampilkan pill **Bel Notifikasi + Toggle Terang/Gelap** secara eksklusif di halaman utama **Home / Beranda** (`activeNav === 'beranda' && !hasNestedBack`).
- **Pill "Cari Ayat" & "Pengaturan" di Header Al-Qur’an & Tafsir (`QuranView.tsx`, `BacaanHub.tsx`, `App.tsx`, `TopAppBar.tsx`)**: Menghapus tombol aksi di dalam badan halaman direktori 114 surah dan menggabungkan **Cari Ayat** serta **Pengaturan** ke dalam satu kapsul `HeaderActionPill` berkaca lembut di pojok kanan `TopAppBar` yang tetap responsif dan rapi pada layar ponsel sempit (`360px`).

## Sorotan Pembaruan v0.3.7-beta

- **Penyeragaman Header Gradient Scrim di Seluruh Halaman (`index.css`, `HeaderChrome.tsx`, `TopAppBar.tsx`, `ContinuousReader.tsx`, `QuranView.tsx`, `NashiraShell.tsx`)**: Membuat komponen dan kelas utilitas bersama `.nashira-header-scrim` (`HeaderScrimLayer`) agar header Home, pembaca kontinu (*Yasin, Tahlil, Wirid, Doa, Maulid, Khutbah*), serta pembaca Al-Qur’an *Juz & Surah* menyatu lembut ke latar belakang tanpa garis batas `border-b` atau bayangan kaku.
- **Kapsul Aksi Gabungan Terpadu (`HeaderActionPill`, `HeaderPillDivider`)**: Menyatukan seluruh tombol aksi sisi kanan pada pembaca kontinu (`Bookmark`, `Daftar Isi`, `Fullscreen`, `Aa`), *Surah Detail Reader* (`Pilih Surah`, `Pengaturan`), *Juz Reader* (`Pengaturan`), maupun shell utama ke dalam satu kontainer `rounded-full` berkaca lembut dengan penyorotan status aktif di dalam kapsul serta lebar responsif untuk layar ponsel `360px`.

## Sorotan Pembaruan v0.3.6-beta

- **Header Gradasi Scrim Halus & Kapsul Aksi Gabungan (`TopAppBar.tsx`, `AppShell.tsx`, `App.tsx`)**: Menghapus garis batas keras `border-b` pada header menempel dan menggantinya dengan lapisan *gradient scrim* + `backdrop-blur` bertahap yang menyatu halus saat konten di-scroll ke atas; sekaligus menyatukan tombol **Bel Notifikasi** dan **Toggle Terang/Gelap** ke dalam satu kapsul *pill* kaca Material You (`rounded-full`) dengan badge angka tetap utuh.
- **Auto-Download APK Latar Belakang & Instalasi Manual (`NashiraUpdaterBridge.java`, `apkUpdateService.ts`, `useApkUpdater.ts`, `ApkUpdateModal.tsx`, `LainnyaView.tsx`)**: Begitu rilis baru terdeteksi, paket APK langsung diunduh senyap di latar belakang (dengan penjagaan anti-unduh ulang versi yang sama) tanpa membuka pemasang otomatis; pengguna cukup mengetuk **Update Sekarang** di modal pembaruan yang tampil bersih tanpa bar progres unduhan maupun tombol batal.

## Sorotan Pembaruan v0.3.5-beta

- **Mesin Kalender Hijriah Presisi Umm al-Qura (`hijriCalendarService.ts`, `KalenderHijriahView.tsx`)**: Mengganti formula tabular yang bergeser 1 hari dengan tabel Umm al-Qura 1356–1500 H yang akurat (`1 Desember 2026 = 21 Jumadil Akhir 1448 H`, `10 Desember 2026 = 1 Rajab 1448 H`, Ayyamul Bidh `13–15 Rajab = 22–24 Desember 2026`).
- **Penyempurnaan Kalender, Weton Konverter & Pergantian Tengah Malam (`KalenderHijriahView.tsx`, `RamadhanView.tsx`, `SelametanView.tsx`, `JadwalView.tsx`)**: Menampilkan rentang dua bulan Hijriah di header kalender, pembatasan tanggal valid saat berpindah bulan & di konverter (29/30 hari), nama hari penuh pada hasil Weton konverter, penanda visual terpisah antara Hari Ini vs tanggal dipilih, serta penyegaran tanggal otomatis saat melewati tengah malam.
- **Sinkronisasi Tanggal Zona Waktu & Widget Android (`BerandaView.tsx`, `prayerWidgetService.ts`, `NashiraWidgetHelper.java`)**: Menyelaraskan tanggal Masehi & Hijriah di Beranda dan seluruh ukuran widget terhadap zona waktu wilayah aktif (`WIB`/`WITA`/`WIT`) lengkap pergantian tanggal otomatis tengah malam di widget layar utama Android.
- **Pelokalan Judul Sub-Menu Ibadah & Pembuka Peta Aman (`App.tsx`, `IbadahHub.tsx`, `MasjidTerdekatView.tsx`)**: Melokalkan seluruh judul sub-menu Ibadah di bilah header atas agar seragam dengan bahasa aktif serta mencegah penggantian tab browser saat membuka peta lokasi masjid.

## Sorotan Pembaruan v0.3.4-beta

- **Panel Pusat Notifikasi Terstruktur + Gestur Geser Hapus & Arsip (`NotificationCenterModal.tsx`, `appStorageService.ts`)**: Merombak total tampilan notifikasi dengan tab tersegmentasi (**Belum Dibaca · Sudah Dibaca · Diarsipkan**), pengelompokan **Hari Ini** dan **Jadwal & Aktivitas** berpenghitung jumlah serta tombol **Lihat Semua**, kaki bar **Tandai Semua Dibaca** + **Atur**, serta gestur geser terpisah (**geser ke kanan untuk Hapus**, **geser ke kiri untuk Arsipkan / Pulihkan**).
- **Ujung Menu Geser Bulat Lembut Tanpa Garis Kaca Kotak (`HorizontalScrollMenu.tsx`)**: Menyempurnakan ujung kapsul geser horizontal di dekat tombol panah `<` dan `>` menggunakan transisi pudar radial melingkar + *micro-blur* tepi membulat agar tidak memunculkan blok kaca kotak di Android WebView.
- **Perbaikan Toggle Material You Dynamic Color & Palet Warna (`LainnyaView.tsx`)**: Menyelaraskan fungsi sakelar **Material You Dynamic Color** agar memilih salah satu dari 9 palet preset otomatis menonaktifkan timpaan warna wallpaper sistem dan langsung menerapkan palet pilihan, disertai status deskripsi yang lugas tanpa terpotong.
- **Promosi Judul Sub-Menu Langsung ke Header Atas (`App.tsx`, seluruh hub & sub-halaman)**: Mengangkat judul aktif sub-menu (seperti *Wirid & Doa*, *Tema & Mode Tampilan*, *Zakat & Sedekah*, *Naskah Khutbah*, *99 Asmaul Husna*, *Kalender Hijriah & Weton*, *Pengaturan Huruf & Auto-Baca*, serta formulir Komunitas) ke bilah header menempel teratas dan membersihkan judul ganda pada badan layar.

## Sorotan Pembaruan v0.3.3-beta

- **Kapsul Bawah Dinamis Outline → Solid & Kartu Sholat Bersih (`BottomNavigationBar.tsx`, `BerandaView.tsx`)**: Bilah navigasi bawah tampil lebih ringan—ikon tab tidak aktif hanya berupa garis (*outline*) tanpa label, sedangkan tab terpilih melebar halus dengan ikon terisi penuh (*filled*) + label; sekaligus menghapus tombol *reset/sync* berulang di kartu jadwal sholat Beranda.
- **Filter Kebutuhan Doa Satu Baris, Ujung Geser Rounded Blur & Ruang Baca Lapang (`DzikirDoaView.tsx`, `HorizontalScrollMenu.tsx`, `ContinuousReader.tsx`)**: Merapikan daftar filter kebutuhan Doa menjadi satu baris geser, mengganti tepi kotak di dekat panah `<` `>` menjadi ujung *rounded* + `backdrop-blur` lembut, serta menghapus bilah cepat `(Arab | Latin | Arti)` yang menumpuk di bawah pembaca Yasin/Tahlil/Doa/MC.
- **Gabung Kartu Tahlil Kustom (Tahan & Geser) + Edit/Hapus Instan di Pembaca Tahlil (`TahlilView.tsx`, `ContinuousReader.tsx`)**: Menghilangkan ikon titik enam di atas nomor kartu editor, menghadirkan gestur **tahan & geser ke kartu tujuan** untuk memicu dialog persetujuan penggabungan ayat/bacaan, serta menambahkan tombol **Edit & Hapus langsung** pada setiap bagian bacaan Tahlil yang otomatis membuat salinan **Tahlil Kustom baru** saat memodifikasi Tahlil Ringkas atau Lengkap.

## Sorotan Pembaruan v0.3.2-beta

- **Bottom Navbar Kapsul Dinamis & Komponen Android 17 Material You (`BottomNavigationBar.tsx`, `navigationConfig.ts`, `Android17Controls.tsx`)**: Bilah navigasi bawah kini menggunakan gaya kapsul mengambang (*pill-in-pill*) adaptif—tab aktif melebar dengan ikon & label, tab nonaktif tampil ringkas hanya ikon dengan hitbox sentuh nyaman, serta sakelar baru `Android17Switch` bergaya ekspresif.
- **Floating Pill Pengaturan Huruf & Tombol Geser `<` `>` (`FloatingTypographyPill.tsx`, `HorizontalScrollMenu.tsx`)**: Menghadirkan kontrol cepat huruf mengambang di pengaturan huruf, pembacaan teks, dan Al-Qur’an, serta tombol navigasi `<` `>` pada menu pill horizontal (`IbadahHub`, `TasbihView`, `ShalawatView`, Qari) agar cepat dijangkau tanpa menggeser sampai ujung.
- **Pemilihan Tema Pratinjau Mini & Kurasi Fitur Utama (`LainnyaView.tsx`, `i18n.ts`)**: Kartu pemilihan tema **Sistem / Terang / Gelap** tampil dalam 3 pratinjau antarmuka ringkas beserta kartu palet warna Material You yang lebih padat, serta daftar *Fitur Utama NASHIRA* dikurasi menjadi 6 keunggulan inti.
- **Auto-Scroll Eksklusif Al-Qur’an, Safe-Area Status Bar, Sticky Header & Scroll 160Hz+ (`QuranView.tsx`, `ContinuousReader.tsx`, `AppShell.tsx`, `release-apk.yml`)**: Membatasi Auto-Scroll hanya di halaman bacaan Al-Qur’an, memperbaiki header agar menempel (*sticky*) tanpa menabrak status bar Android lewat sinkronisasi `WindowInsetsCompat`, serta mengoptimalkan kelancaran scroll melalui isolasi *content-visibility* dan animasi RAF sub-piksel.

## Sorotan Pembaruan v0.3.1-beta

- **Perbaikan Celah Bawah Latar Sholat, Widget & Notifikasi (`BerandaView.tsx`, `PrayerWidgetModal.tsx`, `NotificationCenterModal.tsx`, `release-apk.yml`)**: Menghilangkan celah terpotong di sisi bawah kartu jadwal sholat, ketiga widget (`2×1`, `4×1`, `4×2` web & layar utama HP), serta banner notifikasi dengan pengisian tepi penuh (`clipToOutline`) dan rasio banner `12:5`.
- **Pembaruan Lengkap 24 Latar Masjid & Banner Notifikasi (`public/backdrops/`, `public/notif-scenes/`)**: Mengganti seluruh 24 latar waktu sholat (`jam_00`–`jam_23`) dan seluruh ilustrasi notifikasi sholat serta banner khusus **Wirid Pagi & Sore** beresolusi presisi (`1080×450`).
- **Penjadwalan Ulang Wirid Pagi–Sore Tanpa Bertumpuk (`prayerNotificationService.ts`, `PrayerReminderPanel.tsx`)**: Menggeser otomatis pengingat Wirid & Doa Pagi ke jeda Dhuha–Dzuhur dan Wirid Sore ke titik tengah Ashar–Maghrib agar selalu terpisah rapi dari pengingat sholat maupun Adzan.

## Sorotan Pembaruan v0.3.0-beta

- **Auto-Injeksi Ahli Kubur & Generator Undangan Majelis (`AhliKuburView.tsx`, `ContinuousReader.tsx`, `MajelisInvitationModal.tsx`)**: Daftar nama almarhum/almarhumah dari *Daftar Ahli Kubur* otomatis masuk ke lafadz *Khususon* di Yasin & Tahlil serta mengisi teks MC, dan setiap jadwal majelis di Komunitas kini dapat dibagikan sebagai teks WhatsApp atau kartu gambar PNG siap sebar.
- **Integrasi Selametan → Jadwal Majelis & Pengingat H-1 (`SelametanView.tsx`, `selametanReminderService.ts`, `NotificationCenterModal.tsx`)**: Peringatan Selametan (*3, 7, 40, 100 Hari, Pendhak, Nyewu*) dapat langsung dijadwalkan ke Majelis warga lengkap alarm pengingat otomatis **H-1**.
- **Unduh Murottal Luring, Pelacak Khatam & Puasa/Qadha (`offlineMurottalService.ts`, `dailyIbadahService.ts`, `DailyIbadahTrackerCard.tsx`)**: Mendukung unduhan paket murottal luring (*Yasin, Al-Mulk, Al-Waqi’ah, Al-Kahfi, Juz ‘Amma*), pelacak khatam Al-Qur’an **604 halaman** dengan estimasi selesai, serta pencatatan Puasa Sunnah & pelunasan hutang Qadha Ramadhan.
- **Pencarian Global Satu Pintu, Mode Ramah Lansia & Optimasi Baterai Adzan (`GlobalSearchModal.tsx`, `BacaanHub.tsx`, `PrayerReminderPanel.tsx`)**: Pencarian terpadu **114 Surah + lompat `surah:ayat`**, Doa, Wirid, Shalawat, Panduan Sholat, dan 26 Menu dari Beranda; **Mode Ramah Lansia** dengan huruf ekstra besar & kontras tinggi; serta pemeriksaan izin *Battery Optimization* & *Exact Alarm* Android dengan panduan per merek HP.

## Sorotan Pembaruan v0.2.1-beta

- **Perbaikan Bilah Putih & Logo Tertekan di Puncak Aplikasi (`release-apk.yml`, `MainActivity`, `styles.xml`)**: Menghapus `splash.png` bawaan, menonaktifkan `ActionBar`/`Title` ganda, mengonfigurasi `SystemBars` `viewport-fit=cover`, menata urutan `SplashScreen.installSplashScreen` & `EdgeToEdge.enable`, serta menyamakan warna latar `DecorView` dengan tema aktif Material You.
- **Standar Versi Permanen 4 Fase (`docs/VERSIONING.md`, `apkUpdateService.ts`)**: Menetapkan aturan resmi jangka panjang **`alpha` → `beta` → `rc` → `stable`** (`0.0.1-alpha`–`0.0.9-alpha`, `0.1.0-beta`–`0.9.0-beta` + patch `0.2.1-beta`, `1.0.1-rc`–`1.0.9-rc`, hingga `1.1.0` & pasca-rilis `1.1.1`/`1.2.0`/`2.1.0`) dengan kenaikan `versionCode` monoton (`2012`).

## Sorotan Pembaruan v0.2.0-beta

- **Masjid & Mushola Terdekat Presisi + Pin Peta Akurat (`MasjidTerdekatView.tsx`, `NashiraLocationBridge.java`)**: Menelusuri titik masjid dan mushola asli radius **5 km** lewat kombinasi **Overpass API (OpenStreetMap)** + **Photon** serta GPS berpresisi tinggi `FusedLocationProviderClient`, merapikan nama & lencana pill **Masjid** / **Mushola**, serta menancapkan pin peta tepat sasaran.
- **Lingkaran Tarik-Segarkan Material You & Getar Tasbih Eksklusif (`BerandaView.tsx`, `TasbihView.tsx`)**: Menghadirkan indikator tarik-untuk-segarkan berbentuk **lingkaran Material You** berdasar warna tema aktif dan memastikan getaran haptik hanya aktif di tombol ketuk **Tasbih Digital** tanpa getaran di bilah navigasi.
- **Mesin Android 17 Material You & Dinamika Sistem (`themeEngine.ts`, `NashiraThemeBridge.java`)**: Ekstraksi palet warna dinamis wallpaper sistem Android, **Edge-to-Edge** penuh, akselerasi WebView perangkat keras + *offscreen pre-raster*, serta pembaruan Capacitor & AndroidX terkini.

## Sorotan Pembaruan v0.1.10-alpha

- **Masjid & Mushola Terdekat Akurat + GPS Anti-Loop (`MasjidTerdekatView.tsx`, `usePrayerTracker.ts`)**: Memperluas cakupan pencarian menjadi **Masjid & Mushola Terdekat** dengan klasifikasi otomatis & filter tab (*Semua, Masjid, Mushola*), penelusuran peta akurat radius 5–12 km, serta *mutex* GPS & kunci sinkronisasi agar tidak terus memuat ulang lokasi.
- **Latar 24 Jam & Widget HP Statis Ringan (`PrayerCardBackdropSvg.tsx`, `NashiraWidgetHelper.java`)**: Menyinkronkan tepat foto latar masjid 24 jam (`jam_00`–`jam_23`) terhadap waktu lokal aktif serta mengembalikan latar Beranda & widget layar utama HP menjadi **statis ringan** tanpa pergantian frame berat.
- **Animasi 10 Kondisi Cuaca Resmi BMKG Real-Time (`weatherService.ts`, `BerandaView.tsx`, `PrayerCardBackdropSvg.tsx`)**: Mendukung klasifikasi serta visual **10 cuaca standar Indonesia / BMKG** (*Cerah, Cerah Berawan, Berawan, Berawan Tebal, Udara Kabur, Hujan Ringan, Hujan Sedang, Hujan Lebat, Hujan Petir, Berangin*) lengkap awan, gerimis/deras hujan, garis angin, kabut, dan petir yang selaras dengan waktu setempat.

## Sorotan Pembaruan v0.1.9-alpha

- **Mutaba’ah Ibadah Harian & Streak (`DailyIbadahTrackerCard.tsx`, `dailyIbadahService.ts`)**: Kartu pelacak ibadah harian langsung di Beranda mencakup **5 Sholat Wajib + Tahajud & Dhuha**, penghitung **Tilawah**, penanda **Wirid Pagi/Petang**, reset otomatis sesuai zona waktu lokal, dan lencana **Streak** harian.
- **Pemutar Audio Mengambang (Mini Audio Bar) & Layar Tetap Menyala Saat Membaca (`GlobalMiniAudioBar.tsx`, `wakeLockService.ts`, `NashiraWakeLockBridge.java`)**: Kontrol murottal Al-Qur’an, Yasin, dan Tahlil yang tetap aktif saat berpindah halaman serta fitur *Wake Lock* luring agar layar tidak meredup saat membaca.
- **Performa Cepat, Keep-Alive Tab, Micro-Haptics & Widget Hemat Baterai (`App.tsx`, `BerandaView.tsx`, `NashiraWidgetUpdateReceiver.java`)**: Pemuatan modul bertahap (*code-splitting*), pelestarian posisi gulir per tab, pembaruan waktu & cuaca 24 jam efisien, gestur **Tarik untuk Segarkan** di Beranda, getaran halus terpadu, *precaching* luring `.webp`, serta pembaruan widget berbasis alarm pergantian jam/waktu sholat.
- **Pintasan Cepat Ikon Peluncur (`shortcuts.xml`)**: Tekan lama ikon **NASHIRA** di layar utama HP untuk langsung membuka *Al-Qur’an, Kompas Kiblat, Tasbih Digital,* atau *Jadwal Sholat*.

## Sorotan Pembaruan v0.1.8-alpha

- **Menu Baru `Panduan Sholat` Wajib & Sunnah (`panduanSholatData.ts`, `PanduanSholatView.tsx`)**: Menyediakan panduan lengkap sholat **Wajib** (*Fardhu Ain, Wajib Nazar, Fardhu Kifayah*) dan **Sunnah** (*Sunnah Muakkad, Sunnah Ghairu Muakkad, Sunnah Lainnya*), lengkap pilihan bacaan niat **Sendiri, Imam, dan Makmum** beserta lafadz Arab, Latin, arti, serta syarat hukumnya.
- **Latar Masjid 24 Jam, Awan Cuaca Real-Time & Notifikasi 7 Waktu (`PrayerCardBackdropSvg.tsx`, `public/backdrops/`, `public/notif-scenes/`)**: Mengganti latar kartu jadwal sholat dan notifikasi HP ke visual langit & masjid **24 jam penuh (`00–23`)**, melapisi awan cuaca alami yang bergerak halus, memisahkan kartu **Sholat Wajib** & **Sholat Sunnah** (*Tahajud & Dhuha*), serta menyertakan 7 ilustrasi notifikasi lengkap (*Tahajud, Subuh, Dhuha, Dzuhur, Ashar, Maghrib, Isya*).
- **Widget Layar Utama Fleksibel & Animasi Cuaca Aktif (`NashiraWidgetHelper.java`, `widget_prayer_*.xml`)**: Mendukung perubahan ukuran widget secara bebas dengan penskalaan huruf/baris otomatis agar tetap rapi, menampilkan latar foto 24 jam, serta menjalankan animasi cuaca real-time (`ViewFlipper`) di seluruh ukuran widget.
- **Perbaikan Getar Tasbih, GPS Masjid Terdekat & Info Update Rapi (`TasbihView.tsx`, `MasjidTerdekatView.tsx`, `apkUpdateService.ts`)**: Memicu getaran instan di web & native Android saat mengetuk **Tasbih Digital**, membersihkan daftar **Masjid Terdekat** agar murni berbasis GPS/peta radius 5 km tanpa data fiktif, serta meringkas poin *Apa yang Baru* pada popup updater APK.

| Widget Sholat Atmosferik (`v0.1.8-alpha`) | Beranda Pagi Cerah | Beranda Sore Berawan | Ibadah: Fardhu + Sunnah | Pengingat Tahajud & Dhuha |
| :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/13-prayer-widget-modal.png" alt="Widget Pengingat Sholat Atmosferik 2x1 4x1 4x2 v0.1.8-alpha" width="160" /> | <img src="docs/screenshots/01-beranda.png" alt="Beranda Pagi Cerah" width="160" /> | <img src="docs/screenshots/26-beranda-sore-berawan.png" alt="Beranda Sore Ashar Berawan" width="160" /> | <img src="docs/screenshots/07-ibadah-hub.png" alt="Tab Ibadah Jadwal Fardhu dan Sholat Sunnah Tahajud Dhuha" width="160" /> | <img src="docs/screenshots/25-pengingat-sunnah.png" alt="Pengaturan Sakelar Pengingat Sholat Sunnah Tahajud dan Dhuha" width="160" /> |

---

## Daftar Lengkap Menu Aplikasi

Seluruh fitur NASHIRA dikelompokkan rapi ke dalam **5 tab utama** dan **26 menu terpadu** (dapat diakses langsung melalui **Menu Utama** maupun tombol **Semua Menu**):

| Kelompok | Nama Menu | Fungsi Utama | Akses Cepat |
| --- | --- | --- | --- |
| **Al-Qur’an & Bacaan** | **1. Al-Qur’an & Tafsir** | 114 Surah, 30 Juz, Urutan Turun, Terjemah 6 bahasa & Tafsir, 12 Qari | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **2. Cari Ayat Al-Qur’an** | Pencarian kata/frasa Arab–Indonesia serta lompat `surah:ayat` | `Semua Menu` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **3. Maulid & Qasidah** | 7 Kitab Maulid (*Diba’, Barzanji, Burdah, Simthud Duror*, dll — 137 fasal) & Qasidah | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **4. Dzikir & Doa** | 180 Doa Harian (16 kategori + filter kebutuhan) & dzikir bakda sholat/pagi-sore | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **5. Wirid, Ratib & Hizib** | 93 bacaan (*Wirdul Latif, Ratib al-Haddad/al-Attas, Hizib, Istighotsah, Manaqib*) | `Beranda` · `Bacaan` |
| **Al-Qur’an & Bacaan** | **6. Surat Yasin** | Surah Yasin lengkap (83 ayat), Arab, Latin, terjemah & murottal 12 Qari | `Beranda` · `Bacaan` |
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
| **Panduan & Syariah** | **18. Kalender Hijriah & Weton** | Tanggal Hijriah/Masehi, konverter tanggal, **Weton & Neptu Jawa**, Puasa Sunnah & hari besar | `Beranda` · `Ibadah` |
| **Panduan & Syariah** | **19. Hitung Selametan** | Hitung otomatis 3, 7, 40, 100 Hari, Pendhak 1–2 & Nyewu (1000 Hari) + simpan catatan | `Ibadah` · `Semua Menu` |
| **Panduan & Syariah** | **20. Daftar Ahli Kubur** | Kelola nama almarhum/almarhumah (`bin/binti`) & salin teks tawassul *Khususon* | `Ibadah` · `Semua Menu` |
| **Ibadah, Majelis & Akun** | **21. Jadwal Sholat & Sunnah** | Waktu Fardhu Kemenag RI (123 kota/GPS), **Sholat Sunnah Tahajud & Dhuha**, Adzan anti-ganda | `Ibadah` · `Semua Menu` |
| **Ibadah, Majelis & Akun** | **22. Masjid & Mushola Terdekat** | Pencarian masjid & mushola akurat radius **5 km** (Overpass + Photon) dengan lencana jenis & pin peta presisi | `Ibadah` · `Semua Menu` |
| **Ibadah, Majelis & Akun** | **23. Kompas Kiblat** | Penunjuk arah Ka’bah presisi sensor perangkat & kalibrasi manual | `Beranda` · `Ibadah` |
| **Ibadah, Majelis & Akun** | **24. Tasbih Digital** | Penghitung dzikir target (`33×, 99×, 100×, ∞`) dengan umpan balik getar eksklusif di tombol ketuk | `Ibadah` · `Semua Menu` |
| **Ibadah, Majelis & Akun** | **25. Widget Pengingat Sholat** | Widget **`2×1`**, **`4×1`**, **`4×2`** statis ringan berlatar masjid 24 jam & 10 cuaca BMKG | `Beranda` · `Akun` |
| **Ibadah, Majelis & Akun** | **26. Komunitas & Pengaturan** | Majelis Tahlil & rotasi 4 peran (`MC, Yasin, Tahlil, Doa`), 9 Tema, 12 Bahasa, JSON Backup & Updater APK | `Komunitas` · `Akun` |

---

## Panduan Fitur per Tab Navigasi

NASHIRA disusun atas **5 tab utama** adaptif (kapsul navigasi bawah pada ponsel, bilah samping pada tablet/desktop):

### 1. Tab `Beranda` — Dasbor Ibadah & Akses Cepat

| Fitur Utama | Keterangan |
| --- | --- |
| **Header Sapaan & Ikon Peluncur** | Ikon resmi **NASHIRA** dinamis di pojok kiri atas mengikuti palet tema aktif, sapaan *Assalamu’alaikum*, tagline **Your Islamic Companion**, serta lencana animasi langit + cuaca real-time (*Fajar, Pagi, Siang, Ashar, Senja, Malam*). |
| **Kartu Jadwal Sholat & Cuaca Real-Time** | Waktu sholat fardhu Kemenag RI (120+ kota/kabupaten & GPS akurat), jam lokal ringkas + pintasan **Kompas Kiblat**, hitung mundur waktu berikutnya, tombol **Adzan** & **Widget (`2×1` / `4×1` / `4×2`)**, tanggal **Masehi & Hijriah**, serta animasi siluet masjid + cuaca aktif (*cerah, berawan, hujan, petir, kabut*). |
| **Menu Utama 3×3 Interaktif** | 9 pintasan utama (*Al-Qur’an, Surat Yasin, Tahlil, Dzikir & Doa, Wirid, Shalawat, Maulid, Zakat, Kalender*) dilengkapi mode **`Atur`** (*wiggle* & *drag-drop* 4 arah + popup blur **`+ Tambah Menu`**) serta **`Semua Menu`** (26 fitur). |
| **Lanjutkan Bacaan & Aktivitas** | Kartu otomatis untuk melanjutkan posisi bacaan terakhir, jadwal majelis terdekat, dan catatan riwayat ibadah. |

| Semua Menu (26 Fitur) | Widget Sholat (3 Ukuran) | Atur Menu (Wiggle & Drag) | Pusat Notifikasi |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/03-menu-utama-popup.png" alt="Popup Semua Menu 26 Fitur" width="175" /> | <img src="docs/screenshots/13-prayer-widget-modal.png" alt="Modal Widget Pengingat Sholat 3 Ukuran" width="175" /> | <img src="docs/screenshots/12-menu-utama-edit.png" alt="Mode Atur Menu Utama Wiggle & Drag" width="175" /> | <img src="docs/screenshots/02-notification-center.png" alt="Pusat Notifikasi Waktu Sholat & Wirid" width="175" /> |

---

### 2. Tab `Bacaan` — Pustaka Al-Qur’an, Maulid, 40 Shalawat, Wirid & Tahlil

| Modul Bacaan | Fitur Unggulan |
| --- | --- |
| **Al-Qur’an 30 Juz & Cari Ayat** | 114 Surah, daftar 30 Juz, Urutan Turun wahyu, Surat Pilihan, Terjemah 6 bahasa + Tafsir, serta pencarian frasa atau `surah:ayat`. |
| **12 Qari Murottal Global (Al-Qur’an & Yasin)** | 12 pilihan qari murottal lengkap kontrol kecepatan (`0.5×–1.5×`) khusus pada pembacaan ayat **Al-Qur’an** & **Surah Yasin**. |
| **Maulid & Qasidah** | **7 Kitab Maulid** (*Diba’, Barzanji, Burdah, Simthud Duror, Adhiyaul Lami’, Syarafil Anam, Maulid al-Azab* — **137 bacaan**) lengkap pemilih Fasal cepat & **Qasidah Li Khamsatun**. |
| **Wirid (93) & Doa Harian (180)** | 180 Doa terstruktur (16 kategori + filter kebutuhan) + 93 Wirid (*Wirdul Latif, Ratib al-Haddad/al-Attas, Hizib Nashr/Bahr, Istighotsah, Dalailul Khairat, Manaqib*) dengan tampilan bersih tanpa label sinkronisasi eksternal. |
| **Tahlil 3 Versi & 40 Shalawat** | Versi **Ringkas (7)**, **Lengkap (16)**, dan **Kustom** (*drag-and-drop* susunan + angka **Hitungan** manual + cadangan JSON); serta **40 Shalawat** masyhur + tambah/impor kustom, **Asmaul Husna (99)**, **Naskah Khutbah**, dan **Markah Tersimpan**. |

| Hub Bacaan | 40 Shalawat Nusantara | Tahlil Bersih | Wirid & Doa (Bersih) |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/04-bacaan-hub.png" alt="Tab Bacaan Hub" width="175" /> | <img src="docs/screenshots/18-shalawat-40.png" alt="Daftar 40 Shalawat Nusantara" width="175" /> | <img src="docs/screenshots/19-tahlil-clean.png" alt="Pembaca Tahlil Bersih" width="175" /> | <img src="docs/screenshots/20-wirid-doa-clean.png" alt="Wirid 93 dan Doa 180 Tanpa Label Daring" width="175" /> |

---

### 3. Tab `Ibadah` — Jadwal Sholat + Sunnah, Alat Islami Nusantara, Zakat, Waris & Masjid

| Sub-Fitur | Fitur Unggulan |
| --- | --- |
| **Jadwal Sholat Fardhu, Tahajud & Dhuha** | Kalkulasi Kemenag RI (`Fajr 20°`, `Isha 18°`, `+2 menit ihtiyati`) untuk 123 kota/GPS lengkap jadwal **Sholat Sunnah Tahajud** dan **Dhuha**, pengingat **10 menit sebelum sholat**, audio **Adzan** anti-ganda, notifikasi visual bercuaca real-time, serta pengingat **Wirid Pagi & Sore** di jeda antar-sholat. |
| **Hitung Selametan (3–1000 Hari)** | Penghitung otomatis hari peringatan tahlil (*Geblag, 3, 7, 40, 100 Hari, Pendhak 1–2, hingga Nyewu 1000 Hari*) lengkap tanggal Masehi, Hijriah, Weton Jawa + Neptu, serta simpan catatan keluarga & salin jadwal. |
| **Daftar Ahli Kubur** | Simpan nama almarhum/almarhumah keluarga (`bin` / `binti`) secara luring dengan pratinjau otomatis lafadz tawassul **Khususon ila ruhi** siap salin & pintasan ke bacaan Tahlil. |
| **Masjid & Mushola Terdekat** | Pencarian masjid & mushola radius **5–12 km** dari koordinat GPS/kota aktif lengkap filter jenis, jarak presisi, arah mata angin, serta tautan navigasi peta. |
| **Kompas Kiblat, Tasbih, Tutorial, Zakat & Waris** | Kompas Kiblat, Tasbih Digital, Tutorial Ibadah, Ramadhan, **Kalkulator Zakat (8 jenis termasuk Zakat Tani, Ternak & Emas/Mal)**, **Kalkulator Waris Syafi’i**, serta **Kalender Hijriah & Weton + Neptu Jawa**. |

| Jadwal + Sholat Sunnah | Sakelar Pengingat Sunnah | Hitung Selametan | Daftar Ahli Kubur | Masjid & Mushola Terdekat | Kalender & Weton |
| :---: | :---: | :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/07-ibadah-hub.png" alt="Jadwal Sholat Fardhu dan Sunnah Tahajud Dhuha" width="145" /> | <img src="docs/screenshots/25-pengingat-sunnah.png" alt="Sakelar Sholat Sunnah Tahajud Dhuha" width="145" /> | <img src="docs/screenshots/21-selametan.png" alt="Kalkulator Selametan 3 sampai 1000 Hari" width="145" /> | <img src="docs/screenshots/22-ahli-kubur.png" alt="Daftar Ahli Kubur dan Khususon" width="145" /> | <img src="docs/screenshots/23-masjid-terdekat.png" alt="Masjid Terdekat 5 km" width="145" /> | <img src="docs/screenshots/24-kalender-weton.png" alt="Kalender Hijriah dan Weton Neptu Jawa" width="145" /> |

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
| **Pengingat & Widget Sholat** | Atur notifikasi Adzan, **Sholat Sunnah (Tahajud & Dhuha)**, Wirid Pagi/Sore, pra-sholat 10 menit, dan **Widget Pengingat Sholat (`2×1`, `4×1`, `4×2`)** untuk Beranda maupun layar utama Android. |
| **9 Palet Tema & 12 Bahasa** | 9 tema Android 17 Material You (*Nashira Green, Mint Lavender, Samudra Blue, Lavender Violet, Lime Citrus, Krem Hangat, Terracotta Coral, Rose Quartz, Slate Monochrome*) + mode *Terang / Gelap / Sistem*, serta 12 bahasa aktif (`ID, EN, MS, JV, SU, MA, MI, BJ, BA, BT, SA, BU`). |
| **Cadangan & Pulihkan JSON** | Ekspor cadangan penuh (`officers, schedules, rotationQueues, history, bookmarks, preferences`) dan impor dengan dialog pilih **Gabungkan (Merge)** atau **Timpa Semua (Replace)**. |
| **Tentang Aplikasi & Updater APK** | Pemeriksaan rilis GitHub otomatis (`v*` APK), pengunduhan APK di dalam aplikasi Android dengan bilah progres Android 17, dan auto-hide kartu pemasangan PWA ketika sudah terpasang. |

| Halaman Settings (`v0.1.8-alpha`) | 9 Palet Tema Material You | Tentang & Updater APK |
| :---: | :---: | :---: |
| <img src="docs/screenshots/08-akun-settings.png" alt="Halaman Settings v0.1.8-alpha" width="185" /> | <img src="docs/screenshots/10-theme-palettes.png" alt="9 Palet Tema Material You" width="185" /> | <img src="docs/screenshots/09-about-updater.png" alt="Tentang NASHIRA & Updater APK" width="185" /> |

---

## Teknologi & Arsitektur

| Area | Teknologi |
| --- | --- |
| Antarmuka | React 19, TypeScript, Tailwind CSS v4 |
| Build dan pengembangan | Vite 8 |
| PWA | `vite-plugin-pwa`, Service Worker, Web App Manifest |
| Android | Capacitor (`com.nashira.fsw`), Material You Dynamic Colors & Edge-to-Edge, FusedLocation, AppWidgets (`2×1`, `4×1`, `4×2`), AlarmManager & NotificationChannels |
| Perhitungan sholat | Adhan (`Fajr 20°`, `Isha 18°`, `+2m ihtiyati`, `SunnahTimes`) |
| Penyimpanan web | `localStorage`, `IndexedDB`, Cache API |
| Animasi dan ikon | Motion, Lucide React |
| Pengujian | Node.js test runner (`65+` test cases via `tsx`), TypeScript |

Dokumentasi teknis arsitektur: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) · Kebijakan versi permanen: [docs/VERSIONING.md](docs/VERSIONING.md).

## Struktur Direktori

```text
.
├── .github/workflows/  # Otomasi build APK, cek kualitas kode, dan pemindaian secret
├── docs/               # Spesifikasi arsitektur, kebijakan versi 4 fase, paket ikon peluncur, pratinjau widget & tangkapan layar
├── public/             # Ikon N-Ribbon safe-zone, backdrops 24 jam, weather-clouds/*.png, notif-scenes/*.png, audio adzan
├── shared/             # Kontrak domain (models.ts), skema JSON & design tokens
├── src/
│   ├── components/     # Adaptive Shell, ContinuousReader, GlobalSearchModal, MajelisInvitationModal, PrayerCardBackdropSvg, PrayerWidgetModal
│   ├── data/           # Korpus Yasin, Tahlil (3 versi), Panduan Sholat, Maulid (7 kitab), 180 Doa, 93 Wirid, 40 Shalawat, Khutbah, Tutorial, 12 Bahasa
│   ├── design-system/  # Mesin tema Android 17 Material You (9 palet + bridge warna dinamis wallpaper)
│   ├── features/       # dashboard/, reading/, worship/ (Panduan Sholat, Tasbih), islamic/ (Zakat, Waris, Ramadhan, Kalender Weton, Selametan, Ahli Kubur, Masjid & Mushola), community/, settings/
│   ├── hooks/          # usePrayerTracker, useApkUpdater, usePWAInstall
│   └── services/       # prayerTimesService, weatherService, prayerNotificationService, prayerWidgetService, offlineMurottalService, dailyIbadahService, selametanReminderService, apkUpdateService, appStorageService
└── tests/              # Suite pengujian otomatis (65+ test cases via node:test + tsx)
```

## Menjalankan Secara Lokal & Rilis APK

```bash
npm install
npm test          # Menjalankan seluruh suite pengujian otomatis
npm run lint      # Pemeriksaan tipe TypeScript (tsc --noEmit)
npm run dev       # Menjalankan server pengembangan Vite pada port 3000
npm run build     # Membuat build produksi PWA ke folder dist/
```

Build APK dikelola otomatis melalui GitHub Actions (`.github/workflows/release-apk.yml`):

```bash
git tag v0.3.9-beta
git push origin v0.3.9-beta
```

Unduh APK dan lihat catatan versi melalui [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases), [CHANGELOG.md](CHANGELOG.md), dan [docs/VERSIONING.md](docs/VERSIONING.md).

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
