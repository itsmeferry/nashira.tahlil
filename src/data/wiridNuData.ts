import { BUILTIN_SHALAWAT_LIST } from './shalawatData';

export interface WiridSectionItem {
  id: string;
  sequence: number;
  title: string;
  repeatCount: number;
  arabic: string;
  latin: string;
  translation: string;
  notes?: string;
}

export interface WiridNuCategory {
  id: string;
  label: string;
  targetCount: number;
  description: string;
}

export interface WiridNuEntry {
  id: string;
  categoryId: string;
  categoryLabel: string;
  title: string;
  composerOrSource: string;
  recommendedTime: string;
  summary: string;
  repeatLabel: string;
  sections: WiridSectionItem[];
}

export const WIRID_NU_CATEGORIES: WiridNuCategory[] = [
  { id: 'wirid-harian', label: 'Wirid Harian', targetCount: 6, description: 'Wirdul Latif, Wirdus Sakran, & wirid ba’da sholat' },
  { id: 'shalawat', label: 'Shalawat', targetCount: 35, description: '35 Shalawat mu’tabarah tradisi pesantren & majelis' },
  { id: 'asmaul-husna', label: 'Asmaul Husna', targetCount: 3, description: 'Amalan zikir Asmaul Husna & nadhom KH. A. Qusyairi' },
  { id: 'istighotsah', label: 'Istighotsah & Mujahadah', targetCount: 7, description: 'Urutan istighotsah warga NU & doa mujahadah' },
  { id: 'ratib', label: 'Ratib', targetCount: 6, description: 'Ratib al-Haddad, Ratib al-Attas & ratib auliya' },
  { id: 'hizib', label: 'Hizib', targetCount: 9, description: 'Hizib Nashr, Hizib Bahr, Hizib Nawawi & Hizib Autad' },
  { id: 'dalail', label: 'Dalailul Khairat', targetCount: 13, description: 'Wirid harian Senin–Ahad & muqaddimah Dalail' },
  { id: 'manaqib', label: 'Manaqib Syekh Abdul Qadir', targetCount: 9, description: 'Lujjainud Dani & untaian tawassul manaqiban' },
];

function sec(
  id: string,
  sequence: number,
  title: string,
  arabic: string,
  latin: string,
  translation: string,
  repeatCount = 1
): WiridSectionItem {
  return { id, sequence, title, repeatCount, arabic, latin, translation };
}

