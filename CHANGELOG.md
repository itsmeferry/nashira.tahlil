<p align="center">
  <img src="docs/branding/docs/changelog.svg" alt="CHANGELOG.md" width="100%" />
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/README-12201B?style=for-the-badge" alt="README" /></a>
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/LICENSE-12201B?style=for-the-badge" alt="LICENSE" /></a>
  <a href="COPYRIGHT.md"><img src="https://img.shields.io/badge/COPYRIGHT-12201B?style=for-the-badge" alt="COPYRIGHT" /></a>
  <a href="NOTICE.md"><img src="https://img.shields.io/badge/NOTICE-12201B?style=for-the-badge" alt="NOTICE" /></a>
  <a href="SECURITY.md"><img src="https://img.shields.io/badge/SECURITY-12201B?style=for-the-badge" alt="SECURITY" /></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/CONTRIBUTING-12201B?style=for-the-badge" alt="CONTRIBUTING" /></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/CHANGELOG-0F6B4F?style=for-the-badge" alt="CHANGELOG" /></a>
</p>

## Riwayat Perubahan Terbaru

Menampilkan **3 versi terbaru** secara langsung (2 versi teratas beserta poin pembaruan singkat) dan **5 versi sebelumnya** di dalam dropdown agar tetap ringkas.

### `v1.4.6` — 2026-12-29 *(Latest)*
- Memperbaiki **logo hijau saat *cold start* Android 12+** dengan memasang 10 tema `Theme.Nashira.Splash.<Palette>` langsung pada masing-masing `<activity-alias>` di `AndroidManifest.xml`, menyalin `adaptive-foreground-432.png` per palet ke `drawable/ic_splash_logo_<slug>.png`, menyediakan `values-v31` & `values-night-v31`, serta menghapus fallback ikon hijau pada `AppTheme.NoActionBarLaunch`.
- Memoles 3 layer **Logo Echo Pulse** WebView mode Terang (`background: transparent; border: none; box-shadow: none;`) agar murni siluet logo transparan tanpa kotak bayangan tipis.
- Mengganti seluruh **5 ikon Bottom Navigation** (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Profil`) untuk state **Idle (outline)** dan **Active (solid filled)** dengan satu keluarga SVG seragam adaptif **10 tema**.
- Mengaktifkan **WhatsApp Dukungan** di menu *Bantuan & Dukungan* menuju **`+62 815-8663-2947`** (`https://wa.me/6281586632947`) melalui helper tautan eksternal / `Intent.ACTION_VIEW` native Android dan menghapus toast **`WA belum diatur`**.

### `v1.4.5` — 2026-12-29
- Memindahkan **Dynamic Splash Screen `v5`** (latar solid, murni logo, rack-focus blur `1.05s`, dan 3 *echo pulse* `6.0s`) ke **layar launch *cold start*** (`DynamicLaunchSplash`), serta mengembalikan **halaman 1 Onboarding** menjadi bersih dan statis.
- Memperbaiki **notifikasi sholat dobel** dengan **1 notification ID deterministik** per waktu sholat & tanggal sehingga notifikasi masuk waktu otomatis menggantikan (*replace*) pengingat 10 menit sebelumnya.
- Menghapus `setLargeIcon` di kanan dan beralih ke layout **`RemoteViews` kustom** agar tampil **1 ikon bulat dinamis bertema aktif di sebelah kiri** (status bar `smallIcon` tetap monokrom transparan bertinta tema).
- Memperbaiki **app shortcuts tekan-tahan** (*Al-Qur'an*, *Kompas Kiblat*, *Tasbih Digital*, *Jadwal Sholat*) dari kotak putih kosong di One UI dengan melepas *static shortcut meta-data* dan merender bitmap `108×108` solid bertema aktif + vektor putih tengah (`54%`).

### `v1.4.4` — 2026-12-29

<details>
<summary><strong>Lihat Riwayat Versi Sebelumnya (5 versi)</strong></summary>

- `v1.4.3`
- `v1.4.2`
- `v1.4.1`
- `v1.4.0`
- `v1.3.1`

</details>

Lihat arsip rilis lengkap lainnya di [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
