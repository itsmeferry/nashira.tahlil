# NASHIRA — MASTER UPDATE PROMPT: ANDROID 17 UI POLISH, CLEAN READER, RICH SHOLAT NOTIFICATION & ANTI-FLICKER FIX (`0.0.7-beta`)

Lanjutkan pengembangan workspace **NASHIRA** (`id.nashira.tahlil.fsw`, naikkan versi ke `0.0.7-beta`) tanpa mereset proyek atau menghapus fitur bacaan, data lokal, maupun 12 bahasa yang sudah ada. Terapkan seluruh pembaruan poin 1 hingga 9 di bawah ini dengan fokus pada **desain Android 17 Material You**, **kelancaran animasi 60fps**, dan **perbaikan bug layar berkedip**.

---

## 1. PERBAIKAN BUG KRITIS: LAYAR BERKEDIP / TERASA AUTO-REFRESH
- **Akar Masalah & Solusi**:
  - Isolasi timer hitung mundur sholat (`setInterval` 1 detik) ke dalam komponen kecil tersendiri (`PrayerCountdownTicker`) sehingga detak setiap detik **hanya memperbarui teks angka hitung mundur**, bukan me-*re-render* seluruh `BerandaView` atau `App`.
  - Pastikan tidak ada perubahan `key` dinamis, `useEffect` berantai, atau penulisan ulang `localStorage` berulang setiap detik yang memicu *remount* komponen atau animasi ulang.
  - Pastikan transisi halaman dan interaksi kartu berjalan stabil tanpa kedipan (*zero flicker*).

---

## 2. HILANGKAN SELURUH SCROLLBAR YANG TERLIHAT (VERTICAL & HORIZONTAL)
- Tambahkan aturan CSS global pada `src/index.css` untuk menyembunyikan seluruh bilah gulir (*scrollbar*) baik vertikal maupun horizontal di semua browser dan Android WebView tanpa mematikan fungsi gulir sentuh:
  ```css
  * {
    scrollbar-width: none;
    -ms-overflow-style: none;
  }
  *::-webkit-scrollbar {
    display: none;
    width: 0;
    height: 0;
  }
  ```
- Pastikan tidak ada lagi garis scrollbar di tepi kanan layar maupun di bawah deretan chip kategori horizontal.

---

## 3. GABUNGKAN MENU UPDATE APK KE DALAM `ABOUT NASHIRA`
- **Hapus kartu `App Updates (Update APK)`** dari daftar menu utama halaman **Settings** agar daftar pengaturan lebih ringkas dan bersih.
- Pindahkan seluruh fitur **Cek Update APK Terbaru, Auto-Download & Real Progress Bar (`0%–100%`)** ke dalam halaman **About NASHIRA (Tentang Aplikasi)** dengan kartu khusus bergaya Android 17 yang menampilkan:
  - Versi terpasang (`v0.0.7-beta`) dan status pengecekan rilis terbaru dari GitHub (`https://api.github.com/repos/itsmeferry/nashira.tahlil/releases/latest`).
  - Tombol **Cek Pembaruan** dan bilah progres unduhan nyata (`0%–100%`) lengkap dengan informasi ukuran file (`MB / MB`) serta pemicu instalasi otomatis setelah unduhan selesai.
  - Pertahankan juga pengecekan otomatis saat aplikasi baru dibuka di Beranda (menampilkan popup update jika tersedia versi `.apk` lebih baru).

---

## 4. REDESIGN NOTIFICATION CENTER BERGAYA ANDROID 17 + TOMBOL HAPUS NYATA
- Ubah tampilan modal/drawer **Notification Center** (dari ikon lonceng di header Beranda) agar menyerupai **Laci Notifikasi Android 17 Material You**:
  - Header menampilkan informasi waktu/tanggal ringkas dan ringkasan notifikasi.
  - Setiap item notifikasi berbentuk kartu membulat lembut (`rounded-3xl`) dengan ikon aplikasi, stempel waktu, dan tombol *expand/collapse*.
  - **Bilah Aksi Bawah**: Sediakan dua tombol kapsul di bagian bawah panel: **`Pengaturan notifikasi`** (di kiri) dan **`Hapus` / `Clear Notification`** (di kanan).
  - **Fungsi Hapus Benar-Benar Membersihkan**: Ketika **`Hapus` / `Clear Notification`** diklik, seluruh daftar notifikasi **harus langsung dihapus dari state dan disimpan ke `localStorage`** sehingga benar-benar kosong (tidak muncul kembali saat panel ditutup lalu dibuka lagi, kecuali ada notifikasi baru yang masuk), lalu tampilkan status kosong yang rapi (*Semua notifikasi telah dibersihkan*).

---

## 5. NOTIFIKASI PENGINGAT SHOLAT ATMOSFERIK SESUAI WAKTU REAL
- Rancang kartu notifikasi pengingat sholat (di dalam Notification Center maupun pada payload Web Notification / Service Worker HP) menyerupai gaya **Rich Big-Picture Notification Android 17**:
  - Menampilkan ikon **NASHIRA**, nama aplikasi, judul ajakan sholat yang hangat, kalimat pengingat bermakna, serta **ilustrasi suasana alam & siluet masjid yang berubah otomatis mengikuti kondisi waktu sholat saat itu**:
    1. **Subuh**: Langit fajar biru tua keunguan dengan bintang redup dan siluet masjid.
    2. **Dzuhur**: Langit siang cerah lembut dengan cahaya matahari hangat dan siluet masjid.
    3. **Ashar**: Langit sore keemasan (*golden hour*) dengan siluet masjid.
    4. **Maghrib**: Langit senja jingga-kemerahan saat matahari terbenam dengan siluet masjid.
    5. **Isya**: Langit malam tenang bertabur bintang dan bulan sabit di atas siluet masjid (contoh: *"Isya berjamaah, pahala separuh malam — Hati yang lelah seharian akan kembali segar dengan shalat Isya."*).
  - Sertakan visual suasana real tersebut ke dalam notifikasi sistem HP (`Notification` / Service Worker) agar tampil kaya saat muncul di laci notifikasi Android.

