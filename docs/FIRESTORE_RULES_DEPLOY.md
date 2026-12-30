# Deploy firestore.rules — Nashira

Rules di repo (`firestore.rules`) tidak otomatis ter-deploy. Deploy dilakukan
manual oleh Ferry di Firebase Console. Status deploy terakhir belum terverifikasi
sejak 2026-12-21, jadi anggap rules produksi bisa tertinggal dari repo.

## Urutan aman

Deploy rules **setelah** APK hasil bump akhir audit terpasang, karena rules
tahap 9 memasangkan counter komentar (`lastCommentId`), ID laporan
deterministik, dan hari kuota WIB dengan klien baru. APK lama yang belum
update akan gagal mengirim komentar/laporan setelah rules baru aktif
(baca feed, adzan, dan fitur lokal tidak terpengaruh).

## Langkah (satu per satu)

1. Buka https://console.firebase.google.com/ dan pilih proyek
   **`prismatic-quarter-h4cnq`** — ini proyek produksi Nashira
   (`com.nashira.fsw`). **Jangan** pilih `nawakai-app` (itu NawakAi).
   Verifikasi: nama proyek di kiri atas persis `prismatic-quarter-h4cnq`.
2. Menu kiri: **Build → Firestore Database → tab Rules**.
3. Catat/screenshot rules yang sedang aktif (untuk rollback bila perlu).
4. Hapus isi editor, tempel seluruh isi `firestore.rules` dari repo
   (branch main terbaru), lalu klik **Publish**.
5. Verifikasi versi ter-deploy = repo: editor menampilkan penanda
   `currentWibDayKey` dan `canClaimVerified` (cari dengan Ctrl+F di editor).
   Console juga menampilkan waktu publish terakhir di tab Rules.
6. Tes cepat dari aplikasi (akun biasa): titip doa (maks 3/hari, reset
   00.00 WIB), aamiin, komentar, hapus komentar sendiri, laporkan doa.
   Semua harus berhasil; doa ke-4 hari yang sama harus ditolak.
7. Bila ada yang gagal: Publish kembali rules lama dari langkah 3,
   lalu laporkan pesan errornya sebelum mencoba lagi.

## Yang dijaga rules

- Default-deny global; hanya koleksi yang dipakai klien yang dibuka:
  `users`, `usernames`, `prayer_requests` (+ `amens`, `comments`),
  `prayer_daily_quota`, `prayer_reports`, `test/connection`.
  Jadwal majelis tidak memakai Firestore (lokal), seed Ruang Doa murni
  klien dan tidak pernah ditulis ke Firestore.
- Profil owner-only dengan allowlist field/tipe/ukuran; `@itsmefsw`
  hanya bisa diklaim/dipakai akun developer terverifikasi; peran majelis
  di profil bersifat label pilihan pengguna, bukan hak akses server.
- Kuota 3 doa/hari (hari WIB) ditegakkan atomik bersama dokumen doa;
  aamiin 1× per pengguna berpasangan counter; counter komentar
  berpasangan dokumen komentar persis dalam batch yang sama.
- Klaim `isVerified` dan `@username` pada postingan tidak bisa dipalsukan.
- Laporan moderasi write-only, satu laporan per pengguna per doa.
