import type { AppLanguageCode } from './languages';

export interface AppStrings {
  nav: {
    beranda: string;
    jadwal: string;
    bacaan: string;
    petugas: string;
    settings: string;
    communityFooter: string;
    offlineFooter: string;
    back: string;
    lightMode: string;
    darkMode: string;
    chooseLang: string;
    viewAll12Langs: string;
  };
  beranda: {
    heroBadge: string;
    greeting: string;
    heroSubtitle: string;
    heroDesc: string;
    prayerUpcomingPrefix: string;
    prayerTomorrowSuffix: string;
    prayerCountdownSuffix: string;
    unitHourShort: string;
    unitMinShort: string;
    unitSecShort: string;
    prayerLocalTimePrefix: string;
    prayerModeManual: string;
    prayerModeGps: string;
    prayerChangeRegion: string;
    prayerSubuh: string;
    prayerDzuhur: string;
    prayerAshar: string;
    prayerMaghrib: string;
    prayerIsya: string;
    continueReading: string;
    sectionReadingsTitle: string;
    sectionReadingsSubtitle: string;
    allReadings: string;
    cardYasinTitle: string;
    cardYasinDesc: string;
    cardTahlilTitle: string;
    cardTahlilDesc: string;
    cardMcTitle: string;
    cardMcDesc: string;
    cardDoaTitle: string;
    cardDoaDesc: string;
    cardShalawatTitle: string;
    cardShalawatDesc: (count: number) => string;
    cardMaulidTitle: string;
    cardMaulidDesc: string;
    cardIlmuTitle: string;
    cardIlmuDesc: string;
    cardMarkersTitle: string;
    cardMarkersDesc: (count: number) => string;
    comingSoon: string;
    roadmapEyebrow: string;
    openAvailableReadings: string;
    close: string;
    nextEventEyebrow: string;
    assignedCount: (assigned: number) => string;
    eventDetailBtn: string;
    assignOfficersBtn: string;
    scheduleHistoryTitle: string;
    scheduleHistorySubtitle: string;
    officersRotationTitle: string;
    officersRotationSubtitle: (count: number) => string;
    ayahLabel: string;
    stageLabel: string;
    partLabel: string;
  };
  bacaan: {
    hubTitle: string;
    roleSelectTitle: string;
    roleSelectSubtitle: string;
    bookmarksBtn: (count: number) => string;
    preferencesBtn: string;
    shalawatCardTitle: string;
    shalawatCardDesc: (count: number) => string;
    shalawatOpenBtn: string;
    savedPosition: (pos: number, total: number) => string;
    fullModeLabel: string;
    focusModeLabel: string;
    tableOfContents: string;
    autoScrollLabel: string;
    startLabel: string;
    pauseLabel: string;
    slowSpeed: string;
    mediumSpeed: string;
    fastSpeed: string;
    touchPausedHint: string;
    playAudio: string;
    pauseAudio: string;
    prevPart: string;
    nextPart: string;
    repeatToggle: string;
    nowPlaying: string;
    markPosition: string;
    activePosition: string;
    prefsTitle: string;
    prefsSubtitle: string;
    prefsLayersHeading: string;
    prefsArabicLayer: string;
    prefsLatinLayer: string;
    prefsTranslationLayer: string;
    prefsActive: string;
    prefsHidden: string;
    prefsFontHeading: string;
    prefsAudioHeading: string;
    prefsAudioSpeed: string;
    prefsScrollSpeed: string;
    prefsAutoFollow: string;
    prefsAutoScrollTitle: string;
    prefsAutoScrollSwitch: string;
    bookmarksTitle: string;
    bookmarksSubtitle: string;
    bookmarksEmptyTitle: string;
    bookmarksEmptyDesc: string;
  };
  shalawat: {
    pageTitle: string;
    pageSubtitle: string;
    searchPlaceholder: string;
    addBtn: string;
    importBtn: string;
    playAudioBtn: string;
    recCountPrefix: string;
    emptySearchTitle: string;
    emptySearchDesc: string;
    allCat: string;
    catHarian: string;
    catMaulid: string;
    catTahlil: string;
    catDoa: string;
    catMahallulQiyam: string;
    versesCount: (count: number) => string;
  };
  jadwal: {
    pageTitle: string;
    pageSubtitle: string;
    calendarTab: string;
    historyTab: string;
    addEventBtn: string;
    editEventTitle: string;
    addEventTitle: string;
    detailTitle: string;
    upcomingSection: string;
    searchHistoryPlaceholder: string;
    saveBtn: string;
    cancelBtn: string;
  };
  petugas: {
    pageTitle: string;
    pageSubtitle: string;
    rosterTab: string;
    rotationTab: string;
    assignTab: string;
    addOfficerBtn: string;
    searchPlaceholder: string;
    allRoles: string;
    activeLabel: string;
    inactiveLabel: string;
  };
  settings: {
    title: string;
    subtitle: string;
    rowPrayerTitle: string;
    rowThemeTitle: string;
    rowReadingAudioTitle: string;
    rowReadingAudioSubtitle: string;
    rowLanguageTitle: string;
    rowBackupTitle: string;
    rowBackupSubtitle: string;
    rowAboutTitle: string;
    languageScreenTitle: string;
    languageScreenSubtitle: string;
    primaryGroupLabel: string;
    regionalGroupLabel: string;
    languageActiveNotice: (name: string, code: string) => string;
    themeScreenTitle: string;
    themeScreenSubtitle: string;
    themeModeHeading: string;
    themeLight: string;
    themeDark: string;
    themeSystem: string;
    backupScreenTitle: string;
    backupScreenSubtitle: string;
    exportJsonBtn: string;
    importJsonBtn: string;
    aboutTitle: string;
    aboutVersionLabel: string;
    aboutAppIdLabel: string;
    aboutOwnerLabel: string;
    aboutFeaturesTitle: string;
    aboutFeatures: string[];
  };
  notifications: {
    title: string;
    unreadCount: (count: number) => string;
    allRead: string;
    markAllReadBtn: string;
    settingsActionBtn: string;
    clearActionBtn: string;
    emptyClearedTitle: string;
    emptyClearedDesc: string;
  };
  apkUpdate: {
    rowTitle: string;
    rowSubtitle: string;
    checkBtn: string;
    checkingLabel: string;
    upToDateLabel: string;
    availableLabel: string;
    lastCheckedPrefix: string;
  };
}

