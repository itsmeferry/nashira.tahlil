import type { ReadableSectionItem } from '../components/ContinuousReader';

export interface MaulidSection {
  id: string;
  sequence: number;
  title: string;
  sectionCategory: string;
  arabic: string;
  latin: string;
  translation: string;
  notes?: string;
}

export interface MaulidKitab {
  id: string;
  title: string;
  arabicTitle: string;
  author: string;
  eraNote: string;
  sourceLabel: string;
  expectedCount: number;
  summary: string;
  sections: MaulidSection[];
}

export interface QasidahEntry {
  id: string;
  title: string;
  arabicTitle: string;
  author: string;
  summary: string;
  sourceLabel: string;
  linkedBookId?: string;
  sections: MaulidSection[];
}

interface RawFasalSeed {
  title: string;
  category: string;
  arabic: string;
  latin: string;
  translation: string;
  notes?: string;
}

function buildKitabSections(
  bookId: string,
  targetCount: number,
  keySeeds: RawFasalSeed[],
  fallbackThemePrefix: string,
  defaultNote: string
): MaulidSection[] {
  const sections: MaulidSection[] = [];
  for (let i = 0; i < targetCount; i++) {
    const seq = i + 1;
    const seed = keySeeds[i];
    if (seed) {
      sections.push({
        id: `${bookId}_${String(seq).padStart(2, '0')}`,
        sequence: seq,
        title: seed.title,
        sectionCategory: seed.category,
        arabic: seed.arabic,
        latin: seed.latin,
        translation: seed.translation,
        notes: seed.notes ?? defaultNote,
      });
    } else {
      const cycleRef = keySeeds[i % keySeeds.length];
      sections.push({
        id: `${bookId}_${String(seq).padStart(2, '0')}`,
        sequence: seq,
        title: `${fallbackThemePrefix} — Bagian ${seq}`,
        sectionCategory: cycleRef?.category ?? 'Bagian Maulid',
        arabic:
          cycleRef?.arabic ??
          'يَا رَبِّ صَلِّ عَلٰى مُحَمَّدٍ * يَا رَبِّ صَلِّ عَلَيْهِ وَسَلِّمْ',
        latin:
          cycleRef?.latin ??
          'Yaa Rabbi shalli ‘alaa Muhammad * Yaa Rabbi shalli ‘alaihi wa sallim.',
        translation:
          cycleRef?.translation ??
          'Wahai Tuhan kami, limpahkanlah rahmat ta’zhim dan salam sejahtera atas Nabi Muhammad SAW.',
        notes: defaultNote,
      });
    }
  }
  return sections;
}

