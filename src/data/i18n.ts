import type { AppLanguageCode } from './languages';

export interface AppStrings {
  nav: {
    beranda: string;
    ibadah: string;
    komunitas: string;
    akun: string;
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
    // Extended Home UI keys
    menuUtamaTitle: string;
    allMenusBtn: string;
    masehiLabel: string;
    hijriLabel: string;
    locationDeniedTitle: string;
    locationSetupTitle: string;
    locationDeniedDesc: string;
    locationSetupDesc: string;
    gpsBtn: string;
    locatingBtn: string;
    manualCityBtn: string;
    resetBtn: string;
    adzanBtn: string;
    noHistoryTitle: string;
    noHistoryDesc: string;
    openReadingBtn: string;
    myCommunityTitle: string;
    communityOptionalTitle: string;
    communityOptionalDesc: string;
    openCommunityBtn: string;
    exploreCommunityBtn: string;
    recentActivityTitle: string;
    noActivityTitle: string;
    noActivityDesc: string;
    startReadingActivityBtn: string;
    exitAppPrompt: string;
    countdownHourWord: string;
    countdownMinWord: string;
    countdownSecWord: string;
    countdownTowardsWord: string;
    countdownTimePrefix: string;
    qiblaLabel: string;
    progressLabel: string;
    ofWord: string;
    kindWorship: string;
    kindSchedule: string;
    kindReading: string;
    menuTiles: {
      quran: string;
      yasin: string;
      tahlil: string;
      dzikirDoa: string;
      wirid: string;
      shalawat: string;
      maulid: string;
      zakat: string;
      kalender: string;
    };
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
    // Extended Hub keys
    quranBannerTitle: string;
    quranBannerDesc: string;
    wiridDoaBannerTitle: string;
    wiridDoaBannerDesc: string;
    husnaBannerTitle: string;
    husnaBannerDesc: string;
    maulidBannerTitle: string;
    maulidBannerDesc: string;
    cariAyatBannerTitle: string;
    cariAyatBannerDesc: string;
    khutbahBannerTitle: string;
    khutbahBannerDesc: string;
    tahlilCardTitle: string;
    tahlilCardDesc: string;
    tahlilCardMeta: string;
    qariHeading: string;
  };
  ibadah: {
    subtitle: string;
    tabJadwal: string;
    tabAdzan: string;
    tabKiblat: string;
    tabTasbih: string;
    pillPanduanSholat: string;
    pillTutorial: string;
    pillZakat: string;
    pillWaris: string;
    pillRamadhan: string;
    pillKalender: string;
    pillSelametan: string;
    pillAhliKubur: string;
    pillMasjid: string;
    setupTitle: string;
    setupDeniedTitle: string;
    setupDesc: string;
    setupDeniedDesc: string;
    activateGpsBtn: string;
    detectingLocationBtn: string;
    chooseManualBtn: string;
    kemenagNote: string;
    manageAdzanBtn: string;
    openReadingShortcutTitle: string;
    openReadingShortcutDesc: string;
  };
  komunitas: {
    workspaceEyebrow: string;
    noWorkspaceTitle: string;
    noWorkspaceDesc: string;
    activeWorkersAndSchedules: (officers: number, schedules: number) => string;
    loadSampleBtn: string;
    createWorkspaceBtn: string;
    closeBtn: string;
    workspaceNameLabel: string;
    workspaceDescLabel: string;
    saveWorkspaceBtn: string;
    jadwalTahlilTab: string;
    petugasRotasiTab: string;
    roleGuidesBtn: string;
  };
  menus: {
    modalTitle: string;
    modalSubtitle: (count: number) => string;
    searchPlaceholder: string;
    emptySearch: (q: string) => string;
    groupBacaan: string;
    groupPanduan: string;
    groupIbadah: string;
    items: Record<string, { label: string; subtitle: string }>;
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
    adzanOnLabel: string;
    adzanOffLabel: string;
    activeStatusLabel: string;
    pausedStatusLabel: string;
    palettesCountLabel: string;
    langsCountLabel: string;
    prayerDesc: string;
    changeRegionBtn: string;
    prePrayer10mTitle: string;
    prePrayer10mDesc: string;
    wiridReminderTitle: string;
    wiridReminderDesc: string;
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
    metaPrayer: string;
    metaSchedule: string;
    metaReading: string;
    metaBookmarks: string;
    metaUpdate: string;
    metaWirid: string;
    swipeHint: string;
    noScheduleTitle: string;
    noScheduleDesc: string;
    todayLabel: string;
    lastReadLabel: string;
    savedLabel: string;
    resumeTitle: (roleLabel: string, seq: number) => string;
    bookmarksTitle: (count: number) => string;
    bookmarksDesc: string;
    wiridPagiTitle: string;
    wiridPagiSubtitle: string;
    wiridPetangTitle: string;
    wiridPetangSubtitle: string;
    prePrayerTitle: (prayerName: string, time: string) => string;
    prePrayerSubtitle: (regionName: string) => string;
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
  profile: {
    title: string;
    backToProfile: string;
    groupAccount: string;
    manageProfile: string;
    cloudSync: string;
    cloudSyncActive: string;
    cloudSyncLocal: string;
    cloudSyncNeedLoginToast: string;
    cloudSyncOnToast: string;
    cloudSyncOffToast: string;
    groupPreferences: string;
    prayerReminders: string;
    homeWidgets: string;
    homeWidgetsSubtitle: (size: string) => string;
    themeDisplay: string;
    themePalettesSubtitle: (label: string, count: number) => string;
    readingAudio: string;
    readingAudioSubtitle: string;
    language: string;
    languageSubtitle: (name: string) => string;
    quietMode: string;
    quietModeSubtitle: string;
    quietModeActiveSubtitle: (remaining: string) => string;
    quietModeOnToast: string;
    quietModeOffToast: string;
    quietModeCardTitle: string;
    quietModeCardDesc: string;
    quietModeUntilOff: string;
    quietMode1h: string;
    quietMode2h: string;
    groupSecurityData: string;
    passwordSecurity: string;
    passwordSecuritySubtitle: string;
    dataBackup: string;
    dataBackupSubtitle: string;
    groupSupportInfo: string;
    faq: string;
    privacyPolicy: string;
    helpSupport: string;
    feedback: string;
    aboutNashira: string;
    signOut: string;
    signIn: string;
    unsetUsername: string;
    prayerBadgeActive: string;
    prayerBadgePaused: string;
    prayerBadgeQuiet: string;
    updateAvailableBadge: string;
    changePhoto: string;
    saveProfile: string;
    saving: string;
    avatarFramesTitle: string;
    framesUnlocked: (unlocked: number, total: number) => string;
    frameInUse: string;
    frameUnlocked: string;
    basicDetails: string;
    contactDetails: string;
    communityLocation: string;
    fullNameLabel: string;
    fullNamePlaceholder: string;
    usernameLabel: string;
    dobLabel: string;
    genderLabel: string;
    male: string;
    female: string;
    phoneLabel: string;
    emailLabel: string;
    emailPlaceholder: string;
    cityLabel: string;
    cityPlaceholder: string;
    majelisLabel: string;
    majelisPlaceholder: string;
    roleLabel: string;
    connectedGoogle: string;
    connectedFacebook: string;
    emailBadge: string;
    verificationProgressTitle: string;
    verificationProgressDetail: (done: number, total: number) => string;
    setupAction: string;
    usernameHintIdle: string;
    usernameSuggestions: string;
    shuffle: string;
    appProtection: string;
    biometricLock: string;
    biometricSubtitle: string;
    appPasscode: string;
    passcodeActive: string;
    passcodeUnset: string;
    savePin: string;
    disablePin: string;
    twoStepTitle: string;
    twoStepSubtitle: string;
    comingSoon: string;
    accountDevices: string;
    changePassword: string;
    googleLinked: string;
    facebookLinked: string;
    offlineNotSignedIn: string;
    linkedDevices: string;
    thisDeviceActive: string;
    oneActive: string;
    contactChannels: string;
    supportNashira: string;
    supportNashiraSubtitle: string;
    supportNominalLabel: string;
    supportCustomNominal: string;
    supportOnce: string;
    supportMonthly: string;
    supportViaQris: string;
    supportViaEwallet: string;
    supportPaymentNote: string;
    supportPaymentInactive: string;
    supportQrisTitle: string;
    supportQrisInstruction: string;
    supportQrisCustomInstruction: string;
    supportSaveQr: string;
    supportShareQr: string;
    supportConfirmWhatsapp: string;
    supportEwalletTitle: string;
    supportEwalletInstruction: string;
    supportCopyNumber: string;
    supportNumberCopied: string;
    supportManualNote: string;
    supportClose: string;
    supportUploadProof: string;
    supportUploadProofHint: string;
    supportAnonymous: string;
    supportSubmitProof: string;
    supportSubmitting: string;
    supportProvisionalActive: string;
    supportVerifiedActive: string;
    supportNeedSignIn: string;
    supportProofFailed: string;
    supportThanksList: string;
    supportThanksEmpty: string;
    supportDeveloperPanel: string;
    supportVerifyProof: string;
    supportRevokeProof: string;
    supportStatusProvisional: string;
    supportStatusVerified: string;
    supportStatusRevoked: string;
    supportBenefits: string;
    supportBadge: string;
    supportBadgeSubtitle: string;
    supportThanksPage: string;
    supportThanksPageSubtitle: string;
    supportFreeFeatures: string;
    supportFreeFeaturesSubtitle: string;
    developerEmail: string;
    whatsappSupport: string;
    whatsappSupportSubtitle: string;
    quickTroubleshooting: string;
    feedbackRating: string;
    feedbackCategory: string;
    feedbackMessageLabel: string;
    feedbackPlaceholder: string;
    sendFeedback: string;
    feedbackNeedReply: string;
    packageIdLabel: string;
    designSystemLabel: string;
    dataModeLabel: string;
    repositoryLabel: string;
    developerContactLabel: string;
    installedVersionPrefix: string;
  };
}

const ID_MENU_ITEMS: Record<string, { label: string; subtitle: string }> = {
  quran: {
    label: 'Al-Qur’an & Tafsir',
    subtitle: '114 Surah, 30 Juz, Urutan Turun, Tafsir Wajiz & Tahlili',
  },
  'cari-ayat': {
    label: 'Cari Ayat Al-Qur’an',
    subtitle: 'Cari frasa Arab/Indonesia & nomor surah:ayat',
  },
  maulid: {
    label: 'Maulid & Qasidah',
    subtitle: '7 kitab Maulid (137 bacaan) & Qasidah Li Khamsatun',
  },
  'dzikir-doa': {
    label: 'Dzikir & Doa',
    subtitle: '180 Doa Harian (16 kategori) & pencarian kebutuhan',
  },
  wirid: {
    label: 'Wirid, Ratib & Hizib',
    subtitle: '93 bacaan: Ratib al-Haddad, Hizib Nashr, Istighotsah',
  },
  yasin: {
    label: 'Surat Yasin',
    subtitle: '83 ayat dengan Arab, Latin, terjemah & auto-baca',
  },
  tahlil: {
    label: 'Tahlil (3 Versi)',
    subtitle: 'Ringkas, Lengkap & Kustom susun urutan sendiri',
  },
  shalawat: {
    label: 'Kumpulan Shalawat',
    subtitle: '40 bacaan shalawat masyhur & tambah custom',
  },
  husna: {
    label: 'Asmaul Husna',
    subtitle: '99 nama Allah beserta makna & keutamaannya',
  },
  bookmarks: {
    label: 'Markah Tersimpan',
    subtitle: 'Daftar ayat, fasal, maulid, khutbah & doa favorit',
  },
  'panduan-sholat': {
    label: 'Panduan Sholat',
    subtitle: 'Kumpulan lengkap niat sholat Wajib & Sunnah (Sendiri, Imam & Makmum)',
  },
  tutorial: {
    label: 'Tutorial Ibadah',
    subtitle: 'Bersuci, shalat, puasa, & tata cara kematian + checklist',
  },
  khutbah: {
    label: 'Khutbah',
    subtitle: 'Khutbah Jumat, Idul Fitri & Idul Adha + rukun khutbah',
  },
  'zakat-calc': {
    label: 'Kalkulator Zakat',
    subtitle: '8 jenis zakat: Perdagangan, Profesi, Emas, Tambak, dll',
  },
  'zakat-info': {
    label: 'Zakat & Sedekah',
    subtitle: 'Penjelasan zakat, infaq, sedekah & 8 golongan mustahik',
  },
  waris: {
    label: 'Kalkulator Waris',
    subtitle: 'Hitung pembagian faraid mazhab Syafi’i & mahjub',
  },
  ramadhan: {
    label: 'Ramadhan',
    subtitle: 'Hitung mundur, Imsakiyah 123 kota, niat & amalan',
  },
  kalender: {
    label: 'Kalender Hijriah & Weton',
    subtitle: 'Tanggal Masehi/Hijriah, Weton & Neptu Jawa, Puasa Sunnah & NU',
  },
  selametan: {
    label: 'Hitung Selametan',
    subtitle: 'Jadwal kirim doa 3, 7, 40, 100, Pendhak 1–2 & Nyewu 1000 hari',
  },
  'ahli-kubur': {
    label: 'Daftar Ahli Kubur',
    subtitle: 'Catat nama almarhum/ah (bin/binti) & tawassul Khususon Tahlil',
  },
  jadwal: {
    label: 'Jadwal Shalat & Adzan',
    subtitle: 'Waktu shalat Kemenag RI 123 kota/GPS & audio adzan',
  },
  'masjid-terdekat': {
    label: 'Masjid & Mushola Terdekat',
    subtitle: 'Cari masjid & mushola akurat radius 5 km beserta jarak dan arah peta',
  },
  kiblat: {
    label: 'Kompas Kiblat',
    subtitle: 'Arah kiblat akurat dari lokasi aktif perangkat',
  },
  tasbih: {
    label: 'Tasbih Digital',
    subtitle: 'Penghitung dzikir target 33x, 99x, 100x & getar',
  },
  'widget-sholat': {
    label: 'Widget Pengingat Shalat',
    subtitle: 'Atur widget ukuran 2×1, 4×1 & 4×2 untuk Beranda dan Layar Utama HP',
  },
  komunitas: {
    label: 'Komunitas & Majelis',
    subtitle: 'Jadwal tahlil warga & rotasi otomatis 4 peran petugas',
  },
};

const ID_STRINGS: AppStrings = {
  nav: {
    beranda: 'Beranda',
    ibadah: 'Ibadah',
    komunitas: 'Komunitas',
    akun: 'Profil',
    jadwal: 'Jadwal',
    bacaan: 'Bacaan',
    petugas: 'Petugas',
    settings: 'Pengaturan',
    communityFooter: 'NASHIRA · Komunitas',
    offlineFooter: 'Siap Luring · 12 Bahasa',
    back: 'Kembali',
    lightMode: 'Ubah ke mode terang',
    darkMode: 'Ubah ke mode gelap',
    chooseLang: 'Pilih bahasa aplikasi',
    viewAll12Langs: 'Lihat 12 bahasa di Profil →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Pendamping ibadah harian yang tenang, lengkap, dan siap menemani tanpa koneksi.',
    heroDesc:
      'Al-Qur’an, jadwal sholat & kompas kiblat, dzikir pagi-petang, tasbih digital, hingga panduan tahlil komunitas opsional dalam satu aplikasi.',
    prayerUpcomingPrefix: 'Menjelang',
    prayerTomorrowSuffix: '(Besok)',
    prayerCountdownSuffix: 'lagi',
    unitHourShort: 'j',
    unitMinShort: 'm',
    unitSecShort: 'd',
    prayerLocalTimePrefix: 'Waktu setempat',
    prayerModeManual: 'Manual',
    prayerModeGps: 'GPS',
    prayerChangeRegion: 'Ganti Kota',
    prayerSubuh: 'Subuh',
    prayerDzuhur: 'Dzuhur',
    prayerAshar: 'Ashar',
    prayerMaghrib: 'Maghrib',
    prayerIsya: 'Isya',
    continueReading: 'Lanjutkan Bacaan',
    sectionReadingsTitle: 'Bacaan & Fitur Utama',
    sectionReadingsSubtitle: 'Panduan 4 peran aktif, Shalawat lengkap, dan fitur pendamping ibadah.',
    allReadings: 'Semua Bacaan',
    cardYasinTitle: 'Surat Yasin',
    cardYasinDesc: '83 ayat · Arab, Latin, terjemah & audio per ayat',
    cardTahlilTitle: 'Tahlil',
    cardTahlilDesc: '18 susunan tahlil lengkap & penghitung dzikir',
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
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Semua Menu',
    masehiLabel: 'Masehi',
    hijriLabel: 'Hijriyah',
    locationDeniedTitle: 'Izin Lokasi Ditolak',
    locationSetupTitle: 'Atur Wilayah Jadwal Salat',
    locationDeniedDesc:
      'Browser tidak mengizinkan akses GPS. Pilih kota/kabupaten Indonesia secara manual agar jam waktu sholat, countdown, dan kompas kiblat tampil akurat.',
    locationSetupDesc:
      'Aktifkan GPS atau pilih kota/kabupaten Indonesia secara manual (WIB/WITA/WIT) untuk menampilkan jadwal sholat Kemenag RI dan hitung mundur otomatis.',
    gpsBtn: 'GPS',
    locatingBtn: 'Mencari...',
    manualCityBtn: 'Pilih Lokasi Manual',
    resetBtn: 'Reset',
    adzanBtn: 'Adzan',
    noHistoryTitle: 'Belum Ada Riwayat Bacaan',
    noHistoryDesc:
      'Posisi bacaan terakhir dan progres Anda akan muncul otomatis setelah membaca Al-Qur’an, Yasin, Tahlil, atau Doa.',
    openReadingBtn: 'Buka Bacaan',
    myCommunityTitle: 'Komunitas Saya',
    communityOptionalTitle: 'Mode Komunitas Opsional',
    communityOptionalDesc:
      'Ingin mengelola jadwal majelis atau rotasi petugas tahlil? Aktifkan ruang komunitas secara terpisah melalui menu Komunitas.',
    openCommunityBtn: 'Buka Komunitas',
    exploreCommunityBtn: 'Jelajahi Komunitas',
    recentActivityTitle: 'Aktivitas Terbaru',
    noActivityTitle: 'Belum Ada Aktivitas',
    noActivityDesc:
      'Riwayat bacaan aktual, progres ayat, dan kegiatan ibadah Anda akan tampil di sini setelah tercatat di perangkat.',
    startReadingActivityBtn: 'Mulai Aktivitas Bacaan',
    exitAppPrompt: 'Tekan kembali sekali lagi untuk keluar',
    countdownHourWord: 'jam',
    countdownMinWord: 'menit',
    countdownSecWord: 'detik',
    countdownTowardsWord: 'menuju',
    countdownTimePrefix: 'Waktu',
    qiblaLabel: 'Kompas Kiblat',
    progressLabel: 'Progres',
    ofWord: 'dari',
    kindWorship: 'Ibadah',
    kindSchedule: 'Kegiatan Majelis',
    kindReading: 'Bacaan',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surat Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Dzikir & Doa',
      wirid: 'Wirid & Ratib',
      shalawat: 'Shalawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalender',
    },
  },
  bacaan: {
    hubTitle: 'Bacaan & Panduan',
    roleSelectTitle: 'Pilih Bacaan & Panduan',
    roleSelectSubtitle:
      'Nikmati tampilan bacaan utuh dengan warna bergantian per ayat, audio murottal + sorotan langsung per kata, serta auto-scroll halus.',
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
      'Atur lapisan teks, ukuran huruf Arab/Latin/Terjemahan, pilihan Qari murottal, serta kecepatan auto-scroll.',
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
    prefsAutoScrollSwitch: 'Aktifkan Auto-Scroll otomatis saat membaca Al-Qur’an',
    bookmarksTitle: 'Markah Bacaan',
    bookmarksSubtitle: 'Bagian atau ayat yang ditandai untuk dilanjutkan kembali dengan cepat.',
    bookmarksEmptyTitle: 'Belum Ada Markah Tersimpan',
    bookmarksEmptyDesc: 'Ketuk ikon markah pada layar bacaan untuk menyimpan bagian penting.',
    quranBannerTitle: 'Al-Qur’an 30 Juz',
    quranBannerDesc: '114 surah · Terjemah Kemenag & audio',
    wiridDoaBannerTitle: 'Wirid & Doa',
    wiridDoaBannerDesc: '180 doa, 93 wirid & dzikir pagi-petang',
    husnaBannerTitle: 'Asmaul Husna',
    husnaBannerDesc: '99 nama Allah beserta arti Indonesia',
    maulidBannerTitle: 'Maulid & Qasidah',
    maulidBannerDesc: '7 kitab maulid lengkap & qasidah',
    cariAyatBannerTitle: 'Cari Ayat Al-Qur’an',
    cariAyatBannerDesc: 'Cari kata kunci terjemah, surah & ayat',
    khutbahBannerTitle: 'Naskah Khutbah',
    khutbahBannerDesc: 'Khutbah Jumat, Idul Fitri & Idul Adha',
    tahlilCardTitle: 'Tahlil (Ringkas, Lengkap & Kustom)',
    tahlilCardDesc: 'Pilih versi Ringkas (7), Lengkap (16), atau susun urutan Kustom sendiri.',
    tahlilCardMeta: '3 versi aktif · Builder & drag-drop',
    qariHeading: 'Pilihan Qira’ah / Qari Murottal',
  },
  ibadah: {
    subtitle:
      'Jadwal sholat luring Kemenag RI, pengingat adzan, kiblat, tasbih, tutorial, zakat, waris, Ramadhan & kalender Hijriah.',
    tabJadwal: 'Jadwal',
    tabAdzan: 'Adzan',
    tabKiblat: 'Kiblat',
    tabTasbih: 'Tasbih',
    pillPanduanSholat: 'Panduan Sholat',
    pillTutorial: 'Tutorial',
    pillZakat: 'Zakat',
    pillWaris: 'Waris',
    pillRamadhan: 'Ramadhan',
    pillKalender: 'Kalender',
    pillSelametan: 'Selametan',
    pillAhliKubur: 'Ahli Kubur',
    pillMasjid: 'Masjid & Mushola',
    setupTitle: 'Atur Wilayah Jadwal Salat & Adzan',
    setupDeniedTitle: 'Izin Lokasi Ditolak',
    setupDesc:
      'Aktifkan GPS atau pilih kota/kabupaten Indonesia secara manual (WIB/WITA/WIT) untuk menghitung waktu sholat Kemenag RI secara luring.',
    setupDeniedDesc:
      'Akses lokasi GPS tidak diizinkan oleh browser/perangkat. Pilih kota/kabupaten Indonesia secara manual agar jadwal sholat dan pengingat adzan dapat dihitung akurat.',
    activateGpsBtn: 'Aktifkan Lokasi GPS',
    detectingLocationBtn: 'Mendeteksi Lokasi...',
    chooseManualBtn: 'Pilih Lokasi Manual',
    kemenagNote:
      'Perhitungan luring Kemenag RI (Subuh 20°, Isya 18°, Ashar Syafi’i, ihtiyati +2 menit).',
    manageAdzanBtn: 'Atur Pengingat & Adzan',
    openReadingShortcutTitle: 'Buka Panduan Bacaan & Dzikir',
    openReadingShortcutDesc: 'Lanjutkan Surah Yasin, Tahlil, Doa, dan Shalawat di menu Bacaan.',
  },
  komunitas: {
    workspaceEyebrow: 'Workspace Selector · Majelis & Regu Petugas',
    noWorkspaceTitle: 'Belum Ada Ruang Majelis Aktif',
    noWorkspaceDesc:
      'Buat ruang majelis baru untuk mencatat jadwal tahlil dan regu petugas, atau muat contoh Majelis RT 17.',
    activeWorkersAndSchedules: (officers, schedules) =>
      `${officers} petugas aktif · ${schedules} jadwal mendatang`,
    loadSampleBtn: 'Muat Contoh Majelis RT 17',
    createWorkspaceBtn: 'Buat Ruang Majelis',
    closeBtn: 'Tutup',
    workspaceNameLabel: 'Nama Ruang Majelis',
    workspaceDescLabel: 'Keterangan (Opsional)',
    saveWorkspaceBtn: 'Simpan Ruang Majelis',
    jadwalTahlilTab: 'Jadwal Tahlil',
    petugasRotasiTab: 'Petugas & Rotasi',
    roleGuidesBtn: 'Panduan Bacaan 4 Peran',
  },
  menus: {
    modalTitle: 'Semua Menu NASHIRA',
    modalSubtitle: (c) => `${c} fitur lengkap bacaan, ibadah, syariah & komunitas.`,
    searchPlaceholder: "Cari menu (Al-Qur'an, Maulid, Zakat, Waris, Kalender...)",
    emptySearch: (q) => `Tidak ditemukan menu yang cocok dengan “${q}”.`,
    groupBacaan: 'Al-Qur’an, Kitab & Bacaan',
    groupPanduan: 'Panduan Ibadah, Zakat, Waris & Kalender',
    groupIbadah: 'Waktu Shalat, Kiblat & Komunitas',
    items: ID_MENU_ITEMS,
  },
  shalawat: {
    pageTitle: 'Kumpulan Shalawat',
    pageSubtitle: '40 shalawat masyhur Nusantara berharakat lengkap, transliterasi, terjemahan & koleksi kustom.',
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
    title: 'Pengaturan',
    subtitle: 'Pengaturan sholat, tema, preferensi bacaan & audio, bahasa, cadangan data, dan info aplikasi.',
    rowPrayerTitle: 'Jadwal Sholat & Pengingat',
    rowThemeTitle: 'Tema & Mode Tampilan',
    rowReadingAudioTitle: 'Bacaan & Audio',
    rowReadingAudioSubtitle: 'Ukuran huruf Arab/Latin/Terjemah, suara Qari & auto-scroll',
    rowLanguageTitle: 'Bahasa',
    rowBackupTitle: 'Data & Cadangan',
    rowBackupSubtitle: 'Ekspor / impor JSON untuk markah, jadwal, petugas & shalawat kustom',
    rowAboutTitle: 'Tentang NASHIRA',
    languageScreenTitle: 'Bahasa',
    languageScreenSubtitle:
      'Mengubah seluruh bahasa antarmuka secara real-time. Teks Arab & terjemah Al-Qur’an tetap terjaga.',
    primaryGroupLabel: 'Indonesia & Internasional',
    regionalGroupLabel: 'Bahasa Daerah Nusantara',
    languageActiveNotice: (name, code) =>
      `Bahasa ${name} (${code}) aktif secara real-time pada seluruh menu, Beranda, Ibadah, Bacaan, Komunitas, dan Profil.`,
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
      'Al-Qur’an 30 Juz (114 Surah) lengkap dengan Tafsir Wajiz & Tahlili, cache luring, serta audio Qari',
      'Panduan Yasin, Tahlil, Pembawa Acara, Maulid, Khutbah & 14+ Shalawat dalam satu pembaca nyaman',
      'Jadwal Sholat akurat Kemenag RI dengan pengingat Adzan otomatis, Kompas Kiblat & Tasbih Digital',
      'Dzikir Pagi & Petang, Wirid Setelah Sholat, Doa Harian, serta 99 Asmaul Husna',
      'Katalog Ahli Kubur & Tawassul otomatis yang tersemat langsung ke bacaan Yasin dan Tahlil',
      'Mode Komunitas Majelis opsional untuk jadwal rutin dan rotasi adil petugas',
    ],
    adzanOnLabel: 'Suara Adzan ON',
    adzanOffLabel: 'Senyap',
    activeStatusLabel: 'Aktif',
    pausedStatusLabel: 'Jeda',
    palettesCountLabel: '10 Palet',
    langsCountLabel: '12 Bahasa Aktif',
    prayerDesc:
      'Atur wilayah jadwal sholat (GPS/manual), pengingat 10 menit sebelum sholat, pengingat wirid pagi-sore, dan suara adzan otomatis.',
    changeRegionBtn: 'Ubah Wilayah / GPS',
    prePrayer10mTitle: 'Pengingat 10 Menit Sebelum Sholat',
    prePrayer10mDesc: 'Kirim notifikasi persiapan 10 menit sebelum adzan tanpa suara adzan',
    wiridReminderTitle: 'Pengingat Wirid & Doa Pagi–Sore',
    wiridReminderDesc: 'Notifikasi harian di sela Dhuha–Dzuhur (Pagi) & Ashar–Maghrib (Sore) agar tidak bertumpuk dengan adzan',
  },
  notifications: {
    title: 'Notifikasi',
    unreadCount: (count) => `${count} pemberitahuan belum dibaca`,
    allRead: 'Semua pemberitahuan sudah dibaca',
    markAllReadBtn: 'Tandai Dibaca',
    settingsActionBtn: 'Pengaturan notifikasi',
    clearActionBtn: 'Hapus',
    emptyClearedTitle: 'Semua notifikasi telah dibersihkan',
    emptyClearedDesc: 'Pemberitahuan sholat atau wirid berikutnya akan muncul otomatis di sini.',
    metaPrayer: 'Pengingat Sholat',
    metaSchedule: 'Jadwal Tahlil',
    metaReading: 'Aktivitas Bacaan',
    metaBookmarks: 'Markah Pribadi',
    metaUpdate: 'Pembaruan Aplikasi',
    metaWirid: 'Wirid & Doa Harian',
    swipeHint: 'Geser kartu ke kiri atau kanan untuk menghapus satu per satu',
    noScheduleTitle: 'Belum Ada Jadwal Tahlil Mendatang',
    noScheduleDesc: 'Ketuk untuk menjadwalkan pertemuan warga dan giliran 4 peran petugas.',
    todayLabel: 'Hari ini',
    lastReadLabel: 'Terakhir dibaca',
    savedLabel: 'Tersimpan',
    resumeTitle: (roleLabel, seq) => `Lanjutkan ${roleLabel} (Bagian ke-${seq})`,
    bookmarksTitle: (count) => `${count} Markah Ayat & Fasal Tersimpan`,
    bookmarksDesc: 'Ketuk untuk membuka daftar ayat, fasal, dan shalawat yang Anda tandai.',
    wiridPagiTitle: 'Waktunya Wirid & Doa Pagi Hari',
    wiridPagiSubtitle: 'Ketuk untuk membuka bacaan Dzikir & Doa Pagi sesuai sunnah.',
    wiridPetangTitle: 'Waktunya Wirid & Doa Sore Hari',
    wiridPetangSubtitle: 'Ketuk untuk membuka bacaan Dzikir & Doa Petang sebelum Maghrib.',
    prePrayerTitle: (prayerName, time) => `10 Menit Lagi Waktu ${prayerName} (${time})`,
    prePrayerSubtitle: (regionName) =>
      `Persiapkan wudhu dan tenangkan hati menuju sholat · ${regionName}.`,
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
  profile: {
    title: 'Profil',
    backToProfile: 'Kembali ke Profil',
    groupAccount: 'Akun',
    manageProfile: 'Kelola Profil',
    cloudSync: 'Sinkronisasi Cloud',
    cloudSyncActive: 'Sinkronisasi akun aktif',
    cloudSyncLocal: 'Data tersimpan 100% lokal di perangkat',
    cloudSyncNeedLoginToast: 'Masuk akun dulu untuk mengaktifkan Sinkronisasi Cloud',
    cloudSyncOnToast: 'Sinkronisasi Cloud diaktifkan · tersambung ke Firebase',
    cloudSyncOffToast: 'Sinkronisasi Cloud dimatikan · Mode Lokal aktif',
    groupPreferences: 'Preferensi',
    prayerReminders: 'Jadwal Sholat & Pengingat',
    homeWidgets: 'Layar Utama & Widget',
    homeWidgetsSubtitle: (size) => `Widget jadwal sholat (${size})`,
    themeDisplay: 'Tema & Mode Tampilan',
    themePalettesSubtitle: (label, count) => `${label} · ${count} Palet Material You`,
    readingAudio: 'Bacaan & Audio',
    readingAudioSubtitle: 'Huruf Arab, qari & gulir otomatis',
    language: 'Bahasa',
    languageSubtitle: (name) => `${name} (Indonesia / English & lainnya)`,
    quietMode: 'Mode Tenang',
    quietModeSubtitle: 'Redam notifikasi non-kritis saat majelis',
    quietModeActiveSubtitle: (remaining) => `${remaining} · Adzan wajib tetap bunyi`,
    quietModeOnToast: 'Mode Tenang aktif (2 jam)',
    quietModeOffToast: 'Mode Tenang dimatikan',
    quietModeCardTitle: 'Mode Tenang / Saat Majelis',
    quietModeCardDesc:
      'Redam sementara bunyi, getaran, dan popup non-kritis (wirid, pembaruan APK, acara) saat majelis. Adzan sholat wajib tetap berjalan dan riwayat notifikasi tidak dihapus.',
    quietModeUntilOff: 'Sampai Dimatikan',
    quietMode1h: '1 Jam',
    quietMode2h: '2 Jam',
    groupSecurityData: 'Keamanan & Data',
    passwordSecurity: 'Kata Sandi & Keamanan',
    passwordSecuritySubtitle: 'Kunci Biometrik, PIN, Verifikasi 2 Langkah & Perangkat',
    dataBackup: 'Data & Cadangan',
    dataBackupSubtitle: 'Ekspor / impor JSON terenkripsi',
    groupSupportInfo: 'Dukungan & Info',
    faq: 'Tanya Jawab (FAQ)',
    privacyPolicy: 'Kebijakan Privasi',
    helpSupport: 'Bantuan & Dukungan',
    feedback: 'Masukan',
    aboutNashira: 'Tentang NASHIRA',
    signOut: 'Keluar',
    signIn: 'Masuk',
    unsetUsername: 'Belum atur @username',
    prayerBadgeActive: 'Aktif',
    prayerBadgePaused: 'Jeda',
    prayerBadgeQuiet: 'Tenang',
    updateAvailableBadge: 'Pembaruan',
    changePhoto: 'Ubah Foto',
    saveProfile: 'Simpan Profil',
    saving: 'Menyimpan…',
    avatarFramesTitle: 'Bingkai Foto Profil',
    framesUnlocked: (unlocked, total) => `${unlocked}/${total} terbuka`,
    frameInUse: 'Digunakan',
    frameUnlocked: 'Terbuka',
    basicDetails: 'Detail Dasar',
    contactDetails: 'Detail Kontak',
    communityLocation: 'Info Jamaah & Lokasi',
    fullNameLabel: 'Nama Lengkap',
    fullNamePlaceholder: 'Nama lengkap Anda',
    usernameLabel: 'Nama Pengguna',
    dobLabel: 'Tanggal Lahir',
    genderLabel: 'Jenis Kelamin',
    male: 'Laki-laki',
    female: 'Perempuan',
    phoneLabel: 'Nomor WhatsApp / HP',
    emailLabel: 'Email Akun',
    emailPlaceholder: 'Belum terhubung dengan email',
    cityLabel: 'Kota / Wilayah Sholat',
    cityPlaceholder: 'Contoh: Kota Malang',
    majelisLabel: 'Nama Majelis / Mushola',
    majelisPlaceholder: 'Opsional — mis. Mushola Al-Ikhlas',
    roleLabel: 'Peran di Majelis',
    connectedGoogle: 'Terhubung • Google',
    connectedFacebook: 'Terhubung • Facebook',
    emailBadge: 'Email',
    verificationProgressTitle: 'Progress Verifikasi Akun',
    verificationProgressDetail: (done, total) => `${done} dari ${total} syarat selesai`,
    setupAction: 'Atur',
    usernameHintIdle: 'Wajib 4–20 karakter (a-z, 0-9, titik, garis bawah).',
    usernameSuggestions: 'Saran username:',
    shuffle: 'Acak ulang',
    appProtection: 'Perlindungan Aplikasi',
    biometricLock: 'Kunci Biometrik',
    biometricSubtitle: 'Sidik jari / Buka Wajah saat membuka aplikasi',
    appPasscode: 'Kode Sandi Aplikasi (PIN)',
    passcodeActive: 'Aktif (terpasang)',
    passcodeUnset: 'Belum diatur',
    savePin: 'Simpan',
    disablePin: 'Nonaktifkan PIN',
    twoStepTitle: 'Verifikasi 2 Langkah',
    twoStepSubtitle: 'Perlindungan tambahan akun dengan OTP',
    comingSoon: 'Segera Hadir',
    accountDevices: 'Akun & Perangkat',
    changePassword: 'Ubah Kata Sandi',
    googleLinked: 'Akun Google terhubung',
    facebookLinked: 'Akun Facebook terhubung',
    offlineNotSignedIn: 'Mode Luring (belum masuk)',
    linkedDevices: 'Perangkat Terhubung',
    thisDeviceActive: 'Perangkat ini · Aktif sekarang',
    oneActive: '1 Aktif',
    contactChannels: 'Saluran Kontak',
    supportNashira: 'Dukung Nashira',
    supportNashiraSubtitle: 'Nashira gratis untuk semua jamaah. Dukunganmu membantu server dan pengembangan, dan menjaga aplikasi tetap tanpa iklan mengganggu.',
    supportNominalLabel: 'Pilih nominal',
    supportCustomNominal: 'Lainnya',
    supportOnce: 'Sekali',
    supportMonthly: 'Tiap bulan',
    supportViaQris: 'Donasi via QRIS',
    supportViaEwallet: 'E-wallet (ShopeePay, DANA, GoPay, OVO)',
    supportPaymentNote: 'QRIS dan e-wallet langsung ke pengembang, tanpa potongan perantara. Nashira tidak menyimpan data pembayaranmu.',
    supportQrisTitle: 'Scan QRIS Dukung Nashira',
    supportQrisInstruction: 'Scan dengan aplikasi pembayaran apa pun, lalu masukkan nominal',
    supportQrisCustomInstruction: 'Scan dengan aplikasi pembayaran apa pun, lalu masukkan nominal seikhlasnya.',
    supportSaveQr: 'Simpan QR',
    supportShareQr: 'Bagikan QR',
    supportConfirmWhatsapp: 'Konfirmasi via WhatsApp',
    supportEwalletTitle: 'Donasi via E-wallet',
    supportEwalletInstruction: 'Kirim ke nomor berikut, lalu ketuk untuk menyalin nomornya.',
    supportCopyNumber: 'Salin nomor',
    supportNumberCopied: 'Nomor tersalin. Tempel di aplikasi e-wallet pilihanmu.',
    supportManualNote: 'Setelah donasi, unggah bukti transfer di bawah: Badge Pendukung dan nama di Halaman Terima Kasih langsung aktif sementara, pengembang memeriksa belakangan.',
    supportClose: 'Tutup',
    supportUploadProof: 'Unggah Bukti Transfer',
    supportUploadProofHint: 'Badge Pendukung langsung aktif sementara. Pengembang memeriksa bukti belakangan dan dapat mencabutnya bila tidak valid.',
    supportAnonymous: 'Tampil sebagai Hamba Allah',
    supportSubmitProof: 'Kirim Bukti & Aktifkan Badge',
    supportSubmitting: 'Mengirim bukti…',
    supportProvisionalActive: 'Badge Pendukung sementara aktif. Terima kasih!',
    supportVerifiedActive: 'Badge Pendukung terverifikasi aktif. Terima kasih!',
    supportNeedSignIn: 'Masuk akun terverifikasi dulu untuk mengunggah bukti dan mengaktifkan badge.',
    supportProofFailed: 'Bukti gagal terkirim. Periksa koneksi dan coba lagi.',
    supportThanksList: 'Terima Kasih Para Pendukung',
    supportThanksEmpty: 'Belum ada pendukung tercatat.',
    supportDeveloperPanel: 'Panel Pengembang: Verifikasi Donasi',
    supportVerifyProof: 'Verifikasi',
    supportRevokeProof: 'Cabut',
    supportStatusProvisional: 'Sementara',
    supportStatusVerified: 'Terverifikasi',
    supportStatusRevoked: 'Dicabut',
    supportPaymentInactive: 'Pembayaran donasi belum aktif. Hubungi pengembang lewat WhatsApp atau email di bawah untuk mendukung Nashira.',
    supportBenefits: 'Keuntungan Pendukung',
    supportBadge: 'Badge Pendukung',
    supportBadgeSubtitle: 'Langsung aktif sementara setelah unggah bukti',
    supportThanksPage: 'Halaman Terima Kasih',
    supportThanksPageSubtitle: 'Namamu langsung tercatat, atau Hamba Allah bila anonim',
    supportFreeFeatures: 'Semua fitur tetap gratis',
    supportFreeFeaturesSubtitle: 'Donatur atau bukan, ibadah tidak dikunci',
    developerEmail: 'Email Pengembang',
    whatsappSupport: 'WhatsApp Dukungan',
    whatsappSupportSubtitle: 'Respon cepat kendala majelis & aplikasi',
    quickTroubleshooting: 'Solusi Cepat',
    feedbackRating: 'Penilaian Aplikasi',
    feedbackCategory: 'Kategori',
    feedbackMessageLabel: 'Pesan Anda',
    feedbackPlaceholder: 'Tulis saran fitur, koreksi teks Arab/terjemahan, atau kendala yang Anda temui…',
    sendFeedback: 'Kirim Masukan',
    feedbackNeedReply: 'Butuh balasan langsung? Kirim email ke',
    packageIdLabel: 'ID Paket Aplikasi',
    designSystemLabel: 'Sistem Desain',
    dataModeLabel: 'Mode Data',
    repositoryLabel: 'Repositori',
    developerContactLabel: 'Kontak Pengembang',
    installedVersionPrefix: 'Versi terpasang',
  },
};