const ID_STRINGS: AppStrings = {
  nav: {
    beranda: 'Beranda',
    jadwal: 'Jadwal',
    bacaan: 'Bacaan',
    petugas: 'Petugas',
    settings: 'Settings',
    communityFooter: 'NASHIRA · Komunitas',
    offlineFooter: 'Siap Luring · 12 Bahasa',
    back: 'Kembali',
    lightMode: 'Ubah ke mode terang',
    darkMode: 'Ubah ke mode gelap',
    chooseLang: 'Pilih bahasa aplikasi',
    viewAll12Langs: 'Lihat 12 bahasa di Settings →',
  },
  beranda: {
    heroBadge: 'Pendamping Tahlil Komunitas',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Satu Panduan, Lancar Berjamaah.',
    heroDesc:
      'Teman digital untuk menemani perjalanan ibadah sehari-hari—mulai dari tahlil, Yasin, shalawat, doa, hingga pengingat sholat dan beragam fitur islami dalam satu aplikasi.',
    prayerUpcomingPrefix: 'Menjelang',
    prayerTomorrowSuffix: '(Besok)',
    prayerCountdownSuffix: 'lagi',
    unitHourShort: 'j',
    unitMinShort: 'm',
    unitSecShort: 'd',
    prayerLocalTimePrefix: 'Waktu setempat',
    prayerModeManual: 'Manual',
    prayerModeGps: 'GPS',
    prayerChangeRegion: 'Ganti',
    prayerSubuh: 'Subuh',
    prayerDzuhur: 'Dzuhur',
    prayerAshar: 'Ashar',
    prayerMaghrib: 'Maghrib',
    prayerIsya: 'Isya',
    continueReading: 'Lanjutkan membaca',
    sectionReadingsTitle: 'Bacaan & Fitur Utama',
    sectionReadingsSubtitle: 'Panduan 4 peran aktif, Shalawat lengkap, dan fitur pendamping ibadah.',
    allReadings: 'Semua Bacaan',
    cardYasinTitle: 'Surat Yasin',
    cardYasinDesc: '83 ayat · Arab, Latin, terjemah & audio per ayat',
    cardTahlilTitle: 'Tahlil',
    cardTahlilDesc: '12 susunan tahlil lengkap & penghitung dzikir',
    cardMcTitle: 'Pembawa Acara (MC)',
    cardMcDesc: '10 tahap memandu pembukaan, transisi & penutup',
    cardDoaTitle: 'Doa Penutup',
    cardDoaDesc: '7 rangkaian doa penutup majelis & doa arwah',
    cardShalawatTitle: 'Shalawat',
    cardShalawatDesc: (c) => `${c} shalawat masyhur · Arab, Latin, audio & kustom`,
    cardMaulidTitle: 'Maulid & Ratib',
    cardMaulidDesc: 'Kitab maulid & ratib · bagian yang masyhur dibaca',
    cardIlmuTitle: 'Ruang Ilmu',
    cardIlmuDesc: 'Bacaan & khazanah seputar amaliyah tervalidasi',
    cardMarkersTitle: 'Penanda Ayat & Fasal',
    cardMarkersDesc: (c) => `${c} bagian bacaan tersimpan & markah pribadi`,
    comingSoon: 'Segera Hadir',
    roadmapEyebrow: 'Peta Pengembangan · Segera Hadir',
    openAvailableReadings: 'Buka Bacaan Tersedia',
    close: 'Tutup',
    nextEventEyebrow: 'Kegiatan Tahlil Berikutnya',
    assignedCount: (n) => `${n} dari 4 petugas ditetapkan`,
    eventDetailBtn: 'Detail Acara',
    assignOfficersBtn: 'Atur Petugas',
    scheduleHistoryTitle: 'Jadwal & Riwayat',
    scheduleHistorySubtitle: 'Kalender pertemuan dan catatan acara',
    officersRotationTitle: 'Daftar & Rotasi Petugas',
    officersRotationSubtitle: (c) => `${c} petugas pada 4 antrean peran`,
    ayahLabel: 'Ayat',
    stageLabel: 'Tahap',
    partLabel: 'Bagian',
  },
  bacaan: {
    hubTitle: 'Bacaan & Panduan',
    roleSelectTitle: 'Pilih Bacaan & Panduan',
    roleSelectSubtitle:
      'Nikmati tampilan bacaan utuh dengan warna bergantian per ayat, audio langsung + subtitle karaoke, serta auto-scroll halus.',
    bookmarksBtn: (c) => `Markah (${c})`,
    preferencesBtn: 'Preferensi & Audio',
    shalawatCardTitle: 'Kumpulan Shalawat Masyhur',
    shalawatCardDesc: (c) => `${c} shalawat lengkap, pencarian, filter kategori, tambah & impor kustom`,
    shalawatOpenBtn: 'Buka Shalawat',
    savedPosition: (pos, total) => `${total} bagian · Posisi tersimpan ke-${pos}`,
    fullModeLabel: 'Utuh',
    focusModeLabel: 'Per Bagian',
    tableOfContents: 'Daftar Isi',
    autoScrollLabel: 'Auto-Scroll',
    startLabel: 'Mulai',
    pauseLabel: 'Jeda',
    slowSpeed: '0.5x Lambat',
    mediumSpeed: '1x Sedang',
    fastSpeed: '1.5x Cepat',
    touchPausedHint: 'Auto-scroll dijeda saat layar disentuh',
    playAudio: 'Putar Bacaan',
    pauseAudio: 'Jeda Audio',
    prevPart: 'Sebelumnya',
    nextPart: 'Berikutnya',
    repeatToggle: 'Ulangi',
    nowPlaying: 'Sedang Dibaca',
    markPosition: 'Tandai',
    activePosition: 'Posisi Aktif',
    prefsTitle: 'Preferensi Bacaan & Audio',
    prefsSubtitle:
      'Atur lapisan teks, ukuran huruf Arab/Latin/Terjemahan, serta kecepatan suara bacaan dan auto-scroll.',
    prefsLayersHeading: 'Lapisan Teks yang Ditampilkan',
    prefsArabicLayer: 'Teks Arab (RTL)',
    prefsLatinLayer: 'Transliterasi Latin',
    prefsTranslationLayer: 'Terjemahan',
    prefsActive: 'Aktif',
    prefsHidden: 'Sembunyi',
    prefsFontHeading: 'Ukuran Huruf Independen',
    prefsAudioHeading: 'Suara Bacaan & Auto-Scroll',
    prefsAudioSpeed: 'Kecepatan Suara Bacaan',
    prefsScrollSpeed: 'Kecepatan Default Auto-Scroll',
    prefsAutoFollow: 'Ikuti Ayat Aktif Otomatis Saat Audio Diputar',
    prefsAutoScrollTitle: 'Auto-Scroll Bacaan',
    prefsAutoScrollSwitch: 'Aktifkan Auto-Scroll otomatis saat membaca',
    bookmarksTitle: 'Markah Bacaan',
    bookmarksSubtitle: 'Bagian atau ayat yang ditandai untuk dilanjutkan kembali dengan cepat.',
    bookmarksEmptyTitle: 'Belum Ada Markah Tersimpan',
    bookmarksEmptyDesc: 'Ketuk ikon markah pada layar bacaan untuk menyimpan bagian penting.',
  },
  shalawat: {
    pageTitle: 'Kumpulan Shalawat',
    pageSubtitle: '14+ shalawat masyhur berharakat lengkap, transliterasi, audio, dan koleksi kustom.',
    searchPlaceholder: 'Cari judul, keutamaan, atau teks shalawat…',
    addBtn: '+ Tambah',
    importBtn: 'Impor',
    playAudioBtn: 'Putar Audio',
    recCountPrefix: 'Anjuran',
    emptySearchTitle: 'Shalawat tidak ditemukan',
    emptySearchDesc: 'Coba ubah kata kunci pencarian atau pilih kategori Semua.',
    allCat: 'Semua',
    catHarian: 'Harian',
    catMaulid: 'Maulid',
    catTahlil: 'Tahlil',
    catDoa: 'Doa',
    catMahallulQiyam: 'Mahallul Qiyam',
    versesCount: (c) => `${c} bait`,
  },
  jadwal: {
    pageTitle: 'Jadwal Tahlil',
    pageSubtitle: 'Kelola kalender pertemuan tahlil, detail acara, dan riwayat pelaksanaan.',
    calendarTab: 'Kalender',
    historyTab: 'Riwayat',
    addEventBtn: '+ Tambah Jadwal',
    editEventTitle: 'Ubah Jadwal Tahlil',
    addEventTitle: 'Tambah Jadwal Baru',
    detailTitle: 'Detail Jadwal',
    upcomingSection: 'Agenda Mendatang',
    searchHistoryPlaceholder: 'Cari judul atau lokasi riwayat…',
    saveBtn: 'Simpan',
    cancelBtn: 'Batal',
  },
  petugas: {
    pageTitle: 'Manajemen Petugas',
    pageSubtitle: 'Kelola daftar petugas warga, kelayakan peran, rotasi otomatis, dan penugasan.',
    rosterTab: 'Daftar Petugas',
    rotationTab: 'Rotasi Peran',
    assignTab: 'Penugasan',
    addOfficerBtn: '+ Tambah Petugas',
    searchPlaceholder: 'Cari nama petugas…',
    allRoles: 'Semua Peran',
    activeLabel: 'Aktif',
    inactiveLabel: 'Nonaktif',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Pengaturan sholat, tema, preferensi bacaan & audio, bahasa, cadangan data, dan info aplikasi.',
    rowPrayerTitle: 'Pengingat & Notifikasi Sholat',
    rowThemeTitle: 'Tema & Mode Tampilan',
    rowReadingAudioTitle: 'Preferensi Bacaan & Audio',
    rowReadingAudioSubtitle: 'Ukuran huruf Arab/Latin/Terjemah, suara bacaan & auto-scroll',
    rowLanguageTitle: 'Bahasa Antarmuka',
    rowBackupTitle: 'Cadangan & Pulihkan Data',
    rowBackupSubtitle: 'Ekspor / impor JSON untuk markah, jadwal, petugas & shalawat kustom',
    rowAboutTitle: 'Tentang Aplikasi NASHIRA',
    languageScreenTitle: 'Bahasa',
    languageScreenSubtitle:
      'Mengubah seluruh bahasa antarmuka secara real-time. Teks Arab & terjemah Al-Qur’an tetap terjaga.',
    primaryGroupLabel: 'Indonesia & Internasional',
    regionalGroupLabel: 'Bahasa Daerah Nusantara',
    languageActiveNotice: (name, code) =>
      `Bahasa ${name} (${code}) aktif secara real-time pada seluruh menu, Beranda, Jadwal, Bacaan, Petugas, dan Settings.`,
    themeScreenTitle: 'Tema & Mode Tampilan',
    themeScreenSubtitle: 'Sembilan palet tema Android 17 Material You dengan mode Terang, Gelap, dan Ikuti Sistem.',
    themeModeHeading: 'Mode Tampilan',
    themeLight: 'Terang',
    themeDark: 'Gelap',
    themeSystem: 'Sistem',
    backupScreenTitle: 'Cadangan & Pulihkan Data',
    backupScreenSubtitle:
      'Ekspor seluruh data lokal (petugas, jadwal, markah, preferensi, dan shalawat kustom) ke berkas JSON atau pulihkan kembali.',
    exportJsonBtn: 'Ekspor Cadangan JSON',
    importJsonBtn: 'Impor Berkas JSON',
    aboutTitle: 'Tentang NASHIRA',
    aboutVersionLabel: 'Versi',
    aboutAppIdLabel: 'Aplikasi ID',
    aboutOwnerLabel: 'Pemilik',
    aboutFeaturesTitle: 'Fitur Utama NASHIRA',
    aboutFeatures: [
      'Panduan Pembawa Acara (MC) 10 tahap lengkap untuk majelis warga',
      'Surah Yasin 83 ayat utuh dengan audio murottal per ayat & subtitle karaoke',
      'Rangkaian Tahlil 12 bagian, penghitung ketuk dzikir, & 7 Doa Arwah',
      '14+ Shalawat masyhur + tambah & impor shalawat kustom',
      'Penjadwalan kegiatan & rotasi adil 4 peran petugas komunitas',
      'Jadwal Sholat akurat Kemenag RI (GPS & manual) + Suara Adzan otomatis',
      '9 Palet Tema Android 17 Material You, Pusat Notifikasi & Auto-Update APK',
      'Dukungan 12 bahasa Nusantara & internasional serta mode luring (offline)',
    ],
  },
  notifications: {
    title: 'Notifikasi',
    unreadCount: (count) => `${count} pemberitahuan belum dibaca`,
    allRead: 'Semua pemberitahuan sudah dibaca',
    markAllReadBtn: 'Tandai Dibaca',
    settingsActionBtn: 'Pengaturan notifikasi',
    clearActionBtn: 'Hapus',
    emptyClearedTitle: 'Semua notifikasi telah dibersihkan',
    emptyClearedDesc: 'Pemberitahuan sholat atau pembaruan berikutnya akan muncul otomatis di sini.',
  },
  apkUpdate: {
    rowTitle: 'Pembaruan Aplikasi (Update APK)',
    rowSubtitle: 'Cek rilis resmi GitHub & pasang pembaruan otomatis',
    checkBtn: 'Cek Pembaruan Sekarang',
    checkingLabel: 'Memeriksa rilis terbaru…',
    upToDateLabel: 'Sudah Versi Terbaru',
    availableLabel: 'Pembaruan Tersedia',
    lastCheckedPrefix: 'Terakhir dicek',
  },
};

