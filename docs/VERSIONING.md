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
   - Kesinambungan perangkat aktif: karena `v0.2.0-beta` telah rilis dengan `versionCode = 2000`, rilis patch **`0.2.1-beta`** menghasilkan **`versionCode = 2012`** (`> 2000`), **`0.2.2-beta`** = `2022`, **`0.3.0-beta`** = `3002`, **`1.0.1-rc`** = `100013`, **`1.1.0`** = `101005`, **`1.1.1`** = `101015`, **`1.1.2`** = `101025`, **`1.1.3`** = `101035`, **`1.1.4`** = `101045`, **`1.1.5`** = `101055`, **`1.2.0`** = `102005`, **`1.2.1`** = `102015`, **`1.3.0`** = `103005`, **`1.3.1`** = `103015`, **`1.4.0`** = `104005`, **`1.4.1`** = `104015`, **`1.4.2`** = `104025`, **`1.4.3`** = `104035`, **`1.4.4`** = `104045`, **`1.4.5`** = `104055`, **`1.4.6`** = **`104065`**, **`1.4.7`** = **`104075`**, **`1.4.8`** = **`104085`**, **`1.4.9`** = **`104095`**, **`1.4.10`** = **`104105`**, **`1.4.11`** = **`104115`**, **`1.4.12`** = **`104125`**, **`1.4.13`** = **`104135`**, **`1.4.14`** = **`104145`**, **`1.4.15`** = **`104155`**, **`1.4.16`** = **`104165`**, **`1.4.17`** = **`104175`**, dan **`1.4.18`** = **`104185`**.

## 3. Aturan Pasca-Rilis (`1.1.1` ke atas)

Setelah aplikasi berada pada rilis stabil resmi **`1.4.18`** (`versionCode = 104185`), seluruh rilis berikutnya mengikuti **Semantic Versioning (SemVer)** standar:

- **Perbaikan Bug / Hotfix (`+0.0.1`):** `1.4.19`, `1.4.20`, dst. (tanpa fitur besar baru).
- **Penambahan Fitur Baru (`+0.1.0`):** `1.5.0`, `1.6.0`, dst.
- **Rombak Besar / Generasi v2 (`+1.0.0`):** siklus besar menuju **`2.0.0` / `2.1.0`**.
- **Suffix `-rc` (Release Candidate):** hanya digunakan saat fitur sudah dibekukan (*feature freeze*) untuk pengujian akhir sebelum rilis stabil berikutnya (mis. `1.5.0-rc` → `1.5.0`).

> **Catatan `versionCode` rilis `v1.4.18`:** APK resmi `nashira-v1.4.18.apk` menggunakan **`versionCode = 104185`** (`1 * 100000 + 4 * 1000 + 18 * 10 + 5`). Seluruh rilis berikutnya wajib menggunakan `versionCode > 104175`.

## 4. Konvensi Tag Git, Changelog, GitHub Releases & Tagline Resmi

Gunakan prefix `v` pada Git tag agar konsisten di seluruh repositori dan alur rilis CI/CD (`release-apk.yml`):

- Alpha: `git tag v0.0.1-alpha`
- Beta: `git tag v0.1.0-beta` (patch bugfix beta: `git tag v0.2.1-beta`)
- RC: `git tag v1.0.1-rc`
- Stable: `git tag v1.1.0` / `git tag v1.1.1` / `git tag v1.2.0` / `git tag v1.2.1` / `git tag v1.3.0` / `git tag v1.3.1` / `git tag v1.4.0` / `git tag v1.4.1` / `git tag v1.4.2` / `git tag v1.4.3` / `git tag v1.4.4` / `git tag v1.4.5` / `git tag v1.4.6` / `git tag v1.4.7` / `git tag v1.4.8` / `git tag v1.4.9` / `git tag v1.4.10` / `git tag v1.4.11`

