# Panduan Migrasi Firebase & Kepemilikan Proyek NASHIRA

Dokumen ini berisi daftar periksa (checklist) resmi migrasi proyek **NASHIRA** ke:
- **Email Pemilik / Kontak Pengembang**: `fsurya1992@gmail.com`
- **Application ID / Package Name**: `com.nashira.fsw`
- **Repositori GitHub**: `itsmeferry/nashira.tahlil`
- **Proyek Firebase (Ter-provision Otomatis via AI Studio)**: `prismatic-quarter-h4cnq`
- **Firestore Database ID**: `ai-studio-nashiramigration-04a40251-5f17-47c4-b29e-730c9d77d4ee`

> **Penting**: Jangan pernah meng-commit file `firebase-applet-config.json`, `.env`, `google-services.json`, kunci keystore (`.jks`/`.keystore`/`.p12`), maupun API key rahasia ke dalam repositori GitHub. Seluruh file tersebut sudah masuk `.gitignore`.

## 0. Status Otomatis vs Langkah Manual di Firebase Console

**Sudah otomatis disiapkan oleh AI Studio:**
- [x] Provision proyek Firebase **`prismatic-quarter-h4cnq`** dan database Firestore Enterprise.
- [x] Deploy aturan keamanan Firestore (`firestore.rules`) untuk koleksi privat pemilik `/users/{userId}` dan probe `/test/connection`.
- [x] Integrasi kode client di `src/services/firebase.ts` & `src/services/authService.ts` (Google Sign-In `signInWithPopup` + fallback `signInWithRedirect`, Email/Password, reset password, `onAuthStateChanged`, serta sinkronisasi profil opsional).
- [x] Pemindahan `<NashiraAuthFlow />` menjadi **full-screen auth gate** di depan aplikasi (`src/App.tsx`).

**Langkah manual yang perlu Anda klik sendiri di Firebase Console:**
1. **Daftarkan Aplikasi Android `com.nashira.fsw` + SHA-1 / SHA-256** (di *Project Settings → General → Your apps → Add app → Android*) untuk keystore **Debug** dan **Release**, lalu unduh `google-services.json` (simpan lokal / inject via GitHub Actions Secrets).
2. **Aktifkan provider `Email/Password`** di *Authentication → Sign-in method* (provider Google sudah disiapkan otomatis oleh provisioning AI Studio). Pastikan email dukungan diset ke **`fsurya1992@gmail.com`**.
3. **Tambahkan Domain Produksi ke Authorized Domains** di *Authentication → Settings → Authorized domains* (domain web produksi, domain preview, `localhost`).
4. **Isi variabel `VITE_FIREBASE_*` saat build produksi / GitHub Actions** (salin dari `.env.example`) agar APK dan build web di luar AI Studio ikut tersambung ke Firebase.