type PartialAppStrings = {
  nav?: Partial<AppStrings['nav']>;
  beranda?: Partial<Omit<AppStrings['beranda'], 'cardShalawatDesc' | 'cardMarkersDesc' | 'assignedCount' | 'officersRotationSubtitle'>> & {
    cardShalawatDesc?: (count: number) => string;
    cardMarkersDesc?: (count: number) => string;
    assignedCount?: (assigned: number) => string;
    officersRotationSubtitle?: (count: number) => string;
  };
  bacaan?: Partial<AppStrings['bacaan']>;
  shalawat?: Partial<AppStrings['shalawat']>;
  jadwal?: Partial<AppStrings['jadwal']>;
  petugas?: Partial<AppStrings['petugas']>;
  settings?: Partial<AppStrings['settings']>;
  notifications?: Partial<Omit<AppStrings['notifications'], 'unreadCount'>> & {
    unreadCount?: (count: number) => string;
  };
  apkUpdate?: Partial<AppStrings['apkUpdate']>;
};

function mergeStrings(patch: PartialAppStrings): AppStrings {
  return {
    nav: { ...ID_STRINGS.nav, ...patch.nav },
    beranda: { ...ID_STRINGS.beranda, ...patch.beranda },
    bacaan: { ...ID_STRINGS.bacaan, ...patch.bacaan },
    shalawat: { ...ID_STRINGS.shalawat, ...patch.shalawat },
    jadwal: { ...ID_STRINGS.jadwal, ...patch.jadwal },
    petugas: { ...ID_STRINGS.petugas, ...patch.petugas },
    settings: { ...ID_STRINGS.settings, ...patch.settings },
    notifications: { ...ID_STRINGS.notifications, ...patch.notifications },
    apkUpdate: { ...ID_STRINGS.apkUpdate, ...patch.apkUpdate },
  };
}

