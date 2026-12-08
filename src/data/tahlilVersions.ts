import type { ContentRecord } from '../../shared/domain/models';
import { TAHLIL_RECORDS } from './tahlilData';

export type TahlilVersionId = 'ringkas' | 'lengkap' | 'kustom';

export interface TahlilReadingBlock {
  id: string;
  catalogId: string;
  categoryTag: 'Tahlil' | 'Surat' | 'Doa' | 'Shalawat' | 'Ratib' | 'Wirid' | 'Kustom';
  title: string;
  arabic: string;
  latin: string;
  translation: string;
  repeatCount: number;
  notes?: string;
}

export interface CustomTahlilTemplate {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  blocks: TahlilReadingBlock[];
  updatedAt: string;
}

export const CUSTOM_TAHLIL_TEMPLATES_KEY = 'nashira.tahlil.customTemplates.v1';
export const CUSTOM_TAHLIL_BLOCKS_KEY = 'nashira.tahlil.customBlocks.v1';
export const ACTIVE_TAHLIL_VERSION_KEY = 'nashira.tahlil.activeVersion.v1';

// 1. TAHLIL RINGKAS (7 intisari tahlil warga)
export const TAHLIL_RINGKAS_RECORDS: ContentRecord[] = [
  TAHLIL_RECORDS[0], // 1. Pengantar Tawassul & Al-Fatihah
  TAHLIL_RECORDS[1], // 2. Al-Ikhlas 3x, Al-Falaq 1x, An-Nas 1x
  {
    ...TAHLIL_RECORDS[2],
    id: 'tahlil_ringkas_003',
    sequence: 3,
    title: 'Ayat Kursi (QS. Al-Baqarah: 255)',
    arabic:
      'اَللّٰهُ لَآ اِلٰهَ اِلَّا هُوَ الْحَيُّ الْقَيُّوْمُ ۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌۗ لَهٗ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ اِلَّا بِاِذْنِهٖۗ يَعْلَمُ مَا بَيْنَ اَيْدِيْهِمْ وَمَا خَلْفَهُمْۚ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ اِلَّا بِمَا شَاۤءَۚ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْاَرْضَۚ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ.',
    latin:
      'Allāhu lā ilāha illā huwal-ḥayyul-qayyūm, lā ta’khużuhū sinatuw wa lā naum, lahū mā fis-samāwāti wa mā fil-arḍ, man żal-lażī yasyfa‘u ‘indahū illā bi’iżnih, ya‘lamu mā baina aidīhim wa mā khalfahum wa lā yuḥīṭūna bisyai’im min ‘ilmihī illā bimā syā’, wasi‘a kursiyyuhus-samāwāti wal-arḍ, wa lā ya’ūduhū ḥifẓuhumā, wa huwal-‘aliyyul-‘aẓīm.',
    translation:
      'Allah, tidak ada tuhan selain Dia, Yang Mahahidup lagi terus-menerus mengurus (makhluk-Nya)... Kursi-Nya meliputi langit dan bumi, dan Dia tidak merasa berat memelihara keduanya.',
    notes: 'Versi ringkas langsung membaca Ayat Kursi setelah Mu’awwidzatain.',
  },
  {
    ...TAHLIL_RECORDS[4],
    id: 'tahlil_ringkas_004',
    sequence: 4,
    repeatCount: 3,
  },
  {
    ...TAHLIL_RECORDS[6],
    id: 'tahlil_ringkas_005',
    sequence: 5,
    title: 'Bacaan Tahlil Utama (33×)',
    repeatCount: 33,
  },
  {
    ...TAHLIL_RECORDS[8],
    id: 'tahlil_ringkas_006',
    sequence: 6,
    repeatCount: 3,
  },
  {
    ...TAHLIL_RECORDS[11],
    id: 'tahlil_ringkas_007',
    sequence: 7,
    title: 'Penutup: Ya Allah Biha, Do’a Sapu Jagad & Al-Fatihah',
    arabic:
      'يَا اللّٰهُ بِهَا يَا اللّٰهُ بِهَا يَا اللّٰهُ بِحُسْنِ الْخَاتِمَةِ (٣×)\n' +
      'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.\n' +
      TAHLIL_RECORDS[11].arabic,
    latin:
      'Ya Allah Biha Ya Allah Biha, Ya Allah Bihusnil-Khatimah. (3×)\n\n' +
      'Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa ‘adzaaban-naar.\n\n' +
      TAHLIL_RECORDS[11].latin,
    translation:
      'Ya Allah dengan rahmat-Mu, Ya Allah dengan rahmat-Mu, Ya Allah karuniakanlah kepada kami husnul khatimah (3×).\n' +
      'Ya Tuhan kami, berilah kami kebaikan di dunia dan di akhirat serta peliharalah kami dari azab neraka.\n' +
      TAHLIL_RECORDS[11].translation,
  },
];

