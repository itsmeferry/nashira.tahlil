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

### `v1.4.5` — 2026-12-29 *(Latest)*
- Memindahkan **Dynamic Splash Screen `v5`** (latar solid, murni logo, rack-focus blur `1.05s`, dan 3 *echo pulse* `6.0s`) ke **layar launch *cold start*** (`DynamicLaunchSplash`), serta mengembalikan **halaman 1 Onboarding** menjadi bersih dan statis.
- Memperbaiki **notifikasi sholat dobel** dengan **1 notification ID deterministik** per waktu sholat & tanggal sehingga notifikasi masuk waktu otomatis menggantikan (*replace*) pengingat 10 menit sebelumnya.
- Menghapus `setLargeIcon` di kanan dan beralih ke layout **`RemoteViews` kustom** agar tampil **1 ikon bulat dinamis bertema aktif di sebelah kiri** (status bar `smallIcon` tetap monokrom transparan bertinta tema).
- Memperbaiki **app shortcuts tekan-tahan** (*Al-Qur'an*, *Kompas Kiblat*, *Tasbih Digital*, *Jadwal Sholat*) dari kotak putih kosong di One UI dengan melepas *static shortcut meta-data* dan merender bitmap `108×108` solid bertema aktif + vektor putih tengah (`54%`).

### `v1.4.4` — 2026-12-29
- Menghadirkan **Dynamic Splash Screen v5** (latar solid tanpa lingkaran/pill, rack-focus + 3 lapis *echo pulse*), **swatch warna onboarding datar**, serta **anti-flash cold start Android** yang selaras tema aktif sejak frame pertama.
- Memperbaiki **app shortcuts tekan-tahan dinamis** (`Al-Qur'an`, `Kiblat`, `Tasbih`, `Jadwal`) agar otomatis mengikuti seluruh **10 palet warna** termasuk **Burgundy**, serta menjadikan **Floating Header Title Pill** **solid (`opacity: 1`)** bebas bocor teks.
- Menyempurnakan **Notifikasi** (swipe kanan **Hapus** di tab *Sudah Dibaca*, tab *Belum Dibaca* kosong tetap dapat diklik), **Mutaba’ah** (lingkaran cek simetris `22px`, ikon `Sunrise`/`Sunset`), pill **Almarhum/ah** tanpa border, dan seed **Titip Doa** kumulatif **`+2`/hari**.
- Mendesain ulang form **`Buat akun`** (`@username` + acak + saran Islami, kekuatan sandi 5 segmen & konfirmasi), merampingkan **Morphing Audio Pill** (tutup `×` di atas tengah + highlight kata sinkron `audio.currentTime`), serta menjadikan **Firestore** sumber kebenaran utama **Identitas Profil** per UID.

### `v1.4.3` — 2026-12-29

<details>
<summary><strong>Lihat Riwayat Versi Sebelumnya (5 versi)</strong></summary>

- `v1.4.2`
- `v1.4.1`
- `v1.4.0`
- `v1.3.1`
- `v1.3.0`

</details>

Lihat arsip rilis lengkap lainnya di [GitHub Releases](https://github.com/itsmeferry/nashira.tahlil/releases).

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