const EN_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Home',
    jadwal: 'Schedule',
    bacaan: 'Readings',
    petugas: 'Officers',
    settings: 'Settings',
    communityFooter: 'NASHIRA · Community',
    offlineFooter: 'Offline-ready · 12 Languages',
    back: 'Back',
    lightMode: 'Switch to light mode',
    darkMode: 'Switch to dark mode',
    chooseLang: 'Choose app language',
    viewAll12Langs: 'See all 12 languages in Settings →',
  },
  beranda: {
    heroBadge: 'Community Tahlil Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'One Guide, Harmonious in Congregation.',
    heroDesc:
      'Your digital companion for daily worship—covering tahlil, Yasin, shalawat, doa, prayer time reminders, and Islamic essentials in one unified app.',
    prayerUpcomingPrefix: 'Next:',
    prayerTomorrowSuffix: '(Tomorrow)',
    prayerCountdownSuffix: 'left',
    unitHourShort: 'h',
    unitMinShort: 'm',
    unitSecShort: 's',
    prayerLocalTimePrefix: 'Local time',
    prayerModeManual: 'Manual',
    prayerModeGps: 'GPS',
    prayerChangeRegion: 'Change',
    prayerSubuh: 'Fajr',
    prayerDzuhur: 'Dhuhr',
    prayerAshar: 'Asr',
    prayerMaghrib: 'Maghrib',
    prayerIsya: 'Isha',
    continueReading: 'Continue reading',
    sectionReadingsTitle: 'Readings & Core Features',
    sectionReadingsSubtitle: 'Four active officer guides, complete Shalawat collection, and worship tools.',
    allReadings: 'All Readings',
    cardYasinTitle: 'Surah Yasin',
    cardYasinDesc: '83 verses · Arabic, Latin, translation & verse audio',
    cardTahlilTitle: 'Tahlil',
    cardTahlilDesc: 'Complete 12-part tahlil & digital dhikr counter',
    cardMcTitle: 'Host Guide (MC)',
    cardMcDesc: '10 guided stages for opening, transitions & closing',
    cardDoaTitle: 'Closing Prayers',
    cardDoaDesc: '7 complete assembly closing & arwah prayers',
    cardShalawatTitle: 'Shalawat',
    cardShalawatDesc: (c) => `${c} renowned shalawat · Arabic, Latin, audio & custom`,
    cardMaulidTitle: 'Maulid & Ratib',
    cardMaulidDesc: 'Maulid & ratib books · widely recited chapters',
    cardIlmuTitle: 'Knowledge Space',
    cardIlmuDesc: 'Verified articles and amaliyah references',
    cardMarkersTitle: 'Bookmarks & Markers',
    cardMarkersDesc: (c) => `${c} saved verses, sections & personal markers`,
    comingSoon: 'Coming Soon',
    roadmapEyebrow: 'Development Roadmap · Coming Soon',
    openAvailableReadings: 'Open Available Readings',
    close: 'Close',
    nextEventEyebrow: 'Next Tahlil Gathering',
    assignedCount: (n) => `${n} of 4 officers assigned`,
    eventDetailBtn: 'Event Details',
    assignOfficersBtn: 'Assign Officers',
    scheduleHistoryTitle: 'Schedule & History',
    scheduleHistorySubtitle: 'Gathering calendar and activity logs',
    officersRotationTitle: 'Officers & Rotation Queue',
    officersRotationSubtitle: (c) => `${c} officers across 4 role queues`,
    ayahLabel: 'Verse',
    stageLabel: 'Stage',
    partLabel: 'Section',
  },
  bacaan: {
    hubTitle: 'Readings & Guides',
    roleSelectTitle: 'Choose Reading & Guide',
    roleSelectSubtitle:
      'Continuous alternating-card reader with live recitation audio, synchronized Arabic/Latin karaoke subtitles, and smooth auto-scroll.',
    bookmarksBtn: (c) => `Bookmarks (${c})`,
    preferencesBtn: 'Reading & Audio Prefs',
    shalawatCardTitle: 'Renowned Shalawat Collection',
    shalawatCardDesc: (c) => `${c} complete shalawat with search, category filters, + Add & Import`,
    shalawatOpenBtn: 'Open Shalawat',
    savedPosition: (pos, total) => `${total} parts · Saved at #${pos}`,
    fullModeLabel: 'Full View',
    focusModeLabel: 'Focused',
    tableOfContents: 'Contents',
    autoScrollLabel: 'Auto-Scroll',
    startLabel: 'Start',
    pauseLabel: 'Pause',
    slowSpeed: '0.5x Slow',
    mediumSpeed: '1x Medium',
    fastSpeed: '1.5x Fast',
    touchPausedHint: 'Auto-scroll paused on touch',
    playAudio: 'Play Audio',
    pauseAudio: 'Pause Audio',
    prevPart: 'Previous',
    nextPart: 'Next',
    repeatToggle: 'Repeat',
    nowPlaying: 'Now Playing',
    markPosition: 'Mark',
    activePosition: 'Active Spot',
    prefsTitle: 'Reading & Audio Preferences',
    prefsSubtitle:
      'Customize visible text layers, independent Arabic/Latin/Translation sizes, speech playback rate, and auto-scroll speed.',
    prefsLayersHeading: 'Visible Reading Layers',
    prefsArabicLayer: 'Arabic Script (RTL)',
    prefsLatinLayer: 'Latin Transliteration',
    prefsTranslationLayer: 'Translation',
    prefsActive: 'Shown',
    prefsHidden: 'Hidden',
    prefsFontHeading: 'Independent Typography Scales',
    prefsAudioHeading: 'Recitation Audio & Auto-Scroll',
    prefsAudioSpeed: 'Recitation Playback Speed',
    prefsScrollSpeed: 'Default Auto-Scroll Speed',
    prefsAutoFollow: 'Auto-Follow Active Verse While Playing Audio',
    prefsAutoScrollTitle: 'Reading Auto-Scroll',
    prefsAutoScrollSwitch: 'Enable smooth Auto-Scroll automatically while reading',
    bookmarksTitle: 'Saved Bookmarks',
    bookmarksSubtitle: 'Saved verses and sections to resume quickly.',
    bookmarksEmptyTitle: 'No Bookmarks Yet',
    bookmarksEmptyDesc: 'Tap the bookmark icon while reading to save key parts.',
  },
  shalawat: {
    pageTitle: 'Shalawat Collection',
    pageSubtitle: '14+ renowned shalawat with full harakat Arabic, transliteration, audio & custom imports.',
    searchPlaceholder: 'Search title, virtue, or shalawat text…',
    addBtn: '+ Add',
    importBtn: 'Import',
    playAudioBtn: 'Play Audio',
    recCountPrefix: 'Suggested',
    emptySearchTitle: 'No shalawat matched',
    emptySearchDesc: 'Try another search keyword or switch category filter to All.',
    allCat: 'All',
    catHarian: 'Daily',
    catMaulid: 'Maulid',
    catTahlil: 'Tahlil',
    catDoa: 'Doa',
    catMahallulQiyam: 'Mahallul Qiyam',
    versesCount: (c) => `${c} stanzas`,
  },
  jadwal: {
    pageTitle: 'Tahlil Schedule',
    pageSubtitle: 'Manage gathering calendar, event details, and activity logs.',
    calendarTab: 'Calendar',
    historyTab: 'History',
    addEventBtn: '+ Add Schedule',
    editEventTitle: 'Edit Tahlil Schedule',
    addEventTitle: 'Create New Schedule',
    detailTitle: 'Schedule Details',
    upcomingSection: 'Upcoming Gatherings',
    searchHistoryPlaceholder: 'Search event title or location…',
    saveBtn: 'Save',
    cancelBtn: 'Cancel',
  },
  petugas: {
    pageTitle: 'Officer Management',
    pageSubtitle: 'Manage community officers, eligible roles, fair queues, and assignments.',
    rosterTab: 'Officers',
    rotationTab: 'Role Rotation',
    assignTab: 'Assign',
    addOfficerBtn: '+ Add Officer',
    searchPlaceholder: 'Search officer name…',
    allRoles: 'All Roles',
    activeLabel: 'Active',
    inactiveLabel: 'Inactive',
  },
  settings: {
    title: 'Settings',
    subtitle: 'Manage prayer reminders, Material You themes, reading & audio preferences, language, data backup, and app info.',
    rowPrayerTitle: 'Prayer Time & Reminders',
    rowThemeTitle: 'Theme & Display Mode',
    rowReadingAudioTitle: 'Reading & Audio Preferences',
    rowReadingAudioSubtitle: 'Font scales, recitation audio speed & smooth auto-scroll',
    rowLanguageTitle: 'Interface Language',
    rowBackupTitle: 'Backup & Restore Data',
    rowBackupSubtitle: 'Export / import JSON for bookmarks, schedules, officers & custom shalawat',
    rowAboutTitle: 'About NASHIRA',
    languageScreenTitle: 'Language',
    languageScreenSubtitle: 'Switches all interface labels in real time across 12 languages.',
    primaryGroupLabel: 'Indonesia & International',
    regionalGroupLabel: 'Indonesian Regional Languages',
    languageActiveNotice: (name, code) =>
      `${name} (${code}) is active across navigation, Home, Schedule, Readings, Officers, and Settings.`,
    themeScreenTitle: 'Theme & Display Mode',
    themeScreenSubtitle: 'Nine coordinated Android 17 Material You palettes with Light, Dark, and System modes.',
    themeModeHeading: 'Display Mode',
    themeLight: 'Light',
    themeDark: 'Dark',
    themeSystem: 'System',
    backupScreenTitle: 'Backup & Restore Data',
    backupScreenSubtitle:
      'Export all local data (officers, schedules, bookmarks, preferences, custom shalawat) to JSON or restore from a file.',
    exportJsonBtn: 'Export JSON Backup',
    importJsonBtn: 'Import JSON File',
    aboutTitle: 'About NASHIRA',
    aboutVersionLabel: 'Version',
    aboutAppIdLabel: 'Application ID',
    aboutOwnerLabel: 'Owner',
    aboutFeaturesTitle: 'Key Features of NASHIRA',
    aboutFeatures: [
      'Complete 10-stage Master of Ceremonies (MC) script for tahlil gatherings',
      'Full 83 verses of Surah Yasin with verse-by-verse audio & karaoke subtitles',
      'Complete 12-stage Tahlil guide, dhikr tap counter & 7 Closing Prayers',
      '14+ renowned Shalawat collection with search, audio & custom import',
      'Community schedule calendar and fair 4-role officer rotation queue',
      'Accurate Kemenag RI prayer times (GPS & manual) with Adzan audio alerts',
      '9 Android 17 Material You palettes, Notification Center & APK Auto-Updater',
      'Real-time 12-language support and full offline capability',
    ],
  },
  notifications: {
    title: 'Notifications',
    unreadCount: (count) => `${count} unread notifications`,
    allRead: 'All notifications read',
    markAllReadBtn: 'Mark Read',
    settingsActionBtn: 'Notification settings',
    clearActionBtn: 'Clear Notification',
    emptyClearedTitle: 'All notifications cleared',
    emptyClearedDesc: 'Upcoming prayer alerts or new updates will appear automatically here.',
  },
  apkUpdate: {
    rowTitle: 'App Updates (Update APK)',
    rowSubtitle: 'Check GitHub releases & install updates automatically',
    checkBtn: 'Check for Updates Now',
    checkingLabel: 'Checking latest release…',
    upToDateLabel: 'Up to Date',
    availableLabel: 'Update Available',
    lastCheckedPrefix: 'Last checked',
  },
});