const WIRID_HARIAN_ENTRIES: WiridNuEntry[] = [
  {
    id: 'wrd_harian_1_wirdul_latif',
    categoryId: 'wirid-harian',
    categoryLabel: 'Wirid Harian',
    title: 'Wirdul Latif (Habib Abdullah bin Alwi al-Haddad)',
    composerOrSource: 'Imam Abdullah bin Alwi al-Haddad',
    recommendedTime: 'Pagi setelah Subuh & Petang setelah Ashar',
    summary: 'Wirid harian lembut penuh penjagaan diri yang disusun dari ayat Al-Qur’an dan hadits sahih.',
    repeatLabel: '6 Rangkaian Utama',
    sections: [
      sec(
        'wl_1',
        1,
        'Surah Al-Ikhlas, Al-Falaq & An-Nas (3×)',
        'قُلْ هُوَ اللّٰهُ أَحَدٌ ۞ قُلْ أَعُوْذُ بِرَبِّ الْفَلَقِ ۞ قُلْ أَعُوْذُ بِرَبِّ النَّاسِ',
        'Qul huwallaahu ahad ۞ Qul a‘uudzu birabbil-falaq ۞ Qul a‘uudzu birabbin-naas (masing-masing 3×).',
        'Membaca Al-Ikhlas, Al-Falaq, dan An-Nas masing-masing 3 kali sebagai benteng ruhani pembuka Wirdul Latif.',
        3
      ),
      sec(
        'wl_2',
        2,
        'Mohon Perlindungan dari Bisikan Setan',
        'رَبِّ أَعُوْذُ بِكَ مِنْ هَمَزَاتِ الشَّيَاطِيْنِ وَأَعُوْذُ بِكَ رَبِّ أَنْ يَحْضُرُوْنِ',
        'Rabbi a‘uudzu bika min hamazaatisy-syayaathiini wa a‘uudzu bika rabbi an yahdhuruun.',
        'Ya Tuhanku, aku berlindung kepada-Mu dari bisikan-bisikan setan, dan aku berlindung kepada-Mu dari kehadiran mereka di sisiku.',
        3
      ),
      sec(
        'wl_3',
        3,
        'Akhir Surah Al-Mu’minun (115–118)',
        'أَفَحَسِبْتُمْ أَنَّمَا خَلَقْنَاكُمْ عَبَثًا وَأَنَّكُمْ إِلَيْنَا لَا تُرْجَعُوْنَ ۞ فَتَعَالَى اللّٰهُ الْمَلِكُ الْحَقُّ',
        'Afahasibtum annamaa khalaqnaakum ‘abatsan wa annakum ilainaa laa turja‘uun ۞ Fata‘aalallaahul-malikul-haqq.',
        'Apakah kamu mengira Kami menciptakan kamu sia-sia dan kamu tidak dikembalikan kepada Kami? Mahatinggi Allah Raja yang sebenarnya.',
        1
      ),
      sec(
        'wl_4',
        4,
        'Tasbih Saat Memasuki Pagi & Petang',
        'فَسُبْحَانَ اللّٰهِ حِيْنَ تُمْسُوْنَ وَحِيْنَ تُصْبِحُوْنَ وَلَهُ الْحَمْدُ فِي السَّمٰوٰتِ وَالْأَرْضِ',
        'Fasubhaanallaahi hiina tumsuuna wa hiina tushbihuun wa lahul-hamdu fis-samaawaati wal-ardh.',
        'Mahasuci Allah ketika kamu berada pada petang dan pagi hari; bagi-Nya segala puji di langit dan bumi.',
        1
      ),
      sec(
        'wl_5',
        5,
        'Penjagaan Nama Allah (Bismillahilladzi La Yadurru)',
        'بِسْمِ اللّٰهِ الَّذِيْ لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيْعُ الْعَلِيْمُ',
        'Bismillaahil-ladzii laa yadhurru ma‘asmihii syai-un fil-ardhi wa laa fis-samaa-i wa huwas-samii‘ul-‘aliim.',
        'Dengan nama Allah yang tidak ada sesuatu pun di bumi maupun di langit membahayakan bersama nama-Nya.',
        3
      ),
      sec(
        'wl_6',
        6,
        'Doa Kesejahteraan & Ketenangan Akhir',
        'اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ الْعَافِيَةَ فِي الدُّنْيَا وَالْآخِرَةِ ۞ يَا حَيُّ يَا قَيُّوْمُ بِرَحْمَتِكَ أَسْتَغِيْثُ',
        'Allaahumma innii as-alukal-‘aafiyata fid-dunyaa wal-aakhirah. Yaa hayyu yaa qayyuumu birahmatika astaghiits.',
        'Ya Allah, aku memohon keselamatan di dunia dan akhirat. Wahai Yang Mahahidup lagi Terus-Menerus Mengurus Makhluk, dengan rahmat-Mu aku memohon pertolongan.',
        3
      ),
    ],
  },
  {
    id: 'wrd_harian_2_sakran',
    categoryId: 'wirid-harian',
    categoryLabel: 'Wirid Harian',
    title: 'Wirdus Sakran (Hizb as-Sakran)',
    composerOrSource: 'Al-Imam Abu Bakar as-Sakran as-Saqqaf',
    recommendedTime: 'Pagi & Petang / Sebelum Safar',
    summary: 'Wirid benteng penjagaan keluarga dan harta dengan pengakuan keesaan Allah SWT.',
    repeatLabel: '2 Rangkaian',
    sections: [
      sec(
        'ws_1',
        1,
        'Pembuka Benteng Diri',
        'اَللّٰهُمَّ إِنِّيْ احْتَطْتُ بِدَرْبِ اللّٰهِ طُوْلُهٗ مَا شَاءَ اللّٰهُ قُفْلُهٗ لَا إِلٰهَ إِلَّا اللّٰهُ بَابُهٗ مُحَمَّدٌ رَسُوْلُ اللّٰهِ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ',
        'Allaahumma innih-tathtu bidarbillaahi thuuluhuu maa syaa-Allaah, qufluhuu laa ilaaha illallaah, baabuhuu Muhammadur-rasuulullaah.',
        'Ya Allah, aku berlindung dalam benteng Allah yang panjangnya atas kehendak Allah, kuncinya Laa ilaaha illallaah, dan pintunya Muhammad Rasulullah.',
        1
      ),
      sec(
        'ws_2',
        2,
        'Naungan Ayat Kursi & Surat Al-Buruj',
        'سَقْفُهٗ لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ أَحَاطَ بِنَا مِنْ بَسْمَلَةٍ وَآيَةِ الْكُرْسِيِّ وَاللّٰهُ مِنْ وَرَائِهِمْ مُحِيْطٌ',
        'Saqfuhuu laa haula wa laa quwwata illaa billaah, ahaatha binaa min basmalatin wa aayatil-kursiyyi wallaahu min waraa-ihim muhiith.',
        'Atap benteng itu adalah Laa haula wa laa quwwata illaa billaah, melindungi kami dengan Basmalah dan Ayat Kursi.',
        1
      ),
    ],
  },
  {
    id: 'wrd_harian_3_imam_nawawi',
    categoryId: 'wirid-harian',
    categoryLabel: 'Wirid Harian',
    title: 'Wirid Imam An-Nawawi',
    composerOrSource: 'Al-Imam Muhyiddin Abu Zakariya an-Nawawi',
    recommendedTime: 'Pagi & Malam',
    summary: 'Wirid munajat pendek memohon kecukupan hidup, penjagaan iman, dan keselamatan dari fitnah.',
    repeatLabel: '2 Rangkaian',
    sections: [
      sec(
        'wn_1',
        1,
        'Pembuka Bismillah & Tawakal',
        'بِسْمِ اللّٰهِ اللّٰهُ أَكْبَرُ أَقُوْلُ عَلٰى نَفْسِيْ وَعَلٰى دِيْنِيْ وَعَلٰى أَهْلِيْ وَعَلٰى أَوْلَادِيْ وَعَلٰى مَالِيْ',
        'Bismillaahillaahu akbar, aquulu ‘alaa nafsii wa ‘alaa diinii wa ‘alaa ahlii wa ‘alaa aulaadii wa ‘alaa maalii.',
        'Dengan nama Allah, Allah Mahabesar; aku pasrahkan diriku, agamaku, keluargaku, anak-anakku, dan hartaku dalam lindungan Allah.',
        3
      ),
      sec(
        'wn_2',
        2,
        'Peneguhan Tawakal Kepada Sang Pencipta',
        'حَسْبِيَ اللّٰهُ لِدِيْنِيْ حَسْبِيَ اللّٰهُ لِدُنْيَايَ حَسْبِيَ اللّٰهُ لِمَا أَهَمَّنِيْ',
        'Hasbiyallaahu lidiinii, hasbiyallaahu lidunyaaya, hasbiyallaahu limaa ahammanii.',
        'Cukuplah Allah bagi agamaku, cukuplah Allah bagi urusan duniaku, cukuplah Allah bagi segala hal yang menyusahkanku.',
        1
      ),
    ],
  },
  {
    id: 'wrd_harian_4_baada_subuh',
    categoryId: 'wirid-harian',
    categoryLabel: 'Wirid Harian',
    title: 'Wirid Khusus Ba’da Subuh & Maghrib (10×)',
    composerOrSource: 'Hadits Shahih & Amaliyah Pesantren',
    recommendedTime: 'Segera setelah salam Subuh dan Maghrib',
    summary: 'Membaca kalimat tauhid sempurna 10× sebelum mengubah posisi duduk tahiyat akhir.',
    repeatLabel: '10×',
    sections: [
      sec(
        'wsm_1',
        1,
        'Tauhid Penutup Pahala Pembebas',
        'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهٗ لَا شَرِيْكَ لَهٗ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِيْ وَيُمِيْتُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ',
        'Laa ilaaha illallaahu wahdahuu laa syariika lahuu lahul-mulku wa lahul-hamdu yuhyii wa yumiitu wa huwa ‘alaa kulli syai-in qadiir.',
        'Tiada Tuhan selain Allah semata tiada sekutu bagi-Nya; milik-Nya kerajaan dan pujian, Dia menghidupkan dan mematikan serta Mahakuasa atas segala sesuatu.',
        10
      ),
    ],
  },
  {
    id: 'wrd_harian_5_sayyidul_istighfar',
    categoryId: 'wirid-harian',
    categoryLabel: 'Wirid Harian',
    title: 'Wirid Sayyidul Istighfar & Ajirna Minan Nar',
    composerOrSource: 'HR. Bukhari No. 6306 & Abu Dawud',
    recommendedTime: 'Pagi & Petang (7× Ajirna)',
    summary: 'Penghulu istighfar disertai doa pembebasan dari siksa api neraka.',
    repeatLabel: '7×',
    sections: [
      sec(
        'wsi_1',
        1,
        'Allahumma Ajirna Minan Nar (7×)',
        'اَللّٰهُمَّ أَجِرْنِيْ مِنَ النَّارِ',
        'Allaahumma ajirnii minan-naar (atau ajirnaa untuk jamaah).',
        'Ya Allah, lindungilah aku (kami) dari siksa api neraka.',
        7
      ),
    ],
  },
  {
    id: 'wrd_harian_6_imam_ghazali',
    categoryId: 'wirid-harian',
    categoryLabel: 'Wirid Harian',
    title: 'Wirid Harian Imam Al-Ghazali (1000× Mingguan)',
    composerOrSource: 'Hujjatul Islam Imam Al-Ghazali (Bidayatul Hidayah)',
    recommendedTime: 'Jumat – Kamis Harian',
    summary: 'Zikir pengingat harian dari Jumat (Ya Allah) hingga Kamis (Subhanallahil Azhim) masing-masing sesuai kelapangan waktu.',
    repeatLabel: '7 Hari Harian',
    sections: [
      sec(
        'wg_1',
        1,
        'Zikir Mingguan Imam Al-Ghazali',
        'يَا اَللّٰهُ ۞ اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ ۞ أَسْتَغْفِرُ اللّٰهَ الْعَظِيْمَ ۞ يَا حَيُّ يَا قَيُّوْمُ',
        'Jum’at: Yaa Allaah · Sabtu: Laa ilaaha illallaah · Ahad: Yaa Hayyu Yaa Qayyuum · Senin: Laa haula wa laa quwwata · Selasa: Shalawat · Rabu: Astaghfirullaah · Kamis: Subhaanallaah.',
        'Rangkaian zikir harian yang diajarkan Imam Al-Ghazali untuk menjaga keistiqamahan lisan dan hati setiap hari dalam sepekan.',
        1
      ),
    ],
  },
];

const SHALAWAT_WIRID_ENTRIES: WiridNuEntry[] = BUILTIN_SHALAWAT_LIST.map((shl) => ({
  id: `wrd_${shl.id}`,
  categoryId: 'shalawat',
  categoryLabel: 'Shalawat',
  title: `${shl.numberLabel}. ${shl.title}`,
  composerOrSource: shl.altName,
  recommendedTime: shl.recommendedCount,
  summary: shl.virtueSummary,
  repeatLabel: shl.recommendedCount,
  sections: shl.verses.map((v, idx) => ({
    id: `${shl.id}_sec_${idx + 1}`,
    sequence: idx + 1,
    title: v.title,
    repeatCount: 1,
    arabic: v.arabic,
    latin: v.latin,
    translation: v.translation,
    notes: v.notes,
  })),
}));