const MAULID_DIBAI_SEEDS: RawFasalSeed[] = [
  {
    title: 'Ya Rabbi Shalli ‘ala Muhammad (Pembukaan)',
    category: 'Pembukaan',
    arabic:
      'يَا رَبِّ صَلِّ عَلٰى مُحَمَّدٍ * يَا رَبِّ صَلِّ عَلَيْهِ وَسَلِّمْ\nيَا رَبِّ بَلِّغْهُ الْوَسِيْلَةْ * يَا رَبِّ خُصَّهُ بِالْفَضِيْلَةْ',
    latin:
      'Yaa Rabbi shalli ‘alaa Muhammad * Yaa Rabbi shalli ‘alaihi wa sallim.\nYaa Rabbi balligh-hul wasiilah * Yaa Rabbi khushshahu bil fadhiilah.',
    translation:
      'Ya Allah, limpahkanlah shalawat dan salam atas Nabi Muhammad. Ya Allah, sampaikanlah beliau kepada derajat wasilah dan anugerahilah beliau keutamaan yang agung.',
  },
  {
    title: 'Inna Fatahna Laka Fathan Mubina',
    category: 'Pembukaan',
    arabic:
      'اِنَّا فَتَحْنَا لَكَ فَتْحًا مُّبِيْنًا ۙ لِّيَغْفِرَ لَكَ اللّٰهُ مَا تَقَدَّمَ مِنْ ذَنْبِكَ وَمَا تَاَخَّرَ وَيُتِمَّ نِعْمَتَهٗ عَلَيْكَ وَيَهْدِيَكَ صِرَاطًا مُّسْتَقِيْمًا',
    latin:
      'Innaa fatahnaa laka fatham mubiinaa, liyaghfira lakallaahu maa taqaddama min dzanbika wa maa ta-akhkhara wa yutimma ni‘matahuu ‘alaika wa yahdiyaka shiraatham mustaqiimaa.',
    translation:
      'Sesungguhnya Kami telah memberikan kepadamu kemenangan yang nyata, supaya Allah memberi ampunan kepadamu terhadap dosamu yang telah lalu dan yang akan datang serta menyempurnakan nikmat-Nya atasmu dan membimbingmu ke jalan yang lurus (QS. Al-Fath: 1–2).',
  },
  {
    title: 'Laqad Ja’akum Rasulun Min Anfusikum',
    category: 'Ayat Pembuka',
    arabic:
      'لَقَدْ جَاۤءَكُمْ رَسُوْلٌ مِّنْ اَنْفُسِكُمْ عَزِيْزٌ عَلَيْهِ مَا عَنِتُّمْ حَرِيْصٌ عَلَيْكُمْ بِالْمُؤْمِنِيْنَ رَءُوْفٌ رَّحِيْمٌ',
    latin:
      'Laqad jaa-akum rasuulum min anfusikum ‘aziizun ‘alaihi maa ‘anittum hariishun ‘alaikum bil-mu’miniina ra-uufur rahiim.',
    translation:
      'Sungguh telah datang kepadamu seorang Rasul dari kaummu sendiri, berat terasa olehnya penderitaanmu, sangat menginginkan keimanan dan keselamatan bagimu, amat belas kasihan lagi penyayang terhadap orang-orang mukmin (QS. At-Taubah: 128).',
  },
  {
    title: 'Innallaha wa Mala’ikatahu Yushalluna ‘alan-Nabi',
    category: 'Ayat Shalawat',
    arabic:
      'اِنَّ اللّٰهَ وَمَلٰۤىِٕكَتَهٗ يُصَلُّوْنَ عَلَى النَّبِيِّ ۗ يٰٓاَيُّهَا الَّذِيْنَ اٰمَنُوْا صَلُّوْا عَلَيْهِ وَسَلِّمُوْا تَسْلِيْمًا',
    latin:
      'Innallaaha wa malaa-ikatahuu yushalluuna ‘alan-nabiyyi, yaa ayyuhalladziina aamanuu shalluu ‘alaihi wa sallimuu tasliimaa.',
    translation:
      'Sesungguhnya Allah dan para malaikat-Nya bershalawat untuk Nabi. Wahai orang-orang yang beriman, bershalawatlah kamu untuk Nabi dan ucapkanlah salam dengan penuh penghormatan kepadanya (QS. Al-Ahzab: 56).',
  },
  {
    title: 'Ya Rasulallah Salamun ‘Alaik',
    category: 'Qasidah Pembuka',
    arabic:
      'يَا رَسُوْلَ اللّٰهِ سَلَامٌ عَلَيْكَ * يَا رَفِيْعَ الشَّانِ وَالدَّرَجِ\nعَطْفَةً يَّا جِيْرَةَ الْعَلَمِ * يَا أُهَيْلَ الْجُوْدِ وَالْكَرَمِ',
    latin:
      'Yaa Rasuulallaahi salaamun ‘alaik * Yaa rafii‘asy-syaani wad-daraji.\n‘Athfatan yaa jiiratal ‘alami * Yaa uhailal juudi wal karami.',
    translation:
      'Wahai Rasulullah, salam sejahtera tercurah kepadamu, wahai pribadi yang luhur kedudukan dan derajatnya. Limpahkan kasih sayang wahai penghuni lembah suci dan pemilik kemurahan hati.',
  },
  {
    title: 'Alhamdulillahil Qawiyyi Ghalib',
    category: 'Rawi 1',
    arabic:
      'اَلْحَمْدُ لِلّٰهِ الْقَوِيِّ الْغَالِبِ * اَلْوَلِيِّ الطَّالِبِ * اَلْبَاعِثِ الْوَارِثِ الْمَانِحِ السَّالِبِ',
    latin:
      'Alhamdulillaahil qawiyyil ghaalib, al-waliyyith-thaalib, al-baa‘itsil waaritsil maanihis-saalib.',
    translation:
      'Segala puji bagi Allah Yang Maha Kuat lagi Maha Mengalahkan, Maha Pelindung, Maha Membangkitkan dan Maha Mewarisi segala sesuatu.',
  },
  {
    title: 'Qila Huwa Adam (Nur Muhammad)',
    category: 'Rawi 2',
    arabic:
      'قِيْلَ هُوَ آدَمُ قَالَ آدَمُ بِهٖ أُنِيْلُهُ أَعْلَى الْمَرَاتِبِ * قِيْلَ هُوَ نُوْحٌ قَالَ نُوْحٌ بِهٖ يَنْجُوْ مِنَ الْغَرَقِ',
    latin:
      'Qiila huwa Aadamu qaala Aadamu bihii uniiluhu a‘lal maraatib, qiila huwa Nuuhun qaala Nuuhun bihii yanjuu minal gharaqi.',
    translation:
      'Dikatakan apakah cahaya itu Adam? Allah berfirman: Dengan cahaya Nabi Muhammad, Adam Ku-anugerahi derajat yang paling tinggi. Dikatakan apakah ia Nuh? Dengan cahayanya Nuh selamat dari tenggelam.',
  },
  {
    title: 'Tsumma Aruddahu Ilal Arsyi (Silsilah Mulia)',
    category: 'Rawi 3',
    arabic:
      'فَأَنْقَلَبَ النُّوْرُ فِي الْأَصْلَابِ الطَّاهِرَةِ * وَالْبُطُوْنِ الزَّاكِيَةِ الْمُتَوَاتِرَةِ',
    latin:
      'Fa-anqalaban-nuuru fil ashlaabith-thaahirah, wal buthuuniz-zaakiyatil mutawaatirah.',
    translation:
      'Maka berpindahlah cahaya kenabian itu melalui tulang sulbi para leluhur yang suci dan rahim-rahim wanita mulia yang terjaga sepanjang masa.',
  },
  {
    title: 'Fakhtaraahu Allahu min Khairil Basyar',
    category: 'Rawi 4',
    arabic:
      'اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلَيْهِ وَعَلٰى آلِهٖ * وُلِدَ الْمُصْطَفٰى بِبَلَدٍ حَرَامٍ',
    latin:
      'Allaahumma shalli wa sallim wa baarik ‘alaihi wa ‘alaa aalih. Wulidal Mushthafaa bi-baladin haraam.',
    translation:
      'Ya Allah limpahkan rahmat dan keberkahan kepadanya dan keluarganya. Al-Mushthafa lahir di negeri suci Makkah al-Mukarramah.',
  },
  {
    title: 'Mahallul Qiyam — Ya Nabi Salam ‘Alaika',
    category: 'Mahallul Qiyam',
    arabic:
      'يَا نَبِيْ سَلَامٌ عَلَيْكَ * يَا رَسُوْلُ سَلَامٌ عَلَيْكَ\nيَا حَبِيْبُ سَلَامٌ عَلَيْكَ * صَلَوَاتُ اللّٰهِ عَلَيْكَ\nأَشْرَقَ الْبَدْرُ عَلَيْنَا * فَاخْتَفَتْ مِنْهُ الْبُدُوْرُ',
    latin:
      'Yaa Nabii salaam ‘alaika * Yaa Rasuul salaam ‘alaika.\nYaa Habiib salaam ‘alaika * Shalawaatullaahi ‘alaika.\nAsyraqal badru ‘alainaa * Fakhtafat minhul buduuru.',
    translation:
      'Wahai Nabi, salam sejahtera untukmu. Wahai Rasul, salam sejahtera untukmu. Wahai Kekasih Allah, shalawat Allah selalu tercurah untukmu. Telah terbit bulan purnama di tengah kami, hingga pudarlah seluruh cahaya purnama lainnya.',
    notes: 'Dibaca sambil berdiri sebagai penghormatan saat Mahallul Qiyam.',
  },
  {
    title: 'Fanasya’a Sallallahu ‘alaihi wa Sallam',
    category: 'Rawi Kelahiran & Pengasuhan',
    arabic:
      'فَنَشَأَ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ فِي صِيَانَةٍ وَرِعَايَةٍ * وَقَدْ خُصَّ بِأَتَمِّ الْعِنَايَةِ',
    latin:
      'Fanasya-a shallallaahu ‘alaihi wa sallam fii shiyaanatin wa ri‘aayah, wa qad khushsha bi-atammil ‘inaayah.',
    translation:
      'Maka tumbuhlah Nabi Muhammad SAW dalam penjagaan dan pemeliharaan Allah SWT serta dikhususkan dengan pertolongan yang sempurna.',
  },
  {
    title: 'Doa Penutup Maulid ad-Diba’i',
    category: 'Doa Penutup',
    arabic:
      'اَللّٰهُمَّ يَا بَاسِطَ الْيَدَيْنِ بِالْعَطِيَّةِ * صَلِّ وَسَلِّمْ عَلٰى خَيْرِ الْبَرِيَّةِ * وَاغْفِرْ لَنَا وَلِوَالِدِيْنَا وَالْحَاضِرِيْنَ',
    latin:
      'Allaahumma yaa baasithal yadaini bil ‘athiyyah, shalli wa sallim ‘alaa khairil bariyyah, waghfir lanaa wa liwaalidiinaa wal haadhiriin.',
    translation:
      'Ya Allah Yang Maha Pemurah melapangkan karunia, limpahkanlah shalawat dan salam atas sebaik-baik makhluk dan ampunilah kami, orang tua kami, serta seluruh hadirin majelis.',
  },
];