### Aturan Wajib GitHub Releases & Sinkronisasi Rilis
1. **Tag stabil selalu `Latest release`:** Setiap tag rilis stabil berformat `vX.Y.Z` (tanpa akhiran `-alpha`, `-beta`, atau `-rc`) **WAJIB** menggunakan `prerelease: false` dan `make_latest: true` sehingga tampil hijau sebagai **`Latest release`** di GitHub Releases. Hanya tag yang mengandung `-alpha`, `-beta`, atau `-rc` yang boleh menggunakan `prerelease: true`.
2. **Retensi strictly maksimal 10 rilis terbaru:** Setiap kali workflow rilis sukses, daftar rilis di GitHub Releases dibersihkan otomatis agar selalu tersisa maksimal **10 rilis terbaru** (rilis ke-11 dan seterusnya beserta tag-nya dihapus otomatis via `gh release delete --cleanup-tag --yes`).
3. **Sinkronisasi berkas wajib saat rilis:** Sebelum membuat tag baru, selalu perbarui **`README.md`**, **`CHANGELOG.md`**, **`package.json`**, **`public/version.json`**, **`shared/domain/models.ts`**, dan **`.github/workflows/release-apk.yml`**.

### Tagline Resmi Permanen
- Tagline resmi aplikasi adalah **`Your Islamic Companion`** dan **tidak boleh diterjemahkan** ke bahasa lain (baik pada kode UI, file i18n/terjemahan, Onboarding, Tentang NASHIRA, Studio Bagikan Insight, `README.md`, maupun metadata).

## 5. Ringkasan Tonggak Versi NASHIRA