const ASMAUL_HUSNA_WIRID: WiridNuEntry[] = [
  {
    id: 'wrd_asma_1_nadhom',
    categoryId: 'asmaul-husna',
    categoryLabel: 'Asmaul Husna',
    title: 'Nadhom Asmaul Husna (KH. Amdjad Al-Hafidz / PWNU Jateng)',
    composerOrSource: 'KH. Amdjad Al-Hafidz',
    recommendedTime: 'Pembukaan Majelis & Doa Sebelum Belajar',
    summary: 'Lantunan Asmaul Husna 99 nama indah Allah SWT dengan pembuka Bismillahirrahmanirrahim.',
    repeatLabel: '99 Nama Suci',
    sections: [
      sec(
        'ah_1',
        1,
        'Bait Pembuka Nadhom Asmaul Husna',
        'بِسْمِ اللّٰهِ بَدَأْنَا وَالْحَمْدُ لِرَبِّنَا وَالصَّلَاةُ وَالسَّلَامُ لِلنَّبِيْ حَبِيْبِنَا يَا اللّٰهُ يَا رَبَّنَا أَنْتَ مَقْصُوْدُنَا رِضَاكَ مَطْلُوْبُنَا دُنْيَانَا وَأُخْرَانَا',
        'Bismillaahi bada’naa wal-hamdu lirabbinaa, wash-shalaatu was-salaamu lin-nabii habiibinaa. Yaa Allaahu yaa rabbanaa anta maqshuudunaa, ridhaaka mathluubunaa dunyaanaa wa ukhraanaa.',
        'Dengan nama Allah kami memulai, segala puji bagi Tuhan kami; shalawat dan salam untuk Nabi kekasih kami. Ya Allah, hanya Engkau tujuan kami dan ridha-Mu yang kami harapkan di dunia dan akhirat.',
        1
      ),
      sec(
        'ah_2',
        2,
        'Rangkaian Nama Suci Pembuka (Ya Rahman – Ya Mu’min)',
        'يَا رَحْمٰنُ يَا رَحِيْمُ يَا مَلِكُ يَا قُدُّوْسُ يَا سَلَامُ يَا مُؤْمِنُ يَا مُهَيْمِنُ يَا عَزِيْزُ',
        'Yaa Rahmaanu yaa Rahiim, yaa Maliku yaa Qudduus, yaa Salaamu yaa Mu’min, yaa Muhaiminu yaa ‘Aziiz.',
        'Wahai Yang Maha Pengasih, Maha Penyayang, Maha Merajai, Maha Suci, Maha Memberi Keselamatan, Maha Memberi Keamanan, Maha Memelihara, dan Maha Perkasa.',
        1
      ),
    ],
  },
  {
    id: 'wrd_asma_2_qusyairi',
    categoryId: 'asmaul-husna',
    categoryLabel: 'Asmaul Husna',
    title: 'Wirid Tawassul Asmaul Husna (Yaa Lathiif & Yaa Fattah)',
    composerOrSource: 'Kitab Khazinatul Asrar',
    recommendedTime: 'Saat Memohon Kemudahan Urusan & Kelembutan Hati',
    summary: 'Kombinasi wirid Asmaul Husna Yaa Lathiif (129×) dan Yaa Fattaah Yaa Razzaaq (11×/33×).',
    repeatLabel: '129× / 33×',
    sections: [
      sec(
        'ahq_1',
        1,
        'Zikir Yaa Lathiif (Kelembutan & Jalan Keluar)',
        'يَا لَطِيْفُ بِخَلْقِهٖ يَا عَلِيْمُ بِخَلْقِهٖ يَا خَبِيْرُ بِخَلْقِهٖ اُلْطُفْ بِنَا يَا لَطِيْفُ يَا عَلِيْمُ يَا خَبِيْرُ',
        'Yaa Lathiifu bikhalqih, yaa ‘Aliimu bikhalqih, yaa Khabiiru bikhalqih, ulthuf binaa yaa Lathiif yaa ‘Aliim yaa Khabiir.',
        'Wahai Yang Maha Lembut kepada makhluk-Nya, Maha Mengetahui dan Maha Teliti atas makhluk-Nya, berlemah-lembutlah kepada kami.',
        3
      ),
    ],
  },
  {
    id: 'wrd_asma_3_doa_penutup',
    categoryId: 'asmaul-husna',
    categoryLabel: 'Asmaul Husna',
    title: 'Doa Penutup Asmaul Husna',
    composerOrSource: 'Tradisi Majelis Asmaul Husna Nusantara',
    recommendedTime: 'Penutup pembacaan 99 Asmaul Husna',
    summary: 'Permohonan ampun, hidayah, dan kelapangan rezeki dengan wasilah nama-nama Allah yang agung.',
    repeatLabel: '1×',
    sections: [
      sec(
        'ahd_1',
        1,
        'Doa Penutup Asmaul Husna',
        'بِأَسْمَائِكَ الْحُسْنٰى اِغْفِرْ لَنَا ذُنُوْبَنَا وَلِوَالِدِيْنَا وَذُرِّيَّاتِنَا وَكَفِّرْ عَنْ سَيِّئَاتِنَا',
        'Bi-asmaa-ikal-husnaa ighfir lanaa dzunuubanaa wa liwaalidiinaa wa dzurriyyatinaa wa kaffir ‘an sayyi-aatinaa.',
        'Dengan keberkahan Asmaul Husna-Mu, ampunilah dosa-dosa kami, kedua orang tua kami, anak keturunan kami, dan hapuskanlah kesalahan kami.',
        1
      ),
    ],
  },
];