// 2. TAHLIL LENGKAP (Menyertakan QS Al-Ahzab: 56, Tahlil Utama 100x, dan Tasbih/Tahmid/Takbir terpisah 33x)
export const TAHLIL_LENGKAP_RECORDS: ContentRecord[] = [
  TAHLIL_RECORDS[0], // 1. Tawassul & Al-Fatihah
  TAHLIL_RECORDS[1], // 2. Al-Ikhlas 3x, Al-Falaq, An-Nas
  TAHLIL_RECORDS[2], // 3. Awal Al-Baqarah + Ayat Kursi
  TAHLIL_RECORDS[3], // 4. Akhir Al-Baqarah (284-286)
  {
    ...TAHLIL_RECORDS[4],
    id: 'tahlil_lengkap_ahzab56',
    sequence: 5,
    title: 'QS. Al-Ahzab Ayat 56 & Shalawat Pengantar',
    sectionType: 'quran',
    arabic:
      'إِنَّ اللّٰهَ وَمَلَائِكَتَهٗ يُصَلُّوْنَ عَلَى النَّبِيِّ ۚ يَا أَيُّهَا الَّذِيْنَ آمَنُوْا صَلُّوْا عَلَيْهِ وَسَلِّمُوْا تَسْلِيْمًا.',
    latin:
      'Innallaaha wa malaa-ikatahuu yushalluuna ‘alan-nabiyy, yaa ayyuhal-ladziina aamanuu shalluu ‘alaihi wa sallimuu tasliimaa.',
    translation:
      'Sesungguhnya Allah dan para malaikat-Nya bershalawat untuk Nabi. Wahai orang-orang yang beriman, bershalawatlah kamu untuk Nabi dan ucapkanlah salam dengan penuh penghormatan kepadanya.',
    repeatCount: 1,
    notes: 'QS. Al-Ahzab: 56 dibaca sebelum istighfar dan rangkaian dzikir utama.',
  },
  { ...TAHLIL_RECORDS[4], sequence: 6 }, // Istighfar 3x
  { ...TAHLIL_RECORDS[5], sequence: 7 }, // Afdhaludz Dzikri
  {
    ...TAHLIL_RECORDS[6],
    id: 'tahlil_lengkap_007',
    sequence: 8,
    title: 'Bacaan Tahlil Utama (100×)',
    repeatCount: 100,
    notes: 'Pada Tahlil Lengkap NU, kalimat Laa ilaaha illallaah dibaca 100 kali berjamaah.',
  },
  { ...TAHLIL_RECORDS[7], sequence: 9 }, // Syahadat Penutup Tahlil
  { ...TAHLIL_RECORDS[8], sequence: 10 }, // Shalawat Nabi 3x
  {
    ...TAHLIL_RECORDS[9],
    id: 'tahlil_lengkap_tasbih',
    sequence: 11,
    title: 'Bacaan Tasbih (33×)',
    arabic: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهٖ سُبْحَانَ اللّٰهِ الْعَظِيْمِ',
    latin: 'Subhaanallaahi wa bihamdihii subhaanallaahil-‘azhiim.',
    translation: 'Mahasuci Allah dengan memuji-Nya, Mahasuci Allah Yang Maha Agung.',
    repeatCount: 33,
  },
  {
    ...TAHLIL_RECORDS[9],
    id: 'tahlil_lengkap_tahmid',
    sequence: 12,
    title: 'Bacaan Tahmid (33×)',
    arabic: 'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ',
    latin: 'Alhamdulillaahi rabbil-‘aalamiin.',
    translation: 'Segala puji bagi Allah Tuhan semesta alam.',
    repeatCount: 33,
  },
  {
    ...TAHLIL_RECORDS[9],
    id: 'tahlil_lengkap_takbir',
    sequence: 13,
    title: 'Bacaan Takbir (33×)',
    arabic: 'اَللّٰهُ أَكْبَرُ وَلِلّٰهِ الْحَمْدُ',
    latin: 'Allaahu akbaru wa lillaahil-hamd.',
    translation: 'Allah Mahabesar dan segala puji hanya bagi Allah.',
    repeatCount: 33,
  },
  { ...TAHLIL_RECORDS[10], sequence: 14 }, // Shalawat & Permohonan Rahmat
  {
    ...TAHLIL_RECORDS[10],
    id: 'tahlil_lengkap_ya_allah_biha',
    sequence: 15,
    sectionType: 'established_prayer',
    title: 'Doa Ya Allah Biha (Husnul Khatimah)',
    arabic: 'يَا اللّٰهُ بِهَا يَا اللّٰهُ بِهَا يَا اللّٰهُ بِحُسْنِ الْخَاتِمَةِ',
    latin: 'Ya Allah Biha Ya Allah Biha, Ya Allah Bihusnil-Khatimah.',
    translation:
      'Ya Allah dengan rahmat-Mu, Ya Allah dengan rahmat-Mu, Ya Allah karuniakanlah kepada kami husnul khatimah (akhir hayat yang baik).',
    repeatCount: 3,
    notes: 'Dibaca 3 kali menjelang penutup tahlil sebagai permohonan husnul khatimah.',
  },
  { ...TAHLIL_RECORDS[11], sequence: 16 }, // Al-Fatihah Menuju Doa
];