type DeepPartial<T> = {
  [P in keyof T]?: T[P] extends (...args: never[]) => unknown
    ? T[P]
    : T[P] extends Array<infer U>
      ? U[]
      : T[P] extends Record<string, unknown>
        ? DeepPartial<T[P]>
        : T[P];
};

function mergeMenuItems(
  patch?: Record<string, { label?: string; subtitle?: string }>
): Record<string, { label: string; subtitle: string }> {
  if (!patch) return ID_MENU_ITEMS;
  const out: Record<string, { label: string; subtitle: string }> = {};
  for (const key of Object.keys(ID_MENU_ITEMS)) {
    out[key] = {
      label: patch[key]?.label ?? ID_MENU_ITEMS[key].label,
      subtitle: patch[key]?.subtitle ?? ID_MENU_ITEMS[key].subtitle,
    };
  }
  return out;
}

function mergeStrings(patch: DeepPartial<AppStrings>): AppStrings {
  return {
    nav: { ...ID_STRINGS.nav, ...(patch.nav as Partial<AppStrings['nav']>) },
    beranda: {
      ...ID_STRINGS.beranda,
      ...(patch.beranda as Partial<AppStrings['beranda']>),
      menuTiles: {
        ...ID_STRINGS.beranda.menuTiles,
        ...(patch.beranda?.menuTiles as Partial<AppStrings['beranda']['menuTiles']>),
      },
    },
    bacaan: { ...ID_STRINGS.bacaan, ...(patch.bacaan as Partial<AppStrings['bacaan']>) },
    ibadah: { ...ID_STRINGS.ibadah, ...(patch.ibadah as Partial<AppStrings['ibadah']>) },
    komunitas: { ...ID_STRINGS.komunitas, ...(patch.komunitas as Partial<AppStrings['komunitas']>) },
    menus: {
      ...ID_STRINGS.menus,
      ...(patch.menus as Partial<AppStrings['menus']>),
      items: mergeMenuItems(patch.menus?.items as Record<string, { label?: string; subtitle?: string }>),
    },
    shalawat: { ...ID_STRINGS.shalawat, ...(patch.shalawat as Partial<AppStrings['shalawat']>) },
    jadwal: { ...ID_STRINGS.jadwal, ...(patch.jadwal as Partial<AppStrings['jadwal']>) },
    petugas: { ...ID_STRINGS.petugas, ...(patch.petugas as Partial<AppStrings['petugas']>) },
    settings: { ...ID_STRINGS.settings, ...(patch.settings as Partial<AppStrings['settings']>) },
    notifications: {
      ...ID_STRINGS.notifications,
      ...(patch.notifications as Partial<AppStrings['notifications']>),
    },
    apkUpdate: { ...ID_STRINGS.apkUpdate, ...(patch.apkUpdate as Partial<AppStrings['apkUpdate']>) },
    profile: { ...ID_STRINGS.profile, ...(patch.profile as Partial<AppStrings['profile']>) },
  };
}

