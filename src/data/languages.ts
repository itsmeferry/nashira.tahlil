export type AppLanguageCode =
  | 'ID'
  | 'EN'
  | 'MS'
  | 'JV'
  | 'SU'
  | 'MA'
  | 'MI'
  | 'BJ'
  | 'BA'
  | 'BT'
  | 'SA'
  | 'BU';

export type PrimaryLanguageCode = 'ID' | 'EN' | 'MS';

export interface LanguageOption {
  code: AppLanguageCode;
  name: string;
  group: 'primary' | 'regional';
}

export const OFFICIAL_TAGLINE = 'Your Islamic Companion' as const;

export const OFFICIAL_DESCRIPTION_LONG =
  'NASHIRA hadir sebagai pendamping ibadah harian yang tenang, modern, dan siap digunakan kapan saja—bahkan tanpa koneksi internet. Dirancang khusus untuk menemani rutinitas Muslim Nusantara, NASHIRA menyatukan Al-Qur’an 30 juz lengkap terjemah dan audio murottal, jadwal sholat Kemenag RI, kompas kiblat, dzikir dan doa pilihan, tasbih digital, hingga panduan Yasin, Tahlil, dan ruang kebersamaan umat dalam satu aplikasi yang ringan dan nyaman dipandang. Dengan 10 palet warna Material You dan personalisasi penuh, setiap momen ibadah terasa lebih dekat, terarah, dan penuh makna.' as const;

export const OFFICIAL_DESCRIPTION_SHORT =
  'Pendamping ibadah harian yang tenang, lengkap, dan siap menemani tanpa koneksi.' as const;

export const OFFICIAL_ONBOARDING_INTRO =
  'Atur tampilan awal sesuai selera Anda. Logo dan seluruh aksen aplikasi otomatis mengikuti tema pilihan.' as const;

export const APP_LANGUAGES: LanguageOption[] = [
  // INDONESIA & INTERNASIONAL (3 Bahasa Utama — Onboarding & Settings)
  { code: 'ID', name: 'Indonesia', group: 'primary' },
  { code: 'EN', name: 'English', group: 'primary' },
  { code: 'MS', name: 'Bahasa Melayu', group: 'primary' },

  // BAHASA DAERAH (Settings lengkap)
  { code: 'JV', name: 'Basa Jawa', group: 'regional' },
  { code: 'SU', name: 'Basa Sunda', group: 'regional' },
  { code: 'MA', name: 'Basa Madura', group: 'regional' },
  { code: 'MI', name: 'Baso Minangkabau', group: 'regional' },
  { code: 'BJ', name: 'Bahasa Banjar', group: 'regional' },
  { code: 'BA', name: 'Basa Bali', group: 'regional' },
  { code: 'BT', name: 'Hata Batak', group: 'regional' },
  { code: 'SA', name: 'Basa Sasak', group: 'regional' },
  { code: 'BU', name: 'Basa Ugi (Bugis)', group: 'regional' },
];

export const PRIMARY_LANGUAGES = APP_LANGUAGES.filter((l) => l.group === 'primary');
export const REGIONAL_LANGUAGES = APP_LANGUAGES.filter((l) => l.group === 'regional');

export interface OnboardingLocaleStrings {
  skip: string;
  stageLabel: (stage: 1 | 2 | 3) => string;
  splashTagline: string;
  splashShortDesc: string;
  splashLoading: string;
  enterHome: string;
  viewIntro: string;
  back: string;
  next: string;
  startApp: string;
  stage1Eyebrow: string;
  stage1Title: string;
  stage1Body: string;
  stage1Tip: string;
  stage2Eyebrow: string;
  stage2Title: string;
  stage2Body: string;
  stage3Eyebrow: string;
  stage3Title: string;
  stage3Body: string;
  stage3Tip: string;
}

