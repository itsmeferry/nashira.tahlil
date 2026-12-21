import type { AppLanguageCode } from './languages';

export interface LocalizedExtensions {
  header: {
    qiblaTitle: string;
    searchAyah: string;
    quranSettings: string;
    lightModeTitle: string;
    darkModeTitle: string;
  };
  homeCards: {
    titipDoaTitle: string;
    doakanBtn: string;
    dailyInsightTitle: string;
    shareAria: string;
    copiedShare: string;
    hambaAllah: string;
  };
  quran: {
    directorySubtitle: string;
    continueReadingBanner: string;
    ayahWord: string;
    ofWord: string;
    featuredTitle: string;
    tabSurah: string;
    tabJuz: string;
    tabJuzAmma: string;
    sortAZ: string;
    reverseBtn: string;
    searchPlaceholder: string;
    allJuzOption: string;
    juzPrefix: string;
    settingsModalTitle: string;
    closeSettings: string;
    darkModeLabel: string;
    activeLabel: string;
    inactiveLabel: string;
    arabicFontSize: string;
    surahVirtues: Record<number, string>;
  };
  prayerRoom: {
    tabPrayerRoom: string;
    tabMajelisRoom: string;
    filterAll: string;
    filterMine: string;
    fabLabel: string;
    modalTitle: string;
    quotaRemaining: (rem: number, max: number) => string;
    quotaUnlimited: string;
    quotaExhaustedBanner: string;
    quotaExhaustedBtn: string;
    chooseCategory: string;
    ahliKuburSyncTitle: string;
    ahliKuburEmpty: string;
    prayerMessageLabel: string;
    anonymousTitle: string;
    anonymousDesc: string;
    submitBtn: string;
    submittingBtn: string;
    postedToast: string;
    aamiinBtn: string;
    shareBtn: string;
    reportBtn: string;
    deleteBtn: string;
    repliesTitle: string;
    repliesEmpty: string;
    replyPlaceholder: string;
    emptyTitle: string;
    emptyMineTitle: string;
    emptyDesc: string;
    signInToPost: string;
    signInToAmen: string;
    signInToReport: string;
    shareCopied: string;
    deletedToast: string;
    catLabels: Record<'al-fatihah' | 'kesembuhan' | 'keselamatan' | 'hajat' | 'lainnya', string>;
    reportTitle: string;
    reportNotePlaceholder: string;
    reportSubmit: string;
    reportReasons: Record<'spam' | 'promosi' | 'tidak-pantas' | 'lainnya', string>;
    deceasedBadgePrefix: string;
    quickReplies: ReadonlyArray<string>;
    paginationPrev: string;
    paginationNext: string;
    paginationLabel: (page: number, total: number) => string;
    reactionLabels: Record<
      | 'aamiin'
      | 'doa'
      | 'berkah'
      | 'syukur'
      | 'masyaallah'
      | 'alfatihah'
      | 'dzikir'
      | 'mantap'
      | 'semangat'
      | 'haru',
      string
    >;
  };
  calendar: {
    todayBtn: string;
    settingsBtn: string;
    methodNu: string;
    methodUmm: string;
    numeralLatin: string;
    numeralArabic: string;
    correctionLabel: string;
    holidaysTitle: string;
    addAgendaBtn: string;
  };
  profileQuick: {
    title: string;
    manageProfile: string;
    language: string;
    themeDisplay: string;
    quietMode: string;
    signOut: string;
    signIn: string;
  };
}

