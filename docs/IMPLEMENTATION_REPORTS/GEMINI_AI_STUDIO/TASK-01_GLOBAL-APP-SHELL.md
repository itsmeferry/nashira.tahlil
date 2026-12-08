# TASK-01: Global App Shell & Primary Navigation — Implementation Report

- **Task ID**: `TASK-01`
- **Task Name**: Global App Shell & Primary Navigation (NASHIRA v2.0 — Final Reconciliation: Approved Navigation Baseline Integration)
- **Implementation Date**: 2026-12-03
- **Audit Revision Dates**: 2026-12-04 (Revision 01, Revision 02, Final Reconciliation v6)
- **Target Repository**: `https://github.com/itsmeferry/nashira.tahlil`
- **Target Documentation Branch**: `docs/master-knowledge-base-consolidation` *(tersimpan di workspace Gemini AI Studio; tidak di-commit/push karena workspace non-git dan tanpa koneksi GitHub terotorisasi)*
- **Final Implementation Status**: **`OWNER APPROVED — SUPERSESSION CONSOLIDATION IN MASTER-BUILDER_FINAL-AUDIT-REPORT.md`**
- **Owner Approval Status**: `OWNER APPROVED` *(Disetujui Pemilik pada 2026-12-04 sebagai baseline penerapan global Master Builder)*

---

## 1. Task ID dan Nama Task

**TASK-01 — Global App Shell & Primary Navigation (NASHIRA v2.0 — Final Reconciliation: Approved Navigation Baseline Integration)**

---

## 2. Tanggal Implementasi & Revisi

- **Implementasi Awal & Pemeriksaan Pertama**: 2026-12-03
- **Migrasi Laporan ke Governance Repo**: 2026-12-04
- **Revision 01 (Audit Fixes: Tablet Breakpoint, Foldable Geometry, Code Quality)**: 2026-12-04
- **Revision 02 (Adaptive Global App Shell + Rounded Navigation UI)**: 2026-12-04
- **Final Reconciliation v6 (Approved 5-Destination Navigation Baseline Integration & Preservation of Existing Features)**: 2026-12-04

---

## 3. Tujuan dan Ruang Lingkup

### Tujuan
Menyelaraskan Global App Shell yang telah disetujui desainnya (**5 destinasi utama: `Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun`**) dengan seluruh fitur NASHIRA yang sudah tersedia pada workspace aktif sehingga tidak ada fitur v1 yang terhapus, terputus, atau tersembunyi di balik placeholder kosong.

### Ruang Lingkup & Batasan
- **5 Global Navigation Destinations (Tetap)**: `1. Beranda`, `2. Bacaan`, `3. Ibadah`, `4. Komunitas`, `5. Akun`. Menu lama `Jadwal`, `Petugas`, dan `Lainnya` **tidak** dipertahankan sebagai global navigation destination.
- **Pelestarian Fitur Lama Tanpa Membuat Layar Fiktif**:
  - `Beranda` -> `BerandaView` (tetap sesuai baseline HOME-01, tanpa implementasi ulang fitur HOME-01 baru).
  - `Bacaan` -> `BacaanHub` (`ContinuousReader`, `ShalawatView`, panduan 4 peran MC/Yasin/Tahlil/Doa, preferensi bacaan/qari, dan markah) + mode layar penuh `AppShell hideChrome`.
  - `Ibadah` -> `IbadahHub` (komposisi komponen yang sudah ada: `usePrayerTracker`, `PrayerCountdownTicker`, jadwal Kemenag RI 5 waktu, `RegionPickerModal`, dan `PrayerReminderPanel` tanpa memalsukan lokasi default ketika belum dikonfigurasi).
  - `Komunitas` -> `KomunitasHub` (**Workspace Selector** ditempatkan khusus di dalam `Komunitas`, bukan global nav, beserta akses penuh ke `JadwalView` (`Jadwal Tahlil`), `PetugasView` (`Petugas & Rotasi`), dan pintasan kontekstual ke `Panduan Bacaan 4 Peran`).
  - `Akun` -> `LainnyaView` (Pengingat Sholat, 9 palet Material You + tema Terang/Gelap/Sistem, 12 bahasa aktif, JSON Backup/Restore `BackupArchive` v1, pembaruan APK, dan Tentang Aplikasi).
  - Global Top Bar Actions -> `NotificationCenterModal` (badge jumlah belum dibaca) dan toggle Terang/Gelap, serta `ApkUpdateModal` & sistem back navigation bertahap (`TopAppBar` back + `__nashiraOnNativeBack` / Capacitor `backButton`).