const MS_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Utama',
    jadwal: 'Jadual',
    bacaan: 'Bacaan',
    petugas: 'Petugas',
    settings: 'Tetapan',
    communityFooter: 'NASHIRA · Komuniti',
    offlineFooter: 'Luar Talian · 12 Bahasa',
    back: 'Kembali',
    chooseLang: 'Pilih bahasa aplikasi',
    viewAll12Langs: 'Lihat 12 bahasa di Tetapan →',
  },
  beranda: {
    heroBadge: 'Teman Tahlil Komuniti',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Satu Panduan, Lancar Berjemaah.',
    heroDesc:
      'Teman digital untuk menemani perjalanan ibadah harian—merangkumi tahlil, Yasin, selawat, doa, peringatan waktu solat, dan pelbagai ciri Islami.',
    prayerUpcomingPrefix: 'Menjelang',
    prayerTomorrowSuffix: '(Esok)',
    prayerCountdownSuffix: 'lagi',
    unitHourShort: 'j',
    unitMinShort: 'm',
    unitSecShort: 's',
    prayerLocalTimePrefix: 'Waktu tempatan',
    prayerChangeRegion: 'Tukar',
    prayerSubuh: 'Subuh',
    prayerDzuhur: 'Zohor',
    prayerAshar: 'Asar',
    prayerMaghrib: 'Maghrib',
    prayerIsya: 'Isyak',
    continueReading: 'Sambung membaca',
    sectionReadingsTitle: 'Bacaan & Ciri Utama',
    sectionReadingsSubtitle: 'Panduan 4 peranan aktif, koleksi Selawat lengkap, dan teman ibadah.',
    allReadings: 'Semua Bacaan',
    cardMcTitle: 'Pengacara Majlis (MC)',
    cardShalawatTitle: 'Selawat',
    cardShalawatDesc: (c) => `${c} selawat masyhur · Arab, Rumi, audio & tersuai`,
    cardMarkersTitle: 'Penanda Ayat & Fasal',
    cardMarkersDesc: (c) => `${c} bahagian bacaan disimpan & penanda peribadi`,
    nextEventEyebrow: 'Majlis Tahlil Berikutnya',
    eventDetailBtn: 'Butiran Majlis',
    assignOfficersBtn: 'Lantik Petugas',
    scheduleHistoryTitle: 'Jadual & Sejarah',
    officersRotationTitle: 'Senarai & Giliran Petugas',
  },
  shalawat: {
    pageTitle: 'Koleksi Selawat',
    searchPlaceholder: 'Cari tajuk, fadhilat, atau teks selawat…',
    addBtn: '+ Tambah',
    playAudioBtn: 'Main Audio',
    allCat: 'Semua',
  },
  settings: {
    title: 'Tetapan',
    subtitle: 'Urus peringatan solat, tema Material You, bacaan & audio, bahasa, sandaran data, dan info aplikasi.',
    rowPrayerTitle: 'Peringatan & Notifikasi Solat',
    rowThemeTitle: 'Tema & Mod Paparan',
    rowReadingAudioTitle: 'Keutamaan Bacaan & Audio',
    rowLanguageTitle: 'Bahasa Antaramuka',
    rowBackupTitle: 'Sandaran & Pulihkan Data',
    rowAboutTitle: 'Tentang Aplikasi NASHIRA',
    languageScreenTitle: 'Bahasa',
    aboutVersionLabel: 'Versi',
    aboutAppIdLabel: 'ID Aplikasi',
    aboutOwnerLabel: 'Pemilik',
    aboutFeaturesTitle: 'Ciri Utama NASHIRA',
  },
  notifications: {
    title: 'Notifikasi',
    unreadCount: (count) => `${count} notifikasi belum dibaca`,
    allRead: 'Semua notifikasi telah dibaca',
    markAllReadBtn: 'Tandai Dibaca',
    settingsActionBtn: 'Tetapan notifikasi',
    clearActionBtn: 'Padam',
    emptyClearedTitle: 'Semua notifikasi telah dibersihkan',
    emptyClearedDesc: 'Peringatan solat atau kemas kini baharu akan muncul di sini.',
  },
  apkUpdate: {
    rowTitle: 'Kemas Kini Aplikasi (Update APK)',
    rowSubtitle: 'Semak keluaran GitHub & pasang kemas kini automatik',
    checkBtn: 'Semak Kemas Kini Sekarang',
    checkingLabel: 'Menyemak keluaran terkini…',
    upToDateLabel: 'Versi Terkini',
    availableLabel: 'Kemas Kini Tersedia',
    lastCheckedPrefix: 'Terakhir disemak',
  },
});

