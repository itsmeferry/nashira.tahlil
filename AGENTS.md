# Panduan Permanen Agen & Pengembang — NASHIRA (`com.nashira.fsw`)

## 1. Tagline Resmi (Wajib Tidak Diterjemahkan)
- Tagline resmi aplikasi NASHIRA adalah: **`Your Islamic Companion`**
- **DILARANG** menerjemahkan, memparafrase, atau mengganti tagline resmi **`Your Islamic Companion`** ke bahasa Indonesia, Melayu, Jawa, Sunda, maupun bahasa daerah/asing lainnya.
- Selalu gunakan konstanta `OFFICIAL_TAGLINE` (`src/data/languages.ts`) dan kunci `heroBadge: 'Your Islamic Companion'` pada seluruh bahasa di `src/data/i18n.ts`, `SplashAndOnboardingModal`, `BerandaView`, `LainnyaView`, `InsightShareStudioModal`, `README.md`, `index.html`, dan `metadata.json`.

## 2. Kebijakan Versi & GitHub Releases
- Seluruh detail mengacu pada [`docs/VERSIONING.md`](docs/VERSIONING.md).
- Setiap rilis stabil berformat `vX.Y.Z` (tanpa akhiran `-alpha`, `-beta`, atau `-rc`) **WAJIB** dipublikasikan dengan `prerelease: false` dan `make_latest: true` (**`Latest release`** hijau).
- Hanya tag yang mengandung `-alpha`, `-beta`, atau `-rc` yang boleh menggunakan `prerelease: true` dan `make_latest: false`.
- Total daftar di **GitHub Releases** wajib **strictly maksimal 10 rilis terbaru** (dibersihkan otomatis oleh workflow `.github/workflows/release-apk.yml`).
- Setiap kali menaikkan versi, wajib menyinkronkan: `package.json`, `public/version.json`, `shared/domain/models.ts`, `.github/workflows/release-apk.yml`, `README.md`, dan `CHANGELOG.md`.

## 3. Desain & Keamanan
- Pertahankan bahasa desain **Android 17 Material You / Material 3 Expressive**, mode Terang/Gelap, serta pendekatan offline-first.
- Jangan pernah meng-commit secret, token GitHub, API key, keystore, atau `google-services.json` ke repositori.