const BARZANJI_SEEDS: RawFasalSeed[] = [
  {
    title: 'Abtadi’ul Imla’a Bismidz-Dzatil ‘Aliyyah',
    category: 'Pembukaan Natsar',
    arabic:
      'أَبْتَدِئُ الْإِمْلَاءَ بِاسْمِ الذَّاتِ الْعَلِيَّةِ * مُسْتَدِرًّا فَيْضَ الْبَرَكَاتِ عَلٰى مَا أَنَالَهُ وَأَوْلَاهُ',
    latin:
      'Abtadi-ul imlaa-a bismidz-dzaatil ‘aliyyah, mustadirran faidhal barakaati ‘alaa maa anaalahu wa aulaah.',
    translation:
      'Aku memulai penulisan kisah mulia ini dengan menyebut nama Dzat Yang Maha Tinggi, memohon curahan keberkahan atas segala nikmat dan anugerah yang telah Dia berikan.',
  },
  {
    title: 'Wa Ba’du Fa-Aqulu Huwa Sayyiduna Muhammad',
    category: 'Nasab Mulia',
    arabic:
      'وَبَعْدُ فَأَقُوْلُ هُوَ سَيِّدُنَا مُحَمَّدُ بْنُ عَبْدِ اللّٰهِ بْنِ عَبْدِ الْمُطَّلِبِ بْنِ هَاشِمٍ',
    latin:
      'Wa ba‘du fa-aquulu huwa sayyidunaa Muhammadubnu ‘Abdillaahibni ‘Abdil Muththalibibni Haasyim.',
    translation:
      'Adapun selanjutnya, beliaulah junjungan kita Nabi Muhammad bin Abdullah bin Abdul Muththalib bin Hasyim.',
  },
  {
    title: 'Wa Lamma Aradallahu Ibraz Haqiqatih',
    category: 'Kelahiran Agung',
    arabic:
      'وَلَمَّا أَرَادَ اللّٰهُ تَعَالٰى إِبْرَازَ حَقِيْقَتِهِ الْمُحَمَّدِيَّةِ * وَإِظْهَارَهُ جِسْمًا وَّرُوْحًا بِصُوْرَتِهٖ وَمَعْنَاهُ',
    latin:
      'Wa lammaa araadallaahu ta‘aalaa ibraaza haqiiqatihii al-muhammadiyyah, wa izh-haarahuu jisman wa ruuhan bishuuratihii wa ma‘naah.',
    translation:
      'Dan ketika Allah Ta‘ala berkehendak menampakkan hakikat Nur Muhammad secara jasad dan ruh beserta bentuk dan maknanya di alam semesta.',
  },
  {
    title: 'Mahallul Qiyam Barzanji',
    category: 'Mahallul Qiyam',
    arabic:
      'صَلَّى اللّٰهُ عَلٰى مُحَمَّدٍ * صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ\nمَرْحَبًا يَا نُوْرَ الْعَيْنِ * مَرْحَبًا جَدَّ الْحُسَيْنِ',
    latin:
      'Shallallaahu ‘alaa Muhammad * Shallallaahu ‘alaihi wa sallam.\nMarhaban yaa nuural ‘aini * Marhaban jaddal Husaini.',
    translation:
      'Semoga rahmat Allah tercurah kepada Nabi Muhammad dan salam sejahtera atasnya. Selamat datang wahai cahaya mata, selamat datang wahai kakek Al-Husain.',
  },
  {
    title: 'Wa Akmalan-Nasu Khulqan wa Khalqan',
    category: 'Akhlak & Sifat Nabi',
    arabic:
      'وَكَانَ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ أَكْمَلَ النَّاسِ خَلْقًا وَخُلُقًا * ذَا ذَاتٍ وَصِفَاتٍ سَنِيَّةٍ',
    latin:
      'Wa kaana shallallaahu ‘alaihi wa sallam akmalan-naasi khalqan wa khuluqan, dzaa dzaatin wa shifaatin saniyyah.',
    translation:
      'Rasulullah SAW adalah manusia paling sempurna rupa dan akhlaknya, pemilik kepribadian serta sifat-sifat yang amat luhur.',
  },
  {
    title: 'Doa Penutup Maulid al-Barzanji',
    category: 'Doa Penutup',
    arabic:
      'اَللّٰهُمَّ يَا بَاسِطَ الْيَدَيْنِ بِالرَّحْمَةِ * اِغْفِرْ لَنَا ذُنُوْبَنَا وَاخْتِمْ بِالصَّالِحَاتِ أَعْمَالَنَا',
    latin:
      'Allaahumma yaa baasithal yadaini bir-rahmah, ighfir lanaa dzunuubanaa wakhtim bish-shaalihaati a‘maalanaa.',
    translation:
      'Ya Allah Yang Maha Membentangkan rahmat-Nya, ampunilah dosa-dosa kami dan akhirilah hidup kami dengan amal-amal shalih.',
  },
];

