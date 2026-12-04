<!-- Historical Phase 01 checklist notice (2026-12-03): Preserve the original 26-screen checklist and its recorded historical statuses. It is not a substitute for the current approved UX-01–UX-11 specifications or final visual audit. See PHASES/PHASE_01_UX_FOUNDATION_RECORD.md and UX_UI/FINAL_UI_UX_SPECIFICATION.md. -->

# Daftar Periksa Persiapan UI/UX Phase 01 (26 Layar)

Dokumen ini menjadi panduan implementasi untuk **Phase 01 (`01.00`–`01.09`)** dan **Phase 02** berdasarkan inventaris layar `SCR-001` hingga `SCR-026` pada `MASTER_BUILD.md` §4 serta papan konsep `public/assets/aistudio/nashira_concept_board_1316d1ac.png`.

## Status Subfase Phase 01

| Subfase | Cakupan | Status |
| --- | --- | --- |
| `01.00` | Design tokens, spasi, radius, elevasi, & tipografi (`Roboto` + `Noto Naskh Arabic`) | `APPROVED` |
| `01.01` | Sistem 4 palet warna & mesin tema (Terang / Gelap / Sistem) | `APPROVED` |
| `01.02` | Arsitektur navigasi adaptif (Bottom Bar + Navigation Rail) | `APPROVED` *(Disetujui Pemilik)* |
| `01.03` – `01.07` | Implementasi 26 layar UI (`SCR-001`–`SCR-026`) dengan data pratinjau | `APPROVED` *(Dilanjutkan ke 01.08–01.09 dengan revisi)* |
| `01.08` – `01.09` | Penyempurnaan responsif (`React.lazy`), revisi Beranda, ikon resmi, pembaca utuh & audit visual akhir | `READY_FOR_AUDIT` |

## Daftar Periksa Layar (`SCR-001` – `SCR-026`)

| ID | Layar | Tab / Rute Induk | Komponen Utama yang Dibutuhkan | Status |
| --- | --- | --- | --- | --- |
| `SCR-001` | Splash | Awal Aplikasi | Logo transparan resmi NASHIRA (`/nashira-icon-transparent.png`), gradien zamrud, siluet masjid, versi `0.0.5-beta` | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-002` | Onboarding 1 | Awal Aplikasi | Ilustrasi masjid, tujuan produk, indikator 3 titik | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-003` | Onboarding 2 | Awal Aplikasi | Ringkasan 4 peran petugas (`mc`, `yasin`, `tahlil`, `doa`) | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-004` | Onboarding 3 | Awal Aplikasi | Kesiapan *offline-first*, CTA *Mulai Gunakan* | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-005` | Dashboard | Beranda | Header bersih dengan ikon transparan (tanpa tombol Tema), kartu hero mint-emerald + lencana bronze, kegiatan berikutnya, 4 peran | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-006` | Role Selection | Bacaan | Daftar 4 peran petugas dengan deskripsi panduan | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-007` | MC Guide | Bacaan | **Tampilan Utuh** (*default*) seluruh tahap MC + lompat cepat & opsi mode *Per Bagian* | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-008` | Yasin Reader | Bacaan | **Tampilan Utuh** bersegmen (20 ayat per blok + pilih ayat), Arab atas + Latin dominan + Terjemah bawah, markah, fullscreen | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-009` | Tahlil Reader | Bacaan | **Tampilan Utuh** seluruh rangkaian dzikir dengan penghitung ketuk inline, lompat cepat, & opsi *Per Bagian* | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-010` | Doa Reader | Bacaan | **Tampilan Utuh** (*default*) seluruh rangkaian doa penutup/arwah + lompat cepat & opsi *Per Bagian* | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-011` | Reading Preferences | Bacaan / Settings | Sakelar tampilkan Arab/Latin/Terjemah, slider ukuran huruf independen | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-012` | Schedule Calendar | Jadwal | Grid kalender bulanan/mingguan, penanda tanggal, kartu acara mendatang | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-013` | Create/Edit Event | Jadwal | Form judul, tanggal lokal, waktu, lokasi/tuan rumah, catatan | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-014` | Event Detail | Jadwal | Ringkasan acara, daftar petugas pada 4 peran, aksi mulai/ubah/batal | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-015` | Officer Roster | Petugas | Daftar petugas, pencarian, filter peran/status aktif, tombol tambah | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-016` | Officer Form | Petugas | Form nama tampilan, kelayakan peran, status aktif | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-017` | Rotation Settings | Petugas | Antrean per peran terpisah, pratinjau petugas berikutnya, kebijakan lewati | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-018` | Manual Assignment | Jadwal / Petugas | Penunjukan/penggantian petugas per peran + catatan alasan override | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-019` | Activity History | Jadwal | Daftar acara selesai/batal beserta petugas historis yang tidak berubah | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-020` | Bookmarks | Bacaan / Settings | Daftar markah ayat/bagian tersimpan & lanjut membaca | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-021` | Theme Settings | Settings | Pemilih 4 palet (`Nashira Green`, `Samudra Blue`, `Zamrud Natural`, `Krem Hangat`) & mode | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-022` | General Settings | Settings | Tautan preferensi bacaan, bahasa, pengaturan audio fase lanjut | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-023` | Backup & Restore | Settings | Ekspor/impor JSON berversi, dialog konfirmasi gabung/timpa | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-024` | About | Settings | Ikon transparan & pratinjau paket ikon resmi lengkap (`res/mipmap`, `master`, `playstore`), versi `0.0.5-beta`, ID `id.nashira.tahlil.fsw`, pemilik `itsmefsw` | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-025` | Empty/Error States | Global | Komponen status kosong (tanpa jadwal/petugas) & galat penyimpanan | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
| `SCR-026` | First-Run Permissions | Global | Permintaan izin kontekstual hanya saat fitur membutuhkannya | Pratinjau Terpasang (`READY_FOR_AUDIT`) |
