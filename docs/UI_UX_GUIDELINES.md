<!-- Historical UI/UX notice (2026-12-03): Preserve this original guide. Current approved navigation and UX decisions are specified in UX_UI/UX_01_NAVIGATION.md through UX_11_GLOBAL_UI_STATES.md and UX_UI/FINAL_UI_UX_SPECIFICATION.md. NASHIRA Design System remains the visual authority. -->

# Panduan UI/UX NASHIRA

## 1. Bahasa, Identitas & Nada Antarmuka
- Identitas merek resmi menggunakan tagline **`Your Tahlil Companion`** dan deskripsi utama Bahasa Indonesia yang ramah, sopan, dan menenangkan.
- Saat **Onboarding**, pengguna dapat memilih **3 Bahasa Utama (`ID` Indonesia, `EN` English, `MS` Bahasa Melayu)**, sedangkan di menu **Settings → Bahasa** tersedia pilihan lengkap (`ID`, `EN`, `MS`, serta 9 bahasa daerah Nusantara).
- Gunakan label navigasi yang langsung dipahami: *Beranda*, *Jadwal*, *Bacaan*, *Petugas*, *Settings*, *Sebelumnya*, *Selanjutnya*.

## 2. Hierarki Lapisan Bacaan (Wajib)
Setiap item bacaan pada layar `Pembaca Yasin`, `Pembaca Tahlil`, dan `Pembaca Doa` menampilkan tiga lapisan berurutan secara visual:
1. **Teks Arab (Atas)**: Aksara Arab lengkap dengan harakat/syakal, arah kanan-ke-kiri (`dir="rtl"`), jarak baris minimal `2.0` agar tanda baca atas/bawah tidak terpotong.
2. **Transliterasi Latin (Tengah — Lapisan Dominan)**: Ditampilkan paling besar, paling kontras, dan paling mudah dipindai karena menjadi acuan utama mayoritas petugas dan jamaah.
3. **Terjemahan Bahasa Indonesia (Bawah — Sekunder)**: Ukuran nyaman dibaca dengan kontras sekunder yang tenang, serta dapat ditampilkan atau disembunyikan sesuai preferensi.

Pengguna dapat mengatur ukuran huruf Arab, Latin, dan terjemahan secara independen di layar **Preferensi Bacaan** (`SCR-011`).

## 3. Arsitektur Navigasi Responsif
- **5 Tujuan Utama**:
  1. `Beranda` — Ringkasan jadwal terdekat, akses cepat 4 peran, lanjut membaca.
  2. `Jadwal` — Kalender bulanan/mingguan, detail acara, riwayat kegiatan.
  3. `Bacaan` — Pemilih peran serta pembaca MC, Yasin, Tahlil, Doa, dan Markah.
  4. `Petugas` — Daftar petugas, form petugas, rotasi per peran, penugasan manual.
  5. `Settings` — Tema, bahasa, pengaturan umum, preferensi bacaan, cadangan/pulihkan, tentang aplikasi.
- **Ponsel (`< 768px`)**: Menggunakan *Bottom Navigation Bar* 5 tab dengan target sentuh minimal `44×44px` dan tinggi total bilah tetap yang ringkas.
- **Tablet & Desktop (`>= 768px`)**: Menggunakan *Material 3 Navigation Rail* di sisi kiri dengan konten utama terstruktur dalam grid multi-kolom (atau kolom baca terpusat `65ch–75ch`).

## 4. Ergonomi Mode Baca
- Menyediakan tombol navigasi *Sebelumnya* dan *Selanjutnya* di area jempol bawah.
- Menyediakan indikator progres (`Ayat X dari 83` / `1 dari N`), tombol markah (*bookmark*), dan mode layar penuh (*fullscreen*) bebas gangguan.

## 5. Otoritas Desain & Status Referensi `WargaKITA-17` (`OPEN-001` — `RESOLVED`)
Sesuai keputusan resmi Pemilik (`itsmefsw`) atas **`OPEN-001` (Opsi C)**:
- **Sistem Desain NASHIRA** (`docs/DESIGN_SYSTEM.md`, `docs/UI_UX_GUIDELINES.md`, `shared/design-tokens/tokens.json`, dan `public/assets/aistudio/nashira_concept_board_1316d1ac.png`) adalah **referensi desain utama dan otoritatif**.
- `https://github.com/itsmeferry/WargaKITA-17` hanya berstatus sebagai **referensi visual tambahan** (*supplementary visual reference only*). NASHIRA **tidak diwajibkan mereplikasi UI/UX `WargaKITA-17`**, meskipun pola visual tertentu dapat dijadikan inspirasi opsional.
- Seluruh keputusan UI/UX selanjutnya wajib memprioritaskan kebutuhan produk NASHIRA, aksesibilitas, kegunaan (*usability*), dan token desain yang telah ditetapkan, dengan Pemilik memegang otoritas desain akhir.