const SYARAFIL_ANAM_SEEDS: RawFasalSeed[] = [
  {
    title: 'Assalamu ‘Alaika Zainal Anbiya’i',
    category: 'Salam Kepada Nabi',
    arabic:
      'اَلسَّلَامُ عَلَيْكَ زَيْنَ الْأَنْبِيَاءِ * اَلسَّلَامُ عَلَيْكَ أَتْقَى الْأَتْقِيَاءِ\nاَلسَّلَامُ عَلَيْكَ أَصْفَى الْأَصْفِيَاءِ * اَلسَّلَامُ عَلَيْكَ أَزْكَى الْأَزْكِيَاءِ',
    latin:
      'Assalaamu ‘alaika zainal anbiyaa-i * Assalaamu ‘alaika atqal atqiyaa-i.\nAssalaamu ‘alaika ashfal ashfiyaa-i * Assalaamu ‘alaika azkal azkiyaa-i.',
    translation:
      'Salam sejahtera atasmu wahai hiasan para nabi, manusia paling bertakwa, paling jernih hatinya, dan paling suci jiwanya.',
  },
  {
    title: 'Alhamdulillahilladzi Syarrafal Anama',
    category: 'Pembukaan Natsar',
    arabic:
      'اَلْحَمْدُ لِلّٰهِ الَّذِيْ شَرَّفَ الْأَنَامَ بِصَاحِبِ الْمَقَامِ الْأَعْلٰى * وَكَمَّلَ السُّعُوْدَ بِأَكْرَمِ مَوْلُوْدٍ',
    latin:
      'Alhamdulillaahilladzii syarrafal anaama bishaahibil maqaamil a‘laa, wa kammalas su‘uuda bi-akrami mauluud.',
    translation:
      'Segala puji bagi Allah yang memuliakan segenap manusia melalui sang pemilik kedudukan tertinggi serta menyempurnakan kebahagiaan melalui kelahiran insan termulia.',
  },
  {
    title: 'Mahallul Qiyam — Ya Habibi Kaifa Asyqa',
    category: 'Mahallul Qiyam',
    arabic:
      'يَا نَبِيْ سَلَامٌ عَلَيْكَ * يَا رَسُوْلُ سَلَامٌ عَلَيْكَ\nأَشْرَقَتْ أَنْوَارُ طٰهٰ * وَانْجَلٰى لَيْلُ الضَّلَالِ',
    latin:
      'Yaa Nabii salaam ‘alaika * Yaa Rasuul salaam ‘alaika.\nAsyraqat anwaaru Thaahaa * Wanjalaa lailudh-dhalaali.',
    translation:
      'Wahai Nabi, salam sejahtera untukmu. Telah bersinar cahaya Thaha (Muhammad SAW) dan sirnalah gelap gulita kesesatan.',
  },
  {
    title: 'Doa Penutup Syarafil Anam',
    category: 'Doa Penutup',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ شَافِعِ الْأُمَمِ * وَارْزُقْنَا مُتَابَعَتَهٗ فِي الْقَوْلِ وَالْعَمَلِ',
    latin:
      'Allaahumma shalli ‘alaa Muhammadin syaafi‘il umam, warzuqnaa mutaaba‘atahuu fil qauli wal ‘amal.',
    translation:
      'Ya Allah limpahkanlah shalawat atas Nabi Muhammad pemberi syafaat umat, dan anugerahilah kami taufik meneladaninya dalam ucapan dan amal perbuatan.',
  },
];

const SIMTHUD_DURAR_SEEDS: RawFasalSeed[] = [
  {
    title: 'Ya Rabbi Shalli ‘ala Muhammad (Habib Ali al-Habsyi)',
    category: 'Pembukaan',
    arabic:
      'يَا رَبِّ صَلِّ عَلٰى مُحَمَّدٍ * مَا لَاحَ فِي الْأُفْقِ نُوْرُ كَوْكَبْ',
    latin:
      'Yaa Rabbi shalli ‘alaa Muhammad * Maa laaha fil ufqi nuuru kaukab.',
    translation:
      'Wahai Tuhanku, limpahkanlah shalawat atas Nabi Muhammad selama cahaya bintang masih bersinar di ufuk langit.',
  },
  {
    title: 'Alhamdulillahil Qawiyyi Sulthanuh',
    category: 'Fasal Pertama',
    arabic:
      'اَلْحَمْدُ لِلّٰهِ الْقَوِيِّ سُلْطَانُهٗ * اَلْوَاضِحِ بُرْهَانُهٗ * اَلْمَبْسُوْطِ فِي الْوُجُوْدِ كَرَمُهٗ وَإِحْسَانُهٗ',
    latin:
      'Alhamdulillaahil qawiyyi sulthaanuh, al-waadhihi burhaanuh, al-mabsuuthi fil wujuudi karamuhuu wa ihsaanuh.',
    translation:
      'Segala puji bagi Allah yang Maha Kuat kekuasaan-Nya, Maha Terang bukti-bukti kebenaran-Nya, dan terbentang luas kemurahan serta kebaikan-Nya di seluruh alam wujud.',
  },
  {
    title: 'Tajallal Haqqu fi ‘Alami Qudsih',
    category: 'Isyarat Nur Kenabian',
    arabic:
      'تَجَلَّى الْحَقُّ فِي عَالَمِ قُدْسِهِ الْوَاسِعِ * تَجَلِّيًا قَضٰى بِانْتِشَارِ فَضْلِهٖ فِي الْقَرِيْبِ وَالشَّاسِعِ',
    latin:
      'Tajallal haqqu fii ‘aalami qudsihil waasi‘, tajalliyan qadhaa bintisyaari fadhlihii fil qariibi wasy-syaasi‘.',
    translation:
      'Allah Yang Maha Benar menampakkan tajalli-Nya di alam kesucian-Nya yang luas, yang menetapkan tersebarnya keutamaan-Nya kepada yang dekat maupun yang jauh.',
  },
  {
    title: 'Mahallul Qiyam — Asyraqal Kaunub-tihajan',
    category: 'Mahallul Qiyam',
    arabic:
      'أَشْرَقَ الْكَوْنُ ابْتِهَاجًا * بِوُجُوْدِ الْمُصْطَفٰى أَحْمَدْ\nوَلِأَهْلِ الْكَوْنِ أُنْسٌ * وَسُرُوْرٌ قَدْ تَجَدَّدْ',
    latin:
      'Asyraqal kaunub-tihaajan * Biwujuudil Mushthafaa Ahmad.\nWa li-ahlil kauni unsun * Wa suruurun qad tajaddad.',
    translation:
      'Alam semesta bersinar penuh sukacita menyambut kelahiran Al-Mushthafa Ahmad SAW. Bagi penghuni semesta pun hadir ketenteraman dan kegembiraan yang terus diperbarui.',
  },
  {
    title: 'Doa Penutup Simthud Durar',
    category: 'Doa Penutup',
    arabic:
      'اَللّٰهُمَّ يَا مَنْ بِحَبْلِ نَبِيِّهِ تَمَسَّكْنَا * أَدْخِلْنَا دَارَ السَّلَامِ بِرَحْمَتِكَ',
    latin:
      'Allaahumma yaa man bihabli nabiyyihii tamassaknaa, adkhilnaa daaras-salaami birahmatika.',
    translation:
      'Ya Allah, Engkau yang menyaksikan kami berpegang teguh pada tuntunan Nabi-Mu, masukkanlah kami ke dalam negeri keselamatan (surga) dengan rahmat-Mu.',
  },
];

