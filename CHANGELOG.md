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

### `v1.4.12` — 2026-12-31 *(Latest)*
- **Metode Hijriah dipisahkan**: mode gabungan `NU / Kemenag` dengan offset tetap -1 hari dihapus. Kini ada tiga metode terpisah di panel Hisab: **Kemenag (KHI/SKB)** sebagai default (1 Januari 2027 = 23 Rajab 1448 H, Isra Mikraj 5 Januari), **NU (LF PBNU)** berbasis tabel ikhbar per bulan (1 Januari 2027 = 22 Rajab 1448 H), dan **Umm al-Qura**.
- **Tanggal NU jujur perkiraan**: bulan NU tanpa ikhbar tercatat mengikuti Kemenag sebagai perkiraan dan diberi catatan di aplikasi; tabel ikhbar ditambah saat LF PBNU mengumumkannya.
- **Pasaran Jawa tetap**: hitungan weton tidak berubah (1 Januari 2027 tetap Jumat Pon, neptu 13). Preferensi metode lama otomatis pindah ke default Kemenag.

### `v1.4.11` — 2026-12-30
- **Pagination Pill No. 3 statis (in-flow)**: memindahkan `PaginationPillNo3` keluar dari pembungkus `position: fixed` ke dalam aliran scroll tepat di bawah kartu doa terakhir (`position: static; margin-top: 20px; margin-bottom: 8px;`) agar tidak lagi menutupi teks kartu saat di-scroll.
- **Hanya FAB `Titip Doa` yang `fixed`**: menghapus `.komunitas-action-dock` dan *scrim fade* tinggi sehingga area baca lebih lega, dan membiarkan tombol **Titip Doa** mengambang rata kanan bawah (`right: 16px; bottom: calc(88px + env(safe-area-inset-bottom, 0px)); z-index: 40; height: 44px; padding: 0 18px 0 15px; box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);`).
- **Tampilan No. 3 & *smooth scroll* tetap**: lingkaran `<`/`>` (`40px`), kapsul angka `1 2 3 … 9`, `React.startTransition`, dan *auto-scroll* halus ke kartu pertama tidak berubah.

### `v1.4.10` — 2026-12-30
- **FAB Titip Doa rata kanan & flat solid**: membungkus tombol **Titip Doa** di dalam baris khusus `.fab-row` (`justify-content: flex-end`) tepat di bawah **Pagination Pill No. 3** dengan tinggi `44px`, *padding* `0 18px 0 15px`, warna solid tema aktif, dan `box-shadow: 0 8px 20px rgba(0, 0, 0, 0.30)` tanpa *inset shadow*, *glow*, maupun *gradient*.
- **Jarak bawah rapat & presisi**: menghilangkan celah kosong berlebih di atas pagination akibat akumulasi *padding* `AppShell` dan wrapper daftar, sehingga jarak **kartu terakhir → Pagination No. 3 = `18px`**, **Pagination → FAB = `10px`**, dan **FAB → Bottom Nav = `10px`** secara konsisten di semua ukuran layar.
- **Tetap mempertahankan Pagination No. 3 & *smooth scroll***: lingkaran `<`/`>` (`40px`), kapsul angka *sliding window*, `React.startTransition`, dan *auto-scroll* halus ke kartu pertama tidak berubah.

### `v1.4.9` — 2026-12-30

<details>
<summary><strong>Lihat Riwayat Versi Sebelumnya (5 versi)</strong></summary>

- `v1.4.8`
- `v1.4.7`
- `v1.4.6`
- `v1.4.5`
- `v1.4.4`

</details>

Lihat arsip rilis lengkap lainnya di [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