const EN_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Home',
    ibadah: 'Worship',
    komunitas: 'Community',
    akun: 'Profile',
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
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Your daily worship companion, calm and mindful in every moment.',
    heroDesc:
      'Al-Qur’an, Kemenag prayer schedule & Qibla compass, daily dhikr & duas, digital tasbih, plus optional community tahlil coordination in one app.',
    prayerUpcomingPrefix: 'Next:',
    prayerTomorrowSuffix: '(Tomorrow)',
    prayerCountdownSuffix: 'left',
    unitHourShort: 'h',
    unitMinShort: 'm',
    unitSecShort: 's',
    prayerLocalTimePrefix: 'Local time',
    prayerModeManual: 'Manual',
    prayerModeGps: 'GPS',
    prayerChangeRegion: 'Change City',
    prayerSubuh: 'Fajr',
    prayerDzuhur: 'Dhuhr',
    prayerAshar: 'Asr',
    prayerMaghrib: 'Maghrib',
    prayerIsya: 'Isha',
    continueReading: 'Continue Reading',
    sectionReadingsTitle: 'Readings & Core Features',
    sectionReadingsSubtitle: 'Four active officer guides, complete Shalawat collection, and worship tools.',
    allReadings: 'All Readings',
    cardYasinTitle: 'Surah Yasin',
    cardYasinDesc: '83 verses · Arabic, Latin, translation & verse audio',
    cardTahlilTitle: 'Tahlil',
    cardTahlilDesc: 'Complete 18-part tahlil & digital dhikr counter',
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
    menuUtamaTitle: 'Quick Access',
    allMenusBtn: 'All Menus',
    masehiLabel: 'Gregorian',
    hijriLabel: 'Hijri',
    locationDeniedTitle: 'Location Permission Denied',
    locationSetupTitle: 'Set Prayer Location',
    locationDeniedDesc:
      'Location access is blocked. Pick an Indonesian city manually for accurate prayer schedules, countdown, and Qibla direction.',
    locationSetupDesc:
      'Enable GPS or select a city manually (WIB/WITA/WIT) to display prayer schedules and live countdown.',
    gpsBtn: 'GPS',
    locatingBtn: 'Locating...',
    manualCityBtn: 'Choose City Manually',
    resetBtn: 'Reset',
    adzanBtn: 'Adhan',
    noHistoryTitle: 'No Reading History Yet',
    noHistoryDesc:
      'Your latest reading spot and progress appear here once you read Al-Qur’an, Yasin, Tahlil, or Dua.',
    openReadingBtn: 'Open Readings',
    myCommunityTitle: 'My Community',
    communityOptionalTitle: 'Optional Community Mode',
    communityOptionalDesc:
      'Want to coordinate group tahlil gatherings and officer rotations? Open Community Mode anytime.',
    openCommunityBtn: 'Open Community',
    exploreCommunityBtn: 'Explore Community',
    recentActivityTitle: 'Recent Activity',
    noActivityTitle: 'No Activity Recorded',
    noActivityDesc:
      'Actual reading progress, prayer checks, and community logs recorded on this device appear here.',
    startReadingActivityBtn: 'Start Reading',
    exitAppPrompt: 'Press back again to exit',
    countdownHourWord: 'h',
    countdownMinWord: 'm',
    countdownSecWord: 's',
    countdownTowardsWord: 'until',
    countdownTimePrefix: 'Time',
    qiblaLabel: 'Qibla Compass',
    progressLabel: 'Progress',
    ofWord: 'of',
    kindWorship: 'Worship',
    kindSchedule: 'Gathering',
    kindReading: 'Reading',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Dhikr & Dua',
      wirid: 'Wirid & Ratib',
      shalawat: 'Shalawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Calendar',
    },
  },
  bacaan: {
    hubTitle: 'Readings & Guides',
    roleSelectTitle: 'Choose Reading & Guide',
    roleSelectSubtitle:
      'Continuous alternating-card reader with live Qari recitation, synchronized word-by-word highlight, and smooth auto-scroll.',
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
      'Customize visible text layers, Arabic/Latin/Translation sizes, Qari murottal voice, and auto-scroll speed.',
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
    prefsAutoScrollSwitch: 'Enable smooth Auto-Scroll automatically while reading Al-Qur’an',
    bookmarksTitle: 'Saved Bookmarks',
    bookmarksSubtitle: 'Saved verses and sections to resume quickly.',
    bookmarksEmptyTitle: 'No Bookmarks Yet',
    bookmarksEmptyDesc: 'Tap the bookmark icon while reading to save key parts.',
    quranBannerTitle: 'Al-Qur’an 30 Juz',
    quranBannerDesc: '114 Surahs · Translation & Qari audio',
    wiridDoaBannerTitle: 'Wirid & Dua',
    wiridDoaBannerDesc: '180 duas, 93 wirids & morning-evening dhikr',
    husnaBannerTitle: 'Asmaul Husna',
    husnaBannerDesc: '99 names of Allah with meanings',
    maulidBannerTitle: 'Maulid & Qasidah',
    maulidBannerDesc: '7 complete Maulid books & qasidah',
    cariAyatBannerTitle: 'Search Qur’an Verses',
    cariAyatBannerDesc: 'Search keywords, surah & verse numbers',
    khutbahBannerTitle: 'Khutbah Scripts',
    khutbahBannerDesc: 'Friday, Eid al-Fitr & Eid al-Adha sermons',
    tahlilCardTitle: 'Tahlil (Short, Complete & Custom)',
    tahlilCardDesc: 'Choose Short (7), Complete (16), or build your own Custom order.',
    tahlilCardMeta: '3 active versions · Drag-drop builder',
    qariHeading: 'Reciter / Qari Murottal',
  },
  ibadah: {
    subtitle:
      'Offline Kemenag prayer times, Adhan alerts, Qibla compass, digital tasbih, guides, zakat, inheritance, Ramadhan & Hijri calendar.',
    tabJadwal: 'Times',
    tabAdzan: 'Adhan',
    tabKiblat: 'Qibla',
    tabTasbih: 'Tasbih',
    pillPanduanSholat: 'Prayer Guide',
    pillTutorial: 'Guides',
    pillZakat: 'Zakat',
    pillWaris: 'Faraid',
    pillRamadhan: 'Ramadhan',
    pillKalender: 'Calendar',
    pillSelametan: 'Selametan',
    pillAhliKubur: 'Ahli Kubur',
    pillMasjid: 'Mosques & Musholas',
    setupTitle: 'Set Prayer Location & Alerts',
    setupDeniedTitle: 'Location Permission Denied',
    setupDesc:
      'Enable GPS or choose an Indonesian city manually (WIB/WITA/WIT) to compute accurate prayer schedules offline.',
    setupDeniedDesc:
      'GPS access was blocked. Pick your city manually to calculate prayer schedules and alerts.',
    activateGpsBtn: 'Enable GPS Location',
    detectingLocationBtn: 'Locating...',
    chooseManualBtn: 'Choose City Manually',
    kemenagNote: 'Offline Kemenag RI calculation (Fajr 20°, Isha 18°, Shafi’i Asr, +2m precaution).',
    manageAdzanBtn: 'Reminder & Adhan Settings',
    openReadingShortcutTitle: 'Open Readings & Dhikr Hub',
    openReadingShortcutDesc: 'Continue Surah Yasin, Tahlil, Dua, and Shalawat in Readings.',
  },
  komunitas: {
    workspaceEyebrow: 'Workspace Selector · Gatherings & Officer Squads',
    noWorkspaceTitle: 'No Active Gathering Space',
    noWorkspaceDesc:
      'Create a new gathering workspace for tahlil schedules and officer rotation, or load sample Majelis RT 17.',
    activeWorkersAndSchedules: (officers, schedules) =>
      `${officers} active officers · ${schedules} upcoming gatherings`,
    loadSampleBtn: 'Load Sample Majelis RT 17',
    createWorkspaceBtn: 'Create Workspace',
    closeBtn: 'Close',
    workspaceNameLabel: 'Workspace Name',
    workspaceDescLabel: 'Description (Optional)',
    saveWorkspaceBtn: 'Save Workspace',
    jadwalTahlilTab: 'Tahlil Schedule',
    petugasRotasiTab: 'Officers & Rotation',
    roleGuidesBtn: '4-Role Reading Guides',
  },
  menus: {
    modalTitle: 'All NASHIRA Menus',
    modalSubtitle: (c) => `${c} features for readings, daily worship, sharia calculators & community.`,
    searchPlaceholder: 'Search menus (Quran, Maulid, Zakat, Faraid, Calendar...)',
    emptySearch: (q) => `No menus matched “${q}”.`,
    groupBacaan: 'Al-Qur’an, Books & Readings',
    groupPanduan: 'Worship Guides, Zakat, Faraid & Calendar',
    groupIbadah: 'Prayer Times, Qibla & Community',
    items: {
      quran: { label: 'Al-Qur’an & Tafsir', subtitle: '114 Surahs, 30 Juz, Revelation order & Tafsir' },
      'cari-ayat': { label: 'Search Qur’an Verses', subtitle: 'Search Arabic/translation or surah:verse' },
      maulid: { label: 'Maulid & Qasidah', subtitle: '7 Maulid books (137 sections) & Qasidah' },
      'dzikir-doa': { label: 'Dhikr & Daily Dua', subtitle: '180 Daily Duas across 16 categories' },
      wirid: { label: 'Wirid, Ratib & Hizib', subtitle: '88 recitations: Ratib al-Haddad, Istighotsah' },
      yasin: { label: 'Surah Yasin', subtitle: '83 verses with Arabic, Latin & verse audio' },
      tahlil: { label: 'Tahlil (3 Versions)', subtitle: 'Short, Complete & Custom order builder' },
      shalawat: { label: 'Shalawat Collection', subtitle: '40 renowned shalawat + custom import' },
      husna: { label: 'Asmaul Husna', subtitle: '99 Names of Allah with meanings & virtues' },
      bookmarks: { label: 'Saved Bookmarks', subtitle: 'Saved verses, sections, maulid & duas' },
      'panduan-sholat': {
        label: 'Prayer Guide',
        subtitle: 'Complete Wajib & Sunnah prayer intentions (Individual, Imam & Makmum)',
      },
      tutorial: { label: 'Worship Guides', subtitle: 'Purification, prayer, fasting & checklists' },
      khutbah: { label: 'Khutbah Scripts', subtitle: 'Friday, Eid al-Fitr & Eid al-Adha sermons' },
      'zakat-calc': { label: 'Zakat Calculator', subtitle: '8 zakat types: Gold, Income, Trade, Farming' },
      'zakat-info': { label: 'Zakat & Charity Guide', subtitle: 'Zakat rules, infaq & 8 asnaf recipients' },
      waris: { label: 'Inheritance (Faraid)', subtitle: 'Calculate Shafi’i inheritance & mahjub shares' },
      ramadhan: { label: 'Ramadhan', subtitle: 'Countdown, Imsakiyah for 123 cities & intentions' },
      kalender: { label: 'Hijri Calendar & Weton', subtitle: 'Gregorian/Hijri dates, Javanese Weton & Neptu' },
      selametan: { label: 'Selametan Calculator', subtitle: '3, 7, 40, 100, Pendhak 1–2 & 1000-day memorial dates' },
      'ahli-kubur': { label: 'Ahli Kubur Directory', subtitle: 'Save deceased family names & Khususon Tahlil prayer' },
      jadwal: { label: 'Prayer Times & Adhan', subtitle: 'Kemenag RI 123 cities/GPS & Adhan alerts' },
      'masjid-terdekat': {
        label: 'Nearest Mosques & Musholas',
        subtitle: 'Find accurate mosques & musholas within 5 km with distance & maps link',
      },
      kiblat: { label: 'Qibla Compass', subtitle: 'Accurate Qibla direction from active location' },
      tasbih: { label: 'Digital Tasbih', subtitle: 'Dhikr counter with 33x, 99x, 100x targets' },
      'widget-sholat': { label: 'Prayer Reminder Widgets', subtitle: 'Configure 2×1, 4×1 & 4×2 widgets for Home & Android screen' },
      komunitas: { label: 'Community & Majelis', subtitle: 'Group tahlil calendar & fair 4-role rotation' },
    },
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
    catDoa: 'Dua',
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
    rowReadingAudioSubtitle: 'Font scales, Qari murottal voice & smooth auto-scroll',
    rowLanguageTitle: 'Interface Language',
    rowBackupTitle: 'Backup & Restore Data',
    rowBackupSubtitle: 'Export / import JSON for bookmarks, schedules, officers & custom shalawat',
    rowAboutTitle: 'About NASHIRA',
    languageScreenTitle: 'Language',
    languageScreenSubtitle: 'Switches all interface labels in real time across 12 languages.',
    primaryGroupLabel: 'Indonesia & International',
    regionalGroupLabel: 'Indonesian Regional Languages',
    languageActiveNotice: (name, code) =>
      `${name} (${code}) is active across navigation, Home, Worship, Readings, Community, and Settings.`,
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
      'Complete 30 Juz Al-Qur’an (114 Surahs) with Wajiz & Tahlili Tafsir, offline cache & Qari audio',
      'Unified reader for Surah Yasin, Tahlil, MC script, Maulid, Khutbah & 14+ Salawat',
      'Accurate Kemenag RI prayer times with automatic Adhan alerts, Qibla Compass & Digital Tasbih',
      'Morning & Evening Dhikr, After-Prayer Wirid, Daily Duas, and 99 Asmaul Husna',
      'Ahli Kubur registry with automatic Tawassul embedded directly in Yasin & Tahlil readings',
      'Optional Community Mode for gathering schedules and balanced 4-role officer rotation',
    ],
    adzanOnLabel: 'Adhan Sound ON',
    adzanOffLabel: 'Muted',
    activeStatusLabel: 'Active',
    pausedStatusLabel: 'Paused',
    palettesCountLabel: '10 Palettes',
    langsCountLabel: '12 Active Languages',
    prayerDesc:
      'Configure prayer region (GPS/manual), 10-minute pre-prayer alerts, morning/evening wirid reminders, and automatic Adhan sound.',
    changeRegionBtn: 'Change Region / GPS',
    prePrayer10mTitle: '10-Minute Pre-Prayer Reminder',
    prePrayer10mDesc: 'Send a quiet preparation alert 10 minutes before each prayer without Adhan audio',
    wiridReminderTitle: 'Morning & Evening Wirid Reminders',
    wiridReminderDesc: 'Daily notifications between Dhuha–Dhuhr & Asr–Maghrib so they never overlap with Adhan',
  },
  notifications: {
    title: 'Notifications',
    unreadCount: (count) => `${count} unread notifications`,
    allRead: 'All notifications read',
    markAllReadBtn: 'Mark Read',
    settingsActionBtn: 'Notification settings',
    clearActionBtn: 'Clear',
    emptyClearedTitle: 'All notifications cleared',
    emptyClearedDesc: 'Upcoming prayer or wirid alerts will appear automatically here.',
    metaPrayer: 'Prayer Reminder',
    metaSchedule: 'Tahlil Schedule',
    metaReading: 'Reading Activity',
    metaBookmarks: 'Personal Bookmarks',
    metaUpdate: 'App Update',
    metaWirid: 'Daily Wirid & Dua',
    swipeHint: 'Swipe card left or right to dismiss individually',
    noScheduleTitle: 'No Upcoming Tahlil Schedule',
    noScheduleDesc: 'Tap to schedule a gathering and assign 4 officer roles.',
    todayLabel: 'Today',
    lastReadLabel: 'Last read',
    savedLabel: 'Saved',
    resumeTitle: (roleLabel, seq) => `Resume ${roleLabel} (Part ${seq})`,
    bookmarksTitle: (count) => `${count} Saved Bookmarks`,
    bookmarksDesc: 'Tap to view your saved verses, sections, and shalawat.',
    wiridPagiTitle: 'Time for Morning Wirid & Dua',
    wiridPagiSubtitle: 'Tap to open Morning Dhikr & Supplications directly.',
    wiridPetangTitle: 'Time for Evening Wirid & Dua',
    wiridPetangSubtitle: 'Tap to open Evening Dhikr & Supplications before Maghrib.',
    prePrayerTitle: (prayerName, time) => `10 Minutes to ${prayerName} (${time})`,
    prePrayerSubtitle: (regionName) =>
      `Prepare wudu and mind before prayer time arrives · ${regionName}.`,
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
  profile: {
    title: 'Profile',
    backToProfile: 'Back to Profile',
    groupAccount: 'Account',
    manageProfile: 'Manage Profile',
    cloudSync: 'Cloud Sync',
    cloudSyncActive: 'Account sync active',
    cloudSyncLocal: 'Data stored 100% locally on this device',
    cloudSyncNeedLoginToast: 'Sign in first to enable Cloud Sync',
    cloudSyncOnToast: 'Cloud Sync enabled · connected to Firebase',
    cloudSyncOffToast: 'Cloud Sync disabled · Local Mode active',
    groupPreferences: 'Preferences',
    prayerReminders: 'Prayer Time & Reminders',
    homeWidgets: 'Home Screen & Widgets',
    homeWidgetsSubtitle: (size) => `Prayer schedule widget (${size})`,
    themeDisplay: 'Theme & Display Mode',
    themePalettesSubtitle: (label, count) => `${label} · ${count} Material You Palettes`,
    readingAudio: 'Reading & Audio',
    readingAudioSubtitle: 'Arabic fonts, reciter & auto-scroll',
    language: 'Language',
    languageSubtitle: (name) => `${name} (Indonesian / English & more)`,
    quietMode: 'Quiet Mode',
    quietModeSubtitle: 'Mute non-critical alerts during gatherings',
    quietModeActiveSubtitle: (remaining) => `${remaining} · Obligatory Adhan stays active`,
    quietModeOnToast: 'Quiet Mode enabled (2 hours)',
    quietModeOffToast: 'Quiet Mode disabled',
    quietModeCardTitle: 'Quiet Mode / Gathering Mode',
    quietModeCardDesc:
      'Temporarily mute sounds, vibration, and non-critical popups (wirid, APK updates, events) during gatherings. Obligatory Adhan alerts remain active.',
    quietModeUntilOff: 'Until Turned Off',
    quietMode1h: '1 Hour',
    quietMode2h: '2 Hours',
    groupSecurityData: 'Security & Data',
    passwordSecurity: 'Password & Security',
    passwordSecuritySubtitle: 'Biometric Lock, PIN, 2-Step Verification & Devices',
    dataBackup: 'Data & Backup',
    dataBackupSubtitle: 'Export / import encrypted JSON',
    groupSupportInfo: 'Support & Info',
    faq: 'FAQ',
    privacyPolicy: 'Privacy Policy',
    helpSupport: 'Help & Support',
    feedback: 'Feedback',
    aboutNashira: 'About NASHIRA',
    signOut: 'Sign Out',
    signIn: 'Sign In',
    unsetUsername: 'No @username yet',
    prayerBadgeActive: 'Active',
    prayerBadgePaused: 'Paused',
    prayerBadgeQuiet: 'Quiet',
    updateAvailableBadge: 'Update',
    changePhoto: 'Change Photo',
    saveProfile: 'Save Profile',
    saving: 'Saving…',
    avatarFramesTitle: 'Profile Avatar Frames',
    framesUnlocked: (unlocked, total) => `${unlocked}/${total} unlocked`,
    frameInUse: 'In use',
    frameUnlocked: 'Unlocked',
    basicDetails: 'Basic Details',
    contactDetails: 'Contact Details',
    communityLocation: 'Community & Location',
    fullNameLabel: 'Full Name',
    fullNamePlaceholder: 'Your full name',
    usernameLabel: 'Username',
    dobLabel: 'Date of Birth',
    genderLabel: 'Gender',
    male: 'Male',
    female: 'Female',
    phoneLabel: 'WhatsApp / Phone Number',
    emailLabel: 'Account Email',
    emailPlaceholder: 'Not linked to an email yet',
    cityLabel: 'City / Prayer Region',
    cityPlaceholder: 'e.g. Malang City',
    majelisLabel: 'Assembly / Mushola Name',
    majelisPlaceholder: 'Optional — e.g. Mushola Al-Ikhlas',
    roleLabel: 'Role in Community',
    connectedGoogle: 'Connected • Google',
    connectedFacebook: 'Connected • Facebook',
    emailBadge: 'Email',
    verificationProgressTitle: 'Account Verification Progress',
    verificationProgressDetail: (done, total) => `${done} of ${total} requirements done`,
    setupAction: 'Set up',
    usernameHintIdle: '4–20 characters (a-z, 0-9, dot, underscore).',
    usernameSuggestions: 'Suggested usernames:',
    shuffle: 'Shuffle',
    appProtection: 'App Protection',
    biometricLock: 'Biometric Lock',
    biometricSubtitle: 'Fingerprint / Face Unlock when opening the app',
    appPasscode: 'App Passcode (PIN)',
    passcodeActive: 'Enabled (set)',
    passcodeUnset: 'Not set yet',
    savePin: 'Save',
    disablePin: 'Disable PIN',
    twoStepTitle: '2-Step Verification',
    twoStepSubtitle: 'Extra account protection with OTP',
    comingSoon: 'Coming Soon',
    accountDevices: 'Account & Devices',
    changePassword: 'Change Password',
    googleLinked: 'Google account linked',
    facebookLinked: 'Facebook account linked',
    offlineNotSignedIn: 'Offline Mode (not signed in)',
    linkedDevices: 'Linked Devices',
    thisDeviceActive: 'This device · Active now',
    oneActive: '1 Active',
    contactChannels: 'Contact Channels',
    supportNashira: 'Support Nashira',
    supportNashiraSubtitle: 'Nashira is free for everyone. Your support helps cover servers and development, and keeps the app free of intrusive ads.',
    supportNominalLabel: 'Choose an amount',
    supportCustomNominal: 'Other',
    supportOnce: 'One-time',
    supportMonthly: 'Monthly',
    supportViaQris: 'Donate via QRIS',
    supportViaEwallet: 'E-wallet (ShopeePay, DANA, GoPay, OVO)',
    supportPaymentNote: 'QRIS and e-wallet go directly to the developer, with no intermediary cut. Nashira does not store your payment data.',
    supportQrisTitle: 'Scan the Support Nashira QRIS',
    supportQrisInstruction: 'Scan with any payment app, then enter the amount',
    supportQrisCustomInstruction: 'Scan with any payment app, then enter any amount you wish.',
    supportSaveQr: 'Save QR',
    supportShareQr: 'Share QR',
    supportConfirmWhatsapp: 'Confirm via WhatsApp',
    supportEwalletTitle: 'Donate via E-wallet',
    supportEwalletInstruction: 'Send to the number below, tap to copy it.',
    supportCopyNumber: 'Copy number',
    supportNumberCopied: 'Number copied. Paste it in your chosen e-wallet app.',
    supportManualNote: 'After donating, upload your transfer proof below: the Supporter Badge and Thank-You Page listing activate provisionally right away, the developer checks later.',
    supportClose: 'Close',
    supportUploadProof: 'Upload Transfer Proof',
    supportUploadProofHint: 'The Supporter Badge activates provisionally right away. The developer checks the proof later and may revoke it if invalid.',
    supportAnonymous: 'Show as Hamba Allah',
    supportSubmitProof: 'Send Proof & Activate Badge',
    supportSubmitting: 'Sending proof…',
    supportProvisionalActive: 'Provisional Supporter Badge is active. Thank you!',
    supportVerifiedActive: 'Verified Supporter Badge is active. Thank you!',
    supportNeedSignIn: 'Sign in with a verified account first to upload proof and activate the badge.',
    supportProofFailed: 'Proof failed to send. Check your connection and try again.',
    supportThanksList: 'Thank You, Supporters',
    supportThanksEmpty: 'No supporters recorded yet.',
    supportDeveloperPanel: 'Developer Panel: Donation Review',
    supportVerifyProof: 'Verify',
    supportRevokeProof: 'Revoke',
    supportStatusProvisional: 'Provisional',
    supportStatusVerified: 'Verified',
    supportStatusRevoked: 'Revoked',
    supportPaymentInactive: 'Donation payment is not active yet. Contact the developer via WhatsApp or email below to support Nashira.',
    supportBenefits: 'Supporter Benefits',
    supportBadge: 'Supporter Badge',
    supportBadgeSubtitle: 'Activates provisionally right after proof upload',
    supportThanksPage: 'Thank-You Page',
    supportThanksPageSubtitle: 'Your name is listed right away, or Hamba Allah if anonymous',
    supportFreeFeatures: 'All features stay free',
    supportFreeFeaturesSubtitle: 'Supporter or not, worship is never locked',
    developerEmail: 'Developer Email',
    whatsappSupport: 'Support WhatsApp',
    whatsappSupportSubtitle: 'Fast help for app & gathering questions',
    quickTroubleshooting: 'Quick Troubleshooting',
    feedbackRating: 'App Rating',
    feedbackCategory: 'Category',
    feedbackMessageLabel: 'Your Message',
    feedbackPlaceholder: 'Share feature ideas, Arabic/translation corrections, or issues you ran into…',
    sendFeedback: 'Send Feedback',
    feedbackNeedReply: 'Need a direct reply? Email us at',
    packageIdLabel: 'App Package ID',
    designSystemLabel: 'Design System',
    dataModeLabel: 'Data Mode',
    repositoryLabel: 'Repository',
    developerContactLabel: 'Developer Contact',
    installedVersionPrefix: 'Installed version',
  },
});