export const TAHLIL_LIBRARY_CATALOG: Omit<TahlilReadingBlock, 'id'>[] = [
  ...TAHLIL_LENGKAP_RECORDS.map((r) => ({
    catalogId: `cat_${r.id}`,
    categoryTag: 'Tahlil' as const,
    title: r.title,
    arabic: r.arabic ?? '',
    latin: r.latin ?? '',
    translation: r.translation ?? '',
    repeatCount: r.repeatCount ?? 1,
    notes: r.notes,
  })),
  {
    catalogId: 'cat_surat_yasin_pembuka',
    categoryTag: 'Surat',
    title: 'QS. Yasin (Ayat 1–5 Pembuka)',
    arabic: 'يٰسٓ ۞ وَالْقُرْآنِ الْحَكِيْمِ ۞ إِنَّكَ لَمِنَ الْمُرْسَلِيْنَ ۞ عَلٰى صِرَاطٍ مُسْتَقِيْمٍ',
    latin: 'Yaa-Siin. Wal-Qur’aanil-hakiim. Innaka laminal-mursaliin. ‘Alaa shiraathim-mustaqiim.',
    translation: 'Yasin. Demi Al-Qur’an yang penuh hikmah, sungguh engkau termasuk para rasul di atas jalan yang lurus.',
    repeatCount: 1,
  },
  {
    catalogId: 'cat_surat_waqiah',
    categoryTag: 'Surat',
    title: 'QS. Al-Waqi’ah (Pembuka Ayat 1–6)',
    arabic: 'إِذَا وَقَعَتِ الْوَاقِعَةُ ۞ لَيْسَ لِوَقْعَتِهَا كَاذِبَةٌ ۞ خَافِضَةٌ رَافِعَةٌ',
    latin: 'Idzaa waqa‘atil-waaqi‘ah. Laisa liwaq‘atihaa kaadzibah. Khaafidhatur-raafi‘ah.',
    translation: 'Apabila terjadi hari kiamat, tidak seorang pun dapat mendustakan kejadiannya.',
    repeatCount: 1,
  },
  {
    catalogId: 'cat_surat_mulk',
    categoryTag: 'Surat',
    title: 'QS. Al-Mulk (Ayat 1–2 Penjagaan Kubur)',
    arabic: 'تَبٰرَكَ الَّذِيْ بِيَدِهِ الْمُلْكُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ',
    latin: 'Tabaarakal-ladzii biyadihil-mulku wa huwa ‘alaa kulli syai-in qadiir.',
    translation: 'Mahasuci Allah yang di tangan-Nya segala kerajaan dan Dia Mahakuasa atas segala sesuatu.',
    repeatCount: 1,
  },
  {
    catalogId: 'cat_surat_insyirah',
    categoryTag: 'Surat',
    title: 'QS. Al-Insyirah (Kelapangan Hati)',
    arabic: 'أَلَمْ نَشْرَحْ لَكَ صَدْرَكَ ۞ وَوَضَعْنَا عَنْكَ وِزْرَكَ',
    latin: 'Alam nasyrah laka shadrak. Wa wadha‘naa ‘anka wizrak.',
    translation: 'Bukankah Kami telah melapangkan dadamu dan meringankan bebanmu?',
    repeatCount: 1,
  },
  {
    catalogId: 'cat_doa_selamat',
    categoryTag: 'Doa',
    title: 'Do\'a Selamat',
    arabic: 'اَللّٰهُمَّ إِنَّا نَسْأَلُكَ سَلَامَةً فِي الدِّيْنِ وَعَافِيَةً فِي الْجَسَدِ وَزِيَادَةً فِي الْعِلْمِ وَبَرَكَةً فِي الرِّزْقِ',
    latin: 'Allaahumma innaa nas-aluka salaamatan fid-diin wa ‘aafiyatan fil-jasad wa ziyaadatan fil-‘ilmi wa barakatan fir-rizq.',
    translation: 'Ya Allah kami memohon keselamatan agama, kesehatan jasmani, tambahan ilmu, dan keberkahan rezeki.',
    repeatCount: 1,
  },
  {
    catalogId: 'cat_doa_sapu_jagad',
    categoryTag: 'Doa',
    title: 'Do\'a Sapu Jagad',
    arabic: 'رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ',
    latin: 'Rabbanaa aatinaa fid-dunyaa hasanatan wa fil-aakhirati hasanatan wa qinaa ‘adzaaban-naar.',
    translation: 'Ya Tuhan kami, berilah kami kebaikan di dunia dan akhirat serta lindungilah kami dari azab neraka.',
    repeatCount: 1,
  },
  {
    catalogId: 'cat_doa_ya_allah_biha',
    categoryTag: 'Doa',
    title: 'Doa Ya Allah Biha (Husnul Khatimah)',
    arabic: 'يَا اللّٰهُ بِهَا يَا اللّٰهُ بِهَا يَا اللّٰهُ بِحُسْنِ الْخَاتِمَةِ',
    latin: 'Ya Allah Biha Ya Allah Biha, Ya Allah Bihusnil-Khatimah.',
    translation:
      'Ya Allah dengan rahmat-Mu, Ya Allah dengan rahmat-Mu, Ya Allah karuniakanlah kepada kami husnul khatimah (akhir hayat yang baik).',
    repeatCount: 3,
  },
  {
    catalogId: 'cat_doa_husnul_khatimah',
    categoryTag: 'Doa',
    title: 'Doa Husnul Khatimah (Allahumma Inni)',
    arabic: 'اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ حُسْنَ الْخَاتِمَةِ وَأَعُوْذُ بِكَ مِنْ سُوْءِ الْخَاتِمَةِ',
    latin: 'Allaahumma innii as-aluka husnal-khaatimati wa a‘uudzu bika min suu-il-khaatimah.',
    translation: 'Ya Allah aku memohon kepada-Mu akhir hayat yang baik (husnul khatimah).',
    repeatCount: 1,
  },
  {
    catalogId: 'cat_shalawat_li_khamsatun',
    categoryTag: 'Shalawat',
    title: 'Li Khamsatun Uthfii Biha',
    arabic: 'لِيْ خَمْسَةٌ أُطْفِئُ بِهَا حَرَّ الْوَبَاءِ الْحَاطِمَةِ ۞ اَلْمُصْطَفٰى وَالْمُرْتَضٰى وَابْنَاهُمَا وَالْفَاطِمَةُ',
    latin: 'Lii khamsatun uthfii bihaa harral-wabaa-il-haathimah ۞ Al-Musthafaa wal-Murtadhaa wabnaahumaa wal-Faathimah.',
    translation: 'Aku bertawassul dengan kemuliaan 5 sosok suci Ahlul Bait agar dijauhkan dari segala wabah dan bala.',
    repeatCount: 3,
  },
  {
    catalogId: 'cat_ratib_haddad_pembuka',
    categoryTag: 'Ratib',
    title: 'Ratib al-Haddad (Ringkasan Pembuka)',
    arabic: 'يَا لَطِيْفًا بِخَلْقِهٖ يَا عَلِيْمًا بِخَلْقِهٖ يَا خَبِيْرًا بِخَلْقِهٖ اُلْطُفْ بِنَا',
    latin: 'Yaa Lathiifan bikhalqihii yaa ‘Aliiman bikhalqihii yaa Khabiiran bikhalqihii ulthuf binaa.',
    translation: 'Wahai Yang Maha Lembut, Maha Mengetahui dan Maha Teliti atas makhluk-Nya, berlemah-lembutlah kepada kami.',
    repeatCount: 3,
  },
  {
    catalogId: 'cat_wirid_wirdul_latif',
    categoryTag: 'Wirid',
    title: 'Wirdul Latif (Isti’adzah & Ayat Penutup)',
    arabic: 'بِسْمِ اللّٰهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ',
    latin: 'Bismillaahil-ladzii laa yadhurru ma‘asmihii syai-un fil-ardhi wa laa fis-samaa-i wa huwas-samii‘ul-‘aliim.',
    translation: 'Dengan nama Allah yang bersama nama-Nya tidak ada sesuatu pun membahayakan di bumi maupun langit.',
    repeatCount: 3,
  },
];

