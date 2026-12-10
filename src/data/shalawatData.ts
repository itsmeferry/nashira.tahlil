export type ShalawatCategory = 'Harian' | 'Maulid' | 'Tahlil' | 'Doa' | 'Mahallul Qiyam';

export interface ShalawatVerse {
  id: string;
  sequence: number;
  title: string;
  sectionCategory: string;
  arabic: string;
  latin: string;
  translation: string;
  notes?: string;
}

export interface ShalawatItem {
  id: string;
  numberLabel: string;
  title: string;
  altName: string;
  arabicSnippet: string;
  virtueSummary: string;
  recommendedCount: string;
  categories: ShalawatCategory[];
  verses: ShalawatVerse[];
  isCustom?: boolean;
  createdAt?: string;
}

export const SHALAWAT_CATEGORIES: Array<'Semua' | ShalawatCategory> = [
  'Semua',
  'Harian',
  'Maulid',
  'Tahlil',
  'Doa',
  'Mahallul Qiyam',
];

export const BUILTIN_SHALAWAT_LIST: ShalawatItem[] = [
  {
    id: 'shl_01_ibrahimiyah',
    numberLabel: '01',
    title: 'Shalawat Ibrahimiyah',
    altName: 'Shalawat Tasyahhud Utama',
    arabicSnippet: 'كَما صَلَّيْتَ عَلٰى إِبْرَاهِيْمَ',
    virtueSummary: 'Shalawat paling utama yang dibaca dalam tasyahhud akhir sholat dan wirid tahlil.',
    recommendedCount: '1× / 3× / 11×',
    categories: ['Harian', 'Doa'],
    verses: [
      {
        id: 'shl_01_v1',
        sequence: 1,
        title: 'Pembuka Shalawat Ibrahimiyah',
        sectionCategory: 'Shalawat & Keberkahan',
        arabic:
          'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِ سَيِّدِنَا مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى سَيِّدِنَا إِبْرَاهِيْمَ وَعَلٰى آلِ سَيِّدِنَا إِبْرَاهِيْمَ',
        latin:
          'Allaahumma shalli ‘alaa sayyidinaa Muhammadin wa ‘alaa aali sayyidinaa Muhammadin, kamaa shallaita ‘alaa sayyidinaa Ibraahiima wa ‘alaa aali sayyidinaa Ibraahiim.',
        translation:
          'Ya Allah, limpahkanlah rahmat kepada junjungan kami Nabi Muhammad dan keluarganya, sebagaimana Engkau melimpahkan rahmat kepada Nabi Ibrahim dan keluarganya.',
      },
      {
        id: 'shl_01_v2',
        sequence: 2,
        title: 'Penutup Keberkahan',
        sectionCategory: 'Shalawat & Keberkahan',
        arabic:
          'وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِ سَيِّدِنَا مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى سَيِّدِنَا إِبْرَاهِيْمَ وَعَلٰى آلِ سَيِّدِنَا إِبْرَاهِيْمَ فِي الْعَالَمِيْنَ إِنَّكَ حَمِيْدٌ مَجِيْدٌ',
        latin:
          'Wa baarik ‘alaa sayyidinaa Muhammadin wa ‘alaa aali sayyidinaa Muhammadin, kamaa baarakta ‘alaa sayyidinaa Ibraahiima wa ‘alaa aali sayyidinaa Ibraahiima fil-‘aalamiina innaka hamiidum-majiid.',
        translation:
          'Dan limpahkanlah keberkahan kepada Nabi Muhammad dan keluarganya sebagaimana Engkau memberkahi Nabi Ibrahim dan keluarganya di seluruh alam. Sesungguhnya Engkau Maha Terpuji lagi Maha Mulia.',
      },
    ],
  },
  {
    id: 'shl_02_nariyah',
    numberLabel: '02',
    title: 'Shalawat Nariyah',
    altName: 'Shalawat Tafrijiyah / Kamilah',
    arabicSnippet: 'تَنْحَلُّ بِهِ الْعُقَدُ',
    virtueSummary: 'Diamalkan untuk memohon kelapangan urusan, dihilangkan kesedihan, dan dipenuhi hajat.',
    recommendedCount: '1× / 11× / 41×',
    categories: ['Harian', 'Doa'],
    verses: [
      {
        id: 'shl_02_v1',
        sequence: 1,
        title: 'Permohonan Kelapangan Urusan',
        sectionCategory: 'Tawassul Kelapangan',
        arabic:
          'اَللّٰهُمَّ صَلِّ صَلَاةً كَامِلَةً وَسَلِّمْ سَلَامًا تَامًّا عَلٰى سَيِّدِنَا مُحَمَّدٍ الَّذِيْ تَنْحَلُّ بِهِ الْعُقَدُ وَتَنْفَرِجُ بِهِ الْكُرَبُ',
        latin:
          'Allaahumma shalli shalaatan kaamilatan wa sallim salaaman taamman ‘alaa sayyidinaa Muhammadinil-ladzii tanhallu bihil-‘uqadu wa tanfariju bihil-kurab.',
        translation:
          'Ya Allah, limpahkanlah shalawat yang sempurna dan salam yang paripurna kepada junjungan kami Nabi Muhammad, yang dengan berkahnya terurai segala ikatan kesulitan dan terlepas segala kesedihan.',
      },
      {
        id: 'shl_02_v2',
        sequence: 2,
        title: 'Terpenuhinya Hajat & Husnul Khatimah',
        sectionCategory: 'Tawassul Kelapangan',
        arabic:
          'وَتُقْضٰى بِهِ الْحَوَائِجُ وَتُنَالُ بِهِ الرَّغَائِبُ وَحُسْنُ الْخَوَاتِمِ وَيُسْتَسْقَى الْغَمَامُ بِوَجْهِهِ الْكَرِيْمِ وَعَلٰى آلِهِ وَصَحْبِهِ فِيْ كُلِّ لَمْحَةٍ وَنَفَسٍ بِعَدَدِ كُلِّ مَعْلُوْمٍ لَكَ',
        latin:
          'Wa tuqdhaa bihil-hawaa-iju wa tunaalu bihir-raghaa-ibu wa husnul-khawaatimi wa yustasqal-ghamaamu biwajhihil-kariimi wa ‘alaa aalihii wa shahbihii fii kulli lamhatin wa nafasin bi‘adadi kulli ma‘luumin-lak.',
        translation:
          'Dengan berkahnya dipenuhi segala hajat, diraih cita-cita mulia, dianugerahi akhir hayat yang baik (husnul khatimah), dan diturunkan hujan rahmat berkat kemuliaannya, serta kepada keluarga dan sahabatnya di setiap kedipan mata dan hembusan napas sebanyak pengetahuan-Mu.',
      },
    ],
  },
  {
    id: 'shl_03_munjiyat',
    numberLabel: '03',
    title: 'Shalawat Munjiyat',
    altName: 'Shalawat Penyelamat Majelis',
    arabicSnippet: 'تُنْجِيْنَا بِهَا مِنْ جَمِيْعِ الْأَهْوَالِ',
    virtueSummary: 'Sering menjadi pembuka doa tahlil agar jamaah diselamatkan dari marabahaya dan diangkat derajatnya.',
    recommendedCount: '1× / 3× / 11×',
    categories: ['Harian', 'Tahlil', 'Doa'],
    verses: [
      {
        id: 'shl_03_v1',
        sequence: 1,
        title: 'Memohon Keselamatan & Pembersihan Dosa',
        sectionCategory: 'Pembuka Doa Tahlil',
        arabic:
          'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَلَاةً تُنْجِيْنَا بِهَا مِنْ جَمِيْعِ الْأَهْوَالِ وَالْآفَاتِ وَتَقْضِيْ لَنَا بِهَا جَمِيْعَ الْحَاجَاتِ وَتُطَهِّرُنَا بِهَا مِنْ جَمِيْعِ السَّيِّئَاتِ',
        latin:
          'Allaahumma shalli ‘alaa sayyidinaa Muhammadin shalaatan tunjiinaa bihaa min jamii‘il-ahwaali wal-aafaati wa taqdhii lanaa bihaa jamii‘al-haajaati wa tuthahhirunaa bihaa min jamii‘is-sayyi-aat.',
        translation:
          'Ya Allah, limpahkanlah shalawat kepada junjungan kami Nabi Muhammad, shalawat yang menyelamatkan kami dari segala marabahaya dan musibah, memenuhi segala hajat kami, serta menyucikan kami dari segala keburukan.',
      },
      {
        id: 'shl_03_v2',
        sequence: 2,
        title: 'Mengangkat Derajat & Mengabulkan Cita',
        sectionCategory: 'Pembuka Doa Tahlil',
        arabic:
          'وَتَرْفَعُنَا بِهَا عِنْدَكَ أَعْلَى الدَّرَجَاتِ وَتُبَلِّغُنَا بِهَا أَقْصَى الْغَايَاتِ مِنْ جَمِيْعِ الْخَيْرَاتِ فِي الْحَيَاةِ وَبَعْدَ الْمَمَاتِ',
        latin:
          'Wa tarfa‘unaa bihaa ‘indaka a‘lad-darajaati wa tuballighunaa bihaa aqshal-ghaayaati min jamii‘il-khairaati fil-hayaati wa ba‘dal-mamaat.',
        translation:
          'Dan dengan shalawat itu Engkau angkat kami di sisi-Mu pada derajat tertinggi, serta Engkau sampaikan kami pada puncak segala kebaikan dalam hidup maupun sesudah wafat.',
      },
    ],
  },
  {
    id: 'shl_04_fatih',
    numberLabel: '04',
    title: 'Shalawat Al-Fatih',
    altName: 'Pembuka Pintu Rahmat & Cahaya',
    arabicSnippet: 'الْفَاتِحِ لِمَا أُغْلِقَ',
    virtueSummary: 'Memohon dibukanya pintu kebaikan yang tertutup dan petunjuk jalan yang lurus.',
    recommendedCount: '1× / 3× / 11×',
    categories: ['Harian', 'Tahlil'],
    verses: [
      {
        id: 'shl_04_v1',
        sequence: 1,
        title: 'Lafaz Shalawat Al-Fatih',
        sectionCategory: 'Wirid Pembuka Hati',
        arabic:
          'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ الْفَاتِحِ لِمَا أُغْلِقَ وَالْخَاتِمِ لِمَا سَبَقَ وَالنَّاصِرِ الْحَقَّ بِالْحَقِّ وَالْهَادِيْ إِلٰى صِرَاطِكَ الْمُسْتَقِيْمِ صَلَّى اللّٰهُ عَلَيْهِ وَعَلٰى آلِهِ وَأَصْحَابِهِ حَقَّ قَدْرِهِ وَمِقْدَارِهِ الْعَظِيْمِ',
        latin:
          'Allaahumma shalli wa sallim wa baarik ‘alaa sayyidinaa Muhammadinil-faatihi limaa ughliqa wal-khaatimi limaa sabaqa wan-naashiril-haqqa bil-haqqi wal-haadii ilaa shiraathikal-mustaqiimi shallallaahu ‘alaihi wa ‘alaa aalihii wa ash-haabihii haqqa qadrihii wa miqdaarihil-‘azhiim.',
        translation:
          'Ya Allah, limpahkanlah shalawat, salam, dan keberkahan kepada junjungan kami Nabi Muhammad, sang pembuka perkara yang terkunci, penutup para nabi terdahulu, pembela kebenaran dengan kebenaran, serta penunjuk ke jalan-Mu yang lurus. Semoga Allah melimpahkan rahmat atas beliau, keluarga, dan sahabatnya sesuai kedudukan dan keagungannya yang mulia.',
      },
    ],
  },
  {
    id: 'shl_05_thibbil_qulub',
    numberLabel: '05',
    title: 'Shalawat Thibbil Qulub',
    altName: 'Shalawat Syifa / Penenang Hati',
    arabicSnippet: 'طِبِّ الْقُلُوْبِ وَدَوَائِهَا',
    virtueSummary: 'Shalawat penyejuk batin dan doa kesembuhan jasmani maupun rohani.',
    recommendedCount: '3× / 7× / 11×',
    categories: ['Harian', 'Doa'],
    verses: [
      {
        id: 'shl_05_v1',
        sequence: 1,
        title: 'Doa Ketenangan Hati & Kesehatan Badan',
        sectionCategory: 'Shalawat Kesembuhan',
        arabic:
          'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ طِبِّ الْقُلُوْبِ وَدَوَائِهَا وَعَافِيَةِ الْأَبْدَانِ وَشِفَائِهَا وَنُوْرِ الْأَبْصَارِ وَضِيَائِهَا وَعَلٰى آلِهِ وَصَحْبِهِ وَسَلِّمْ',
        latin:
          'Allaahumma shalli ‘alaa sayyidinaa Muhammadin thibbil-quluubi wa dawaa-ihaa, wa ‘aafiyatil-abdaani wa syifaa-ihaa, wa nuuril-abshaari wa dhiyaa-ihaa, wa ‘alaa aalihii wa shahbihii wa sallim.',
        translation:
          'Ya Allah, limpahkanlah shalawat dan salam kepada junjungan kami Nabi Muhammad—penawar hati dan obatnya, kesembuhan raga dan penawarnya, serta cahaya mata hati dan sinarnya—juga kepada keluarga dan para sahabatnya.',
      },
    ],
  },
  {
    id: 'shl_06_badar',
    numberLabel: '06',
    title: 'Shalawat Badar',
    altName: 'Shalawat Ahli Badar (Karya KH. Ali Manshur)',
    arabicSnippet: 'صَلَاةُ اللّٰهِ سَلَامُ اللّٰهِ',
    virtueSummary: 'Masyhur dilantunkan bersama jamaah pada pembukaan majelis ilmu, tahlilan, dan selamatan kampung.',
    recommendedCount: '1× Lengkap / 3×',
    categories: ['Harian', 'Maulid'],
    verses: [
      {
        id: 'shl_06_v1',
        sequence: 1,
        title: 'Bait Pembuka Shalawatullah',
        sectionCategory: 'Pujian Pembuka',
        arabic:
          'صَلَاةُ اللّٰهِ سَلَامُ اللّٰهِ عَلٰى طٰهَ رَسُوْلِ اللّٰهِ ۞ صَلَاةُ اللّٰهِ سَلَامُ اللّٰهِ عَلٰى يٰسٓ حَبِيْبِ اللّٰهِ',
        latin:
          'Shalaatullaahi salaamullaah ‘alaa Thaaha Rasuulillaah ۞ Shalaatullaahi salaamullaah ‘alaa Yaasiin Habiibillaah.',
        translation:
          'Rahmat dan keselamatan Allah semoga tercurah atas Nabi Thaha utusan Allah; rahmat dan keselamatan Allah semoga tercurah atas Nabi Yasin kekasih Allah.',
      },
      {
        id: 'shl_06_v2',
        sequence: 2,
        title: 'Bait Tawassul Ahli Badar',
        sectionCategory: 'Tawassul Ahli Badar',
        arabic:
          'تَوَسَّلْنَا بِبِسْمِ اللّٰهِ وَبِالْهَادِيْ رَسُوْلِ اللّٰهِ ۞ وَكُلِّ مُجَاهِدٍ لِلّٰهِ بِأَهْلِ الْبَدْرِ يَا اَللّٰهُ',
        latin:
          'Tawassalnaa bibismillaah wa bil-Haadii Rasuulillaah ۞ Wa kulli mujaahidin lillaah bi ahlil-badri yaa Allaah.',
        translation:
          'Kami bertawassul dengan menyebut nama Allah, dengan Nabi pembawa petunjuk utusan Allah, serta seluruh pejuang di jalan Allah bersama ahli Badar, ya Allah.',
      },
      {
        id: 'shl_06_v3',
        sequence: 3,
        title: 'Bait Permohonan Perlindungan Umat',
        sectionCategory: 'Doa Keselamatan',
        arabic:
          'إِلٰهِيْ سَلِّمِ الْأُمَّةَ مِنَ الْآفَاتِ وَالنِّقْمَةِ ۞ وَمِنْ هَمٍّ وَمِنْ غُمَّةٍ بِأَهْلِ الْبَدْرِ يَا اَللّٰهُ',
        latin:
          'Ilaahii sallimil-ummah minal-aafaati wan-niqmah ۞ Wa min hammin wa min ghummah bi ahlil-badri yaa Allaah.',
        translation:
          'Ya Tuhanku, selamatkanlah umat ini dari segala wabah dan siksa, serta dari duka dan kesusahan, berkat kemuliaan ahli Badar, ya Allah.',
      },
      {
        id: 'shl_06_v4',
        sequence: 4,
        title: 'Bait Penutup Keluasan Rahmat',
        sectionCategory: 'Doa Keselamatan',
        arabic:
          'إِلٰهِيْ نَجِّنَا وَاكْشِفْ جَمِيْعَ أَذِيَّةٍ وَاصْرِفْ ۞ مَكَايِدَ الْعِدَا وَالْطُفْ بِأَهْلِ الْبَدْرِ يَا اَللّٰهُ',
        latin:
          'Ilaahii najjinaa waksyif jamii‘a adziyyatin washrif ۞ Makaayidal-‘idaa walthuf bi ahlil-badri yaa Allaah.',
        translation:
          'Ya Tuhanku, selamatkan kami, singkirkan segala gangguan, palingkan tipu daya musuh, dan berlemah-lembutlah kepada kami berkat ahli Badar, ya Allah.',
      },
    ],
  },
  {
    id: 'shl_07_asyghil',
    numberLabel: '07',
    title: 'Shalawat Asyghil',
    altName: 'Shalawat Keselamatan & Keadilan',
    arabicSnippet: 'وَأَشْغِلِ الظَّالِمِيْنَ بِالظَّالِمِيْنَ',
    virtueSummary: 'Mohon perlindungan agar jamaah diselamatkan dari keburukan orang-orang zalim.',
    recommendedCount: '3× / 7× / 11×',
    categories: ['Harian', 'Doa'],
    verses: [
      {
        id: 'shl_07_v1',
        sequence: 1,
        title: 'Lafaz Shalawat Asyghil',
        sectionCategory: 'Doa Perlindungan',
        arabic:
          'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَأَشْغِلِ الظَّالِمِيْنَ بِالظَّالِمِيْنَ وَأَخْرِجْنَا مِنْ بَيْنِهِمْ سَالِمِيْنَ وَعَلٰى آلِهِ وَصَحْبِهِ أَجْمَعِيْنَ',
        latin:
          'Allaahumma shalli ‘alaa sayyidinaa Muhammadin wa asyghilizh-zhaalimiina bizh-zhaalimiin, wa akhrijnaa min bainihim saalimiin, wa ‘alaa aalihii wa shahbihii ajma‘iin.',
        translation:
          'Ya Allah, limpahkanlah shalawat kepada junjungan kami Nabi Muhammad, sibukkanlah orang-orang zalim dengan sesama orang zalim, keluarkan kami dari tengah-tengah mereka dalam keadaan selamat, serta limpahkan pula kepada keluarga dan seluruh sahabat beliau.',
      },
    ],
  },
  {
    id: 'shl_08_jibril',
    numberLabel: '08',
    title: 'Shalawat Jibril',
    altName: 'Shalawat Pembuka Pintu Rezeki',
    arabicSnippet: 'صَلَّى اللّٰهُ عَلٰى مُحَمَّدٍ',
    virtueSummary: 'Shalawat ringkas yang ringan di lisan namun berat pahalanya sebagai zikir harian.',
    recommendedCount: '11× / 33× / 100×',
    categories: ['Harian', 'Tahlil'],
    verses: [
      {
        id: 'shl_08_v1',
        sequence: 1,
        title: 'Lafaz Shalawat Jibril',
        sectionCategory: 'Zikir Shalawat Ringkas',
        arabic: 'صَلَّى اللّٰهُ عَلٰى مُحَمَّدٍ ۞ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ',
        latin: 'Shallallaahu ‘alaa Muhammad ۞ Shallallaahu ‘alaihi wa sallam.',
        translation: 'Semoga rahmat Allah senantiasa tercurah atas Nabi Muhammad; semoga rahmat dan salam Allah tercurah atasnya.',
      },
    ],
  },
  {
    id: 'shl_09_nuridzati',
    numberLabel: '09',
    title: 'Shalawat Nuridzati',
    altName: 'Shalawat Cahaya Dzat (Imam Syadzili)',
    arabicSnippet: 'اَلنُّوْرِ الذَّاتِيْ وَالسِّرِّ السَّارِيْ',
    virtueSummary: 'Diamalkan untuk keteguhan iman, perlindungan diri, dan benteng spiritual keluarga.',
    recommendedCount: '3× / 7×',
    categories: ['Harian', 'Doa'],
    verses: [
      {
        id: 'shl_09_v1',
        sequence: 1,
        title: 'Lafaz Shalawat Nuridzati',
        sectionCategory: 'Shalawat Cahaya',
        arabic:
          'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ النُّوْرِ الذَّاتِيْ وَالسِّرِّ السَّارِيْ فِيْ سَائِرِ الْأَسْمَاءِ وَالصِّفَاتِ وَعَلٰى آلِهِ وَصَحْبِهِ وَسَلِّمْ',
        latin:
          'Allaahumma shalli wa sallim wa baarik ‘alaa sayyidinaa Muhammadinin-nuuridz-dzaatii was-sirris-saarii fii saa-iril-asmaa-i wash-shifaati wa ‘alaa aalihii wa shahbihii wa sallim.',
        translation:
          'Ya Allah, limpahkanlah shalawat, salam, dan keberkahan kepada junjungan kami Nabi Muhammad, cahaya Dzat dan rahasia yang mengalir pada seluruh nama dan sifat, beserta keluarga dan sahabatnya.',
      },
    ],
  },
  {
    id: 'shl_10_wahidiyah',
    numberLabel: '10',
    title: 'Shalawat Wahidiyah',
    altName: 'Shalawat Tawasul Ketenangan Hati',
    arabicSnippet: 'كَمَا هُوَ أَهْلُهُ',
    virtueSummary: 'Menguatkan rasa syukur kepada Allah dan kecintaan tulus kepada Rasulullah SAW.',
    recommendedCount: '3× / 7×',
    categories: ['Doa', 'Tahlil'],
    verses: [
      {
        id: 'shl_10_v1',
        sequence: 1,
        title: 'Lafaz Shalawat Wahidiyah',
        sectionCategory: 'Shalawat Munajat',
        arabic:
          'اَللّٰهُمَّ يَا وَاحِدُ يَا أَحَدُ يَا وَاجِدُ يَا جَوَادُ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِ سَيِّدِنَا مُحَمَّدٍ فِيْ كُلِّ لَمْحَةٍ وَنَفَسٍ بِعَدَدِ مَعْلُوْمَاتِ اللّٰهِ وَفُيُوْضَاتِهِ وَأَمْدَادِهِ',
        latin:
          'Allaahumma yaa Waahidu yaa Ahadu yaa Waajidu yaa Jawaad, shalli wa sallim wa baarik ‘alaa sayyidinaa Muhammadin wa ‘alaa aali sayyidinaa Muhammadin fii kulli lamhatin wa nafasin bi‘adadi ma‘luumaatillaahi wa fuyuudhaatihii wa amdaadih.',
        translation:
          'Ya Allah Yang Maha Esa, Yang Maha Tunggal, Yang Maha Ada, Yang Maha Pemurah, limpahkan shalawat, salam, dan berkah kepada junjungan kami Nabi Muhammad dan keluarganya pada tiap kedipan mata dan embusan napas sebanyak ilmu, limpahan rahmat, dan karunia-Mu.',
      },
    ],
  },
  {
    id: 'shl_11_badawiyah',
    numberLabel: '11',
    title: 'Shalawat Badawiyah (Nurul Anwar)',
    altName: 'Shalawat Syekh Ahmad Al-Badawi',
    arabicSnippet: 'نُوْرِ الْأَنْوَارِ وَسِرِّ الْأَسْرَارِ',
    virtueSummary: 'Dikenal pula sebagai Shalawat Nurul Anwar untuk penerang hati dan kemudahan menuntut ilmu.',
    recommendedCount: '1× / 3×',
    categories: ['Harian', 'Maulid'],
    verses: [
      {
        id: 'shl_11_v1',
        sequence: 1,
        title: 'Pembuka Nurul Anwar',
        sectionCategory: 'Pujian Cahaya Kenabian',
        arabic:
          'اَللّٰهُمَّ صَلِّ عَلٰى نُوْرِ الْأَنْوَارِ وَسِرِّ الْأَسْرَارِ وَتِرْيَاقِ الْأَغْيَارِ وَمِفْتَاحِ بَابِ الْيَسَارِ سَيِّدِنَا مُحَمَّدٍ الْمُخْتَارِ',
        latin:
          'Allaahumma shalli ‘alaa nuuril-anwaar, wa sirril-asraar, wa tiryaaqil-aghyaar, wa miftaahi baabil-yasaar, sayyidinaa Muhammadinil-mukhtaar.',
        translation:
          'Ya Allah, limpahkanlah rahmat kepada cahaya dari segala cahaya, rahasia dari segala rahasia, penawar duka, dan pembuka pintu kemudahan, yaitu junjungan kami Nabi Muhammad sang manusia pilihan.',
      },
      {
        id: 'shl_11_v2',
        sequence: 2,
        title: 'Kelanjutan Nikmat & Anugerah',
        sectionCategory: 'Pujian Cahaya Kenabian',
        arabic:
          'وَآلِهِ الْأَطْهَارِ وَأَصْحَابِهِ الْأَخْيَارِ عَدَدَ نِعَمِ اللّٰهِ وَإِفْضَالِهِ',
        latin:
          'Wa aalihil-ath-haar, wa ash-haabihil-akhyaar, ‘adada ni‘amillaahi wa ifdhaalih.',
        translation:
          'Beserta keluarga beliau yang suci dan para sahabat beliau yang mulia, sebanyak bilangan nikmat Allah dan karunia-Nya.',
      },
    ],
  },
  {
    id: 'shl_12_kubro',
    numberLabel: '12',
    title: 'Shalawat Kubro',
    altName: 'Shalawat Agung Para Auliya',
    arabicSnippet: 'أَلْفُ أَلْفِ صَلَاةٍ',
    virtueSummary: 'Untaian pujian agung beribu-ribu salam kepada Rasulullah SAW yang biasa dibaca pada majelis besar.',
    recommendedCount: '1× Lengkap',
    categories: ['Maulid', 'Doa'],
    verses: [
      {
        id: 'shl_12_v1',
        sequence: 1,
        title: 'Seribu Shalawat kepada Sang Kekasih',
        sectionCategory: 'Untaian Salam Agung',
        arabic:
          'أَلْفُ أَلْفِ صَلَاةٍ وَأَلْفُ أَلْفِ سَلَامٍ عَلَيْكَ يَا سَيِّدَ الْمُرْسَلِيْنَ ۞ أَلْفُ أَلْفِ صَلَاةٍ وَأَلْفُ أَلْفِ سَلَامٍ عَلَيْكَ يَا سَيِّدَ النَّبِيِّيْنَ',
        latin:
          'Alfu alfi shalaatin wa alfu alfi salaamin ‘alaika yaa sayyidal-mursaliin ۞ Alfu alfi shalaatin wa alfu alfi salaamin ‘alaika yaa sayyidan-nabiyyiin.',
        translation:
          'Berjuta-juta shalawat dan berjuta-juta salam tercurah kepadamu wahai pemimpin para rasul; berjuta-juta shalawat dan salam tercurah kepadamu wahai pemimpin para nabi.',
      },
      {
        id: 'shl_12_v2',
        sequence: 2,
        title: 'Salam bagi Pembawa Rahmat Semesta',
        sectionCategory: 'Untaian Salam Agung',
        arabic:
          'أَلْفُ أَلْفِ صَلَاةٍ وَأَلْفُ أَلْفِ سَلَامٍ عَلَيْكَ يَا رَحْمَةً لِلْعَالَمِيْنَ ۞ صَلَّى اللّٰهُ عَلَيْكَ وَسَلَّمَ يَا حَبِيْبَ رَبِّ الْعَالَمِيْنَ',
        latin:
          'Alfu alfi shalaatin wa alfu alfi salaamin ‘alaika yaa rahmatan lil-‘aalamiin ۞ Shallallaahu ‘alaika wa sallama yaa habiiba rabbil-‘aalamiin.',
        translation:
          'Berjuta-juta shalawat dan berjuta-juta salam tercurah kepadamu wahai pembawa rahmat bagi seluruh alam; semoga shalawat dan salam Allah tercurah atasmu wahai kekasih Tuhan semesta alam.',
      },
    ],
  },
  {
    id: 'shl_13_ummi',
    numberLabel: '13',
    title: 'Shalawat Ummi',
    altName: 'Shalawat Malam Jum’at',
    arabicSnippet: 'النَّبِيِّ الْأُمِّيِّ',
    virtueSummary: 'Dianjurkan dibaca di hari dan malam Jum’at untuk mempererat kecintaan kepada Nabi SAW.',
    recommendedCount: '11× / 80×',
    categories: ['Harian', 'Tahlil'],
    verses: [
      {
        id: 'shl_13_v1',
        sequence: 1,
        title: 'Lafaz Shalawat Ummi',
        sectionCategory: 'Amalan Hari Jum’at',
        arabic:
          'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ النَّبِيِّ الْأُمِّيِّ وَعَلٰى آلِهِ وَصَحْبِهِ وَسَلِّمْ تَسْلِيْمًا',
        latin:
          'Allaahumma shalli ‘alaa sayyidinaa Muhammadinin-nabiyyil-ummiyyi wa ‘alaa aalihii wa shahbihii wa sallim tasliimaa.',
        translation:
          'Ya Allah, limpahkanlah rahmat kepada junjungan kami Nabi Muhammad, nabi yang ummi, beserta keluarga dan para sahabat beliau, serta limpahkanlah salam penghormatan yang sempurna.',
      },
    ],
  },
  {
    id: 'shl_14_mahallul_qiyam',
    numberLabel: '14',
    title: 'Mahallul Qiyam (Ya Nabi Salam ‘Alaika)',
    altName: 'Syair Berdiri Maulid Nabi',
    arabicSnippet: 'يَا نَبِيْ سَلَامٌ عَلَيْكَ',
    virtueSummary: 'Dilantunkan berjamaah sambil berdiri penuh takzim saat pembacaan Maulid Al-Barzanji atau Simthud Duror.',
    recommendedCount: '1× Berjamaah',
    categories: ['Mahallul Qiyam', 'Maulid'],
    verses: [
      {
        id: 'shl_14_v1',
        sequence: 1,
        title: 'Salam Pembuka (Ya Nabi Salam ‘Alaika)',
        sectionCategory: 'Salam Takzim',
        arabic:
          'يَا نَبِيْ سَلَامٌ عَلَيْكَ ۞ يَا رَسُوْلْ سَلَامٌ عَلَيْكَ ۞ يَا حَبِيْبْ سَلَامٌ عَلَيْكَ ۞ صَلَوَاتُ اللّٰهِ عَلَيْكَ',
        latin:
          'Yaa Nabii salaamun ‘alaik ۞ Yaa Rasuul salaamun ‘alaik ۞ Yaa Habiib salaamun ‘alaik ۞ Shalawaatullaahi ‘alaik.',
        translation:
          'Wahai Nabi, salam sejahtera bagimu; wahai Rasul, salam sejahtera bagimu; wahai kekasih Allah, salam sejahtera bagimu; shalawat Allah senantiasa tercurah atasmu.',
      },
      {
        id: 'shl_14_v2',
        sequence: 2,
        title: 'Terbitnya Purnama Cahaya (Asyraqal Badru)',
        sectionCategory: 'Salam Takzim',
        arabic:
          'أَشْرَقَ الْبَدْرُ عَلَيْنَا ۞ فَاخْتَفَتْ مِنْهُ الْبُدُوْرُ ۞ مِثْلَ حُسْنِكَ مَا رَأَيْنَا ۞ قَطُّ يَا وَجْهَ السُّرُوْرِ',
        latin:
          'Asyraqal-badru ‘alainaa ۞ Fakhtafat minhul-buduur ۞ Mitsla husnika maa ra-ainaa ۞ Qaththu yaa wajhas-suruur.',
        translation:
          'Telah terbit bulan purnama menyinari kami, hingga purnama-purnama lain pun meredup di hadapannya. Keindahan seindah dirimu tak pernah kami saksikan sedikit pun, wahai wajah yang memancarkan kebahagiaan.',
      },
      {
        id: 'shl_14_v3',
        sequence: 3,
        title: 'Cahaya di Atas Cahaya (Anta Syamsun)',
        sectionCategory: 'Pujian & Harapan Syafaat',
        arabic:
          'أَنْتَ شَمْسٌ أَنْتَ بَدْرٌ ۞ أَنْتَ نُوْرٌ فَوْقَ نُوْرٍ ۞ أَنْتَ إِكْسِيْرٌ وَغَالِيْ ۞ أَنْتَ مِصْبَاحُ الصُّدُوْرِ',
        latin:
          'Anta syamsun anta badrun ۞ Anta nuurun fauqa nuur ۞ Anta iksiirun wa ghaalii ۞ Anta mishbaahush-shuduur.',
        translation:
          'Engkaulah bagai matahari, engkaulah bulan purnama, engkaulah cahaya di atas cahaya. Engkaulah permata hati yang amat berharga, engkaulah lentera penerang segala dada.',
      },
      {
        id: 'shl_14_v4',
        sequence: 4,
        title: 'Penutup Doa & Salam (Marhaban)',
        sectionCategory: 'Pujian & Harapan Syafaat',
        arabic:
          'مَرْحَبًا يَا نُوْرَ الْعَيْنِ ۞ مَرْحَبًا جَدَّ الْحُسَيْنِ ۞ يَا حَبِيْبِيْ يَا مُحَمَّدْ ۞ يَا عَرُوْسَ الْخَافِقَيْنِ',
        latin:
          'Marhaban yaa nuural-‘aini ۞ Marhaban jaddal-Husaini ۞ Yaa habiibii yaa Muhammad ۞ Yaa ‘aruusal-khaafiqain.',
        translation:
          'Selamat datang wahai cahaya mata, selamat datang wahai kakek Al-Husain. Wahai kekasihku Nabi Muhammad, wahai perhiasan mulia timur dan barat.',
      },
    ],
  },
  ...[
    ['shl_15_al_masyisyiyah', '15', 'Shalawat al-Masyisyiyah', 'Syekh Abdus Salam bin Masyisy', 'إِلٰهُنَا صَلِّ عَلٰى مَنْ مِنْهُ انْشَقَّتِ الْأَسْرَارُ', 'Permohonan ma’rifat, cahaya hati, dan keterbukaan batin menuju ridha Allah.', '1× / 3×', ['Maulid', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى مَنْ مِنْهُ انْشَقَّتِ الْأَسْرَارُ وَانْفَلَقَتِ الْأَنْوَارُ وَفِيْهِ ارْتَقَتِ الْحَقَائِقُ', 'Allaahumma shalli ‘alaa man minhun-syaqqatil-asraaru wanfalaqatil-anwaaru wa fiihir-taqatil-haqaa-iq.', 'Ya Allah, limpahkanlah shalawat atas beliau yang darinya memancar segala rahasia dan cahaya serta padanya hakikat makrifat terhimpun.'],
    ['shl_16_al_kamaliyah', '16', 'Shalawat al-Kamaliyah', 'Shalawat Kesempurnaan Tak Terhingga', 'عَدَدَ كَمَالِ اللّٰهِ وَكَمَا يَلِيْقُ بِكَمَالِهٖ', 'Diamalkan sebagai penutup wirid harian, setara pahalanya dengan bilangan kesempurnaan Allah.', '3× / 11× / 100×', ['Harian', 'Tahlil'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِهٖ عَدَدَ كَمَالِ اللّٰهِ وَكَمَا يَلِيْقُ بِكَمَالِهٖ', 'Allaahumma shalli wa sallim wa baarik ‘alaa sayyidinaa Muhammadin wa ‘alaa aalihii ‘adada kamaalillaahi wa kamaa yaliiqu bikamaalih.', 'Ya Allah, limpahkanlah shalawat, salam, dan berkah kepada Nabi Muhammad dan keluarganya sebanyak kesempurnaan-Mu.'],
    ['shl_17_mudhariyah', '17', 'Qasidah Shalawat al-Mudhariyah', 'Imam al-Bushiri', 'يَا رَبِّ صَلِّ عَلَى الْمُخْتَارِ مِنْ مُضَرٍ', 'Syair pujian agung kepada Rasulullah SAW yang biasa dibaca menjelang fajar atau majelis maulid.', '1× Lengkap', ['Maulid', 'Doa'] as ShalawatCategory[], 'يَا رَبِّ صَلِّ عَلَى الْمُخْتَارِ مِنْ مُضَرٍ وَالْأَنْبِيَا وَجَمِيْعِ الرُّسْلِ مَا ذُكِرُوْا', 'Yaa rabbi shalli ‘alal-mukhtaari min Mudharin wal-anbiyaa wa jamii‘ir-rusli maa dzukiruu.', 'Ya Tuhanku, limpahkanlah shalawat atas Nabi pilihan dari keturunan Mudhar beserta seluruh nabi dan rasul.'],
    ['shl_18_muhammadiyah', '18', 'Qasidah Shalawat al-Muhammadiyah', 'Imam al-Bushiri', 'مُحَمَّدٌ أَشْرَفُ الْأَعْرَابِ وَالْعَجَمِ', 'Menyanjung kemuliaan akhlak Nabi Muhammad sebagai pemuka seluruh manusia.', '1× / 3×', ['Maulid'] as ShalawatCategory[], 'مُحَمَّدٌ أَشْرَفُ الْأَعْرَابِ وَالْعَجَمِ ۞ مُحَمَّدٌ خَيْرُ مَنْ يَمْشِيْ عَلٰى قَدَمٍ', 'Muhammadun asyraful-a‘raabi wal-‘ajami ۞ Muhammadun khairu man yamsyii ‘alaa qadam.', 'Nabi Muhammad adalah semulia-mulia manusia bangsa Arab maupun non-Arab; sebaik-baik insan yang berjalan di muka bumi.'],
    ['shl_19_ulul_azmi', '19', 'Shalawat Ulul Azmi', 'Shalawat Para Rasul Utama', 'صَلَوَاتُ اللّٰهِ وَمَلَائِكَتِهٖ عَلٰى نَبِيِّنَا', 'Shalawat yang menyertakan para rasul Ulul Azmi sebagai wasilah keluasan rahmat.', '1× / 3×', ['Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آدَمَ وَنُوْحٍ وَإِبْرَاهِيْمَ وَمُوْسٰى وَعِيْسٰى وَمَا بَيْنَهُمْ مِنَ النَّبِيِّيْنَ وَالْمُرْسَلِيْنَ', 'Allaahumma shalli wa sallim ‘alaa sayyidinaa Muhammadin wa ‘alaa Aadama wa Nuuhin wa Ibraahiima wa Muusaa wa ‘Iisaa.', 'Ya Allah limpahkan shalawat dan salam atas Nabi Muhammad serta Nabi Adam, Nuh, Ibrahim, Musa, Isa, dan seluruh nabi serta rasul.'],
    ['shl_20_nuril_qiyamah', '20', 'Shalawat Nuril Qiyamah', 'Shalawat Penerang Alam Barzakh & Akhirat', 'عَدَدَ مَنْ مَضٰى مِنْ خَلْقِكَ وَمَنْ بَقِيَ', 'Memohon pertolongan agar cahaya iman tetap menyala hingga hari kebangkitan.', '3× / 7×', ['Tahlil', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ بِقَدْرِ حُسْنِهٖ وَجَمَالِهٖ وَعَدَدَ مَنْ مَضٰى مِنْ خَلْقِكَ وَمَنْ بَقِيَ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin biqadri husnihii wa jamaalihii wa ‘adada man madhaa min khalqika wa man baqiya.', 'Ya Allah limpahkanlah shalawat atas Nabi Muhammad seukuran kebaikan dan keindahannya sebanyak makhluk yang telah lalu dan yang tersisa.'],
    ['shl_21_bashair', '21', 'Shalawat Bashairil Khairat', 'Syekh Abdul Qadir al-Jailani', 'سَيِّدِنَا مُحَمَّدٍ بَشِيْرِ الْمُبَشِّرِيْنَ', 'Shalawat panjang pembawa kabar gembira dan penguat harapan rahmat Allah.', '1×', ['Doa', 'Harian'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ السَّابِقِ لِلْخَلْقِ نُوْرُهٗ وَرَحْمَةً لِلْعَالَمِيْنَ ظُهُوْرُهٗ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadinis-saabiqi lil-khalqi nuuruhuu wa rahmatan lil-‘aalamiina zhuhuuruh.', 'Ya Allah limpahkanlah shalawat atas Nabi Muhammad yang cahayanya mendahului makhluk dan kehadirannya menjadi rahmat bagi semesta alam.'],
    ['shl_22_syifa_khusus', '22', 'Shalawat Syifa (Habib Ahmad bin Umar)', 'Shalawat Penjagaan Kesehatan Batin & Lahir', 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ حَبِيْبِ الْمَحْبُوْبِ شَافِي الْعِلَلِ', 'Dibaca untuk memohon kesembuhan dari penyakit lahiriah maupun kegelisahan hati.', '3× / 7×', ['Harian', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ حَبِيْبِ الْمَحْبُوْبِ شَافِي الْعِلَلِ وَمُفَرِّجِ الْكُرُوْبِ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin habiibil-mahbuubi syaafil-‘ilali wa mufarrijil-kuruub.', 'Ya Allah limpahkan shalawat atas Nabi Muhammad sang kekasih yang dengan keberkahannya Allah menyembuhkan penyakit dan melapangkan kesusahan.'],
    ['shl_23_miftah_babir_rahmah', '23', 'Shalawat Miftah Babir Rahmah', 'Shalawat Pembuka Pintu Rahmat', 'مِفْتَاحِ بَابِ رَحْمَةِ اللّٰهِ عَدَدَ مَا فِيْ عِلْمِ اللّٰهِ', 'Shalawat ringkas pembuka keberkahan rezeki dan ilmu pengetahuan.', '11× / 33×', ['Harian', 'Tahlil'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ مِفْتَاحِ بَابِ رَحْمَةِ اللّٰهِ عَدَدَ مَا فِيْ عِلْمِ اللّٰهِ صَلَاةً وَسَلَامًا دَائِمَيْنِ بِدَوَامِ مُلْكِ اللّٰهِ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin miftaahi baabi rahmatillaah ‘adada maa fii ‘ilmillaahi shalaatan wa salaaman daa-imaini bidawaami mulkillaah.', 'Ya Allah limpahkanlah shalawat atas Nabi Muhammad sang pembuka pintu rahmat Allah sebanyak segala sesuatu dalam ilmu Allah.'],
    ['shl_24_in_am', '24', 'Shalawat In’am (Anugerah Nikmat)', 'Kitab Afdhalush Shalawat', 'صَلَاةً تَزِيْدُ بِهَا نِعَمَكَ عَلَيْنَا', 'Mengungkapkan syukur atas nikmat iman, Islam, dan pengajaran Al-Qur’an.', '3×', ['Harian', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِهٖ عَدَدَ إِنْعَامِ اللّٰهِ وَإِفْضَالِهٖ', 'Allaahumma shalli wa sallim wa baarik ‘alaa sayyidinaa Muhammadin wa ‘alaa aalihii ‘adada in‘aamillaahi wa ifdhaalih.', 'Ya Allah limpahkan shalawat, salam, dan berkah kepada Nabi Muhammad dan keluarganya sebanyak limpahan nikmat dan karunia Allah.'],
    ['shl_25_ghaits', '25', 'Shalawat al-Ghaits (Penurun Hujan Rahmat)', 'Majelis Istighotsah Nusantara', 'وَيُسْتَسْقَى الْغَمَامُ بِوَجْهِهِ الْكَرِيْمِ', 'Diamalkan saat kemarau panjang memohon turunnya hujan yang membawa berkah.', '11×', ['Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ الَّذِيْ اسْتَسْقٰى بِدُعَائِهِ الْغَمَامُ وَأَنْعَشَ بِبَرَكَتِهِ الْأَنَامُ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadinil-ladzis-tasqaa bidu‘aa-ihil-ghamaam.', 'Ya Allah limpahkan shalawat kepada Nabi Muhammad yang melalui doanya awan menurunkan hujan rahmat bagi seluruh alam.'],
    ['shl_26_adhimiyah', '26', 'Shalawat al-Azhimiyah', 'Sayyid Ahmad bin Idris', 'بِنُوْرِ وَجْهِ اللّٰهِ الْعَظِيْمِ', 'Shalawat agung pembuka hijab hati dan kedekatan batin dengan Rasulullah SAW.', '1× / 3×', ['Maulid', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ إِنِّيْ أَسْأَلُكَ بِنُوْرِ وَجْهِ اللّٰهِ الْعَظِيْمِ الَّذِيْ مَلَأَ أَرْكَانَ عَرْشِ اللّٰهِ الْعَظِيْمِ أَنْ تُصَلِّيَ عَلٰى مَوْلَانَا مُحَمَّدٍ ذِي الْقَدْرِ الْعَظِيْمِ', 'Allaahumma innii as-aluka binuuri wajhillaahil-‘azhiim an tushalliya ‘alaa maulaanaa Muhammadin dzil-qadril-‘azhiim.', 'Ya Allah, aku memohon dengan cahaya Dzat Allah Yang Maha Agung agar Engkau melimpahkan shalawat kepada junjungan kami Muhammad sang pemilik kedudukan agung.'],
    ['shl_27_quthubul_aqthab', '27', 'Shalawat Quthbul Aqthab', 'Habib Abdullah al-Haddad', 'صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ فِي الْأَوَّلِيْنَ وَالْآخِرِيْنَ', 'Shalawat penutup yang merangkum pujian dari awal penciptaan hingga akhir zaman.', '3×', ['Harian', 'Tahlil'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ فِي الْأَوَّلِيْنَ وَصَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ فِي الْآخِرِيْنَ وَصَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ فِي الْمَلَإِ الْأَعْلٰى إِلٰى يَوْمِ الدِّيْنِ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin fil-awwaliin wa shalli ‘alaa sayyidinaa Muhammadin fil-aakhiriin wa fil-mala-il-a‘laa ilaa yaumid-diin.', 'Ya Allah limpahkanlah shalawat kepada Nabi Muhammad pada golongan terdahulu, golongan akhir, dan di alam malaikat tertinggi hingga hari pembalasan.'],
    ['shl_28_rida', '28', 'Shalawat Ridha (Kesenangan Hati Rasulullah)', 'Shalawat Keridhaan Ilahi', 'وَارْضَ عَنِ الصَّحَابَةِ رِضَاءَ الرِّضَا', 'Shalawat memohon keridhaan Allah bagi umat, keluarga Nabi, dan seluruh sahabat.', '3×', ['Tahlil', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَلَاةَ الرِّضَا وَارْضَ عَنْ أَصْحَابِهٖ رِضَاءَ الرِّضَا', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin shalaatar-ridhaa wardha ‘an ash-haabihii ridhaa-ar-ridhaa.', 'Ya Allah limpahkan shalawat keridhaan kepada Nabi Muhammad dan ridhailah para sahabat beliau dengan keridhaan yang sempurna.'],
    ['shl_29_shohibun_nasab', '29', 'Shalawat Shahibun Nasabisy Syarif', 'Pujian Nasab Mulia Nabi SAW', 'صَاحِبِ النَّسَبِ الشَّرِيْفِ وَالْمَقَامِ الْمُنِيْفِ', 'Mengagungkan kesucian nasab dan kedudukan luhur Rasulullah SAW.', '3×', ['Maulid'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَاحِبِ النَّسَبِ الشَّرِيْفِ وَالْجَنَابِ الْمُنِيْفِ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin shaahibin-nasabisy-syariifi wal-janaabil-muniif.', 'Ya Allah limpahkanlah shalawat atas Nabi Muhammad sang pemilik garis keturunan mulia dan derajat yang luhur.'],
    ['shl_30_saadah', '30', 'Shalawat as-Sa’adah (Kebahagiaan Dunia Akhirat)', 'Imam an-Nabhani (Sa’adatud Darain)', 'صَلَاةً تُوْصِلُنَا بِهَا إِلٰى دَارِ السَّعَادَةِ', 'Diamalkan tiap malam Jumat untuk meraih ketenangan keluarga dan kebahagiaan akhirat.', '7× / 11×', ['Harian', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ مِفْتَاحِ بَابِ السَّعَادَةِ عَدَدَ مَا فِيْ عِلْمِ اللّٰهِ', 'Allaahumma shalli wa sallim wa baarik ‘alaa sayyidinaa Muhammadin miftaahi baabis-sa‘aadati ‘adada maa fii ‘ilmillaah.', 'Ya Allah limpahkanlah shalawat, salam, dan berkah kepada Nabi Muhammad pembuka pintu kebahagiaan sejati.'],
    ['shl_31_nahdliyah', '31', 'Shalawat Nahdliyah (Karya KH. Hasan Abdul Wafi)', 'Shalawat Khas Nahdlatul Ulama', 'تُرَغِّبُ وَتُنَشِّطُ بِهَا النَّفْسَ لِجِهَادِ النَّهْضَةِ', 'Shalawat wajib pada harlah dan acara Jam’iyyah Nahdlatul Ulama memohon semangat berkhidmat untuk umat.', '3× / 7×', ['Harian', 'Maulid'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَلَاةً تُرَغِّبُ وَتُنَشِّطُ وَتُحَمِّسُ بِهَا الْجِهَادَ لِإِحْيَاءِ وَإِعْلَاءِ دِيْنِ الْإِسْلَامِ', 'Allaahumma shalli ‘alaa sayyidinaa Muhammadin shalaatan turaghghibu wa tunasysyithu wa tuhammisu bihal-jihaada li-ihyaa-i wa i‘laa-i diinil-Islaami wa izh-haari sya‘aa-irihii ‘alaa thariiqati Jam‘iyyati Nahdlatil-‘Ulamaa.', 'Ya Allah limpahkan shalawat atas Nabi Muhammad yang membangkitkan semangat perjuangan menghidupkan syiar Islam melalui jalan Jam’iyyah Nahdlatul Ulama.'],
    ['shl_32_busyro', '32', 'Shalawat Busyro (Habib Segaf bin Hasan Baharun)', 'Shalawat Pembawa Kabar Gembira', 'صَلَاةً تُبَشِّرُنَا بِهَا وَأَهْلَنَا وَأَوْلَادَنَا', 'Dibaca rutin setelah Subuh agar hati dilapangkan dengan kabar baik dunia dan akhirat.', '11× / 41×', ['Harian', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى سَيِّدِنَا مُحَمَّدٍ صَاحِبِ الْبُشْرٰى صَلَاةً تُبَشِّرُنَا بِهَا وَأَهْلَنَا وَأَوْلَادَنَا وَجَمِيْعَ مَشَايِخِنَا وَمُعَلِّمِيْنَا وَطَلَبَتَنَا وَطَالِبَاتِنَا مِنْ يَوْمِنَا هٰذَا إِلٰى يَوْمِ الْآخِرَةِ', 'Allaahumma shalli wa sallim ‘alaa sayyidinaa Muhammadin shaahibil-busyraa shalaatan tubasysyirunaa bihaa wa ahlanaa wa aulaadanaa wa jamii‘a masyaayikhinaa.', 'Ya Allah limpahkan shalawat dan salam atas Nabi Muhammad pemilik kabar gembira; gembirakanlah kami, keluarga kami, anak-anak kami, dan para guru kami hingga hari akhirat.'],
    ['shl_33_huwannur', '33', 'Qasidah Huwannur (Al-Habib Ali al-Habsyi)', 'Shalawat Cahaya Hidayah Semesta', 'هُوَ النُّوْرُ يَهْدِي الْحَائِرِيْنَ ضِيَاؤُهٗ', 'Syair maulid yang melukiskan Nabi Muhammad sebagai pelita penuntun manusia menuju cahaya Ilahi.', '1×', ['Maulid'] as ShalawatCategory[], 'هُوَ النُّوْرُ يَهْدِي الْحَائِرِيْنَ ضِيَاؤُهٗ ۞ وَفِي الْحَشْرِ ظِلُّ الْمُرْسَلِيْنَ لِوَاؤُهٗ', 'Huwan-nuuru yahdil-haa-iriina dhiyaa-uhuu ۞ Wa fil-hasyri zhillul-mursaliina liwaa-uh.', 'Dialah sang cahaya yang sinarnya membimbing orang-orang kebingungan; di padang mahsyar panji para rasul menjadi naungannya.'],
    ['shl_34_tholaal_badru', '34', 'Qasidah Thala’al Badru ‘Alaina', 'Syair Penyambutan Kaum Anshar di Madinah', 'طَلَعَ الْبَدْرُ عَلَيْنَا مِنْ ثَنِيَّاتِ الْوَدَاعِ', 'Qasidah klasik penuh haru saat menyambut Rasulullah SAW tiba di Madinah al-Munawwarah.', '1× Berjamaah', ['Maulid', 'Mahallul Qiyam'] as ShalawatCategory[], 'طَلَعَ الْبَدْرُ عَلَيْنَا مِنْ ثَنِيَّاتِ الْوَدَاعِ ۞ وَجَبَ الشُّكْرُ عَلَيْنَا مَا دَعَا لِلّٰهِ دَاعٍ', 'Thala‘al-badru ‘alainaa min tsaniyyaatil-wadaa‘ ۞ Wajabasy-syukru ‘alainaa maa da‘aa lillaahi daa‘.', 'Telah terbit bulan purnama menyinari kami dari bukit Tsaniyatul Wada’; wajiblah bagi kami bersyukur selama masih ada penyeru ke jalan Allah.'],
    ['shl_35_li_khamsatun', '35', 'Qasidah Li Khamsatun Uthfii Biha', 'Tawassul Lima Sosok Suci Ahlul Bait (Syaikh Ahmad Al-Marzuqi)', 'لِيْ خَمْسَةٌ أُطْفِئُ بِهَا حَرَّ الْوَبَاءِ الْحَاطِمَةِ', 'Qasidah tawassul tolak bala masyhur NU menyebut Rasulullah SAW, Sayyidina Ali, Fatimah az-Zahra, Hasan, dan Husain.', '3× / 7×', ['Harian', 'Doa', 'Maulid'] as ShalawatCategory[], 'لِيْ خَمْسَةٌ أُطْفِئُ بِهَا حَرَّ الْوَبَاءِ الْحَاطِمَةِ ۞ اَلْمُصْطَفٰى وَالْمُرْتَضٰى وَابْنَاهُمَا وَالْفَاطِمَةُ', 'Lii khamsatun uthfii bihaa harral-wabaa-il-haathimah ۞ Al-Musthafaa wal-Murtadhaa wabnaahumaa wal-Faathimah.', 'Aku memiliki lima sosok mulia yang dengan wasilah keberkahannya aku memohon kepada Allah agar dipadamkan panasnya wabah dan musibah: Nabi Muhammad Al-Musthafa, Ali Al-Murtadha, kedua putra beliau (Hasan & Husain), dan Sayyidah Fatimah az-Zahra.'],
    ['shl_36_ya_robbibil_musthofa', '36', 'Shalawat Ya Robbibil Musthofa (Qasidah Burdah)', 'Munajat Penutup Qasidah Burdah Imam Al-Bushiri', 'يَا رَبِّ بِالْمُصْطَفٰى بَلِّغْ مَقَاصِدَنَا', 'Munajat penutup paling populer di majelis maulid Nusantara memohon terkabulnya hajat dan ampunan dosa.', '3× / 11×', ['Maulid', 'Doa', 'Tahlil'] as ShalawatCategory[], 'يَا رَبِّ بِالْمُصْطَفٰى بَلِّغْ مَقَاصِدَنَا ۞ وَاغْفِرْ لَنَا مَا مَضٰى يَا وَاسِعَ الْكَرَمِ ۞ مَوْلَايَ صَلِّ وَسَلِّمْ دَائِمًا أَبَدًا ۞ عَلٰى حَبِيْبِكَ خَيْرِ الْخَلْقِ كُلِّهِمِ', 'Yaa Rabbi bil-Musthafaa balligh maqaashidanaa ۞ Waghfir lanaa maa madhaa yaa waasi‘al-karami ۞ Maulaaya shalli wa sallim daa-iman abadan ۞ ‘Alaa habiibika khairil-khalqi kullihim.', 'Wahai Tuhanku, demi kemuliaan Nabi Al-Musthafa, sampaikanlah segala maksud baik kami dan ampunilah dosa-dosa kami yang telah lalu, wahai Dzat Yang Maha Luas kemurahan-Nya. Wahai Tuhanku, limpahkanlah shalawat dan salam selamanya atas kekasih-Mu sebaik-baik seluruh makhluk.'],
    ['shl_37_bahriyyah', '37', 'Shalawat Bahriyyah Kubra', 'Shalawat Lautan Cahaya & Keagungan Nabi SAW', 'صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ بَحْرِ أَنْوَارِكَ', 'Shalawat klasik Nusantara memuji Rasulullah SAW sebagai samudra cahaya, rahmat, dan hikmah Ilahi.', '1× / 3×', ['Harian', 'Doa'] as ShalawatCategory[], 'اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى سَيِّدِنَا مُحَمَّدٍ بَحْرِ أَنْوَارِكَ وَمَعْدِنِ أَسْرَارِكَ وَلِسَانِ حُجَّتِكَ وَعَرُوْسِ مَمْلَكَتِكَ وَإِمَامِ حَضْرَتِكَ', 'Allaahumma shalli wa sallim ‘alaa sayyidinaa Muhammadin bahri anwaarika wa ma‘dini asraarika wa lisaani hujjatika wa ‘aruusi mamlakatika wa imaami hadhratika.', 'Ya Allah limpahkanlah shalawat dan salam kepada junjungan kami Nabi Muhammad, samudra cahaya-Mu, tambang rahasia-Mu, penyampai hujah-Mu, permata kerajaan-Mu, dan imam di hadirat-Mu.'],
    ['shl_38_tarhim', '38', 'Shalawat Tarhim (Subuh Pesantren Nusantara)', 'Syaikh Mahmoud Khalil Al-Husary — Lantunan Menjelang Subuh', 'اَلصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا إِمَامَ الْمُجَاهِدِيْنَ', 'Shalawat penanda masuknya waktu fajar di masjid dan pesantren Nusantara untuk membangunkan hati beribadah.', '1× Sebelum Subuh', ['Harian', 'Doa'] as ShalawatCategory[], 'اَلصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا إِمَامَ الْمُجَاهِدِيْنَ يَا رَسُوْلَ اللّٰهِ ۞ اَلصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا نَاصِرَ الْهُدٰى يَا خَيْرَ خَلْقِ اللّٰهِ ۞ اَلصَّلَاةُ وَالسَّلَامُ عَلَيْكَ يَا شَفِيْعَ الْمُذْنِبِيْنَ يَا رَسُوْلَ اللّٰهِ ۞ رَبَّنَا اغْفِرْ لَنَا ذُنُوْبَنَا يَا اللّٰهُ', 'Ash-shalaatu was-salaamu ‘alaika yaa imaamal-mujaahidiina yaa Rasuulallaah ۞ Ash-shalaatu was-salaamu ‘alaika yaa naashiral-hudaa yaa khaira khalqillaah ۞ Ash-shalaatu was-salaamu ‘alaika yaa syafii‘al-mudznibiina yaa Rasuulallaah ۞ Rabbanaghfir lanaa dzunuubanaa yaa Allaah.', 'Shalawat dan salam semoga tercurah kepadamu wahai pemimpin para pejuang, wahai Rasulullah. Shalawat dan salam bagimu wahai penolong petunjuk kebenaran, wahai sebaik-baik makhluk Allah. Wahai Tuhan kami, ampunilah segala dosa kami ya Allah.'],
    ['shl_39_tanpo_waton', '39', 'Syair Tanpo Waton (Shalawat Kebangsaan)', 'KH. Abdurrahman Wahid (Gus Dur) — Pujian & Nasihat Moral', 'أَسْتَغْفِرُ اللّٰهَ رَبَّ الْبَرَايَا ۞ أَسْتَغْفِرُ اللّٰهَ مِنَ الْخَطَايَا', 'Syair legendaris pesantren Jawa karya Gus Dur yang memadukan istighfar, shalawat Nabi, dan nasihat kebajikan hidup.', '1× Majelis', ['Maulid', 'Harian'] as ShalawatCategory[], 'أَسْتَغْفِرُ اللّٰهَ رَبَّ الْبَرَايَا ۞ أَسْتَغْفِرُ اللّٰهَ مِنَ الْخَطَايَا ۞ رَبِّ زِدْنِيْ عِلْمًا نَافِعًا ۞ وَوَفِّقْنِيْ عَمَلًا صَالِحًا', 'Astaghfirullaaha Rabbal-baraayaa, astaghfirullaaha minal-khathaayaa, Rabbi zidnii ‘ilman naafi‘aa, wa waffiqnii ‘amalan shaalihaa. ۞ Ngawiti ingsun nglaras syi‘iran, kelawan muji maring Pangeran, kang paring rahmat lan kenikmatan, rino wengine tanpo petungan.', 'Aku memohon ampun kepada Allah Tuhan seluruh makhluk; aku memohon ampun kepada Allah dari segala kesalahan. Ya Tuhanku tambahkanlah bagiku ilmu yang bermanfaat dan anugerahilah aku amal saleh. (Kukasih mulai melantunkan syair pujian kepada Tuhan yang melimpahkan rahmat dan nikmat siang malam tanpa terhitung.)'],
    ['shl_40_salamullahi_ya_sadah', '40', 'Shalawat Ziarah Wali (Salāmullāhi Yā Sādah)', 'Doa Salam Pembuka Ziarah Makam Auliya & Leluhur', 'سَلَامُ اللّٰهِ يَا سَادَةْ مِنَ الرَّحْمٰنِ يَغْشَاكُمْ', 'Qasidah adab ziarah kubur para wali Allah, ulama, serta ahli kubur keluarga untuk memohon keberkahan dan syafaat.', '1× / 3× Ziarah', ['Tahlil', 'Doa'] as ShalawatCategory[], 'سَلَامُ اللّٰهِ يَا سَادَةْ مِنَ الرَّحْمٰنِ يَغْشَاكُمْ ۞ عِبَادَ اللّٰهِ جِئْنَاكُمْ قَصَدْنَاكُمْ طَلَبْنَاكُمْ ۞ تُعِيْنُوْنَا تُغِيْثُوْنَا بِهِمَّتِكُمْ وَجَدْوَاكُمْ', 'Salaamullaahi yaa saadah minar-Rahmaani yagh-syaakum ۞ ‘Ibaadallaahi ji-naakum qashadnaakum thalabnaakum ۞ Tu‘iinuunaa tughiitsuunaa bihimmatikum wa jadwaakum.', 'Salam sejahtera dari Allah semoga tercurah atas kalian wahai para kekasih Allah dari Dzat Yang Maha Pengasih. Wahai hamba-hamba Allah yang mulia, kami datang berziarah mengharap doa keberkahan dan kelapangan dari Allah melalui kemuliaan kalian.'],
  ].map(([id, numberLabel, title, altName, arabicSnippet, virtueSummary, recommendedCount, categories, arabic, latin, translation]) => ({
    id: String(id),
    numberLabel: String(numberLabel),
    title: String(title),
    altName: String(altName),
    arabicSnippet: String(arabicSnippet),
    virtueSummary: String(virtueSummary),
    recommendedCount: String(recommendedCount),
    categories: categories as ShalawatCategory[],
    verses: [
      {
        id: `${id}_v1`,
        sequence: 1,
        title: String(title),
        sectionCategory: (categories as ShalawatCategory[])[0] ?? 'Harian',
        arabic: String(arabic),
        latin: String(latin),
        translation: String(translation),
      },
    ],
  })),
];

export const CUSTOM_SHALAWAT_STORAGE_KEY = 'nashira_custom_shalawat_v1';

export function loadCustomShalawat(): ShalawatItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CUSTOM_SHALAWAT_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(
        (item): item is ShalawatItem =>
          Boolean(item) &&
          typeof item === 'object' &&
          typeof (item as ShalawatItem).id === 'string' &&
          typeof (item as ShalawatItem).title === 'string' &&
          Array.isArray((item as ShalawatItem).verses)
      )
      .map((item) => ({ ...item, isCustom: true }));
  } catch {
    return [];
  }
}

export function saveCustomShalawat(items: ShalawatItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CUSTOM_SHALAWAT_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage limit errors
  }
}

export function buildShalawatFromDraft(input: {
  title: string;
  altName?: string;
  arabicText: string;
  latinText: string;
  translationText: string;
  virtueSummary?: string;
  recommendedCount?: string;
  categories?: ShalawatCategory[];
  existingCount: number;
}): ShalawatItem {
  const num = input.existingCount + 1;
  const arabicParagraphs = input.arabicText
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
  const latinParagraphs = input.latinText
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);
  const transParagraphs = input.translationText
    .split(/\n{2,}/)
    .map((s) => s.trim())
    .filter(Boolean);

  const count = Math.max(arabicParagraphs.length, latinParagraphs.length, transParagraphs.length, 1);
  const idBase = `shl_custom_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;

  const verses: ShalawatVerse[] = Array.from({ length: count }, (_, idx) => ({
    id: `${idBase}_v${idx + 1}`,
    sequence: idx + 1,
    title: count === 1 ? input.title.trim() : `${input.title.trim()} — Bait ${idx + 1}`,
    sectionCategory: input.categories?.[0] ?? 'Harian',
    arabic: arabicParagraphs[idx] ?? arabicParagraphs[0] ?? '',
    latin: latinParagraphs[idx] ?? latinParagraphs[0] ?? '',
    translation: transParagraphs[idx] ?? transParagraphs[0] ?? '',
  }));

  const firstArabicWords = (verses[0]?.arabic || 'ﷺ').split(/\s+/).slice(0, 3).join(' ');

  return {
    id: idBase,
    numberLabel: String(num).padStart(2, '0'),
    title: input.title.trim(),
    altName: (input.altName ?? '').trim() || 'Koleksi Pribadi Jamaah',
    arabicSnippet: firstArabicWords,
    virtueSummary:
      (input.virtueSummary ?? '').trim() || 'Shalawat tambahan yang disimpan untuk majelis.',
    recommendedCount: (input.recommendedCount ?? '').trim() || '1× / 3×',
    categories: input.categories && input.categories.length > 0 ? input.categories : ['Harian'],
    verses,
    isCustom: true,
    createdAt: new Date().toISOString(),
  };
}

export function parseShalawatImportText(
  rawText: string,
  existingCount: number
): ShalawatItem[] {
  const trimmed = rawText.trim();
  if (!trimmed) return [];

  // 1. Try JSON first (array or single object)
  if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
    try {
      const parsed = JSON.parse(trimmed) as unknown;
      const arr = Array.isArray(parsed) ? parsed : [parsed];
      const imported: ShalawatItem[] = [];
      arr.forEach((rawItem, idx) => {
        if (!rawItem || typeof rawItem !== 'object') return;
        const obj = rawItem as Record<string, unknown>;
        const title = typeof obj.title === 'string' ? obj.title : '';
        if (!title.trim()) return;
        if (Array.isArray(obj.verses) && obj.verses.length > 0) {
          imported.push({
            id: `shl_imp_${Date.now()}_${idx}`,
            numberLabel: String(existingCount + imported.length + 1).padStart(2, '0'),
            title: title.trim(),
            altName:
              typeof obj.altName === 'string' && obj.altName.trim()
                ? obj.altName.trim()
                : 'Impor JSON',
            arabicSnippet:
              typeof obj.arabicSnippet === 'string' && obj.arabicSnippet.trim()
                ? obj.arabicSnippet.trim()
                : 'ﷺ',
            virtueSummary:
              typeof obj.virtueSummary === 'string' && obj.virtueSummary.trim()
                ? obj.virtueSummary.trim()
                : 'Shalawat hasil impor JSON.',
            recommendedCount:
              typeof obj.recommendedCount === 'string' && obj.recommendedCount.trim()
                ? obj.recommendedCount.trim()
                : '1× / 3×',
            categories: Array.isArray(obj.categories)
              ? (obj.categories.filter((c): c is ShalawatCategory =>
                  SHALAWAT_CATEGORIES.includes(c as ShalawatCategory)
                ) as ShalawatCategory[])
              : ['Harian'],
            verses: (obj.verses as Array<Record<string, unknown>>).map((v, vIdx) => ({
              id: `shl_imp_${Date.now()}_${idx}_v${vIdx + 1}`,
              sequence: vIdx + 1,
              title: typeof v.title === 'string' ? v.title : `${title.trim()} — Bait ${vIdx + 1}`,
              sectionCategory:
                typeof v.sectionCategory === 'string' ? v.sectionCategory : 'Shalawat Impor',
              arabic: typeof v.arabic === 'string' ? v.arabic : '',
              latin: typeof v.latin === 'string' ? v.latin : '',
              translation: typeof v.translation === 'string' ? v.translation : '',
            })),
            isCustom: true,
            createdAt: new Date().toISOString(),
          });
          return;
        }
        imported.push(
          buildShalawatFromDraft({
            title,
            altName: typeof obj.altName === 'string' ? obj.altName : 'Impor JSON',
            arabicText: typeof obj.arabic === 'string' ? obj.arabic : '',
            latinText: typeof obj.latin === 'string' ? obj.latin : '',
            translationText: typeof obj.translation === 'string' ? obj.translation : '',
            virtueSummary:
              typeof obj.virtueSummary === 'string' ? obj.virtueSummary : undefined,
            recommendedCount:
              typeof obj.recommendedCount === 'string' ? obj.recommendedCount : undefined,
            existingCount: existingCount + imported.length,
          })
        );
      });
      return imported;
    } catch {
      // Fallback to line-based format
    }
  }

  // 2. Pipe-delimited lines: Judul | Arab | Latin | Terjemahan
  const lines = trimmed
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  const items: ShalawatItem[] = [];
  for (const line of lines) {
    const parts = line.split('|').map((p) => p.trim());
    if (parts.length >= 2 && parts[0]) {
      items.push(
        buildShalawatFromDraft({
          title: parts[0],
          arabicText: parts[1] ?? '',
          latinText: parts[2] ?? '',
          translationText: parts[3] ?? '',
          existingCount: existingCount + items.length,
        })
      );
    }
  }
  return items;
}