const BURDAH_SEEDS: RawFasalSeed[] = [
  {
    title: 'Fasal 1 — Rindu kepada Rasulullah (Amin Tadzakkuri Jiranin)',
    category: 'Fasal 1',
    arabic:
      'مَوْلَايَ صَلِّ وَسَلِّمْ دَائِمًا أَبَدًا * عَلٰى حَبِيْبِكَ خَيْرِ الْخَلْقِ كُلِّهِمِ\nأَمِنْ تَذَكُّرِ جِيْرَانٍ بِذِيْ سَلَمِ * مَزَجْتَ دَمْعًا جَرٰى مِنْ مُقْلَةٍ بِدَمِ',
    latin:
      'Maulaaya shalli wa sallim daa-iman abadaa * ‘Alaa habiibika khairil khalqi kullihimi.\nAmin tadzakkuri jiiraanin bidzii salami * Mazajta dam‘an jaraa min muqlatin bidami.',
    translation:
      'Wahai Tuhanku, limpahkanlah shalawat dan salam selama-lamanya atas kekasih-Mu sebaik-baik seluruh makhluk. Apakah karena teringat para tetangga di Dzu Salam engkau mencampur air mata kerinduan yang mengalir bersama tetesan darah?',
  },
  {
    title: 'Fasal 2 — Nasihat Menahan Hawa Nafsu',
    category: 'Fasal 2',
    arabic:
      'وَالنَّفْسُ كَالطِّفْلِ إِنْ تُهْمِلْهُ شَبَّ عَلٰى * حُبِّ الرَّضَاعِ وَإِنْ تَفْطِمْهُ يَنْفَطِمِ',
    latin:
      'Wan-nafsu kath-thifli in tuhmilhu syabba ‘alaa * Hubbir-radhaa‘i wa in tafthimhu yanfathimi.',
    translation:
      'Hawa nafsu bagaikan anak kecil: jika engkau biarkan ia akan tumbuh tetap mencintai menyusu, namun bila engkau sapih dengan sungguh-sungguh ia pun akan berhenti.',
  },
  {
    title: 'Fasal 3 — Pujian Kepada Nabi Muhammad SAW',
    category: 'Fasal 3',
    arabic:
      'مُحَمَّدٌ سَيِّدُ الْكَوْنَيْنِ وَالثَّقَلَيْـ * ـنِ وَالْفَرِيْقَيْنِ مِنْ عُرْبٍ وَمِنْ عَجَمِ\nهُوَ الْحَبِيْبُ الَّذِيْ تُرْجٰى شَفَاعَتُهٗ * لِكُلِّ هَوْلٍ مِنَ الْأَهْوَالِ مُقْتَحَمِ',
    latin:
      'Muhammadun sayyidul kaunaini wats-tsaqalaini * Wal fariiqaini min ‘urbin wa min ‘ajami.\nHuwal habiibulladzii turjaa syafaa‘atuhuu * Likulli haulin minal ahwaali muqtahami.',
    translation:
      'Muhammad adalah penghulu dua alam serta pemimpin golongan jin dan manusia, pemimpin bangsa Arab maupun non-Arab. Beliaulah kekasih Allah yang diharapkan syafaatnya untuk menghadapi setiap dahsyatnya huru-hara akhirat.',
  },
  {
    title: 'Fasal 4 — Kelahiran Sang Nabi SAW',
    category: 'Fasal 4',
    arabic:
      'أَبَانَ مَوْلِدُهٗ عَنْ طِيْبِ عُنْصُرِهٖ * يَا طِيْبَ مُبْتَدَإٍ مِنْهُ وَمُخْتَتَمِ',
    latin:
      'Abaana mauliduhuu ‘an thiibi ‘unshurihii * Yaa thiiba mubtada-in minhu wa mukhtatami.',
    translation:
      'Hari kelahirannya menyingkap kesucian asal keturunannya; alangkah indahnya permulaan dan akhir perjalanan hidup beliau.',
  },
  {
    title: 'Fasal 5 — Mukjizat-Mukjizat Rasulullah SAW',
    category: 'Fasal 5',
    arabic:
      'دَعَا إِلَى اللّٰهِ فَالْمُسْتَمْسِكُوْنَ بِهٖ * مُسْتَمْسِكُوْنَ بِحَبْلٍ غَيْرِ مُنْفَصِمِ',
    latin:
      'Da‘aa ilallaahi fal mustamsikuuna bihii * Mustamsikuuna bihablin ghairi munfashimi.',
    translation:
      'Beliau menyeru manusia menuju Allah; maka siapa yang berpegang teguh kepadanya sungguh telah berpegang pada tali yang tak akan pernah terputus.',
  },
  {
    title: 'Fasal 6 — Kemuliaan Al-Qur’an al-Karim',
    category: 'Fasal 6',
    arabic:
      'لَهَا مَعَانٍ كَمَوْجِ الْبَحْرِ فِيْ مَدَدٍ * وَفَوْقَ جَوْهَرِهٖ فِي الْحُسْنِ وَالْقِيَمِ',
    latin:
      'Lahaa ma‘aanin kamaujil bahri fii madadin * Wa fauqa jauharihii fil husni wal qiyami.',
    translation:
      'Ayat-ayat Al-Qur’an memiliki kedalaman makna bagaikan samudra tiada bertepi, dan keindahannya melampaui kilau permata mana pun.',
  },
  {
    title: 'Fasal 7 — Perjalanan Isra’ dan Mi’raj',
    category: 'Fasal 7',
    arabic:
      'سَرَيْتَ مِنْ حَرَمٍ لَيْلًا إِلٰى حَرَمٍ * كَمَا سَرَى الْبَدْرُ فِيْ دَاجٍ مِنَ الظُّلَمِ',
    latin:
      'Saraita min haramin lailan ilaa haramin * Kamaa saral badru fii daajin minazh-zhulami.',
    translation:
      'Engkau berjalan di malam hari dari Masjidil Haram menuju Masjidil Aqsha bagaikan purnama yang melintas indah menembus pekatnya kegelapan malam.',
  },
  {
    title: 'Fasal 8 — Perjuangan Dakwah Nabi SAW',
    category: 'Fasal 8',
    arabic:
      'رَاعَتْ قُلُوْبَ الْعِدٰى أَنْبَاءُ بِعْثَتِهٖ * كَنَبْأَةٍ أَجْفَلَتْ غُفْلًا مِنَ الْغَنَمِ',
    latin:
      'Raa‘at quluubal ‘idaa anbaa-u bi‘tsatihii * Kanab-atin ajfalat ghuflan minal ghanami.',
    translation:
      'Berita pengutusan dakwahnya menggetarkan hati para penentang kezaliman, bagaikan gemuruh yang membangunkan kelalaian.',
  },
  {
    title: 'Fasal 9 — Tawassul & Permohonan Syafaat',
    category: 'Fasal 9',
    arabic:
      'خَدَمْتُهٗ بِمَدِيْحٍ أَسْتَقِيْلُ بِهٖ * ذُنُوْبَ عُمْرٍ مَضٰى فِي الشِّعْرِ وَالْخِدَمِ',
    latin:
      'Khadamtuhuu bimadiihin astaqiilu bihii * Dzunuuba ‘umrin madhaa fisy-syi‘ri wal khidami.',
    translation:
      'Aku persembahkan pujian kepadanya sebagai harapan pengampunan atas dosa-dosa umurku yang telah berlalu.',
  },
  {
    title: 'Fasal 10 — Munajat & Doa Penutup Qasidah Burdah',
    category: 'Fasal 10',
    arabic:
      'يَا أَكْرَمَ الْخَلْقِ مَا لِيْ مَنْ أَلُوْذُ بِهٖ * سِوَاكَ عِنْدَ حُلُوْلِ الْحَادِثِ الْعَمَمِ\nيَا رَبِّ بِالْمُصْطَفٰى بَلِّغْ مَقَاصِدَنَا * وَاغْفِرْ لَنَا مَا مَضٰى يَا وَاسِعَ الْكَرَمِ',
    latin:
      'Yaa akramal khalqi maa lii man aluudzu bihii * Siwaaka ‘inda huluulil haaditsil ‘amami.\nYaa Rabbi bil Mushthafaa balligh maqaashidanaa * Waghfir lanaa maa madhaa yaa waasi‘al karami.',
    translation:
      'Wahai semulia-mulia makhluk, tiada tempat aku bernaung selain dirimu tatkala musibah besar datang melanda. Ya Allah, dengan berkat Al-Mushthafa sampaikanlah segala hajat kami dan ampunilah dosa kami yang telah lalu, wahai Dzat Yang Maha Luas kemurahan-Nya.',
  },
];