const ONBOARDING_TRANSLATIONS: Record<AppLanguageCode, OnboardingLocaleStrings> = {
  ID: {
    skip: 'Lewati',
    stageLabel: (s) => `Pengenalan ${s} dari 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc: OFFICIAL_DESCRIPTION_SHORT,
    splashLoading: 'Menyiapkan pendamping ibadah Anda…',
    enterHome: 'Masuk Beranda',
    viewIntro: 'Lihat Pengenalan',
    back: 'Kembali',
    next: 'Lanjutkan',
    startApp: 'Mulai Gunakan NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Selamat Datang di NASHIRA',
    stage1Body: OFFICIAL_ONBOARDING_INTRO,
    stage1Tip:
      'Posisi bacaan Al-Qur’an & Tahlil, markah ayat, hitungan tasbih, dan cache bacaan tersimpan aman di perangkat Anda.',
    stage2Eyebrow: 'Ibadah Pribadi & Komunitas Opsional',
    stage2Title: 'Lengkap untuk Harian & Majelis',
    stage2Body:
      'Membaca Al-Qur’an 30 juz, dzikir pagi-petang, doa harian, jadwal sholat & kiblat, tasbih, Yasin & tahlil, plus mode komunitas opsional.',
    stage3Eyebrow: 'Online-First & Siap Luring',
    stage3Title: 'Nyaman Dibaca Kapan Saja',
    stage3Body:
      'Katalog bacaan online dengan cache lokal, ukuran huruf Arab & Latin fleksibel, 10 palet tema Material You, dan tanpa login wajib.',
    stage3Tip:
      'Bacaan yang sudah dibuka tetap tersimpan di cache perangkat sehingga mudah diakses kembali saat luring.',
  },
  EN: {
    skip: 'Skip',
    stageLabel: (s) => `Onboarding ${s} of 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Your daily Islamic companion in one app. Guiding every step, easing every devotion.',
    splashLoading: 'Preparing your Islamic companion…',
    enterHome: 'Go to Home',
    viewIntro: 'Explore Intro',
    back: 'Back',
    next: 'Continue',
    startApp: 'Start Using NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Welcome to NASHIRA',
    stage1Body:
      'Meet NASHIRA, a digital Islamic companion for daily devotion—offering 30-juz Al-Qur’an, prayer schedules & Qibla compass, daily dua & dhikr, digital tasbih, Yasin & tahlil, and optional community tools.',
    stage1Tip:
      'Your reading positions, bookmarks, tasbih count, and cached surahs are safely stored locally on your device.',
    stage2Eyebrow: 'Personal Worship & Optional Community',
    stage2Title: 'Designed for Daily Worship & Gatherings',
    stage2Body:
      'Personal Al-Qur’an, dhikr, dua, prayer times, Qibla compass, and tasbih come first, with Community Mode available whenever needed.',
    stage3Eyebrow: 'Online-First & Offline Cache',
    stage3Title: 'Tailored Reading Comfort',
    stage3Body:
      'Online catalog synced with local cache, adjustable Arabic & Latin text, 10 Material You palettes, and zero mandatory sign-in.',
    stage3Tip:
      'Previously opened readings stay cached locally for dependable offline access.',
  },
  MS: {
    skip: 'Langkau',
    stageLabel: (s) => `Pengenalan ${s} daripada 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Pendamping ibadah harian yang tenang, lengkap, dan siap menemani tanpa koneksi.',
    splashLoading: 'Menyediakan teman ibadah anda…',
    enterHome: 'Masuk Utama',
    viewIntro: 'Lihat Pengenalan',
    back: 'Kembali',
    next: 'Teruskan',
    startApp: 'Mula Gunakan NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Selamat Datang ke NASHIRA',
    stage1Body:
      'Kenali NASHIRA, teman ibadah Islami harian—merangkumi Al-Qur’an 30 juz, waktu solat & kompas kiblat, zikir, doa harian, tasbih digital, Yasin & tahlil, serta mod komuniti pilihan.',
    stage1Tip:
      'Kedudukan bacaan, penanda ayat, kiraan tasbih, dan cache surah disimpan selamat pada peranti anda.',
    stage2Eyebrow: 'Ibadah Peribadi & Komuniti Pilihan',
    stage2Title: 'Lengkap untuk Harian & Majlis',
    stage2Body:
      'Al-Qur’an, zikir, doa, waktu solat, kiblat, dan tasbih sebagai teras utama, bersama mod komuniti pilihan bila diperlukan.',
    stage3Eyebrow: 'Online-First & Cache Luar Talian',
    stage3Title: 'Bacaan yang Selesa untuk Anda',
    stage3Body:
      'Katalog dalam talian dengan cache peranti, pelarasan tulisan Arab & Latin, 9 tema Material You, tanpa log masuk wajib.',
    stage3Tip:
      'Bacaan yang telah dibuka kekal tersimpan dalam cache untuk capaian mudah ketika luar talian.',
  },
  JV: {
    skip: 'Liwati',
    stageLabel: (s) => `Tetepungan ${s} saka 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Kanca ibadah Islami saben dina ing sak aplikasi. Ngancani saben langkah, nggampangake saben amalan.',
    splashLoading: 'Nyiapake kanca ibadah panjenengan…',
    enterHome: 'Mlebu Ngarep',
    viewIntro: 'Delok Tetepungan',
    back: 'Bali',
    next: 'Terusake',
    startApp: 'Wiwiti Nggunakake NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Sugeng Rawuh ing NASHIRA',
    stage1Body:
      'Kenali NASHIRA, kanca ibadah Islami saben dina—isi Al-Qur’an 30 juz, jadwal sholat & kompas kiblat, dzikir, donga padinan, tasbih digital, Yasin & tahlil, sarta mode jamaah.',
    stage1Tip: 'Posisi maca, tetenger ayat, itungan tasbih, lan cache kesimpen aman ing piranti panjenengan.',
    stage2Eyebrow: 'Ibadah Pribadi & Jamaah Opsional',
    stage2Title: 'Pepak kanggo Padinan & Majelis',
    stage2Body: 'Al-Qur’an, dzikir, donga, wektu sholat, kiblat, lan tasbih utama, ditambah fitur jamaah yen perlu.',
    stage3Eyebrow: 'Online-First & Siap Offline',
    stage3Title: 'Kepenak Diwaca Kapan Wae',
    stage3Body: 'Ukuran huruf Arab & Latin bisa diatur, 9 tema Material You, lan ora perlu mlebu akun.',
    stage3Tip: 'Wacan sing wis tau dibukak tetep kesimpen ing cache supaya gampang diwaca offline.',
  },
  SU: {
    skip: 'Liwat',
    stageLabel: (s) => `Bubuka ${s} tina 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Réréncangan ibadah Islami sapopoé dina hiji aplikasi. Marengan unggal léngkah, ngagampangkeun unggal amalan.',
    splashLoading: 'Nyiapkeun réréncangan ibadah anjeun…',
    enterHome: 'Lebet ka Tepas',
    viewIntro: 'Tingali Bubuka',
    back: 'Balik',
    next: 'Teraskeun',
    startApp: 'Mimitian Nganggo NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Wilujeng Sumping di NASHIRA',
    stage1Body:
      'Wanohkeun NASHIRA, réréncangan ibadah sapopoé—Al-Qur’an 30 juz, jadwal solat & kompas kiblat, dzikir, doa sapopoé, tasbih digital, Yasin & tahlil, tur mode komunitas.',
    stage1Tip: 'Posisi maca, tetengger ayat, itungan tasbih, jeung cache disimpen aman dina parangkat anjeun.',
    stage2Eyebrow: 'Ibadah Pribadi & Komunitas Opsional',
    stage2Title: 'Lengkep pikeun Sapopoé & Majelis',
    stage2Body: 'Al-Qur’an, dzikir, doa, waktu solat, kiblat, sareng tasbih utama, ditambah mode majelis iraha waé.',
    stage3Eyebrow: 'Online-First & Siap Offline',
    stage3Title: 'Genah Dibaca Iraha Waé',
    stage3Body: 'Ukuran aksara Arab & Latin tiasa disaluyukeun, 9 téma Material You, tanpa login wajib.',
    stage3Tip: 'Bacaan anu parantos dibuka tetep aya dina cache supados gampang diaksés nalika offline.',
  },
  MA: {
    skip: 'Kalèbât',
    stageLabel: (s) => `Pangenalan ${s} dâri 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Kanca ibâdâ Islami sabbhân arè dhalem sèttong aplikasi. Ngancani sabbhân langkah, maghâmpang sabbhân amalan.',
    splashLoading: 'Nyiyapaghi kanca ibâdâ sampeyan…',
    enterHome: 'Maso’ ka Adha’',
    viewIntro: 'Oladhi Pangenalan',
    back: 'Abâli',
    next: 'Terrosaghi',
    startApp: 'Molaè Aghunaaghi NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Salamat Dâteng è NASHIRA',
    stage1Body:
      'Kenali NASHIRA, kanca ibâdâ sabbhân arè—Al-Qur’an 30 juz, jadwal sholat & kompas kiblat, dzikir, du’a, tasbih digital, Yasin & tahlil, sareng mode komunitas.',
    stage1Tip: 'Posisi bâca’an, tetengger ayat, ètongan tasbih, sareng cache tasèmpen aman è perangkat.',
    stage2Eyebrow: 'Ibâdâ Pribadi & Komunitas',
    stage2Title: 'Lengkep kaangghuy Arèan & Majelis',
    stage2Body: 'Al-Qur’an, dzikir, du’a, bhâkto sholat, kiblat, sareng tasbih otama dhalem sèttong aplikasi.',
    stage3Eyebrow: 'Online-First & Siap Luring',
    stage3Title: 'Nyaman Èbâca Bilâ Bhâi',
    stage3Body: 'Okoran horop Arab & Latin bisa èator, 9 tèma Material You, bân ta’ parlo login.',
    stage3Tip: 'Bâca’an sè la èbukka’ pagghun tasèmpen è cache kaangghuy èaksès bâkto luring.',
  },
  MI: {
    skip: 'Lawaik',
    stageLabel: (s) => `Pangenalan ${s} dari 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Kawan ibadah Islami sahari-hari dalam ciek aplikasi. Manamani satiok langkah, mamudahkan satiok amalan.',
    splashLoading: 'Manyiapkan kawan ibadah sanak…',
    enterHome: 'Masuak Utamo',
    viewIntro: 'Liek Pangenalan',
    back: 'Kambali',
    next: 'Lanjuikkan',
    startApp: 'Mulai Mamakai NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Salamaik Datang di NASHIRA',
    stage1Body:
      'Kanali NASHIRA, kawan ibadah sahari-hari—Al-Qur’an 30 juz, jadwal sholat & kompas kiblat, zikir, doa harian, tasbih digital, Yasin & tahlil, sarato mode komunitas.',
    stage1Tip: 'Posisi mambaco, panando ayat, hituangan tasbih, jo cache tasimpan aman di parangkek.',
    stage2Eyebrow: 'Ibadah Pribadi & Komunitas',
    stage2Title: 'Langkok untuak Harian & Majelis',
    stage2Body: 'Al-Qur’an, zikir, doa, wakatu sholat, kiblat, sarato tasbih dalam ciek wadah nan rapi.',
    stage3Eyebrow: 'Online-First & Siap Offline',
    stage3Title: 'Lamak Dibaco Bilo Sajo',
    stage3Body: 'Ukuran huruf Arab & Latin dapek diatur, 10 warna tema, jo indak paralu login wajib.',
    stage3Tip: 'Bacoan nan alah dibukak tatap tasimpan di cache untuak diakses katiko offline.',
  },
  BJ: {
    skip: 'Liwati',
    stageLabel: (s) => `Pangenalan ${s} matan 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Kawal ibadah Islami saban hari dalam satu aplikasi. Mangawani saban langkah, manyamanakan saban amalan.',
    splashLoading: 'Manyiapakan kawal ibadah pian…',
    enterHome: 'Masuk ka Muka',
    viewIntro: 'Itihi Pangenalan',
    back: 'Bulik',
    next: 'Tarusakan',
    startApp: 'Mulai Mamakai NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Salamat Datang di NASHIRA',
    stage1Body:
      'Kanali NASHIRA, kawal ibadah saban hari—Al-Qur’an 30 juz, jadwal sambahyang & kompas kiblat, zikir, dua harian, tasbih digital, Yasin & tahlil, lawan mode komunitas.',
    stage1Tip: 'Posisi mambaca, tanda ayat, hitungan tasbih, lawan cache tasimpan aman di HP pian.',
    stage2Eyebrow: 'Ibadah Pribadi & Komunitas',
    stage2Title: 'Langkap gasan Harian & Majelis',
    stage2Body: 'Al-Qur’an, zikir, dua, waktu sambahyang, kiblat, lawan tasbih dalam satu aplikasi.',
    stage3Eyebrow: 'Online-First & Siap Offline',
    stage3Title: 'Nyaman Dibaca Pabila Haja',
    stage3Body: 'Ukuran huruf Arab & Latin kawa diatur, 9 tema Material You, wan kada wajib login.',
    stage3Tip: 'Bacaan nang sudah dibuka tatap tasimpan di cache supaya mudah dibuka pas offline.',
  },
  BA: {
    skip: 'Liwatin',
    stageLabel: (s) => `Pangenalan ${s} saking 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Timpal ibadah Islami sarahina ring siki aplikasi. Nyarengin nyabran tindak, ngawantu nyabran amalan.',
    splashLoading: 'Nyediaang timpal ibadah ragané…',
    enterHome: 'Ngranjing ka Umah',
    viewIntro: 'Cingak Pangenalan',
    back: 'Mawali',
    next: 'Lanturang',
    startApp: 'Ngawit Nganggén NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Rahajeng Rauh ring NASHIRA',
    stage1Body:
      'Uningin NASHIRA, timpal ibadah sarahina—Al-Qur’an 30 juz, jadwal sholat & kompas kiblat, dzikir, doa, tasbih digital, Yasin & tahlil, miwah mode komunitas.',
    stage1Tip: 'Genah ngwacén, tetenger ayat, itungan tasbih, lan cache kasimpen becik ring piranti.',
    stage2Eyebrow: 'Ibadah Pribadi & Komunitas',
    stage2Title: 'Jangkep anggén Sarahina & Majelis',
    stage2Body: 'Al-Qur’an, dzikir, doa, galah sholat, kiblat, miwah tasbih ring siki aplikasi.',
    stage3Eyebrow: 'Online-First & Siap Offline',
    stage3Title: 'Becik Kawacén Sapunapi Mantén',
    stage3Body: 'Ageng aksara Arab & Latin prasida kaatur, 9 téma warna, tanpa login wajib.',
    stage3Tip: 'Wacén sané sampun kabuka tetep kasimpen ring cache mangda dangan kawacén offline.',
  },
  BT: {
    skip: 'Bolus',
    stageLabel: (s) => `Patandahon ${s} sian 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Dongan ibadah Islami ganup ari di sada aplikasi. Mangdongani ganup langka, pamurahon ganup ulaon.',
    splashLoading: 'Paradehon dongan ibadahmu…',
    enterHome: 'Bongot tu Jabu',
    viewIntro: 'Ida Patandahon',
    back: 'Mulak',
    next: 'Torushon',
    startApp: 'Pungka Mamangke NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Horas di NASHIRA',
    stage1Body:
      'Tanda ma NASHIRA, dongan ibadah ganup ari—Al-Qur’an 30 juz, jadwal sholat & kompas kiblat, dzikir, tangiang, tasbih digital, Yasin & tahlil, dohot mode komunitas.',
    stage1Tip: 'Inganan manjaha, tanda ayat, bilangan tasbih, dohot cache tarsimpan denggan di HP.',
    stage2Eyebrow: 'Ibadah Pribadi & Komunitas',
    stage2Title: 'Gok tu Ganup Ari & Punguan',
    stage2Body: 'Al-Qur’an, dzikir, tangiang, tingki sholat, kiblat, dohot tasbih di sada aplikasi.',
    stage3Eyebrow: 'Online-First & Siap Offline',
    stage3Title: 'Sonang Dijaha Andigan Pe',
    stage3Body: 'Balgahon huruf Arab & Latin boi diatur, 9 tema warna, jala ndang ingkon login.',
    stage3Tip: 'Sijahaon naung dibuka hot tarsimpan di cache asa mura dijaha tingki offline.',
  },
  SA: {
    skip: 'Liwat',
    stageLabel: (s) => `Pangenalan ${s} leman 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Batur ibadah Islami jelo-jelo leq dalem sekeq aplikasi. Baturang tiap langkah, gampangang tiap amalan.',
    splashLoading: 'Nyediaang batur ibadah side…',
    enterHome: 'Tamaq Bale',
    viewIntro: 'Gitaq Pangenalan',
    back: 'Uleq',
    next: 'Terusang',
    startApp: 'Mulai Nganggoq NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Selamat Datang leq NASHIRA',
    stage1Body:
      'Kenali NASHIRA, batur ibadah jelo-jelo—Al-Qur’an 30 juz, jadwal sholat & kompas kiblat, zikir, doa jelo-jelo, tasbih digital, Yasin & tahlil, kance mode komunitas.',
    stage1Tip: 'Posisi maca, tanda ayat, itungan tasbih, kance cache tesimpen aman leq HP.',
    stage2Eyebrow: 'Ibadah Pribadi & Komunitas',
    stage2Title: 'Lengkap jari Jelo-jelo & Majelis',
    stage2Body: 'Al-Qur’an, zikir, doa, waktu sholat, kiblat, kance tasbih leq sekeq aplikasi.',
    stage3Eyebrow: 'Online-First & Siap Offline',
    stage3Title: 'Nyaman Tebaca Piran Bae',
    stage3Body: 'Ukuran huruf Arab & Latin bau teatur, 9 tema warna, tanpa login wajib.',
    stage3Tip: 'Bacaan saq wah tebukaq tetep tesimpen leq cache jari akses offline.',
  },
  BU: {
    skip: 'Labe’i',
    stageLabel: (s) => `Pappaita ${s} pole 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Sellao ibadah Islami esso-esso ri seddi aplikasi. Maccappai tungke’ jokka, pagampang tungke’ amala’. ',
    splashLoading: 'Mappassadia sellao ibadahta…',
    enterHome: 'Muttama Bola',
    viewIntro: 'Itai Pappaita',
    back: 'Lisu',
    next: 'Patteru’i',
    startApp: 'Mabbotting Pake NASHIRA',
    stage1Eyebrow: OFFICIAL_TAGLINE,
    stage1Title: 'Salama’ Engka ri NASHIRA',
    stage1Body:
      'Issengngi NASHIRA, sellao ibadah esso-esso—Al-Qur’an 30 juz, jadduala sempajang & kiblat, zikir, doang, tasbih digital, Yasin & tahlil, sibawa mode komunitas.',
    stage1Tip: 'Onroang mabaca, tanra ayat, bilang tasbih, sibawa cache tasimpa’ madeceng ri parangkek.',
    stage2Eyebrow: 'Ibadah Pribadi & Komunitas',
    stage2Title: 'Sukku’ untu’ Esso-esso & Majelis',
    stage2Body: 'Al-Qur’an, zikir, doang, wettu sempajang, kiblat, sibawa tasbih ri seddi aplikasi.',
    stage3Eyebrow: 'Online-First & Siap Offline',
    stage3Title: 'Makessing Ribaca Uppanna-uppanna',
    stage3Body: 'Batona huruf Arab & Latin wedding riator, 9 tema warna, sibawa de’na wajib login.',
    stage3Tip: 'Bacaang pura ribukka’ tette’ tasimpa’ ri cache untu’ ribaca offline.',
  },
};

export function getOnboardingLocaleStrings(code: AppLanguageCode): OnboardingLocaleStrings {
  return ONBOARDING_TRANSLATIONS[code] ?? ONBOARDING_TRANSLATIONS.ID;
}

export function getLanguageOption(code: AppLanguageCode): LanguageOption {
  return APP_LANGUAGES.find((l) => l.code === code) ?? APP_LANGUAGES[0];
}