## 1. Alihkan / Pastikan Kepemilikan Firebase Console
- [ ] Buka [Firebase Console](https://console.firebase.google.com/) dan pilih proyek **`prismatic-quarter-h4cnq`** (atau proyek produksi pilihan Anda).
- [ ] Masuk ke **Project Settings → Users and permissions**.
- [ ] Pastikan **`fsurya1992@gmail.com`** terdaftar dengan peran **Owner**.

## 2. Daftarkan Aplikasi Android Baru (`com.nashira.fsw`)
- [ ] Di **Project Settings → General → Your apps**, klik **Add app → Android**.
- [ ] Isi **Android package name** dengan **`com.nashira.fsw`**.
- [ ] Isi **App nickname**: `NASHIRA Android`.
- [ ] Daftarkan fingerprint **SHA-1** dan **SHA-256** untuk:
  - Keystore **Debug** (`keytool -list -v -keystore ~/.android/debug.keystore -alias androiddebugkey`)
  - Keystore **Release** (`keytool -list -v -keystore <release.keystore> -alias <key-alias>`)
- [ ] Unduh file **`google-services.json`** terbaru dan simpan secara lokal (atau inject melalui GitHub Actions Secrets saat build APK — jangan di-commit ke repo).

## 3. Aktifkan Autentikasi & Authorized Domains
- [ ] Buka **Authentication → Sign-in method**.
- [ ] Verifikasi provider **Google** aktif (email dukungan **`fsurya1992@gmail.com`**).
- [ ] Aktifkan provider **Email/Password** untuk mendukung login/registrasi email via `NashiraAuthFlow`.
- [ ] Buka **Authentication → Settings → Authorized domains** dan daftarkan domain produksi, domain preview Cloud Run / AI Studio, serta `localhost`.

## 4. Konfigurasi Web App (`.env`)
- [ ] Salin `.env.example` menjadi `.env` (lokal) atau isi di GitHub Secrets / Environment Variables:
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_STORAGE_BUCKET`
  - `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - `VITE_FIREBASE_APP_ID`
  - `VITE_FIREBASE_DATABASE_ID` *(opsional)*
  - `VITE_FIREBASE_OAUTH_CLIENT_ID` *(Web Client ID untuk Native Android Google Sign-In di APK `com.nashira.fsw`)*
- [ ] Selama variabel `VITE_FIREBASE_*` belum diisi di luar AI Studio, NASHIRA tetap berjalan 100% **offline-first** menggunakan penyimpanan lokal tanpa crash.
- [ ] Untuk mengambil **SHA-1 / SHA-256** keystore rilis tanpa menjalankan `keytool` manual, buka halaman ringkasan (*Summary*) run GitHub Actions rilis `v1.0.5-rc+` lalu salin ke Firebase Console (**Project Settings → General → Your apps → Add app → Android `com.nashira.fsw`**).

## 5. Sinkronkan Ulang Repositori di Google AI Studio
- [ ] Masuk ke Google AI Studio menggunakan akun **`fsurya1992@gmail.com`**.
- [ ] Verifikasi tidak ada referensi tersisa dari email lama maupun package ID lama sebelum melakukan rilis baru.

## 6. Checklist Verifikasi Migrasi Native (Jika Folder `android/` / Capacitor Tersedia)
- [ ] Perbarui `applicationId` dan `namespace` di `android/app/build.gradle` / `.kts` ke **`com.nashira.fsw`**.
- [ ] Perbarui `appId` di `capacitor.config.*` ke **`com.nashira.fsw`**.
- [ ] Perbarui `AndroidManifest.xml`, `strings.xml`, dan `proguard-rules.pro`.
- [ ] Pastikan file sumber Java/Kotlin berada di direktori `android/app/src/main/java/com/nashira/fsw/` dengan deklarasi `package com.nashira.fsw;`.

## 7. Urutan Aman Migrasi Pengguna APK Lama ke `com.nashira.fsw`
Karena Android menganggap `id.nashira.tahlil.fsw` dan `com.nashira.fsw` sebagai dua aplikasi berbeda, APK baru akan terpasang berdampingan dan tidak menimpa data versi lama. URL endpoint cek update (`GITHUB_RELEASES_LATEST_URL` & `GITHUB_RELEASES_LIST_URL`) tetap mengarah ke repositori `itsmeferry/nashira.tahlil`, dan `versionCode` di `public/version.json` telah dinaikkan ke **`100033`** (`v1.0.3-rc`).

1. **Export Backup JSON di APK lama** (`id.nashira.tahlil.fsw`) melalui menu **Profile → Settings → Data & Backup** (atau aktifkan **Cloud Sync**).
2. **Install APK baru (`com.nashira.fsw`)** dari tombol **Unduh APK Baru** pada popup pembaruan atau halaman GitHub Releases.
3. **Import JSON / Login Google** di APK baru agar seluruh jadwal, petugas, riwayat, dan markah bacaan pulih utuh.
4. **Uninstall APK lama (`id.nashira.tahlil.fsw`)** setelah memastikan seluruh data di aplikasi baru sudah lengkap.
