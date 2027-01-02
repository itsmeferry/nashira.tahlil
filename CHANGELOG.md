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

### `v1.4.16` — 2027-01-02 *(Latest)*
- **Toast kartu rapi**: notifikasi toast global kini kartu radius 20px di atas navigasi bawah dengan ikon resmi, judul dan subjudul terpisah, tombol tutup, dan tidak menutupi isi halaman.
- **QRIS dan e-wallet gratis**: Dukung Nashira kini membuka kode QRIS untuk discan serta daftar ShopeePay, DANA, GoPay, dan OVO yang ketuk untuk menyalin nomor, tanpa potongan penyedia pembayaran.
- **Badge Pendukung sementara**: unggah bukti transfer membuat badge Pendukung langsung aktif sementara di profil dan komunitas, nama masuk Terima Kasih atau Hamba Allah bila anonim, dengan panel pengembang untuk verifikasi atau cabut.
- **Catatan manual**: fitur bukti dan badge memerlukan deploy `firestore.rules` terbaru oleh pengembang sebelum berjalan di produksi; tidak ada verifikasi pembayaran otomatis.

### `v1.4.15` — 2027-01-02
- **Dukung Nashira**: halaman Bantuan & Dukungan kini memiliki section Dukung Nashira paling atas dengan pilihan nominal Rp10rb/25rb/50rb/Lainnya, pilihan Sekali/Tiap bulan, tombol Donasi via QRIS dan E-wallet/Transfer bank, serta keuntungan pendukung (badge, halaman terima kasih, semua fitur tetap gratis).
- **Catatan jujur**: penyedia pembayaran donasi belum terhubung, jadi tombol menampilkan pesan pembayaran belum aktif dan mengarahkan ke WhatsApp/email pengembang. Tidak ada pembayaran pura-pura.
- **Jumlah komen Komunitas konsisten**: angka komentar pada kartu doa kini sama dengan isi Balasan & Doa, termasuk balasan lokal pengguna berupa teks dan stiker.

### `v1.4.14` — 2027-01-02
- **Login Facebook native di APK**: Facebook SDK asli kini ikut ter-build setelah platform Android + Website ditambahkan di aplikasi Meta Nashira dan secret build `FACEBOOK_APP_ID`/`FACEBOOK_CLIENT_TOKEN` ditambahkan; provider Facebook di Firebase berstatus Enabled. Tombol Facebook di APK tidak lagi berhenti di pesan konfigurasi belum ada.
- **Untuk tes di HP**: rilis ini membuktikan jalur native di perangkat (masuk Beranda, konflik email Google tertaut, pembatalan tidak macet) dengan akun pengembang/admin.
- **Catatan jujur**: aplikasi Meta masih **Unpublished** menunggu verifikasi bisnis, jadi login Facebook untuk pengguna umum belum dibuka.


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
