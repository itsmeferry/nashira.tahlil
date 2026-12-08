export type DzikirGroupId = 'setelah-sholat' | 'pagi' | 'petang';

export interface DzikirEntry {
  id: string;
  group: DzikirGroupId;
  title: string;
  repeatCount: number;
  arabic: string;
  latin: string;
  translation: string;
  sourceRef: string;
  reviewStatus: 'review_required';
}

export const DZIKIR_ENTRIES: DzikirEntry[] = [
  // Dzikir Setelah Sholat Fardhu
  {
    id: 'dz_sholat_1',
    group: 'setelah-sholat',
    title: 'Istighfar Pembuka',
    repeatCount: 3,
    arabic: 'أَسْتَغْفِرُ اللّٰهَ الْعَظِيْمَ',
    latin: 'Astaghfirullāhal-‘azhīm',
    translation: 'Aku memohon ampun kepada Allah Yang Maha Agung.',
    sourceRef: 'HR. Muslim No. 591',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_sholat_2',
    group: 'setelah-sholat',
    title: 'Doa Keselamatan (Allahumma Antas-Salam)',
    repeatCount: 1,
    arabic: 'اَللّٰهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ',
    latin: 'Allāhumma antas-salām wa minkas-salām, tabārakta yā dzal-jalāli wal-ikrām.',
    translation:
      'Ya Allah, Engkau Maha Sejahtera dan dari-Mulah kesejahteraan. Maha Berkah Engkau, wahai Pemilik keagungan dan kemuliaan.',
    sourceRef: 'HR. Muslim No. 591',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_sholat_3',
    group: 'setelah-sholat',
    title: 'Ayat Kursi (Al-Baqarah: 255)',
    repeatCount: 1,
    arabic:
      'اَللّٰهُ لَآ اِلٰهَ اِلَّا هُوَۚ اَلْحَيُّ الْقَيُّوْمُ ەۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌۗ لَهٗ مَا فِى السَّمٰوٰتِ وَمَا فِى الْاَرْضِۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ اِلَّا بِاِذْنِهٖۗ يَعْلَمُ مَا بَيْنَ اَيْدِيْهِمْ وَمَا خَلْفَهُمْۚ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ اِلَّا بِمَا شَاۤءَۚ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْاَرْضَۚ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَاۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ',
    latin:
      'Allāhu lā ilāha illā huw(a), al-ḥayyul-qayyūm(u), lā ta’khużuhū sinatuw wa lā naum(un), lahū mā fis-samāwāti wa mā fil-arḍ(i), man żal-lażī yasyfa‘u ‘indahū illā bi’iżnih(ī), ya‘lamu mā baina aidīhim wa mā khalfahum, wa lā yuḥīṭūna bisyai’im min ‘ilmihī illā bimā syā’(a), wasi‘a kursiyyuhus-samāwāti wal-arḍ(a), wa lā ya’ūduhū ḥifẓuhumā, wa huwal-‘aliyyul-‘aẓīm(u).',
    translation:
      'Allah, tidak ada tuhan selain Dia, Yang Mahahidup lagi terus-menerus mengurus (makhluk-Nya). Dia tidak dilanda oleh kantuk dan tidak pula oleh tidur. Milik-Nyalah apa yang ada di langit dan apa yang ada di bumi...',
    sourceRef: 'QS. Al-Baqarah: 255 · Kemenag RI',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_sholat_4',
    group: 'setelah-sholat',
    title: 'Tasbih',
    repeatCount: 33,
    arabic: 'سُبْحَانَ اللّٰهِ',
    latin: 'Subḥānallāh',
    translation: 'Mahasuci Allah.',
    sourceRef: 'HR. Muslim No. 597',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_sholat_5',
    group: 'setelah-sholat',
    title: 'Tahmid',
    repeatCount: 33,
    arabic: 'اَلْحَمْدُ لِلّٰهِ',
    latin: 'Alḥamdulillāh',
    translation: 'Segala puji bagi Allah.',
    sourceRef: 'HR. Muslim No. 597',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_sholat_6',
    group: 'setelah-sholat',
    title: 'Takbir',
    repeatCount: 33,
    arabic: 'اَللّٰهُ أَكْبَرُ',
    latin: 'Allāhu akbar',
    translation: 'Allah Mahabesar.',
    sourceRef: 'HR. Muslim No. 597',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_sholat_7',
    group: 'setelah-sholat',
    title: 'Tahlil Penyempurna 100',
    repeatCount: 1,
    arabic:
      'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ',
    latin:
      'Lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr.',
    translation:
      'Tidak ada tuhan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya. Milik-Nya segala kerajaan dan segala pujian, dan Dia Mahakuasa atas segala sesuatu.',
    sourceRef: 'HR. Muslim No. 597',
    reviewStatus: 'review_required',
  },

  // Dzikir Pagi
  {
    id: 'dz_pagi_1',
    group: 'pagi',
    title: 'Dzikir Memasuki Pagi Hari',
    repeatCount: 1,
    arabic:
      'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلّٰهِ وَالْحَمْدُ لِلّٰهِ، لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ',
    latin:
      'Aṣbaḥnā wa aṣbaḥal-mulku lillāhi wal-ḥamdulillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr.',
    translation:
      'Kami telah memasuki waktu pagi dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada sesembahan yang berhak disembah selain Allah semata, tiada sekutu bagi-Nya.',
    sourceRef: 'HR. Muslim No. 2723',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_pagi_2',
    group: 'pagi',
    title: 'Sayyidul Istighfar',
    repeatCount: 1,
    arabic:
      'اَللّٰهُمَّ أَنْتَ رَبِّيْ لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلٰى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوْءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوْءُ بِذَنْبِيْ فَاغْفِرْ لِيْ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ',
    latin:
      'Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana ‘abduka, wa ana ‘alā ‘ahdika wa wa‘dika mastaṭa‘tu, a‘ūżu bika min syarri mā ṣana‘tu, abū’u laka bini‘matika ‘alayya wa abū’u biżanbī fagfir lī fa innahū lā yagfiruż-żunūba illā anta.',
    translation:
      'Ya Allah, Engkau adalah Rabb-ku, tidak ada tuhan selain Engkau. Engkaulah yang menciptakanku dan aku adalah hamba-Mu. Aku memohon ampun kepada-Mu atas dosa-dosaku.',
    sourceRef: 'HR. Bukhari No. 6306',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_pagi_3',
    group: 'pagi',
    title: 'Ridha kepada Allah, Islam & Nabi Muhammad ﷺ',
    repeatCount: 3,
    arabic: 'رَضِيْتُ بِاللّٰهِ رَبًّا وَبِالْإِسْلَامِ دِيْنًا وَبِمُحَمَّدٍ نَبِيًّا',
    latin: 'Raḍītu billāhi rabbā, wa bil-islāmi dīnā, wa bimuḥammadin nabiyyā.',
    translation:
      'Aku ridha Allah sebagai Rabb-ku, Islam sebagai agamaku, dan Nabi Muhammad ﷺ sebagai nabiku.',
    sourceRef: 'HR. Ahmad & Abu Dawud',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_pagi_4',
    group: 'pagi',
    title: 'Doa Ilmu Bermanfaat & Rezeki Halal',
    repeatCount: 1,
    arabic: 'اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا',
    latin: 'Allāhumma innī as’aluka ‘ilman nāfi‘ā, wa rizqan ṭayyibā, wa ‘amalan mutaqabbalā.',
    translation:
      'Ya Allah, sesungguhnya aku memohon kepada-Mu ilmu yang bermanfaat, rezeki yang baik, dan amalan yang diterima.',
    sourceRef: 'HR. Ibnu Majah No. 925',
    reviewStatus: 'review_required',
  },

  // Dzikir Petang
  {
    id: 'dz_petang_1',
    group: 'petang',
    title: 'Dzikir Memasuki Petang Hari',
    repeatCount: 1,
    arabic:
      'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلّٰهِ وَالْحَمْدُ لِلّٰهِ، لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهُ لَا شَرِيْكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ',
    latin:
      'Amsainā wa amsal-mulku lillāhi wal-ḥamdulillāh, lā ilāha illallāhu waḥdahū lā syarīka lah, lahul-mulku wa lahul-ḥamdu wa huwa ‘alā kulli syai’in qadīr.',
    translation:
      'Kami telah memasuki waktu petang dan kerajaan hanya milik Allah, segala puji bagi Allah. Tidak ada sesembahan yang berhak disembah selain Allah semata.',
    sourceRef: 'HR. Muslim No. 2723',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_petang_2',
    group: 'petang',
    title: 'Sayyidul Istighfar (Petang)',
    repeatCount: 1,
    arabic:
      'اَللّٰهُمَّ أَنْتَ رَبِّيْ لَا إِلٰهَ إِلَّا أَنْتَ، خَلَقْتَنِيْ وَأَنَا عَبْدُكَ، وَأَنَا عَلٰى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوْذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوْءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوْءُ بِذَنْبِيْ فَاغْفِرْ لِيْ فَإِنَّهُ لَا يَغْفِرُ الذُّنُوْبَ إِلَّا أَنْتَ',
    latin:
      'Allāhumma anta rabbī lā ilāha illā anta, khalaqtanī wa ana ‘abduka, wa ana ‘alā ‘ahdika wa wa‘dika mastaṭa‘tu, a‘ūżu bika min syarri mā ṣana‘tu, abū’u laka bini‘matika ‘alayya wa abū’u biżanbī fagfir lī fa innahū lā yagfiruż-żunūba illā anta.',
    translation:
      'Ya Allah, Engkau adalah Rabb-ku, tidak ada tuhan selain Engkau. Aku memohon ampun kepada-Mu atas dosa-dosaku.',
    sourceRef: 'HR. Bukhari No. 6306',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_petang_3',
    group: 'petang',
    title: 'Perlindungan Dengan Nama Allah',
    repeatCount: 3,
    arabic:
      'بِسْمِ اللّٰهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ',
    latin:
      'Bismillāhillażī lā yaḍurru ma‘asmihī syai’un fil-arḍi wa lā fis-samā’i wa huwas-samī‘ul-‘alīm.',
    translation:
      'Dengan nama Allah yang tidak ada sesuatu pun di bumi dan di langit yang dapat memberi mudarat bersama nama-Nya, dan Dia Maha Mendengar lagi Maha Mengetahui.',
    sourceRef: 'HR. Abu Dawud & Tirmidzi',
    reviewStatus: 'review_required',
  },
  {
    id: 'dz_petang_4',
    group: 'petang',
    title: 'Tasbih & Pujian Petang',
    repeatCount: 10,
    arabic: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهِ',
    latin: 'Subḥānallāhi wa biḥamdih.',
    translation: 'Mahasuci Allah dan segala puji bagi-Nya.',
    sourceRef: 'HR. Muslim No. 2692',
    reviewStatus: 'review_required',
  },
];