- **Adaptive Shell (Dipertahankan Penuh)**:
  - **Phone (`< 600px`)**: Floating rounded capsule Bottom Navigation Bar (`rounded-full`, 5 destinasi, safe-area inset).
  - **Tablet (`600px–1023px` & touch tablet `>= 1024px`)**: Rounded container Adaptive Navigation Rail (`96px`, `rounded-[28px]`).
  - **Foldable**: Adaptive layout berdasarkan postur dan segmen layar (`NavigationRail`, dual-pane split, tabletop split).
  - **Desktop Web (`>= 1024px` non-tablet/non-foldable)**: Rounded container Persistent Sidebar (`276px`, `rounded-[28px]`).
- **Di luar scope (tidak disentuh)**: Pembuatan halaman fitur baru, perubahan backend/database/autentikasi/API/deployment, migrasi framework, atau GitHub push.

---

## 4. Ringkasan Perubahan (Final Reconciliation v6)

1. **`src/components/shell/AppShell.tsx`**
   - Menambahkan prop opsional `hideChrome?: boolean` agar mode baca layar penuh (`fullscreen`) di `BacaanHub` menyembunyikan sidebar/rail/bottom bar/top bar secara bersih.

2. **`src/data/i18n.ts`**
   - Menambahkan key lokalisasi `ibadah`, `komunitas`, dan `akun` pada `AppStrings['nav']`, `ID_STRINGS.nav`, dan `EN_STRINGS.nav` (diwarisi 12 bahasa via `mergeStrings`), sambil tetap mempertahankan `jadwal`, `petugas`, dan `settings` agar `LainnyaView.tsx` serta test regresi v1 tetap lulus.

3. **`src/services/appStorageService.ts` *(Baru)***
   - Menyediakan lapisan persistensi lokal terstruktur untuk bahasa (`nashira.language.v1`), preferensi bacaan (`nashira.reading.prefs.v1`), indeks bacaan (`nashira.reading.indices.v1`), markah (`HOME_BOOKMARKS_KEY`), riwayat/progres bacaan (`persistReadingProgressUpdate`), ruang komunitas & `Workspace Selector` (`nashira.community.workspaces.v1`, `nashira.community.officers.v1`, `nashira.community.schedules.v1`, `nashira.community.queues.v1`, `nashira.community.history.v1`, `syncCommunitySummaryStorage`), `buildSampleCommunityData()` (hanya opt-in eksplisit), status notifikasi (`NOTIF_READ_IDS_KEY`, `NOTIF_CLEARED_IDS_KEY`), dan `buildBackupArchivePayload()`.
   - Menjaga kondisi awal bersih tetap kosong (`officers = []`, `schedules = []`, `bookmarks = []`, `lastReading = null`) tanpa menyuntikkan dummy `PREVIEW_*` secara otomatis.

4. **`src/features/worship/IbadahHub.tsx` *(Baru)***
   - Mengomposisikan fitur ibadah yang sudah ada (`PrayerCountdownTicker`, jadwal 5 waktu Kemenag RI, status lokasi autentik/GPS-ditolak, `RegionPickerModal`, `PrayerReminderPanel`, serta pintasan ke `Bacaan`) dalam dua tab terpadu: **Jadwal Sholat** dan **Pengingat & Adzan**.

