# NASHIRA — Phase 00 + Phase 01.00–01.01 Revision Report

- **Application Name**: NASHIRA
- **Application ID**: `id.nashira.tahlil.fsw`
- **Version**: `0.0.1-beta`
- **Owner**: `itsmefsw` (`https://itsmefsw-portfolio.ai.studio/`)
- **Repository Target**: `https://github.com/itsmeferry/nashira.tahlil`
- **Design Authority**: **NASHIRA Design System** (`OPEN-001 RESOLVED` — Option C; Owner retains final design authority)
- **Supplementary Reference**: `https://github.com/itsmeferry/WargaKITA-17` *(supplementary visual reference only)*
- **Milestone**: `Phase 00 (Foundation & Governance) + Phase 01 Preparation (01.00–01.01)`
- **Current Status**: **`READY_FOR_AUDIT`** *(Menunggu peninjauan Pemilik; belum berstatus `APPROVED`; Phase 01.02+ belum dimulai)*

---

## 1. Revision Summary

Seluruh item revisi wajib (`REV-001` hingga `REV-007`), keputusan resmi Pemilik atas **`OPEN-001` (Opsi C — `RESOLVED`)**, serta temuan minor relevan dari `PHASE_00_PHASE_01_01_REVISION_AUDIT.md` telah diselesaikan pada ruang kerja **NASHIRA** tanpa merusak fondasi sebelumnya, tanpa melampaui gerbang Phase 00 + Phase 01.00–01.01, tanpa memutus keputusan terbuka `OPEN-002`–`OPEN-010`, dan tanpa mengarang teks keagamaan otoritatif.

Verifikasi pasca-revisi menunjukkan **6/6 pengujian otomatis lulus** (`npm test`), **0 galat tipe** (`npm run lint`), dan **build produksi Vite 8.4.0 berhasil bersih tanpa peringatan `__dirname`** (`npm run build`).

---

## 2. Findings Addressed

| Kode Audit | Temuan yang Diperbaiki | Ringkasan Tindakan | Status |
| --- | --- | --- | --- |
| **REV-001 / CRIT-01** | Header `src/App.tsx` mengunci `#10251F` / `#FFFFFF` secara hardcoded | Mengganti latar `<header>` ke `color-mix(in srgb, var(--nashira-surface) 90%, transparent)`, border `var(--nashira-outline)`, dan elevasi `var(--nashira-elevation-1)` agar adaptif di 4 palet × Light/Dark | Selesai |
| **REV-002 / CRIT-02** | Konflik nilai utama terang *Krem Hangat* (`#92704C` vs `#7C5B3A`) di `DESIGN_SYSTEM.md` | Menyelaraskan `docs/DESIGN_SYSTEM.md` ke `#7C5B3A` (kontras WCAG AA `6.15:1`) dan mencocokkan seluruh hex permukaan terang/gelap dengan `tokens.json` & `tokens.css` | Selesai |
| **REV-003 / CRIT-03** | `docs/DECISIONS.md` belum memiliki kolom Owner dan dampak per fase | Menambahkan seluruh 8 kolom wajib (`Decision ID`, `Description`, `Status`, `Owner`, `Impact on Phase 01`, `Impact on Phase 02–07`, `Current Blocking Status`, `Recommended Resolution Phase`) untuk `OPEN-001`–`OPEN-010` | Selesai |
| **REV-004 / MIN-01, MIN-02** | Belum ada token elevasi tonal, CSS vars spasi/radius, dan kontrol/dokumentasi `dynamicColor` | Menambahkan `elevation.light/dark` (`level0`–`level3`), `--nashira-space-*`, `--nashira-radius-*`, `--nashira-elevation-*`, kebijakan fallback `dynamicColor` Android vs Web, dan strategi font fallback luring | Selesai |
| **REV-005 / MIN-03** | Celah skema domain (`readingProgress`, `lastReadingPosition`, `onboardingCompleted`, `ActivityHistoryRecord`) | Melengkapi `shared/schemas/domain.schema.json`, `shared/domain/models.ts`, dan `docs/ARCHITECTURE.md` beserta catatan migrasi `schemaVersion: 1 -> 2` terkait `OPEN-004` | Selesai |
| **REV-006 / CRIT-04** | Belum ada skrip `npm test` dan uji otomatis validasi skema/token | Menambahkan `tests/schema.test.ts`, `tests/designTokens.test.ts`, dan skrip `"test": "tsx --test tests/*.test.ts"` di `package.json` | Selesai |
| **REV-007 / MIN-04** | `docs/MASTER_BUILD.md` hanya berupa ringkasan pointer 15 baris | Mengisi `docs/MASTER_BUILD.md` dengan spesifikasi induk lengkap dan tautan relatif aset papan konsep | Selesai |
| **OPEN-001 (Opsi C)** | Penentuan otoritas desain utama vs referensi `WargaKITA-17` | Pemilik resmi memilih **Opsi C**: **Sistem Desain NASHIRA** sebagai referensi desain **utama & otoritatif**, `WargaKITA-17` sebagai referensi visual tambahan opsional. Diperbarui di `DECISIONS.md`, `DESIGN_SYSTEM.md`, `UI_UX_GUIDELINES.md`, `MASTER_BUILD.md`, `CHANGELOG.md`, `README.md`, dan label status di `src/App.tsx` | **`RESOLVED`** |
| **MIN-05 (Tambahan)** | Teks contoh Basmalah Arab tertanam langsung di JSX `src/App.tsx` | Memindahkan data uji tipografi ke `src/data/previewMockData.ts` (`PREVIEW_TYPOGRAPHY_MOCK_RECORD`) dengan label eksplisit `draft` / `pending` | Selesai |
| **SCR-025 (Tambahan)** | Pratinjau status kosong dan galat (`CMP-13`) belum tersedia di UI | Membuat `src/components/EmptyAndErrorState.tsx` dan menambahkan pemilih pratinjau `empty-schedule`, `empty-officers`, `storage-error` di `src/App.tsx` | Selesai |
| **MIN-06 (Tambahan)** | Peringatan Vite 8.4.0 terkait `__dirname` di `vite.config.ts` | Mengganti `__dirname` dengan `path.dirname(fileURLToPath(import.meta.url))` | Selesai |

