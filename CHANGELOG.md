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

### `v1.4.10` — 2026-12-30 *(Latest)*
- **FAB Titip Doa rata kanan & flat solid**: membungkus tombol **Titip Doa** di dalam baris khusus `.fab-row` (`justify-content: flex-end`) tepat di bawah **Pagination Pill No. 3** dengan tinggi `44px`, *padding* `0 18px 0 15px`, warna solid tema aktif, dan `box-shadow: 0 8px 20px rgba(0, 0, 0, 0.30)` tanpa *inset shadow*, *glow*, maupun *gradient*.
- **Jarak bawah rapat & presisi**: menghilangkan celah kosong berlebih di atas pagination akibat akumulasi *padding* `AppShell` dan wrapper daftar, sehingga jarak **kartu terakhir → Pagination No. 3 = `18px`**, **Pagination → FAB = `10px`**, dan **FAB → Bottom Nav = `10px`** secara konsisten di semua ukuran layar.
- **Tetap mempertahankan Pagination No. 3 & *smooth scroll***: lingkaran `<`/`>` (`40px`), kapsul angka *sliding window*, `React.startTransition`, dan *auto-scroll* halus ke kartu pertama tidak berubah.

### `v1.4.9` — 2026-12-30
- **Pagination Pill No. 3 (Komunitas / Ruang Doa)**: mengganti pagination dots + tombol `Selanjutnya >` menjadi **lingkaran `<`**, **kapsul angka *sliding window*** (`1 2 3 … 9`), dan **lingkaran aksen `>`** tanpa caption `Hal X / Y`, lengkap getar haptik ringan dan dukungan penuh 10 palet Material You (Terang/Gelap) tanpa border maupun `backdrop-filter: blur`.
- **Dock bawah rapat & *auto-scroll* halus**: menyatukan Pagination Pill No. 3 + tombol **Titip Doa** rapat (`10px` Pagination → Titip Doa → Bottom Nav) dengan *scrim fade* solid dan *padding* bawah daftar `204px`, transisi GPU `page-feed-enter` `200ms`, serta *auto-scroll* halus ke kartu doa pertama via `React.startTransition()` yang menghormati `prefers-reduced-motion`.
- **Stabilitas React / Vite**: menambahkan `resolve.dedupe` dan `optimizeDeps.include` untuk seluruh *entrypoint* React/React DOM guna mencegah benturan instance React (`Invalid hook call` pada `PrayerCardBackdropSvg`).

### `v1.4.8` — 2026-12-30

<details>
<summary><strong>Lihat Riwayat Versi Sebelumnya (5 versi)</strong></summary>

- `v1.4.7`
- `v1.4.6`
- `v1.4.5`
- `v1.4.4`
- `v1.4.3`

</details>

Lihat arsip rilis lengkap lainnya di [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
