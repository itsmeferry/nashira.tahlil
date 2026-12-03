<!-- Historical roadmap notice (2026-12-03): Preserve this roadmap as a record of the earlier phase plan. Its phase sequencing and platform assumptions are not the current v2.0 execution authority. See MASTER/MASTER_BUILDER.md, PHASES/PHASE_REGISTER.md and GOVERNANCE/OWNER_DECISION_REGISTER.md. -->

# Peta Jalan Pengembangan & Gerbang Fase NASHIRA

Setiap fase mengikuti siklus status: `NOT_STARTED` → `IN_PROGRESS` → `READY_FOR_AUDIT` → `APPROVED`.
Perpindahan fase **hanya** boleh dilakukan setelah audit dan persetujuan eksplisit Pemilik (`itsmefsw`).

## Ringkasan Fase 00 – 07

| Fase | Judul | Fokus Utama | Status Saat Ini |
| --- | --- | --- | --- |
| **Phase 00** | Fondasi & Dokumen | Audit ruang kerja, dokumentasi, skema bersama, tata kelola konten, log keputusan | `APPROVED` |
| **Phase 01** | UI/UX Foundation | Design tokens, sistem 4 tema, arsitektur navigasi, inventaris komponen, daftar periksa 26 layar (`01.00`–`01.09`) | `READY_FOR_AUDIT` *(01.00–01.09)* |
| **Phase 02** | Implementasi UI | Implementasi penuh 26 layar interaktif dengan data pratinjau berlabel jelas | `NOT_STARTED` |
| **Phase 03** | Konten Bacaan | Pengisian korpus MC, Yasin, Tahlil, Doa dari sumber tervalidasi & alur verifikasi | `NOT_STARTED` |
| **Phase 04** | Petugas & Rotasi | CRUD petugas, antrean rotasi terpisah per peran, penugasan manual, riwayat | `NOT_STARTED` |
| **Phase 05** | Pengalaman Membaca | Preferensi bacaan lengkap, layar penuh, markah/lanjut baca, kesiapan audio opsional | `NOT_STARTED` |
| **Phase 06** | Data & Sinkronisasi | Persistensi IndexedDB penuh, backup/restore JSON, PWA offline, paritas Android Native | `NOT_STARTED` |
| **Phase 07** | QA & Release | Pengujian fungsional, audit konten keagamaan, aksesibilitas, rilis `1.0.0` | `NOT_STARTED` |

## Rincian Subfase Phase 01 (UI/UX Foundation)
- `01.00` — Design tokens dan tipografi (`Roboto` + `Noto Naskh Arabic`)
- `01.01` — Sistem warna 4 palet dan mesin tema (Terang / Gelap / Sistem)
- `01.02` — Arsitektur navigasi adaptif (Bottom Navigation + Navigation Rail)
- `01.03` — Splash, Onboarding 1–3, dan Dashboard
- `01.04` — Empat layar peran petugas (Pemilihan Peran & Panduan MC)
- `01.05` — Antarmuka pembaca (Yasin, Tahlil, Doa, Preferensi Bacaan, Markah)
- `01.06` — Layar jadwal, detail acara, daftar petugas, rotasi, penugasan manual, dan riwayat
- `01.07` — Pengaturan tema, pengaturan umum, cadangan/pulihkan, tentang aplikasi, status kosong/galat, dan izin awal
- `01.08` — Penyempurnaan tata letak web responsif (tablet & desktop)
- `01.09` — Audit visual dan persetujuan UI Pemilik
