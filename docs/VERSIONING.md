# Kebijakan Versi Permanen NASHIRA

Panduan penomoran versi global permanen untuk proyek **NASHIRA** (`com.nashira.fsw`, mencakup `versionName` dan `versionCode` Android) dengan alur rilis terstruktur dari pengembangan awal hingga rilis publik.

## 1. Alur Tahapan Rilis (4 Fase)

Setiap rilis mayor mengikuti empat fase berurutan:

**`alpha` → `beta` → `rc` → `stable`**

| Fase | Rentang `versionName` | Kenaikan | Batas Maksimal | Tujuan & Kriteria |
| :--- | :--- | :--- | :--- | :--- |
| **Alpha** | `0.0.1-alpha` – `0.0.9-alpha` | `+0.0.1` | 9–10x build | Uji internal developer, fitur belum lengkap, UI masih bisa berubah drastis. |
| **Beta** | `0.1.0-beta` – `0.9.0-beta` | `+0.1.0` | 9–10x gelombang | Fitur utama sudah lengkap (*feature complete*), siap uji terbatas/publik. |
| **RC** | `1.0.1-rc` – `1.0.9-rc` | `+0.0.1` | 9x build | *Release Candidate*: fitur dikunci, hanya perbaikan bug kritis sebelum rilis. |
| **Stable** | `1.1.0` | — | Rilis resmi | Lolos uji RC tanpa bug kritis, siap distribusi produksi. |

> **Catatan fleksibilitas di fase Beta:** Jika ditemukan bug di tengah gelombang beta (misalnya pada `0.2.0-beta`) yang harus cepat ditambal tanpa menghitungnya sebagai gelombang fitur baru, naikkan digit paling belakang (**`0.2.1-beta`**, **`0.2.2-beta`**).

## 2. Aturan Wajib `versionCode` (Android)

Berbeda dengan `versionName` yang dibaca manusia, `versionCode` adalah bilangan bulat yang dibaca sistem Android:

1. **Mulai dari `1`** secara konseptual pada `0.0.1-alpha` dan **wajib terus naik (monoton)** pada setiap build APK baru (termasuk hotfix, beta, RC, dan stable).
2. **Tidak boleh mundur atau sama** dengan versi sebelumnya, karena Android menolak pemasangan pembaruan APK apabila `versionCode` tidak lebih besar daripada versi yang sudah terpasang di perangkat.
3. Tidak harus menunggu kuota maksimal fase habis untuk naik tahap.
4. **Pemetaan Otomatis CI/CD NASHIRA**:
   - Formula: `versionCode = major * 100000 + minor * 1000 + patch * 10 + stageOffset`
   - Nilai `stageOffset`: `alpha = 1`, `beta = 2`, `rc = 3`, `stable = 5`.
   - Kesinambungan perangkat aktif: karena `v0.2.0-beta` telah rilis dengan `versionCode = 2000`, rilis patch **`0.2.1-beta`** menghasilkan **`versionCode = 2012`** (`> 2000`), **`0.2.2-beta`** = `2022`, **`0.3.0-beta`** = `3002`, **`1.0.1-rc`** = `100013`, dan **`1.1.0`** = `101005`.

## 3. Aturan Pasca-Rilis (`1.1.0` ke atas)

Setelah aplikasi mencapai rilis stabil **`1.1.0`**, gunakan pola kenaikan berikut:

- **Perbaikan Bug / Hotfix (`+0.0.1`):** `1.1.1`, `1.1.2`, `1.1.3`, dst.
- **Penambahan Fitur Baru (`+0.1.0`):** `1.2.0`, `1.3.0`, `1.4.0`, dst.
  - Jika fitur baru butuh pengujian terlebih dahulu, gunakan suffix: `1.2.0-beta` → `1.2.0-rc` → `1.2.0`.
- **Rombak Besar / Generasi v2:** Mengulang siklus RC di blok angka baru (`2.0.1-rc` – `2.0.9-rc`) lalu rilis stabil di **`2.1.0`**.

## 4. Konvensi Tag Git & Changelog

Gunakan prefix `v` pada Git tag agar konsisten di seluruh repositori dan alur rilis CI/CD (`release-apk.yml`):

- Alpha: `git tag v0.0.1-alpha`
- Beta: `git tag v0.1.0-beta` (patch bugfix beta: `git tag v0.2.1-beta`)
- RC: `git tag v1.0.1-rc`
- Stable: `git tag v1.1.0`

Sebelum melakukan bump versi dan membuat tag baru, catat perubahan utama di `CHANGELOG.md` dan `README.md`.

