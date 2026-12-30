<p align="center">
  <img src="docs/branding/docs/notice.svg" alt="NOTICE.md" width="100%" />
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/README-12201B?style=for-the-badge" alt="README" /></a>
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/LICENSE-12201B?style=for-the-badge" alt="LICENSE" /></a>
  <a href="COPYRIGHT.md"><img src="https://img.shields.io/badge/COPYRIGHT-12201B?style=for-the-badge" alt="COPYRIGHT" /></a>
  <a href="NOTICE.md"><img src="https://img.shields.io/badge/NOTICE-0F6B4F?style=for-the-badge" alt="NOTICE" /></a>
  <a href="SECURITY.md"><img src="https://img.shields.io/badge/SECURITY-12201B?style=for-the-badge" alt="SECURITY" /></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/CONTRIBUTING-12201B?style=for-the-badge" alt="CONTRIBUTING" /></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/CHANGELOG-12201B?style=for-the-badge" alt="CHANGELOG" /></a>
</p>

## Pemberitahuan Pihak Ketiga & Atribusi

**NASHIRA — Your Islamic Companion** memanfaatkan pustaka sumber terbuka serta layanan eksternal yang tetap tunduk pada ketentuan lisensi masing-masing pemiliknya.

### Pustaka Utama (`package.json`)

| Pustaka | Peran dalam Aplikasi |
| :--- | :--- |
| **React & React DOM** | Kerangka kerja antarmuka pengguna berbasis komponen. |
| **TypeScript** | Pengetikan statis untuk keandalan kode. |
| **Vite & `vite-plugin-pwa`** | Build tool cepat dan dukungan *Progressive Web App* (offline-first). |
| **Tailwind CSS (`@tailwindcss/vite`)** | Sistem utilitas styling dan token tema responsif. |
| **Lucide React** | Ikon vektor antarmuka yang bersih dan konsisten. |
| **Motion** | Transisi dan animasi spring antarmuka. |
| **Adhan (`adhan`)** | Perhitungan jadwal sholat astronomis dan arah kiblat. |
| **Firebase** | Autentikasi opsional, sinkronisasi *Cloud Firestore*, dan hosting. |
| **Google GenAI (`@google/genai`)** | Integrasi kapabilitas AI opsional. |
| **Express & Dotenv** | Utilitas server dan manajemen konfigurasi lokal. |

### Layanan & Sumber Eksternal

| Layanan / Sumber | Fungsi |
| :--- | :--- |
| **Kemenag RI / Data Publik Islam** | Rujukan jadwal sholat dan konten keislaman Nusantara. |
| **EQuran.id API v2 / Kemenag RI (LPMQ)** | Teks Al-Qur'an Mushaf Standar Indonesia, transliterasi Latin, terjemahan Bahasa Indonesia, dan tafsir Kemenag yang dibundel offline di `public/quran/` (sumber data Al-Qur'an EQuran.id adalah Kementerian Agama RI). Terjemahan dan tafsir Kemenag adalah © LPMQ — ditampilkan apa adanya dengan atribusi; redistribusi komersial memerlukan izin resmi. Audio murottal tetap streaming dari CDN EQuran.id dan tidak dibundel. |
| **BMKG** | Informasi prakiraan cuaca untuk latar dinamis Beranda. |
| **GitHub Actions & Releases** | Otomasi build APK Android dan distribusi rilis stabil. |
| **Shields.io** | Pembuatan badge status, navigasi, dan tautan dokumen pada dokumentasi repositori. |

### Catatan Ketersediaan

Fitur yang bergantung pada jaringan (seperti sinkronisasi cloud, streaming audio murottal, cuaca langsung, dan peta masjid terdekat) memerlukan koneksi internet dan mengikuti ketersediaan layanan penyedia masing-masing.

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