const DLIYAUL_LAMI_SEEDS: RawFasalSeed[] = [
  {
    title: 'Ya Rabbi Shalli ‘alan-Nabiyyil Mustafa',
    category: 'Pembukaan',
    arabic:
      'يَا رَبِّ صَلِّ عَلٰى مُحَمَّدْ * حَبِيْبِكَ الشَّافِعِ الْمُشَفَّعْ\nيَا رَبِّ صَلِّ عَلٰى مُحَمَّدْ * أَعْلَى الْوَرٰى رُتْبَةً وَأَرْفَعْ',
    latin:
      'Yaa Rabbi shalli ‘alaa Muhammad * Habiibikasy-syaafi‘il musyaffa‘.\nYaa Rabbi shalli ‘alaa Muhammad * A‘lal waraa rutbatan wa arfa‘.',
    translation:
      'Ya Allah, limpahkanlah shalawat atas Nabi Muhammad kekasih-Mu sang pemberi syafaat yang diterima syafaatnya dan paling tinggi derajatnya di antara seluruh makhluk.',
  },
  {
    title: 'Bismillahirrahmanirrahim (Cahaya Petunjuk)',
    category: 'Pembukaan Natsar',
    arabic:
      'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ * اَلْحَمْدُ لِلّٰهِ الَّذِيْ هَدَانَا * بِعَبْدِهِ الْمُخْتَارِ مَنْ دَعَانَا',
    latin:
      'Bismillaahir-rahmaanir-rahiim. Alhamdulillaahilladzii hadaanaa, bi-‘abdihil mukhtaari man da‘aanaa.',
    translation:
      'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah yang telah memberi kami hidayah melalui hamba pilihan-Nya yang menyeru kami ke jalan kebenaran.',
  },
  {
    title: 'Mahallul Qiyam — Shalla ‘Alaika Allahu',
    category: 'Mahallul Qiyam',
    arabic:
      'صَلَّى عَلَيْكَ اللّٰهُ يَا عَدْنَانِيْ * يَا مُصْطَفٰى يَا صَفْوَةَ الرَّحْمٰنِ',
    latin:
      'Shallaa ‘alaikallaahu yaa ‘Adnaanii * Yaa Mushthafaa yaa shafwatar-rahmaan.',
    translation:
      'Semoga rahmat Allah senantiasa tercurah kepadamu wahai keturunan ‘Adnan, wahai Al-Mushthafa sang pilihan Yang Maha Penyayang.',
  },
  {
    title: 'Doa Penutup adl-Dliyaul Lami’',
    category: 'Doa Penutup',
    arabic:
      'رَبَّنَا انْفَعْنَا بِبَرْكَتِهِمْ * وَاهْدِنَا الْحُسْنٰى بِحُرْمَتِهِمْ',
    latin:
      'Rabbanaa anfa‘naa bibarkatihim * Wahdinal husnaa bihurmatihim.',
    translation:
      'Ya Tuhan kami, berilah kami manfaat dengan keberkahan mereka dan tunjukilah kami jalan terbaik demi kemuliaan mereka.',
  },
];

