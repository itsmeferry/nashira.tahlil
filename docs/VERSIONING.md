# Kebijakan Versi NASHIRA

NASHIRA mengikuti aturan siklus rilis 3 tahap yang ditetapkan Pemilik (**maksimal 10 upgrade version** pada setiap tahap sebelum naik ke tahap berikutnya):

| Tahap | Jalur Rilis | Rentang Versi | Batas Upgrade | Tujuan |
| --- | --- | --- | --- | --- |
| **Tahap 1** | **Alpha** | `0.0.1-alpha` – `0.1.0-alpha` | Maksimal 10 versi upgrade | Fondasi proyek, integrasi awal, pengisian fitur inti, dan stabilisasi alpha |
| **Tahap 2** | **Beta** | `0.1.0-beta` – `1.0.0-beta` | Maksimal 10 versi upgrade | Penyempurnaan UX, akurasi sensor & peta, mesin Android 17 Material You, dan uji publik |
| **Tahap 3** | **Release** | `1.0.0` – dst | Maksimal 10 versi upgrade per siklus | Rilis stabil produksi dan pembaruan berkala berikutnya |

## Peta Milestone Versi

### Tahap 1 — Alpha (`0.0.1-alpha` – `0.1.10-alpha`)
- `0.0.1`–`0.0.5` — Fondasi proyek, sistem desain, navigasi adaptif, dan implementasi layar awal.
- `0.1.0-alpha`–`0.1.4-alpha` — Integrasi Al-Qur’an 30 Juz, Wirid (93), Doa (180), Maulid (7 kitab), Tahlil 3 versi, Qari 128kbps, Kalkulator Zakat/Waris, Kalender Hijriah & Weton, dan Adzan anti-ganda.
- `0.1.5-alpha`–`0.1.7-alpha` — Sholat Sunnah Tahajud & Dhuha, zero scrollbar, layanan audio Adzan penuh, keselarasan 1:1 widget HP & pratinjau One UI, serta APK updater real-time.
- `0.1.8-alpha`–`0.1.10-alpha` — Menu Panduan Sholat Wajib & Sunnah, latar masjid 24 jam statis ringan, animasi 10 kondisi cuaca resmi BMKG, Mutaba’ah Ibadah Harian, Mini Audio Bar, dan Masjid & Mushola Terdekat.

### Tahap 2 — Beta (`0.1.0-beta` – `1.0.0-beta`)
- `0.2.0-beta` *(Aktif)* — Transisi resmi ke jalur Beta dengan akurasi **Masjid & Mushola Terdekat** multi-sumber (Overpass + Photon + Nominatim) + perbaikan pin Google Maps (`geo:0,0?q=`), indikator **Pull-to-Refresh lingkaran Material You**, perbaikan getar **hanya pada Tasbih Digital**, serta upgrade mesin & periferal **Android 17 Material You** (Dynamic Color wallpaper native, Edge-to-Edge penuh, akselerasi WebView, Fused/Fresh Location).

## Aturan Perubahan Versi
1. Setiap kenaikan versi wajib tercatat di `CHANGELOG.md` dan `README.md`.
2. Nomor `versionCode` Android wajib meningkat monoton (contoh: `0.1.10-alpha` = `1100`, `0.2.0-beta` = `2000`, `1.0.0` = `100005`) agar pembaruan APK berjalan mulus tanpa error *downgrade*.
3. Setiap tahap rilis maksimal terdiri dari **10 versi upgrade**.