5. **`src/features/community/KomunitasHub.tsx` *(Baru)***
   - Menempatkan **Workspace Selector** secara ketat di dalam menu `Komunitas` (buat ruang majelis, pilih ruang aktif, serta tombol opt-in `"Muat Contoh Majelis RT 17"`).
   - Menyatukan `JadwalView` (**Jadwal Tahlil**) dan `PetugasView` (**Petugas & Rotasi**) dengan sub-navigasi pill dan pintasan kontekstual ke **Panduan Bacaan 4 Peran**.

6. **`src/hooks/usePrayerTracker.ts`**
   - Menambahkan sinkronisasi ringan berbasis custom event browser (`nashira-prayer-state-sync`) agar perubahan wilayah maupun pengaturan pengingat antara `BerandaView` dan `IbadahHub`/`LainnyaView`/`NotificationCenterModal` langsung sinkron tanpa menyentuh `BerandaView.tsx`.

7. **`src/App.tsx`**
   - Mengganti `NeutralPagePlaceholder` pada rute `bacaan`, `ibadah`, `komunitas`, dan `akun` dengan `BacaanHub`, `IbadahHub`, `KomunitasHub`, dan `LainnyaView`.
   - Menghapus `useEffect` yang memaksa palet selalu kembali ke `'nashira-green'` agar pemilih 9 palet tema Material You di `LainnyaView` berfungsi normal (default awal tetap `'nashira-green'` dari `themeEngine.ts`).
   - Memetakan callback `onNavigateRoute` dari `BerandaView` dan aksi `NotificationCenterModal` (`prayer-modal`, `jadwal-tab`, `event-detail`, `resume-reading`, `bookmarks`, `apk-update`) ke 5 destinasi resmi dan sub-halamannya.
   - Menghubungkan `NotificationCenterModal`, `ApkUpdateModal`, export/import JSON `BackupArchive` v1, serta back navigation bertahap (modal -> fullscreen -> nested subview -> Beranda -> double-back exit).

8. **`tests/shell.test.ts` & `tests/homeDashboard.test.ts`**
   - Memperbarui assertion integrasi `App.tsx` untuk memverifikasi kelima destinasi resmi (`BerandaView`, `BacaanHub`, `IbadahHub`, `KomunitasHub`, `LainnyaView`, `NotificationCenterModal`), ketiadaan `NashiraShell` pada `App.tsx`, lokasi `Workspace Selector` di dalam `KomunitasHub`, dan pelestarian `JadwalView`, `PetugasView`, `PrayerCountdownTicker`, `PrayerReminderPanel`, serta `RegionPickerModal`.

---

## 5. Daftar File Aktual (Dibuat & Diubah pada Final Reconciliation v6)

### File Baru & File yang Diubah

| No | Path File | Status pada v6 | Fungsi |
|---|---|---|---|
| 1 | `src/components/shell/AppShell.tsx` | Diubah | Menambahkan prop `hideChrome` untuk mendukung reader layar penuh `BacaanHub`. |
| 2 | `src/data/i18n.ts` | Diubah | Menambahkan `nav.ibadah`, `nav.komunitas`, dan `nav.akun` pada kontrak `AppStrings` & 12 bahasa. |
| 3 | `src/services/appStorageService.ts` | Baru | Persistensi lokal preferensi bacaan, markah, ruang majelis (`Workspace Selector`), jadwal/petugas, notifikasi, dan `BackupArchive`. |
| 4 | `src/features/worship/IbadahHub.tsx` | Baru | Komposisi halaman `Ibadah` (jadwal Kemenag RI, lokasi GPS/manual, hitung mundur, & `PrayerReminderPanel`). |
| 5 | `src/features/community/KomunitasHub.tsx` | Baru | Komposisi halaman `Komunitas` (Workspace Selector + `JadwalView` + `PetugasView` + pintasan 4 peran). |
| 6 | `src/hooks/usePrayerTracker.ts` | Diubah | Sinkronisasi status lokasi & pengingat antar-komponen melalui event `nashira-prayer-state-sync`. |
| 7 | `src/App.tsx` | Diubah | Integrasi penuh 5 destinasi shell, `NotificationCenterModal`, `ApkUpdateModal`, backup/restore, tema 9 palet, & back navigation bertahap. |
| 8 | `tests/shell.test.ts` | Diubah | Assertion untuk 5 destinasi terpadu, Workspace Selector di `KomunitasHub`, & pelestarian komponen v1. |
| 9 | `tests/homeDashboard.test.ts` | Diubah | Pembaruan assertion integrasi `App.tsx` dengan `BerandaView` & destinasi tujuan. |