---

## 3. Files Modified & Created

### Berkas Baru yang Dibuat
- `src/data/previewMockData.ts` — Sumber data mock terpusat untuk uji tipografi pembaca (`status: 'draft'`, `validation: 'pending'`).
- `src/components/EmptyAndErrorState.tsx` — Komponen `CMP-13` / pratinjau `SCR-025` untuk status jadwal kosong, petugas kosong, dan galat penyimpanan.
- `tests/schema.test.ts` — Uji validasi JSON Schema, kepatuhan keamanan konten `content/*/template.json`, dan kelengkapan kontrak `BackupArchive`.
- `tests/designTokens.test.ts` — Uji kontras WCAG AA di 4 palet × Light/Dark, sinkronisasi `tokens.css`/`tokens.ts`/`DESIGN_SYSTEM.md`, serta integritas `SCREEN_REGISTRY` (`SCR-001`–`SCR-026`).
- `PHASE_00_PHASE_01_01_REVISION_REPORT.md` — Laporan revisi audit ini.

### Berkas yang Diperbarui
- `src/App.tsx` — Header adaptif berbasis token aktif (`REV-001`), kontrol `dynamicColor` di Theme Studio, pemakaian `PREVIEW_TYPOGRAPHY_MOCK_RECORD`, dan pratinjau `EmptyAndErrorState`.
- `src/design-system/themeEngine.ts` — Dukungan state `dynamicColor`, persistensi `localStorage`, atribut `data-dynamic-color`, dan flag `systemDynamicColorAvailable = false` untuk fallback Web deterministik.
- `src/design-system/tokens.ts` — Penambahan `ELEVATION_TOKENS`, `DYNAMIC_COLOR_POLICY`, serta sinkronisasi skema warna/spasi/radius.
- `src/styles/tokens.css` — Penambahan `--nashira-space-1..12`, `--nashira-radius-sm..full`, dan `--nashira-elevation-0..3` untuk mode Terang dan Gelap.
- `shared/design-tokens/tokens.json` — Penambahan blok `elevation.light/dark`, `dynamicColorPolicy`, dan `typography.fallbackNote`.
- `shared/schemas/domain.schema.json` — Penambahan properti wajib `onboardingCompleted`, `activityHistory`, `lastReadingPosition`, `readingProgress`, definisi `$defs.activityHistoryRecord`, `$defs.readingPosition`, `$defs.categoryProgress`, dan `$comment` migrasi `OPEN-004`.
- `shared/domain/models.ts` — Penambahan tipe `ActivityHistoryRecord`, `ReadingPosition`, `CategoryReadingProgress`, `ReadingProgressMap`, pembaruan `BackupArchive`, dan catatan migrasi `OPEN-004`.
- `docs/MASTER_BUILD.md` — Spesifikasi induk penuh menggantikan dokumen pointer, plus penetapan otoritas desain final `OPEN-001` (Opsi C).
- `docs/DESIGN_SYSTEM.md` — Sinkronisasi `#7C5B3A`, tabel palet lengkap, dokumentasi elevasi/spasi/radius, perilaku `dynamicColor`, strategi font fallback luring, dan bagian **Otoritas Desain Final (`OPEN-001` — `RESOLVED`, Opsi C)**.
- `docs/UI_UX_GUIDELINES.md` — Pembaruan Bagian 5 terkait otoritas desain NASHIRA sebagai acuan utama dan `WargaKITA-17` hanya sebagai referensi visual tambahan opsional (`OPEN-001 RESOLVED`).
- `docs/DECISIONS.md` — Tabel `OPEN-001`–`OPEN-010` lengkap dengan 8 kolom audit; mencatat `OPEN-001` sebagai **`RESOLVED` (Opsi C)** dan `DEC-006`, sedangkan `OPEN-002`–`OPEN-010` tetap `PENDING`.
- `docs/ARCHITECTURE.md` — Pembaruan entitas penyimpanan (`ActivityHistoryRecord`, `lastReadingPosition`, `readingProgress`, `onboardingCompleted`), fallback `dynamicColor`, dan implikasi migrasi `OPEN-004`.
- `README.md` — Penyelarasan baris referensi desain dengan keputusan `OPEN-001 RESOLVED`.
- `vite.config.ts` — Migrasi dari `__dirname` ke `fileURLToPath(import.meta.url)`.
- `package.json` — Penambahan skrip `"test": "tsx --test tests/*.test.ts"`.
- `CHANGELOG.md` — Pencatatan seluruh item revisi serta resolusi `OPEN-001` (Opsi C) pada rilis `0.0.1-beta`.

