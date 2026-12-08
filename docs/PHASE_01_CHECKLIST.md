# Daftar Periksa Persiapan UI/UX Phase 01 (26 Layar)

Dokumen ini menjadi panduan implementasi untuk **Phase 01 (`01.00`–`01.09`)** dan **Phase 02** berdasarkan inventaris layar `SCR-001` hingga `SCR-026` pada `MASTER_BUILD.md` §4 serta papan konsep `public/assets/aistudio/nashira_concept_board_1316d1ac.png`.

## Status Subfase Phase 01

| Subfase | Cakupan | Status |
| --- | --- | --- |
| `01.00` | Design tokens, spasi, radius, elevasi, & tipografi (`Roboto` + `Noto Naskh Arabic`) | `APPROVED` |
| `01.01` | Sistem 9 palet warna Material You & mesin tema (Terang / Gelap / Sistem) | `APPROVED` |
| `01.02` | Arsitektur navigasi adaptif v2 (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun`) | `APPROVED` *(Disetujui Pemilik)* |
| `01.03` – `01.07` | Implementasi 26 layar UI (`SCR-001`–`SCR-026`) terintegrasi di Web PWA | `IMPLEMENTED` *(v2 Master Builder)* |
| `01.08` – `01.09` | Penyempurnaan responsif (Phone/Tablet/Foldable/Desktop), Beranda UX-04/UX-11, & audit akhir | `READY_FOR_AUDIT` |

## Daftar Periksa Layar (`SCR-001` – `SCR-026`)

| ID | Layar | Tab / Rute Induk | Komponen Utama yang Dibutuhkan | Status |
| --- | --- | --- | --- | --- |
| `SCR-001` | Splash | Awal Aplikasi | Logo transparan resmi NASHIRA (`/nashira-icon-transparent.png`), gradien zamrud, siluet masjid, versi `0.0.10-beta` | Terpasang (`App.tsx`) |
| `SCR-002` | Onboarding 1 | Awal Aplikasi | Ilustrasi masjid, pemilih 3 bahasa utama (`ID`/`EN`/`MS`), indikator 3 titik | Terpasang (`App.tsx`) |
| `SCR-003` | Onboarding 2 | Awal Aplikasi | Ringkasan fitur v2 (Tahlil & Shalawat, Ibadah Kemenag RI, Komunitas & Rotasi, 9 Tema) | Terpasang (`App.tsx`) |
| `SCR-004` | Onboarding 3 | Awal Aplikasi | Kesiapan *offline-first* (`IndexedDB` + JSON Backup), CTA *Mulai Gunakan* | Terpasang (`App.tsx`) |
| `SCR-005` | Dashboard | Beranda | Hirarki UX-04 (`Continue Reading -> Quick Access -> Prayer Schedule -> My Community -> Recent Activity`) & isolasi `DEMO` (`UX-11`) | Terpasang (`BerandaView.tsx`) |
| `SCR-006` | Role Selection | Bacaan | Daftar 4 peran petugas + akses Shalawat 14+ & Markah | Terpasang (`BacaanHub.tsx`) |
| `SCR-007` | MC Guide | Bacaan | **Tampilan Utuh** 10 tahap MC + lompat cepat, prev/next, fullscreen, & mode *Per Bagian* | Terpasang (`ContinuousReader.tsx`) |
| `SCR-008` | Yasin Reader | Bacaan | **Tampilan Utuh** bersegmen (20 ayat per blok + semua 83 ayat), Arab atas + Latin dominan + Terjemah bawah, markah, prev/next, fullscreen | Terpasang (`ContinuousReader.tsx`) |
| `SCR-009` | Tahlil Reader | Bacaan | **Tampilan Utuh** 12 rangkaian dzikir + penghitung ketuk inline, prev/next, fullscreen | Terpasang (`ContinuousReader.tsx`) |
| `SCR-010` | Doa Reader | Bacaan | **Tampilan Utuh** 7 rangkaian doa penutup/arwah + lompat cepat, prev/next, fullscreen | Terpasang (`ContinuousReader.tsx`) |
| `SCR-011` | Reading Preferences | Bacaan / Akun | Sakelar tampilkan Arab/Latin/Terjemah, slider ukuran huruf independen, kecepatan audio & auto-scroll | Terpasang (`BacaanHub.tsx` / `LainnyaView.tsx`) |
| `SCR-012` | Schedule Calendar | Komunitas | Grid kalender bulanan, filter tanggal klik, kartu agenda mendatang (`JadwalView`) | Terpasang (`KomunitasHub.tsx`) |
| `SCR-013` | Create/Edit Event | Komunitas | Form judul, tanggal lokal, waktu, lokasi bebas hardcoded `RT 17`, catatan | Terpasang (`JadwalView.tsx`) |
| `SCR-014` | Event Detail | Komunitas | Ringkasan acara, daftar petugas pada 4 peran, aksi selesai/batal/hapus | Terpasang (`JadwalView.tsx`) |
| `SCR-015` | Officer Roster | Komunitas | Daftar petugas, pencarian, filter peran/status aktif, tombol tambah & hapus | Terpasang (`PetugasView.tsx`) |
| `SCR-016` | Officer Form | Komunitas | Form nama tampilan + validasi duplikat nama & kelayakan peran | Terpasang (`PetugasView.tsx`) |
| `SCR-017` | Rotation Settings | Komunitas | 4 antrean per peran terpisah, pratinjau petugas berikutnya, aksi *Lewati/Pulihkan* | Terpasang (`PetugasView.tsx`) |
| `SCR-018` | Manual Assignment | Komunitas | Penunjukan/penggantian petugas per peran + validasi wajib alasan *override* | Terpasang (`PetugasView.tsx`) |
| `SCR-019` | Activity History | Komunitas | Daftar acara selesai/batal beserta `assignmentsSnapshot` historis yang tidak berubah | Terpasang (`JadwalView.tsx`) |
| `SCR-020` | Bookmarks | Bacaan | Daftar markah ayat/bagian tersimpan & lanjut membaca | Terpasang (`BacaanHub.tsx`) |
| `SCR-021` | Theme Settings | Akun | Pemilih 9 palet Material You & mode Terang/Gelap/Sistem | Terpasang (`LainnyaView.tsx`) |
| `SCR-022` | General Settings | Akun | Tautan preferensi bacaan, 12 bahasa, pengaturan audio & auto-scroll, pengingat sholat (`Ibadah`) | Terpasang (`LainnyaView.tsx` / `IbadahHub.tsx`) |
| `SCR-023` | Backup & Restore | Akun | Ekspor/impor JSON tervalidasi skema (`schemaVersion: 1`) + konfirmasi 2 langkah `Gabung`/`Timpa` | Terpasang (`LainnyaView.tsx`) |
| `SCR-024` | About | Akun | Ikon resmi, versi `0.0.10-beta`, ID `id.nashira.tahlil.fsw`, updater APK, & putar ulang Pengenalan | Terpasang (`LainnyaView.tsx`) |
| `SCR-025` | Empty/Error States | Global | Komponen status kosong terintegrasi & banner indikator luring (`OfflineIndicator`) | Terpasang (`EmptyAndErrorState.tsx`, `PWAInstallBanner.tsx`) |
| `SCR-026` | First-Run Permissions | Global | Permintaan izin lokasi/notifikasi kontekstual hanya saat fitur membutuhkannya | Terpasang (`usePrayerTracker.ts`) |