---

## 6. FONT & TAMPILAN JAM DI BERANDA BERGAYA EKSPRESIF ANDROID 17
- Perbarui tipografi dan tata letak jam waktu sholat di **Beranda** agar selaras dengan bahasa desain **Android 17**:
  - Gunakan angka jam besar bergaya **Android 17 Expressive Display** (`font-extrabold`, `tracking-tight`, `tabular-nums`, ukuran proporsional dan tajam) untuk jam waktu sholat berikutnya dan jam lokal.
  - Perbaiki format satuan hitung mundur agar mengikuti bahasa antarmuka yang dipilih secara penuh (misalnya `7 h 17 m 16 s left` saat mode **English**, dan `7 j 17 m 16 d lagi` saat mode **Indonesia**).

---

## 7. PEMBARUAN TOTAL TAMPILAN PEMBACA (MC, YASIN, TAHLIL, DOA & SHALAWAT)
1. **Tata Letak Bersih & Rapi (Mengikuti Referensi Gambar 8)**:
   - **Hapus seluruh kontrol yang menumpuk di bagian atas pembaca** (`Auto-Scroll: Start`, tombol kecepatan `0.5x–2x`, tombol besar `Play Audio`, barisan filter `Ayat 1–20`, `Semua (83)`, serta tombol-tombol ramai di dalam setiap kartu).
   - Gunakan header pembaca yang bersih dan minimalis: tombol kembali (`←`), judul & subjudul (mis. `Surat Yasin · 83 ayat · Makkiyah`), serta 3 ikon ringkas di kanan (**Markah/Bintang**, **Daftar Isi/Kategori**, dan **`Aa`**).
   - **Kartu Ayat Rounded Selang-Seling**: Tampilkan setiap ayat/bagian dalam kartu membulat khas Android 17 (`rounded-3xl`, jarak vertikal rapi) dengan **warna latar permukaan yang berbeda secara selang-seling** (`--nashira-surface-container-low` dan `--nashira-surface-container`) yang otomatis menyesuaikan palet tema aktif.
   - Di dalam setiap kartu ayat, susun elemen secara bersih:
     - Lencana nomor ayat bulat kecil di kanan atas (`1`, `2`, `45`, dst.).
     - Teks **Arab Utsmani** berharakat jelas dengan tipografi yang nyaman dibaca.
     - **Transliterasi Latin** miring (*italic*) dengan garis aksen vertikal tipis di sebelah kiri.
     - **Terjemahan** di bagian bawah dengan kontras yang lembut dan nyaman di mata.
2. **Pindahkan Menu Auto-Scroll ke dalam `Settings`**:
   - Hapus kontrol Auto-Scroll dari layar pembaca.
   - Masukkan pengaturan **Auto-Scroll Bacaan** ke dalam **Settings → Preferensi Bacaan & Audio** dengan desain kartu Android 17 (sakelar *Aktifkan Auto-Scroll otomatis saat membaca* dan pemilih kecepatan *segmented pill* `0.5x`, `1x`, `1.5x`, `2x`). Jika diaktifkan di Settings, pembaca otomatis menggulir halus dan otomatis menjeda saat layar disentuh.
3. **Floating Pill Audio Player Kecil Mengikuti Halaman**:
   - Tambahkan **Floating Audio Pill** mungil berbentuk kapsul (`rounded-full`) bergaya Android 17 yang melayang rapi di bagian bawah layar (di atas floating dock) dan mengikuti halaman saat digulir:
     - Menampilkan tombol bulat kecil **Play / Pause**, nomor ayat yang sedang dilafalkan (mis. `Ayat 1`), serta tombol kecil **Next** / **Stop** tanpa menghalangi teks bacaan.
     - Saat audio diputar, sorot kartu ayat aktif dan aktifkan efek subtitle pada teks Arab & Latin.

---

## 8. PENYEMPURNAAN KESELURUHAN GAYA & FEEL KLIK ANDROID 17 MATERIAL YOU
- Perbarui tipografi global aplikasi agar menggunakan tumpukan font modern bergaya Android 17 (`Plus Jakarta Sans` / `Inter` / `Outfit` untuk UI & angka jam ekspresif, serta `Amiri` / `Scheherazade New` untuk teks Arab).
- Terapkan **Tactile Spring Click Feel** khas Android 17 di seluruh elemen interaktif (kartu, tombol, chip, ikon header, item Settings, dan floating dock): efek tekan lembut responsif (`active:scale-[0.97] transition-all duration-150 ease-out`), sudut membulat konsisten (`rounded-3xl` untuk kartu utama, `rounded-full` untuk pill/tombol), dan kontras warna permukaan yang harmonis pada seluruh **9 palet tema Android 17**.

---

## 9. VERIFIKASI, DOKUMENTASI & LIVE PREVIEW
- Perbarui versi pada `package.json`, `README.md`, dan `CHANGELOG.md` ke `0.0.7-beta` dengan catatan perubahan lengkap.
- Jalankan `npm run lint`, `npm test`, dan `npm run build` hingga nol galat.
- Perbarui **Live Preview** Google AI Studio dan pastikan layar sudah bebas kedipan, tanpa scrollbar terlihat, dan seluruh menu berjalan mulus.