const MS_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Utama',
    ibadah: 'Ibadah',
    komunitas: 'Komuniti',
    akun: 'Profil',
    jadwal: 'Jadual',
    bacaan: 'Bacaan',
    petugas: 'Petugas',
    settings: 'Tetapan',
    communityFooter: 'NASHIRA · Komuniti',
    offlineFooter: 'Luar Talian · 12 Bahasa',
    back: 'Kembali',
    lightMode: 'Tukar ke mod cerah',
    darkMode: 'Tukar ke mod gelap',
    chooseLang: 'Pilih bahasa aplikasi',
    viewAll12Langs: 'Lihat 12 bahasa di Tetapan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Pendamping ibadah harian yang tenang, lengkap, dan siap menemani tanpa koneksi.',
    heroDesc:
      'Al-Qur’an, waktu solat & kompas kiblat, zikir pagi-petang, tasbih digital, serta panduan tahlil komuniti pilihan dalam satu aplikasi.',
    prayerUpcomingPrefix: 'Menjelang',
    prayerTomorrowSuffix: '(Esok)',
    prayerCountdownSuffix: 'lagi',
    unitHourShort: 'j',
    unitMinShort: 'm',
    unitSecShort: 's',
    prayerLocalTimePrefix: 'Waktu tempatan',
    prayerChangeRegion: 'Tukar Bandar',
    prayerSubuh: 'Subuh',
    prayerDzuhur: 'Zohor',
    prayerAshar: 'Asar',
    prayerMaghrib: 'Maghrib',
    prayerIsya: 'Isyak',
    continueReading: 'Sambung Bacaan',
    sectionReadingsTitle: 'Bacaan & Ciri Utama',
    sectionReadingsSubtitle: 'Panduan 4 peranan aktif, koleksi Selawat lengkap, dan teman ibadah.',
    allReadings: 'Semua Bacaan',
    cardYasinTitle: 'Surah Yasin',
    cardYasinDesc: '83 ayat · Arab, Rumi, terjemahan & audio per ayat',
    cardTahlilTitle: 'Tahlil',
    cardTahlilDesc: '18 susunan tahlil lengkap & pengira zikir',
    cardMcTitle: 'Pengacara Majlis (MC)',
    cardDoaTitle: 'Doa Penutup',
    cardShalawatTitle: 'Selawat',
    cardShalawatDesc: (c) => `${c} selawat masyhur · Arab, Rumi, audio & tersuai`,
    cardMarkersTitle: 'Penanda Ayat & Fasal',
    cardMarkersDesc: (c) => `${c} bahagian bacaan disimpan & penanda peribadi`,
    close: 'Tutup',
    nextEventEyebrow: 'Majlis Tahlil Berikutnya',
    assignedCount: (n) => `${n} daripada 4 petugas dilantik`,
    eventDetailBtn: 'Butiran Majlis',
    assignOfficersBtn: 'Lantik Petugas',
    scheduleHistoryTitle: 'Jadual & Sejarah',
    officersRotationTitle: 'Senarai & Giliran Petugas',
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Semua Menu',
    masehiLabel: 'Masihi',
    hijriLabel: 'Hijrah',
    locationDeniedTitle: 'Kebenaran Lokasi Ditolak',
    locationSetupTitle: 'Tetapkan Kawasan Waktu Solat',
    locationDeniedDesc: 'Akses GPS disekat. Pilih bandar secara manual untuk waktu solat dan kiblat yang tepat.',
    locationSetupDesc: 'Aktifkan GPS atau pilih bandar secara manual untuk jadual solat dan kiraan detik.',
    locatingBtn: 'Mencari...',
    manualCityBtn: 'Pilih Lokasi Manual',
    adzanBtn: 'Azan',
    noHistoryTitle: 'Belum Ada Sejarah Bacaan',
    noHistoryDesc: 'Kedudukan bacaan terakhir anda akan muncul di sini setelah membaca Al-Qur’an, Yasin, Tahlil, atau Doa.',
    openReadingBtn: 'Buka Bacaan',
    myCommunityTitle: 'Komuniti Saya',
    communityOptionalTitle: 'Mod Komuniti Pilihan',
    communityOptionalDesc: 'Ingin mengurus jadual majlis atau giliran petugas tahlil? Buka ruang komuniti bila perlu.',
    openCommunityBtn: 'Buka Komuniti',
    exploreCommunityBtn: 'Teroka Komuniti',
    recentActivityTitle: 'Aktiviti Terkini',
    noActivityTitle: 'Belum Ada Aktiviti',
    noActivityDesc: 'Sejarah bacaan dan amalan harian yang direkodkan pada peranti dipaparkan di sini.',
    startReadingActivityBtn: 'Mula Aktiviti Bacaan',
    exitAppPrompt: 'Tekan kembali sekali lagi untuk keluar',
    countdownHourWord: 'jam',
    countdownMinWord: 'minit',
    countdownSecWord: 'saat',
    countdownTowardsWord: 'menuju',
    countdownTimePrefix: 'Waktu',
    qiblaLabel: 'Kompas Kiblat',
    progressLabel: 'Kemajuan',
    ofWord: 'daripada',
    kindWorship: 'Ibadah',
    kindSchedule: 'Majlis',
    kindReading: 'Bacaan',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surah Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Zikir & Doa',
      wirid: 'Wirid & Ratib',
      shalawat: 'Selawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalendar',
    },
  },
  bacaan: {
    hubTitle: 'Bacaan & Panduan',
    roleSelectTitle: 'Pilih Bacaan & Panduan',
    roleSelectSubtitle: 'Paparan bacaan selari dengan audio Qari langsung dan sorotan perkataan demi perkataan.',
    bookmarksBtn: (c) => `Penanda (${c})`,
    preferencesBtn: 'Tetapan & Audio',
    shalawatCardTitle: 'Koleksi Selawat Masyhur',
    shalawatCardDesc: (c) => `${c} selawat lengkap, carian, kategori, tambah & import`,
    shalawatOpenBtn: 'Buka Selawat',
    fullModeLabel: 'Penuh',
    focusModeLabel: 'Sebahagian',
    tableOfContents: 'Isi Kandungan',
    startLabel: 'Mula',
    pauseLabel: 'Jeda',
    playAudio: 'Main Audio',
    pauseAudio: 'Jeda Audio',
    prevPart: 'Sebelumnya',
    nextPart: 'Berikutnya',
    quranBannerTitle: 'Al-Qur’an 30 Juz',
    quranBannerDesc: '114 surah · Terjemahan & audio Qari',
    wiridDoaBannerTitle: 'Wirid & Doa',
    wiridDoaBannerDesc: '180 doa, 93 wirid & zikir pagi-petang',
    husnaBannerTitle: 'Asmaul Husna',
    husnaBannerDesc: '99 nama Allah beserta makna',
    maulidBannerTitle: 'Maulid & Qasidah',
    maulidBannerDesc: '7 kitab maulid lengkap & qasidah',
    cariAyatBannerTitle: 'Cari Ayat Al-Qur’an',
    cariAyatBannerDesc: 'Cari kata kunci, surah & ayat',
    khutbahBannerTitle: 'Teks Khutbah',
    khutbahBannerDesc: 'Khutbah Jumaat, Aidilfitri & Aidiladha',
    tahlilCardTitle: 'Tahlil (Ringkas, Lengkap & Tersuai)',
    tahlilCardDesc: 'Pilih versi Ringkas (7), Lengkap (16), atau susun urutan Tersuai sendiri.',
    tahlilCardMeta: '3 versi aktif · Pembina & susunan bebas',
    qariHeading: 'Pilihan Qira’ah / Qari Murottal',
  },
  ibadah: {
    subtitle: 'Waktu solat luar talian, azan, kiblat, tasbih digital, panduan, zakat, faraid, Ramadan & kalendar Hijrah.',
    tabJadwal: 'Jadual',
    tabAdzan: 'Azan',
    tabKiblat: 'Kiblat',
    tabTasbih: 'Tasbih',
    pillPanduanSholat: 'Panduan Solat',
    pillTutorial: 'Panduan',
    pillZakat: 'Zakat',
    pillWaris: 'Faraid',
    pillRamadhan: 'Ramadan',
    pillKalender: 'Kalendar',
    manageAdzanBtn: 'Tetapkan Peringatan & Azan',
    openReadingShortcutTitle: 'Buka Panduan Bacaan & Zikir',
    openReadingShortcutDesc: 'Teruskan Surah Yasin, Tahlil, Doa, dan Selawat di menu Bacaan.',
  },
  komunitas: {
    workspaceEyebrow: 'Pemilih Ruang · Majlis & Petugas',
    noWorkspaceTitle: 'Belum Ada Ruang Majlis Aktif',
    loadSampleBtn: 'Muat Contoh Majlis RT 17',
    createWorkspaceBtn: 'Cipta Ruang Majlis',
    closeBtn: 'Tutup',
    saveWorkspaceBtn: 'Simpan Ruang Majlis',
    jadwalTahlilTab: 'Jadual Tahlil',
    petugasRotasiTab: 'Petugas & Giliran',
    roleGuidesBtn: 'Panduan Bacaan 4 Peranan',
  },
  menus: {
    modalTitle: 'Semua Menu NASHIRA',
    modalSubtitle: (c) => `${c} ciri lengkap bacaan, ibadah, syariah & komuniti.`,
    searchPlaceholder: 'Cari menu (Al-Qur’an, Maulid, Zakat, Faraid, Kalendar...)',
    emptySearch: (q) => `Tiada menu yang sepadan dengan “${q}”.`,
    groupBacaan: 'Al-Qur’an, Kitab & Bacaan',
    groupPanduan: 'Panduan Ibadah, Zakat, Faraid & Kalendar',
    groupIbadah: 'Waktu Solat, Kiblat & Komuniti',
  },
  shalawat: {
    pageTitle: 'Koleksi Selawat',
    searchPlaceholder: 'Cari tajuk, fadhilat, atau teks selawat…',
    addBtn: '+ Tambah',
    importBtn: 'Import',
    playAudioBtn: 'Main Audio',
    allCat: 'Semua',
  },
  jadwal: {
    pageTitle: 'Jadual Tahlil',
    calendarTab: 'Kalendar',
    historyTab: 'Sejarah',
    addEventBtn: '+ Tambah Jadual',
    saveBtn: 'Simpan',
    cancelBtn: 'Batal',
  },
  petugas: {
    pageTitle: 'Pengurusan Petugas',
    rosterTab: 'Senarai Petugas',
    rotationTab: 'Giliran Peranan',
    assignTab: 'Lantikan',
    addOfficerBtn: '+ Tambah Petugas',
    allRoles: 'Semua Peranan',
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
    themeScreenTitle: 'Tema & Mod Paparan',
    themeLight: 'Cerah',
    themeDark: 'Gelap',
    themeSystem: 'Sistem',
    backupScreenTitle: 'Sandaran & Pulihkan Data',
    exportJsonBtn: 'Eksport Sandaran JSON',
    importJsonBtn: 'Import Fail JSON',
    aboutVersionLabel: 'Versi',
    aboutAppIdLabel: 'ID Aplikasi',
    aboutOwnerLabel: 'Pemilik',
    aboutFeaturesTitle: 'Ciri Utama NASHIRA',
    adzanOnLabel: 'Suara Azan ON',
    adzanOffLabel: 'Senyap',
    activeStatusLabel: 'Aktif',
    pausedStatusLabel: 'Jeda',
    palettesCountLabel: '10 Palet',
    langsCountLabel: '12 Bahasa Aktif',
    changeRegionBtn: 'Tukar Kawasan / GPS',
    prePrayer10mTitle: 'Peringatan 10 Minit Sebelum Solat',
    prePrayer10mDesc: 'Hantar notifikasi persediaan 10 minit sebelum azan tanpa suara azan',
    wiridReminderTitle: 'Peringatan Wirid & Doa Pagi–Petang',
    wiridReminderDesc: 'Notifikasi harian di antara Dhuha–Zohor & Asar–Maghrib agar tidak bertindih dengan azan',
  },
  notifications: {
    title: 'Notifikasi',
    unreadCount: (count) => `${count} notifikasi belum dibaca`,
    allRead: 'Semua notifikasi telah dibaca',
    markAllReadBtn: 'Tandai Dibaca',
    settingsActionBtn: 'Tetapan notifikasi',
    clearActionBtn: 'Padam',
    emptyClearedTitle: 'Semua notifikasi telah dibersihkan',
    emptyClearedDesc: 'Peringatan solat atau wirid baharu akan muncul di sini.',
    metaPrayer: 'Peringatan Solat',
    metaSchedule: 'Jadual Tahlil',
    metaReading: 'Aktiviti Bacaan',
    metaBookmarks: 'Penanda Peribadi',
    metaUpdate: 'Kemas Kini Aplikasi',
    metaWirid: 'Wirid & Doa Harian',
    swipeHint: 'Leret kad ke kiri atau kanan untuk memadam satu demi satu',
    noScheduleTitle: 'Belum Ada Jadual Tahlil Akan Datang',
    todayLabel: 'Hari ini',
    lastReadLabel: 'Terakhir dibaca',
    savedLabel: 'Disimpan',
    wiridPagiTitle: 'Masanya Wirid & Doa Pagi Hari',
    wiridPagiSubtitle: 'Ketik untuk membuka bacaan Zikir & Doa Pagi.',
    wiridPetangTitle: 'Masanya Wirid & Doa Petang Hari',
    wiridPetangSubtitle: 'Ketik untuk membuka bacaan Zikir & Doa Petang.',
    prePrayerTitle: (prayerName, time) => `10 Minit Lagi Waktu ${prayerName} (${time})`,
    prePrayerSubtitle: (regionName) => `Bersiap sedia menunaikan solat · ${regionName}.`,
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
    ibadah: 'Ibadah',
    komunitas: 'Paguyuban',
    akun: 'Profile',
    jadwal: 'Jadwal',
    bacaan: 'Wacan',
    petugas: 'Petugas',
    settings: 'Setelan',
    communityFooter: 'NASHIRA · Warga',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Bali',
    lightMode: 'Ganti mode padhang',
    darkMode: 'Ganti mode peteng',
    chooseLang: 'Pilih basa aplikasi',
    viewAll12Langs: 'Delok 12 basa ing Setelan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Kanca ibadah saben dina, ayem lan tumata saben wektu.',
    heroDesc:
      'Al-Qur’an, jadwal sholat & kiblat, dzikir esuk-sore, tasbih digital, lan panduan tahlil warga ing sak aplikasi.',
    prayerUpcomingPrefix: 'Ngancik',
    prayerTomorrowSuffix: '(Sesuk)',
    prayerCountdownSuffix: 'maneh',
    prayerLocalTimePrefix: 'Wektu kene',
    prayerChangeRegion: 'Ganti Kutha',
    prayerSubuh: 'Subuh',
    prayerDzuhur: 'Luhur',
    prayerAshar: 'Asar',
    prayerMaghrib: 'Maghrib',
    prayerIsya: 'Isya',
    continueReading: 'Teruske Maca',
    sectionReadingsTitle: 'Wacan & Fitur Utama',
    sectionReadingsSubtitle: 'Panduan 4 petugas aktif, Shalawat pepak, lan kanca ibadah.',
    allReadings: 'Kabeh Wacan',
    cardMcTitle: 'Pranatacara (MC)',
    cardDoaTitle: 'Donga Panutup',
    cardMarkersTitle: 'Tetenger Ayat & Fasal',
    cardMarkersDesc: (c) => `${c} bagean wacan kesimpen & tetenger pribadi`,
    close: 'Tutup',
    nextEventEyebrow: 'Acara Tahlil Sabanjure',
    assignedCount: (n) => `${n} saka 4 petugas wis katetepake`,
    eventDetailBtn: 'Rincian Acara',
    assignOfficersBtn: 'Atur Petugas',
    scheduleHistoryTitle: 'Jadwal & Riwayat',
    officersRotationTitle: 'Daftar & Giliran Petugas',
    officersRotationSubtitle: (c) => `${c} petugas ing 4 antrean peran`,
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Kabeh Menu',
    masehiLabel: 'Masehi',
    hijriLabel: 'Hijriyah',
    locationDeniedTitle: 'Izin Lokasi Ditolak',
    locationSetupTitle: 'Atur Wilayah Jadwal Sholat',
    locationDeniedDesc: 'Akses GPS ora diidini. Pilih kutha sacara manual supaya jadwal sholat akurat.',
    locationSetupDesc: 'Uripake GPS utawa pilih kutha sacara manual kanggo jadwal sholat lan itungan mundur.',
    locatingBtn: 'Nggoleki...',
    manualCityBtn: 'Pilih Kutha Manual',
    adzanBtn: 'Adzan',
    noHistoryTitle: 'Durung Ana Riwayat Maca',
    noHistoryDesc: 'Posisi wacan pungkasan bakal tampil otomatis sawise maca Al-Qur’an, Yasin, Tahlil, utawa Donga.',
    openReadingBtn: 'Bukak Wacan',
    myCommunityTitle: 'Paguyubanku',
    communityOptionalTitle: 'Mode Paguyuban Opsional',
    communityOptionalDesc: 'Arep ngatur jadwal tahlil lan giliran petugas? Bukak menu Paguyuban kapan wae.',
    openCommunityBtn: 'Bukak Paguyuban',
    exploreCommunityBtn: 'Jelajahi Paguyuban',
    recentActivityTitle: 'Kagiyatan Paling Anyar',
    noActivityTitle: 'Durung Ana Kagiyatan',
    noActivityDesc: 'Riwayat wacan lan kagiyatan ibadah ing piranti bakal katon ing kene.',
    startReadingActivityBtn: 'Wiwiti Maca',
    exitAppPrompt: 'Pencet bali sepisan maneh kanggo metu',
    countdownHourWord: 'jam',
    countdownMinWord: 'menit',
    countdownSecWord: 'detik',
    countdownTowardsWord: 'ngancik',
    countdownTimePrefix: 'Wektu',
    qiblaLabel: 'Kompas Kiblat',
    progressLabel: 'Kemajuan',
    ofWord: 'saka',
    kindWorship: 'Ibadah',
    kindSchedule: 'Majelis',
    kindReading: 'Wacan',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surat Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Dzikir & Donga',
      wirid: 'Wirid & Ratib',
      shalawat: 'Shalawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalender',
    },
  },
  bacaan: {
    hubTitle: 'Wacan & Panduan',
    roleSelectTitle: 'Pilih Wacan & Panduan',
    roleSelectSubtitle: 'Tampilan wacan wutuh kanthi swara Qari lan sorotan saben tembung.',
    bookmarksBtn: (c) => `Tetenger (${c})`,
    preferencesBtn: 'Setelan & Swara',
    shalawatOpenBtn: 'Bukak Shalawat',
    fullModeLabel: 'Wutuh',
    focusModeLabel: 'Sak Bagean',
    tableOfContents: 'Daftar Isi',
    startLabel: 'Wiwiti',
    pauseLabel: 'Mandheg',
    playAudio: 'Setel Swara',
    pauseAudio: 'Mandheg Swara',
    prevPart: 'Sadurunge',
    nextPart: 'Sabanjure',
    quranBannerTitle: 'Al-Qur’an 30 Juz',
    quranBannerDesc: '114 surah · Terjemahan & swara Qari',
    wiridDoaBannerTitle: 'Wirid & Donga',
    wiridDoaBannerDesc: '180 donga, 93 wirid & dzikir esuk-sore',
    husnaBannerTitle: 'Asmaul Husna',
    husnaBannerDesc: '99 asma Allah lan tegese',
    maulidBannerTitle: 'Maulid & Qasidah',
    maulidBannerDesc: '7 kitab maulid pepak & qasidah',
    cariAyatBannerTitle: 'Golek Ayat Al-Qur’an',
    cariAyatBannerDesc: 'Golek tembung, surat & ayat',
    khutbahBannerTitle: 'Teks Khutbah',
    khutbahBannerDesc: 'Khutbah Jumat, Idul Fitri & Idul Adha',
    tahlilCardTitle: 'Tahlil (Ringkas, Pepak & Kustom)',
    tahlilCardDesc: 'Pilih versi Ringkas (7), Pepak (16), utawa susun dhewe.',
    tahlilCardMeta: '3 versi aktif · Bisa disusun dhewe',
    qariHeading: 'Pilih Qari Murottal',
  },
  ibadah: {
    subtitle: 'Jadwal sholat offline, adzan, kiblat, tasbih digital, panduan, zakat, waris, Ramadhan & kalender Hijriyah.',
    tabJadwal: 'Jadwal',
    tabAdzan: 'Adzan',
    tabKiblat: 'Kiblat',
    tabTasbih: 'Tasbih',
    pillTutorial: 'Panduan',
    pillZakat: 'Zakat',
    pillWaris: 'Waris',
    pillRamadhan: 'Ramadhan',
    pillKalender: 'Kalender',
    activateGpsBtn: 'Uripake GPS',
    detectingLocationBtn: 'Nggoleki Lokasi...',
    chooseManualBtn: 'Pilih Kutha Manual',
    manageAdzanBtn: 'Atur Pangeling & Adzan',
    openReadingShortcutTitle: 'Bukak Panduan Wacan & Dzikir',
    openReadingShortcutDesc: 'Teruske Yasin, Tahlil, Donga, lan Shalawat ing menu Wacan.',
  },
  komunitas: {
    workspaceEyebrow: 'Pamilih Ruang · Majelis & Regu Petugas',
    noWorkspaceTitle: 'Durung Ana Ruang Majelis Aktif',
    loadSampleBtn: 'Muat Contoh Majelis RT 17',
    createWorkspaceBtn: 'Gawe Ruang Majelis',
    closeBtn: 'Tutup',
    saveWorkspaceBtn: 'Simpen Ruang Majelis',
    jadwalTahlilTab: 'Jadwal Tahlil',
    petugasRotasiTab: 'Petugas & Giliran',
    roleGuidesBtn: 'Panduan Wacan 4 Peran',
  },
  menus: {
    modalTitle: 'Kabeh Menu NASHIRA',
    modalSubtitle: (c) => `${c} fitur pepak wacan, ibadah, syariah & paguyuban.`,
    searchPlaceholder: 'Golek menu (Al-Qur’an, Maulid, Zakat, Waris, Kalender...)',
    emptySearch: (q) => `Ora ana menu sing cocok karo “${q}”.`,
    groupBacaan: 'Al-Qur’an, Kitab & Wacan',
    groupPanduan: 'Panduan Ibadah, Zakat, Waris & Kalender',
    groupIbadah: 'Wektu Sholat, Kiblat & Paguyuban',
  },
  shalawat: {
    pageTitle: 'Kumpulan Shalawat',
    searchPlaceholder: 'Goleki judhul, kautaman, utawa wacan shalawat…',
    addBtn: '+ Tambah',
    allCat: 'Kabeh',
  },
  jadwal: {
    pageTitle: 'Jadwal Tahlil',
    calendarTab: 'Kalender',
    historyTab: 'Riwayat',
    addEventBtn: '+ Tambah Jadwal',
    saveBtn: 'Simpen',
    cancelBtn: 'Batal',
  },
  petugas: {
    pageTitle: 'Pangaturan Petugas',
    rosterTab: 'Daftar Petugas',
    rotationTab: 'Giliran Peran',
    assignTab: 'Tugas',
    addOfficerBtn: '+ Tambah Petugas',
    allRoles: 'Kabeh Peran',
  },
  settings: {
    title: 'Setelan',
    subtitle: 'Atur pangeling sholat, tema, wacan & swara, basa, cadangan data, lan info aplikasi.',
    rowPrayerTitle: 'Pangeling & Notifikasi Sholat',
    rowThemeTitle: 'Tema & Tampilan',
    rowReadingAudioTitle: 'Setelan Wacan & Swara',
    rowLanguageTitle: 'Basa Aplikasi',
    rowBackupTitle: 'Cadangan & Balekake Data',
    rowAboutTitle: 'Babagan NASHIRA',
    languageScreenTitle: 'Basa',
    themeScreenTitle: 'Tema & Tampilan',
    themeLight: 'Padhang',
    themeDark: 'Peteng',
    themeSystem: 'Sistem',
    backupScreenTitle: 'Cadangan & Balekake Data',
    exportJsonBtn: 'Ekspor Cadangan JSON',
    importJsonBtn: 'Impor Berkas JSON',
    aboutVersionLabel: 'Versi',
    aboutOwnerLabel: 'Sing Duwe',
    aboutFeaturesTitle: 'Fitur Utama NASHIRA',
    adzanOnLabel: 'Swara Adzan ON',
    adzanOffLabel: 'Meneng',
    activeStatusLabel: 'Aktif',
    pausedStatusLabel: 'Mandheg',
    palettesCountLabel: '10 Palet',
    langsCountLabel: '12 Basa Aktif',
    changeRegionBtn: 'Ganti Kutha / GPS',
    prePrayer10mTitle: 'Pangeling 10 Menit Sadurunge Sholat',
    prePrayer10mDesc: 'Kirim notifikasi 10 menit sadurunge wektu sholat tanpa swara adzan',
    wiridReminderTitle: 'Pangeling Wirid & Donga Esuk–Sore',
    wiridReminderDesc: 'Notifikasi saben dina ing antarane Dhuha–Luhur & Asar–Maghrib supaya ora bareng adzan',
  },
  notifications: {
    title: 'Notifikasi',
    unreadCount: (count) => `${count} kabar durung diwaca`,
    allRead: 'Kabeh notifikasi wis diwaca',
    markAllReadBtn: 'Tandhani Diwaca',
    settingsActionBtn: 'Setelan notifikasi',
    clearActionBtn: 'Busak',
    emptyClearedTitle: 'Kabeh notifikasi wis diresiki',
    emptyClearedDesc: 'Pangeling wektu sholat utawa wirid bakal muncul otomatis ing kene.',
    metaPrayer: 'Pangeling Sholat',
    metaSchedule: 'Jadwal Tahlil',
    metaReading: 'Kagiyatan Maca',
    metaBookmarks: 'Tetenger Pribadi',
    metaUpdate: 'Pembaruan Aplikasi',
    metaWirid: 'Wirid & Donga Padinan',
    swipeHint: 'Geser kertu ngiwa utawa nengen kanggo mbusak',
    noScheduleTitle: 'Durung Ana Jadwal Tahlil',
    todayLabel: 'Dina iki',
    wiridPagiTitle: 'Wektune Wirid & Donga Esuk',
    wiridPagiSubtitle: 'Ketuk kanggo mbukak wacan Dzikir & Donga Esuk.',
    wiridPetangTitle: 'Wektune Wirid & Donga Sore',
    wiridPetangSubtitle: 'Ketuk kanggo mbukak wacan Dzikir & Donga Sore.',
    prePrayerTitle: (prayerName, time) => `10 Menit Maneh Wektu ${prayerName} (${time})`,
    prePrayerSubtitle: (regionName) => `Siap-siap wudhu lan sholat · ${regionName}.`,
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
    ibadah: 'Ibadah',
    komunitas: 'Komunitas',
    akun: 'Profile',
    jadwal: 'Jadwal',
    bacaan: 'Bacaan',
    petugas: 'Petugas',
    settings: 'Setélan',
    communityFooter: 'NASHIRA · Jamaah',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Balik',
    lightMode: 'Pindah ka mode caang',
    darkMode: 'Pindah ka mode poék',
    chooseLang: 'Pilih basa aplikasi',
    viewAll12Langs: 'Tingali 12 basa di Setélan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Réréncangan ibadah sapopoé, tengtrem sareng kaukur unggal waktos.',
    heroDesc:
      'Al-Qur’an, jadwal solat & kiblat, dzikir isuk-soré, tasbih digital, sareng panduan tahlil warga dina hiji aplikasi.',
    prayerUpcomingPrefix: 'Ngadeukeutan',
    prayerTomorrowSuffix: '(Énjing)',
    prayerCountdownSuffix: 'deui',
    prayerLocalTimePrefix: 'Waktu satempat',
    prayerChangeRegion: 'Ganti Kota',
    prayerSubuh: 'Subuh',
    prayerDzuhur: 'Lohor',
    prayerAshar: 'Asar',
    prayerMaghrib: 'Magrib',
    prayerIsya: 'Isa',
    continueReading: 'Teraskeun Maca',
    sectionReadingsTitle: 'Bacaan & Fitur Utama',
    sectionReadingsSubtitle: 'Panduan 4 petugas aktif, Solawat lengkep, sareng fitur ibadah.',
    allReadings: 'Sadaya Bacaan',
    cardShalawatTitle: 'Solawat',
    cardMarkersTitle: 'Tetengger Ayat & Fasal',
    close: 'Tutup',
    nextEventEyebrow: 'Kagiatan Tahlil Salajengna',
    assignedCount: (n) => `${n} tina 4 petugas ditangtukeun`,
    eventDetailBtn: 'Rincian Acara',
    assignOfficersBtn: 'Atur Petugas',
    scheduleHistoryTitle: 'Jadwal & Riwayat',
    officersRotationTitle: 'Daptar & Giliran Petugas',
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Sadaya Menu',
    masehiLabel: 'Maséhi',
    hijriLabel: 'Hijriah',
    locationDeniedTitle: 'Ijin Lokasi Ditolak',
    locationSetupTitle: 'Atur Wewengkon Jadwal Solat',
    locatingBtn: 'Milarian...',
    manualCityBtn: 'Pilih Kota Manual',
    adzanBtn: 'Adan',
    noHistoryTitle: 'Teu Acan Aya Riwayat Bacaan',
    openReadingBtn: 'Buka Bacaan',
    myCommunityTitle: 'Komunitas Abdi',
    openCommunityBtn: 'Buka Komunitas',
    exploreCommunityBtn: 'Jelajah Komunitas',
    recentActivityTitle: 'Kagiatan Panganyarna',
    noActivityTitle: 'Teu Acan Aya Kagiatan',
    startReadingActivityBtn: 'Mimitian Maca',
    exitAppPrompt: 'Pencét balik sakali deui pikeun kaluar',
    countdownHourWord: 'jam',
    countdownMinWord: 'menit',
    countdownSecWord: 'detik',
    countdownTowardsWord: 'ngadeukeutan',
    countdownTimePrefix: 'Waktu',
    qiblaLabel: 'Kompas Kiblat',
    progressLabel: 'Kamajuan',
    ofWord: 'tina',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surat Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Dzikir & Doa',
      wirid: 'Wirid & Ratib',
      shalawat: 'Solawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalénder',
    },
  },
  bacaan: {
    hubTitle: 'Bacaan & Panduan',
    roleSelectTitle: 'Pilih Bacaan & Panduan',
    fullModeLabel: 'Gembleng',
    prevPart: 'Saméméhna',
    nextPart: 'Salajengna',
    quranBannerTitle: 'Al-Qur’an 30 Juz',
    wiridDoaBannerTitle: 'Wirid & Doa',
    cariAyatBannerTitle: 'Pilari Ayat Al-Qur’an',
    khutbahBannerTitle: 'Naskah Khutbah',
    qariHeading: 'Pilihan Qari Murottal',
  },
  ibadah: {
    subtitle: 'Jadwal solat offline, adan, kiblat, tasbih digital, panduan, zakat, waris, Ramadhan & kalénder Hijriah.',
    tabJadwal: 'Jadwal',
    tabAdzan: 'Adan',
    tabKiblat: 'Kiblat',
    tabTasbih: 'Tasbih',
    pillTutorial: 'Panduan',
    pillKalender: 'Kalénder',
    manageAdzanBtn: 'Atur Pangéling & Adan',
    openReadingShortcutTitle: 'Buka Panduan Bacaan & Dzikir',
  },
  komunitas: {
    workspaceEyebrow: 'Pamilih Ruang · Majelis & Regu Petugas',
    loadSampleBtn: 'Muat Conto Majelis RT 17',
    createWorkspaceBtn: 'Jieun Ruang Majelis',
    closeBtn: 'Tutup',
    saveWorkspaceBtn: 'Simpen Ruang Majelis',
  },
  menus: {
    modalTitle: 'Sadaya Menu NASHIRA',
    searchPlaceholder: 'Pilari menu (Al-Qur’an, Maulid, Zakat, Waris, Kalénder...)',
    emptySearch: (q) => `Teu kapendak menu anu cocog sareng “${q}”.`,
    groupBacaan: 'Al-Qur’an, Kitab & Bacaan',
    groupPanduan: 'Panduan Ibadah, Zakat, Waris & Kalénder',
    groupIbadah: 'Waktu Solat, Kiblat & Komunitas',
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
    adzanOnLabel: 'Sora Adan ON',
    adzanOffLabel: 'Simpé',
    activeStatusLabel: 'Aktif',
    pausedStatusLabel: 'Reureuh',
    palettesCountLabel: '10 Palét',
    langsCountLabel: '12 Basa Aktif',
    changeRegionBtn: 'Ganti Kota / GPS',
    prePrayer10mTitle: 'Pangéling 10 Menit Sateuacan Solat',
    prePrayer10mDesc: 'Kirim béwara persiapan 10 menit sateuacan solat tanpa sora adan',
    wiridReminderTitle: 'Pangéling Wirid & Doa Isuk–Soré',
    wiridReminderDesc: 'Béwara unggal poé di sela Dhuha–Lohor & Asar–Magrib supados henteu pabaliut jeung adan',
  },
  notifications: {
    title: 'Notifikasi',
    unreadCount: (count) => `${count} béwara tacan dibaca`,
    allRead: 'Sadaya béwara parantos dibaca',
    markAllReadBtn: 'Tandaan Dibaca',
    settingsActionBtn: 'Setélan notifikasi',
    clearActionBtn: 'Hapus',
    emptyClearedTitle: 'Sadaya notifikasi parantos dibersihan',
    emptyClearedDesc: 'Pangéling solat atanapi wirid bakal muncul otomatis di dieu.',
    metaWirid: 'Wirid & Doa Sapopoé',
    wiridPagiTitle: 'Waktosna Wirid & Doa Isuk',
    wiridPagiSubtitle: 'Ketuk pikeun muka bacaan Dzikir & Doa Isuk.',
    wiridPetangTitle: 'Waktosna Wirid & Doa Soré',
    wiridPetangSubtitle: 'Ketuk pikeun muka bacaan Dzikir & Doa Soré.',
    prePrayerTitle: (prayerName, time) => `10 Menit Deui Waktos ${prayerName} (${time})`,
    prePrayerSubtitle: (regionName) => `Siapkeun wudhu sarta ati sateuacan solat · ${regionName}.`,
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
    ibadah: 'Ibâdâ',
    komunitas: 'Komunitas',
    akun: 'Profile',
    jadwal: 'Jadwal',
    bacaan: 'Bâca’an',
    petugas: 'Patugas',
    settings: 'Setèlan',
    offlineFooter: 'Siap Luring · 12 Bhâsa',
    back: 'Abâli',
    chooseLang: 'Pèlè bhâsa aplikasi',
    viewAll12Langs: 'Ollehi 12 bhâsa è Setèlan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Kanca ibâdâ sabbhân arè, tennang tor tartèb sabbhân bhâkto.',
    heroDesc:
      'Kanca digital kaangghuy ngancani ibâdâ sabbhân arè—tahlil, Yasin, sholawat, du’a, sareng pangèngèt bhâkto sholat dhalem sèttong aplikasi.',
    prayerUpcomingPrefix: 'Para’',
    prayerTomorrowSuffix: '(Lagghu’)',
    prayerCountdownSuffix: 'polè',
    prayerLocalTimePrefix: 'Bhâkto dinnak',
    prayerChangeRegion: 'Obâ Kotta',
    continueReading: 'Terrosaghi Maca',
    sectionReadingsTitle: 'Bâca’an & Fitur Otama',
    allReadings: 'Sadhâja Bâca’an',
    close: 'Totop',
    nextEventEyebrow: 'Kagiatan Tahlil Saterrossa',
    eventDetailBtn: 'Rincian Acara',
    assignOfficersBtn: 'Ator Patugas',
    menuUtamaTitle: 'Menu Otama',
    allMenusBtn: 'Sadhâja Menu',
    masehiLabel: 'Masèhi',
    hijriLabel: 'Hijriyâ',
    locationSetupTitle: 'Ator Wilayah Sholat',
    locatingBtn: 'Nyareh...',
    manualCityBtn: 'Pèlè Kotta Manual',
    adzanBtn: 'Adzan',
    noHistoryTitle: 'Ghi’ Tada’ Riwayat Bâca’an',
    openReadingBtn: 'Bukka’ Bâca’an',
    myCommunityTitle: 'Komunitas Kaulâ',
    openCommunityBtn: 'Bukka’ Komunitas',
    exploreCommunityBtn: 'Oladhi Komunitas',
    recentActivityTitle: 'Kagiatan Palèng Anyar',
    startReadingActivityBtn: 'Molaè Maca',
    exitAppPrompt: 'Tekkan abâli sakalè polè kaangghuy kalowar',
    countdownHourWord: 'jhâm',
    countdownMinWord: 'mennit',
    countdownSecWord: 'dettik',
    countdownTowardsWord: 'para’ ka',
    countdownTimePrefix: 'Bhâkto',
    qiblaLabel: 'Kompas Kiblat',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Sorat Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Dzikir & Du’a',
      wirid: 'Wirid & Ratib',
      shalawat: 'Sholawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalènder',
    },
  },
  bacaan: {
    hubTitle: 'Bâca’an & Panduan',
    roleSelectTitle: 'Pèlè Bâca’an & Panduan',
    bookmarksBtn: (c) => `Tetengger (${c})`,
    preferencesBtn: 'Setèlan & Sowara',
    playAudio: 'Setèl Sowara',
    pauseAudio: 'Ambhu Sowara',
    prevPart: 'Sabellunna',
    nextPart: 'Saterrossa',
    qariHeading: 'Pèlèyan Qari Murottal',
  },
  ibadah: {
    subtitle: 'Bhâkto sholat luring, adzan, kiblat, tasbih digital, panduan, zakat, waris & kalènder Hijriyâ.',
    manageAdzanBtn: 'Ator Pangèngèt & Adzan',
    openReadingShortcutTitle: 'Bukka’ Panduan Bâca’an & Dzikir',
  },
  komunitas: {
    createWorkspaceBtn: 'Bhâdhi Ruang Majelis',
    closeBtn: 'Totop',
    saveWorkspaceBtn: 'Sèmpen Ruang Majelis',
  },
  menus: {
    modalTitle: 'Sadhâja Menu NASHIRA',
    searchPlaceholder: 'Sarè menu (Al-Qur’an, Maulid, Zakat, Waris...)',
    groupBacaan: 'Al-Qur’an, Kitab & Bâca’an',
  },
  settings: {
    title: 'Setèlan',
    rowPrayerTitle: 'Pangèngèt & Notifikasi Sholat',
    rowThemeTitle: 'Tèma & Tampilan',
    rowReadingAudioTitle: 'Setèlan Bâca’an & Sowara',
    rowLanguageTitle: 'Bhâsa Aplikasi',
    rowBackupTitle: 'Cadangan & Mabâli Data',
    languageScreenTitle: 'Bhâsa',
    rowAboutTitle: 'Parkara NASHIRA',
    themeLight: 'Terra’',
    themeDark: 'Peteng',
    prePrayer10mTitle: 'Pangèngèt 10 Mennit Sabellunna Sholat',
    wiridReminderTitle: 'Pangèngèt Wirid & Du’a Lagghu–Sorè',
  },
  notifications: {
    title: 'Notifikasi',
    clearActionBtn: 'Hapus',
    wiridPagiTitle: 'Bhâktona Wirid & Du’a Lagghu',
    wiridPetangTitle: 'Bhâktona Wirid & Du’a Sorè',
    prePrayerTitle: (prayerName, time) => `10 Mennit Polè Bhâkto ${prayerName} (${time})`,
  },
});