const ID_EXT: LocalizedExtensions = {
  header: {
    qiblaTitle: 'Kompas Kiblat',
    searchAyah: 'Cari Ayat',
    quranSettings: 'Pengaturan',
    lightModeTitle: 'Mode Terang',
    darkModeTitle: 'Mode Gelap',
  },
  homeCards: {
    titipDoaTitle: 'Titip Doa',
    doakanBtn: 'Doakan',
    dailyInsightTitle: 'Insight Islami Harian',
    shareAria: 'Bagikan insight harian',
    copiedShare: 'Kutipan disalin ke clipboard',
    hambaAllah: 'Hamba Allah',
  },
  quran: {
    directorySubtitle:
      '114 surah · Terjemah {lang}, Tafsir Wajiz & Tahlili, Halaman Juz, serta murottal Qari pilihan.',
    continueReadingBanner: 'Lanjutkan Bacaan Al-Qur’an',
    ayahWord: 'Ayat',
    ofWord: 'dari',
    featuredTitle: 'Surat Pilihan Harian & Majelis',
    tabSurah: 'Surah',
    tabJuz: 'Juz (30)',
    tabJuzAmma: 'Juz Amma',
    sortAZ: 'A–Z',
    reverseBtn: 'Balik',
    searchPlaceholder: 'Cari surah (contoh: Al-Kahfi, Al-Mulk, 67)...',
    allJuzOption: 'Semua 30 Juz (114 Surah)',
    juzPrefix: 'Juz',
    settingsModalTitle: 'Pengaturan Tampilan & Qari Al-Qur’an',
    closeSettings: 'Tutup pengaturan',
    darkModeLabel: 'Mode Gelap (Dark Mode)',
    activeLabel: 'Aktif',
    inactiveLabel: 'Nonaktif',
    arabicFontSize: 'Ukuran Huruf Arab',
    surahVirtues: {
      18: 'Cahaya di antara dua Jumat · sunnah dibaca hari Jumat',
      55: 'Pengantin Al-Qur’an · pengingat syukur atas nikmat Allah',
      56: 'Surat kelapangan rezeki · dibaca sore / malam hari',
      67: 'Pelindung dari siksa kubur · dibaca sebelum tidur',
      44: 'Permata malam penuh berkah · penyejuk hati & ampunan',
      31: 'Nasihat emas orang tua kepada anak & syukur kehidupan',
      12: 'Kisah terbaik penuh kesabaran, harapan & kelapangan',
      19: 'Kelembutan kasih Allah, doa keluarga & keajaiban iman',
      94: 'Ketenangan jiwa & kelapangan hati di setiap kesulitan',
    },
  },
  prayerRoom: {
    tabPrayerRoom: 'Ruang Doa',
    tabMajelisRoom: 'Ruang Majelis',
    filterAll: 'Semua',
    filterMine: 'Doa Saya',
    fabLabel: 'Titip Doa',
    modalTitle: 'Titip Doa',
    quotaRemaining: (rem, max) => `Kuota harian: sisa ${rem}/${max} · Tanpa tautan atau nomor HP`,
    quotaUnlimited: 'Akses penguji developer (@itsmefsw) · Kuota harian tanpa batas',
    quotaExhaustedBanner:
      'Kuota 3 doa hari ini sudah terpakai. Kuota reset otomatis pukul 00.00 WIB.',
    quotaExhaustedBtn: 'Kuota Hari Ini Habis',
    chooseCategory: 'Pilih Kategori',
    ahliKuburSyncTitle: 'Sinkron dari Menu Ahli Kubur',
    ahliKuburEmpty:
      'Belum ada nama tersimpan di menu Ahli Kubur. Anda dapat mengetik nama langsung di kolom doa.',
    prayerMessageLabel: 'Isi Doa',
    anonymousTitle: 'Kirim sebagai Anonim (Hamba Allah)',
    anonymousDesc: 'Nama & foto Anda disembunyikan di feed.',
    submitBtn: 'Kirim Doa',
    submittingBtn: 'Mengirim...',
    postedToast: 'Doa berhasil dititipkan',
    aamiinBtn: 'Aamiin',
    shareBtn: 'Bagikan',
    reportBtn: 'Laporkan',
    deleteBtn: 'Hapus',
    repliesTitle: 'Balasan & Doa',
    repliesEmpty: 'Belum ada balasan. Kirimkan ucapan Aamiin atau doa terbaik di bawah.',
    replyPlaceholder: 'Tulis Aamiin atau doa singkat...',
    emptyTitle: 'Belum Ada Titipan Doa',
    emptyMineTitle: 'Belum Ada Doa Anda',
    emptyDesc:
      'Jadilah yang pertama menitipkan doa kebaikan untuk diaminkan bersama jamaah lainnya. Ketuk tombol Titip Doa di kanan bawah.',
    signInToPost: 'Silakan masuk akun terlebih dahulu untuk menitipkan doa.',
    signInToAmen: 'Masuk akun untuk mengaminkan doa.',
    signInToReport: 'Masuk akun untuk melaporkan.',
    shareCopied: 'Teks doa disalin ke clipboard',
    deletedToast: 'Doa berhasil dihapus',
    catLabels: {
      'al-fatihah': 'Al-Fatihah',
      kesembuhan: 'Kesembuhan',
      keselamatan: 'Keselamatan',
      hajat: 'Hajat',
      lainnya: 'Lainnya',
    },
    reportTitle: 'Laporkan Doa',
    reportNotePlaceholder: 'Catatan tambahan (opsional)...',
    reportSubmit: 'Kirim Laporan',
    reportReasons: {
      spam: 'Spam',
      promosi: 'Promosi / Jualan',
      'tidak-pantas': 'Tidak Pantas',
      lainnya: 'Lainnya',
    },
    deceasedBadgePrefix: 'Khususon',
    quickReplies: [
      'Aamiin ya Rabbal Alamin 🤲',
      'Al-Fatihah dikirim',
      'Semoga lekas sembuh',
      'Semoga dipermudah & berkah',
      'InsyaAllah mustajab',
    ],
    paginationPrev: 'Sebelumnya',
    paginationNext: 'Selanjutnya',
    paginationLabel: (page, total) => `Hal ${page} / ${total}`,
    reactionLabels: {
      aamiin: 'Aamiin',
      doa: 'Doa',
      berkah: 'Berkah',
      syukur: 'Syukur',
      masyaallah: 'Masya Allah',
      alfatihah: 'Al-Fatihah',
      dzikir: 'Dzikir',
      mantap: 'Mantap',
      semangat: 'Semangat',
      haru: 'Turut Berduka',
    },
  },
  calendar: {
    todayBtn: 'Hari Ini',
    settingsBtn: 'Pengaturan',
    methodNu: 'NU / Kemenag',
    methodUmm: 'Umm al-Qura',
    numeralLatin: 'Latin (1, 2, 3)',
    numeralArabic: 'Arab (١, ٢, ٣)',
    correctionLabel: 'Koreksi Manual',
    holidaysTitle: 'Keterangan Libur & Momen',
    addAgendaBtn: '+ Tambah',
  },
  profileQuick: {
    title: 'Profil',
    manageProfile: 'Kelola Profil',
    language: 'Bahasa',
    themeDisplay: 'Tema & Mode Tampilan',
    quietMode: 'Mode Tenang',
    signOut: 'Keluar',
    signIn: 'Masuk',
  },
};