const JV_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Ngarep',
    jadwal: 'Jadwal',
    bacaan: 'Wacan',
    petugas: 'Petugas',
    settings: 'Setelan',
    communityFooter: 'NASHIRA · Warga',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Bali',
    chooseLang: 'Pilih basa aplikasi',
    viewAll12Langs: 'Delok 12 basa ing Setelan →',
  },
  beranda: {
    heroBadge: 'Kanca Tahlil Warga',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Sak Panduan, Lancar Berjamaah.',
    heroDesc:
      'Kanca digital kanggo ngancani laku ibadah saben dina—wiwit tahlil, Yasin, shalawat, donga, nganti pangeling wektu sholat ing sak aplikasi.',
    prayerUpcomingPrefix: 'Ngancik',
    prayerTomorrowSuffix: '(Sesuk)',
    prayerCountdownSuffix: 'maneh',
    prayerLocalTimePrefix: 'Wektu kene',
    prayerChangeRegion: 'Ganti',
    continueReading: 'Teruske maca',
    sectionReadingsTitle: 'Wacan & Fitur Utama',
    sectionReadingsSubtitle: 'Panduan 4 petugas aktif, Shalawat pepak, lan kanca ibadah.',
    allReadings: 'Kabeh Wacan',
    cardMcTitle: 'Pranatacara (MC)',
    cardDoaTitle: 'Donga Panutup',
    cardMarkersTitle: 'Tetenger Ayat & Fasal',
    cardMarkersDesc: (c) => `${c} bagean wacan kesimpen & tetenger pribadi`,
    nextEventEyebrow: 'Acara Tahlil Sabanjure',
    assignedCount: (n) => `${n} saka 4 petugas wis katetepake`,
    eventDetailBtn: 'Rincian Acara',
    assignOfficersBtn: 'Atur Petugas',
    scheduleHistoryTitle: 'Jadwal & Riwayat',
    officersRotationTitle: 'Daftar & Giliran Petugas',
    officersRotationSubtitle: (c) => `${c} petugas ing 4 antrean peran`,
  },
  bacaan: {
    hubTitle: 'Wacan & Panduan',
    roleSelectTitle: 'Pilih Wacan & Panduan',
    fullModeLabel: 'Wutuh',
    focusModeLabel: 'Sak Bagean',
    tableOfContents: 'Daftar Isi',
    startLabel: 'Wiwiti',
    pauseLabel: 'Mandheg',
    playAudio: 'Setel Swara',
    pauseAudio: 'Mandheg Swara',
    prevPart: 'Sadurunge',
    nextPart: 'Sabanjure',
  },
  shalawat: {
    pageTitle: 'Kumpulan Shalawat',
    searchPlaceholder: 'Goleki judhul, kautaman, utawa wacan shalawat…',
    addBtn: '+ Tambah',
    allCat: 'Kabeh',
  },
  settings: {
    title: 'Setelan',
    rowPrayerTitle: 'Pangeling & Notifikasi Sholat',
    rowThemeTitle: 'Tema & Tampilan',
    rowReadingAudioTitle: 'Setelan Wacan & Swara',
    rowLanguageTitle: 'Basa Aplikasi',
    rowBackupTitle: 'Cadangan & Balekake Data',
    rowAboutTitle: 'Babagan NASHIRA',
    languageScreenTitle: 'Basa',
    aboutVersionLabel: 'Versi',
    aboutOwnerLabel: 'Sing Duwe',
    aboutFeaturesTitle: 'Fitur Utama NASHIRA',
  },
  notifications: {
    title: 'Notifikasi',
    unreadCount: (count) => `${count} kabar durung diwaca`,
    allRead: 'Kabeh notifikasi wis diwaca',
    markAllReadBtn: 'Tandhani Diwaca',
    settingsActionBtn: 'Setelan notifikasi',
    clearActionBtn: 'Busak',
    emptyClearedTitle: 'Kabeh notifikasi wis diresiki',
    emptyClearedDesc: 'Pangeling wektu sholat utawa kabar anyar bakal muncul otomatis ing kene.',
  },
  apkUpdate: {
    rowTitle: 'Pembaruan Aplikasi (Update APK)',
    rowSubtitle: 'Priksa rilis GitHub & pasang pembaruan otomatis',
    checkBtn: 'Priksa Pembaruan Saiki',
    upToDateLabel: 'Wis Versi Paling Anyar',
    availableLabel: 'Ana Pembaruan Anyar',
  },
});