const ISTIGHOTSAH_ENTRIES: WiridNuEntry[] = [
  {
    id: 'wrd_ist_1_lengkap',
    categoryId: 'istighotsah',
    categoryLabel: 'Istighotsah & Mujahadah',
    title: 'Susunan Lengkap Istighotsah Nahdliyin (KH. M. Romli Tamim)',
    composerOrSource: 'KH. Muhammad Romli Tamim (Rejoso, Jombang)',
    recommendedTime: 'Malam Jumat / Mujahadah Bersama',
    summary: 'Rangkaian lengkap Istighotsah dari Al-Fatihah, Istighfar, Hauqalah, Shalawat Nariyah hingga doa munajat.',
    repeatLabel: '6 Tahap Inti',
    sections: [
      sec(
        'ist_1',
        1,
        'Pembukaan Al-Fatihah & Istighfar (3×)',
        'أَسْتَغْفِرُ اللّٰهَ الْعَظِيْمَ',
        'Astaghfirullaahal-‘azhiim (3×).',
        'Aku memohon ampun kepada Allah Yang Maha Agung.',
        3
      ),
      sec(
        'ist_2',
        2,
        'Hauqalah (3×)',
        'لَا حَوْلَ وَلَا قُوَّةَ إِلَّا بِاللّٰهِ الْعَلِيِّ الْعَظِيْمِ',
        'Laa haula wa laa quwwata illaa billaahil-‘aliyyil-‘azhiim.',
        'Tiada daya dan upaya melainkan dengan pertolongan Allah Yang Maha Tinggi lagi Maha Agung.',
        3
      ),
      sec(
        'ist_3',
        3,
        'Shalawat Istighotsah (3×)',
        'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِ سَيِّدِنَا مُحَمَّدٍ',
        'Allaahumma shalli ‘alaa sayyidinaa Muhammadin wa ‘alaa aali sayyidinaa Muhammad.',
        'Ya Allah, limpahkanlah shalawat atas junjungan kami Nabi Muhammad dan keluarganya.',
        3
      ),
      sec(
        'ist_4',
        4,
        'Tasbih Nabi Yunus (40× / 11×)',
        'يَا اَللّٰهُ يَا قَدِيْمُ ۞ لَا إِلٰهَ إِلَّا أَنْتَ سُبْحَانَكَ إِنِّيْ كُنْتُ مِنَ الظَّالِمِيْنَ',
        'Yaa Allaahu yaa Qadiim ۞ Laa ilaaha illaa anta subhaanaka innii kuntu minazh-zhaalimiin.',
        'Wahai Allah Yang Maha Terdahulu; tiada Tuhan selain Engkau, Mahasuci Engkau, sungguh aku termasuk orang yang zalim.',
        11
      ),
      sec(
        'ist_5',
        5,
        'Panggilan Pertolongan (Yaa Lathiif / Yaa Hafiizh / Yaa Hayyu Yaa Qayyuum)',
        'يَا حَيُّ يَا قَيُّوْمُ بِرَحْمَتِكَ أَسْتَغِيْثُ ۞ يَا لَطِيْفُ ۞ اَللّٰهُمَّ أَغِثْنَا',
        'Yaa Hayyu yaa Qayyuumu birahmatika astaghiits ۞ Yaa Lathiif ۞ Allaahumma aghitsnaa.',
        'Wahai Yang Mahahidup dan Maha Mengurus Makhluk, dengan rahmat-Mu kami memohon pertolongan. Ya Allah tolonglah kami.',
        3
      ),
      sec(
        'ist_6',
        6,
        'Doa Penutup Istighotsah',
        'سُبْحَانَكَ رَبَّنَا تَقَبَّلْ مِنَّا وَارْحَمْنَا وَانْصُرْ أُمَّةَ مُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ',
        'Subhaanaka rabbanaa taqabbal minnaa warhamnaa wanshur ummata Muhammadin shallallaahu ‘alaihi wa sallam.',
        'Mahasuci Engkau ya Tuhan kami, terimalah munajat kami, rahmatilah kami, dan tolonglah umat Nabi Muhammad SAW.',
        1
      ),
    ],
  },
  ...[
    ['wrd_ist_2_hasbunallah', 'Mujahadah Hasbunallah & Tawassul Qutb', 'Amaliyah Pondok Pesantren', 'Saat hajat mendesak', 'حَسْبُنَا اللّٰهُ وَنِعْمَ الْوَكِيْلُ', 'Hasbunallaahu wa ni‘mal-wakiil (450× atau 33×).', 'Cukuplah Allah menjadi Penolong kami dan Dia sebaik-baik Pelindung.', 33],
    ['wrd_ist_3_kafani', 'Mujahadah Kafani (KH. Abul Fadhol)', 'KH. Abul Fadhol Senori', 'Doa ketenangan batin', 'اَللّٰهُ كَافِيْنَا رَبُّنَا كَافِيْنَا', 'Allaahu kaafiinaa rabbunaa kaafiinaa.', 'Allah Maha Mencukupi kami dalam setiap kebutuhan dan perlindungan.', 11],
    ['wrd_ist_4_sholat_hajat', 'Rangkaian Mujahadah Shalat Hajat Malam', 'Tradisi Lailatul Ijtima’ NU', 'Sepertiga malam terakhir', 'يَا فَتَّاحُ يَا عَلِيْمُ اِفْتَحْ لَنَا بَابَ الْخَيْرِ', 'Yaa Fattaahu yaa ‘Aliimu iftah lanaa baabal-khair.', 'Wahai Yang Maha Pembuka lagi Maha Mengetahui, bukakanlah bagi kami pintu segala kebaikan.', 11],
    ['wrd_ist_5_mujahadah_ilmu', 'Mujahadah Penuntut Ilmu (Al-Fattah)', 'Tradisi Santri Tahfidz', 'Sebelum murajaah hafalan', 'رَبِّ اشْرَحْ لِيْ صَدْرِيْ وَيَسِّرْ لِيْ أَمْرِيْ', 'Rabbisy-rah lii shadrii wa yassir lii amrii.', 'Ya Tuhanku lapangkanlah dadaku dan mudahkanlah urusan belajarku.', 7],
    ['wrd_ist_6_tolak_wabah', 'Istighotsah Tolak Bala & Wabah (Li Khamsatun)', 'Syaikh Ahmad Al-Marzuqi', 'Saat menghadapi musibah', 'لِيْ خَمْسَةٌ أُطْفِئُ بِهَا حَرَّ الْوَبَاءِ الْحَاطِمَةِ', 'Lii khamsatun uthfii bihaa harral-wabaa-il-haathimah.', 'Aku bertawassul dengan kemuliaan lima sosok suci (Nabi, Ali, Fatimah, Hasan, Husain) memohon kepada Allah agar dihilangkan wabah.', 3],
    ['wrd_ist_7_doa_negeri', 'Istighotsah Keselamatan Bangsa & Masyarakat', 'LBM PBNU', 'Majelis Doa Kebangsaan', 'اَللّٰهُمَّ أَصْلِحْ وُلَاةَ أُمُوْرِنَا وَآمِنَّا فِيْ أَوْطَانِنَا', 'Allaahumma ashlih wulaata umuurinaa wa aaminnaa fii authaaninaa.', 'Ya Allah, perbaikilah para pemimpin kami dan anugerahkan keamanan di negeri kami.', 1],
  ].map(([id, title, composerOrSource, recommendedTime, arabic, latin, translation, rep]) => ({
    id: String(id),
    categoryId: 'istighotsah',
    categoryLabel: 'Istighotsah & Mujahadah',
    title: String(title),
    composerOrSource: String(composerOrSource),
    recommendedTime: String(recommendedTime),
    summary: String(translation),
    repeatLabel: `${rep}×`,
    sections: [sec(`${id}_s1`, 1, String(title), String(arabic), String(latin), String(translation), Number(rep))],
  })),
];

