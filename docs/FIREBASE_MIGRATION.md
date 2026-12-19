# Panduan Migrasi Firebase & Kepemilikan Proyek NASHIRA

Dokumen ini berisi daftar periksa (checklist) resmi migrasi proyek **NASHIRA** ke:
- **Email Pemilik / Kontak Pengembang**: `fsurya1992@gmail.com`
- **Application ID / Package Name**: `com.nashira.fsw`
- **Repositori GitHub**: `itsmeferry/nashira.tahlil`

> **Penting**: Jangan pernah meng-commit file `google-services.json` asli, kunci keystore (`.jks`/`.keystore`), maupun API key rahasia ke dalam repositori GitHub.

## 1. Alihkan Kepemilikan Firebase Console
- [ ] Buka [Firebase Console](https://console.firebase.google.com/) dan pilih proyek NASHIRA.
- [ ] Masuk ke **Project Settings → Users and permissions**.
- [ ] Klik **Add member**, masukkan email **`fsurya1992@gmail.com`**, lalu pilih peran **Owner**.
- [ ] Setelah undangan diterima oleh `fsurya1992@gmail.com`, pastikan akun baru memiliki akses penuh ke Authentication, Firestore, dan Project Settings.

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
- [ ] Aktifkan provider **Google** (pilih email dukungan **`fsurya1992@gmail.com`**).
- [ ] Aktifkan provider **Email/Password** bila ingin mendukung login/registrasi email via `NashiraAuthFlow`.
- [ ] Buka **Authentication → Settings → Authorized domains** dan daftarkan domain produksi, domain preview Cloud Run / AI Studio, serta `localhost`.

## 4. Konfigurasi Web App (`.env`)
- [ ] Daftarkan Web App di **Project Settings → General → Your apps** bila belum tersedia.
- [ ] Salin `.env.example` menjadi `.env` (lokal) atau isi di panel Secrets / Environment Variables:
  - `VITE_FIREBASE_API_KEY`
  - `VITE_FIREBASE_AUTH_DOMAIN`
  - `VITE_FIREBASE_PROJECT_ID`
  - `VITE_FIREBASE_STORAGE_BUCKET`
  - `VITE_FIREBASE_MESSAGING_SENDER_ID`
  - `VITE_FIREBASE_APP_ID`
- [ ] Selama variabel `VITE_FIREBASE_*` belum diisi, NASHIRA tetap berjalan 100% **offline-first** menggunakan penyimpanan lokal.

## 5. Sinkronkan Ulang Repositori di Google AI Studio
- [ ] Masuk ke Google AI Studio menggunakan akun **`fsurya1992@gmail.com`**.
- [ ] Sinkronkan ulang repositori GitHub `itsmeferry/nashira.tahlil`.
- [ ] Verifikasi tidak ada referensi tersisa dari email lama maupun package ID lama sebelum melakukan rilis baru.

## 6. Checklist Verifikasi Migrasi Native (Jika Folder `android/` / Capacitor Tersedia)
- [ ] Perbarui `applicationId` dan `namespace` di `android/app/build.gradle` / `.kts` ke **`com.nashira.fsw`**.
- [ ] Perbarui `appId` di `capacitor.config.*` ke **`com.nashira.fsw`**.
- [ ] Perbarui `AndroidManifest.xml`, `strings.xml`, dan `proguard-rules.pro`.
- [ ] Pastikan file sumber Java/Kotlin berada di direktori `android/app/src/main/java/com/nashira/fsw/` dengan deklarasi `package com.nashira.fsw;`.

## 7. Urutan Aman Migrasi Pengguna APK Lama ke `com.nashira.fsw`
Karena Android menganggap `id.nashira.tahlil.fsw` dan `com.nashira.fsw` sebagai dua aplikasi berbeda, APK baru akan terpasang berdampingan dan tidak menimpa data versi lama. Pastikan URL endpoint cek update (`GITHUB_RELEASES_LATEST_URL` & `GITHUB_RELEASES_LIST_URL`) tetap mengarah ke repositori `itsmeferry/nashira.tahlil` serta naikkan `versionCode` di `public/version.json` (saat ini `100020`).

1. **Export Backup JSON di APK lama** (`id.nashira.tahlil.fsw`) melalui menu **Profile → Settings → Data & Backup** (atau aktifkan **Cloud Sync**).
2. **Install APK baru (`com.nashira.fsw`)** dari tombol **Unduh APK Baru** pada popup pembaruan atau halaman GitHub Releases.
3. **Import JSON / Login Google** di APK baru agar seluruh jadwal, petugas, riwayat, dan markah bacaan pulih utuh.
4. **Uninstall APK lama (`id.nashira.tahlil.fsw`)** setelah memastikan seluruh data di aplikasi baru sudah lengkap.