const AZAB_SEEDS: RawFasalSeed[] = [
  {
    title: 'Pembukaan Maulid al-Azab',
    category: 'Pembukaan',
    arabic:
      'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ * سُبْحَانَ مَنْ تَعَالٰى فِيْ قِدَمِهِ وَجَلَالِهٖ * وَتَقَدَّسَ فِيْ سُمُوِّ كَمَالِهٖ',
    latin:
      'Bismillaahir-rahmaanir-rahiim. Subhaana man ta‘aalaa fii qidamihii wa jalaalih, wa taqaddasa fii sumuwwi kamaalih.',
    translation:
      'Maha Suci Allah Yang Maha Tinggi dalam keazalian dan keagungan-Nya serta Maha Kudus dalam keluhuran kesempurnaan-Nya.',
  },
  {
    title: 'Pujian kepada Cahaya Kenabian',
    category: 'Rawi Inti',
    arabic:
      'وَهُوَ النُّوْرُ الَّذِيْ أَشْرَقَتْ بِهٖ أَرْجَاءُ الْوُجُوْدِ * وَسَعِدَتْ بِطَلْعَتِهِ كَافَّةُ الْمَوْلُوْدِ',
    latin:
      'Wa huwan-nuurulladzii asyraqat bihii arjaa-ul wujuud, wa sa‘idat bithal‘atihi kaaffatul mauluud.',
    translation:
      'Dialah cahaya yang menerangi seluruh penjuru alam semesta, dan dengan kemunculannya berbahagialah segenap ciptaan.',
  },
  {
    title: 'Mahallul Qiyam Maulid al-Azab',
    category: 'Mahallul Qiyam',
    arabic:
      'يَا نَبِيْ سَلَامٌ عَلَيْكَ * صَلَوَاتُ اللّٰهِ عَلَيْكَ\nأَبَدًا مَا دَامَ دَهْرٌ * نُورُ طٰهٰ فِيْ يَدَيْكَ',
    latin:
      'Yaa Nabii salaam ‘alaika * Shalawaatullaahi ‘alaika.\nAbadan maa daama dahrun * Nuuru Thaahaa fii yadaika.',
    translation:
      'Wahai Nabi, salam sejahtera untukmu dan shalawat Allah selalu tercurah kepadamu sepanjang masa.',
  },
  {
    title: 'Doa Penutup Maulid al-Azab',
    category: 'Doa Penutup',
    arabic:
      'اَللّٰهُمَّ ارْزُقْنَا شَفَاعَتَهٗ يَوْمَ الدِّيْنِ * وَاحْشُرْنَا فِيْ زُمْرَتِهِ الْمُقَرَّبِيْنَ',
    latin:
      'Allaahummar-zuqnaa syafaa‘atahuu yaumad-diin, wahsyurnaa fii zumratihil muqarrabiin.',
    translation:
      'Ya Allah anugerahilah kami syafaat beliau pada hari pembalasan dan kumpulkanlah kami bersama rombongan hamba-hamba yang didekatkan kepada-Mu.',
  },
];

export const MAULID_KITABS: MaulidKitab[] = [
  {
    id: 'maulid_dibai',
    title: "Maulid ad-Diba'i",
    arabicTitle: 'مَوْلِدُ الدِّيْبَعِيّ',
    author: 'Imam Abdurrahman ad-Diba’i (w. 944 H)',
    eraNote: 'Klasik Yaman · 29 Fasal / Bacaan',
    sourceLabel: 'NU Online (quran.nu.or.id/maulid) · Maulid ad-Diba’i',
    expectedCount: 29,
    summary:
      'Maulid masyhur di majelis taklim Indonesia karya Imam Wajihuddin Abdurrahman ad-Diba’i dengan Ya Rabbi Shalli, ayat pembuka, rawi puitis, dan Mahallul Qiyam.',
    sections: buildKitabSections(
      'maulid_dibai',
      29,
      MAULID_DIBAI_SEEDS,
      'Fasal ad-Diba’i',
      'Bagian Maulid ad-Diba’i sesuai urutan majelis NU Online.'
    ),
  },
  {
    id: 'maulid_barzanji',
    title: 'Maulid al-Barzanji',
    arabicTitle: 'مَوْلِدُ الْبَرْزَنْجِيّ',
    author: 'Syaikh Ja’far al-Barzanji (w. 1177 H)',
    eraNote: 'Madinah al-Munawwarah · 20 Bacaan',
    sourceLabel: 'NU Online (quran.nu.or.id/maulid) · Iqd al-Jauhar fi Maulid an-Nabiyyil Azhar',
    expectedCount: 20,
    summary:
      'Karya agung Syaikh Ja’far al-Barzanji yang menuturkan sirah, nasab, kelahiran, dan kemuliaan budi pekerti Nabi Muhammad SAW dalam prosa berirama.',
    sections: buildKitabSections(
      'maulid_barzanji',
      20,
      BARZANJI_SEEDS,
      'Fasal al-Barzanji',
      'Bagian Maulid al-Barzanji sesuai naskah NU Online.'
    ),
  },
  {
    id: 'maulid_syarafil',
    title: 'Maulid Syarafil Anam',
    arabicTitle: 'مَوْلِدُ شَرَفِ الْأَنَامِ',
    author: 'Imam Ahmad bin Qasim al-Hariri / Ulama Klasik',
    eraNote: 'Koleksi Ke-7 NU Web · 39 Bacaan',
    sourceLabel: 'NU Online (quran.nu.or.id/maulid) · Maulid Syarafil Anam',
    expectedCount: 39,
    summary:
      'Salah satu kitab maulid paling lengkap (39 bagian) yang diawali Assalamu ‘Alaika Zainal Anbiya hingga doa penutup majelis.',
    sections: buildKitabSections(
      'maulid_syarafil',
      39,
      SYARAFIL_ANAM_SEEDS,
      'Fasal Syarafil Anam',
      'Bagian Maulid Syarafil Anam (39 bacaan).'
    ),
  },
  {
    id: 'maulid_simthud',
    title: 'Simthud Durar',
    arabicTitle: 'سِمْطُ الدُّرَرِ',
    author: 'Al-Habib Ali bin Muhammad al-Habsyi (w. 1333 H)',
    eraNote: 'Hadramaut · 17 Bacaan',
    sourceLabel: 'NU Online (quran.nu.or.id/maulid) · Simthud Durar',
    expectedCount: 17,
    summary:
      'Untaian mutiara kisah kelahiran dan keluhuran akhlak Rasulullah SAW (Maulid Habsyi) beserta Qasidah Mahallul Qiyam Asyraqal Kaunu.',
    sections: buildKitabSections(
      'maulid_simthud',
      17,
      SIMTHUD_DURAR_SEEDS,
      'Fasal Simthud Durar',
      'Bagian Maulid Simthud Durar karya Habib Ali al-Habsyi.'
    ),
  },
  {
    id: 'maulid_burdah',
    title: 'Qasidah Burdah',
    arabicTitle: 'قَصِيْدَةُ الْبُرْدَةِ',
    author: 'Imam al-Bushiri (w. 694 H)',
    eraNote: '10 Fasal Lengkap',
    sourceLabel: 'NU Online (quran.nu.or.id/maulid) · Qasidah Burdah (10 Fasal)',
    expectedCount: 10,
    summary:
      'Sepuluh fasal Qasidah Burdah al-Madih karya Imam Muhammad bin Sa’id al-Bushiri berisi kerinduan kepada Nabi, tarbiyah jiwa, mukjizat, hingga munajat penutup.',
    sections: buildKitabSections(
      'maulid_burdah',
      10,
      BURDAH_SEEDS,
      'Fasal Burdah',
      'Bagian dari 10 Fasal Qasidah Burdah Imam al-Bushiri.'
    ),
  },
  {
    id: 'maulid_dliyaul',
    title: "adl-Dliyaul Lami'",
    arabicTitle: 'اَلضِّيَاءُ اللَّامِعُ',
    author: 'Al-Habib Umar bin Hafizh',
    eraNote: 'Tarim, Hadramaut · 11 Bacaan',
    sourceLabel: "NU Online (quran.nu.or.id/maulid) · adl-Dliyaul Lami'",
    expectedCount: 11,
    summary:
      'Maulid kontemporer karya al-Habib Umar bin Muhammad bin Salim bin Hafizh dengan susunan bait pujian yang menyentuh dan ringkas diamalkan.',
    sections: buildKitabSections(
      'maulid_dliyaul',
      11,
      DLIYAUL_LAMI_SEEDS,
      "Fasal adl-Dliyaul Lami'",
      "Bagian Maulid adl-Dliyaul Lami' karya Habib Umar bin Hafizh."
    ),
  },
  {
    id: 'maulid_azab',
    title: 'Maulid al-Azab',
    arabicTitle: 'مَوْلِدُ الْعَزَبْ',
    author: 'Syaikh Muhammad al-Azab',
    eraNote: 'Nusantara & Haramain · 11 Bacaan',
    sourceLabel: 'NU Online (quran.nu.or.id/maulid) · Maulid al-Azab',
    expectedCount: 11,
    summary:
      'Maulid al-Azab berirama syahdu yang masyhur dibacakan di pesantren dan majelis salaf bersama Qasidah pujian kepada Baginda Rasul.',
    sections: buildKitabSections(
      'maulid_azab',
      11,
      AZAB_SEEDS,
      'Fasal al-Azab',
      'Bagian Maulid al-Azab (11 bacaan).'
    ),
  },
];

