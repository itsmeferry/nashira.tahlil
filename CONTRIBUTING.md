<p align="center">
  <img src="docs/branding/docs/contributing.svg" alt="CONTRIBUTING.md" width="100%" />
</p>

<p align="center">
  <a href="README.md"><img src="https://img.shields.io/badge/README-12201B?style=for-the-badge" alt="README" /></a>
  <a href="LICENSE.md"><img src="https://img.shields.io/badge/LICENSE-12201B?style=for-the-badge" alt="LICENSE" /></a>
  <a href="COPYRIGHT.md"><img src="https://img.shields.io/badge/COPYRIGHT-12201B?style=for-the-badge" alt="COPYRIGHT" /></a>
  <a href="NOTICE.md"><img src="https://img.shields.io/badge/NOTICE-12201B?style=for-the-badge" alt="NOTICE" /></a>
  <a href="SECURITY.md"><img src="https://img.shields.io/badge/SECURITY-12201B?style=for-the-badge" alt="SECURITY" /></a>
  <a href="CONTRIBUTING.md"><img src="https://img.shields.io/badge/CONTRIBUTING-0F6B4F?style=for-the-badge" alt="CONTRIBUTING" /></a>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/CHANGELOG-12201B?style=for-the-badge" alt="CHANGELOG" /></a>
</p>

## Panduan Kontribusi

Terima kasih atas ketertarikan Anda dalam pengembangan **NASHIRA — Your Islamic Companion** (`com.nashira.fsw`).

### Alur Kerja Pull Request

1. Buat branch baru dari `main` dengan penamaan jelas (misalnya `feat/nama-fitur` atau `fix/nama-bug`).
2. Lakukan perubahan secara terfokus dan pastikan tidak ada berkas sensitif (`google-services.json`, API key, keystore) yang ikut ter-stage.
3. Jalankan pemeriksaan build dan pastikan tidak ada error TypeScript maupun lint.
4. Ajukan *Pull Request* ke `main` dengan deskripsi ringkas tentang perubahan, alasan, serta tangkapan layar bila menyentuh UI.

### Aturan Desain & Branding Terkunci

- **Tagline Resmi:** Selalu gunakan **`Your Islamic Companion`** dan **jangan diterjemahkan** ke bahasa lain.
- **Material 3 Expressive & Global No-Border:** Hindari border luar pada kartu/pill (`border: none`); gunakan pemisahan warna *tonal surface* dan **Good Shadow** yang lembut.
- **Performa 60/120Hz Offline-First:** Hindari `backdrop-filter: blur` di dalam daftar scroll panjang dan pastikan seluruh styling penting aman untuk build APK luring.
- **Palet Warna:** Seluruh komponen harus mendukung 10 palet *Material You* (default: **Nashira Green**, termasuk **Burgundy**).

### Kebijakan Versi & Rilis (`SemVer`)

- Gunakan format stabil **`vX.Y.Z`** tanpa sufiks *prerelease* untuk rilis produksi (`make_latest: true`).
- Perbarui versi secara serentak pada `package.json`, `public/version.json`, `shared/domain/models.ts`, `.github/workflows/release-apk.yml`, `README.md`, dan `CHANGELOG.md`.
- Retensi otomatis GitHub Releases dijaga maksimal **10 rilis terbaru**.

<p align="center">
  <img src="docs/branding/readme/footer.svg" alt="NASHIRA — Your Islamic Companion" width="100%" />
</p>