const EN_EXT: LocalizedExtensions = {
  header: {
    qiblaTitle: 'Qibla Compass',
    searchAyah: 'Find Verse',
    quranSettings: 'Settings',
    lightModeTitle: 'Light Mode',
    darkModeTitle: 'Dark Mode',
  },
  homeCards: {
    titipDoaTitle: 'Prayer Circle',
    doakanBtn: 'Pray',
    dailyInsightTitle: 'Daily Islamic Insight',
    shareAria: 'Share daily insight',
    copiedShare: 'Quote copied to clipboard',
    hambaAllah: 'Servant of Allah',
  },
  quran: {
    directorySubtitle:
      '114 surahs · {lang} translation, Wajiz & Tahlili tafsir, Juz pages, and curated Qari audio.',
    continueReadingBanner: 'Continue Reading Al-Qur’an',
    ayahWord: 'Verse',
    ofWord: 'of',
    featuredTitle: 'Featured Daily & Gathering Surahs',
    tabSurah: 'Surah',
    tabJuz: 'Juz (30)',
    tabJuzAmma: 'Juz Amma',
    sortAZ: 'A–Z',
    reverseBtn: 'Reverse',
    searchPlaceholder: 'Search surah (e.g., Al-Kahf, Al-Mulk, 67)...',
    allJuzOption: 'All 30 Juz (114 Surahs)',
    juzPrefix: 'Juz',
    settingsModalTitle: 'Al-Qur’an Display & Qari Settings',
    closeSettings: 'Close settings',
    darkModeLabel: 'Dark Mode',
    activeLabel: 'On',
    inactiveLabel: 'Off',
    arabicFontSize: 'Arabic Font Size',
    surahVirtues: {
      18: 'Light between two Fridays · sunnah to recite on Friday',
      55: 'Bride of the Qur’an · reminder of gratitude for Allah’s blessings',
      56: 'Chapter of provision · recited in the evening or night',
      67: 'Protector in the grave · recited before sleep',
      44: 'Jewel of blessed nights · serenity of heart and forgiveness',
      31: 'Timeless parental wisdom and gratitude in life',
      12: 'The finest story of patience, hope, and ease',
      19: 'Mercy of Allah, family supplications, and miracles of faith',
      94: 'Peace of soul and relief amidst every hardship',
    },
  },
  prayerRoom: {
    tabPrayerRoom: 'Prayer Room',
    tabMajelisRoom: 'Majelis Room',
    filterAll: 'All',
    filterMine: 'My Prayers',
    fabLabel: 'Share Prayer',
    modalTitle: 'Share Prayer',
    quotaRemaining: (rem, max) => `Daily quota: ${rem}/${max} left · No links or phone numbers`,
    quotaUnlimited: 'Developer testing access (@itsmefsw) · Unlimited daily quota',
    quotaExhaustedBanner:
      'Today’s quota of 3 prayers has been used. It resets automatically at 00:00 WIB.',
    quotaExhaustedBtn: 'Daily Quota Reached',
    chooseCategory: 'Choose Category',
    ahliKuburSyncTitle: 'Sync from Ahli Kubur List',
    ahliKuburEmpty:
      'No names saved in Ahli Kubur yet. You can type the name directly below.',
    prayerMessageLabel: 'Prayer Message',
    anonymousTitle: 'Post anonymously (Servant of Allah)',
    anonymousDesc: 'Your name & photo stay hidden on the feed.',
    submitBtn: 'Post Prayer',
    submittingBtn: 'Posting...',
    postedToast: 'Prayer shared successfully',
    aamiinBtn: 'Aamiin',
    shareBtn: 'Share',
    reportBtn: 'Report',
    deleteBtn: 'Delete',
    repliesTitle: 'Prayer Replies',
    repliesEmpty: 'No replies yet. Send a kind Aamiin or prayer below.',
    replyPlaceholder: 'Write Aamiin or a short prayer...',
    emptyTitle: 'Prayer Room Is Quiet',
    emptyMineTitle: 'No Prayers Shared Yet',
    emptyDesc:
      'Be the first to share a sincere prayer for fellow members to say Aamiin. Tap Share Prayer below.',
    signInToPost: 'Please sign in first to share a prayer.',
    signInToAmen: 'Sign in to say Aamiin.',
    signInToReport: 'Sign in to report.',
    shareCopied: 'Prayer copied to clipboard',
    deletedToast: 'Prayer removed',
    catLabels: {
      'al-fatihah': 'Al-Fatihah',
      kesembuhan: 'Healing',
      keselamatan: 'Safety',
      hajat: 'Intention',
      lainnya: 'Others',
    },
    reportTitle: 'Report Prayer',
    reportNotePlaceholder: 'Optional note...',
    reportSubmit: 'Submit Report',
    reportReasons: {
      spam: 'Spam',
      promosi: 'Promotion / Ads',
      'tidak-pantas': 'Inappropriate',
      lainnya: 'Other',
    },
    deceasedBadgePrefix: 'For',
    quickReplies: [
      'Aamiin ya Rabbal Alamin 🤲',
      'Al-Fatihah sent',
      'Wishing a speedy recovery',
      'May it be eased & blessed',
      'InshaAllah answered',
    ],
    paginationPrev: 'Previous',
    paginationNext: 'Next',
    paginationLabel: (page, total) => `Page ${page} / ${total}`,
    reactionLabels: {
      aamiin: 'Aamiin',
      doa: 'Pray',
      berkah: 'Blessings',
      syukur: 'Grateful',
      masyaallah: 'MashaAllah',
      alfatihah: 'Al-Fatihah',
      dzikir: 'Dhikr',
      mantap: 'Great',
      semangat: 'Stay Strong',
      haru: 'Condolences',
    },
  },
  calendar: {
    todayBtn: 'Today',
    settingsBtn: 'Settings',
    methodNu: 'NU / Kemenag',
    methodUmm: 'Umm al-Qura',
    numeralLatin: 'Latin (1, 2, 3)',
    numeralArabic: 'Arabic (١, ٢, ٣)',
    correctionLabel: 'Manual Offset',
    holidaysTitle: 'Holidays & Moments',
    addAgendaBtn: '+ Add',
  },
  profileQuick: {
    title: 'Profile',
    manageProfile: 'Manage Profile',
    language: 'Language',
    themeDisplay: 'Theme & Display',
    quietMode: 'Quiet Mode',
    signOut: 'Sign Out',
    signIn: 'Sign In',
  },
};

