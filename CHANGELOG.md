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

### `v1.4.8` — 2026-12-30 *(Latest)*
- **Audit menyeluruh tahap 1–15**: verifikasi email kini sungguhan lewat tautan Firebase (bukan kode OTP palsu), pusat notifikasi hanya menampilkan yang sudah jatuh tempo, updater tidak lagi menawarkan prerelease ke instalasi stabil, dan seed Ruang Doa masuk 2 per hari secara acak lengkap dengan urutan terbaru di atas tanpa label contoh.
- **Naskah penuh dari sumber terpercaya**: 7 koleksi Maulid lengkap 137 fasal Arab, latin, dan terjemah; Wirid/Ratib naik dari cuplikan menjadi 861 bagian termasuk Dalailul Khairat 8 hizib penuh dan Manaqib Bab 1–8. Catatan jujur: teks lengkap **Ratib al-Muhdhar** belum ditemukan dari sumber valid, entrinya sementara Qasidah Man Ana berlabel jelas, bukan ratib tersebut.
- **Adzan otomatis tanpa batas**: jadwal sholat, pengingat 10 menit, wirid, tahajud, dan dhuha dihitung native per tanggal dari lokasi tersimpan dan memperpanjang sendiri, tetap berbunyi meski aplikasi tidak dibuka berhari-hari dan setelah HP reboot, mengikuti jam adzan tiap tanggalnya.
- **Al-Qur'an offline penuh**: teks Arab, latin, terjemah Indonesia, dan tafsir 6.236 ayat terbundel di aplikasi, bisa dibaca, dicari, dan dibuka per juz tanpa jaringan; audio murottal tetap streaming.
- **Keamanan dan login**: celah `firestore.rules` ditutup di repo (klaim terverifikasi dan username tidak bisa dipalsukan, kuota 3 doa per hari reset 00.00 WIB) — **deploy rules di Firebase Console dilakukan setelah APK ini terpasang**. Login Facebook native di APK disiapkan, tetapi **baru aktif setelah konfigurasi Meta dan secret selesai**; tombol Apple yang belum bisa berfungsi dihapus. PWA lebih jujur: pengingat web bersifat best-effort, jaminan adzan tanpa batas ada di APK.
- **Tampilan dan kerapian**: pagination Komunitas jadi 3 elemen lingkaran, titik, dan pill aksen mengikuti tema; branding Pita N tanpa sabit; color-mix dibersihkan dari CSS WebView; kode mati dan dependensi tak terpakai dihapus; kode Android native dikeluarkan dari workflow rilis 7.164 baris menjadi file script normal.

### `v1.4.7` — 2026-12-30
- Memperbaiki **ikon notifikasi yang terlihat dobel** di panel notifikasi HP: ikon bulat tambahan pada layout notifikasi dihapus, sehingga notifikasi shalat, Nashira Daily, dan adzan kini menampilkan **tepat satu ikon Nashira**.
- Menyesuaikan **ukuran dan jarak teks notifikasi** agar judul dan isi memakai lebar penuh tanpa celah kosong bekas ikon kedua, sementara banner gambar shalat dan tombol **Hentikan Adzan** tetap tampil seperti sebelumnya.

### `v1.4.6` — 2026-12-29

<details>
<summary><strong>Lihat Riwayat Versi Sebelumnya (5 versi)</strong></summary>

- `v1.4.5`
- `v1.4.4`
- `v1.4.3`
- `v1.4.2`
- `v1.4.1`

</details>

Lihat arsip rilis lengkap lainnya di [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
