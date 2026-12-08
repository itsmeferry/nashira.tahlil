# Nashira — Launcher Icon Pack (Ribbon N + Pixel, Dynamic)

Ikon final yang dipilih Ferry: huruf **N dari satu pita** (konsep F), versi
flat dan clean, **tanpa sabit**, tanpa pola bintang, tanpa efek 3D, tanpa teks.
Sumber: `1000681960.jpg` (diwarna ulang menggunakan palet utama Nashira Green `#176B55` / `#0FA968` & 9 palet Material You).

## Palet warna — dicek dari GitHub

Sumber: `shared/design-tokens/tokens.json` di
https://github.com/itsmeferry/nashira.tahlil (clone 2026-12-06).
Ada **9 palet** di repo, masing-masing light + dark. Default: **Nashira Green**.

| Palet | Primary (light) | PrimaryContainer (light) | Primary (dark) | PrimaryContainer (dark) |
|---|---|---|---|---|
| Nashira Green (`nashira-green`) | `#176B55` | `#CFEFE2` | `#6AD6B4` | `#104C3D` |
| Mint & Lavender (`mint-lavender`) | `#1B6B5A` | `#D2F3EA` | `#7BE3C6` | `#144F42` |
| Samudra Blue (`samudra-blue`) | `#315B85` | `#D7E6F7` | `#8CC0F5` | `#1F4469` |
| Lavender Violet (`lavender-violet`) | `#624699` | `#EAE1FC` | `#CDB6FF` | `#472E77` |
| Lime Citrus (`lime-citrus`) | `#4E6B15` | `#DEF2AA` | `#BEE66C` | `#39520B` |
| Krem Hangat (`krem-hangat`) | `#7C5B3A` | `#F2E2D0` | `#E3BC93` | `#5C4023` |
| Terracotta Coral (`terracotta-coral`) | `#A64430` | `#FADBD3` | `#FFB4A3` | `#7D2F20` |
| Rose Quartz (`rose-quartz`) | `#9E4062` | `#FADCE6` | `#FFB1CB` | `#752B46` |
| Slate Monochrome (`slate-monochrome`) | `#3D4956` | `#DFE6EE` | `#B9C6D4` | `#313D49` |

Baseline tokens: primary `#176B55`, primaryDark `#104C3D`,
secondary `#54745B`, tertiary `#92704C`, blue `#315B85`,
surfaceLight `#F5F8F5`, surfaceDark `#10251F`.

## Dynamic color

Kebijakan dari `tokens.json` (`brand.dynamicColorPolicy`):

- **Android:** `Use system dynamic color scheme on Android 12+ / 17 when enabled; fallback to selected Nashira palette when unsupported.`
- **Web:** `Browser environments do not expose Android system dynamic colors; persist preference for backup parity and deterministically use the selected Nashira Material You palette.`

Artinya di Android 12+/17, kalau dynamic color aktif, launcher memakai
warna sistem; kalau tidak didukung, fallback ke palet Nashira yang dipilih
user di aplikasi. Folder `dynamic/<palet>/<light|dark>/` berisi satu set
lengkap per palet dan per mode:

- `ic_launcher_foreground.png` — pita N satu warna `primary`, transparan
- `ic_launcher_background.png` — latar solid `primaryContainer`
- `ic_launcher_monochrome.png` — pita N warna `onPrimary` (untuk themed icon)
- `icon-<palet>-<mode>.png` — ikon jadi (N `primary` di atas `primaryContainer`)
- `ic_launcher.xml` — adaptive-icon XML untuk set itu

`dynamic/palettes.json` berisi salinan lengkap 9 palet dari `tokens.json`,
supaya build script / theme engine bisa memakai warna yang sama dengan
aplikasi (`src/design-system/tokens.ts` membaca file yang sama).

`PREVIEW_DYNAMIC.png` — lembar pratinjau 9 palet light (baris 1-3) dan
9 palet dark (baris 4-6), masing-masing ikon jadi per palet.

## Isi paket

- `master/` — master 1024: squircle, square full, round, foreground,
  background (gradien `#176B55` → `#0FA968`), monochrome putih + dark.
- `playstore/` — `ic_launcher-playstore.png` 512, siap unggah ke Play Console.
- `pwa/` — `pwa-192x192.png`, `pwa-512x512.png`, `pwa-512x512-maskable.png`.
- `res/mipmap-*/` — `ic_launcher.png`, `ic_launcher_round.png`,
  `ic_launcher_foreground.png`, `ic_launcher_background.png`,
  `ic_launcher_monochrome.png` (mdpi 48 / hdpi 72 / xhdpi 96 /
  xxhdpi 144 / xxxhdpi 192; foreground/background/monochrome 108dp:
  108 / 162 / 216 / 324 / 432).
- `res/mipmap-anydpi-v26/` — `ic_launcher.xml`, `ic_launcher_round.xml`.
- `custom-launcher-pack/` — 512px squircle / square / round / monochrome
  putih, untuk Nova, Lawnchair, Niagara, Smart Launcher, Samsung Theme Park.
- `dynamic/` — 9 palet × light/dark, lihat di atas.

## Cara pakai (Android)

1. Salin isi `res/` ke `android/app/src/main/res/` (atau `res/` proyekmu),
   timpa file lama.
2. Untuk dynamic color per palet: salin set `dynamic/<palet>/<mode>/`
   yang dipilih ke `res/mipmap-*/` (foreground/background/monochrome),
   atau generate dari `dynamic/palettes.json` di build script.
3. Pastikan `AndroidManifest.xml` memakai `android:icon="@mipmap/ic_launcher"`
   dan `android:roundIcon="@mipmap/ic_launcher_round"`.
4. Untuk PWA/web: ganti `public/pwa-192x192.png` dan file 512 dengan
   isi `pwa/`.

Dibuat 2026-12-06. Ikon final: F tanpa sabit.
