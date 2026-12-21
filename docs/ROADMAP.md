# Peta Jalan Pengembangan & Gerbang Fase NASHIRA

Setiap fase mengikuti siklus status: `NOT_STARTED` → `IN_PROGRESS` → `READY_FOR_AUDIT` → `APPROVED`.
Perpindahan fase **hanya** boleh dilakukan setelah audit dan persetujuan eksplisit Pemilik (`itsmefsw`).

## Ringkasan Fase 00 – 07

| Fase | Judul | Fokus Utama | Status Saat Ini |
| --- | --- | --- | --- |
| **Phase 00** | Fondasi & Dokumen | Audit ruang kerja, dokumentasi, skema bersama, tata kelola konten, log keputusan | `APPROVED` |
| **Phase 01** | UI/UX Foundation | Design tokens, sistem 9 palet Material You, Global App Shell v2 (5 tujuan), 26 layar (`01.00`–`01.09`) | `APPROVED` *(Baseline TASK-01 disetujui; diselaraskan v2)* |
| **Phase 02** | Implementasi UI | Implementasi penuh layar interaktif, redesign Beranda (*Assalamu'alaikum Hero* + *Prayer Top Card* + *Menu Utama 3×3*), & isolasi data aktual vs `DEMO` (`UX-11`) | `APPROVED` *(Web PWA & APK Beta)* |
| **Phase 03** | Konten Bacaan | Al-Qur'an 30 Juz online-first (`eQuran.id`/`AlQuran Cloud`), 180 Doa Harian, 93 Wirid, 40 Shalawat, 7 Kitab Maulid & Qasidah, 99 Asmaul Husna, MC (10), Yasin (83), Tahlil 3 Versi | `APPROVED` *(Beta aktif; audit akhir pra-1.1.0)* |
| **Phase 04** | Petugas & Rotasi | Mode Komunitas Opsional: CRUD petugas + validasi duplikat, 4 antrean per peran, skip turn, override berdasar alasan, batal tidak memajukan giliran, integrasi Selametan 1–1000 Hari | `APPROVED` *(Web PWA & APK Beta)* |
| **Phase 05** | Pengalaman Membaca | Preferensi bacaan, layar penuh ringkas, markah/lanjut baca Qur'an & Tahlil, auto-scroll eksklusif Qur'an & Yasin, murottal 12 Qari, Kompas Kiblat & Tasbih Digital | `APPROVED` *(Web PWA & APK Beta)* |
| **Phase 06** | Data & Sinkronisasi | Persistensi lokal + IndexedDB hydration + sinkronisasi Kalender HP Android (`CalendarContract` / `.ics`), cache konten online terversi, Firebase Auth & Cloud Firestore opsional (`firestore.rules`), backup/restore JSON & AES-GCM 256-bit, PWA & CI APK | `APPROVED` *(Rilis stabil `v1.1.4`)* |
| **Phase 07** | QA & Release | Audit menyeluruh, pengujian otomatis `155+` kasus, pembersihan repositori & dokumentasi, lisensi (`LICENSE` terpasang), rilis stabil **`v1.1.4`** (`versionCode = 101045`) | `APPROVED` *(Rilis stabil `v1.1.4`)* |

## Capaian Terbaru (`v1.0.x` – `v1.1.4`)

- **Autentikasi & Keamanan Akun**: Login **Google** (native Android Play Services) & **Facebook** (`FacebookAuthProvider`), **Full-Screen Auth Gate** dengan **Mode Offline**, Hero Profile Card dengan **repeating NASHIRA brand pattern** harmonis Light/Dark Mode, segel **`Verified`** dinamis, reservasi `@username`, **Bingkai Avatar V2** + latar hero *staggered* presisi pada *Kelola Profil*, tombol ganti foto bulat ikon saja, serta **Biometric Lock + PIN** cadangan.
- **Komunitas `Ruang Doa` & `Ruang Majelis`**: Feed doa real-time terintegrasi Firestore (kuota harian, anti-spam, moderasi pengembang, paginasi 10/halaman), **FAB & modal `Titip Doa`** tersinkron dengan daftar **Ahli Kubur**, **10 Emoticon Reaksi 3D Glossy Clay** (picker Android 17 tanpa tombol `X`, terkunci maks. 3 ikon langsung), serta **19 Stiker Santri 3D Clay** di picker 2 tab ala WhatsApp pada **Balasan & Doa**.
- **Beranda & `Insight Islami Harian`**: Stacked cards **`Titip Doa`**, bank **105 kutipan harian** (push notifikasi pukul **07:00** dengan kutipan lengkap hari tersebut, 7 hari offline), siluet masjid bertema dinamis, dan **Studio Bagikan Insight PNG** (`9:16`, `4:5`, `1:1`, simpan langsung ke Galeri Android via `MediaStore`).
- **Sensor & Kalender Nusantara**: Engine sensor native **Kompas Kiblat** (`TYPE_ROTATION_VECTOR`, EMA smoothing, peringatan miring, panduan kalibrasi `∞`), serta **Kalender Hijriah & Jawa 3 Lapisan** (`NU / Kemenag` & `Umm al-Qura`, pasaran Jawa, neptu, *Ayyamul Bidh*).
- **Al-Qur’an, Dropdown & Lokalisasi**: Pill **`Juz Amma`** (37 surah Juz 30), carousel 9 Surat Pilihan, penyeragaman **`CleanSelectDropdown`** di seluruh aplikasi, penggabungan **Settings → Profil**, dan audit lokalisasi **12 bahasa** termasuk bahasa daerah.

## Rincian Subfase Phase 01 (UI/UX Foundation)
- `01.00` — Design tokens dan tipografi (`Roboto` + `Noto Naskh Arabic`)
- `01.01` — Sistem warna 9 palet Material You dan mesin tema (Terang / Gelap / Sistem)
- `01.02` — Arsitektur navigasi adaptif v2 (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Profil` — Floating Capsule Phone, Navigation Rail Tablet/Foldable, Persistent Sidebar Desktop)
- `01.03` — Splash, Onboarding 1–3 (`SCR-001`–`SCR-004`), dan Dashboard Beranda (`Assalamu'alaikum` Curved Hero, Prayer Schedule Top Card, Menu Utama 3×3, Stacked Cards `Titip Doa`, `Insight Islami Harian`)
- `01.04` — Empat layar peran petugas (Pemilihan Peran & Panduan MC)
- `01.05` — Antarmuka pembaca (Yasin, Tahlil, Doa, Shalawat, Preferensi Bacaan, Markah, Layar Penuh)
- `01.06` — Layar Komunitas (`Ruang Doa` & `Ruang Majelis`), jadwal, detail acara, daftar petugas, rotasi, penugasan manual/override, dan riwayat
- `01.07` — Layar Profil (digabung dengan pengaturan): akun & keamanan, pengingat sholat, tema 9 palet, 12 bahasa, cadangan/pulihkan, tentang aplikasi, dan pembaruan APK
- `01.08` — Penyempurnaan tata letak web responsif (phone, tablet portrait/landscape, foldable, desktop)
- `01.09` — Audit visual dan persetujuan UI Pemilik