---

## 4. Schema Changes (`domain.schema.json`, `models.ts`, & Catatan Migrasi)

1. **Tambahan pada `BackupArchive` (`shared/schemas/domain.schema.json` & `shared/domain/models.ts`)**:
   - `onboardingCompleted: boolean` — Mencatat status penyelesaian orientasi awal (`SCR-002`).
   - `activityHistory: ActivityHistoryRecord[]` — Entitas arsip riwayat kegiatan terpisah (`id`, `scheduleId`, `title`, `dateISO`, `timeLocal`, `location`, `status: 'completed' | 'cancelled'`, `completedAt`, `actualRunNotes`, `assignmentsSnapshot`).
   - `lastReadingPosition: ReadingPosition | null` — Menyimpan posisi bacaan terakhir (`category`, `contentId`, `sequence`, `updatedAt`) untuk fitur lanjut membaca.
   - `readingProgress: ReadingProgressMap` — Ringkasan progres per peran (`mc`, `yasin`, `tahlil`, `doa`) dengan `completedCount`, `totalCount`, `lastContentId`, dan `updatedAt`.
2. **Keamanan Konten Keagamaan**:
   - Keempat berkas `content/mc/template.json`, `content/yasin/template.json`, `content/tahlil/template.json`, dan `content/doa/template.json` tetap berstatus `draft`, seluruh validasi `pending`, dan field `arabic`, `latin`, `translation` tetap `null`.
3. **Catatan Migrasi `OPEN-004`**:
   - Saat ini `ScheduleAssignments` memetakan tiap `OfficerRoleKey` ke `AssignmentSlot | null` pada `schemaVersion: 1`. Jika Pemilik nantinya menyetujui penugasan ganda per peran pada `OPEN-004`, versi skema cadangan wajib dinaikkan ke `schemaVersion: 2` dan memigrasikan slot tunggal menjadi array `AssignmentSlot[]` pada fase Room/IndexedDB yang bersangkutan.

