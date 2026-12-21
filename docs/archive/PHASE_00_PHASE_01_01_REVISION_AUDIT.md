# NASHIRA — Phase 00 + Phase 01.00–01.01 Revision Audit

- **Application Name**: NASHIRA
- **Application ID**: `id.nashira.tahlil.fsw`
- **Audited Version**: `0.0.1-beta`
- **Milestone Under Audit**: `Phase 00 (Foundation & Governance) + Phase 01 Preparation (01.00–01.01)`
- **Current Milestone Status**: `READY_FOR_AUDIT` *(Not approved; unchanged by this audit)*
- **Audit Date**: 2026-12-01

---

## 1. Executive Summary

Audit independen dilakukan terhadap dokumentasi, kontrak skema bersama, implementasi sistem desain, status pratinjau langsung (*live preview*), serta hasil kompilasi dan validasi pada ruang kerja NASHIRA. Fondasi dokumentasi Fase 00, kontrak skema JSON/TypeScript lintas platform, dan sistem token warna Material 3 (4 palet × Light/Dark/System) telah dibangun secara rapi tanpa melompat ke Fase 02 maupun mengarang teks ibadah produksi.

Namun, audit menemukan beberapa ketidaksinkronan dan celah nyata yang perlu diperbaiki sebelum gerbang **Phase 00 + Phase 01.00–01.01** disetujui:
1. Header pratinjau langsung di `src/App.tsx` masih mengunci warna gelap `#10251F` (*Nashira Green*) dan `#FFFFFF` secara hardcoded alih-alih mengikuti token `var(--nashira-surface)` saat palet lain aktif.
2. `docs/DESIGN_SYSTEM.md` mencatat warna utama terang *Krem Hangat* sebagai `#92704C`, sedangkan implementasi aktual di `shared/design-tokens/tokens.json` dan `src/styles/tokens.css` menggunakan `#7C5B3A` (demi kontras WCAG AA `6.15:1`).
3. `docs/DECISIONS.md` belum mencantumkan kolom pemilik (*owner*) dan dampak per fase (`Phase 01` vs `Phase 02–07`) untuk `OPEN-001` hingga `OPEN-010`.
4. Terdapat celah pada skema domain (`readingProgress`, entitas eksplisit `ActivityHistory`, serta token elevasi tonal) dan belum ada satu pun unit test / validasi skema otomatis.
5. Interaksi DOM pada peramban (*browser runtime*) serta sumber repositori eksternal `WargaKITA-17` dan `nashira.tahlil` tidak dapat diuji/diinspeksi langsung dari lingkungan sandbox ini.

**Rekomendasi Akhir**: **`REQUEST_REVISION`**

---

## 2. Files Inspected

Seluruh berkas berikut dibaca dan diperiksa langsung di ruang kerja (tanpa modifikasi sumber apa pun selama audit):

- **Konfigurasi & Akar Proyek**: `package.json`, `metadata.json`, `index.html`, `vite.config.ts`, `tsconfig.json`, `README.md`, `CHANGELOG.md`
- **Dokumentasi (`docs/`)**: `docs/MASTER_BUILD.md`, `docs/PRODUCT_CONCEPT.md`, `docs/UI_UX_GUIDELINES.md`, `docs/DESIGN_SYSTEM.md`, `docs/ARCHITECTURE.md`, `docs/ROADMAP.md`, `docs/VERSIONING.md`, `docs/CONTENT_VALIDATION.md`, `docs/DECISIONS.md`, `docs/PHASE_01_CHECKLIST.md`
- **Kontrak Bersama & Konten (`shared/`, `content/`)**: `shared/schemas/content.schema.json`, `shared/schemas/domain.schema.json`, `shared/domain/models.ts`, `shared/design-tokens/tokens.json`, `content/mc/template.json`, `content/yasin/template.json`, `content/tahlil/template.json`, `content/doa/template.json`
- **Aset & Sumber Web (`public/`, `src/`)**: `public/icon.svg`, `public/assets/aistudio/MASTER_BUILD_c68b1cf6.md`, `public/assets/aistudio/nashira_concept_board_1316d1ac.png`, `src/index.css`, `src/styles/tokens.css`, `src/design-system/tokens.ts`, `src/design-system/themeEngine.ts`, `src/design-system/componentInventory.ts`, `src/design-system/screenRegistry.ts`, `src/App.tsx`

