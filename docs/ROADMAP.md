# Peta Jalan Pengembangan & Gerbang Fase NASHIRA

Setiap fase mengikuti siklus status: `NOT_STARTED` → `IN_PROGRESS` → `READY_FOR_AUDIT` → `APPROVED`.
Perpindahan fase **hanya** boleh dilakukan setelah audit dan persetujuan eksplisit Pemilik (`itsmefsw`).

## Ringkasan Fase 00 – 07

| Fase | Judul | Fokus Utama | Status Saat Ini |
| --- | --- | --- | --- |
| **Phase 00** | Fondasi & Dokumen | Audit ruang kerja, dokumentasi, skema bersama, tata kelola konten, log keputusan | `APPROVED` |
| **Phase 01** | UI/UX Foundation | Design tokens, sistem 9 palet Material You, Global App Shell v2 (5 tujuan), 26 layar (`01.00`–`01.09`) | `APPROVED` *(Baseline TASK-01 disetujui; diselaraskan v2)* |
| **Phase 02** | Implementasi UI | Implementasi penuh layar interaktif, redesign Beranda (*Assalamu'alaikum Hero* + *Prayer Top Card* + *Menu Utama 3×3*), & isolasi data aktual vs `DEMO` (`UX-11`) | `READY_FOR_AUDIT` *(Web PWA)* |
| **Phase 03** | Konten Bacaan | Al-Qur'an 30 Juz online-first (`eQuran.id`/`AlQuran Cloud`), 108 Doa Harian, 99 Asmaul Husna, Dzikir (`review_required`), MC (10), Yasin (83), Tahlil (12), Doa (7), Shalawat (14+) | `READY_FOR_AUDIT` *(menunggu `OPEN-002`/`OPEN-003`)* |
| **Phase 04** | Petugas & Rotasi | Mode Komunitas Opsional: CRUD petugas + validasi duplikat, 4 antrean per peran, skip turn, override berdasar alasan, batal tidak memajukan giliran, riwayat stabil | `READY_FOR_AUDIT` *(Web PWA)* |
| **Phase 05** | Pengalaman Membaca | Preferensi bacaan, layar penuh, markah/lanjut baca Qur'an & Tahlil, auto-scroll, murottal 7 Qari, Kompas Kiblat & Tasbih Digital | `READY_FOR_AUDIT` *(Web PWA)* |
| **Phase 06** | Data & Sinkronisasi | Persistensi lokal + IndexedDB hydration + cache konten online terversi (`ONLINE_CACHE_VERSION = 1`), backup/restore JSON tervalidasi (Merge/Replace), PWA offline; **Android Native APK build belum diverifikasi di sandbox** | `IN_PROGRESS` *(Web PWA selesai; Android native deferred)* |
| **Phase 07** | QA & Release | Audit ChatGPT menyeluruh, audit konten keagamaan (`OPEN-002`), lisensi (`OPEN-010`), rilis `1.0.0` | `NOT_STARTED` |

## Rincian Subfase Phase 01 (UI/UX Foundation)
- `01.00` — Design tokens dan tipografi (`Roboto` + `Noto Naskh Arabic`)
- `01.01` — Sistem warna 9 palet Material You dan mesin tema (Terang / Gelap / Sistem)
- `01.02` — Arsitektur navigasi adaptif v2 (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Akun` — Floating Capsule Phone, Navigation Rail Tablet/Foldable, Persistent Sidebar Desktop)
- `01.03` — Splash, Onboarding 1–3 (`SCR-001`–`SCR-004`), dan Dashboard Beranda (`Assalamu'alaikum` Curved Hero, Prayer Schedule Top Card, Menu Utama 3×3, Continue Reading, Komunitas, Recent)
- `01.04` — Empat layar peran petugas (Pemilihan Peran & Panduan MC)
- `01.05` — Antarmuka pembaca (Yasin, Tahlil, Doa, Shalawat, Preferensi Bacaan, Markah, Layar Penuh)
- `01.06` — Layar Komunitas (`Workspace Selector`), jadwal, detail acara, daftar petugas, rotasi, penugasan manual/override, dan riwayat
- `01.07` — Layar Akun (`Settings`): pengingat sholat, tema 9 palet, 12 bahasa, cadangan/pulihkan 2-langkah, tentang aplikasi, status kosong/galat, dan izin kontekstual
- `01.08` — Penyempurnaan tata letak web responsif (phone, tablet portrait/landscape, foldable, desktop)
- `01.09` — Audit visual dan persetujuan UI Pemilik
