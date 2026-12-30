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

### `v1.4.7` — 2026-12-30 *(Latest)*
- Memperbaiki **ikon notifikasi yang terlihat dobel** di panel notifikasi HP: ikon bulat tambahan pada layout notifikasi dihapus, sehingga notifikasi shalat, Nashira Daily, dan adzan kini menampilkan **tepat satu ikon Nashira**.
- Menyesuaikan **ukuran dan jarak teks notifikasi** agar judul dan isi memakai lebar penuh tanpa celah kosong bekas ikon kedua, sementara banner gambar shalat dan tombol **Hentikan Adzan** tetap tampil seperti sebelumnya.

### `v1.4.6` — 2026-12-29
- Memperbaiki **logo hijau saat *cold start* Android 12+** dengan memasang 10 tema `Theme.Nashira.Splash.<Palette>` langsung pada masing-masing `<activity-alias>` di `AndroidManifest.xml`, menyalin `adaptive-foreground-432.png` per palet ke `drawable/ic_splash_logo_<slug>.png`, menyediakan `values-v31` & `values-night-v31`, serta menghapus fallback ikon hijau pada `AppTheme.NoActionBarLaunch`.
- Memoles 3 layer **Logo Echo Pulse** WebView mode Terang (`background: transparent; border: none; box-shadow: none;`) agar murni siluet logo transparan tanpa kotak bayangan tipis.
- Mengganti seluruh **5 ikon Bottom Navigation** (`Beranda`, `Bacaan`, `Ibadah`, `Komunitas`, `Profil`) untuk state **Idle (outline)** dan **Active (solid filled)** dengan satu keluarga SVG seragam adaptif **10 tema**.
- Mengaktifkan **WhatsApp Dukungan** di menu *Bantuan & Dukungan* menuju **`+62 815-8663-2947`** (`https://wa.me/6281586632947`) melalui helper tautan eksternal / `Intent.ACTION_VIEW` native Android dan menghapus toast **`WA belum diatur`**.

### `v1.4.5` — 2026-12-29

<details>
<summary><strong>Lihat Riwayat Versi Sebelumnya (5 versi)</strong></summary>

- `v1.4.4`
- `v1.4.3`
- `v1.4.2`
- `v1.4.1`
- `v1.4.0`

</details>

Lihat arsip rilis lengkap lainnya di [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