---

## 3. Documentation Audit

| Berkas | Kelengkapan & Konsistensi | Temuan Spesifik |
| --- | --- | --- |
| `README.md` | Konsisten | Identitas `NASHIRA`, `id.nashira.tahlil.fsw`, `0.0.1-beta`, `itsmefsw`, arsitektur Web/Android, dan status fase sesuai `MASTER_BUILD_c68b1cf6.md`. |
| `CHANGELOG.md` | Konsisten | Mencatat `0.0.1-beta` (Phase 00 + Phase 01.00–01.01) dengan akurat. |
| `docs/MASTER_BUILD.md` | Parsial (Pointer) | Hanya berisi ringkasan 15 baris yang menunjuk ke `public/assets/aistudio/MASTER_BUILD_c68b1cf6.md`, bukan salinan penuh spesifikasi di `docs/`. |
| `docs/PRODUCT_CONCEPT.md` | Konsisten | Empat peran (`mc`, `yasin`, `tahlil`, `doa`), aturan rotasi terpisah per peran, dan batasan rilis awal selaras penuh. |
| `docs/UI_UX_GUIDELINES.md` | Konsisten | Menetapkan Bahasa Indonesia, hierarki Arab (RTL) → Latin dominan → Terjemahan, navigasi 5 tab, dan mencatat status `WargaKITA-17` yang belum terinspeksi. |
| `docs/DESIGN_SYSTEM.md` | **Ada Konflik Nilai** | Baris 20 tabel palet menulis warna utama terang `krem-hangat` sebagai `#92704C`, sedangkan `tokens.json` dan `tokens.css` menggunakan `#7C5B3A`. |
| `docs/ARCHITECTURE.md` | **Ada Celah Kecil** | Baris 18 menyebut entitas `ActivityHistoryRecord`, tetapi tipe tersebut tidak ada di `shared/domain/models.ts` maupun `domain.schema.json`. |
| `docs/ROADMAP.md` | Konsisten | Seluruh Phase 00–07 dan subfase `01.00`–`01.09` selaras dengan `MASTER_BUILD_c68b1cf6.md` §9. |
| `docs/VERSIONING.md` | Konsisten | Siklus `0.0.1-beta`–`0.0.5-beta` → `0.1.0-alpha`–`0.1.5-alpha` → `1.0.0` tercatat lengkap. |
| `docs/CONTENT_VALIDATION.md` | Konsisten | Aturan anti-fabrikasi teks keagamaan, status `draft → review_required → approved → published → superseded`, dan 5 pemeriksaan wajib terdefinisi jelas. |
| `docs/DECISIONS.md` | **Kurang Kolom Wajib Audit** | Mencantumkan `DEC-001`–`DEC-005` dan `OPEN-001`–`OPEN-010`, namun belum memiliki kolom eksplisit `Owner` maupun kolom dampak terhadap `Phase 01` dan `Phase 02–07`. |
| `docs/PHASE_01_CHECKLIST.md` | Konsisten | Memetakan seluruh 26 layar (`SCR-001`–`SCR-026`) ke tab navigasi dan subfase `01.01`–`01.07`. |
| `LICENSE` | Belum Ada | Disebut pada tata letak target `MASTER_BUILD.md` §8; belum dibuat karena `OPEN-010` masih `PENDING`. |

---

## 4. Schema Audit

Pemeriksaan dilakukan pada `shared/schemas/content.schema.json`, `shared/schemas/domain.schema.json`, `shared/domain/models.ts`, `shared/design-tokens/tokens.json`, dan keempat templat `content/*/template.json`.