const SU_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Tepas',
    jadwal: 'Jadwal',
    bacaan: 'Bacaan',
    petugas: 'Petugas',
    settings: 'Setélan',
    communityFooter: 'NASHIRA · Jamaah',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Balik',
    chooseLang: 'Pilih basa aplikasi',
    viewAll12Langs: 'Tingali 12 basa di Setélan →',
  },
  beranda: {
    heroBadge: 'Réréncangan Tahlil Warga',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Hiji Panduan, Lancar Berjamaah.',
    heroDesc:
      'Réréncangan digital pikeun marengan ibadah sapopoé—ti mimiti tahlil, Yasin, solawat, doa, nepi ka pangéling waktu solat dina hiji aplikasi.',
    prayerUpcomingPrefix: 'Ngadeukeutan',
    prayerTomorrowSuffix: '(Énjing)',
    prayerCountdownSuffix: 'deui',
    prayerLocalTimePrefix: 'Waktu satempat',
    prayerChangeRegion: 'Ganti',
    continueReading: 'Teraskeun maca',
    sectionReadingsTitle: 'Bacaan & Fitur Utama',
    sectionReadingsSubtitle: 'Panduan 4 petugas aktif, Solawat lengkep, sareng fitur ibadah.',
    allReadings: 'Sadaya Bacaan',
    cardShalawatTitle: 'Solawat',
    nextEventEyebrow: 'Kagiatan Tahlil Salajengna',
    eventDetailBtn: 'Rincian Acara',
    assignOfficersBtn: 'Atur Petugas',
    scheduleHistoryTitle: 'Jadwal & Riwayat',
    officersRotationTitle: 'Daptar & Giliran Petugas',
  },
  bacaan: {
    hubTitle: 'Bacaan & Panduan',
    roleSelectTitle: 'Pilih Bacaan & Panduan',
    fullModeLabel: 'Gembleng',
    prevPart: 'Saméméhna',
    nextPart: 'Salajengna',
  },
  shalawat: {
    pageTitle: 'Kumpulan Solawat',
    searchPlaceholder: 'Pilari judul, kautamian, atanapi téks solawat…',
    allCat: 'Sadaya',
  },
  settings: {
    title: 'Setélan',
    rowPrayerTitle: 'Pangéling & Notifikasi Solat',
    rowThemeTitle: 'Téma & Mode Tampilan',
    rowReadingAudioTitle: 'Préferénsi Bacaan & Audio',
    rowLanguageTitle: 'Basa Aplikasi',
    rowBackupTitle: 'Cadangan & Pulihkeun Data',
    rowAboutTitle: 'Ngeunaan NASHIRA',
    languageScreenTitle: 'Basa',
    aboutOwnerLabel: 'Nu Bogana',
  },
  notifications: {
    title: 'Notifikasi',
    unreadCount: (count) => `${count} bewara tacan dibaca`,
    allRead: 'Sadaya bewara parantos dibaca',
    markAllReadBtn: 'Tandaan Dibaca',
    settingsActionBtn: 'Setélan notifikasi',
    clearActionBtn: 'Hapus',
    emptyClearedTitle: 'Sadaya notifikasi parantos dibersihan',
    emptyClearedDesc: 'Pangéling solat atanapi bewara énggal bakal muncul otomatis di dieu.',
  },
  apkUpdate: {
    rowTitle: 'Pembaruan Aplikasi (Update APK)',
    rowSubtitle: 'Pariksa rilis GitHub & pasang pembaruan otomatis',
    checkBtn: 'Pariksa Pembaruan Ayeuna',
    upToDateLabel: 'Parantos Versi Panganyarna',
    availableLabel: 'Pembaruan Sayogi',
  },
});

const MA_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Adha’',
    jadwal: 'Jadwal',
    bacaan: 'Bâca’an',
    petugas: 'Patugas',
    settings: 'Setèlan',
    offlineFooter: 'Siap Luring · 12 Bhâsa',
    back: 'Abâli',
    viewAll12Langs: 'Ollehi 12 bhâsa è Setèlan →',
  },
  beranda: {
    heroBadge: 'Kancana Tahlil Warga',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Sèttong Panduan, Lancar Berjamaah.',
    heroDesc:
      'Kanca digital kaangghuy ngancani ibâdâ sabbhân arè—tahlil, Yasin, sholawat, du’a, sareng pangèngèt bhâkto sholat dhalem sèttong aplikasi.',
    prayerUpcomingPrefix: 'Para’',
    prayerTomorrowSuffix: '(Lagghu’)',
    prayerCountdownSuffix: 'polè',
    prayerLocalTimePrefix: 'Bhâkto dinnak',
    prayerChangeRegion: 'Obâ',
    continueReading: 'Terrosaghi maca',
    sectionReadingsTitle: 'Bâca’an & Fitur Otama',
    allReadings: 'Sadhâja Bâca’an',
    nextEventEyebrow: 'Kagiatan Tahlil Saterrossa',
    eventDetailBtn: 'Rincian Acara',
    assignOfficersBtn: 'Ator Patugas',
  },
  settings: {
    title: 'Setèlan',
    rowLanguageTitle: 'Bhâsa Aplikasi',
    languageScreenTitle: 'Bhâsa',
    rowAboutTitle: 'Parkara NASHIRA',
  },
});

const MI_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Utamo',
    jadwal: 'Jadwal',
    bacaan: 'Bacoan',
    petugas: 'Patugeh',
    settings: 'Pangaturan',
    offlineFooter: 'Siap Offline · 12 Baso',
    back: 'Kambali',
    viewAll12Langs: 'Liek 12 baso di Pangaturan →',
  },
  beranda: {
    heroBadge: 'Kawan Tahlil Basamo',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Ciek Panduan, Lanca Bajamaah.',
    heroDesc:
      'Kawan digital untuak manamani ibadah sahari-hari—tahlil, Yasin, salawaik, doa, sarato pangngek wakatu sholat dalam ciek aplikasi.',
    prayerUpcomingPrefix: 'Manjalang',
    prayerTomorrowSuffix: '(Bisuak)',
    prayerCountdownSuffix: 'lai',
    prayerLocalTimePrefix: 'Wakatu satampek',
    prayerChangeRegion: 'Ganti',
    continueReading: 'Lanjuikkan mambaco',
    sectionReadingsTitle: 'Bacoan & Fitur Utamo',
    allReadings: 'Sado Bacoan',
    cardShalawatTitle: 'Salawaik',
    nextEventEyebrow: 'Kagiatan Tahlil Barikuiknyo',
  },
  shalawat: {
    pageTitle: 'Kumpulan Salawaik',
    searchPlaceholder: 'Cari judul atau teks salawaik…',
    allCat: 'Sadonyo',
  },
  settings: {
    title: 'Pangaturan',
    rowLanguageTitle: 'Baso Aplikasi',
    languageScreenTitle: 'Baso',
    rowAboutTitle: 'Tantang NASHIRA',
  },
});