- **Siklus awal (`0.0.1`–`0.2.0-beta`)**: Fondasi proyek, Al-Qur'an 30 Juz, Panduan Sholat, Wirid/Doa/Maulid/Tahlil, Jadwal Sholat + Sunnah, Masjid & Mushola Terdekat presisi, Widget 24 jam statis, dan mesin Android 17 Material You.
- **`0.2.1-beta` *(Patch Bugfix Beta)***: Perbaikan bug bilah putih + logo tertekan di puncak layar Android (`AppTheme.NoActionBarLaunch`, urutan `SplashScreen`/`EdgeToEdge`, dan `SystemBars` `cover` hint) serta penerapan **permanen** standar versi 4 fase (`alpha → beta → rc → stable`).
- **`0.3.0-beta` – `0.4.1-beta` *(Gelombang Beta `versionCode = 3002`–`4003`)***: Auto-injeksi Ahli Kubur, Selametan 1–1000 Hari & Kalender HP, Murottal luring, Pencarian Global, Mode Ramah Lansia, Mode Sesi Majelis, Mode Tenang, Header Scrim & Footer Blur, gestur swipe tab, serta audit ikon unik.
- **`1.0.1-rc` – `1.0.17-rc` *(Siklus Release Candidate `versionCode = 100013`–`100173`)***: Backup AES-GCM 256-bit, migrasi `com.nashira.fsw`, Firebase Auth (**Google** native & **Facebook**), `@username` & reservasi `@itsmefsw`, Bingkai Avatar V2, segel `Verified`, Biometric Lock + PIN, penggabungan **Settings → Profil**, audit lokalisasi 12 bahasa, Kompas Kiblat native sensor, **`Ruang Doa` & `Ruang Majelis`**, **Kalender Hijriah & Jawa 3 Lapisan**, **`Juz Amma` + `CleanSelectDropdown`**, 32 doa seed + reaksi emoji, serta 105 kutipan **`Insight Islami Harian`**.
- **`1.1.0` *(Rilis Stabil `versionCode = 101005`)***: Studio Bagikan Insight Islami Harian (ekspor PNG `9:16`, `4:5`, `1:1`), **19 Stiker Santri 3D Clay** luring, siluet masjid Beranda bertema dinamis, dan latar Hero Profil dinamis.
- **`1.1.1` *(Rilis Stabil `versionCode = 101015`)***: **10 Emoticon Reaksi Khusus NASHIRA 3D Glossy Clay** (`webp_96` & `webp_256`), floating reaction bar tekan-tahan ala Facebook dengan tombol `+`, chip counter ala Telegram, serta pemilih 2 tab (**Stiker** & **Emoticon**) ala WhatsApp pada **Balasan & Doa**.
- **`1.1.2` *(Rilis Stabil `versionCode = 101025`)***: Pengelompokan komentar & stiker 5 menit di **Balasan & Doa**, animasi pegas picker reaksi ala Telegram, konsistensi avatar `1:1` + maksimal 3 chip reaksi di kartu doa (`+N` overflow), toast/snackbar ringkas dengan aksi **Urungkan**, serta latar hero profil organik sesuai tiap bingkai.
- **`1.1.3` *(Rilis Stabil `versionCode = 101035`)***: Fix tombol Back berurutan di semua overlay/modal, toast lebih ringkas & pendek, simpan PNG Studio Insight langsung ke Galeri Android (`MediaStore`), redesign picker reaksi Android 17 tanpa tombol `X` (terkunci maks. 3 ikon langsung), tombol ganti foto profil ikon bulat di sudut kanan atas frame + latar watermark *staggered* presisi untuk semua bingkai aktif, serta push notifikasi **Insight Harian** pukul **`07:00`** dengan kutipan lengkap hari tersebut (7 hari offline).
- **`1.1.4` *(Rilis Stabil `versionCode = 101045`)***: Repeating **NASHIRA brand pattern** eksklusif pada Hero Profile Card halaman **Profil** menggunakan aset resmi `/nashira-icon-transparent.png` berpola diagonal *staggered brick* dengan *veil* keterbacaan Light/Dark Mode.
- **`1.1.5` *(Rilis Stabil `versionCode = 101055`)***: Menghapus pintasan kiblat ganda pada kartu jam jadwal sholat Beranda, pill **`Nashira Daily`** dengan judul tema kutipan dinamis (*Hadits Pilihan*, *Ayat Hari Ini*, *Hikmah Ulama*, *Mutiara Senin*, dll) pada Beranda & Studio Bagikan Insight, kartu **`Personalisasi Profil`** pengganti hero card di Kelola Profil (ganti/hapus foto & pilih bingkai), **pill `@username`** adaptif tema pada Profil/Kelola Profil/Ruang Doa, serta pola repeating logo **NASHIRA** adaptif warna tema via CSS `mask-image`.
- **`1.2.0` *(Rilis Stabil `versionCode = 102005`)***: Redesign **Kelola Profil** 3 tab (**Avatar Santri** | **Bingkai** | **Identitas**) dengan **6 Avatar Santri & Santriwati 3D Soft Clay** offline-first (`public/assets/avatars/`), Hero Profile Card bersih dengan pill `@username` solid beraksen & bio singkat italic + **`Acak Bio Islami`**, field terkunci berbadge, dropdown 8 kode negara WhatsApp auto-format, dan tombol simpan tunggal di bawah.
- **`1.2.1` *(Rilis Stabil `versionCode = 102015`)***: Penyelarasan safe-area footer seragam, pill Audio + Subtitle Surat Yasin & pemindahan Tawassul Ahli Kubur ke Tahlil (toggle *Sisipkan ke Bacaan* / *Kartu Tersemat*), pill nama bingkai dinamis di Kelola Profil & auto-unlock 6/6 akun pengembang, channel push **`nashira_daily`**, seeding dummy Titip Doa 2/hari + reaksi `webp_96`, perataan tombol `Baca Utuh` Shalawat, perbaikan menyeluruh **`Nonaktifkan PIN`**, serta tema dinamis bersih Widget Sholat (`Material You` & `Gelap Elegan` tanpa foto langit).
- **`1.3.0` *(Rilis Stabil `versionCode = 103005`)***: Menghapus bar audio horizontal lama di atas kartu ayat, menghadirkan **Floating Morphing Audio + Subtitle Pill** (48px, via portal `document.body`, animasi spring mekar menjadi toggle Latin + kapsul 5-bar waveform & cincin progres SVG + toggle Arti + tutup), **Dynamic Slim Mini Player Capsule** (Beranda & Mode Fullscreen, `326px` saat diputar → `214px` saat dijeda), pembaruan konten **Onboarding (`Fitur Unggulan NASHIRA`)**, penguncian tagline resmi **`Your Islamic Companion`** di seluruh bahasa & halaman, serta aturan otomatis **GitHub Releases (`Latest release`, retensi maks. 10 rilis)**.
- **`1.3.1` *(Rilis Stabil `versionCode = 103015`)***: Menyatukan seluruh audio overlay ke **satu host global** dengan **Mutual Exclusion** ketat (`if / else if`) agar tidak pernah bertumpuk antar tab, memperkecil tombol Play idle menjadi **`40×40 px`**, menghubungkan waveform kedua pill ke **Web Audio API `AnalyserNode`** (dengan fallback CORS aman), auto-hide otomatis saat ditutup (`×`) atau dijeda di luar halaman bacaan, serta redesign kartu Material 3 Expressive untuk **`Preferensi Audio & Bacaan`** lengkap 3 kontrol audio manual baru.
- **`1.4.0` *(Rilis Stabil `versionCode = 104005`)***: Global floating borderless title pill **`ProfileHeaderPill`** (`blur(22px)`, `38px`, ikon mini + titik aksen) di **Profil** & seluruh sub-menu Profil, **Global No-Border System** berbasis pure CSS (bebas blur pada scroll list), palet warna ke-10 **`Burgundy`** (*Wine & Champagne*, grid **`2×5`** WCAG AA), serta badge pill **`BARU`** bergradasi pada kartu **Burgundy** dan baris **Tema & Mode Tampilan**.
- **`1.4.1` *(Rilis Stabil `versionCode = 104015`)***: Perbaikan badge **`BARU`** kartu **Burgundy** inline tanpa terpotong/tumpang tindih, penghapusan titik samping **`ProfileHeaderPill`**, kartu internal **`Apa yang Baru`** bernomor (`1–4`) di dalam **Pembaruan Aplikasi** (*offline-first* & tampil meski sudah versi terbaru), **Global No-Border System** tanpa garis pemisah baris di seluruh menu Profil/sub-menu, serta poles **Widget Sholat `4×2` & `4×1`** (sudut aktif membulat `16dp`, tanpa `<stroke>`, jarak antarslot `3dp`).
- **`1.4.2` *(Rilis Stabil `versionCode = 104025`)***: **Nashira Icon Launcher Pack v2** (logo master HD 600 DPI transparan, 10 ikon tema dinamis Material You, monochrome Android 13+, dan ikon PWA/favicon baru), **Onboarding Redesign v4** bergaya *Global No-Border* & *Good Shadow* (logo `118×118px`, 6 pill fitur, grid palet `2×5` simetris + badge `BARU` serasi pada **Burgundy**, 5 kartu fitur), penyeragaman **Branding Resmi NASHIRA** (`docs/BRAND.md`, Onboarding, Beranda, metadata, tagline terkunci **`Your Islamic Companion`**), serta pembaruan **README GitHub** & **6 dokumen resmi** dengan banner SVG **Nashira Green**.
- **`1.4.3` *(Rilis Stabil `versionCode = 104035`)***: Penyeragaman **micro pill `BARU`** sesuai Onboarding v4, **Global Borderless & Good Shadow** plus kalibrasi ulang **10 palet Light Theme**, **logo bulat adaptif Beranda**, **ikon launcher & shortcut dinamis 10 tema** + **notifikasi native monokrom anti-duplikat**, perombakan **Pusat Notifikasi** (*zero-clutter*, swipe GPU 120Hz kanan Baca/Belum Dibaca & kiri Arsip/Hapus), penyempurnaan proporsi **Widget Sholat `2×1`/`4×1`/`4×2`**, navigasi **Ibadah** tanpa pantulan, serta **centang tipis `CheckCircle2`** di sudut kanan atas kartu Bingkai Foto Profil.
- **`1.4.4` *(Rilis Stabil `versionCode = 104045`)***: **Dynamic Splash Screen v5** (solid tanpa lingkaran/pill, rack-focus + echo pulse) & **anti-flash cold start Android**, **swatch datar onboarding**, **dynamic app shortcuts 10 tema** (termasuk **Burgundy** tanpa lingkaran hijau hardcoded), **Notifikasi** (swipe kanan Hapus di *Sudah Dibaca* & tab *Belum Dibaca* kosong tetap dapat diklik), **Mutaba’ah** (lingkaran `22px` & ikon `Sunrise`/`Sunset`), **Floating Header Title Pill solid (`opacity: 1`)**, **Komunitas** (pill *Almarhum/ah* tanpa border & seed *Titip Doa* kumulatif `+2`/hari), redesign form **`Buat akun`**, **Morphing Audio Pill ramping** (tutup `×` di atas tengah + sinkronisasi kata real-time `audio.currentTime`), serta **Firestore sebagai sumber utama Identitas Profil per UID**.
- **`1.4.5` *(Rilis Stabil `versionCode = 104055`)***: Memindahkan **Dynamic Splash Screen `v5`** khusus ke **layar launch *cold start*** (`DynamicLaunchSplash`) dan mengembalikan **halaman 1 Onboarding** statis bersih, memperbaiki **notifikasi sholat dobel** via **1 ID deterministik per sholat & tanggal**, mengganti **`setLargeIcon` kanan** dengan **layout `RemoteViews` 1 ikon bulat dinamis di kiri**, serta memperbaiki **app shortcuts tekan-tahan** (hapus *static shortcut meta-data* & render bitmap `108×108` solid bertema aktif + vektor putih tengah `54%`).
- **`1.4.6` *(Rilis Stabil `versionCode = 104065`)***: Memperbaiki **logo hijau saat *cold start* Android 12+** via 10 tema `Theme.Nashira.Splash.<Palette>` langsung pada `<activity-alias>` di `AndroidManifest.xml`, `ic_splash_logo_<slug>.png` (`adaptive-foreground-432.png`), `values-v31` & `values-night-v31`, penghapusan fallback hijau pada `AppTheme.NoActionBarLaunch`, polesan transparansi **Echo Pulse Light Mode**, **5 ikon Bottom Nav seragam** (`Idle`/`Active`), serta aktivasi **WhatsApp Dukungan** **`+62 815-8663-2947`** via `Intent.ACTION_VIEW` eksternal.