const MI_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Utamo',
    ibadah: 'Ibadah',
    komunitas: 'Komunitas',
    akun: 'Profile',
    jadwal: 'Jadwal',
    bacaan: 'Bacoan',
    petugas: 'Patugeh',
    settings: 'Pangaturan',
    offlineFooter: 'Siap Offline · 12 Baso',
    back: 'Kambali',
    chooseLang: 'Piliah baso aplikasi',
    viewAll12Langs: 'Liek 12 baso di Pangaturan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Kawan ibadah sahari-hari, tanang jo tararah satiok wakatu.',
    heroDesc:
      'Kawan digital untuak manamani ibadah sahari-hari—tahlil, Yasin, salawaik, doa, sarato pangngek wakatu sholat dalam ciek aplikasi.',
    prayerUpcomingPrefix: 'Manjalang',
    prayerTomorrowSuffix: '(Bisuak)',
    prayerCountdownSuffix: 'lai',
    prayerLocalTimePrefix: 'Wakatu satampek',
    prayerChangeRegion: 'Ganti Koto',
    continueReading: 'Lanjuikkan Mambaco',
    sectionReadingsTitle: 'Bacoan & Fitur Utamo',
    allReadings: 'Sado Bacoan',
    cardShalawatTitle: 'Salawaik',
    cardMarkersTitle: 'Panando Ayat & Fasal',
    close: 'Tutuik',
    nextEventEyebrow: 'Kagiatan Tahlil Barikuiknyo',
    menuUtamaTitle: 'Menu Utamo',
    allMenusBtn: 'Sado Menu',
    masehiLabel: 'Masehi',
    hijriLabel: 'Hijriah',
    locationSetupTitle: 'Atua Wilayah Jadwal Sholat',
    locatingBtn: 'Mancari...',
    manualCityBtn: 'Piliah Koto Manual',
    adzanBtn: 'Azan',
    noHistoryTitle: 'Alun Ado Riwayat Bacoan',
    openReadingBtn: 'Bukak Bacoan',
    myCommunityTitle: 'Komunitas Ambo',
    openCommunityBtn: 'Bukak Komunitas',
    exploreCommunityBtn: 'Liek Komunitas',
    recentActivityTitle: 'Kagiatan Tabaru',
    startReadingActivityBtn: 'Mulai Mambaco',
    exitAppPrompt: 'Takan kambali sakali lai untuak kalua',
    countdownHourWord: 'jam',
    countdownMinWord: 'minik',
    countdownSecWord: 'datiak',
    countdownTowardsWord: 'manjalang',
    countdownTimePrefix: 'Wakatu',
    qiblaLabel: 'Kompas Kiblat',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surek Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Zikir & Doa',
      wirid: 'Wirid & Ratib',
      shalawat: 'Salawaik',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalender',
    },
  },
  bacaan: {
    hubTitle: 'Bacoan & Panduan',
    roleSelectTitle: 'Piliah Bacoan & Panduan',
    bookmarksBtn: (c) => `Panando (${c})`,
    preferencesBtn: 'Pangaturan & Suaro',
    playAudio: 'Putar Suaro',
    pauseAudio: 'Jeda Suaro',
    prevPart: 'Sabalunnyo',
    nextPart: 'Barikuiknyo',
    qariHeading: 'Pilihan Qari Murottal',
  },
  ibadah: {
    subtitle: 'Jadwal sholat offline, azan, kiblat, tasbih digital, panduan, zakat, waris & kalender Hijriah.',
    manageAdzanBtn: 'Atua Paringatan & Azan',
    openReadingShortcutTitle: 'Bukak Panduan Bacoan & Zikir',
  },
  komunitas: {
    createWorkspaceBtn: 'Buek Ruang Majelis',
    closeBtn: 'Tutuik',
    saveWorkspaceBtn: 'Simpan Ruang Majelis',
  },
  menus: {
    modalTitle: 'Sado Menu NASHIRA',
    searchPlaceholder: 'Cari menu (Al-Qur’an, Maulid, Zakat, Waris...)',
    groupBacaan: 'Al-Qur’an, Kitab & Bacoan',
  },
  shalawat: {
    pageTitle: 'Kumpulan Salawaik',
    searchPlaceholder: 'Cari judul atau teks salawaik…',
    allCat: 'Sadonyo',
  },
  settings: {
    title: 'Pangaturan',
    rowPrayerTitle: 'Paringatan & Notifikasi Sholat',
    rowThemeTitle: 'Tema & Tampilan',
    rowReadingAudioTitle: 'Pangaturan Bacoan & Suaro',
    rowLanguageTitle: 'Baso Aplikasi',
    rowBackupTitle: 'Cadangan & Pulihkan Data',
    languageScreenTitle: 'Baso',
    rowAboutTitle: 'Tantang NASHIRA',
    themeLight: 'Tarang',
    themeDark: 'Kalam',
    prePrayer10mTitle: 'Paringatan 10 Minik Sabalun Sholat',
    wiridReminderTitle: 'Paringatan Wirid & Doa Pagi–Patang',
  },
  notifications: {
    title: 'Notifikasi',
    clearActionBtn: 'Hapuih',
    wiridPagiTitle: 'Wakatunyo Wirid & Doa Pagi',
    wiridPetangTitle: 'Wakatunyo Wirid & Doa Patang',
    prePrayerTitle: (prayerName, time) => `10 Minik Lai Wakatu ${prayerName} (${time})`,
  },
});

