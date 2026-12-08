# TASK-02: HOME-01 Existing Dashboard Refinement — Implementation Report

- **Task ID**: `TASK-02`
- **Task Name**: `HOME-01: Existing Dashboard Refinement` (`Beranda Dashboard` — NASHIRA v2.0)
- **Implementation Date**: 2026-12-04
- **Target Repository**: `https://github.com/itsmeferry/nashira.tahlil`
- **Target Documentation Branch**: `docs/master-knowledge-base-consolidation` *(tersimpan di workspace Gemini AI Studio; tidak di-commit/push karena workspace non-git dan tanpa koneksi GitHub terotorisasi)*
- **Final Implementation Status**: **`OWNER APPROVED — CONSOLIDATED INTO MASTER-BUILDER_FINAL-AUDIT-REPORT.md`**
- **Owner Approval Status**: `OWNER APPROVED` *(Disetujui Pemilik pada 2026-12-04 sebagai baseline penerapan global Master Builder)*

---

## 1. Task Identity

- **Task ID**: `TASK-02`
- **Topic**: `HOME-01: Existing Dashboard Refinement`
- **Baseline Decisions**: `UX-04` (hirarki 5 bagian utama Dashboard) & `UX-11` (integritas data asli vs mode pratinjau demo terpisah), berjalan di atas **TASK-01 Global App Shell & Primary Navigation** yang telah disetujui Owner (`src/components/shell/*`).

---

## 2. Source Baseline

Pemeriksaan langsung pada workspace aktif sebelum refinement:

| File Baseline | Kondisi di Workspace & Peran |
|---|---|
| `src/features/dashboard/BerandaView.tsx` | Dashboard v1 existing yang memiliki Welcome Hero, Calendar strip, Prayer Schedule, Continue Reading, 8 kartu Menu Bacaan & Fitur Utama, Roadmap Modal (`Coming Soon`), dan Community/Schedule cards — menjadi komponen utama yang disempurnakan (tidak membangun ulang dari nol). |
| `src/App.tsx` | Sudah memuat Global App Shell TASK-01 (`AppShell`, 5 destinasi: `Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun`, `NeutralPagePlaceholder`). Diubah hanya untuk memasang `<BerandaView />` pada rute `beranda` dan mempertahankan 4 rute lainnya netral. |
| `src/components/NashiraShell.tsx` | Shell v1 (bottom dock `NavTab`: `beranda`, `jadwal`, `bacaan`, `petugas`, `lainnya`); dipertahankan utuh di file sebagai referensi kompatibilitas tanpa digunakan di `App.tsx` v2. |
| `src/data/previewMockData.ts` | Sumber data demonstrasi (`PREVIEW_OFFICERS`, `PREVIEW_SCHEDULES`, `PREVIEW_ACTIVITY_HISTORY`, `PREVIEW_ROTATION_QUEUES`, `PREVIEW_INITIAL_BOOKMARKS`, `PREVIEW_INITIAL_PROGRESS`); dipastikan **tidak** dimuat otomatis sebagai data pengguna. |
| `src/services/prayerTimesService.ts` | Engine perhitungan salat standar Kemenag RI (`adhan` — Subuh 20°, Isya 18°, Ashar Syafi'i, ihtiyati +2 menit, `WIB`/`WITA`/`WIT`). Dipertahankan tanpa engine baru; ditambah parser wilayah eksplisit (`parseExplicitSavedRegionSelection`) dan `clearSavedRegionSelection`. |
| `src/hooks/usePrayerTracker.ts` | Hook pelacak salat & pengingat existing; disempurnakan untuk membedakan lokasi terkonfigurasi vs belum disetel (`hasConfiguredLocation`), status izin lokasi (`locationPermission`), mode luring (`isOnline`), error storage (`regionStorageError`), serta penjagaan agar pengingat tidak tersinkronisasi untuk lokasi fallback sebelum pengguna memilih wilayah. |
| `src/components/EmptyAndErrorState.tsx` | Komponen empty/error state existing; direuse pada `BerandaView.tsx`. |

---

## 3. Existing Dashboard Audit (`BerandaView.tsx`)

Audit terhadap komponen dan perilaku `BerandaView.tsx` sebelumnya:

1. **Hirarki Section Belum Sesuai `UX-04`**:
   - Sebelumnya urutan v1: `Welcome Hero` -> `Date Strip` -> `Prayer Schedule` -> `Continue Reading` -> `Menu Bacaan` -> `Kegiatan Berikutnya & Akses Pengurus`.
   - Diperbaiki mengikuti urutan wajib `UX-04`: `1. Continue Reading` -> `2. Quick Access` -> `3. Prayer Schedule` -> `4. My Community` -> `5. Recent Activity`, dengan `Welcome Hero` + `Calendar Strip` (termasuk Pasaran Jawa & Hijriah) dipertahankan ringkas di atas tanpa mengganggu urutan utama.
2. **Hardcoded Fallback pada `Continue Reading` & Potensi Data Fiktif**:
   - Baris `455` lama pada `BerandaView.tsx` menampilkan fallback hardcoded `"Surat Yasin — Ayat 1"` ketika `lastReading === null`, sehingga tampak seolah-olah pengguna pernah membaca.
   - Diperbaiki menjadi validasi posisi bacaan aktual (`readActualDashboardSnapshot`) dan **Empty State** jujur ("Belum Ada Riwayat Bacaan") jika belum ada data tersimpan.
3. **Asumsi Lokasi Salat Jakarta Saat Belum Disetel**:
   - `usePrayerTracker()` lama memanggil `loadSavedRegionSelection()` yang otomatis mengembalikan `DEFAULT_INDONESIA_REGION` (Jakarta Pusat) walau `REGION_STORAGE_KEY` kosong.
   - Diperbaiki menggunakan `hasConfiguredLocation`: jika pengguna belum memilih wilayah atau memberi izin GPS, kartu `Jadwal Salat` menampilkan **Setup State / Permission Denied State** tanpa waktu salat asumsi.
4. **Ketidaksesuaian Rute Navigasi v1 -> v2**:
   - `BerandaView.tsx` lama memakai tipe tab v1 `'jadwal' | 'bacaan' | 'petugas' | 'lainnya'`.
   - Diselaraskan ke 5 destinasi resmi TASK-01 (`'beranda' | 'bacaan' | 'ibadah' | 'komunitas' | 'akun'`) tanpa mengubah `navigationConfig.ts` ataupun `AppShell`.
5. **Komponen Duplikat Dibersihkan**:
   - File scratch sebelumnya (`src/features/dashboard/HomeDashboard.tsx` dan `src/features/dashboard/useHomeDashboard.ts`) dihapus agar hanya ada **satu** implementasi Dashboard resmi (`BerandaView.tsx`) dan **satu** hook jadwal salat (`usePrayerTracker.ts`).
6. **Quick Access & Coming Soon**:
   - Seluruh 8 kartu existing pada `BerandaView.tsx` dipertahankan & dihubungkan ke rute nyata (`Yasin`, `Tahlil`, `Pembawa Acara (MC)`, `Doa Penutup`, `Shalawat`, `Penanda Ayat & Fasal`) atau modal roadmap `Coming Soon` (`Maulid & Ratib`, `Ruang Ilmu` dengan badge `Segera Hadir`).

---

## 4. Changes Implemented

| No | File | Status | Ringkasan Perubahan |
|---|---|---|---|
| 1 | `src/features/dashboard/BerandaView.tsx` | Diubah (Refined) | Penataan ulang ke hirarki UX-04 (`Continue Reading -> Quick Access -> Prayer Schedule -> My Community -> Recent Activity`), Welcome Hero + Date Strip pendukung + toggle `Pratinjau Demo`, empty/error/offline/permission-denied/success states, reuse `usePrayerTracker`, `PrayerCountdownTicker`, `RegionPickerModal`, `PrayerReminderModal`, `EmptyAndErrorState`, dan `RoadmapPreviewModal`. |
| 2 | `src/features/dashboard/homeDashboardService.ts` | Diubah (Refactored) | Pembersihan sebagai modul data integrity (`readActualDashboardSnapshot`) & generator pratinjau terisolasi baca-saja (`buildDemoDashboardSnapshot`). |
| 3 | `src/services/prayerTimesService.ts` | Diubah | Menambahkan `parseExplicitSavedRegionSelection` dan `clearSavedRegionSelection` tanpa merusak fungsi `loadSavedRegionSelection` yang ada. |
| 4 | `src/hooks/usePrayerTracker.ts` | Diubah | Menambahkan `hasConfiguredLocation`, `regionStorageError`, `locationPermission`, `isOnline`, `resetConfiguredLocation`, `reloadRegionFromStorage`, serta guard agar reminder/adzan tidak dijadwalkan sebelum lokasi terkonfigurasi. |
| 5 | `src/App.tsx` | Diubah | Memasang `<BerandaView />` pada rute `beranda` di dalam `AppShell` TASK-01, menjaga 4 rute lain tetap `<NeutralPagePlaceholder />`. |
| 6 | `src/components/shell/NeutralPagePlaceholder.tsx` | Dipertahankan | Mempertahankan prop opsional `contextNote` agar klik pintasan dari Beranda memperlihatkan konteks pada placeholder `#bacaan`. |
| 7 | `src/features/dashboard/HomeDashboard.tsx` & `src/features/dashboard/useHomeDashboard.ts` | Dihapus | Menghapus duplikat implementasi baru agar refinement terpusat di `BerandaView.tsx` & `usePrayerTracker.ts`. |
| 8 | `tests/homeDashboard.test.ts` & `tests/shell.test.ts` | Diubah | Memperbarui unit test untuk menguji urutan UX-04 pada `BerandaView.tsx`, reuse komponen existing, audit data integrity (`PREVIEW_*` tidak bocor), isolasi baca-saja DEMO mode, serta batas scope `App.tsx`. |

---

## 5. Data Integrity Audit

Audit terhadap seluruh sumber demonstrasi (`src/data/previewMockData.ts` & fallback default):

| Sumber Data | Status Sebelumnya | Kondisi Setelah Refinement |
|---|---|---|
| `PREVIEW_SCHEDULES` | Potensi tampil sebagai jadwal kegiatan warga RT 17 | **TERISOLASI** — Tidak pernah dibaca pada mode aktual (`demoMode = false`). Hanya tampil jika pengguna mengaktifkan `Pratinjau Demo` secara eksplisit dengan label **`DEMO`**. |
| `PREVIEW_OFFICERS` | Potensi tampil sebagai jumlah petugas aktif warga | **TERISOLASI** — Tidak otomatis tampil; hanya dipakai pada pratinjau `DEMO` baca-saja. |
| `PREVIEW_ACTIVITY_HISTORY` | Riwayat fiktif RT 17 | **TERISOLASI** — Section `Aktivitas Terbaru` membedakan riwayat aktual (`nashira.activity.log.v1`), data `DEMO` bertanda badge **`DEMO`**, dan Empty State ("Belum Ada Aktivitas"). |
| `PREVIEW_INITIAL_BOOKMARKS` | 2 markah bawaan (`bmk_001`, `bmk_002`) | **TERISOLASI** — Kartu `Penanda Ayat & Fasal` menampilkan `0` ("Belum ada markah tersimpan di perangkat ini.") pada kondisi kosong aktual, dan hanya menampilkan `2` + badge **`DEMO`** saat Mode Demo aktif. |
| `PREVIEW_INITIAL_PROGRESS` | Progres awal 1 bagian per kategori | **TERISOLASI** — Tidak pernah ditulis ke `localStorage`; hanya tampil saat Mode Demo aktif. |
| Default `lastReading` | Hardcoded fallback `"Surat Yasin — Ayat 1"` di `BerandaView.tsx` | **DIHAPUS** — Diganti validasi `parseReadingResume`; jika belum pernah membaca, menampilkan Empty State ("Belum Ada Riwayat Bacaan"). |
| Default `REGION_STORAGE_KEY` | Fallback otomatis ke Jakarta Pusat saat storage kosong | **DIPERBAIKI** — `hasConfiguredLocation = false` menampilkan setup state ("Lokasi Jadwal Salat Belum Disetel") hingga pengguna memilih kota atau memberi izin GPS. |

Jaminan tambahan Mode Demo: `buildDemoDashboardSnapshot` hanya memetakan objek di memori dan **tidak pernah memanggil `localStorage.setItem`** serta **tidak mengubah data lokal pengguna** ketika Mode Demo dinyalakan lalu dimatikan kembali (`storageKeysAfterDemo === storageKeysBefore === 3` terverifikasi di Playwright + unit test #3).

---

## 6. Component Reuse

Komponen dan layanan existing yang berhasil digunakan kembali langsung di `BerandaView.tsx`:

- `src/hooks/usePrayerTracker.ts` (`usePrayerTracker`)
- `src/services/prayerTimesService.ts` (`calculateKemenagPrayerSchedule`, `createDefaultRegionSelection`, `PrayerKey`, `RegionSelection`)
- `src/components/PrayerCountdownTicker.tsx` (`PrayerCountdownTicker`)
- `src/components/RegionPickerModal.tsx` (`RegionPickerModal`)
- `src/components/PrayerReminderPanel.tsx` (`PrayerReminderModal`)
- `src/components/EmptyAndErrorState.tsx` (`EmptyAndErrorState`)
- `src/components/Android17Controls.tsx` (`Android17ProgressBar`)
- `src/data/i18n.ts` (`useAppStrings`)
- `src/data/previewMockData.ts` *(khusus read-only in-memory DEMO mode)*
- `src/components/shell/*` *(dipertahankan utuh sebagai shell global TASK-01)*

---

## 7. Responsive & Functional Verification (Actual Playwright Chromium)

Pengujian dijalankan terhadap dev server `http://localhost:3000/` setelah `restart_dev_server` (`errors: []` — nihil console/page error):

| Skenario / Viewport | Status | Hasil Aktual Terukur |
|---|---|---|
| **Initial Clean Load (`localStorage.clear()`, Desktop `1440x900`)** | **VERIFIED** | `sections: ["continue-reading","quick-access","prayer-schedule","my-community","recent-activity"]`, `hasHero: true`, `hasSetupPrompt: true`, `hasContinueEmpty: true`, `hasCommunityEmpty: true`, `hasActivityEmpty: true`, `leakedDemoText: false`, `storageKeysCount: 3`. |
| **Coming Soon Roadmap Modal (`Maulid & Ratib`)** | **VERIFIED** | Klik kartu membuka modal dialog dengan badge `Segera Hadir` dan dapat ditutup bersih. |
| **Mode Demo Toggle (`Pratinjau Demo` -> `Keluar Demo`)** | **VERIFIED** | `demoBannerVisible: true`, `demoBadgesCount: 7`, `showsDemoCommunity: true`, `storageKeysAfterDemo: 3` (nol penulisan `localStorage`), dan kembali ke empty state asli saat keluar demo. |
| **Manual Region (`Kota Makassar` · `WITA`) + `PrayerReminderModal`** | **VERIFIED** | `PrayerCountdownTicker` & 5 waktu salat menghitung zona `WITA` (`Menjelang Isya 19:22`, `Subuh 04:18`–`Isya 19:22`), tombol `Pengingat` membuka `PrayerReminderModal` existing (`reminderModalVisible: true`). |
| **Phone `360x780` Light Mode** | **VERIFIED** | `overflow: false`, `scrollW: 360`, `clientW: 360`, `quickClipped: []`, banner sukses & 8 kartu Akses Cepat (2x4) terbaca tanpa terpotong. |
| **Phone `390x844` Light Mode (Scroll Bottom & Safe Clearance)** | **VERIFIED** | `overflow: false`, clearance bersih antara kartu terbawah (`Aktivitas Terbaru`) dan floating rounded capsule bottom bar terukur **`20px`** (`clearancePx: 20`). |
| **Tablet Portrait `768x1024` Dark Mode (Touch Emulation)** | **VERIFIED** | `overflow: false`, `isDark: true`, Navigation Rail rounded tampil di sisi kiri, seluruh kartu & label `WITA` rapi. |
| **Tablet Landscape `1024x768` Light Mode (Touch Emulation)** | **VERIFIED** | `overflow: false`, `isDark: false`, Navigation Rail tetap dipertahankan (`sidebarVisible: false`) dan tidak berubah menjadi Desktop Sidebar. |
| **Navigasi Quick Access (`Surat Yasin` -> `#bacaan` & `Kembali`)** | **VERIFIED** | `afterQuickNav: { hash: "#bacaan", h1: "Bacaan", hasBack: true, contextNoteVisible: true }`, klik `Kembali` mengembalikan ke `#beranda` (`h1: "Beranda"`). |
| **Foldable Dual-Segment Hardware & Sensor GPS Fisik** | **NOT VERIFIED** | Kontainer headless Chromium tidak menyediakan sensor GPS hardware / dual-display hinge fisik (`Emulation.setDisplayFeatureOverride` tidak tersedia di binary HeadlessChrome). |

---

## 8. Build & Quality Check Evidence

Seluruh perintah dijalankan di `/app/applet` setelah perubahan kode terakhir:

| Pemeriksaan | Perintah Aktual | Status | Exit Code | Output Aktual |
|---|---|---|---|---|
| **Build** | `npm run build` (`vite build`) | **VERIFIED (PASS)** | `0` | `✓ built in 1.00s` (`dist/assets/index-bchVzur5.js` 227.57 kB, `dist/assets/vendor-react-CRZmO6-i.js` 404.37 kB); service worker `src/sw.ts` `✓ built in 62ms` (`precache 28 entries (2067.18 KiB)` -> `dist/sw.js`). Peringatan bawaan Vite PWA: `WARN inlineDynamicImports option is deprecated, please use codeSplitting: false instead.` |
| **Type Checking** | `npm run lint` (`tsc --noEmit`) | **VERIFIED (PASS)** | `0` | Exit code `0`, tidak ada error TypeScript. **Catatan:** skrip `npm run lint` pada `package.json` menjalankan **TypeScript type-checking (`tsc --noEmit`)**, bukan ESLint. |
| **ESLint** | *(tidak terpasang)* | **NOT RUN / NOT SUPPORTED** | — | `eslint` tidak tersedia di `dependencies` atau `devDependencies` proyek. |
| **Unit Tests** | `npm test` (`tsx --test tests/*.test.ts`) | **VERIFIED (PASS)** | `0` | `TAP version 13` — `tests 30`, `suites 0`, `pass 30`, `fail 0`, `cancelled 0`, `skipped 0`, `todo 0`, `duration_ms 3880.08`. |

---

## 9. Known Issues & Limitations

### Status Separation
- **IMPLEMENTED**: Penyempurnaan `BerandaView.tsx`, isolasi demo mode, pembaruan `prayerTimesService.ts` + `usePrayerTracker.ts`, penghapusan duplikasi `HomeDashboard.tsx`/`useHomeDashboard.ts`, integrasi ke `App.tsx`, dan unit test.
- **SELF-REPORTED**: Alur sukses deteksi koordinat GPS nyata (`navigator.geolocation.getCurrentPosition` + reverse geocoding Nominatim) ketika izin lokasi perangkat fisik diaktifkan.
- **VERIFIED**: Build Vite (`0`), TypeScript type-check `tsc --noEmit` (`0`), 30/30 unit test (`0`), serta inspeksi DOM & screenshot Playwright Chromium (`360px`, `390px`, `768px`, `1024px`, `1440px`, Light/Dark Mode, `Kota Makassar WITA`, Demo Mode isolation, Coming Soon modal, dan navigasi ke `#bacaan` + `Kembali`).
- **NOT VERIFIED**: Sensor GPS hardware Android/iOS nyata, notifikasi push native saat waktu adzan masuk di OS perangkat, dan hardware foldable dual-segment hinge fisik.

### Known Issues
1. **Peringatan build Vite PWA**: `WARN inlineDynamicImports option is deprecated, please use codeSplitting: false instead` saat build service worker `src/sw.ts` (di luar scope Task 02).
2. **Ketergantungan penulis data v2 dari Task berikutnya**: Karena `Bacaan`, `Ibadah`, `Komunitas`, dan `Akun` masih berupa `NeutralPagePlaceholder` (sesuai pembatasan Task 02), posisi bacaan aktual (`nashira.reading.position.v1`), ringkasan workspace komunitas (`nashira.community.summary.v1`), dan log aktivitas (`nashira.activity.log.v1`) belum ditulis otomatis oleh fitur lain, sehingga pada instalasi baru tampil sebagai empty state hingga task fitur terkait diimplementasikan.
3. **ESLint & Push GitHub**: ESLint tidak terpasang pada proyek (`npm run lint` = `tsc --noEmit`), dan workspace Gemini non-git tidak memiliki otorisasi push ke `https://github.com/itsmeferry/nashira.tahlil`.

---

## 10. Revision History

| Tanggal | Revisi | Ringkasan Perubahan |
|---|---|---|
| 2026-12-04 | v1 | Implementasi awal terpisah (`HomeDashboard.tsx`, `homeDashboardService.ts`, `useHomeDashboard.ts`). |
| 2026-12-04 | v2 | **Existing Dashboard Refinement**: menghapus file duplikat `HomeDashboard.tsx` & `useHomeDashboard.ts`; menyempurnakan `BerandaView.tsx` secara langsung mengikuti UX-04 & UX-11; mereuse `usePrayerTracker.ts`, `PrayerCountdownTicker.tsx`, `RegionPickerModal.tsx`, `PrayerReminderModal`, `EmptyAndErrorState.tsx`, dan `RoadmapPreviewModal`; memisahkan data aktual vs read-only `DEMO` mode dari `previewMockData.ts`; memperbaiki setup state lokasi salat & fallback `lastReading`; verifikasi build/type-check/`30/30` tests & Playwright Chromium (`360px`, `390px`, `768px`, `1024px`, `1440px` Light/Dark). |
| 2026-12-05 | v3 | Ditandai **`OWNER APPROVED`** atas instruksi langsung Owner sebagai baseline penerapan utuh Master Builder (`MASTER-BUILDER_FINAL-AUDIT-REPORT.md`). |

---

**Final Status**: **`OWNER APPROVED — CONSOLIDATED INTO MASTER-BUILDER_FINAL-AUDIT-REPORT.md`**