- **`1.4.7` *(Rilis Stabil `versionCode = 104075`)***: Memperbaiki **ikon notifikasi dobel** di panel notifikasi Android dengan menghapus ikon bulat kustom 42dp pada layout `RemoteViews` collapsed/expanded sehingga yang tampil tepat **satu ikon** dari `setSmallIcon` sistem, serta menyesuaikan margin teks agar judul/isi notifikasi memakai lebar penuh tanpa celah kosong; banner scene, tombol **Hentikan Adzan**, channel, suara, dan jadwal tidak berubah.

- **`1.4.8` *(Rilis Stabil `versionCode = 104085`)***: Rilis akhir **audit menyeluruh tahap 1–15** plus pagination Komunitas: verifikasi email sungguhan, naskah Maulid 137 fasal dan Wirid/Ratib 861 bagian penuh, adzan native tanpa batas per tanggal, Al-Qur'an offline 6.236 ayat, celah `firestore.rules` ditutup di repo (deploy setelah APK terpasang), Facebook native disiapkan menunggu konfigurasi Meta, PWA best-effort jujur, branding Pita N, color-mix bersih, dan kode native keluar workflow rilis ke `scripts/`.

- **`1.4.9` *(Rilis Stabil `versionCode = 104095`)***: **Pagination Pill No. 3** di Ruang Doa (lingkaran `<`, kapsul angka *sliding window*, lingkaran aksen `>`, tanpa caption `Hal X / Y`, haptik ringan, 10 palet Material You), **dock bawah rapat `10px`** (Pagination → Titip Doa → Bottom Nav + *scrim fade* solid + `padding-bottom: 204px`), *auto-scroll* halus via `startTransition` & transisi GPU `page-feed-enter`, serta `resolve.dedupe` + `optimizeDeps.include` React di Vite.

