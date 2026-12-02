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

export const OFFICIAL_TAGLINE = 'Your Tahlil Companion' as const;

export const OFFICIAL_DESCRIPTION_LONG =
  'Teman digital untuk menemani perjalanan ibadah sehari-hari—mulai dari tahlil, Yasin, shalawat, doa, hingga pengingat sholat dan beragam fitur islami dalam satu aplikasi.' as const;

export const OFFICIAL_DESCRIPTION_SHORT =
  'Teman ibadah dalam satu aplikasi. Menemani setiap langkah, memudahkan setiap amalan.' as const;

export const OFFICIAL_ONBOARDING_INTRO =
  'Kenali NASHIRA, teman digital untuk menemani aktivitas ibadah sehari-hari. Nikmati panduan tahlil, bacaan pilihan, shalawat, doa, pengingat waktu sholat, dan berbagai fitur islami yang dirancang untuk memudahkan keseharianmu.' as const;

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

const ONBOARDING_TRANSLATIONS: Record<PrimaryLanguageCode, OnboardingLocaleStrings> = {
  ID: {
    skip: 'Lewati',
    stageLabel: (s) => `Pengenalan ${s} dari 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc: OFFICIAL_DESCRIPTION_SHORT,
    splashLoading: 'Menyiapkan pendamping ibadah luring…',
    enterHome: 'Masuk Beranda',
    viewIntro: 'Lihat Pengenalan',
    back: 'Kembali',
    next: 'Lanjutkan',
    startApp: 'Mulai Gunakan NASHIRA',
    stage1Eyebrow: 'Pendamping Ibadah Harian',
    stage1Title: 'Selamat Datang di NASHIRA',
    stage1Body: OFFICIAL_ONBOARDING_INTRO,
    stage1Tip:
      'Posisi bacaan, markah ayat & fasal, dan jadwal tersimpan otomatis di perangkat Anda.',
    stage2Eyebrow: 'Ruang Lingkup & Peran Petugas',
    stage2Title: 'Terstruktur untuk Ibadah & Jamaah',
    stage2Body:
      'Mulai dari Tahlil & Bacaan berpanduan 4 peran petugas hingga arah pengembangan Ibadah Harian, Ruang Ilmu, dan Personal Tools.',
    stage3Eyebrow: 'Offline-First & Personal',
    stage3Title: 'Bacaan yang Nyaman untuk Anda',
    stage3Body:
      'Atur ukuran huruf Arab, transliterasi Latin dominan, terjemahan, markah ayat/fasal, riwayat bacaan, serta 4 palet tema Material You.',
    stage3Tip:
      'Siap digunakan tanpa internet dan tanpa login wajib kapan pun dibutuhkan.',
  },
  EN: {
    skip: 'Skip',
    stageLabel: (s) => `Onboarding ${s} of 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Your daily worship companion in one app. Guiding every step, easing every devotion.',
    splashLoading: 'Preparing your offline companion…',
    enterHome: 'Go to Home',
    viewIntro: 'Explore Intro',
    back: 'Back',
    next: 'Continue',
    startApp: 'Start Using NASHIRA',
    stage1Eyebrow: 'Daily Islamic Companion',
    stage1Title: 'Welcome to NASHIRA',
    stage1Body:
      'Meet NASHIRA, a digital companion for your daily worship journey—supporting tahlil guidance, selected readings, shalawat, doa, prayer schedule directions, and Islamic tools in one app.',
    stage1Tip:
      'Reading positions, ayah & fasal bookmarks, and schedules are saved locally on your device.',
    stage2Eyebrow: 'Product Scope & Officer Roles',
    stage2Title: 'Structured for Daily Worship & Gatherings',
    stage2Body:
      'Combines role-based Tahlil & Reading guides with upcoming roadmap spaces for Daily Worship, Islamic Knowledge, and Personal Tools.',
    stage3Eyebrow: 'Offline-First & Personal',
    stage3Title: 'Reading Tailored for Comfort',
    stage3Body:
      'Customize Arabic, prominent Latin transliteration, Indonesian translation, ayah/fasal markers, reading history, and 4 Material You palettes.',
    stage3Tip:
      'Works reliably offline with no mandatory account sign-in required.',
  },
  MS: {
    skip: 'Langkau',
    stageLabel: (s) => `Pengenalan ${s} daripada 3`,
    splashTagline: OFFICIAL_TAGLINE,
    splashShortDesc:
      'Teman ibadah dalam satu aplikasi. Menemani setiap langkah, memudahkan setiap amalan.',
    splashLoading: 'Menyediakan teman ibadah luar talian…',
    enterHome: 'Masuk Utama',
    viewIntro: 'Lihat Pengenalan',
    back: 'Kembali',
    next: 'Teruskan',
    startApp: 'Mula Gunakan NASHIRA',
    stage1Eyebrow: 'Teman Ibadah Harian',
    stage1Title: 'Selamat Datang ke NASHIRA',
    stage1Body:
      'Kenali NASHIRA, teman digital untuk menemani aktiviti ibadah harian—merangkumi panduan tahlil, bacaan pilihan, selawat, doa, peringatan solat, dan ciri-ciri Islami dalam satu aplikasi.',
    stage1Tip:
      'Kedudukan bacaan, penanda ayat & fasal, serta jadual disimpan secara automatik pada peranti anda.',
    stage2Eyebrow: 'Skop Produk & Peranan Petugas',
    stage2Title: 'Tersusun untuk Ibadah & Jemaah',
    stage2Body:
      'Menggabungkan panduan 4 peranan Tahlil & Bacaan bersama hala tuju Ibadah Harian, Ruang Ilmu, dan Alatan Peribadi.',
    stage3Eyebrow: 'Luar Talian & Peribadi',
    stage3Title: 'Bacaan yang Selesa untuk Anda',
    stage3Body:
      'Laraskan saiz tulisan Arab, transliterasi Latin utama, terjemahan, penanda ayat/fasal, sejarah bacaan, dan 4 tema Material You.',
    stage3Tip:
      'Sedia digunakan tanpa sambungan internet dan tanpa log masuk wajib.',
  },
};

export function getOnboardingLocaleStrings(code: AppLanguageCode): OnboardingLocaleStrings {
  if (code === 'EN' || code === 'MS' || code === 'ID') {
    return ONBOARDING_TRANSLATIONS[code];
  }
  return ONBOARDING_TRANSLATIONS.ID;
}

export function getLanguageOption(code: AppLanguageCode): LanguageOption {
  return APP_LANGUAGES.find((l) => l.code === code) ?? APP_LANGUAGES[0];
}