### File Baseline yang Dipertahankan (Tetap)
- `src/components/shell/navigationConfig.ts`, `BottomNavigationBar.tsx`, `NavigationRail.tsx`, `NavigationSidebar.tsx`, `TopAppBar.tsx`, `useAdaptiveLayout.ts`, `NeutralPagePlaceholder.tsx`, `index.ts`
- `src/features/dashboard/BerandaView.tsx`, `src/features/reading/BacaanHub.tsx`, `src/features/schedule/JadwalView.tsx`, `src/features/officers/PetugasView.tsx`, `src/features/settings/LainnyaView.tsx`
- `index.html`, `src/index.css`
- `src/components/NashiraShell.tsx` *(tidak diimpor/dipakai oleh `src/App.tsx`; dibiarkan di repositori tanpa penghapusan paksa agar tidak mengganggu referensi lama).*

### File Dokumentasi
- `docs/IMPLEMENTATION_REPORTS/GEMINI_AI_STUDIO/README.md` (diperbarui)
- `docs/IMPLEMENTATION_REPORTS/GEMINI_AI_STUDIO/TASK-01_GLOBAL-APP-SHELL.md` (diperbarui)

---

## 6. Klasifikasi Status & Acceptance Criteria

| Kriteria | Status | Bukti |
|---|---|---|
| Tepat 5 destinasi global (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun`) tanpa `Jadwal`/`Petugas`/`Lainnya` di global nav | **VERIFIED** | Unit test #28 + Playwright desktop & phone mengonfirmasi tepat 5 item nav (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun`) dan penghapusan import `NashiraShell`. |
| Seluruh fitur v1 tetap dapat diakses (`BacaanHub`, `JadwalView`, `PetugasView`, `LainnyaView`, `PrayerReminderPanel`, `NotificationCenterModal`) | **VERIFIED** | Unit test #30 + Playwright interaksi langsung membuka Surat Yasin reader, Ibadah (Kota Bandung + Pengingat & Adzan), Komunitas (Workspace Selector + Contoh RT 17 + Jadwal + Petugas & Rotasi), Akun (Settings Light/Dark), & NotificationCenterModal. |
| Workspace Selector berada di dalam `Komunitas`, bukan global nav | **VERIFIED** | Unit test #28 (`isPrimaryNavId('workspace') === false`) + test #30 (`data-komunitas-workspace-selector` pada `KomunitasHub`) + inspeksi screenshot Playwright Desktop/Tablet/Phone. |
| Adaptive Shell: Phone (`bottom-bar` capsule), Tablet `768/1024` (`rail`), Desktop `1440` (`sidebar`), Light & Dark Mode | **VERIFIED** | Unit test #29 + Playwright CDP & viewport checks (`390x844` -> `phone`/`bottom-bar`, `768x1024` & `1024x768` -> `tablet`/`rail`, `1440x900` -> `desktop`/`sidebar`, semua `overflow: false`). |
| Kejujuran empty-state & sinkronisasi data user nyata dengan `BerandaView` | **VERIFIED** | Unit test #14–#15 + screenshot Playwright awal menampilkan status kosong bersih sebelum aksi pengguna; setelah memilih Kota Bandung & memuat RT 17, `NotificationCenterModal` dan `Komunitas` langsung memantulkan data aktual tersebut. |
| Foldable dual-segment hardware CSS/JS & Mobile keyboard virtual fisik | **PARTIAL** | Logika dan geometri dual-pane / tabletop diuji pada unit test #29; emulasi `Emulation.setDisplayFeatureOverride` tidak tersedia di binary HeadlessChrome kontainer ini (**NOT RUN / NOT VERIFIED** di browser fisik). |

---

## 7. Build, Type Checking, Lint, Test & Visual Verification (Aktual)