---

## 5. Design Token Changes

1. **Sinkronisasi `Krem Hangat` & Seluruh Palet**:
   - `docs/DESIGN_SYSTEM.md` kini mencatat `#7C5B3A` sebagai warna utama Terang `krem-hangat` (`onPrimary: #FFFFFF`, rasio kontras WCAG AA **`6.15:1`**), selaras 100% dengan `shared/design-tokens/tokens.json`, `src/design-system/tokens.ts`, dan `src/styles/tokens.css`.
2. **Ekspansi Token Spasi, Radius, & Elevasi Tonal**:
   - `shared/design-tokens/tokens.json` & `src/design-system/tokens.ts`: Menambahkan `elevation.light` dan `elevation.dark` (`level0`–`level3`).
   - `src/styles/tokens.css`: Mengekspor `--nashira-space-1` (`4px`) hingga `--nashira-space-12` (`48px`), `--nashira-radius-sm` (`8px`) hingga `--nashira-radius-full` (`9999px`), dan `--nashira-elevation-0` hingga `--nashira-elevation-3` (termasuk overrides `.dark`).
3. **Kebijakan `dynamicColor` & Fallback Font Luring**:
   - `themeEngine.ts` menyimpan preferensi `dynamicColor` dan mengekspos `systemDynamicColorAvailable = false` di Web sehingga opsi `dynamicColor` memberi umpan balik jelas (*fallback deterministik ke palet NASHIRA aktif* di Web, serta siap terhubung ke `dynamicLightColorScheme` / `dynamicDarkColorScheme` Android 12+/17).
   - `DESIGN_SYSTEM.md` dan `tokens.json` mendokumentasikan font stack cadangan sistem apabila perangkat 100% luring sebelum bundel aset `.woff2` ditambahkan pada fase PWA lanjutan.

---

## 6. Test Scripts & Actual Results

Perintah yang dijalankan:
```bash
npm test
```

Keluaran aktual (`tsx --test tests/*.test.ts`):
- **Total Pengujian**: `6`
- **Lulus**: `6`
- **Gagal**: `0`
- **Dilewati**: `0`
- **Detail Subtest**:
  1. `All four coordinated palettes are complete and meet WCAG AA contrast` — **PASS**
  2. `CSS tokens, DESIGN_SYSTEM.md, and JSON tokens stay synchronized` — **PASS**
  3. `Screen registry contains all 26 unique screens SCR-001 through SCR-026` — **PASS**
  4. `JSON Schemas are valid JSON and declare expected required fields` — **PASS**
  5. `Content templates satisfy content.schema.json and religious safety rules` — **PASS**
  6. `Domain model contract covers all four official officer roles and BackupArchive fields` — **PASS**

---

## 7. Production Build & Type Check Results

1. **TypeScript Check (`npm run lint` → `tsc --noEmit`)**:
   - Exit code: **`0`** (nol error).
2. **Production Build (`npm run build` → `vite build`)**:
   - Exit code: **`0`** (`built in 692ms`).
   - Peringatan `__dirname` pada Vite 8.4.0 **sudah hilang total**.
   - Artefak keluaran:
     - `dist/index.html`: `1.50 kB` (`gzip: 0.71 kB`)
     - `dist/assets/index-xm1FUSIh.css`: `23.90 kB` (`gzip: 5.51 kB`)
     - `dist/assets/index-DBm6-Nha.js`: `489.95 kB` (`gzip: 144.49 kB`)

---

## 8. Preview Verification

Pemeriksaan HTTP langsung terhadap server Vite port `3000`:
- `http://localhost:3000/` → **`HTTP 200`**
- `http://localhost:3000/icon.svg` → **`HTTP 200`**
- `http://localhost:3000/assets/aistudio/nashira_concept_board_1316d1ac.png` → **`HTTP 200`**
- Verifikasi HTML yang disajikan: memuat `<title>NASHIRA — Panduan Tahlil Digital</title>`, `<meta name="theme-color" content="#176B55" />`, serta stylesheet Google Fonts untuk `Noto Naskh Arabic` dan `Roboto`.