const RATIB_ENTRIES: WiridNuEntry[] = [
  {
    id: 'wrd_ratib_1_al_haddad',
    categoryId: 'ratib',
    categoryLabel: 'Ratib',
    title: 'Ratib al-Haddad',
    composerOrSource: 'Al-Imam Habib Abdullah bin Alwi al-Haddad',
    recommendedTime: 'Setelah Shalat Isya / Malam Jumat',
    summary: 'Ratib paling masyhur di Indonesia sebagai penjagaan iman, keluarga, dan kampung dari segala bala.',
    repeatLabel: '7 Bagian Inti',
    sections: [
      sec('rh_1', 1, 'Al-Fatihah, Ayat Kursi & Akhir Al-Baqarah', 'اَللّٰهُ لَا إِلٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّوْمُ ۞ آمَنَ الرَّسُوْلُ بِمَا أُنْزِلَ إِلَيْهِ مِنْ رَبِّهٖ', 'Allaaahu laa ilaaha illaa huwal-hayyul-qayyuum ۞ Aamanar-rasuulu bimaa unzila ilaihi mir-rabbih.', 'Membaca Al-Fatihah, Ayat Kursi, dan QS Al-Baqarah 285–286 dengan khusyuk.', 1),
      sec('rh_2', 2, 'Tahlil Ratib (3×)', 'لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهٗ لَا شَرِيْكَ لَهٗ لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ يُحْيِيْ وَيُمِيْتُ وَهُوَ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ', 'Laa ilaaha illallaahu wahdahuu laa syariika lahuu lahul-mulku wa lahul-hamdu yuhyii wa yumiitu wa huwa ‘alaa kulli syai-in qadiir.', 'Tiada Tuhan selain Allah semata, tiada sekutu bagi-Nya.', 3),
      sec('rh_3', 3, 'Tasbih & Tahmid (3×)', 'سُبْحَانَ اللّٰهِ وَالْحَمْدُ لِلّٰهِ وَلَا إِلٰهَ إِلَّا اللّٰهُ وَاللّٰهُ أَكْبَرُ', 'Subhaanallaahi wal-hamdulillaahi wa laa ilaaha illallaahu wallaahu akbar.', 'Mahasuci Allah, segala puji bagi Allah, tiada Tuhan selain Allah, Allah Mahabesar.', 3),
      sec('rh_4', 4, 'Subhanallahi Wabihamdih (3×)', 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهٖ سُبْحَانَ اللّٰهِ الْعَظِيْمِ', 'Subhaanallaahi wa bihamdihii subhaanallaahil-‘azhiim.', 'Mahasuci Allah dan segala puji bagi-Nya, Mahasuci Allah Yang Maha Agung.', 3),
      sec('rh_5', 5, 'Mohon Ampunan & Kelembutan (Rabbana Inna Nas-aluka)', 'رَبَّنَا اغْفِرْ لَنَا وَتُبْ عَلَيْنَا إِنَّكَ أَنْتَ التَّوَّابُ الرَّحِيْمُ', 'Rabbanagh-fir lanaa wa tub ‘alainaa innaka antat-tawwaabur-rahiim.', 'Ya Tuhan kami, ampunilah kami dan terimalah tobat kami.', 3),
      sec('rh_6', 6, 'Shalawat Ratib & Isti’adzah (3×)', 'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ اَللّٰهُمَّ صَلِّ عَلَيْهِ وَسَلِّمْ ۞ أَعُوْذُ بِكَلِمَاتِ اللّٰهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ', 'Allaahumma shalli ‘alaa Muhammadin allaahumma shalli ‘alaihi wa sallim ۞ A‘uudzu bikalimaatillaahit-taammaati min syarri maa khalaq.', 'Ya Allah limpahkan shalawat atas Nabi Muhammad. Aku berlindung dengan kalimat Allah yang sempurna.', 3),
      sec('rh_7', 7, 'Yaa Lathiifan Bikhalqih & Doa Penutup Ratib al-Haddad', 'يَا لَطِيْفًا بِخَلْقِهٖ يَا عَلِيْمًا بِخَلْقِهٖ يَا خَبِيْرًا بِخَلْقِهٖ اُلْطُفْ بِنَا يَا لَطِيْفُ يَا عَلِيْمُ يَا خَبِيْرُ', 'Yaa Lathiifan bikhalqihii yaa ‘Aliiman bikhalqihii yaa Khabiiran bikhalqihii ulthuf binaa yaa Lathiif yaa ‘Aliim yaa Khabiir.', 'Wahai Yang Maha Lembut, Maha Mengetahui dan Maha Waspada terhadap makhluk-Nya, berlemah-lembutlah kepada kami.', 3),
    ],
  },
  {
    id: 'wrd_ratib_2_al_attas',
    categoryId: 'ratib',
    categoryLabel: 'Ratib',
    title: 'Ratib al-Attas',
    composerOrSource: 'Al-Imam Habib Umar bin Abdurrahman al-Attas',
    recommendedTime: 'Setelah Subuh / Setelah Isya',
    summary: 'Ratib yang diawali surat Al-Fatihah dan akhir Surah Al-Hasyr disertai zikir penguat tauhid.',
    repeatLabel: '3 Bagian Inti',
    sections: [
      sec('ra_1', 1, 'Akhir Surah Al-Hasyr (21–24)', 'لَوْ أَنْزَلْنَا هٰذَا الْقُرْآنَ عَلٰى جَبَلٍ لَرَأَيْتَهٗ خَاشِعًا مُتَصَدِّعًا مِنْ خَشْيَةِ اللّٰهِ', 'Lau anzalnaa haadzal-Qur’aana ‘alaa jabalin lara-aitahuu khaasyi‘an mutashaddi‘an min khasy-yatillaah.', 'Sekiranya Kami turunkan Al-Qur’an ini kepada sebuah gunung, pasti kamu lihat ia tunduk terpecah belah karena takut kepada Allah.', 1),
      sec('ra_2', 2, 'Isti’adzah & Basmalah Ratib al-Attas', 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ بِسْمِ اللّٰهِ حَصَّنَّا بِاللّٰهِ بِسْمِ اللّٰهِ تَوَكَّلْنَا عَلَى اللّٰهِ', 'Bismillaahir-rahmaanir-rahiim, bismillaahi hashshannaa billaah, bismillaahi tawakkalnaa ‘alallaah.', 'Dengan nama Allah kami membentengi diri, dengan nama Allah kami bertawakal kepada Allah.', 3),
      sec('ra_3', 3, 'Doa Kebersihan Hati & Ridha Allah', 'يَا رَبَّنَا وَإِلٰهَنَا حَقِّقْ لَنَا فِيْكَ الرَّجَا وَأَزِلْ عَنَّا الْأَسٰى', 'Yaa rabbanaa wa ilaahanaa haqqiq lanaa fiikar-rajaa wa azil ‘annal-asaa.', 'Ya Tuhan kami, wujudkanlah harapan kami kepada-Mu dan lenyapkanlah kesedihan dari hati kami.', 1),
    ],
  },
  ...[
    ['wrd_ratib_3_al_idrus', 'Ratib al-Idrus (Syamsus Syumus)', 'Al-Imam Abdullah bin Abi Bakar al-Idrus', 'Setelah Ashar / Malam', 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهٖ سُبْحَانَ اللّٰهِ الْعَظِيْمِ أَسْتَغْفِرُ اللّٰهَ', 'Subhaanallaahi wa bihamdihii subhaanallaahil-‘azhiim astaghfirullaah.', 'Mahasuci Allah dan segala puji bagi-Nya, aku memohon ampun kepada Allah.', 3],
    ['wrd_ratib_4_syekh_abu_bakar', 'Ratib Syekh Abu Bakar bin Salim', 'Syekh Abu Bakar bin Salim', 'Malam Jumat', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَلَاةً تُزِيْلُ بِهَا الْهَمَّ وَالْغَمَّ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin shalaatan tuziilu bihal-hamma wal-ghamm.', 'Ya Allah limpahkanlah shalawat atas Nabi Muhammad yang menghilangkan kegelisahan dan duka.', 3],
    ['wrd_ratib_5_al_muhdhar', 'Ratib al-Muhdhar', 'Habib Umar al-Muhdhar', 'Ba’da Maghrib', 'يَا كَرِيْمُ يَا رَحِيْمُ يَا رَبَّ الْعَرْشِ الْعَظِيْمِ', 'Yaa Kariimu yaa Rahiimu yaa Rabbal-‘arsyil-‘azhiim.', 'Wahai Yang Maha Mulia, Maha Penyayang, Penguasa Arasy yang agung.', 7],
    ['wrd_ratib_6_an_nur_nusantara', 'Ratib Kiai Nusantara (Tawassul Masyaikh)', 'Tradisi Pesantren Jawa & Madura', 'Majelis Malam Selasa/Jumat', 'إِلٰى حَضْرَةِ النَّبِيِّ وَجَمِيْعِ الْمَشَايِخِ وَالْعُلَمَاءِ اَلْفَاتِحَةُ', 'Ilaa hadhratin-nabiyyi wa jamii‘il-masyaayikhi wal-‘ulamaa-i al-Faatihah.', 'Menghaturkan tawassul Al-Fatihah kepada Nabi Muhammad SAW, wali songo, dan para kiai.', 1],
  ].map(([id, title, composerOrSource, recommendedTime, arabic, latin, translation, rep]) => ({
    id: String(id),
    categoryId: 'ratib',
    categoryLabel: 'Ratib',
    title: String(title),
    composerOrSource: String(composerOrSource),
    recommendedTime: String(recommendedTime),
    summary: String(translation),
    repeatLabel: `${rep}×`,
    sections: [sec(`${id}_s1`, 1, String(title), String(arabic), String(latin), String(translation), Number(rep))],
  })),
];

const HIZIB_ENTRIES: WiridNuEntry[] = [
  {
    id: 'wrd_hizib_1_nashr',
    categoryId: 'hizib',
    categoryLabel: 'Hizib',
    title: 'Hizib Nashr (Imam Abul Hasan asy-Syadzili)',
    composerOrSource: 'Syekh Abul Hasan asy-Syadzili',
    recommendedTime: 'Setelah Subuh / Ashar (Dengan bimbingan guru)',
    summary: 'Hizib pertolongan ilahi untuk keteguhan hati menghadapi kesulitan dan tipu daya keburukan.',
    repeatLabel: '2 Rangkaian Inti',
    sections: [
      sec('hn_1', 1, 'Pembuka Keagungan & Kekuasaan Allah', 'اَللّٰهُمَّ بِسَطْوَةِ جَبَرُوْتِ قَهْرِكَ وَبِسُرْعَةِ إِغَاثَةِ نَصْرِكَ وَبِغَيْرَتِكَ لِانْتِهَاكِ حُرُمَاتِكَ', 'Allaahumma bisathwati jabaruuti qahrika wa bisur‘ati ighaatsati nashrik.', 'Ya Allah, dengan keperkasaan kuasa-Mu dan cepatnya pertolongan-Mu serta perlindungan-Mu atas kehormatan agama-Mu.', 1),
      sec('hn_2', 2, 'Penutup Kecukupan Hamba (Kaf Ha Ya Ain Shad)', 'كٰهٰيٰعٓصٓ كُفِيْنَا ۞ حٰمٓ عٓسٓقٓ حُمِيْنَا ۞ فَسَيَكْفِيْكَهُمُ اللّٰهُ وَهُوَ السَّمِيْعُ الْعَلِيْمُ', 'Kaaf Haa Yaa ‘Aiin Shaad kufiinaa, Haa Miim ‘Aiin Siin Qaaf humiinaa, fasayakfiikahumullaahu wa huwas-samii‘ul-‘aliim.', 'Cukuplah Allah menjadi pelindung kami dari segala keburukan, dan Dia Maha Mendengar lagi Maha Mengetahui.', 3),
    ],
  },
  {
    id: 'wrd_hizib_2_bahr',
    categoryId: 'hizib',
    categoryLabel: 'Hizib',
    title: 'Hizib Bahr (Imam Abul Hasan asy-Syadzili)',
    composerOrSource: 'Syekh Abul Hasan asy-Syadzili',
    recommendedTime: 'Saat Perjalanan Darat/Laut & Menghadap Masalah Berat',
    summary: 'Hizib yang disusun di Laut Merah memohon keselamatan perjalanan dan ketenteraman jiwa.',
    repeatLabel: '2 Rangkaian Inti',
    sections: [
      sec('hb_1', 1, 'Pujian Ketinggian & Ilmu Allah', 'يَا عَلِيُّ يَا عَظِيْمُ يَا حَلِيْمُ يَا عَلِيْمُ أَنْتَ رَبِّيْ وَعِلْمُكَ حَسْبِيْ', 'Yaa ‘Aliyyu yaa ‘Azhiim yaa Haliimu yaa ‘Aliim, anta rabbii wa ‘ilmuka hasbii.', 'Wahai Yang Maha Tinggi, Maha Agung, Maha Penyantun, lagi Maha Mengetahui; Engkaulah Tuhanku dan ilmu-Mu sudah mencukupiku.', 1),
      sec('hb_2', 2, 'Doa Kemudahan & Pengiring Perjalanan', 'سَخِّرْ لَنَا هٰذَا الْبَحْرَ كَمَا سَخَّرْتَ الْبَحْرَ لِمُوْسٰى وَسَخَّرْتَ النَّارَ لِإِبْرَاهِيْمَ', 'Sakhkhir lanaa haadzal-bahra kamaa sakhkhartal-bahra li Muusaa.', 'Tundukkanlah kemudahan urusan ini bagi kami sebagaimana Engkau menundukkan lautan bagi Nabi Musa AS.', 1),
    ],
  },
  ...[
    ['wrd_hizib_3_nawawi', 'Hizib Imam an-Nawawi (Hizbul Hafizhah)', 'Imam an-Nawawi', 'Penjagaan diri pagi-sore', 'تَحَصَّنْتُ بِذِي الْمُلْكِ وَالْمَلَكُوْتِ وَاعْتَصَمْتُ بِذِي الْعِزَّةِ وَالْجَبَرُوْتِ', 'Tahashshantu bidzil-mulki wal-malakuuti wa‘tashamtu bidzil-‘izzati wal-jabaruut.', 'Aku membentengi diriku kepada Pemilik kerajaan alam nyata dan ghaib dan bersandar pada Yang Maha Mulia.', 1],
    ['wrd_hizib_4_autad', 'Hizib Autad (Syekh Abdul Qadir al-Jailani)', 'Syekh Abdul Qadir al-Jailani', 'Penjagaan 4 penjuru', 'اَللّٰهُ الْكافِيْ رَبُّنَا الْكافِيْ قَصَدْنَا الْكافِيْ وَجَدْنَا الْكافِيْ', 'Allaahul-kaafii rabbunal-kaafii qashadnal-kaafii wajadnal-kaafii.', 'Allah Yang Maha Mencukupi, kami meniatkan pertolongan-Nya dan mendapati kecukupan-Nya dalam segala hal.', 3],
    ['wrd_hizib_5_barqi', 'Hizib al-Barqi', 'Ulama Thariqah Mu’tabarah', 'Benteng perjalanan & keluarga', 'سُبْحَانَ اللّٰهِ مَلِكِ الْحَقِّ الْمُبِيْنِ ۞ نُوْرُ اللّٰهِ يَحْفَظُنَا', 'Subhaanallaahi malikil-haqqil-mubiin ۞ Nuurullaahi yahfazhunaa.', 'Mahasuci Allah Raja yang Maha Benar lagi Nyata; cahaya penjagaan Allah senantiasa menaungi kami.', 3],
    ['wrd_hizib_6_ghazali', 'Hizib al-Ghazali (Doa Al-Fatihah)', 'Imam Al-Ghazali', 'Pembuka rezeki & ilmu', 'اَللّٰهُمَّ بِحَقِّ الْفَاتِحَةِ وَسِرِّهَا اِفْتَحْ لَنَا أَبْوَابَ الْخَيْرِ', 'Allaahumma bihaqqil-Faatihati wa sirrihaa iftah lanaa abwaabal-khair.', 'Ya Allah, dengan berkah Surah Al-Fatihah bukakanlah bagi kami pintu-pintu kebaikan.', 3],
    ['wrd_hizib_7_ikhfa', 'Hizib al-Ikhfa', 'Syekh Abul Hasan asy-Syadzili', 'Saat mencari ketenangan batin', 'أَعُوْذُ بِكَلِمَاتِ اللّٰهِ التَّامَّاتِ وَأَسْمَائِهِ الْحُسْنٰى', 'A‘uudzu bikalimaatillaahit-taammaati wa asmaa-ihil-husnaa.', 'Aku berlindung dengan kalimat Allah yang sempurna dan nama-nama-Nya yang indah.', 3],
    ['wrd_hizib_8_sakran', 'Hizib as-Sakran (Versi Ringkas)', 'Imam Abu Bakar as-Sakran', 'Pagi & Petang', 'عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيْمِ', '‘Alaihi tawakkaltu wa huwa rabbul-‘arsyil-‘azhiim.', 'Kepada-Nya aku bertawakal dan Dialah Tuhan Pemilik Arasy yang agung.', 3],
    ['wrd_hizib_9_andarus', 'Hizib al-Andarus / Khulasah Doa Keselamatan', 'Majmu’ Ahzab Nusantara', 'Penutup rangkaian hizib', 'اَللّٰهُمَّ احْرُسْنَا بِعَيْنِكَ الَّتِيْ لَا تَنَامُ', 'Allaahummah-rusnaa bi‘ainikal-latii laa tanaam.', 'Ya Allah, jagalah kami dengan pengawasan-Mu yang tidak pernah tidur.', 1],
  ].map(([id, title, composerOrSource, recommendedTime, arabic, latin, translation, rep]) => ({
    id: String(id),
    categoryId: 'hizib',
    categoryLabel: 'Hizib',
    title: String(title),
    composerOrSource: String(composerOrSource),
    recommendedTime: String(recommendedTime),
    summary: String(translation),
    repeatLabel: `${rep}×`,
    sections: [sec(`${id}_s1`, 1, String(title), String(arabic), String(latin), String(translation), Number(rep))],
  })),
];

const DALAIL_ENTRIES: WiridNuEntry[] = [
  ['wrd_dalail_01_muqaddimah', 'Muqaddimah & Istiftah Dalailul Khairat', 'Imam Muhammad bin Sulaiman al-Jazuli', 'Pembuka Hizib Harian', 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ وَصَلَّى اللّٰهُ عَلٰى سَيِّدِنَا مُحَمَّدٍ', 'Bismillaahir-rahmaanir-rahiim wa shallallaahu ‘alaa sayyidinaa Muhammad.', 'Pembuka membaca Dalailul Khairat dengan mengharap keberkahan 201 nama agung Rasulullah SAW.', 1],
  ['wrd_dalail_02_niat', 'Niat Membaca Dalailul Khairat', 'Imam al-Jazuli', 'Sebelum Hizib Pertama', 'نَوَيْتُ قِرَاءَةَ دَلَائِلِ الْخَيْرَاتِ ابْتِغَاءَ مَرْضَاتِ اللّٰهِ وَمَحَبَّةً لِرَسُوْلِ اللّٰهِ', 'Nawaitu qiraa-ata Dalaa-ilil-Khairaat ibtighaa-a mardhaatillaah.', 'Aku berniat membaca Dalailul Khairat semata mencari ridha Allah dan cinta kepada Rasulullah SAW.', 1],
  ['wrd_dalail_03_asma_nabi', 'Asma’un Nabi (201 Nama Mulia Rasulullah SAW)', 'Dalailul Khairat', 'Dibaca sebelum Hizib Senin', 'مُحَمَّدٌ أَحْمَدُ حَامِدٌ مَحْمُوْدٌ قَاسِمٌ عَاقِبٌ فَاتِحٌ خَاتِمٌ حَاشِرٌ', 'Muhammadun Ahmadun Haamidun Mahmuudun Qaasimun ‘Aaqibun Faatihun Khaatimun Haasyir.', 'Menyebut nama-nama mulia Baginda Nabi Muhammad SAW dengan penuh adab dan shalawat.', 1],
  ['wrd_dalail_04_senin', 'Hizib Hari Senin (Al-Hizbul Awwal)', 'Dalailul Khairat', 'Setiap Hari Senin', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَأَزْوَاجِهٖ وَذُرِّيَّتِهٖ كَمَا صَلَّيْتَ عَلٰى آلِ إِبْرَاهِيْمَ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin wa azwaajihii wa dzurriyyatih.', 'Ya Allah, limpahkanlah shalawat atas Nabi Muhammad, para istri, dan keturunan beliau.', 1],
  ['wrd_dalail_05_selasa', 'Hizib Hari Selasa (Al-Hizbuts Tsani)', 'Dalailul Khairat', 'Setiap Hari Selasa', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ بَحْرِ أَنْوَارِكَ وَمَعْدِنِ أَسْرَارِكَ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin bahri anwaarika wa ma‘dini asraarik.', 'Ya Allah limpahkanlah shalawat atas Nabi Muhammad lautan cahaya-Mu dan tambang rahasia-Mu.', 1],
  ['wrd_dalail_06_rabu', 'Hizib Hari Rabu (Al-Hizbuts Tsalits)', 'Dalailul Khairat', 'Setiap Hari Rabu', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ الَّذِيْ مَلَأْتَ قَلْبَهٗ مِنْ جَلَالِكَ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadinil-ladzii mala’ta qalbahuu min jalaalik.', 'Ya Allah limpahkan shalawat atas Nabi Muhammad yang Engkau penuhi hatinya dengan keagungan-Mu.', 1],
  ['wrd_dalail_07_kamis', 'Hizib Hari Kamis (Al-Hizbur Rabi’)', 'Dalailul Khairat', 'Setiap Hari Kamis', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ عَدَدَ مَا فِيْ عِلْمِ اللّٰهِ صَلَاةً دَائِمَةً', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin ‘adada maa fii ‘ilmillaahi shalaatan daa-imah.', 'Ya Allah limpahkan shalawat atas Nabi Muhammad sebanyak segala yang ada dalam ilmu Allah secara abadi.', 1],
  ['wrd_dalail_08_jumat', 'Hizib Hari Jumat (Al-Hizbul Khamis)', 'Dalailul Khairat', 'Setiap Hari Jumat', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِ سَيِّدِنَا مُحَمَّدٍ مَا ذَكَرَهُ الذَّاكِرُوْنَ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin maa dzakarahudz-dzaakiruun.', 'Ya Allah limpahkan shalawat atas Nabi Muhammad selama orang-orang yang berzikir menyebut namanya.', 1],
  ['wrd_dalail_09_sabtu', 'Hizib Hari Sabtu (Al-Hizbus Sadis)', 'Dalailul Khairat', 'Setiap Hari Sabtu', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ السَّابِقِ لِلْخَلْقِ نُوْرُهٗ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadinis-saabiqi lil-khalqi nuuruh.', 'Ya Allah limpahkan shalawat atas Nabi Muhammad yang cahayanya mendahului penciptaan makhluk.', 1],
  ['wrd_dalail_10_ahad', 'Hizib Hari Ahad (Al-Hizbus Sabi’)', 'Dalailul Khairat', 'Setiap Hari Ahad', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ مِفْتَاحِ بَابِ الرَّحْمَةِ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin miftaahi baabir-rahmah.', 'Ya Allah limpahkan shalawat atas Nabi Muhammad pembuka pintu rahmat.', 1],
  ['wrd_dalail_11_tsuluts', 'Hizib Penggenap Sepertiga Akhir', 'Dalailul Khairat', 'Lanjutan Hizib Ahad', 'اَللّٰهُمَّ ارْزُقْنَا شَفَاعَتَهٗ يَوْمَ الْقِيَامَةِ وَاحْشُرْنَا فِيْ زُمْرَتِهٖ', 'Allaahummar-zuqnaa syafaa‘atahuu yaumal-qiyaamati wah-syurnaa fii zumratih.', 'Ya Allah anugerahkan kami syafaatnya pada hari kiamat dan kumpulkan kami dalam barisannya.', 1],
  ['wrd_dalail_12_doa_khatam', 'Doa Khatam Dalailul Khairat', 'Imam al-Jazuli', 'Setelah selesai 7 Hizib', 'اَللّٰهُمَّ اشْرَحْ بِالصَّلَاةِ عَلَيْهِ صُدُوْرَنَا وَيَسِّرْ بِهَا أُمُوْرَنَا', 'Allaahummasy-rah bish-shalaati ‘alaihi shuduuranaa wa yassir bihaa umuuranaa.', 'Ya Allah lapangkanlah dada kami dan mudahkanlah urusan kami berkat bacaan shalawat atas beliau.', 1],
  ['wrd_dalail_13_ijazah', 'Tawassul & Hadiah Fatihah Mushannif Dalail', 'Sanad Pesantren Nusantara', 'Penutup Majelis Dalail', 'اَلْفَاتِحَةُ إِلٰى رُوْحِ الشَّيْخِ مُحَمَّدِ بْنِ سُلَيْمَانَ الْجَزُوْلِيِّ', 'Al-Faatihah ilaa ruuhisy-Syaikh Muhammad bin Sulaimaan al-Jazuuliy.', 'Menghadiahkan Surah Al-Fatihah kepada penyusun kitab Dalailul Khairat dan seluruh guru sanad.', 1],
].map(([id, title, composerOrSource, recommendedTime, arabic, latin, translation, rep]) => ({
  id: String(id),
  categoryId: 'dalail',
  categoryLabel: 'Dalailul Khairat',
  title: String(title),
  composerOrSource: String(composerOrSource),
  recommendedTime: String(recommendedTime),
  summary: String(translation),
  repeatLabel: `${rep}×`,
  sections: [sec(`${id}_s1`, 1, String(title), String(arabic), String(latin), String(translation), Number(rep))],
}));

const MANAQIB_ENTRIES: WiridNuEntry[] = [
  ['wrd_manaqib_01_tawassul', 'Tawassul Pembuka Manaqib & Al-Fatihah', 'Kitab al-Lujjainud Dani (Syaikh Ja’far al-Barzanji)', 'Pembuka Majelis Manaqiban', 'إِلٰى حَضْرَةِ النَّبِيِّ وَإِلٰى سُلْطَانِ الْأَوْلِيَاءِ الشَّيْخِ عَبْدِ الْقَادِرِ الْجَيْلَانِيِّ اَلْفَاتِحَةُ', 'Ilaa hadhratin-nabiyyi wa ilaa sulthaanil-auliyaa-isy-Syaikh ‘Abdil-Qaadir al-Jiilaaniy al-Faatihah.', 'Bertawassul dan menghadiahkan pahala Al-Fatihah dalam majelis dzikir mengenang keteladanan Syekh Abdul Qadir al-Jailani.', 1],
  ['wrd_manaqib_02_nasab', 'Manaqib 1 — Kelahiran & Nasab Mulia', 'Al-Lujjainud Dani', 'Bagian ke-1', 'وُلِدَ الشَّيْخُ عَبْدُ الْقَادِرِ الْجَيْلَانِيُّ بِجِيْلَانَ سَنَةَ إِحْدٰى وَسَبْعِيْنَ وَأَرْبَعِمِائَةٍ', 'Wulidasy-Syaikh ‘Abdul-Qaadir al-Jiilaaniyyu bi Jiilaana sanata ihdaa wa sab‘iina wa arba‘imi-ah.', 'Mengisahkan kelahiran Syekh Abdul Qadir di Jilan tahun 471 H serta nasab mulia dari Sayyidina Hasan dan Husain.', 1],
  ['wrd_manaqib_03_kejujuran', 'Manaqib 2 — Kejujuran Sejak Masa Remaja', 'Al-Lujjainud Dani', 'Bagian ke-2', 'اَللّٰهُمَّ انْشُرْ نَفَحَاتِ الرِّضْوَانِ عَلَيْهِ وَأَمِدَّنَا بِالْأَسْرَارِ الَّتِيْ أَوْدَعْتَهَا لَدَيْهِ', 'Allaahummansyur nafahaatir-ridhwaani ‘alaihi wa amiddanaa bil-asraar.', 'Meneladani keteguhan amanah ibunda untuk selalu berkata jujur meski di hadapan perampok gurun.', 1],
  ['wrd_manaqib_04_ilmu', 'Manaqib 3 — Ketekunan Menuntut Ilmu di Baghdad', 'Al-Lujjainud Dani', 'Bagian ke-3', 'تَفَقَّهَ فِي الْمَذْهَبَيْنِ الشَّافِعِيِّ وَالْحَنْبَلِيِّ حَتّٰى أَفْتٰى وَوَعَظَ', 'Tafaqqaha fil-madzhabainisy-Syaafi‘iyyi wal-Hanbaliyyi hattaa aftaa wa wa‘azh.', 'Kisah ketekunan mengkaji fikih, hadits, dan tasawuf hingga majelis nasihatnya dihadiri ribuan umat.', 1],
  ['wrd_manaqib_05_zuhud', 'Manaqib 4 — Zuhud, Dermawan & Pelayanan Umat', 'Al-Lujjainud Dani', 'Bagian ke-4', 'كَانَ يُطْعِمُ الْفُقَرَاءَ وَيَبْسُطُ يَدَهُ بِالصَّدَقَةِ فِيْ كُلِّ لَيْلَةٍ', 'Kaana yuth‘imul-fuqaraa-a wa yabsuthu yadahuu bish-shadaqati fii kulli lailah.', 'Teladan kedermawanan menyantuni fakir miskin serta menjaga adab tidak menolak siapa pun yang meminta pertolongan.', 1],
  ['wrd_manaqib_06_tawadhu', 'Manaqib 5 — Akhlak & Kerendahan Hati', 'Al-Lujjainud Dani', 'Bagian ke-5', 'قَالَ رَضِيَ اللّٰهُ عَنْهُ: طَرِيْقُنَا مَبْنِيٌّ عَلَى الْكِتَابِ وَالسُّنَّةِ وَالصِّدْقِ', 'Qaala radhiyallaahu ‘anhu: thariiqunaa mabniyyun ‘alal-Kitaabi was-Sunnati wash-shidq.', 'Prinsip utama ajaran beliau: berpegang teguh pada Al-Qur’an, Sunnah Nabi, kebersihan hati, dan ketulusan.', 1],
  ['wrd_manaqib_07_shalawat_jaelani', 'Qasidah & Shalawat Majelis Manaqib', 'Majelis Manaqiban Jawa Timur', 'Selingan Antar Bagian', 'اِبَادَ اللّٰهِ رِجَالَ اللّٰهِ أَغِيْثُوْنَا لِأَجْلِ اللّٰهِ', '‘Ibaadallaahi rijaalallaahi aghiitsuunaa li-ajlillaah.', 'Lantunan qasidah klasik memohon pertolongan Allah dan keberkahan majelis bersama kaum shalihin.', 1],
  ['wrd_manaqib_08_doa_manaqib_1', 'Doa Manaqib — Kelapangan Rezeki & Keturunan Shalih', 'Doa Penutup Manaqib NU', 'Setelah selesai membaca Manaqib', 'اَللّٰهُمَّ بِجَاهِ نَبِيِّكَ مُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ بَارِكْ لَنَا فِيْ أَرْزَاقِنَا وَذُرِّيَّاتِنَا', 'Allaahumma bijaahi nabiyyika Muhammadin baarik lanaa fii arzaaqinaa wa dzurriyyatinaa.', 'Ya Allah, dengan berkah Nabi Muhammad SAW, berkahilah rezeki, rumah tangga, dan anak keturunan kami.', 1],
  ['wrd_manaqib_09_doa_penutup', 'Doa Penutup Manaqib & Shalawat Badar', 'Tradisi Syukuran Warga', 'Penutup Majelis', 'رَبَّنَا تَقَبَّلْ مِنَّا وَارْزُقْنَا حُسْنَ الْخَاتِمَةِ وَالصَّلَاةُ وَالسَّلَامُ عَلَى النَّبِيِّ', 'Rabbanaa taqabbal minnaa warzuqnaa husnal-khaatimah.', 'Ya Tuhan kami, terimalah amal ibadah kami, kabulkan hajat baik tuan rumah, dan karuniakan husnul khatimah.', 1],
].map(([id, title, composerOrSource, recommendedTime, arabic, latin, translation, rep]) => ({
  id: String(id),
  categoryId: 'manaqib',
  categoryLabel: 'Manaqib Syekh Abdul Qadir',
  title: String(title),
  composerOrSource: String(composerOrSource),
  recommendedTime: String(recommendedTime),
  summary: String(translation),
  repeatLabel: `${rep}×`,
  sections: [sec(`${id}_s1`, 1, String(title), String(arabic), String(latin), String(translation), Number(rep))],
}));

export const WIRID_NU_ENTRIES: WiridNuEntry[] = [
  ...WIRID_HARIAN_ENTRIES,
  ...SHALAWAT_WIRID_ENTRIES,
  ...ASMAUL_HUSNA_WIRID,
  ...ISTIGHOTSAH_ENTRIES,
  ...RATIB_ENTRIES,
  ...HIZIB_ENTRIES,
  ...DALAIL_ENTRIES,
  ...MANAQIB_ENTRIES,
];