### Kesesuaian & Keamanan Konten
- **Kesesuaian `content.schema.json`**: Seluruh kolom wajib §7 `MASTER_BUILD.md` (`id`, `category`, `sequence`, `title`, `arabic`, `latin`, `translation`, `audio`, `notes`, `source`, `validation`, `status`, `contentVersion`) tersedia dengan validasi enum yang ketat (`pending | verified | not_applicable`).
- **Identitas Stabil**: Pola ID konten `^(mc|yasin|tahlil|doa)_[0-9]{3,}$` dan `OfficerRoleKey` (`mc | yasin | tahlil | doa`) konsisten antara JSON Schema dan TypeScript.
- **Keamanan Konten Keagamaan**: Keempat berkas `content/*/template.json` valid JSON, lolos pemeriksaan kolom wajib `content.schema.json`, memiliki `arabic: null`, `latin: null`, `translation: null`, `status: "draft"`, dan seluruh validasi berstatus `"pending"` (atau `"not_applicable"` pada tahap MC non-Arab). Tidak ada teks Al-Qur'an atau doa yang difabrikasi di direktori `content/`.

### Celah Skema & Risiko Migrasi
1. **Ketiadaan `lastReadingPosition` / `readingProgress`**: `MASTER_BUILD.md` §6 mensyaratkan fitur lanjut membaca terakhir (*resume the last reading position*), tetapi `domain.schema.json` dan `BackupArchive` di `models.ts` belum memiliki field untuk menyimpan posisi bacaan terakhir maupun status `onboardingCompleted`.
2. **Ketiadaan Entitas `ActivityHistoryRecord` Terpisah**: Riwayat kegiatan saat ini hanya bergantung pada `TahlilSchedule.status === 'completed' | 'cancelled'`. Tidak ada field `completedAt`, `actualRunNotes`, atau snapshot ringkasan hasil acara jika jadwal asli diubah atau diarsipkan.
3. **Risiko Migrasi `assignments` (Terkait `OPEN-004`)**: `TahlilSchedule.assignments` saat ini memetakan setiap peran ke tepat satu `AssignmentSlot | null`. Jika Pemilik memutuskan satu peran boleh diisi lebih dari satu orang (`OPEN-004`), skema perlu dimigrasi (`schemaVersion: 2`) menjadi array `AssignmentSlot[]`.
4. **Ketidaksejajaran `domain.schema.json` vs `models.ts`**: `domain.schema.json` memakai `additionalProperties: false` pada root dan validasi ketat `schemaVersion: 1`, namun belum divalidasi otomatis menggunakan validator JSON Schema (seperti Ajv) saat runtime maupun dalam test suite.

---

## 5. Design System Audit

| Elemen Sistem Desain | Status Implementasi | Bukti & Catatan Audit |
| --- | --- | --- |
| **Nashira Green** | **Fungsional** | Didefinisikan di `tokens.json`, `tokens.css`, `tokens.ts`, dan aktif sebagai default di `themeEngine.ts`. |
| **Samudra Blue** | **Fungsional** | Didefinisikan di `tokens.json`, `tokens.css`, `tokens.ts`, dapat dipilih di UI tab *Lainnya*. |
| **Zamrud Natural** | **Fungsional** | Didefinisikan di `tokens.json`, `tokens.css`, `tokens.ts`, dapat dipilih di UI tab *Lainnya*. |
| **Krem Hangat** | **Fungsional (Konflik Dok)** | Token aktif memakai `#7C5B3A` (kontras `6.15:1`), sedangkan `DESIGN_SYSTEM.md` masih menulis `#92704C`. |
| **Light / Dark / System Mode** | **Fungsional** | `themeEngine.ts` mengelola kelas `.dark`, `data-palette`, `prefers-color-scheme` listener, `meta[name="theme-color"]`, dan `localStorage`. |
| **Dynamic Color** | **Deklaratif Saja** | `dynamicColor: boolean` ada di `models.ts` & `domain.schema.json`, namun belum ada implementasi atau kontrolnya di `themeEngine.ts` / UI. |
| **Roboto Typography** | **Terpasang via CDN** | Dimuat di `index.html` dan ditetapkan di `src/index.css`; berisiko fallback ke font sistem jika perangkat benar-benar luring tanpa cache awal. |
| **Noto Naskh Arabic (RTL)** | **Terpasang via CDN** | Dimuat di `index.html`, kelas `.font-arabic` menetapkan `direction: rtl`, `unicode-bidi: isolate`, `line-height: 2.05`. |
| **Spacing & Radius** | **Token JSON/TS Saja** | Nilai terdefinisi di `tokens.json` dan `tokens.ts`, tetapi belum diekspor menjadi CSS variables di `tokens.css`; komponen memakai kelas Tailwind langsung. |
| **Elevation** | **Belum Didefinisikan** | Belum ada token elevasi tonal (*tonal elevation levels*) di `tokens.json`, `tokens.css`, maupun `tokens.ts`. |
| **Icon System** | **Fungsional** | Menggunakan `lucide-react` untuk ikon UI dan `public/icon.svg` untuk emblem peluncur NASHIRA (belum ada PNG 192/512/maskable untuk PWA penuh). |
| **Adaptive Layouts** | **Fungsional (Struktur Shell)** | `src/App.tsx` menyediakan *Navigation Rail* pada `md:` (`>=768px`) dan *Bottom Navigation* 5 tab pada layar kecil (`<768px`). |

