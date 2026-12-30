# Arsitektur Teknis NASHIRA (Web PWA & Android Native)

NASHIRA dirancang sebagai dua aplikasi platform dengan **kontrak domain dan skema konten bersama**, sehingga perilaku bisnis pada Web PWA dan Android Native selalu konsisten tanpa memaksakan berbagi kode UI yang mengorbankan kualitas native.

## 1. Peta Platform

| Lapisan | Web PWA (`src/` — Target Pratinjau Aktif) | Android Native (`android/` — Fase Terjadwal) |
| --- | --- | --- |
| **UI Framework** | React 19 + TypeScript + Tailwind CSS v4 | Kotlin + Jetpack Compose + Material 3 |
| **Arsitektur State** | Feature-based modules + React Hooks + `rotationService` + `appStorageService` | MVVM + Unidirectional Data Flow (StateFlow) |
| **Penyimpanan Lokal** | `localStorage` + `IndexedDB` (`nashira_local_db` hydration) + Cache API | Room Database (entitas relasional) + DataStore (preferensi) |
| **Kesiapan Luring** | PWA Manifest + Service Worker (`src/sw.ts`) + `OfflineIndicator` | Offline-first native asset bundle + Room |
| **Navigasi** | Floating Capsule (`<600px`) / Rounded Rail (Tablet & Foldable) / Rounded Sidebar (Desktop) | NavigationBar / NavigationRail / Adaptive Drawer Compose |

## 2. Kontrak Bersama (`shared/`)
Kontrak yang diselaraskan lintas Web dan Android:
1. **Skema Konten (`content.schema.json`)**: Struktur record bacaan `mc`, `yasin`, `tahlil`, `doa` beserta metadata sumber (`source`) dan status validasi (`validation`).
2. **Skema Domain (`domain.schema.json` & `models.ts`)**: Definisi entitas `Officer`, `TahlilSchedule`, `RoleRotationQueue`, `ActivityHistoryRecord` (mencakup `completedAt`, `actualRunNotes`, dan `assignmentsSnapshot` historis yang tetap stabil), `BookmarkItem`, `ReadingPosition`, `ReadingProgressMap`, `AppPreferences`, dan `BackupArchive` (mencakup `onboardingCompleted`, `lastReadingPosition`, `readingProgress`, serta `activityHistory`).
3. **Token Desain (`tokens.json`)**: Nilai warna **9 palet Material You**, skala tipografi, spasi, radius, dan elevasi tonal agar konsisten di CSS maupun Compose.

### Implikasi Migrasi Skema (`schemaVersion`)
- Selama `OPEN-004` masih `PENDING`, `TahlilSchedule.assignments` memetakan setiap peran (`mc`, `yasin`, `tahlil`, `doa`) ke tepat satu slot (`AssignmentSlot | null`).
- Apabila Pemilik menyetujui penugasan lebih dari satu petugas per peran pada Phase 04, skema cadangan perlu ditingkatkan ke `schemaVersion: 2` dengan mengubah slot tunggal menjadi array `AssignmentSlot[]` beserta migrasi otomatis saat impor.

## 3. Persyaratan Khusus Web PWA (Target Fase 01–06 di `src/`)
- Berjalan luring sepenuhnya setelah pemuatan awal untuk bacaan, daftar petugas, jadwal, rotasi, riwayat, markah, perhitungan jadwal sholat Kemenag RI, dan pengaturan tema.
- Navigasi aksesibel via sentuhan (`>= 44×44px`) dan papan ketik.
- Ekspor/impor data pengguna dalam format JSON berversi yang terpisah dari korpus bacaan bawaan.
- Ketika `preferences.dynamicColor` diaktifkan di Web, mesin tema menyimpan nilai tersebut untuk konsistensi backup lintas platform sambil tetap merender palet NASHIRA terpilih (karena browser tidak menyediakan API warna dinamis sistem Android).
- **Jadwal & Notifikasi Sholat PWA (`src/sw.ts`, `prayerTimesService.ts`, `prayerNotificationService.ts`)**:
  - **Kalkulasi Astronomi Offline**: Menggunakan `adhan` dengan parameter **Kemenag RI** (`fajrAngle = 20°`, `ishaAngle = 18°`, `Madhab.Shafi`, *ihtiyati* `+2` menit untuk Subuh/Dzuhur/Ashar/Maghrib/Isya; Imsak = Subuh `-10` menit) dan konversi zona waktu target (`WIB` UTC+7, `WITA` UTC+8, `WIT` UTC+9) terlepas dari zona lokal perangkat.
  - **Basis Wilayah & GPS**: Pencocokan koordinat GPS (`navigator.geolocation.getCurrentPosition`) dengan rumus Haversine ke korpus 120+ Kota/Kabupaten di `src/data/indonesiaRegions.ts` dengan fallback otomatis ke pemilih manual bila izin ditolak/luring, disimpan pada `localStorage` (`nashira_prayer_region_v1` & `nashira_prayer_reminders_v1`).