const BJ_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Muka',
    ibadah: 'Ibadah',
    komunitas: 'Komunitas',
    akun: 'Profile',
    jadwal: 'Jadwal',
    bacaan: 'Bacaan',
    petugas: 'Patugas',
    settings: 'Setelan',
    offlineFooter: 'Siap Offline · 12 Bahasa',
    back: 'Bulik',
    chooseLang: 'Pilih bahasa aplikasi',
    viewAll12Langs: 'Itihi 12 bahasa di Setelan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Kawal ibadah saban hari, tanang wan taarah saban waktu.',
    heroDesc:
      'Kawal digital gasan mangawani ibadah saban hari—mulai tahlil, Yasin, salawat, dua, sampai paingat waktu sambahyang dalam satu aplikasi.',
    prayerUpcomingPrefix: 'Parak',
    prayerTomorrowSuffix: '(Isuk)',
    prayerCountdownSuffix: 'lagi',
    prayerLocalTimePrefix: 'Waktu satampat',
    prayerChangeRegion: 'Ganti Kuta',
    continueReading: 'Tarusakan Mambaca',
    sectionReadingsTitle: 'Bacaan & Fitur Utama',
    allReadings: 'Sabarataan Bacaan',
    cardShalawatTitle: 'Salawat',
    close: 'Tutup',
    nextEventEyebrow: 'Acara Tahlil Imbah Ini',
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Sabarataan Menu',
    masehiLabel: 'Masehi',
    hijriLabel: 'Hijriah',
    locationSetupTitle: 'Atur Wilayah Jadwal Sambahyang',
    locatingBtn: 'Mancari...',
    manualCityBtn: 'Pilih Kuta Manual',
    adzanBtn: 'Adzan',
    noHistoryTitle: 'Balum Ada Riwayat Bacaan',
    openReadingBtn: 'Buka Bacaan',
    myCommunityTitle: 'Komunitas Ulun',
    openCommunityBtn: 'Buka Komunitas',
    exploreCommunityBtn: 'Itihi Komunitas',
    recentActivityTitle: 'Aktivitas Hanyar',
    startReadingActivityBtn: 'Mulai Mambaca',
    exitAppPrompt: 'Takan bulik sakali lagi gasan kaluar',
    countdownHourWord: 'jam',
    countdownMinWord: 'manit',
    countdownSecWord: 'datik',
    countdownTowardsWord: 'manuju',
    countdownTimePrefix: 'Waktu',
    qiblaLabel: 'Kompas Kiblat',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surat Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Zikir & Dua',
      wirid: 'Wirid & Ratib',
      shalawat: 'Salawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalender',
    },
  },
  bacaan: {
    hubTitle: 'Bacaan & Panduan',
    roleSelectTitle: 'Pilih Bacaan & Panduan',
    bookmarksBtn: (c) => `Tanda (${c})`,
    preferencesBtn: 'Setelan & Suara',
    playAudio: 'Setel Suara',
    pauseAudio: 'Ampihi Suara',
    prevPart: 'Sabulumnya',
    nextPart: 'Imbahnya',
    qariHeading: 'Pilihan Qari Murottal',
  },
  ibadah: {
    subtitle: 'Waktu sambahyang offline, adzan, kiblat, tasbih digital, panduan, zakat, waris & kalender Hijriah.',
    manageAdzanBtn: 'Atur Paingat & Adzan',
    openReadingShortcutTitle: 'Buka Panduan Bacaan & Zikir',
  },
  komunitas: {
    createWorkspaceBtn: 'Ulah Ruang Majelis',
    closeBtn: 'Tutup',
    saveWorkspaceBtn: 'Simpan Ruang Majelis',
  },
  menus: {
    modalTitle: 'Sabarataan Menu NASHIRA',
    searchPlaceholder: 'Cari menu (Al-Qur’an, Maulid, Zakat, Waris...)',
  },
  shalawat: {
    pageTitle: 'Kumpulan Salawat',
    allCat: 'Sabarataan',
  },
  settings: {
    title: 'Setelan',
    rowPrayerTitle: 'Paingat & Notifikasi Sambahyang',
    rowThemeTitle: 'Tema & Tampilan',
    rowReadingAudioTitle: 'Setelan Bacaan & Suara',
    rowLanguageTitle: 'Bahasa Aplikasi',
    rowBackupTitle: 'Cadangan & Bulikakan Data',
    languageScreenTitle: 'Bahasa',
    rowAboutTitle: 'Pasal NASHIRA',
    themeLight: 'Tarang',
    themeDark: 'Kadap',
    prePrayer10mTitle: 'Paingat 10 Manit Sabalum Sambahyang',
    wiridReminderTitle: 'Paingat Wirid & Dua Baisukan–Kamarian',
  },
  notifications: {
    title: 'Notifikasi',
    clearActionBtn: 'Hapus',
    wiridPagiTitle: 'Waktunya Wirid & Dua Baisukan',
    wiridPetangTitle: 'Waktunya Wirid & Dua Kamarian',
    prePrayerTitle: (prayerName, time) => `10 Manit Lagi Waktu ${prayerName} (${time})`,
  },
});