- **`1.4.10` *(Rilis Stabil `versionCode = 104105`)***: **FAB `Titip Doa` rata kanan & flat solid** di dalam `.fab-row` (`justify-content: flex-end`, tinggi `44px`, `padding: 0 18px 0 15px`, `box-shadow: 0 8px 20px rgba(0,0,0,0.30)` tanpa *inset shadow*/*glow*/*gradient*), serta **pemangkasan celah bawah** terhadap *clearance* `AppShell` (**kartu terakhir → Pagination = `18px`**, **Pagination → FAB = `10px`**, **FAB → Bottom Nav = `10px`**).

- **`1.4.11` *(Rilis Stabil Aktif `versionCode = 104115`)***: Memindahkan **Pagination Pill No. 3** menjadi **statis (in-flow)** tepat setelah kartu doa terakhir (`position: static; margin-top: 20px; margin-bottom: 8px;`) agar tidak menutupi teks kartu saat di-scroll, menghapus dock fixed & *scrim fade* tinggi, serta membiarkan hanya tombol **Titip Doa** tetap `position: fixed` di pojok kanan bawah (`right: 16px; bottom: calc(88px + env(safe-area-inset-bottom, 0px)); z-index: 40; box-shadow: 0 8px 20px rgba(0,0,0,0.28)`).

> Rincian perubahan lengkap per versi tercatat di [CHANGELOG.md](../CHANGELOG.md).
