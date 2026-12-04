<!-- Historical source notice (2026-12-03): Preserve this original product concept. Earlier single-device/no-mandatory-account assumptions are superseded where they conflict with the current NASHIRA v2.0 Master Builder and Owner Decision Register. See MASTER/MASTER_BUILDER.md and GOVERNANCE/OWNER_DECISION_REGISTER.md. -->

# Konsep Produk NASHIRA

> **Tagline Resmi**: *Your Tahlil Companion*
>
> **Deskripsi Utama**: *Teman digital untuk menemani perjalanan ibadah sehari-hari—mulai dari tahlil, Yasin, shalawat, doa, hingga pengingat sholat dan beragam fitur islami dalam satu aplikasi.*
>
> **Deskripsi Singkat**: *Teman ibadah dalam satu aplikasi. Menemani setiap langkah, memudahkan setiap amalan.*

## 1. Visi & Posisi Produk (Islamic Companion)
NASHIRA adalah aplikasi **Pendamping Ibadah Islami** (*Islamic Companion Application*) dengan fondasi panduan berbasis peran petugas untuk kegiatan tahlil rutin (awalnya dirancang untuk warga **RT 17** dan fleksibel untuk masyarakat luas). Ruang lingkup arah produk NASHIRA terbagi atas empat pilar utama *(catatan: item pengingat sholat, shalawat/maulid/ratib, dan Ruang Ilmu merupakan arah pengembangan produk, belum diaktifkan sebagai fitur penuh pada Phase 01)*:
- **A. Tahlil & Bacaan**: Surat Yasin, Tahlil, Shalawat, Maulid, Ratib, dan Doa.
- **B. Ibadah Harian**: Pengingat waktu sholat, jadwal sholat, dan pengingat amalan harian.
- **C. Ruang Ilmu**: Sumber ilmu Islami, panduan amaliyah, dan referensi keislaman terverifikasi.
- **D. Personal & Tools**: Markah bacaan, penanda ayat & fasal, riwayat bacaan, serta preferensi pribadi (ukuran huruf, 4 tema Material You, dan bahasa).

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