function makeRegionalExt(patch: {
  header?: Partial<LocalizedExtensions['header']>;
  homeCards?: Partial<LocalizedExtensions['homeCards']>;
  quran?: Partial<Omit<LocalizedExtensions['quran'], 'surahVirtues'>>;
  prayerRoom?: Partial<Omit<LocalizedExtensions['prayerRoom'], 'catLabels' | 'reportReasons'>> & {
    catLabels?: Partial<LocalizedExtensions['prayerRoom']['catLabels']>;
    reportReasons?: Partial<LocalizedExtensions['prayerRoom']['reportReasons']>;
  };
  calendar?: Partial<LocalizedExtensions['calendar']>;
  profileQuick?: Partial<LocalizedExtensions['profileQuick']>;
}): LocalizedExtensions {
  return {
    header: { ...ID_EXT.header, ...patch.header },
    homeCards: { ...ID_EXT.homeCards, ...patch.homeCards },
    quran: {
      ...ID_EXT.quran,
      ...patch.quran,
      surahVirtues: ID_EXT.quran.surahVirtues,
    },
    prayerRoom: {
      ...ID_EXT.prayerRoom,
      ...patch.prayerRoom,
      catLabels: { ...ID_EXT.prayerRoom.catLabels, ...patch.prayerRoom?.catLabels },
      reportReasons: { ...ID_EXT.prayerRoom.reportReasons, ...patch.prayerRoom?.reportReasons },
    },
    calendar: { ...ID_EXT.calendar, ...patch.calendar },
    profileQuick: { ...ID_EXT.profileQuick, ...patch.profileQuick },
  };
}

