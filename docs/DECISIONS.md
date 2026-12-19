# Log Keputusan Proyek NASHIRA (`DECISIONS.md`)

Seluruh keputusan arsitektur, produk, dan desain dicatat secara transparan. Keputusan yang belum dijawab oleh Pemilik tetap berstatus `PENDING` sesuai §13 `MASTER_BUILD.md` dan tidak diasumsikan sepihak.

## Keputusan Terkonfirmasi (`APPROVED`)

| ID | Keputusan | Pilihan Terkonfirmasi | Sumber |
| --- | --- | --- | --- |
| `DEC-001` | Strategi Platform Awal | Live React PWA di `src/` dengan dokumen & skema untuk Android Native | Pilihan Pemilik (Opsi 1) |
| `DEC-002` | Bahasa Antarmuka | Dukungan 12 bahasa real-time (`ID`, `EN`, `MS`, & 9 bahasa daerah Nusantara), default `ID` | Klarifikasi Pemilik + `src/data/i18n.ts` |
| `DEC-003` | Hierarki Lapisan Bacaan | Arab di atas (RTL), Transliterasi Latin dominan di tengah, Terjemahan di bawah | Klarifikasi Pemilik + `MASTER_BUILD.md` §5 |
| `DEC-004` | Sistem Palet Warna Resmi | 9 Palet Material You (`Nashira Green` default, `Mint & Lavender`, `Samudra Blue`, `Lavender Violet`, `Lime Citrus`, `Krem Hangat`, `Terracotta Coral`, `Rose Quartz`, `Slate Monochrome`) | Evolusi UI `0.0.6-beta` (`tokens.json`) |
| `DEC-005` | Versi Aktif Pengembangan | `1.0.1-rc` (`versionCode = 100013`, standar 4 fase `alpha → beta → rc → stable`) | `shared/domain/models.ts` & `CHANGELOG.md` |
| `DEC-006` | Otoritas Desain Final (`OPEN-001` — Opsi C) | Sistem Desain NASHIRA adalah referensi desain utama dan otoritatif; `WargaKITA-17` hanya referensi visual tambahan opsional. Pemilik memegang otoritas desain akhir. | Keputusan Pemilik (`OPEN-001` — `RESOLVED`, 2026-12-01) |
| `DEC-007` | Arsitektur Navigasi Global v2 (`TASK-01`) | Tepat 5 tujuan utama: `Beranda`, `Bacaan`, `Ibadah`, `Komunitas` (memuat `Workspace Selector`, `Jadwal`, `Petugas`), dan `Akun` (`Settings`), dengan Floating Capsule (Phone), Rounded Rail (Tablet/Foldable), & Rounded Sidebar (Desktop). | Persetujuan Pemilik (`TASK-01`) |
| `DEC-008` | Hirarki Dashboard & Data Integrity (`UX-04` & `UX-11`) | 5 urutan utama `Beranda` (`Continue Reading` -> `Quick Access` -> `Prayer Schedule` -> `My Community` -> `Recent Activity`) + pemisahan ketat data kosong aktual vs `DEMO` baca-saja. | Persetujuan Pemilik (`TASK-02`) |

## Keputusan Terbuka & Status Kebijakan (`OPEN-001`–`OPEN-010`)

| Decision ID | Description | Status | Owner | Impact on Phase 01 | Impact on Phase 02–07 | Current Blocking Status | Recommended Resolution Phase |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `OPEN-001` | Penentuan otoritas desain utama vs referensi `itsmeferry/WargaKITA-17`. | `RESOLVED` *(Opsi C)* | `itsmefsw` | Selesai | Seluruh UI mengikuti Sistem Desain NASHIRA | Tidak memblokir | Selesai (2026-12-01) |
| `OPEN-002` | Sumber otoritatif dan peninjau resmi untuk koleksi `mc`, `yasin`, `tahlil`, dan `doa` | `PENDING` | `itsmefsw` | Tidak ada | Menahan status korpus di `review_required` (belum `published`) | Memerlukan sign-off sebelum `1.1.0` | Sebelum Phase 07 |
| `OPEN-003` | Urutan tahlil lokal baku RT 17 serta bagian adat opsional | `PENDING` | `itsmefsw` | Rendah | Mengonfirmasi urutan final 12 tahap Tahlil RT 17 | Memerlukan sign-off sebelum `1.1.0` | Sebelum Phase 07 |
| `OPEN-004` | Apakah satu peran petugas dapat diisi lebih dari satu orang dalam satu acara | `PENDING` *(v1 single-slot)* | `itsmefsw` | Selesai (slot tunggal) | Memicu migrasi `schemaVersion: 2` (`AssignmentSlot[]`) bila multi-petugas per peran disetujui | Tidak memblokir v1 single-slot | Phase 04/06 jika diubah |
| `OPEN-005` | Apakah satu petugas dapat memenuhi syarat untuk lebih dari satu peran | `RESOLVED_IN_APP` *(Multi-role)* | `itsmefsw` | Multi-checkbox peran pada `PetugasView` | Didukung di `Officer.eligibleRoles: OfficerRoleKey[]` & `syncQueuesWithOfficers` per peran | Tidak memblokir | Selesai di Web PWA |
| `OPEN-006` | Kebijakan majunya antrean rotasi untuk acara yang dibatalkan atau selesai sebagian | `RESOLVED_IN_APP` | `itsmefsw` | Tidak ada | `rotationService.ts`: hanya status `completed` yang memajukan `nextIndex`; `cancelled` tidak pernah memajukan giliran | Tidak memblokir | Selesai di Web PWA |
| `OPEN-007` | Kebijakan enkripsi atau kata sandi untuk berkas ekspor cadangan (*backup* JSON) | `PENDING` *(Plain schema-validated JSON + Merge/Replace konfirmasi)* | `itsmefsw` | Tidak ada | Enkripsi opsional di masa depan (saat ini JSON v1 tervalidasi + konfirmasi 2 langkah) | Tidak memblokir penggunaan lokal | Phase 06 lanjutan / 07 |
| `OPEN-008` | Kebutuhan sinkronisasi awan (*cloud sync*) di masa depan dan penyedia yang disetujui | `PENDING` *(Offline-first)* | `itsmefsw` | Tidak ada | Tetap *offline-first* (`localStorage` + `IndexedDB`); cloud sync di luar rilis awal | Tidak memblokir | Pasca `1.1.0` |
| `OPEN-009` | Sumber audio bacaan, lisensi hak cipta, dan kebijakan unduh luring | `RESOLVED_IN_APP` *(EveryAyah 128kbps + fallback Islamic Network + offline Adzan MP3)* | `itsmefsw` | Aktif di reader & ibadah | Audit ulang hak distribusi komersial bila dipublikasikan ke Play Store | Audit lisensi sebelum rilis toko | Sebelum Phase 07 |
| `OPEN-010` | Lisensi final perangkat lunak (`LICENSE`) dan aset konten | `RESOLVED` *(Proprietary — All Rights Reserved)* | `itsmefsw` | Selesai | Berkas `LICENSE` telah ditetapkan di root repositori bersama atribusi komponen pihak ketiga di `README.md` | Tidak memblokir | Selesai (`LICENSE` & `README.md`) |