**Pemeriksaan Kontras WCAG AA (Dihitung langsung dari `shared/design-tokens/tokens.json`)**:
- Seluruh 4 palet pada mode Light dan Dark menghasilkan rasio kontras ≥ `6.15:1` untuk `onPrimary/primary`, ≥ `6.80:1` untuk `onSurfaceMuted/surface`, dan ≥ `13.82:1` untuk `onSurface/surface` (memenuhi WCAG AA 4.5:1).

---

## 6. Live Preview Audit

- **Status Server Lokal**: Server Vite berjalan pada port `3000`. Pemeriksaan HTTP ke `http://localhost:3000/`, `http://localhost:3000/icon.svg`, dan `http://localhost:3000/assets/aistudio/nashira_concept_board_1316d1ac.png` seluruhnya mengembalikan **`HTTP 200`**.
- **Keterbatasan Pengujian Browser**: Peramban headless (Chromium/Playwright) tidak tersedia di lingkungan sandbox ini, sehingga interaksi klik UI, tata letak visual ter-render pada viewport ponsel/desktop, dan pemuatan font eksternal dari Google Fonts **belum terverifikasi secara visual otomatis oleh agent** dan memerlukan peninjauan manual Pemilik pada panel Live Preview AI Studio.
- **Temuan Pemeriksaan Kode Pratinjau (`src/App.tsx`)**:
  1. **Bug Warna Header (`src/App.tsx:177`)**: `<header>` mengunci `resolvedDark ? 'rgba(16, 37, 31, 0.88)' : 'rgba(255, 255, 255, 0.88)'`. Saat palet *Samudra Blue*, *Zamrud Natural*, atau *Krem Hangat* aktif, header mode gelap tetap berwarna hijau `#10251F` bukan warna permukaan palet aktif.
  2. **Teks Arab di Layar Pratinjau (`src/App.tsx:518–543`)**: Tab *Bacaan* menampilkan teks Basmalah Arab, transliterasi, dan terjemahan secara langsung di JSX dengan label `Status: draft · validation: pending`. Meski sudah berlabel jelas sebagai pratinjau tipografi, penempatannya terpisah dari berkas `content/` yang masih `null`.
  3. **Error & Empty States (`SCR-025`)**: Hanya fallback gambar konsep (`boardLoadError`) yang ada di `App.tsx`; komponen pratinjau untuk status kosong jadwal/petugas maupun galat penyimpanan belum ditampilkan.
  4. **Navigasi & Komponen Interaktif (Inspeksi Statis)**: Kelima tab (`beranda`, `jadwal`, `bacaan`, `petugas`, `lainnya`), sakelar lapis Arab/Latin/Terjemah, slider ukuran huruf, filter daftar 26 layar, dan pemilih 4 palet + Light/Dark/System seluruhnya memiliki state handler React yang tersambung.

---

## 7. Build and Test Evidence

