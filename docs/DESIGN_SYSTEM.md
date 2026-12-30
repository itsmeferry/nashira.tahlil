# Sistem Desain NASHIRA (Material 3 / Material You)

> **NASHIRA — `Your Islamic Companion`**: *Teman ibadah dalam satu aplikasi. Menemani setiap langkah, memudahkan setiap amalan.*

Sistem desain ini menjadi sumber kebenaran token visual untuk Web PWA (`src/design-system/` dan `src/styles/tokens.css`) serta referensi pemetaan `Color.kt` / `Type.kt` / `Shape.kt` untuk Android Jetpack Compose. Seluruh nilai token didefinisikan secara terstruktur di `shared/design-tokens/tokens.json`.

## 0. Otoritas Desain Final (`OPEN-001` — `RESOLVED`, Opsi C)
Sesuai keputusan resmi Pemilik (`itsmefsw`) atas **`OPEN-001` (Opsi C)**:
1. **Sistem Desain NASHIRA** adalah **referensi desain utama dan otoritatif** (*primary and authoritative design reference*).
2. **`WargaKITA-17`** (`https://github.com/itsmeferry/WargaKITA-17`) hanya berstatus sebagai **referensi visual tambahan** (*supplementary visual reference only*).
3. NASHIRA **tidak wajib mereplikasi** UI/UX `WargaKITA-17`.
4. Seluruh keputusan UI/UX di masa mendatang wajib memprioritaskan kebutuhan produk NASHIRA, aksesibilitas, kegunaan (*usability*), dan token desain NASHIRA yang telah ditetapkan.
5. `WargaKITA-17` dapat memberikan inspirasi opsional untuk pola visual tertentu bila sesuai, dengan Pemilik (`itsmefsw`) memegang otoritas desain akhir.

## 1. Prinsip Estetika
- **Inspirasi Android 17 Material You / Material 3**: Permukaan membulat yang tenang, elevasi tonal ringan (*single-elevation depth*), tanpa tumpukan kartu bersarang, dan pemisahan konten dengan ruang kosong atau garis tipis (*hairline border*).
- **Disiplin Warna 60-30-10**:
  - **60% Kanvas Netral**: Latar utama yang bersih dan tidak menyilaukan mata pada kondisi malam hari.
  - **30% Permukaan Struktural**: Kontainer kartu, rel navigasi, dan pembatas tipis.
  - **10% Aksen Utama**: Tombol aksi primer, tanggal aktif kalender, indikator progres, dan tab navigasi terpilih.

## 2. Sepuluh Palet Tema Android 17 Material You (Grid 2×5)
Setiap palet mendukung mode **Terang (Light)**, **Gelap (Dark)**, dan **Ikuti Sistem (System)**.

| ID Palet | Nama Tampilan | Utama Light | Latar Light | Permukaan Light | Utama Dark | Latar Dark | Permukaan Dark |
| --- | --- | --- | --- | --- | --- | --- | --- |
| `nashira-green` *(default)* | **Nashira Green** | `#176B55` | `#F5F8F5` | `#FFFFFF` | `#6AD6B4` | `#0E1C17` | `#10251F` |
| `mint-lavender` | **Mint & Lavender** | `#1B6B5A` | `#F5F8F7` | `#FFFFFF` | `#7BE3C6` | `#101417` | `#161B1F` |
| `samudra-blue` | **Samudra Blue** | `#315B85` | `#F4F7FB` | `#FFFFFF` | `#8CC0F5` | `#0C141E` | `#111D2B` |
| `lavender-violet` | **Lavender Violet** | `#624699` | `#F8F6FC` | `#FFFFFF` | `#CDB6FF` | `#13101A` | `#1A1624` |
| `lime-citrus` | **Lime Citrus** | `#4E6B15` | `#F7F9F1` | `#FFFFFF` | `#BEE66C` | `#11160B` | `#181E10` |
| `krem-hangat` | **Krem Hangat** | `#7C5B3A` | `#FAF7F2` | `#FFFDF9` | `#E3BC93` | `#18130E` | `#211A13` |
| `terracotta-coral` | **Terracotta Coral** | `#A64430` | `#FBF6F4` | `#FFFFFF` | `#FFB4A3` | `#1A110F` | `#241816` |
| `rose-quartz` | **Rose Quartz** | `#9E4062` | `#FCF6F8` | `#FFFFFF` | `#FFB1CB` | `#1A1014` | `#23171C` |
| `slate-monochrome` | **Slate Monochrome** | `#3D4956` | `#F5F6F8` | `#FFFFFF` | `#B9C6D4` | `#101316` | `#171B20` |
| `burgundy` *(BARU)* | **Burgundy** | `#801531` | `#FCF4F6` | `#FFFFFF` | `#E8829C` | `#120A0D` | `#1D1115` |