const BJ_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Muka',
    jadwal: 'Jadwal',
    bacaan: 'Bacaan',
    petugas: 'Patugas',
    settings: 'Setelan',
    offlineFooter: 'Siap Offline · 12 Bahasa',
    back: 'Bulik',
    viewAll12Langs: 'Itihi 12 bahasa di Setelan →',
  },
  beranda: {
    heroBadge: 'Kawal Tahlil Jamaah',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Saikung Panduan, Lancar Bajamaah.',
    heroDesc:
      'Kawal digital gasan mangawani ibadah saban hari—mulai tahlil, Yasin, salawat, dua, sampai paingat waktu sambahyang dalam satu aplikasi.',
    prayerUpcomingPrefix: 'Parak',
    prayerTomorrowSuffix: '(Isuk)',
    prayerCountdownSuffix: 'lagi',
    prayerLocalTimePrefix: 'Waktu satampat',
    prayerChangeRegion: 'Ganti',
    continueReading: 'Tarusakan mambaca',
    sectionReadingsTitle: 'Bacaan & Fitur Utama',
    allReadings: 'Sabarataan Bacaan',
    cardShalawatTitle: 'Salawat',
    nextEventEyebrow: 'Acara Tahlil Imbah Ini',
  },
  shalawat: {
    pageTitle: 'Kumpulan Salawat',
    allCat: 'Sabarataan',
  },
  settings: {
    title: 'Setelan',
    rowLanguageTitle: 'Bahasa Aplikasi',
    languageScreenTitle: 'Bahasa',
    rowAboutTitle: 'Pasal NASHIRA',
  },
});

const BA_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Umah',
    jadwal: 'Jadwal',
    bacaan: 'Wacén',
    petugas: 'Patugas',
    settings: 'Setélan',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Mawali',
    viewAll12Langs: 'Cingak 12 basa ring Setélan →',
  },
  beranda: {
    heroBadge: 'Timpal Tahlil Kramane',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Siki Panduan, Lancar Sareng Sami.',
    heroDesc:
      'Timpal digital anggén nyarengin ibadah sarahina—tahlil, Yasin, shalawat, doa, miwah pangéling galah sholat ring siki aplikasi.',
    prayerUpcomingPrefix: 'Nuju',
    prayerTomorrowSuffix: '(Bénjang)',
    prayerCountdownSuffix: 'malih',
    prayerLocalTimePrefix: 'Galah iriki',
    prayerChangeRegion: 'Gentos',
    continueReading: 'Lanturang ngwacén',
    sectionReadingsTitle: 'Wacén & Fitur Utama',
    allReadings: 'Sami Wacén',
    nextEventEyebrow: 'Parikrama Tahlil Salanturnyané',
  },
  settings: {
    title: 'Setélan',
    rowLanguageTitle: 'Basa Aplikasi',
    languageScreenTitle: 'Basa',
    rowAboutTitle: 'Indik NASHIRA',
  },
});

const BT_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Jabu',
    jadwal: 'Jadwal',
    bacaan: 'Sijahaon',
    petugas: 'Partugas',
    settings: 'Pangaturan',
    offlineFooter: 'Siap Offline · 12 Hata',
    back: 'Mulak',
    viewAll12Langs: 'Ida 12 hata di Pangaturan →',
  },
  beranda: {
    heroBadge: 'Dongan Tahlil Huria',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Sada Panduan, Lancar Marpungu.',
    heroDesc:
      'Dongan digital laho mangurupi ibadah ganup ari—tahlil, Yasin, shalawat, tangiang, dohot parningotan tingki sholat di sada aplikasi.',
    prayerUpcomingPrefix: 'Jonok tu',
    prayerTomorrowSuffix: '(Marsogot)',
    prayerCountdownSuffix: 'nai',
    prayerLocalTimePrefix: 'Tingki dison',
    prayerChangeRegion: 'Ganti',
    continueReading: 'Torushon manjaha',
    sectionReadingsTitle: 'Sijahaon & Fitur Utama',
    allReadings: 'Sude Sijahaon',
    nextEventEyebrow: 'Ulaon Tahlil Na Ro',
  },
  settings: {
    title: 'Pangaturan',
    rowLanguageTitle: 'Hata ni Aplikasi',
    languageScreenTitle: 'Hata',
    rowAboutTitle: 'Taringot NASHIRA',
  },
});

const SA_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Bale',
    jadwal: 'Jadwal',
    bacaan: 'Bacaan',
    petugas: 'Petugas',
    settings: 'Setelan',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Uleq',
    viewAll12Langs: 'Gitaq 12 basa leq Setelan →',
  },
  beranda: {
    heroBadge: 'Batur Tahlil Jamaah',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Sekeq Panduan, Lancar Berjamaah.',
    heroDesc:
      'Batur digital jari batur ibadah jelo-jelo—tahlil, Yasin, solawat, doa, kance penginget waktu sholat leq dalem sekeq aplikasi.',
    prayerUpcomingPrefix: 'Lalo tipaq',
    prayerTomorrowSuffix: '(Lemaq)',
    prayerCountdownSuffix: 'malik',
    prayerLocalTimePrefix: 'Waktu dait',
    prayerChangeRegion: 'Ganti',
    continueReading: 'Terusang maca',
    sectionReadingsTitle: 'Bacaan & Fitur Utama',
    allReadings: 'Selapuq Bacaan',
    nextEventEyebrow: 'Acara Tahlil Selanjutne',
  },
  settings: {
    title: 'Setelan',
    rowLanguageTitle: 'Basa Aplikasi',
    languageScreenTitle: 'Basa',
    rowAboutTitle: 'Ngenain NASHIRA',
  },
});

const BU_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Bola',
    jadwal: 'Jadduala',
    bacaan: 'Bacaang',
    petugas: 'Patugasa',
    settings: 'Atorang',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Lisu',
    viewAll12Langs: 'Itai 12 basa ri Atorang →',
  },
  beranda: {
    heroBadge: 'Sellao Tahlil Jamaah',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Seddi Panduang, Lanca Berjamaah.',
    heroDesc:
      'Sellao digital untu’ maccappai ibadah esso-esso—tahlil, Yasin, salawa’, doang, sibawa pappainge’ wettu sempajang ri seddi aplikasi.',
    prayerUpcomingPrefix: 'Macawe’',
    prayerTomorrowSuffix: '(Baja)',
    prayerCountdownSuffix: 'pa',
    prayerLocalTimePrefix: 'Wettu onroang',
    prayerChangeRegion: 'Palle’',
    continueReading: 'Patteru’i mabaca',
    sectionReadingsTitle: 'Bacaang & Fitur Utama',
    allReadings: 'Sininna Bacaang',
    cardShalawatTitle: 'Salawa’',
    nextEventEyebrow: 'Acara Tahlil Makkunraie',
  },
  settings: {
    title: 'Atorang',
    rowLanguageTitle: 'Basa Aplikasi',
    languageScreenTitle: 'Basa',
    rowAboutTitle: 'Pasal NASHIRA',
  },
});

export const APP_I18N: Record<AppLanguageCode, AppStrings> = {
  ID: ID_STRINGS,
  EN: EN_STRINGS,
  MS: MS_STRINGS,
  JV: JV_STRINGS,
  SU: SU_STRINGS,
  MA: MA_STRINGS,
  MI: MI_STRINGS,
  BJ: BJ_STRINGS,
  BA: BA_STRINGS,
  BT: BT_STRINGS,
  SA: SA_STRINGS,
  BU: BU_STRINGS,
};

export function useAppStrings(code: AppLanguageCode): AppStrings {
  return APP_I18N[code] ?? ID_STRINGS;
}