| Pemeriksaan | Perintah yang Dijalankan | Hasil Aktual | Catatan / Peringatan |
| --- | --- | --- | --- |
| **TypeScript Check** | `npm run lint` (`tsc --noEmit`) | **LULUS (Exit 0)** | Nol error tipe. |
| **Production Build** | `npm run build` (`vite build`) | **LULUS (Exit 0, 720ms)** | Menghasilkan `dist/index.html` (`1.50 kB`), CSS (`23.07 kB`), JS (`481.89 kB`). **Peringatan**: `vite.config.ts:22:40` memakai `__dirname` yang memicu peringatan `configLoader: 'native'` pada Vite 8.4.0. |
| **JSON & Template Check** | `node -e` (parse 9 file JSON + cek `required` schema + hitung kontras) | **LULUS (Exit 0)** | Semua 9 berkas JSON valid; keempat `template.json` memenuhi field wajib `content.schema.json`. |
| **Live Preview HTTP** | `curl -s -o /dev/null -w` pada `/`, `/icon.svg`, `/assets/aistudio/nashira_concept_board_1316d1ac.png` | **HTTP 200** | HTML memuat judul NASHIRA dan link Google Fonts; DOM interaktif tidak dijalankan via browser headless. |
| **ESLint / Code Linter** | — | **TIDAK TERSEDIA** | Tidak ada konfigurasi ESLint di `package.json`; `npm run lint` hanya menjalankan `tsc --noEmit`. |
| **Unit / Integration Tests** | — | **TIDAK TERSEDIA** | Direktori `tests/` dan skrip `test` belum ada di `package.json`. |
| **Dependency Audit** | Inspeksi `package.json` & `src/` | **Risiko Rendah–Sedang** | `express`, `dotenv`, `@google/genai`, dan `motion` terpasang dari templat awal tetapi belum dipakai; `vite-plugin-pwa` belum terpasang (dijadwalkan ke fase berikutnya). |

---

## 8. Open Decision Analysis (`DECISIONS.md`)

Seluruh 10 keputusan terbuka (`OPEN-001`–`OPEN-010`) tetap berstatus `PENDING` (tidak ada yang diputuskan sepihak):

| ID | Deskripsi Keputusan | Status | Pemilik | Dampak Phase 01 | Dampak Phase 02–07 | Memblokir Saat Ini? | Fase Resolusi Disarankan |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `OPEN-001` | Inspeksi langsung kode sumber `WargaKITA-17` | `PENDING` | `itsmefsw` | Sedang (keselarasan nuansa visual di luar concept board) | Tinggi pada Phase 02 (komponen UI final) | Tidak untuk 01.00–01.01; **Ya sebelum Phase 02** | Sebelum Phase 01.03 / 02 |
| `OPEN-002` | Sumber otoritatif & peninjau konten `mc`, `yasin`, `tahlil`, `doa` | `PENDING` | `itsmefsw` | Tidak ada (pakai placeholder) | Kritis pada Phase 03 (blokir publikasi konten) | Tidak | Sebelum Phase 03 |
| `OPEN-003` | Urutan tahlil lokal baku RT 17 & bagian adat opsional | `PENDING` | `itsmefsw` | Rendah (label jumlah item `1 dari N`) | Kritis pada Phase 03 & struktur navigasi bacaan | Tidak | Sebelum Phase 03 |
| `OPEN-004` | Bolehkah satu peran diisi lebih dari satu petugas | `PENDING` | `itsmefsw` | Rendah (desain slot kartu detail acara) | Tinggi pada Phase 04 & migrasi skema `assignments` | Tidak | Sebelum Phase 02/04 |
| `OPEN-005` | Bolehkah satu petugas memenuhi syarat untuk banyak peran | `PENDING` | `itsmefsw` | Rendah (chip peran di `SCR-015/016`) | Tinggi pada Phase 04 (validasi rotasi & bentrok) | Tidak | Sebelum Phase 04 |
| `OPEN-006` | Kebijakan majunya antrean rotasi saat acara batal / selesai sebagian | `PENDING` | `itsmefsw` | Tidak ada | Kritis pada Phase 04 (logika mesin rotasi) | Tidak | Sebelum Phase 04 |
| `OPEN-007` | Kebijakan enkripsi / kata sandi berkas backup JSON | `PENDING` | `itsmefsw` | Tidak ada | Sedang–Tinggi pada Phase 06 (`SCR-023`) | Tidak | Sebelum Phase 06 |
| `OPEN-008` | Kebutuhan sinkronisasi awan (*cloud sync*) & penyedia | `PENDING` | `itsmefsw` | Tidak ada | Tinggi pada Phase 06 (arsitektur data lanjutan) | Tidak | Sebelum Phase 06 |
| `OPEN-009` | Sumber audio, lisensi, dan kebijakan unduh luring | `PENDING` | `itsmefsw` | Rendah (ikon audio non-aktif di `SCR-022`) | Tinggi pada Phase 05/06 | Tidak | Sebelum Phase 05 |
| `OPEN-010` | Lisensi final perangkat lunak (`LICENSE`) dan aset konten | `PENDING` | `itsmefsw` | Tidak ada | Kritis pada Phase 07 (rilis `1.0.0`) | Tidak | Sebelum Phase 07 |