export function buildBlocksFromPreset(preset: 'ringkas' | 'lengkap' | 'kosong'): TahlilReadingBlock[] {
  if (preset === 'kosong') return [];
  const source = preset === 'ringkas' ? TAHLIL_RINGKAS_RECORDS : TAHLIL_LENGKAP_RECORDS;
  return source.map((rec, idx) => ({
    id: `blk_${preset}_${idx + 1}_${Math.random().toString(36).slice(2, 6)}`,
    catalogId: rec.id,
    categoryTag: 'Tahlil',
    title: rec.title,
    arabic: rec.arabic ?? '',
    latin: rec.latin ?? '',
    translation: rec.translation ?? '',
    repeatCount: rec.repeatCount ?? 1,
    notes: rec.notes,
  }));
}

export function loadCustomTahlilTemplates(): CustomTahlilTemplate[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_TAHLIL_TEMPLATES_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as CustomTahlilTemplate[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomTahlilTemplates(items: CustomTahlilTemplate[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_TAHLIL_TEMPLATES_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}

export function loadCustomReadingBlocks(): TahlilReadingBlock[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_TAHLIL_BLOCKS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as TahlilReadingBlock[]) : [];
  } catch {
    return [];
  }
}

export function saveCustomReadingBlocks(items: TahlilReadingBlock[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_TAHLIL_BLOCKS_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage errors
  }
}