## 5. Riwayat Penetapan Standar pada NASHIRA

- **Siklus awal (`0.0.1`–`0.2.0-beta`)**: Fondasi proyek, Al-Qur'an 30 Juz, Panduan Sholat, Wirid/Doa/Maulid/Tahlil, Jadwal Sholat + Sunnah, Masjid & Mushola Terdekat presisi, Widget 24 jam statis, dan mesin Android 17 Material You.
- **`0.2.1-beta` *(Patch Bugfix Beta)***: Perbaikan bug bilah putih + logo tertekan di puncak layar Android (`AppTheme.NoActionBarLaunch`, urutan `SplashScreen`/`EdgeToEdge`, dan `SystemBars` `cover` hint) serta penerapan **permanen** standar versi 4 fase (`alpha → beta → rc → stable`).
- **`0.3.0-beta` *(Gelombang Beta `versionCode = 3002`)***: Auto-injeksi daftar Ahli Kubur ke Tahlil/MC/Yasin, integrasi Selametan ke Jadwal Majelis & pengingat H-1, Generator Undangan Majelis siap sebar, Unduh Murottal Luring pilihan, Pelacak Khatam Al-Qur'an (604 halaman) & Puasa/Qadha, Pencarian Global satu pintu, Mode Ramah Lansia, dan Panduan Optimasi Baterai Adzan & Widget.
- **`0.3.1-beta` *(Patch Bugfix Beta `versionCode = 3012`)***: Perbaikan celah bawah terpotong pada kartu jadwal sholat, seluruh widget (web & layar utama Android `clipToOutline`), serta banner notifikasi; pembaruan 24 gambar latar masjid + banner notifikasi; serta penjadwalan ulang Wirid Pagi & Sore di jeda antar-sholat agar tidak bertumpuk dengan pengingat sholat/Adzan.
- **`0.3.2-beta` *(Pembaruan UI/UX Material You & Performa `versionCode = 3022`)***: Bilah navigasi bawah kapsul dinamis Android 17 Material You, floating pill pengaturan huruf bacaan, tombol panah navigasi geser `<` `>`, tampilan pemilihan tema & palet ringkas, pembatasan fitur Auto-Scroll eksklusif di Al-Qur’an, perbaikan safe-area status bar & sticky header, optimasi performa scroll 160Hz+, serta kurasi daftar Fitur Utama NASHIRA.
- **`0.3.3-beta` *(Penyempurnaan Kapsul Dinamis, Blur Geser & Editor/Pembaca Tahlil `versionCode = 3032`)***: Kapsul bawah dinamis outline-to-filled, pembersihan tombol reset kartu sholat & bilah huruf menumpuk di pembaca kontinu, filter kebutuhan Doa satu baris geser berujung bulat + blur lembut, tahan-dan-geser untuk menggabungkan bacaan Tahlil Kustom berdialog konfirmasi, serta edit/hapus langsung di halaman baca Tahlil dengan penyimpanan Tahlil Kustom otomatis.
- **`0.3.4-beta` *(Panel Notifikasi Terstruktur, Blur Bulat Halus, Perbaikan Toggle Dynamic Color & Judul Sub-Menu Header `versionCode = 3042`)***: Desain ulang Pusat Notifikasi dengan tab Belum Dibaca / Sudah Dibaca / Diarsipkan, pengelompokan Hari Ini & Aktivitas, Tandai Semua Dibaca, serta gestur swipe kanan hapus dan swipe kiri arsipkan; penyempurnaan transisi blur melengkung pada menu geser `<` `>`; perbaikan sinkronisasi toggle Material You Dynamic Color & pilihan palet manual; serta pengangkatan judul seluruh sub-menu ke header atas.
- **`0.3.5-beta` *(Kalender Hijriah Umm al-Qura Presisi, Sinkronisasi Tanggal Zona Waktu & Perbaikan Kalender/UI `versionCode = 3052`)***: Penggantian rumus tabular menjadi tabel presisi Umm al-Qura (1356–1500 H) yang selaras dengan kalender Kemenag / `al-habib.info`, tampilan rentang dua bulan Hijriah pada header kalender, pembatasan hari valid (29/30) dan Weton lengkap hari pada konverter, pembedaan penanda Hari Ini vs tanggal dipilih, pembaruan tanggal otomatis tengah malam (termasuk widget layar utama Android & zona WIB/WITA/WIT), serta pelokalan judul sub-menu Ibadah di header atas.
- **`0.3.6-beta` *(Header Scrim Gradasi Halus, Kapsul Aksi Gabungan & Auto-Download APK Latar Belakang `versionCode = 3062`)***: Menghapus batas garis keras header atas menjadi *gradient scrim* mulus berpadu dengan latar aplikasi, menggabungkan tombol Bel Notifikasi & Toggle Terang/Gelap dalam satu *pill* kapsul Material You, serta memisahkan unduhan APK otomatis senyap di latar belakang (*background auto-download*) dengan pemasangan manual oleh pengguna tanpa kotak progres unduhan yang mengganggu.
- **`0.3.7-beta` *(Penyeragaman Header Scrim & Kapsul Aksi Terpadu di Seluruh Halaman `versionCode = 3072`)***: Menyeragamkan seluruh `<header>` halaman (`TopAppBar`, `ContinuousReader`, `QuranView` Juz & Surah, serta `NashiraShell`) menggunakan helper bersama `.nashira-header-scrim` dan `HeaderScrimLayer` tanpa garis potong `border-b`/`boxShadow`, serta menggabungkan seluruh tombol aksi sisi kanan ke dalam kapsul `HeaderActionPill` yang responsif di layar sempit.
- **`0.3.8-beta` *(Penyesuaian Kontekstual Header Home & Pill Al-Qur’an `versionCode = 3082`)***: Membatasi kapsul **Bel Notifikasi + Toggle Light/Dark** di `TopAppBar` agar hanya muncul di halaman utama **Home / Beranda**, serta memindahkan tombol **Cari Ayat** dan **Pengaturan** dari isi direktori 114 surah `Al-Qur’an & Tafsir` ke dalam satu kapsul `HeaderActionPill` di pojok kanan `TopAppBar` yang responsif di layar `360px`.
- **`0.3.9-beta` *(Penyempurnaan Kapsul Baca, Auto-Scroll Yasin/Qur’an, Otomatisasi Selametan 1–1000 Hari & Navigasi Kembali `versionCode = 3092`)***: Memperkecil dan menurunkan posisi kapsul audio/navigasi bacaan agar pas tepat di atas bottom navbar, menghapus `FloatingTypographyPill` dan membatasi Auto-Scroll khusus untuk Al-Qur’an & Surah Yasin, menyatukan badge halaman & Bookmark Doa, menyederhanakan tampilan Komunitas ke satu baris rapi, mengotomatiskan penjadwalan/edit/hapus rangkaian Selametan 1–1000 Hari ke aplikasi maupun Kalender HP (`CalendarContract`/`.ics`), menyelaraskan slider kecepatan qari & auto-close panel cepat saat scroll, memperketat mode Layar Penuh, memperbaiki posisi scroll awal di atas saat membuka menu/bacaan, serta menerapkan tumpukan riwayat tombol Kembali untuk berpindah tab secara berurutan.
- **`0.4.0-beta` *(Mode Sesi Majelis Berurutan, Mode Tenang / Saat Majelis, Sinkronisasi Audio & Auto-Scroll 160Hz, serta Perapihan Header Home & Mini Audio `versionCode = 4002`)***: Menyelaraskan proporsi logo & judul Home terhadap kapsul kanan atas, menyembunyikan `GlobalMiniAudioBar` saat berada di pembaca aktif, menambahkan pelestarian nada suara (`preservesPitch`) + sorotan subtitle & Auto-Scroll tersinkron audio `requestAnimationFrame`, menghadirkan **Mode Sesi Majelis** berurutan (`MC → Yasin → Tahlil → Doa`) dengan injeksi nama tuan rumah, ahli kubur, & 4 petugas langsung dari Jadwal maupun Selametan, serta menyediakan toggle cepat **Mode Tenang / Saat Majelis** (`Sampai Dimatikan`, `1 Jam`, `2 Jam`).
- **`0.4.1-beta` *(Presisi Header Home 44px, Scrim Blur Header/Footer, Gestur Geser Tab Horizontal & Audit Ikon Unik `versionCode = 4003`)***: Menyelaraskan `NashiraBrandMark` (`44px`) dan judul Home sejajar piksel-demi-piksel dengan kapsul `HeaderActionPill` (`44px`), meningkatkan `.nashira-header-scrim` dan menambahkan `.nashira-footer-scrim` berblur halus `blur(14px)`, menambahkan gestur usap horizontal antar-tab yang aman (`useHorizontalTabSwipe`) pada Dzikir & Doa, Khutbah, dan Ibadah dengan transisi GPU, serta menghapus seluruh duplikasi ikon lintas menu.
- **`1.0.1-rc` *(Release Candidate: Backup AES-GCM Opsional, UI Login & Sinkronisasi Jadwal Offline, Manajer Cache Audio, Akurasi Widget & Polesan Material You `versionCode = 100013`)***: Menambahkan enkripsi AES-GCM 256-bit opsional pada backup penuh dan paket jadwal majelis offline, kartu UI Login Google opsional (Mode Lokal 100% *offline-first*), pembersih cache audio usang + indikator kuota, perbaikan pergantian otomatis jadwal berikutnya di widget Android + penguatan scrim siang, serta penyeragaman kurva transisi Material You *emphasized decelerate*.
- **`1.0.2-rc` *(Migrasi `com.nashira.fsw` & Redesign Auth/Profile/Settings `versionCode = 100023`)***: Migrasi resmi Application ID ke `com.nashira.fsw`, email pengembang ke `fsurya1992@gmail.com`, integrasi `NashiraAuthFlow` 3 layar, redesign tab Profile / My Profile / Settings tanpa duplikasi, serta banner notifikasi migrasi APK lintas-paket.
- **`1.0.3-rc` *(Full-Screen Auth Gate & Integrasi Firebase Google/Email Auth `versionCode = 100033`)***: Memindahkan `<NashiraAuthFlow />` menjadi gerbang depan full-screen (tanpa navbar & tanpa tombol `X`), integrasi Firebase Auth nyata (`src/services/firebase.ts` & `authService.ts` dengan `signInWithPopup` + fallback `signInWithRedirect`, Email/Password, lupa kata sandi, `onAuthStateChanged`), aturan keamanan Firestore `/users/{userId}`, serta sinkronisasi status `Online` & Cloud Sync di tab `Profile` & `My Profile`.
- **`1.0.4-rc` *(Injeksi `VITE_FIREBASE_*` ke Build APK `versionCode = 100043`)***: Menambahkan 7 encrypted GitHub Actions Secrets `VITE_FIREBASE_*` dan meneruskannya ke langkah `npm run build` di `.github/workflows/release-apk.yml` agar Firebase Authentication & Cloud Sync langsung aktif di APK.
- **`1.0.5-rc` *(Native Android Google Sign-In `versionCode = 100053`)***: Menambahkan `NashiraGoogleAuthBridge` (Google Play Services + `signInWithCredential`) agar login Google di APK `com.nashira.fsw` memakai account picker native Android tanpa popup Chrome, meneruskan `VITE_FIREBASE_OAUTH_CLIENT_ID`, dan mencetak SHA-1/SHA-256 keystore ke `$GITHUB_STEP_SUMMARY`.
- **`1.0.6-rc` *(Profile Verified Islami, `@username`, 6 Bingkai Avatar, Perapihan Update APK & Perbaikan Ikon Password `versionCode = 100063`)***: Memperbarui kontak pengembang About ke tautan portofolio **`itsmefsw`**, menghapus banner migrasi paket lama pada notifikasi update APK, mendesain ulang kartu atas Profile (gradien emerald *primary-container*, `@username`, tanpa status `● Online`, serta segel bintang 8 sudut *Rub el Hizb*), menambahkan cek ketersediaan `@username` *real-time* & saran islami acak, menerapkan 4 syarat wajib + progress bar `Verified` (0%–100%), menghadirkan 6 bingkai avatar islami berbasis pencapaian ibadah, serta menyinkronkan ikon mata (`Eye`/`EyeOff`) kata sandi di Masuk & Buat Akun.
- **`1.0.7-rc` *(Login Facebook Firebase Auth, Auto-Hide Kartu Progress Verified & Label Verified di Menu My Profile `versionCode = 100073`)***: Mengaktifkan login **Facebook** melalui Firebase `FacebookAuthProvider` (scope `email` & `public_profile`, `signInWithPopup` + fallback `signInWithRedirect` otomatis & `getRedirectResult`), menyembunyikan otomatis kartu progress/syarat `Verified` di **My Profile** ketika mencapai **100%**, serta menampilkan kembali badge segel emerald + teks **`Verified`** di baris menu **My Profile** pada tab **Profile**.
- **`1.0.8-rc` *(Aktif — Pengecualian Reserve `@itsmefsw` untuk Akun Developer Terverifikasi `versionCode = 100083`)***: Menjaga **`@itsmefsw`** tetap ditolak bagi pengguna biasa guna mencegah *impersonation*, sekaligus mengizinkannya khusus bagi akun developer terverifikasi (`fsurya1992@gmail.com`) baik di validasi klien maupun aturan keamanan Firestore `/usernames/itsmefsw`.
