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

### `v1.4.18` — 2027-01-02 *(Latest)*
- **Ikon resmi valid WhatsApp**: WhatsApp Dukungan di `Saluran Kontak` kini memakai SVG resmi Simple Icons (`whatsapp`) di dalam `.nashira-icon-badge` monokrom (`fill="currentColor"`), tanpa kotak hijau neon `#25D366`.
- **4 ikon resmi e-wallet**: modal `Donasi via E-wallet` kini memakai path SVG resmi **ShopeePay** (Simple Icons), **DANA**, **GoPay**, dan **OVO** (Wikimedia Commons) di dalam `.nashira-icon-badge` tanpa kotak warna mencolok.
- **100% selaras 10 tema Material You**: seluruh 3 ikon `Saluran Kontak` (`Email Pengembang`, `WhatsApp Dukungan`, `GitHub Issues`) dan 4 ikon e-wallet otomatis mengikuti `var(--nashira-primary)` pada mode terang maupun gelap.
- **Tetap bersih & responsif**: baris e-wallet tetap menampilkan `Ketuk untuk salin nomor` tanpa nomor HP, tanpa border, tanpa scrollbar, dengan umpan balik sentuh `.nashira-touch`.

### `v1.4.17` — 2027-01-02
- **Tentang NASHIRA ringkas**: deskripsi halaman Tentang NASHIRA kini memakai `OFFICIAL_DESCRIPTION_SHORT` yang singkat dan konsisten dengan `README.md`.
- **Kontras tombol `Hentikan Adzan`**: drawable pill baru `nashira_notif_stop_btn_bg.xml` dengan warna kontras tinggi (`#0F6B4F` terang, `#1E6F52` gelap), teks `#FFFFFF` tegas, tanpa elevation bawaan, dan state pressed lebih gelap.
- **Saluran Kontak rapi & ikon resmi**: baris WhatsApp Dukungan memakai SVG resmi WhatsApp di badge `#25D366` tanpa menampilkan nomor HP, GitHub Issues memakai SVG resmi Octocat, dan seluruh baris seragam memakai ikon kanan `ExternalLink`.
- **Modal QRIS & E-wallet fokus tengah + blur**: dirender via `createPortal(..., document.body)` (`z-[120]`) tepat di tengah layar dengan `backdrop-filter: blur(14px)`, kunci body scroll, tanpa nomor HP, ikon brand resmi ShopeePay/DANA/GoPay/OVO, serta helper global `.nashira-touch` & `.nashira-modal-pop`.

### `v1.4.16` — 2027-01-02
- **Toast kartu rapi**: notifikasi toast global kini kartu radius 20px di atas navigasi bawah dengan ikon resmi, judul dan subjudul terpisah, tombol tutup, dan tidak menutupi isi halaman.
- **QRIS dan e-wallet gratis**: Dukung Nashira kini membuka kode QRIS untuk discan serta daftar ShopeePay, DANA, GoPay, dan OVO yang ketuk untuk menyalin nomor, tanpa potongan penyedia pembayaran.
- **Badge Pendukung sementara**: unggah bukti transfer membuat badge Pendukung langsung aktif sementara di profil dan komunitas, nama masuk Terima Kasih atau Hamba Allah bila anonim, dengan panel pengembang untuk verifikasi atau cabut.
- **Catatan manual**: fitur bukti dan badge memerlukan deploy `firestore.rules` terbaru oleh pengembang sebelum berjalan di produksi; tidak ada verifikasi pembayaran otomatis.


<details>
<summary><strong>Lihat Riwayat Versi Sebelumnya (5 versi)</strong></summary>

- `v1.4.15`
- `v1.4.8`
- `v1.4.7`
- `v1.4.6`
- `v1.4.5`

</details>

Lihat arsip rilis lengkap lainnya di [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