**Daftar Inspeksi Visual Manual oleh Pemilik pada Panel Live Preview AI Studio** *(karena peramban headless tidak tersedia di sandbox)*:
1. Ganti seluruh 4 palet (`Nashira Green`, `Samudra Blue`, `Zamrud Natural`, `Krem Hangat`) pada mode **Terang** dan **Gelap**, lalu pastikan warna `<header>` atas mengikuti warna permukaan palet aktif (bukan hijau gelap tetap).
2. Buka tab **Bacaan** untuk meninjau hierarki Arab RTL → Latin dominan → Terjemahan, kontrol ukuran huruf, serta sakelar pratinjau **Empty / Error States (`SCR-025`)**.
3. Buka tab **Lainnya** untuk memastikan toggle **Warna Dinamis (`dynamicColor`)** menampilkan penjelasan fallback Web dengan jelas dan persisten di `localStorage`.
4. Uji penyusutan viewport (mobile `<768px` bottom navigation 5 tab vs desktop `>=768px` navigation rail).

---

## 9. Remaining Limitations

1. **Tidak Ada Headless Browser di Sandbox**: Chromium/Playwright tidak terpasang pada lingkungan eksekusi ini, sehingga verifikasi klik DOM dan rendering visual aktual di viewport ponsel/desktop tetap memerlukan peninjauan manual Pemilik pada panel pratinjau.
2. **Akses Git Lokal & Sumber Tambahan `WargaKITA-17`**: Direktori kerja bukan repositori Git lokal (`.git` tidak tersedia). Meskipun repositori `WargaKITA-17` tidak dapat diakses dari sandbox, hal ini **tidak lagi menjadi penghambat fase** karena **`OPEN-001` telah resmi diselesaikan (Opsi C)** dengan menjadikan Sistem Desain NASHIRA sebagai otoritas desain utama.
3. **Konten Ibadah Produksi & Font Bundel Lokal**: Teks bacaan MC, Yasin (83 ayat), Tahlil, dan Doa belum diisi (tetap menunggu fase terotorisasi `Phase 03` & `OPEN-002`/`OPEN-003`), serta file font `.woff2` lokal + Service Worker PWA penuh baru dijadwalkan pada fase selanjutnya sesuai peta jalan.
4. **Cakupan Linter**: `npm run lint` menjalankan `tsc --noEmit`; konfigurasi ESLint terpisah belum dipasang dan belum termasuk lingkup paket wajib pada gerbang ini.

---

## 10. Open & Resolved Decisions (`OPEN-001`–`OPEN-010`)

- **`OPEN-001` (`RESOLVED` — Opsi C)**: Pemilik (`itsmefsw`) memutuskan menggunakan **Sistem Desain NASHIRA sebagai referensi desain utama dan otoritatif**, dengan **`WargaKITA-17` hanya sebagai referensi visual tambahan opsional** (NASHIRA tidak wajib mereplikasi UI/UX WargaKITA-17; seluruh keputusan UI/UX memprioritaskan kebutuhan produk, aksesibilitas, kegunaan, dan token desain NASHIRA, dengan otoritas akhir tetap pada Pemilik). Status di `src/App.tsx` juga telah diselaraskan agar pratinjau tidak lagi menampilkan `OPEN-001` sebagai `PENDING`.
- **`OPEN-002` hingga `OPEN-010` (`PENDING`)**: Seluruh 9 keputusan terbuka lainnya dalam `docs/DECISIONS.md` tetap berstatus **`PENDING`**, tidak dimodifikasi, dan tidak diputuskan sepihak.

---

## 11. Final Recommendation

- **Recommendation**: **`READY_FOR_AUDIT`** *(Siap untuk audit ulang Pemilik; tidak melangkah ke Phase 01.02 maupun mengubah status ke `APPROVED`)*
- **Next Gate**: Dengan selesainya revisi `REV-001`–`REV-007` serta resolusi **`OPEN-001` (Opsi C)**, tidak ada lagi hambatan referensi desain sebelum Phase 01.02. Setelah Pemilik meninjau laporan ini serta tampilan di Live Preview AI Studio dan memberikan persetujuan penutupan **Phase 00 + Phase 01.00–01.01**, pekerjaan dapat dilanjutkan secara bertahap ke **Phase 01.02–01.09**.