### A. Hasil Perintah Kualitas (Dijalankan Setelah Perubahan Terakhir)

| Pemeriksaan | Perintah Aktual | Status | Exit Code | Output Aktual |
|---|---|---|---|---|
| **Build** | `compile_applet` (`vite build`) | **VERIFIED (PASS)** | `0` | `Build succeeded - the applet is compiled` |
| **Type Checking** *(skrip `lint` di `package.json`)* | `lint_applet` (`tsc --noEmit`) | **VERIFIED (PASS)** | `0` | `Linting completed successfully` (`$ tsc --noEmit`, 0 errors) |
| **ESLint** | *(tidak terpasang di proyek)* | **NOT RUN / NOT SUPPORTED** | — | `eslint` tidak terpasang di `package.json`; skrip `lint` menjalankan `tsc --noEmit`. |
| **Unit Tests** | `npm test` (`tsx --test tests/*.test.ts`) | **VERIFIED (PASS)** | `0` | `TAP version 13` — `tests 30`, `suites 0`, `pass 30`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`, `duration_ms 4053.273933`. |

### B. Hasil Visual Verification Aktual (Headless Chromium via `playwright-cli`)

Pengujian dijalankan terhadap dev server `http://localhost:3000/` setelah `restart_dev_server`:
1. **Desktop `1440x900` (Light & Dark Mode)**: `mode: "sidebar"`, `cat: "desktop"`, `overflow: false`, tepat 5 menu nav (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun`).
2. **Alur Interaktif Seluruh 5 Destinasi**:
   - **Beranda -> Bacaan -> Surat Yasin**: daftar panduan & reader Yasin tampil lengkap (`Arab`, `Latin`, `Terjemah`, `Catatan`, navigasi ayat).
   - **Ibadah -> Pilih Lokasi Manual (Kota Bandung WIB) -> Pengingat & Adzan**: hitung mundur Maghrib `17:57 WIB` + 5 waktu sholat Kemenag + `PrayerReminderPanel` tampil tanpa error.
   - **Komunitas (Empty -> Muat Contoh Majelis RT 17 -> Jadwal Tahlil -> Petugas & Rotasi)**: Workspace Selector di atas `KomunitasHub`, kalender Desember 2026 & daftar petugas terhubung penuh.
   - **Akun (Light & Dark Mode)**: seluruh 6 kartu Settings (Pengingat Sholat, 9 Palet Tema, Preferensi Bacaan & Audio, 12 Bahasa, Cadangan & Pulihkan JSON, Tentang Aplikasi) terhubung penuh.
   - **Notification Center Modal**: header jam/unread badge, kartu suasana Asar (`Kota Bandung · 17:57 WIB`), jadwal `Tahlil Rutin`, & `Lanjutkan Surat Yasin`.
3. **Tablet `768x1024` & `1024x768` (CDP touch + `pointer: coarse`, `hover: none`)**: kedua ukuran konsisten menjaga `mode: "rail"`, `cat: "tablet"`, `overflow: false` pada rounded Navigation Rail.
4. **Phone `390x844` Dark Mode**: `mode: "bottom-bar"`, `cat: "phone"`, `overflow: false`, floating rounded capsule dock dengan indikator aktif emerald & Workspace Selector di dalam `Komunitas`.
5. **Console Errors**: Zero React/JS runtime errors pada console Playwright (`console-*.log` hanya mencatat info React DevTools dan koneksi ulang Vite HMR saat `restart_dev_server`).

---

## 8. Bukti dan Referensi File

- `src/App.tsx`
- `src/components/shell/AppShell.tsx`
- `src/features/worship/IbadahHub.tsx`
- `src/features/community/KomunitasHub.tsx`
- `src/services/appStorageService.ts`
- `src/hooks/usePrayerTracker.ts`
- `src/data/i18n.ts`
- `tests/shell.test.ts` (30 total subtests across `tests/*.test.ts`)
- `tests/homeDashboard.test.ts`

---

## 9. Known Issues Tersisa

1. **Sinkronisasi data lintas tab `BerandaView` vs `Komunitas`/`Bacaan`**: `BerandaView` membaca snapshot aktual `localStorage` ketika tab `Beranda` dibuka/di-remount (`key={activeNav}`), sedangkan `usePrayerTracker` juga tersinkron real-time melalui event `nashira-prayer-state-sync`.
2. **`src/components/NashiraShell.tsx` masih ada sebagai file arsip v1**: Tidak lagi diimpor `src/App.tsx`, dipertahankan di workspace untuk menjaga agar tidak menghapus modul lama secara sepihak.
3. **Heading internal `LainnyaView.tsx`**: Masih menggunakan label `"Settings"` (`t.settings.title`) di dalam halaman destinasi `Akun` agar kompatibel dengan string lokalisasi 12 bahasa v1 yang ada.

---

## 10. Limitations

1. **Emulator Dual-Segment Hardware Hinge di HeadlessChrome**: `Emulation.setDisplayFeatureOverride` tidak tersedia pada binary HeadlessChrome sandbox ini.
2. **ESLint Tidak Terpasang**: Skrip `lint` menjalankan TypeScript compiler `tsc --noEmit`.
3. **Workspace Non-Git & Tanpa Push GitHub**: Workspace `/app/applet` tidak memiliki `.git` maupun token/koneksi GitHub untuk commit atau push.

---

## 11. Final Implementation Status

**`OWNER APPROVED` — Lihat konsolidasi global di [`MASTER-BUILDER_FINAL-AUDIT-REPORT.md`](./MASTER-BUILDER_FINAL-AUDIT-REPORT.md).**

---

## Revision History

| Tanggal | Revisi | Ringkasan Perubahan |
|---|---|---|
| 2026-12-03 | v1 | Implementasi awal Global App Shell Task 01, `npm run build`/`lint`/`test`, dan laporan bukti awal. |
| 2026-12-04 | v2 | Migrasi laporan ke `docs/IMPLEMENTATION_REPORTS/GEMINI_AI_STUDIO/TASK-01_GLOBAL-APP-SHELL.md` (11 bagian wajib). |
| 2026-12-04 | v3 | Penyelarasan laporan lengkap (rincian 13 file, 26/26 subtest, status terpisah) sebelum audit ChatGPT. |
| 2026-12-04 | v4 | Eksekusi Revision 01–05 pasca audit ChatGPT (`NEEDS REVISION`): klasifikasi Tablet `1024px`/`1280px`, deteksi Desktop vs `devicePosture='continuous'`, dual-pane & tabletop split bebas-engsel, perbaikan footer/exit toast, unit test kasus baru, dan verifikasi Playwright Chromium. |
| 2026-12-04 | v5 | Eksekusi Revision 02 (**Adaptive Global App Shell + Rounded Navigation UI**): floating rounded capsule bottom bar, rounded container Navigation Rail (`96px`) & Persistent Sidebar (`276px`), glowing mint active indicator, penyesuaian clearance bottom & toast, pembaruan `tests/shell.test.ts`, verifikasi build/type-check/test (`26/26`) & inspeksi screenshot Playwright. |
| 2026-12-04 | v6 | **Final Reconciliation — Approved Navigation Baseline Integration**: Menyatukan 5 destinasi shell (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun`) dengan seluruh fitur v1 (`BacaanHub`, `IbadahHub` + `PrayerReminderPanel`, `KomunitasHub` + Workspace Selector + `JadwalView` + `PetugasView`, `LainnyaView`, `NotificationCenterModal`, `ApkUpdateModal`, & backup JSON), menghapus override palet `'nashira-green'`, memperbarui `tests/shell.test.ts` & `tests/homeDashboard.test.ts` (`30/30` pass), dan memverifikasi visual via Playwright CLI (`390px`, `768px`, `1024px`, `1440px`, Light & Dark Mode). |
| 2026-12-05 | v7 | Ditandai **`OWNER APPROVED`** atas instruksi langsung Owner sebagai baseline penerapan utuh Master Builder (`MASTER-BUILDER_FINAL-AUDIT-REPORT.md`). |