---

## 9. WargaKITA-17 Reference Audit

- **Status Akses**: Repositori `https://github.com/itsmeferry/WargaKITA-17` tidak terindeks/tidak dapat diakses melalui penelusuran web dari ruang kerja sandbox ini, dan tidak ada salinan lokalnya di dalam proyek.
- **Hal yang Tidak Dapat Diinspeksi**: Kode sumber komponen Compose/Web, token warna pasti, aturan spasi/elevasi, pola kartu beranda, dan struktur navigasi aktual di dalam `WargaKITA-17`.
- **Ketentuan Audit**: Tidak ada karakteristik kode `WargaKITA-17` yang dikarang atau diklaim telah disalin. Implementasi sementara hanya mengacu pada `public/assets/aistudio/nashira_concept_board_1316d1ac.png` dan `MASTER_BUILD_c68b1cf6.md` §5.
- **Tugas Perbandingan Visual Manual yang Masih Diperlukan**:
  1. Membandingkan bentuk sudut kartu, kepadatan daftar, dan palet hijau NASHIRA terhadap implementasi nyata `WargaKITA-17`.
  2. Memastikan konsistensi komponen navigasi bawah / rail dan top bar antara `WargaKITA-17` dan konsep NASHIRA sebelum memulai desain layar penuh pada Phase 01.02–01.09 dan Phase 02.

---

## 10. Critical Findings

1. **[CRIT-01] Header Mode Gelap Hardcoded di Pratinjau (`src/App.tsx:177`)**: Warna latar `<header>` mengunci `rgba(16, 37, 31, 0.88)` dan `rgba(255, 255, 255, 0.88)` sehingga merusak konsistensi tema pada *Samudra Blue*, *Zamrud Natural*, dan *Krem Hangat*.
2. **[CRIT-02] Konflik Nilai Token `Krem Hangat` (`docs/DESIGN_SYSTEM.md:20` vs `tokens.json:141`)**: Dokumentasi menyebut `#92704C` sementara implementasi memakai `#7C5B3A`. Dokumen dan token harus 100% sinkron.
3. **[CRIT-03] Celah Dokumentasi Keputusan (`docs/DECISIONS.md`)**: Belum mencantumkan pemilik keputusan (*Owner*) serta dampak terhadap Phase 01 dan Phase 02–07 per `OPEN-001`–`OPEN-010`.
4. **[CRIT-04] Verifikasi Runtime Browser & Unit Test Belum Ada**: Tidak ada test otomatis untuk validasi skema JSON/domain maupun rendering DOM lintas palet dan breakpoint.

---

## 11. Minor Findings

1. **[MIN-01]** Token elevasi tonal belum ada di `tokens.json` / `tokens.css`; token spasi dan radius belum diekspos sebagai CSS variables di `src/styles/tokens.css`.
2. **[MIN-02]** `AppPreferences.dynamicColor` belum memiliki kontrol atau perilaku fallback di `themeEngine.ts`.
3. **[MIN-03]** `shared/schemas/domain.schema.json` dan `models.ts` belum memiliki field `lastReadingPosition` / `onboardingCompleted` serta entitas eksplisit `ActivityHistoryRecord`.
4. **[MIN-04]** `docs/MASTER_BUILD.md` hanya berupa ringkasan pointer ke `public/assets/aistudio/MASTER_BUILD_c68b1cf6.md`.
5. **[MIN-05]** `src/App.tsx` menyematkan contoh teks Basmalah Arab langsung di JSX alih-alih memuatnya dari struktur data pratinjau terpusat.
6. **[MIN-06]** Peringatan Vite 8.4.0 pada `vite.config.ts:22` terkait penggunaan `__dirname`, serta belum tersedianya font lokal `.woff2` untuk kondisi 100% luring sebelum Phase 06.
7. **[MIN-07]** Repositori Git lokal belum diinisialisasi di sandbox sehingga riwayat Git dan remote `itsmeferry/nashira.tahlil` belum terverifikasi.