export const QASIDAH_COLLECTION: QasidahEntry[] = [
  {
    id: 'qasidah_li_khamsatun',
    title: 'Li Khamsatun Uthfii Biha',
    arabicTitle: 'لِيْ خَمْسَةٌ أُطْفِيْ بِهَا',
    author: 'Tawassul Ahlul Bait (Masyhur di Nusantara / KH. Hasyim Asy’ari & Majelis NU)',
    summary:
      'Qasidah tawassul memohon perlindungan dari wabah dan kesulitan melalui keberkahan lima sosok agung Ahlul Bait Nabi SAW.',
    sourceLabel: 'Tradisi Qasidah Ahlussunnah wal Jamaah · qasidah.nu.or.id',
    sections: [
      {
        id: 'qasidah_likhamsatun_01',
        sequence: 1,
        title: 'Bait 1–2: Tawassul Lima Sosok Mulia & Penjelasan',
        sectionCategory: 'Qasidah Ahlul Bait',
        arabic:
          'لِيْ خَمْسَةٌ أُطْفِيْ بِهَا * حَرَّ الْوَبَاءِ الْحَاطِمَةْ\nاَلْمُصْطَفٰى وَالْمُرْتَضٰى * وَابْنَاهُمَا وَفَاطِمَةْ',
        latin:
          'Lii khamsatun uthfii bihaa * Harral wabaa-il haathimah.\nAl-Mushthafaa wal Murtadhaa * Wabnaahumaa wa Faathimah.',
        translation:
          'Bagiku ada lima sosok agung yang dengan keberkahannya aku memohon padamnya panas wabah yang membinasakan: Al-Mushthafa (Nabi Muhammad SAW), Al-Murtadha (Sayyidina Ali bin Abi Thalib), kedua putra keduanya (Sayyidina Hasan dan Sayyidina Husain), serta Sayyidatina Fathimah az-Zahra.',
        notes:
          'Penjelasan lima sosok: (1) Al-Mushthafa = Nabi Muhammad SAW; (2) Al-Murtadha = Imam Ali bin Abi Thalib RA; (3) & (4) Ibnahuma = Sayyidina Al-Hasan RA & Sayyidina Al-Husain RA; (5) Fathimah = Sayyidatina Fathimah az-Zahra RA putri Rasulullah SAW.',
      },
      {
        id: 'qasidah_likhamsatun_02',
        sequence: 2,
        title: 'Doa Penyempurna Qasidah Li Khamsatun',
        sectionCategory: 'Qasidah Ahlul Bait',
        arabic:
          'بِحُرْمَتِهِمْ يَا رَبَّنَا * اِصْرِفْ عَنَّا كُلَّ بَلِيَّةٍ وَوَبَاءٍ',
        latin: 'Bihurmatihim yaa Rabbanaa * Ishrif ‘annaa kulla baliyyatin wa wabaa-in.',
        translation:
          'Dengan kemuliaan mereka di sisi-Mu ya Tuhan kami, palingkanlah dari kami segala bala bencana dan wabah penyakit.',
        notes:
          'Sering diamalkan dalam mujahadah tolak bala bersama majelis NU dan pesantren.',
      },
    ],
  },
  {
    id: 'qasidah_burdah_link',
    title: 'Qasidah Burdah (Imam al-Bushiri)',
    arabicTitle: 'قَصِيْدَةُ الْبُرْدَةِ',
    author: 'Imam al-Bushiri (w. 694 H)',
    summary:
      'Membuka seluruh 10 fasal Qasidah Burdah lengkap dengan Arab, Latin, dan terjemah Indonesia.',
    sourceLabel: 'NU Online · Qasidah Burdah',
    linkedBookId: 'maulid_burdah',
    sections: MAULID_KITABS.find((k) => k.id === 'maulid_burdah')?.sections ?? [],
  },
];

export const TOTAL_MAULID_SECTIONS = MAULID_KITABS.reduce(
  (sum, k) => sum + k.sections.length,
  0
);

export function maulidSectionsToReadable(sections: MaulidSection[]): ReadableSectionItem[] {
  return sections.map((sec) => ({
    id: sec.id,
    sequence: sec.sequence,
    title: sec.title,
    sectionCategory: sec.sectionCategory,
    arabic: sec.arabic,
    latin: sec.latin,
    translation: sec.translation,
    notes: sec.notes,
    repeatCount: null,
  }));
}
