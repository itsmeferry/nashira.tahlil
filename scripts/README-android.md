# Script build Android (hasil ekstraksi workflow, audit tahap 15)

Kode native Android Nashira dulu tertanam sebagai heredoc Python raksasa di
`.github/workflows/release-apk.yml` (±7.164 baris). Sekarang file nyata:

| File | Dipanggil dari step | Isi |
| --- | --- | --- |
| `prepare-android.py` | Prepare Capacitor Android Project | Generator native penuh: manifest, bridge JS (notifikasi/adzan tanpa batas, Facebook, biometrik, kompas, widget), `NashiraPrayerScheduleEngine`, receiver boot/maintenance, ikon launcher dinamis, proguard |
| `configure-signing.py` | Configure Persistent Signing & Version Code | versionCode/versionName + signing config persisten di `android/app/build.gradle` |
| `release-notes.py` | Prepare Clean Indonesian Release Notes | `release-notes.md` dari CHANGELOG untuk tag rilis |

Aturan:

- Workflow memanggil `python3 scripts/<nama>.py` dari root repo; env step
  (termasuk secret Facebook dan signing) tidak berubah dan dibaca script lewat
  `os.environ`. Jangan menaruh ekspresi `${{ ... }}` di dalam script.
- Ubah perilaku native di file-file ini, bukan lagi di workflow. Workflow
  hanya orkestrasi: checkout, install, cap sync, salin aset, panggil script,
  build, rilis.
- `android/` hasil generate tidak di-commit; script menulis ke sana saat CI.