- **Service Worker (`vite-plugin-pwa` InjectManifest)**: Mengelola precache aset luring, menerima pesan `SCHEDULE_PRAYER_REMINDERS` dan `SHOW_PRAYER_NOTIFICATION`, menjadwalkan ulang otomatis pada pergantian hari `00:00`, dan memfokuskan/membuka jendela aplikasi saat notifikasi diklik.
- **Repositori Konten Online-First & Cache Terversi (`src/services/onlineContentService.ts`)**:
  - **Al-Qur’an 30 Juz (114 Surah)**: Teks Arab, transliterasi Latin, terjemah Indonesia (Kemenag RI), dan tafsir per ayat dibundel offline di `public/quran/` (229 file JSON, lazy-load per surah; generator `scripts/build-quran-bundle.py`, sumber EQuran.id API v2/Kemenag RI) sehingga membaca, juz, dan cari ayat bekerja tanpa jaringan dan tanpa cache perdana. Endpoint online `equran.id`/`api.alquran.cloud` hanya fallback; audio murottal tetap streaming.
  - **Doa Harian & 99 Asmaul Husna**: Mengambil katalog 108 doa (`https://api.myquran.com/v2/doa/semua`) dan 99 Asmaul Husna (`https://api.myquran.com/v2/husna/semua`) dengan pola *online-first* + cache terversi; Dzikir Pagi, Petang, dan Setelah Sholat disimpan di `src/data/dzikirData.ts` dengan atribusi sumber & status `review_required`.
  - **Kompas Kiblat & Tasbih Digital (`src/features/worship/`)**: Arah Kiblat dihitung dengan trigonometri sferis terhadap koordinat Ka’bah (`21.422487° N, 39.826206° E`) menggunakan `DeviceOrientationEvent` dan slider manual fallback; status **Tasbih Digital** (`nashira.tasbih.state.v1`) dan **Terakhir Dibaca Qur’an** (`nashira.quran.lastread.v1`) dihidrasi antara `localStorage` dan `IndexedDB`.

## 4. Persyaratan Khusus Android Native (Target Fase 06)
- Application ID tetap: `com.nashira.fsw`.
- Menggunakan Clean Architecture (`domain`, `data`, `ui`) dengan Room untuk `officers`, `schedules`, `assignments`, `rotation_queues`, `activity_history`, `bookmarks`, dan Proto/Preferences DataStore untuk `theme`, `dynamic_color`, `reading_preferences`, `last_reading_position`, `reading_progress`, dan `onboarding_completed`.
- Mendukung *Dynamic Color* Android 12+/17 (jika diaktifkan pengguna dan tersedia di perangkat) dengan fallback otomatis ke 4 palet bawaan NASHIRA.
- Mendukung layar adaptif ponsel, perangkat lipat (*foldable*), dan tablet.

### 4.1 Spesifikasi Native Android — Jadwal & Pengingat Adzan
Untuk paritas fitur penuh pada build Android Native (`android/`), sistem pengingat sholat harus mengimplementasikan komponen berikut:
1. **Engine Kalkulasi Bersama**: Menggunakan `adhan-kotlin` / port modul Kemenag RI yang identik (`fajrAngle = 20°`, `ishaAngle = 18°`, `Madhab.SYAFI'I`, *ihtiyati* `+2m`) dengan koordinat dan ID wilayah yang sama seperti `indonesiaRegions.ts` serta penyimpanan preferensi di Preferences DataStore (`prayer_region_mode`, `prayer_region_id`, `prayer_lat`, `prayer_lng`, `prayer_tz`, `prayer_lead_minutes`, `prayer_sound_enabled`, `prayer_vibrate_enabled`, toggle per 5 waktu).
2. **Penjadwalan Alarm Presisi (`AlarmManager`)**:
   - Gunakan `AlarmManager.setExactAndAllowWhileIdle(...)` (atau `setAlarmClock(...)` jika izin `SCHEDULE_EXACT_ALARM` / `USE_EXACT_ALARM` aktif pada Android 12–17) dengan `PendingIntent` menuju `PrayerAlarmReceiver : BroadcastReceiver`.
   - Setiap alarm menyertakan `prayerKey`, `leadMinutes`, `timestampMs`, dan `regionName` agar notifikasi tetap berbunyi saat perangkat dalam mode *Doze* atau aplikasi tertutup penuh.
3. **Penjadwalan Ulang Harian (`WorkManager` + `BootReceiver`)**:
   - `PeriodicWorkRequest` setiap 24 jam (atau `OneTimeWorkRequest` pemicu `00:01` waktu wilayah) untuk menghitung ulang 5 waktu sholat hari berjalan dan memperbarui `AlarmManager`.
   - `BroadcastReceiver` untuk `ACTION_BOOT_COMPLETED`, `ACTION_TIMEZONE_CHANGED`, dan `ACTION_TIME_CHANGED` guna memulihkan alarm setelah ponsel dinyalakan ulang atau berpindah zona waktu (`WIB`/`WITA`/`WIT`).
4. **Saluran Notifikasi (`NotificationChannel`)**:
   - Daftarkan saluran **`nashira_prayer_reminders`** (`IMPORTANCE_HIGH`, *enableVibration*, suara adzan/pengingat bawaan `res/raw/adzan_reminder`, `NotificationCompat.VISIBILITY_PUBLIC`) serta izin runtime `POST_NOTIFICATIONS` pada Android 13+.
   - Menyediakan tindakan cepat pada notifikasi (*Buka Aplikasi*, *Senyapkan*).