> **Catatan Audit Kontras (REV-002)**: Palet *Krem Hangat* mode terang menggunakan `#7C5B3A` sebagai warna aksi utama (`primary`) agar teks putih (`#FFFFFF`) mencapai rasio kontras **6.15:1** (lolos WCAG AA $\ge$ 4.5:1), sementara nilai awal `#92704C` dipertahankan pada token aksen hangat dasar (`nashira.tertiary`).

Token dasar awal dari `MASTER_BUILD.md` §5:
- `nashira.primary`: `#176B55`
- `nashira.primaryDark`: `#104C3D`
- `nashira.secondary`: `#54745B`
- `nashira.tertiary`: `#92704C`
- `nashira.blue`: `#315B85`
- `nashira.surfaceLight`: `#F5F8F5`
- `nashira.surfaceDark`: `#10251F`

## 3. Perilaku Dynamic Color (`dynamicColor`)
- **Android Native (Android 12+ / 17)**: Jika `preferences.dynamicColor` bernilai `true` dan perangkat menyediakan *wallpaper dynamic color*, aplikasi menggunakan skema tonal dinamis sistem (`dynamicLightColorScheme` / `dynamicDarkColorScheme`). Jika perangkat tidak mendukung, sistem otomatis kembali ke palet NASHIRA terpilih.
- **Web PWA**: Peramban web tidak menyediakan token warna dinamis sistem Android. Ketika `dynamicColor` aktif di Web, preferensi tetap disimpan demi paritas cadangan lintas platform, sementara tampilan Web secara deterministik **fallback ke palet NASHIRA yang sedang dipilih** (`nashira-green`, `samudra-blue`, `zamrud-natural`, atau `krem-hangat`) dengan keterangan eksplisit di layar pengaturan tema.

## 4. Tipografi & Strategi Luring (*Offline Fallback*)
- **Latin & Antarmuka**: `'Roboto', system-ui, -apple-system, 'Segoe UI', sans-serif`. Menggunakan `font-variant-numeric: tabular-nums` pada angka jadwal, kalender, dan nomor ayat.
- **Arab (RTL)**: `'Noto Naskh Arabic', 'Amiri', 'Traditional Arabic', serif`, `direction: rtl`, `unicode-bidi: isolate`, `line-height: 2.05` untuk menjamin seluruh harakat tampil sempurna.
- **Perilaku Fallback Luring**: Pada Phase 00–01, font dimuat melalui Google Fonts CDN di `index.html`. Jika perangkat benar-benar luring tanpa cache awal, stack CSS fallback ke font sistem sans-serif/Arabic bawaan OS agar keterbacaan tetap terjaga; pengemasan font `.woff2` lokal untuk cache luring penuh dijadwalkan pada Phase 06.
- **Skala Bacaan Default**:
  - Transliterasi Latin (Dominan): `1.375rem` (`22px`) ponsel / `1.5rem` (`24px`) layar lebar, bobot `500–600`, kontras tertinggi.
  - Teks Arab: `1.625rem` (`26px`) ponsel / `1.875rem` (`30px`) layar lebar, bobot `400–500`.
  - Terjemahan Indonesia: `0.9375rem` (`15px`) – `1rem` (`16px`), `line-height: 1.65`, warna teks sekunder.

## 5. Spasi, Radius, Elevasi Tonal & Breakpoint
Seluruh token ini diekspor konsisten di `shared/design-tokens/tokens.json`, `src/design-system/tokens.ts`, dan `src/styles/tokens.css`:

- **Skala Spasi (`--nashira-space-*`, grid 4px)**: `4px` (`1`), `8px` (`2`), `12px` (`3`), `16px` (`4`), `20px` (`5`), `24px` (`6`), `32px` (`8`), `48px` (`12`).
- **Skala Radius (`--nashira-radius-*`)**: `8px` (`sm`), `12px` (`md`), `16px` (`lg`), `24px` (`xl`), `9999px` (`full`).
- **Elevasi Tonal (`--nashira-elevation-*`)**:
  - `level0`: Datar di atas kanvas (`var(--nashira-bg)`), tanpa bayangan.
  - `level1`: Permukaan kartu standar (`var(--nashira-surface)`), garis tepi 1px `var(--nashira-outline)`, bayangan sangat halus `0 1px 2px rgba(0, 0, 0, 0.04)`.
  - `level2`: Kontainer tonal menonjol (`var(--nashira-surface-container)`), `0 4px 12px rgba(0, 0, 0, 0.06)`.
  - `level3`: Bilah mengambang / sheet / menu (`var(--nashira-surface-high)`), `0 8px 24px rgba(0, 0, 0, 0.10)`.
- **Breakpoint Responsif**:
  - `compact` (`< 600px`): Ponsel potret, Bottom Navigation Bar.
  - `medium` (`600px – 839px`): Tablet kecil, Navigation Rail ringkas.
  - `expanded` (`>= 840px`): Tablet lebar & Desktop (`1440px` baseline), Navigation Rail / Drawer adaptif + layout multi-kolom.

### Sistem Borderless & Floating Title Pill (`v1.4.0`)
- **`ProfileHeaderPill` (`src/components/profile/ProfileHeaderPill.tsx`)**: Header mengambang tanpa border (`border: none`, `border-radius: 999px`, tinggi `38px`, `padding: 0 16px 0 10px`), latar frosted tonal (`backdrop-filter: blur(22px)`), bayangan lembut `0 8px 24px rgba(0,0,0,0.22)`, ikon mini `24×24px`, judul tunggal `13.5px` (`700`), dan titik aksen `6×6px` dengan soft glow di atas fade `104px`.
- **Global No-Border System (`src/styles/profile-settings.css`)**: Seluruh kartu menu, hero card, switch M3, mode tampilan, palet `2×5`, bottom nav bar, dan global toast menggunakan tonal surface & bayangan halus tanpa border luar. Efek `backdrop-filter: blur` **dilarang** pada kartu di dalam daftar scroll (`contain: layout style paint`) demi stabilitas 60/120Hz.
- **Badge Pill `BARU`**: Gradasi `linear-gradient(135deg, #F06288, #B8174E)` tanpa border dengan titik putih berdenyut `4×4px`, tampil pada kartu palet **Burgundy** dan baris **Tema & Mode Tampilan**.

## 6. Arah Ikon Peluncur (Launcher Icon)
Ikon resmi NASHIRA adalah **Pita N** (pilihan Pemilik 2026-12-06): huruf **N** yang dibentuk pita mengalir gradasi zamrud ke limau, **tanpa sabit, tanpa bintang, tanpa kubah** — lihat makna lengkap di `docs/BRAND.md`. Komposisi sentral aman (*safe zone* 80%) untuk *Adaptive Icon* Android (*Foreground*, *Background*, *Monochrome*, *Dark Mode*, *App Drawer*, *Notification*); warna utama **Nashira Green `#176B55`**.
- **Aset Web PWA (`public/`)**: `nashira-icon-transparent.png` (ikon transparan tanpa kotak untuk header Home, Navigation Rail, & Splash), `nashira-icon.png` / `nashira-icon-squircle.png` (*squircle* transparan), `nashira-icon-round.png`, `nashira-icon-square.png` (*apple-touch-icon* / Play Store), `nashira-icon-monochrome.png`, `nashira-icon-preview.png`, dan `icon.svg`.
- **Paket Android Native (`docs/android-launcher-pack/`)**: Berisi paket lengkap 40 berkas (`res/mipmap-anydpi-v26/*`, `res/mipmap-mdpi..xxxhdpi/*`, `master/`, `playstore/`, `custom-launcher-pack/`, `PREVIEW_VERIFICATION.png`, `README_INTEGRASI.md`).

