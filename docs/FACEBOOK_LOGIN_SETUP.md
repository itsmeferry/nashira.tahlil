# Login Facebook Nashira — Setup Meta + Firebase (Audit Tahap 10)

Kode aplikasi sudah siap: di APK memakai bridge native Facebook SDK
(`NashiraAndroidFacebookAuth`, pola yang sama dengan Google), di web/PWA
memakai popup + redirect Firebase. Login Facebook baru benar-benar jalan
setelah konfigurasi di bawah selesai. **Jangan tempel App Secret / token
apa pun di chat** — semua nilai dimasukkan langsung di dashboard masing-masing.

Urutan aman: kerjakan satu langkah, konfirmasi, baru lanjut.

## 1. Meta for Developers (developers.facebook.com)

1. Buat aplikasi Meta tipe **Consumer** (atau pakai aplikasi Nashira yang
   sudah ada bila pernah dibuat), tambahkan produk **Facebook Login**.
2. App Settings → Basic: catat **App ID** dan **App Secret** (secret hanya
   untuk Firebase di langkah 2, tidak masuk APK/repo).
3. App Settings → Advanced → Security: catat **Client Token**.
4. Facebook Login → Settings:
   - **Valid OAuth Redirect URIs**: tambahkan
     `https://prismatic-quarter-h4cnq.firebaseapp.com/__/auth/handler`
     (sesuaikan bila authDomain Firebase berbeda).
   - Client OAuth Login + Web OAuth Login: **Yes**.
5. Tambahkan platform **Android**:
   - Package name: `com.nashira.fsw`
   - Class name: `com.nashira.fsw.MainActivity`
   - **Key Hashes**: hash rilis (dari keystore penandatangan APK) dan hash
     debug bila perlu. Key hash = SHA-1 sertifikat dalam Base64.
6. Permissions yang dipakai aplikasi hanya `email` dan `public_profile`
   (keduanya tidak butuh App Review untuk login dasar). Pastikan aplikasi
   Meta dalam mode **Live** agar pengguna umum bisa masuk; mode Development
   hanya mengizinkan akun berole di aplikasi Meta.

## 2. Firebase Console — proyek produksi Nashira

Proyek: **`prismatic-quarter-h4cnq`** (`com.nashira.fsw`) — **bukan**
`nawakai-app`. Verifikasi nama proyek di kiri atas sebelum mengubah apa pun.

1. Authentication → Sign-in method → **Facebook**: Enable.
2. Isi **App ID** dan **App Secret** dari langkah 1.2, simpan.
3. Authentication → Settings → Authorized domains: pastikan domain web/PWA
   Nashira dan `localhost` (untuk preview) terdaftar. Domain APK tidak
   memakai daftar ini karena bridge native.

## 3. GitHub Secrets repo `itsmeferry/nashira.tahlil`

Settings → Secrets and variables → Actions, tambahkan dua secret
(nilai dimasukkan Ferry sendiri, satu per satu):

- `FACEBOOK_APP_ID` — App ID dari langkah 1.2 (bukan secret, tapi disimpan
  sebagai secret agar satu jalur).
- `FACEBOOK_CLIENT_TOKEN` — Client Token dari langkah 1.3.

Build APK berikutnya otomatis menyertakan Facebook SDK + bridge native
hanya bila kedua secret ada. Tanpa secret, build tetap sukses dan tombol
Facebook di APK menampilkan pesan jujur bahwa konfigurasi Meta belum ada.

## 4. Tes HP (bukti akhir)

1. Install APK dari bump akhir audit.
2. Ketuk ikon Facebook di layar Masuk → halaman Facebook native terbuka →
   setujui `email` + `public_profile` → masuk ke Beranda, profil terisi
   nama/foto Facebook.
3. Uji konflik: masuk Facebook dengan email yang sama dengan akun Google
   yang sudah ada → pesan menyebut metode Google → masuk Google → Facebook
   tertaut otomatis ke akun yang sama.
4. Batalkan di halaman Facebook → pesan "Proses masuk Facebook dibatalkan.",
   tidak macet di loading.

## Apple

Tombol Apple "Coming soon" dihapus pada tahap 10. Sign in with Apple lewat
Firebase membutuhkan Apple Developer Program berbayar (Services ID, key,
team ID). Tanpa akun itu tombolnya hanya label, jadi tidak ditampilkan.
Bila Ferry nanti punya Apple Developer Program, provider Apple bisa
ditambahkan sebagai tahap tersendiri.