---

## 12. Required Revisions

Perbaikan minimal berikut direkomendasikan sebelum menyetujui gerbang **Phase 00 + Phase 01.00–01.01**:

1. Memperbaiki `<header>` di `src/App.tsx` agar memakai warna permukaan dinamis dari token tema aktif (`--nashira-surface` / `color-mix`) untuk semua 4 palet di mode Terang maupun Gelap.
2. Menyelaraskan nilai warna utama terang `krem-hangat` pada `docs/DESIGN_SYSTEM.md` ke `#7C5B3A` (dengan catatan rasio kontras WCAG AA) agar cocok dengan `tokens.json` dan `tokens.css`.
3. Melengkapi `docs/DECISIONS.md` dengan kolom `Owner`, `Dampak Phase 01`, dan `Dampak Phase 02–07` untuk `OPEN-001`–`OPEN-010`.
4. Menambahkan token elevasi tonal serta CSS variables spasi/radius pada `shared/design-tokens/tokens.json` dan `src/styles/tokens.css`, serta menambahkan catatan jelas pada `dynamicColor` (aktif untuk Android 12+/17, opsional/fallback di Web).
5. Menambahkan `lastReadingPosition`, `onboardingCompleted`, dan definisi `ActivityHistoryRecord` pada `shared/schemas/domain.schema.json` dan `shared/domain/models.ts`.
6. Menambahkan skrip uji validasi skema JSON + integritas token (`tests/` atau skrip verifikasi Node) agar `npm test` dapat dijalankan secara nyata.
7. Konfirmasi Pemilik atas status `OPEN-001` (`WargaKITA-17`: apakah kode sumber akan dibagikan, atau papan konsep `nashira_concept_board_1316d1ac.png` disetujui sebagai acuan utama untuk `01.02`–`01.09`).

---

## 13. Deferred Items

Item berikut tetap ditunda sesuai batas gerbang fase `MASTER_BUILD.md` dan **tidak** dikerjakan pada audit ini:
- Implementasi navigasi penuh & 26 layar interaktif (`Phase 01.02`–`01.09` dan `Phase 02`).
- Pengisian korpus bacaan resmi MC, Yasin (83 ayat), Tahlil, dan Doa beserta alur review sumber (`Phase 03`).
- Logika CRUD petugas, mesin antrean rotasi per peran, dan riwayat aktivitas (`Phase 04`).
- Mode baca layar penuh, bookmark persisten, resume bacaan, dan audio opsional (`Phase 05`).
- IndexedDB storage adapter penuh, ekspor/impor backup JSON, PWA Service Worker + ikon PNG 192/512, dan scaffolding Kotlin Jetpack Compose (`Phase 06`).
- QA lintas perangkat dan rilis `1.0.0` (`Phase 07`).

---

## 14. Final Recommendation

- **Recommendation**: **`REQUEST_REVISION`**
- **Alasan Singkat**: Secara umum fondasi Phase 00 dan token awal Phase 01.00–01.01 sudah terstruktur baik, aman terhadap konten keagamaan, dan lulus `tsc --noEmit` + `vite build`. Namun terdapat temuan nyata pada warna header dark-mode di `src/App.tsx`, ketidaksesuaian hex `#92704C` vs `#7C5B3A` di `DESIGN_SYSTEM.md`, kelengkapan kolom `DECISIONS.md`, celah kecil skema `domain.schema.json`/`tokens.json`, serta belum adanya skrip uji skema otomatis. Status proyek **tidak diubah ke `APPROVED`** dan **Phase 01.02 belum dimulai** hingga revisi diselesaikan dan disetujui oleh Pemilik (`itsmefsw`).
