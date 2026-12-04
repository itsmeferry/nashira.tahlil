<!-- Historical decision log notice (2026-12-03): Retain all original DEC and OPEN records as historical decision history. Current Owner-approved decisions and superseding status are consolidated in GOVERNANCE/OWNER_DECISION_REGISTER.md and the current ADRs. Do not delete or reinterpret old records without traceability. -->

# Log Keputusan Proyek NASHIRA (`DECISIONS.md`)

Seluruh keputusan arsitektur, produk, dan desain dicatat secara transparan. Keputusan yang belum dijawab oleh Pemilik tetap berstatus `PENDING` sesuai §13 `MASTER_BUILD.md` dan tidak diasumsikan sepihak.

## Keputusan Terkonfirmasi (`APPROVED`)

| ID | Keputusan | Pilihan Terkonfirmasi | Sumber |
| --- | --- | --- | --- |
| `DEC-001` | Strategi Platform Awal | Live React PWA di `src/` dengan dokumen & skema untuk Android Native | Pilihan Pemilik (Opsi 1) |
| `DEC-002` | Bahasa Antarmuka | Bahasa Indonesia penuh pada seluruh label, navigasi, dan panduan | Klarifikasi Pemilik + Concept Board |
| `DEC-003` | Hierarki Lapisan Bacaan | Arab di atas (RTL), Transliterasi Latin dominan di tengah, Terjemahan di bawah | Klarifikasi Pemilik + `MASTER_BUILD.md` §5 |
| `DEC-004` | Nama 4 Palet Warna Resmi | `Nashira Green` (default), `Samudra Blue`, `Zamrud Natural`, `Krem Hangat` | `MASTER_BUILD.md` §5 |
| `DEC-005` | Format Versi Awal | `0.0.1-beta` | `MASTER_BUILD.md` §10 |
| `DEC-006` | Otoritas Desain Final (`OPEN-001` — Opsi C) | Sistem Desain NASHIRA adalah referensi desain utama dan otoritatif; `WargaKITA-17` hanya referensi visual tambahan opsional (tidak wajib direplikasi). Pemilik memegang otoritas desain akhir. | Keputusan Pemilik (`OPEN-001` — `RESOLVED`, 2026-12-01) |

## Keputusan Terbuka (`OPEN-001`–`OPEN-010` — `OPEN-002` s.d. `OPEN-010` Tetap `PENDING`)

| Decision ID | Description | Status | Owner | Impact on Phase 01 | Impact on Phase 02–07 | Current Blocking Status | Recommended Resolution Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `OPEN-001` | Penentuan otoritas desain utama vs referensi `itsmeferry/WargaKITA-17`. **Keputusan Pemilik (Opsi C)**: Gunakan Sistem Desain NASHIRA sendiri sebagai referensi desain **utama dan otoritatif**; `WargaKITA-17` hanya referensi visual tambahan opsional (NASHIRA tidak wajib mereplikasi UI/UX WargaKITA-17, dan seluruh keputusan UI/UX selanjutnya memprioritaskan kebutuhan produk, aksesibilitas, kegunaan, serta token desain NASHIRA). | `RESOLVED` *(Opsi C)* | `itsmefsw` | Positif — Phase 01.02–01.09 tidak lagi terblokir akses sumber `WargaKITA-17` dan berjalan penuh di atas token serta Sistem Desain NASHIRA | Jelas pada Phase 02–07 — seluruh komponen UI mengikuti Sistem Desain NASHIRA dengan otoritas akhir tetap pada Pemilik | **Tidak memblokir** (telah diselesaikan Pemilik pada 2026-12-01) | Diselesaikan pada Phase 00 / 01.01 |
| `OPEN-002` | Sumber otoritatif dan peninjau resmi untuk koleksi `mc`, `yasin`, `tahlil`, dan `doa` | `PENDING` | `itsmefsw` | Tidak ada (Phase 01 memakai data pratinjau berlabel jelas) | Kritis pada Phase 03 (menghalangi status `published`) | Tidak memblokir saat ini | Sebelum Phase 03 |
| `OPEN-003` | Urutan tahlil lokal baku RT 17 serta bagian adat opsional | `PENDING` | `itsmefsw` | Rendah (hanya jumlah langkah di mock pembaca) | Kritis pada Phase 03 & struktur navigasi Tahlil | Tidak memblokir saat ini | Sebelum Phase 03 |
| `OPEN-004` | Apakah satu peran petugas dapat diisi lebih dari satu orang dalam satu acara | `PENDING` | `itsmefsw` | Rendah (tampilan slot kartu detail acara) | Tinggi pada Phase 04 & berpotensi memicu migrasi skema `assignments` v2 | Tidak memblokir saat ini | Sebelum Phase 02 / 04 |
| `OPEN-005` | Apakah satu petugas dapat memenuhi syarat untuk lebih dari satu peran | `PENDING` | `itsmefsw` | Rendah (pilihan peran pada form petugas) | Tinggi pada Phase 04 (validasi rotasi & bentrok jadwal) | Tidak memblokir saat ini | Sebelum Phase 04 |
| `OPEN-006` | Kebijakan majunya antrean rotasi untuk acara yang dibatalkan atau selesai sebagian | `PENDING` | `itsmefsw` | Tidak ada | Kritis pada Phase 04 (mesin aturan rotasi) | Tidak memblokir saat ini | Sebelum Phase 04 |
| `OPEN-007` | Kebijakan enkripsi atau kata sandi untuk berkas ekspor cadangan (*backup* JSON) | `PENDING` | `itsmefsw` | Tidak ada | Sedang–Tinggi pada Phase 06 (`SCR-023`) | Tidak memblokir saat ini | Sebelum Phase 06 |
| `OPEN-008` | Kebutuhan sinkronisasi awan (*cloud sync*) di masa depan dan penyedia yang disetujui | `PENDING` | `itsmefsw` | Tidak ada | Tinggi pada Phase 06 (evaluasi arsitektur sinkronisasi) | Tidak memblokir saat ini | Sebelum Phase 06 |
| `OPEN-009` | Sumber audio bacaan, lisensi hak cipta, dan kebijakan unduh luring | `PENDING` | `itsmefsw` | Rendah (ikon/opsi audio nonaktif pada `SCR-022`) | Tinggi pada Phase 05 / Phase 06 | Tidak memblokir saat ini | Sebelum Phase 05 |
| `OPEN-010` | Lisensi final perangkat lunak (`LICENSE`) dan aset konten | `PENDING` | `itsmefsw` | Tidak ada | Kritis pada Phase 07 sebelum rilis publik `1.0.0` | Tidak memblokir saat ini | Sebelum Phase 07 |