const BA_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Umah',
    ibadah: 'Ibadah',
    komunitas: 'Komunitas',
    akun: 'Profile',
    jadwal: 'Jadwal',
    bacaan: 'Wacén',
    petugas: 'Patugas',
    settings: 'Setélan',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Mawali',
    chooseLang: 'Pilih basa aplikasi',
    viewAll12Langs: 'Cingak 12 basa ring Setélan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Timpal ibadah sarahina, degdeg miwah kaarah nyabran galah.',
    heroDesc:
      'Timpal digital anggén nyarengin ibadah sarahina—tahlil, Yasin, shalawat, doa, miwah pangéling galah sholat ring siki aplikasi.',
    prayerUpcomingPrefix: 'Nuju',
    prayerTomorrowSuffix: '(Bénjang)',
    prayerCountdownSuffix: 'malih',
    prayerLocalTimePrefix: 'Galah iriki',
    prayerChangeRegion: 'Gentos Kuta',
    continueReading: 'Lanturang Ngwacén',
    sectionReadingsTitle: 'Wacén & Fitur Utama',
    allReadings: 'Sami Wacén',
    close: 'Sineb',
    nextEventEyebrow: 'Parikrama Tahlil Salanturnyané',
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Sami Menu',
    masehiLabel: 'Maséhi',
    hijriLabel: 'Hijriah',
    locationSetupTitle: 'Atur Wewengkon Jadwal Sholat',
    locatingBtn: 'Ngrereh...',
    manualCityBtn: 'Pilih Kuta Manual',
    adzanBtn: 'Adzan',
    noHistoryTitle: 'Durung Wénten Riwayat Wacén',
    openReadingBtn: 'Bukak Wacén',
    myCommunityTitle: 'Komunitas Titiang',
    openCommunityBtn: 'Bukak Komunitas',
    exploreCommunityBtn: 'Cingak Komunitas',
    recentActivityTitle: 'Parikrama Anyar',
    startReadingActivityBtn: 'Ngawit Ngwacén',
    exitAppPrompt: 'Teken mawali apisan malih jagi medal',
    countdownHourWord: 'jam',
    countdownMinWord: 'menit',
    countdownSecWord: 'detik',
    countdownTowardsWord: 'nuju',
    countdownTimePrefix: 'Galah',
    qiblaLabel: 'Kompas Kiblat',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surat Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Dzikir & Doa',
      wirid: 'Wirid & Ratib',
      shalawat: 'Shalawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalénder',
    },
  },
  bacaan: {
    hubTitle: 'Wacén & Panduan',
    roleSelectTitle: 'Pilih Wacén & Panduan',
    bookmarksBtn: (c) => `Tetenger (${c})`,
    preferencesBtn: 'Setélan & Suara',
    playAudio: 'Setél Suara',
    pauseAudio: 'Rarian Suara',
    prevPart: 'Sadurungnyané',
    nextPart: 'Salanturnyané',
    qariHeading: 'Pilihan Qari Murottal',
  },
  ibadah: {
    subtitle: 'Jadwal sholat offline, adzan, kiblat, tasbih digital, panduan, zakat, waris & kalénder Hijriah.',
    manageAdzanBtn: 'Atur Pangéling & Adzan',
    openReadingShortcutTitle: 'Bukak Panduan Wacén & Dzikir',
  },
  menus: {
    modalTitle: 'Sami Menu NASHIRA',
    searchPlaceholder: 'Rereh menu (Al-Qur’an, Maulid, Zakat...)',
  },
  settings: {
    title: 'Setélan',
    rowPrayerTitle: 'Pangéling & Notifikasi Sholat',
    rowThemeTitle: 'Téma & Tampilan',
    rowReadingAudioTitle: 'Setélan Wacén & Suara',
    rowLanguageTitle: 'Basa Aplikasi',
    rowBackupTitle: 'Cadangan & Walikang Data',
    languageScreenTitle: 'Basa',
    rowAboutTitle: 'Indik NASHIRA',
    themeLight: 'Galang',
    themeDark: 'Peteng',
    prePrayer10mTitle: 'Pangéling 10 Menit Sadurung Sholat',
    wiridReminderTitle: 'Pangéling Wirid & Doa Semeng–Sanja',
  },
  notifications: {
    title: 'Notifikasi',
    clearActionBtn: 'Usap',
    wiridPagiTitle: 'Galah Wirid & Doa Semeng',
    wiridPetangTitle: 'Galah Wirid & Doa Sanja',
    prePrayerTitle: (prayerName, time) => `10 Menit Malih Galah ${prayerName} (${time})`,
  },
});

