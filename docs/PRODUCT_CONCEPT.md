# Konsep Produk NASHIRA

> **Tagline Resmi**: *Your Islamic Companion*
>
> **Deskripsi Utama**: *Teman ibadah Islami dalam satu aplikasi—membaca Al-Qur’an, menjaga jadwal sholat, arah kiblat, dzikir harian, tasbih, hingga panduan tahlil komunitas secara rapi dan menenangkan.*
>
> **Deskripsi Singkat**: *Teman ibadah harian Anda. Al-Qur’an, sholat, dzikir, doa, dan pendamping tahlil dalam satu aplikasi.*

## 1. Visi & Posisi Produk (Core Islamic Companion + Optional Community Mode)
NASHIRA diposisikan sebagai aplikasi **Core Islamic Companion** (`Your Islamic Companion`) dengan **Mode Komunitas Opsional** (*Workspace Tahlil Majelis* di bawah tab `Komunitas`) serta arsitektur **Online-First + Cache Terversi (`IndexedDB`)**. Ruang lingkup pilar produk NASHIRA:
- **A. Ibadah Harian Inti**: Jadwal sholat Kemenag RI berbasis GPS/manual (120+ kota/kabupaten `WIB`/`WITA`/`WIT`), pengingat Adzan, **Kompas Kiblat** trigonometri sferis, dan **Tasbih Digital**.
- **B. Bacaan & Khazanah Utama**: **Al-Qur’an 30 Juz (114 Surah)** (*online-first* via `eQuran.id` / `AlQuran Cloud` dengan cache per surah & audio per ayat), **Dzikir Setelah Sholat / Pagi & Petang**, **108 Doa Harian** (`MyQuran API`), dan **99 Asmaul Husna**.
- **C. Tahlil & Shalawat**: Pembawa Acara MC (10 tahap), Surat Yasin (83 ayat), Tahlil (12 susunan), Doa Arwah (7 bagian), dan Shalawat Masyhur (14+).
- **D. Personalisasi & Komunitas Opsional**: Posisi lanjut baca terpadu (Qur'an & Tahlil), markah, preferensi pembaca & 7 Qari, 9 tema Material You, 12 bahasa, cadangan JSON tervalidasi, serta ruang majelis opsional untuk jadwal & rotasi petugas.

## 2. Pengguna & Empat Peran Petugas Resmi

| Kunci Peran | Nama Peran | Tanggung Jawab Utama |
| --- | --- | --- |
| `mc` | **Pembawa Acara** | Membuka acara, memandu transisi antar bagian, dan menutup acara |
| `yasin` | **Pembaca Yasin** | Memimpin pembacaan Surah Yasin (83 ayat) |
| `tahlil` | **Pembaca Tahlil** | Memimpin rangkaian dzikir dan tahlil sesuai urutan yang disepakati |
| `doa` | **Pembaca Doa** | Memimpin doa penutup dan doa arwah |

Selain keempat petugas, aplikasi juga mendukung **Pengurus RT/Komunitas** (pengelola jadwal dan rotasi) serta **Jamaah Umum** yang ingin mengikuti bacaan secara mandiri.

## 3. Aturan Rotasi Petugas (Domain Rules)
- Setiap peran (`mc`, `yasin`, `tahlil`, `doa`) memiliki **antrean rotasi terpisah** (bukan satu antrean gabungan).
- Mendukung **penunjukan manual** maupun **penunjukan otomatis berurutan**.
- Pengurus dapat melewati (*skip*), mengganti (*replace*), atau menonaktifkan sementara seorang petugas.
- Riwayat penugasan aktual pada acara yang telah berlangsung **tidak boleh berubah diam-diam** ketika daftar petugas diperbarui.
- Acara yang dibatalkan tidak boleh memajukan giliran secara tidak terduga.

## 4. Batasan Rilis Awal (`0.0.1-beta` – `1.0.0`)
- Perangkat tunggal, *offline-first*, tanpa login wajib.
- Tidak ada fitur jejaring sosial publik, chat, donasi/pembayaran, atau backend awan wajib pada rilis awal.
- Tidak menggunakan teks keagamaan hasil generasi AI tanpa tinjauan manusia dan sumber yang dapat dilacak.