export const LOCALE_EXTENSIONS: Record<AppLanguageCode, LocalizedExtensions> = {
  ID: ID_EXT,
  EN: EN_EXT,
  MS: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Cari Ayat', quranSettings: 'Tetapan', lightModeTitle: 'Mod Cerah', darkModeTitle: 'Mod Gelap' },
    homeCards: { titipDoaTitle: 'Titip Doa', doakanBtn: 'Doakan', dailyInsightTitle: 'Mutiara Islami Harian', shareAria: 'Kongsi mutiara harian', copiedShare: 'Petikan disalin', hambaAllah: 'Hamba Allah' },
    quran: { directorySubtitle: '114 surah · Terjemahan {lang}, Tafsir Wajiz & Tahlili, Halaman Juz & audio Qari.', continueReadingBanner: 'Sambung Bacaan Al-Qur’an', featuredTitle: 'Surah Pilihan Harian & Majlis', sortAZ: 'A–Z', reverseBtn: 'Songsang', searchPlaceholder: 'Cari surah (cth: Al-Kahfi, Al-Mulk)...', allJuzOption: 'Semua 30 Juz (114 Surah)', settingsModalTitle: 'Tetapan Paparan & Qari Al-Qur’an', closeSettings: 'Tutup tetapan', darkModeLabel: 'Mod Gelap', activeLabel: 'Aktif', inactiveLabel: 'Tidak Aktif', arabicFontSize: 'Saiz Tulisan Arab' },
    prayerRoom: { tabPrayerRoom: 'Ruang Doa', tabMajelisRoom: 'Ruang Majlis', filterAll: 'Semua', filterMine: 'Doa Saya', fabLabel: 'Titip Doa', modalTitle: 'Titip Doa', quotaExhaustedBtn: 'Kuota Hari Ini Habis', chooseCategory: 'Pilih Kategori', prayerMessageLabel: 'Isi Doa', anonymousTitle: 'Hantar secara Anonim (Hamba Allah)', submitBtn: 'Hantar Doa', submittingBtn: 'Menghantar...', postedToast: 'Doa berjaya dititipkan', shareBtn: 'Kongsi', reportBtn: 'Lapor', deleteBtn: 'Padam' },
    calendar: { todayBtn: 'Hari Ini', settingsBtn: 'Tetapan', correctionLabel: 'Pelarasan Manual', holidaysTitle: 'Cuti & Hari Penting', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Urus Profil', language: 'Bahasa', themeDisplay: 'Tema & Paparan', quietMode: 'Mod Senyap', signOut: 'Log Keluar', signIn: 'Log Masuk' },
  }),
  JV: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Golek Ayat', quranSettings: 'Setelan', lightModeTitle: 'Mode Padhang', darkModeTitle: 'Mode Peteng' },
    homeCards: { titipDoaTitle: 'Titip Donga', doakanBtn: 'Dongakake', dailyInsightTitle: 'Pitutur Islami Saben Dina', shareAria: 'Bagèkake pitutur dina iki', copiedShare: 'Pitutur wis disalin', hambaAllah: 'Kawulané Gusti' },
    quran: { directorySubtitle: '114 surat · Terjemahan {lang}, Tafsir Wajiz & Tahlili, Kaca Juz, lan murottal Qari.', continueReadingBanner: 'Teruske Maca Al-Qur’an', ayahWord: 'Ayat', ofWord: 'saka', featuredTitle: 'Surat Pilihan Padinan & Majelis', sortAZ: 'A–Z', reverseBtn: 'Walik', searchPlaceholder: 'Golek surat (contone: Al-Kahfi, Al-Mulk)...', allJuzOption: 'Kabeh 30 Juz (114 Surat)', settingsModalTitle: 'Setelan Tampilan & Qari Al-Qur’an', closeSettings: 'Tutup setelan', darkModeLabel: 'Mode Peteng', activeLabel: 'Aktif', inactiveLabel: 'Ora Aktif', arabicFontSize: 'Ukuran Huruf Arab' },
    prayerRoom: { tabPrayerRoom: 'Ruang Donga', tabMajelisRoom: 'Ruang Majelis', filterAll: 'Kabeh', filterMine: 'Dongaku', fabLabel: 'Titip Donga', modalTitle: 'Titip Donga', quotaRemaining: (rem, max) => `Jatah dina iki: kari ${rem}/${max} · Tanpa tautan/nomer HP`, quotaExhaustedBanner: 'Jatah 3 donga dina iki wis entèk. Jatah bakal bali manèh jam 00.00 WIB.', quotaExhaustedBtn: 'Jatah Dina Iki Entèk', chooseCategory: 'Pilih Kategori', ahliKuburSyncTitle: 'Jupuk saka Daftar Ahli Kubur', ahliKuburEmpty: 'Durung ana jeneng ing Ahli Kubur. Bisa diketik langsung ing ngisor.', prayerMessageLabel: 'Isi Donga', anonymousTitle: 'Kirim Anonim (Kawulané Gusti)', anonymousDesc: 'Jeneng & fotomu ora katon ing feed.', submitBtn: 'Kirim Donga', submittingBtn: 'Ngirim...', postedToast: 'Donga wis kasil dititipake', shareBtn: 'Bagèkake', reportBtn: 'Laporake', deleteBtn: 'Busak', repliesTitle: 'Wangsulan & Donga', replyPlaceholder: 'Tulis Aamiin utawa donga cekak...', emptyTitle: 'Durung Ana Titipan Donga', emptyMineTitle: 'Durung Ana Dongamu', catLabels: { 'al-fatihah': 'Al-Fatihah', kesembuhan: 'Waras', keselamatan: 'Slamet', hajat: 'Kepinginan', lainnya: 'Liyane' }, reportTitle: 'Laporake Donga', reportSubmit: 'Kirim Laporan', quickReplies: ['Aamiin ya Rabbal Alamin 🤲', 'Al-Fatihah dikirim', 'Mugi énggal waras', 'Mugi dipun gampilaken & berkah', 'InsyaAllah mustajab'], paginationPrev: 'Sadurungé', paginationNext: 'Sabanjuré', paginationLabel: (p, t) => `Hal ${p} / ${t}` },
    calendar: { todayBtn: 'Dina Iki', settingsBtn: 'Setelan', correctionLabel: 'Benerake Manual', holidaysTitle: 'Katrangan Prei & Wektu Wigati', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Atur Profil', language: 'Basa', themeDisplay: 'Tema & Tampilan', quietMode: 'Mode Anteng', signOut: 'Metu', signIn: 'Mlebu' },
  }),
  SU: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Milarian Ayat', quranSettings: 'Pangaturan', lightModeTitle: 'Mode Caang', darkModeTitle: 'Mode Poék' },
    homeCards: { titipDoaTitle: 'Titip Du’a', doakanBtn: 'Doakeun', dailyInsightTitle: 'Pepeling Islami Sapopoé', shareAria: 'Bagikeun pepeling poé ieu', copiedShare: 'Pepeling tos disalin', hambaAllah: 'Hamba Allah' },
    quran: { directorySubtitle: '114 surat · Tarjamah {lang}, Tafsir Wajiz & Tahlili, Kaca Juz, sarta audio Qari.', continueReadingBanner: 'Teraskeun Maca Al-Qur’an', ayahWord: 'Ayat', ofWord: 'tina', featuredTitle: 'Surat Pilihan Sapopoé & Majelis', reverseBtn: 'Balikkeun', searchPlaceholder: 'Milarian surat (contona: Al-Kahfi, Al-Mulk)...', allJuzOption: 'Sadaya 30 Juz (114 Surat)', settingsModalTitle: 'Pangaturan Tampilan & Qari Al-Qur’an', closeSettings: 'Tutup pangaturan', darkModeLabel: 'Mode Poék', activeLabel: 'Aktif', inactiveLabel: 'Pareum', arabicFontSize: 'Ukuran Aksara Arab' },
    prayerRoom: { tabPrayerRoom: 'Rohang Du’a', tabMajelisRoom: 'Rohang Majelis', filterAll: 'Sadaya', filterMine: 'Du’a Abdi', fabLabel: 'Titip Du’a', modalTitle: 'Titip Du’a', quotaRemaining: (rem, max) => `Jatah sapopoé: sésa ${rem}/${max} · Tanpa tautan/nomer HP`, quotaExhaustedBanner: 'Jatah 3 du’a dinten ieu parantos séép. Bakal reset tabuh 00.00 WIB.', quotaExhaustedBtn: 'Jatah Dinten Ieu Séép', chooseCategory: 'Pilih Kategori', ahliKuburSyncTitle: 'Candak tina Daftar Ahli Kubur', prayerMessageLabel: 'Eusi Du’a', anonymousTitle: 'Kirim Anonim (Hamba Allah)', anonymousDesc: 'Nami & poto anjeun disumputkeun.', submitBtn: 'Kirim Du’a', submittingBtn: 'Ngirim...', postedToast: 'Du’a parantos dititipkeun', shareBtn: 'Bagikeun', reportBtn: 'Laporkeun', deleteBtn: 'Hapus', repliesTitle: 'Waleran & Du’a', replyPlaceholder: 'Tulis Aamiin atawa du’a singget...', emptyTitle: 'Teu Acan Aya Titipan Du’a', emptyMineTitle: 'Teu Acan Aya Du’a Anjeun', catLabels: { 'al-fatihah': 'Al-Fatihah', kesembuhan: 'Cageur', keselamatan: 'Salamet', hajat: 'Maksud', lainnya: 'Séjénna' }, quickReplies: ['Aamiin ya Rabbal Alamin 🤲', 'Al-Fatihah dikirim', 'Mugia énggal damang', 'Mugia digampilkeun & berkah', 'InsyaAllah mustajab'], paginationPrev: 'Sateuacanna', paginationNext: 'Salajengna', paginationLabel: (p, t) => `Hal ${p} / ${t}` },
    calendar: { todayBtn: 'Dinten Ieu', settingsBtn: 'Pangaturan', correctionLabel: 'Koréksi Manual', holidaysTitle: 'Katerangan Libur & Momen', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Atur Profil', language: 'Basa', themeDisplay: 'Téma & Tampilan', quietMode: 'Mode Jempling', signOut: 'Kaluar', signIn: 'Lebet' },
  }),
  MA: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Sarè Ayat', quranSettings: 'Pangatoran', lightModeTitle: 'Mode Tèra’', darkModeTitle: 'Mode Petteng' },
    homeCards: { titipDoaTitle: 'Titip Du’a', doakanBtn: 'Du’aaghi', dailyInsightTitle: 'Pètodhu Islami Sabbhân Arè', shareAria: 'Bâgi pètodhu', copiedShare: 'Pètodhu èsalin' },
    quran: { continueReadingBanner: 'Terrosaghi Bâca’an Al-Qur’an', featuredTitle: 'Surat Pèlèyan Arèan & Majelis', reverseBtn: 'Bhâlik', allJuzOption: 'Sadâjâ 30 Juz (114 Surat)', settingsModalTitle: 'Pangatoran Tampilan & Qari', darkModeLabel: 'Mode Petteng', activeLabel: 'Aktif', inactiveLabel: 'Ta’ Aktif', arabicFontSize: 'Okoran Horop Arab' },
    prayerRoom: { tabPrayerRoom: 'Kamar Du’a', tabMajelisRoom: 'Kamar Majelis', filterAll: 'Sadâjâ', filterMine: 'Du’a Kaulâ', fabLabel: 'Titip Du’a', modalTitle: 'Titip Du’a', quotaExhaustedBtn: 'Kuota Arè Rèya Èntèk', chooseCategory: 'Pèlè Kategori', prayerMessageLabel: 'Èssè Du’a', submitBtn: 'Kèrèm Du’a', submittingBtn: 'Ngèrèm...', postedToast: 'Du’a ampon ètitipaghi', shareBtn: 'Bâgi', reportBtn: 'Lapor', deleteBtn: 'Hapus' },
    calendar: { todayBtn: 'Arè Rèya', settingsBtn: 'Pangatoran', holidaysTitle: 'Katerrangan Libur & Momen', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Ator Profil', language: 'Bhâsa', themeDisplay: 'Tèma & Tampilan', quietMode: 'Mode Tennang', signOut: 'Kalowar', signIn: 'Maso’' },
  }),
  MI: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Cari Ayat', quranSettings: 'Pangaturan', lightModeTitle: 'Mode Tarang', darkModeTitle: 'Mode Kalam' },
    homeCards: { titipDoaTitle: 'Titip Doa', doakanBtn: 'Doakan', dailyInsightTitle: 'Pituah Islami Sahari-hari', shareAria: 'Bagikan pituah', copiedShare: 'Pituah disalin' },
    quran: { continueReadingBanner: 'Lanjuikkan Bacoan Al-Qur’an', featuredTitle: 'Surek Pilihan Harian & Majelis', reverseBtn: 'Baliak', allJuzOption: 'Sado 30 Juz (114 Surek)', settingsModalTitle: 'Pangaturan Tampilan & Qari', darkModeLabel: 'Mode Kalam', activeLabel: 'Aktif', inactiveLabel: 'Mati', arabicFontSize: 'Ukuran Huruf Arab' },
    prayerRoom: { tabPrayerRoom: 'Ruang Doa', tabMajelisRoom: 'Ruang Majelis', filterAll: 'Sado', filterMine: 'Doa Ambo', fabLabel: 'Titip Doa', modalTitle: 'Titip Doa', quotaExhaustedBtn: 'Kuota Hari Ko Habih', chooseCategory: 'Piliah Kategori', prayerMessageLabel: 'Isi Doa', submitBtn: 'Kirim Doa', submittingBtn: 'Mangirim...', postedToast: 'Doa alah dititipkan', shareBtn: 'Bagikan', reportBtn: 'Laporkan', deleteBtn: 'Hapuih' },
    calendar: { todayBtn: 'Hari Ko', settingsBtn: 'Pangaturan', holidaysTitle: 'Katerangan Libur & Momen', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Atur Profil', language: 'Baso', themeDisplay: 'Tema & Tampilan', quietMode: 'Mode Tanang', signOut: 'Kalua', signIn: 'Masuak' },
  }),
  BJ: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Gagai Ayat', quranSettings: 'Pangaturan', lightModeTitle: 'Mode Tarang', darkModeTitle: 'Mode Kadap' },
    homeCards: { titipDoaTitle: 'Titip Dua', doakanBtn: 'Duakan', dailyInsightTitle: 'Papadah Islami Saban Hari', shareAria: 'Bagikan papadah', copiedShare: 'Papadah disalin' },
    quran: { continueReadingBanner: 'Tarusakan Mambaca Al-Qur’an', featuredTitle: 'Surah Pilihan Harian & Majelis', reverseBtn: 'Bulik', allJuzOption: 'Samunyaan 30 Juz (114 Surah)', settingsModalTitle: 'Pangaturan Tampilan & Qari', darkModeLabel: 'Mode Kadap', arabicFontSize: 'Ukuran Huruf Arab' },
    prayerRoom: { tabPrayerRoom: 'Ruang Dua', tabMajelisRoom: 'Ruang Majelis', filterAll: 'Samunyaan', filterMine: 'Dua Ulun', fabLabel: 'Titip Dua', modalTitle: 'Titip Dua', quotaExhaustedBtn: 'Kuota Hari Ini Habis', submitBtn: 'Kirim Dua', submittingBtn: 'Mangirim...', postedToast: 'Dua sudah dititipakan', shareBtn: 'Bagikan', reportBtn: 'Laporkan', deleteBtn: 'Hapus' },
    calendar: { todayBtn: 'Hari Ini', settingsBtn: 'Pangaturan', holidaysTitle: 'Katerangan Libur & Momen', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Atur Profil', language: 'Bahasa', themeDisplay: 'Tema & Tampilan', quietMode: 'Mode Tanang', signOut: 'Kaluar', signIn: 'Masuk' },
  }),
  BA: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Rereh Ayat', quranSettings: 'Pangaturan', lightModeTitle: 'Mode Galang', darkModeTitle: 'Mode Peteng' },
    homeCards: { titipDoaTitle: 'Titip Doa', doakanBtn: 'Doayang', dailyInsightTitle: 'Piteket Islami Sarahina', shareAria: 'Bagiyang piteket', copiedShare: 'Piteket sampun kasalin' },
    quran: { continueReadingBanner: 'Lanturang Ngwacén Al-Qur’an', featuredTitle: 'Surat Pilihan Sarahina & Majelis', reverseBtn: 'Walik', allJuzOption: 'Makasami 30 Juz (114 Surat)', settingsModalTitle: 'Pangaturan Tampilan & Qari', darkModeLabel: 'Mode Peteng', arabicFontSize: 'Ageng Aksara Arab' },
    prayerRoom: { tabPrayerRoom: 'Ruang Doa', tabMajelisRoom: 'Ruang Majelis', filterAll: 'Makasami', filterMine: 'Doa Titiang', fabLabel: 'Titip Doa', modalTitle: 'Titip Doa', quotaExhaustedBtn: 'Kuota Rahina Mangkin Telas', submitBtn: 'Kirim Doa', submittingBtn: 'Ngirim...', postedToast: 'Doa sampun katitipang', shareBtn: 'Bagiyang', reportBtn: 'Laporang', deleteBtn: 'Hapus' },
    calendar: { todayBtn: 'Rahina Mangkin', settingsBtn: 'Pangaturan', holidaysTitle: 'Katerangan Libur & Momen', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Atur Profil', language: 'Basa', themeDisplay: 'Téma & Tampilan', quietMode: 'Mode Sipeng', signOut: 'Medal', signIn: 'Ngranjing' },
  }),
  BT: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Lului Ayat', quranSettings: 'Pangaturan', lightModeTitle: 'Mode Tiur', darkModeTitle: 'Mode Golap' },
    homeCards: { titipDoaTitle: 'Titip Tangiang', doakanBtn: 'Tangianghon', dailyInsightTitle: 'Poda Islami Ganup Ari', shareAria: 'Bagihon poda', copiedShare: 'Poda disalin' },
    quran: { continueReadingBanner: 'Torushon Manjaha Al-Qur’an', featuredTitle: 'Surat Pilihan Ganup Ari', reverseBtn: 'Balik', allJuzOption: 'Sude 30 Juz (114 Surat)', settingsModalTitle: 'Pangaturan Tampilan & Qari', darkModeLabel: 'Mode Golap', arabicFontSize: 'Balgahon Huruf Arab' },
    prayerRoom: { tabPrayerRoom: 'Inganan Tangiang', tabMajelisRoom: 'Inganan Punguan', filterAll: 'Sude', filterMine: 'Tangianghu', fabLabel: 'Titip Tangiang', modalTitle: 'Titip Tangiang', quotaExhaustedBtn: 'Kuota Sadari On Nunga Habis', submitBtn: 'Tongos Tangiang', submittingBtn: 'Manongos...', postedToast: 'Tangiang nunga dititip', shareBtn: 'Bagihon', reportBtn: 'Laporhon', deleteBtn: 'Sesa' },
    calendar: { todayBtn: 'Sadari On', settingsBtn: 'Pangaturan', holidaysTitle: 'Paboaon Libur & Momen', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Atur Profil', language: 'Hata', themeDisplay: 'Tema & Tampilan', quietMode: 'Mode Hohom', signOut: 'Haruar', signIn: 'Bongot' },
  }),
  SA: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Boyak Ayat', quranSettings: 'Pangaturan', lightModeTitle: 'Mode Terang', darkModeTitle: 'Mode Peteng' },
    homeCards: { titipDoaTitle: 'Titip Doa', doakanBtn: 'Doang', dailyInsightTitle: 'Nasehat Islami Jelo-jelo', shareAria: 'Bagi nasehat', copiedShare: 'Nasehat tesalin' },
    quran: { continueReadingBanner: 'Terusang Maca Al-Qur’an', featuredTitle: 'Surat Pilihan Jelo-jelo & Majelis', reverseBtn: 'Balik', allJuzOption: 'Selapuq 30 Juz (114 Surat)', settingsModalTitle: 'Pangaturan Tampilan & Qari', darkModeLabel: 'Mode Peteng', arabicFontSize: 'Ukuran Huruf Arab' },
    prayerRoom: { tabPrayerRoom: 'Ruang Doa', tabMajelisRoom: 'Ruang Majelis', filterAll: 'Selapuq', filterMine: 'Doangku', fabLabel: 'Titip Doa', modalTitle: 'Titip Doa', quotaExhaustedBtn: 'Kuota Jelo Niki Abis', submitBtn: 'Kirim Doa', submittingBtn: 'Ngirim...', postedToast: 'Doa wah tetitipang', shareBtn: 'Bagi', reportBtn: 'Lapor', deleteBtn: 'Hapus' },
    calendar: { todayBtn: 'Jelo Niki', settingsBtn: 'Pangaturan', holidaysTitle: 'Keterangan Libur & Momen', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Atur Profil', language: 'Basa', themeDisplay: 'Tema & Tampilan', quietMode: 'Mode Tenang', signOut: 'Sugul', signIn: 'Tamaq' },
  }),
  BU: makeRegionalExt({
    header: { qiblaTitle: 'Kompas Kiblat', searchAyah: 'Sappa Ayat', quranSettings: 'Atorang', lightModeTitle: 'Mode Matappa’', darkModeTitle: 'Mode Mapettang' },
    homeCards: { titipDoaTitle: 'Titip Doang', doakanBtn: 'Doangngi', dailyInsightTitle: 'Pappangaja Islami Esso-esso', shareAria: 'Bagei pappangaja', copiedShare: 'Pappangaja risalin' },
    quran: { continueReadingBanner: 'Patteru’i Mabaca Al-Qur’an', featuredTitle: 'Surat Pilihan Esso-esso & Majelis', reverseBtn: 'Balik', allJuzOption: 'Sininna 30 Juz (114 Surat)', settingsModalTitle: 'Atorang Tampilang & Qari', darkModeLabel: 'Mode Mapettang', arabicFontSize: 'Batona Huruf Arab' },
    prayerRoom: { tabPrayerRoom: 'Onroang Doang', tabMajelisRoom: 'Onroang Majelis', filterAll: 'Sininna', filterMine: 'Doangku', fabLabel: 'Titip Doang', modalTitle: 'Titip Doang', quotaExhaustedBtn: 'Kuota Essoye Pura', submitBtn: 'Kiring Doang', submittingBtn: 'Mangiring...', postedToast: 'Doang pura rititip', shareBtn: 'Bagei', reportBtn: 'Lapor', deleteBtn: 'Paddang' },
    calendar: { todayBtn: 'Essoye', settingsBtn: 'Atorang', holidaysTitle: 'Katerangang Libur & Momen', addAgendaBtn: '+ Tambah' },
    profileQuick: { title: 'Profil', manageProfile: 'Ator Profil', language: 'Basa', themeDisplay: 'Tema & Tampilang', quietMode: 'Mode Tennang', signOut: 'Massu’', signIn: 'Muttama' },
  }),
};

export function getLocaleExt(code: AppLanguageCode): LocalizedExtensions {
  return LOCALE_EXTENSIONS[code] ?? ID_EXT;
}