const BT_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Jabu',
    ibadah: 'Ibadah',
    komunitas: 'Punguan',
    akun: 'Profile',
    jadwal: 'Jadwal',
    bacaan: 'Sijahaon',
    petugas: 'Partugas',
    settings: 'Pangaturan',
    offlineFooter: 'Siap Offline · 12 Hata',
    back: 'Mulak',
    chooseLang: 'Pillit hata ni aplikasi',
    viewAll12Langs: 'Ida 12 hata di Pangaturan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Dongan ibadah ganup ari, sonang jala maraturan ganup tingki.',
    heroDesc:
      'Dongan digital laho mangurupi ibadah ganup ari—tahlil, Yasin, shalawat, tangiang, dohot parningotan tingki sholat di sada aplikasi.',
    prayerUpcomingPrefix: 'Jonok tu',
    prayerTomorrowSuffix: '(Marsogot)',
    prayerCountdownSuffix: 'nai',
    prayerLocalTimePrefix: 'Tingki dison',
    prayerChangeRegion: 'Ganti Huta',
    continueReading: 'Torushon Manjaha',
    sectionReadingsTitle: 'Sijahaon & Fitur Utama',
    allReadings: 'Sude Sijahaon',
    close: 'Tutup',
    nextEventEyebrow: 'Ulaon Tahlil Na Ro',
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Sude Menu',
    masehiLabel: 'Masehi',
    hijriLabel: 'Hijriah',
    locationSetupTitle: 'Atur Inganan Jadwal Sholat',
    locatingBtn: 'Mangalului...',
    manualCityBtn: 'Pillit Huta Manual',
    adzanBtn: 'Adzan',
    noHistoryTitle: 'Ndang Adong Dope Riwayat Manjaha',
    openReadingBtn: 'Bukka Sijahaon',
    myCommunityTitle: 'Punguanku',
    openCommunityBtn: 'Bukka Punguan',
    exploreCommunityBtn: 'Ida Punguan',
    recentActivityTitle: 'Ulaon Na Imbaru',
    startReadingActivityBtn: 'Pungka Manjaha',
    exitAppPrompt: 'Takan mulak sahali nai asa ruar',
    countdownHourWord: 'jom',
    countdownMinWord: 'minit',
    countdownSecWord: 'detik',
    countdownTowardsWord: 'jonok tu',
    countdownTimePrefix: 'Tingki',
    qiblaLabel: 'Kompas Kiblat',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surat Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Dzikir & Tangiang',
      wirid: 'Wirid & Ratib',
      shalawat: 'Shalawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalender',
    },
  },
  bacaan: {
    hubTitle: 'Sijahaon & Panduan',
    roleSelectTitle: 'Pillit Sijahaon & Panduan',
    bookmarksBtn: (c) => `Tanda (${c})`,
    preferencesBtn: 'Pangaturan & Soara',
    playAudio: 'Putar Soara',
    pauseAudio: 'So Soara',
    prevPart: 'Najoloan',
    nextPart: 'Na Ro',
    qariHeading: 'Pillitan Qari Murottal',
  },
  ibadah: {
    subtitle: 'Jadwal sholat offline, adzan, kiblat, tasbih digital, panduan, zakat, waris & kalender Hijriah.',
    manageAdzanBtn: 'Atur Parningotan & Adzan',
    openReadingShortcutTitle: 'Bukka Panduan Sijahaon & Dzikir',
  },
  menus: {
    modalTitle: 'Sude Menu NASHIRA',
    searchPlaceholder: 'Lului menu (Al-Qur’an, Maulid, Zakat...)',
  },
  settings: {
    title: 'Pangaturan',
    rowPrayerTitle: 'Parningotan & Notifikasi Sholat',
    rowThemeTitle: 'Tema & Rupa',
    rowReadingAudioTitle: 'Pangaturan Sijahaon & Soara',
    rowLanguageTitle: 'Hata ni Aplikasi',
    rowBackupTitle: 'Cadangan & Paulak Data',
    languageScreenTitle: 'Hata',
    rowAboutTitle: 'Taringot NASHIRA',
    themeLight: 'Tiur',
    themeDark: 'Holom',
    prePrayer10mTitle: 'Parningotan 10 Minit Andorang So Sholat',
    wiridReminderTitle: 'Parningotan Wirid & Tangiang Manogot–Bodari',
  },
  notifications: {
    title: 'Notifikasi',
    clearActionBtn: 'Sesa',
    wiridPagiTitle: 'Tingkina Wirid & Tangiang Manogot',
    wiridPetangTitle: 'Tingkina Wirid & Tangiang Bodari',
    prePrayerTitle: (prayerName, time) => `10 Minit Nai Tingki ${prayerName} (${time})`,
  },
});

const SA_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Bale',
    ibadah: 'Ibadah',
    komunitas: 'Komunitas',
    akun: 'Profile',
    jadwal: 'Jadwal',
    bacaan: 'Bacaan',
    petugas: 'Petugas',
    settings: 'Setelan',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Uleq',
    chooseLang: 'Piliq basa aplikasi',
    viewAll12Langs: 'Gitaq 12 basa leq Setelan →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Batur ibadah jelo-jelo, tenang kance terarah tiap waktu.',
    heroDesc:
      'Batur digital jari batur ibadah jelo-jelo—tahlil, Yasin, solawat, doa, kance penginget waktu sholat leq dalem sekeq aplikasi.',
    prayerUpcomingPrefix: 'Lalo tipaq',
    prayerTomorrowSuffix: '(Lemaq)',
    prayerCountdownSuffix: 'malik',
    prayerLocalTimePrefix: 'Waktu dait',
    prayerChangeRegion: 'Ganti Kote',
    continueReading: 'Terusang Maca',
    sectionReadingsTitle: 'Bacaan & Fitur Utama',
    allReadings: 'Selapuq Bacaan',
    close: 'Tutup',
    nextEventEyebrow: 'Acara Tahlil Selanjutne',
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Selapuq Menu',
    masehiLabel: 'Masehi',
    hijriLabel: 'Hijriah',
    locationSetupTitle: 'Atur Wilayah Jadwal Sholat',
    locatingBtn: 'Nyariq...',
    manualCityBtn: 'Piliq Kote Manual',
    adzanBtn: 'Azan',
    noHistoryTitle: 'Ndeqman Araq Riwayat Bacaan',
    openReadingBtn: 'Bukak Bacaan',
    myCommunityTitle: 'Komunitas Tiang',
    openCommunityBtn: 'Bukak Komunitas',
    exploreCommunityBtn: 'Gitaq Komunitas',
    recentActivityTitle: 'Aktivitas Terbaru',
    startReadingActivityBtn: 'Mulai Maca',
    exitAppPrompt: 'Teken uleq sekali malik jari sugaq',
    countdownHourWord: 'jam',
    countdownMinWord: 'menit',
    countdownSecWord: 'detik',
    countdownTowardsWord: 'tipaq',
    countdownTimePrefix: 'Waktu',
    qiblaLabel: 'Kompas Kiblat',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Surat Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Zikir & Doa',
      wirid: 'Wirid & Ratib',
      shalawat: 'Solawat',
      maulid: 'Maulid',
      zakat: 'Zakat',
      kalender: 'Kalender',
    },
  },
  bacaan: {
    hubTitle: 'Bacaan & Panduan',
    roleSelectTitle: 'Piliq Bacaan & Panduan',
    bookmarksBtn: (c) => `Tanda (${c})`,
    preferencesBtn: 'Setelan & Suara',
    playAudio: 'Putar Suara',
    pauseAudio: 'Jeda Suara',
    prevPart: 'Sebelunne',
    nextPart: 'Selanjutne',
    qariHeading: 'Pilihan Qari Murottal',
  },
  ibadah: {
    subtitle: 'Jadwal sholat offline, azan, kiblat, tasbih digital, panduan, zakat, waris & kalender Hijriah.',
    manageAdzanBtn: 'Atur Penginget & Azan',
    openReadingShortcutTitle: 'Bukak Panduan Bacaan & Zikir',
  },
  menus: {
    modalTitle: 'Selapuq Menu NASHIRA',
    searchPlaceholder: 'Cari menu (Al-Qur’an, Maulid, Zakat...)',
  },
  settings: {
    title: 'Setelan',
    rowPrayerTitle: 'Penginget & Notifikasi Sholat',
    rowThemeTitle: 'Tema & Tampilan',
    rowReadingAudioTitle: 'Setelan Bacaan & Suara',
    rowLanguageTitle: 'Basa Aplikasi',
    rowBackupTitle: 'Cadangan & Uleqang Data',
    languageScreenTitle: 'Basa',
    rowAboutTitle: 'Ngenain NASHIRA',
    themeLight: 'Terang',
    themeDark: 'Peteng',
    prePrayer10mTitle: 'Penginget 10 Menit Sebelun Sholat',
    wiridReminderTitle: 'Penginget Wirid & Doa Kelemak–Bian',
  },
  notifications: {
    title: 'Notifikasi',
    clearActionBtn: 'Hapus',
    wiridPagiTitle: 'Waktun Wirid & Doa Kelemak',
    wiridPetangTitle: 'Waktun Wirid & Doa Bian',
    prePrayerTitle: (prayerName, time) => `10 Menit Malik Waktu ${prayerName} (${time})`,
  },
});

const BU_STRINGS: AppStrings = mergeStrings({
  nav: {
    beranda: 'Bola',
    ibadah: 'Ibadah',
    komunitas: 'Komunitas',
    akun: 'Profile',
    jadwal: 'Jadduala',
    bacaan: 'Bacaang',
    petugas: 'Patugasa',
    settings: 'Atorang',
    offlineFooter: 'Siap Offline · 12 Basa',
    back: 'Lisu',
    chooseLang: 'Pilei basa aplikasi',
    viewAll12Langs: 'Itai 12 basa ri Atorang →',
  },
  beranda: {
    heroBadge: 'Your Islamic Companion',
    greeting: 'Assalamu’alaikum,',
    heroSubtitle: 'Sellao ibadah esso-esso, tennang sibawa tujuang tungke’ wettu.',
    heroDesc:
      'Sellao digital untu’ maccappai ibadah esso-esso—tahlil, Yasin, salawa’, doang, sibawa pappainge’ wettu sempajang ri seddi aplikasi.',
    prayerUpcomingPrefix: 'Macawe’',
    prayerTomorrowSuffix: '(Baja)',
    prayerCountdownSuffix: 'pa',
    prayerLocalTimePrefix: 'Wettu onroang',
    prayerChangeRegion: 'Palle’ Kuta',
    continueReading: 'Patteru’i Mabaca',
    sectionReadingsTitle: 'Bacaang & Fitur Utama',
    allReadings: 'Sininna Bacaang',
    cardShalawatTitle: 'Salawa’',
    close: 'Tutupu',
    nextEventEyebrow: 'Acara Tahlil Makkunraie',
    menuUtamaTitle: 'Menu Utama',
    allMenusBtn: 'Sininna Menu',
    masehiLabel: 'Masehi',
    hijriLabel: 'Hijriah',
    locationSetupTitle: 'Ator Onroang Jadduala Sempajang',
    locatingBtn: 'Massappa...',
    manualCityBtn: 'Pilei Kuta Manual',
    adzanBtn: 'Azan',
    noHistoryTitle: 'De’pa Gaga Riwayat Mabaca',
    openReadingBtn: 'Bukka’ Bacaang',
    myCommunityTitle: 'Komunitas-ku',
    openCommunityBtn: 'Bukka’ Komunitas',
    exploreCommunityBtn: 'Itai Komunitas',
    recentActivityTitle: 'Kagiatan Kaminang Baru',
    startReadingActivityBtn: 'Mula Mabaca',
    exitAppPrompt: 'Takkang lisu sisengpa untu’ massu',
    countdownHourWord: 'jang',
    countdownMinWord: 'menni’',
    countdownSecWord: 'detti’',
    countdownTowardsWord: 'macawe’',
    countdownTimePrefix: 'Wettu',
    qiblaLabel: 'Kompas Kiblat',
    menuTiles: {
      quran: 'Al-Qur’an',
      yasin: 'Sure’ Yasin',
      tahlil: 'Tahlil',
      dzikirDoa: 'Zikir & Doang',
      wirid: 'Wirid & Ratib',
      shalawat: 'Salawa’',
      maulid: 'Maulid',
      zakat: 'Sakka’',
      kalender: 'Kalender',
    },
  },
  bacaan: {
    hubTitle: 'Bacaang & Panduang',
    roleSelectTitle: 'Pilei Bacaang & Panduang',
    bookmarksBtn: (c) => `Tanra (${c})`,
    preferencesBtn: 'Atorang & Sadda',
    playAudio: 'Putar Sadda',
    pauseAudio: 'Pappesau Sadda',
    prevPart: 'Riyolo',
    nextPart: 'Makkunraie',
    qariHeading: 'Pileang Qari Murottal',
  },
  ibadah: {
    subtitle: 'Jadduala sempajang offline, azan, kiblat, tasbih digital, panduang, sakka’, waris & kalender Hijriah.',
    manageAdzanBtn: 'Ator Pappainge’ & Azan',
    openReadingShortcutTitle: 'Bukka’ Panduang Bacaang & Zikir',
  },
  menus: {
    modalTitle: 'Sininna Menu NASHIRA',
    searchPlaceholder: 'Sappa menu (Al-Qur’an, Maulid, Sakka’...)',
  },
  settings: {
    title: 'Atorang',
    rowPrayerTitle: 'Pappainge’ & Notifikasi Sempajang',
    rowThemeTitle: 'Tema & Tampilang',
    rowReadingAudioTitle: 'Atorang Bacaang & Sadda',
    rowLanguageTitle: 'Basa Aplikasi',
    rowBackupTitle: 'Cadangang & Palesu Data',
    languageScreenTitle: 'Basa',
    rowAboutTitle: 'Pasal NASHIRA',
    themeLight: 'Matappa’',
    themeDark: 'Mapettang',
    prePrayer10mTitle: 'Pappainge’ 10 Menni’ Riyolo Sempajang',
    wiridReminderTitle: 'Pappainge’ Wirid & Doang Ele–Araweng',
  },
  notifications: {
    title: 'Notifikasi',
    clearActionBtn: 'Paddang',
    wiridPagiTitle: 'Wettunna Wirid & Doang Ele',
    wiridPetangTitle: 'Wettunna Wirid & Doang Araweng',
    prePrayerTitle: (prayerName, time) => `10 Menni’pa Wettu ${prayerName} (${time})`,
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
