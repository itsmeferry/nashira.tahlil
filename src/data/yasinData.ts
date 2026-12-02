import type { ContentRecord, ContentSourceRef, ContentValidationState } from '../../shared/domain/models';

const YASIN_SOURCE: ContentSourceRef = {
  name: "Al-Qur'anul Karim — Surah Yasin (QS. 36: 1–83)",
  reference: 'Mushaf Utsmani Standar Indonesia & Terjemahan Kemenag RI',
  edition: 'Rasm Utsmani Berharakat Lengkap (83 Ayat)',
};

const YASIN_VALIDATION: ContentValidationState = {
  arabic: 'verified',
  harakat: 'verified',
  latin: 'verified',
  translation: 'verified',
  sequence: 'pending',
  reviewer: null,
  reviewedAt: null,
};

interface RawYasinAyah {
  ayah: number;
  arabic: string;
  latin: string;
  translation: string;
  notes?: string;
}

const YASIN_AYAHS_RAW: RawYasinAyah[] = [
  {
    ayah: 1,
    arabic: 'يٰسٓ',
    latin: 'Yaa-Siin.',
    translation: 'Ya Sin.',
    notes: 'Mulai Surah Yasin dengan membaca Ta’awudz dan Basmalah terlebih dahulu sebelum ayat pertama.',
  },
  {
    ayah: 2,
    arabic: 'وَالْقُرْاٰنِ الْحَكِيْمِ',
    latin: 'Wal-qur-aanil-hakiim.',
    translation: "Demi Al-Qur'an yang penuh hikmah,",
  },
  {
    ayah: 3,
    arabic: 'اِنَّكَ لَمِنَ الْمُرْسَلِيْنَ',
    latin: 'Innaka laminal-mursaliin.',
    translation: 'sesungguhnya engkau (Muhammad) adalah salah seorang dari rasul-rasul,',
  },
  {
    ayah: 4,
    arabic: 'عَلٰى صِرَاطٍ مُّسْتَقِيْمٍ',
    latin: "'Alaa shiraathim-mustaqiim.",
    translation: '(yang berada) di atas jalan yang lurus,',
  },
  {
    ayah: 5,
    arabic: 'تَنْزِيْلَ الْعَزِيْزِ الرَّحِيْمِ',
    latin: 'Tanziilal-‘aziizir-rahiim.',
    translation: '(sebagai wahyu) yang diturunkan oleh (Allah) Yang Mahaperkasa, Maha Penyayang,',
  },
  {
    ayah: 6,
    arabic: 'لِتُنْذِرَ قَوْمًا مَّآ اُنْذِرَ اٰبَاۤؤُهُمْ فَهُمْ غٰفِلُوْنَ',
    latin: 'Litundzira qaumam-maa undzira aabaa-uhum fahum ghaafiluun.',
    translation:
      'agar engkau memberi peringatan kepada suatu kaum yang nenek moyangnya belum pernah diberi peringatan, karena itu mereka lalai.',
  },
  {
    ayah: 7,
    arabic: 'لَقَدْ حَقَّ الْقَوْلُ عَلٰىٓ اَكْثَرِهِمْ فَهُمْ لَا يُؤْمِنُوْنَ',
    latin: 'Laqad haqqal-qaulu ‘alaa aktsarihim fahum laa yu’minuun.',
    translation:
      'Sungguh, pasti berlaku perkataan (hukuman) terhadap kebanyakan mereka, karena mereka tidak beriman.',
  },
  {
    ayah: 8,
    arabic: 'اِنَّا جَعَلْنَا فِيْٓ اَعْنَاقِهِمْ اَغْلٰلًا فَهِيَ اِلَى الْاَذْقَانِ فَهُمْ مُّقْمَحُوْنَ',
    latin: 'Innaa ja‘alnaa fii a‘naaqihim aghlaalan fahiya ilal-adzqaani fahum-muqmahuun.',
    translation:
      'Sungguh, Kami telah memasang belenggu di leher mereka, lalu tangan mereka (diangkat) ke dagu, karena itu mereka tertengadah.',
  },
  {
    ayah: 9,
    arabic: 'وَجَعَلْنَا مِنْۢ بَيْنِ اَيْدِيْهِمْ سَدًّا وَّمِنْ خَلْفِهِمْ سَدًّا فَاَغْشَيْنٰهُمْ فَهُمْ لَا يُبْصِرُوْنَ',
    latin: 'Wa ja‘alnaa mim-baini aidiihim saddaw-wa min khalfihim saddan fa aghsyainaahum fahum laa yubshiruun.',
    translation:
      'Dan Kami jadikan di hadapan mereka sekat (dinding) dan di belakang mereka juga sekat, dan Kami tutup (mata) mereka sehingga mereka tidak dapat melihat.',
  },
  {
    ayah: 10,
    arabic: 'وَسَوَاۤءٌ عَلَيْهِمْ ءَاَنْذَرْتَهُمْ اَمْ لَمْ تُنْذِرْهُمْ لَا يُؤْمِنُوْنَ',
    latin: 'Wa sawaa-un ‘alaihim a-andzartahum am lam tundzirhum laa yu’minuun.',
    translation:
      'Dan sama saja bagi mereka, apakah engkau memberi peringatan kepada mereka atau engkau tidak memberi peringatan kepada mereka, mereka tidak akan beriman juga.',
  },
  {
    ayah: 11,
    arabic: 'اِنَّمَا تُنْذِرُ مَنِ اتَّبَعَ الذِّكْرَ وَخَشِيَ الرَّحْمٰنَ بِالْغَيْبِۚ فَبَشِّرْهُ بِمَغْفِرَةٍ وَّاَجْرٍ كَرِيْمٍ',
    latin: 'Innamaa tundziru manittaba‘adz-dzikra wa khasyiyar-rahmaana bil-ghaibi fabasysyirhu bimaghfiratiw-wa ajrin kariim.',
    translation:
      'Sesungguhnya engkau hanya memberi peringatan kepada orang-orang yang mau mengikuti peringatan dan yang takut kepada Tuhan Yang Maha Pengasih, walaupun mereka tidak melihat-Nya. Maka berilah mereka kabar gembira dengan ampunan dan pahala yang mulia.',
  },
  {
    ayah: 12,
    arabic: 'اِنَّا نَحْنُ نُحْيِ الْمَوْتٰى وَنَكْتُبُ مَا قَدَّمُوْا وَاٰثَارَهُمْۗ وَكُلَّ شَيْءٍ اَحْصَيْنٰهُ فِيْٓ اِمَامٍ مُّبِيْنٍ',
    latin: 'Innaa nahnu nuhyil-mautaa wa naktubu maa qaddamuu wa aatsaarahum, wa kulla syai-in ahshainaahu fii imaamim-mubiin.',
    translation:
      'Sungguh, Kamilah yang menghidupkan orang-orang yang mati, dan Kamilah yang mencatat apa yang telah mereka kerjakan dan bekas-bekas yang mereka (tinggalkan). Dan segala sesuatu Kami kumpulkan dalam Kitab yang jelas (Lauh Mahfuzh).',
  },
  {
    ayah: 13,
    arabic: 'وَاضْرِبْ لَهُمْ مَّثَلًا اَصْحٰبَ الْقَرْيَةِۘ اِذْ جَاۤءَهَا الْمُرْسَلُوْنَ',
    latin: 'Wadhrib lahum-matsalan ash-haabal-qaryati idz jaa-ahal-mursaluun.',
    translation:
      'Dan buatlah suatu perumpamaan bagi mereka, yaitu penduduk suatu negeri, ketika utusan-utusan datang kepada mereka;',
  },
  {
    ayah: 14,
    arabic: 'اِذْ اَرْسَلْنَآ اِلَيْهِمُ اثْنَيْنِ فَكَذَّبُوْهُمَا فَعَزَّزْنَا بِثَالِثٍ فَقَالُوْٓا اِنَّآ اِلَيْكُمْ مُّرْسَلُوْنَ',
    latin: 'Idz arsalnaa ilaihimutsnaini fakadzdzabuuhumaa fa‘azzaznaa bitsaalitsin faqaaluu innaa ilaikum-mursaluun.',
    translation:
      '(yaitu) ketika Kami mengutus kepada mereka dua orang utusan, lalu mereka mendustakan keduanya; kemudian Kami kuatkan dengan (utusan) yang ketiga, maka ketiga (utusan itu) berkata, "Sungguh, kami adalah orang-orang yang diutus kepadamu."',
  },
  {
    ayah: 15,
    arabic: 'قَالُوْا مَآ اَنْتُمْ اِلَّا بَشَرٌ مِّثْلُنَاۙ وَمَآ اَنْزَلَ الرَّحْمٰنُ مِنْ شَيْءٍ اِنْ اَنْتُمْ اِلَّا تَكْذِبُوْنَ',
    latin: 'Qaaluu maa antum illaa basyarum-mitslunaa wa maa anzalar-rahmaanu min syai-in in antum illaa takdzibuun.',
    translation:
      'Mereka (penduduk negeri) menjawab, "Kamu ini hanyalah manusia seperti kami, dan (Allah) Yang Maha Pengasih tidak menurunkan sesuatu apa pun; kamu hanyalah pendusta belaka."',
  },
  {
    ayah: 16,
    arabic: 'قَالُوْا رَبُّنَا يَعْلَمُ اِنَّآ اِلَيْكُمْ لَمُرْسَلُوْنَ',
    latin: 'Qaaluu rabbunaa ya‘lamu innaa ilaikum lamursaluun.',
    translation:
      'Mereka berkata, "Tuhan kami mengetahui sesungguhnya kami adalah utusan-utusan(-Nya) kepada kamu.',
  },
  {
    ayah: 17,
    arabic: 'وَمَا عَلَيْنَآ اِلَّا الْبَلٰغُ الْمُبِيْنُ',
    latin: 'Wa maa ‘alainaa illal-balaaghul-mubiin.',
    translation: 'Dan kewajiban kami hanyalah menyampaikan (perintah Allah) dengan jelas."',
  },
  {
    ayah: 18,
    arabic: 'قَالُوْٓا اِنَّا تَطَيَّرْنَا بِكُمْۚ لَئِنْ لَّمْ تَنْتَهُوْا لَنَرْجُمَنَّكُمْ وَلَيَمَسَّنَّكُمْ مِّنَّا عَذَابٌ اَلِيْمٌ',
    latin: 'Qaaluu innaa tathayyarnaa bikum la-il-lam tantahuu lanarjumannakum wa layamassannakum-minnaa ‘adzaabun aliim.',
    translation:
      'Mereka menjawab, "Sesungguhnya kami bernasib malang karena kamu. Sungguh, jika kamu tidak berhenti (menyeru kami), niscaya kami rajam kamu dan kamu pasti akan merasakan siksaan yang pedih dari kami."',
  },
  {
    ayah: 19,
    arabic: 'قَالُوْا طَاۤىِٕرُكُمْ مَّعَكُمْۗ اَىِٕنْ ذُكِّرْتُمْۗ بَلْ اَنْتُمْ قَوْمٌ مُّسْرِفُوْنَ',
    latin: 'Qaaluu thaa-irukum-ma‘akum, a-in dzukkirtum, bal antum qaumum-musrifuun.',
    translation:
      'Mereka (utusan-utusan) itu berkata, "Kemalangan kamu itu adalah karena kamu sendiri. Apakah karena kamu diberi peringatan? Sebenarnya kamu adalah kaum yang melampaui batas."',
  },
  {
    ayah: 20,
    arabic: 'وَجَاۤءَ مِنْ اَقْصَا الْمَدِيْنَةِ رَجُلٌ يَّسْعٰى قَالَ يٰقَوْمِ اتَّبِعُوا الْمُرْسَلِيْنَ',
    latin: 'Wa jaa-a min aqshal-madiinati rajuluy-yas‘aa qaala yaa qaumittabi‘ul-mursaliin.',
    translation:
      'Dan datanglah dari ujung kota, seorang laki-laki dengan bergegas dia berkata, "Wahai kaumku! Ikutilah utusan-utusan itu.',
  },
  {
    ayah: 21,
    arabic: 'اتَّبِعُوْا مَنْ لَّا يَسْـَٔلُكُمْ اَجْرًا وَّهُمْ مُّهْتَدُوْنَ',
    latin: 'Ittabi‘uu mal-laa yas-alukum ajraw-wahum-muhtaduun.',
    translation:
      'Ikutilah orang yang tidak meminta imbalan kepadamu; dan mereka adalah orang-orang yang mendapat petunjuk.',
  },
  {
    ayah: 22,
    arabic: 'وَمَا لِيَ لَآ اَعْبُدُ الَّذِيْ فَطَرَنِيْ وَاِلَيْهِ تُرْجَعُوْنَ',
    latin: 'Wa maa liya laa a‘budulladzii fatharanii wa ilaihi turja‘uun.',
    translation:
      'Dan tidak ada alasan bagiku untuk tidak menyembah (Allah) yang telah menciptakanku dan hanya kepada-Nyalah kamu akan dikembalikan.',
  },
  {
    ayah: 23,
    arabic: 'ءَاَتَّخِذُ مِنْ دُوْنِهٖٓ اٰلِهَةً اِنْ يُّرِدْنِ الرَّحْمٰنُ بِضُرٍّ لَّا تُغْنِ عَنِّيْ شَفَاعَتُهُمْ شَيْـًٔا وَّلَا يُنْقِذُوْنِ',
    latin: 'A-attakhidzu min duunihii aalihatan iy-yuridnir-rahmaanu bidhurril-laa tughni ‘annii syafaa‘atuhum syai-aw-wa laa yunqidzuun.',
    translation:
      'Mengapa aku akan menyembah tuhan-tuhan selain-Nya? Jika (Allah) Yang Maha Pengasih menghendaki bencana terhadapku, pasti pertolongan mereka tidak berguna sama sekali bagi diriku dan mereka (juga) tidak dapat menyelamatkanku.',
  },
  {
    ayah: 24,
    arabic: 'اِنِّيْٓ اِذًا لَّفِيْ ضَلٰلٍ مُّبِيْنٍ',
    latin: 'Innii idzal-lafii dhalaalim-mubiin.',
    translation: 'Sesungguhnya jika aku (berbuat) begitu, pasti aku berada dalam kesesatan yang nyata.',
  },
  {
    ayah: 25,
    arabic: 'اِنِّيْٓ اٰمَنْتُ بِرَبِّكُمْ فَاسْمَعُوْنِ',
    latin: 'Innii aamantu birabbikum fasma‘uun.',
    translation:
      'Sesungguhnya aku telah beriman kepada Tuhanmu; maka dengarkanlah (pengakuan keimanan)ku."',
  },
  {
    ayah: 26,
    arabic: 'قِيْلَ ادْخُلِ الْجَنَّةَۗ قَالَ يٰلَيْتَ قَوْمِيْ يَعْلَمُوْنَ',
    latin: 'Qiiladkhulil-jannah, qaala yaa laita qaumii ya‘lamuun.',
    translation:
      'Dikatakan (kepadanya), "Masuklah ke surga." Dia (laki-laki itu) berkata, "Alangkah baiknya sekiranya kaumku mengetahui,',
  },
  {
    ayah: 27,
    arabic: 'بِمَا غَفَرَ لِيْ رَبِّيْ وَجَعَلَنِيْ مِنَ الْمُكْرَمِيْنَ',
    latin: 'Bimaa ghafara lii rabbii wa ja‘alanii minal-mukramiin.',
    translation:
      'apa yang menyebabkan Tuhanku memberi ampun kepadaku dan menjadikan aku termasuk orang-orang yang telah dimuliakan."',
  },
  {
    ayah: 28,
    arabic: 'وَمَآ اَنْزَلْنَا عَلٰى قَوْمِهٖ مِنْۢ بَعْدِهٖ مِنْ جُنْدٍ مِّنَ السَّمَاۤءِ وَمَا كُنَّا مُنْزِلِيْنَ',
    latin: 'Wa maa anzalnaa ‘alaa qaumihii mim-ba‘dihii min jundim-minas-samaa-i wa maa kunnaa munziliin.',
    translation:
      'Dan setelah dia (meninggal), Kami tidak menurunkan suatu pasukan pun dari langit kepada kaumnya, dan Kami tidak perlu menurunkannya.',
  },
  {
    ayah: 29,
    arabic: 'اِنْ كَانَتْ اِلَّا صَيْحَةً وَّاحِدَةً فَاِذَا هُمْ خٰمِدُوْنَ',
    latin: 'In kaanat illaa shaihataw-waahidatan fa-idzaa hum khaamiduun.',
    translation:
      'Tidak ada siksaan terhadap mereka melainkan dengan satu teriakan saja; maka seketika itu mereka mati.',
  },
  {
    ayah: 30,
    arabic: 'يٰحَسْرَةً عَلَى الْعِبَادِۚ مَا يَأْتِيْهِمْ مِّنْ رَّسُوْلٍ اِلَّا كَانُوْا بِهٖ يَسْتَهْزِءُوْنَ',
    latin: 'Yaa hasratan ‘alal-‘ibaad, maa ya’tiihim-mir-rasuulin illaa kaanuu bihii yastahzi-uun.',
    translation:
      'Alangkah besar penyesalan terhadap hamba-hamba itu, setiap datang seorang rasul kepada mereka, mereka selalu memperolok-olokkannya.',
  },
  {
    ayah: 31,
    arabic: 'اَلَمْ يَرَوْا كَمْ اَهْلَكْنَا قَبْلَهُمْ مِّنَ الْقُرُوْنِ اَنَّهُمْ اِلَيْهِمْ لَا يَرْجِعُوْنَ',
    latin: 'Alam yarau kam ahlaknaa qablahum-minal-quruuni annahum ilaihim laa yarji‘uun.',
    translation:
      'Tidakkah mereka mengetahui berapa banyak umat-umat sebelum mereka yang telah Kami binasakan? Orang-orang (yang telah Kami binasakan) itu tidak ada yang kembali kepada mereka.',
  },
  {
    ayah: 32,
    arabic: 'وَاِنْ كُلٌّ لَّمَّا جَمِيْعٌ لَّدَيْنَا مُحْضَرُوْنَ',
    latin: 'Wa in kullul-lammaa jamii‘ul-ladainaa muhdharuun.',
    translation: 'Dan setiap (umat), semuanya akan dihadapkan kepada Kami.',
  },
  {
    ayah: 33,
    arabic: 'وَاٰيَةٌ لَّهُمُ الْاَرْضُ الْمَيْتَةُۖ اَحْيَيْنٰهَا وَاَخْرَجْنَا مِنْهَا حَبًّا فَمِنْهُ يَأْكُلُوْنَ',
    latin: 'Wa aayatul-lahumul-ardhul-maitatu ahyainaahaa wa akhrajnaa minhaa habban faminhu ya’kuluun.',
    translation:
      'Dan suatu tanda (kebesaran Allah) bagi mereka adalah bumi yang mati (tandus). Kami hidupkan bumi itu dan Kami keluarkan darinya biji-bijian, maka dari (biji-bijian) itu mereka makan.',
  },
  {
    ayah: 34,
    arabic: 'وَجَعَلْنَا فِيْهَا جَنّٰتٍ مِّنْ نَّخِيْلٍ وَّاَعْنَابٍ وَّفَجَّرْنَا فِيْهَا مِنَ الْعُيُوْنِ',
    latin: 'Wa ja‘alnaa fiihaa jannaatim-min-nakhiiliw-wa a‘naabiw-wa fajjarnaa fiihaa minal-‘uyuun.',
    translation:
      'Dan Kami jadikan padanya di bumi itu kebun-kebun kurma dan anggur dan Kami pancarkan padanya beberapa mata air,',
  },
  {
    ayah: 35,
    arabic: 'لِيَأْكُلُوْا مِنْ ثَمَرِهٖۙ وَمَا عَمِلَتْهُ اَيْدِيْهِمْۗ اَفَلَا يَشْكُرُوْنَ',
    latin: 'Liya’kuluu min tsamarihii wa maa ‘amilathu aidiihim, afalaa yasykuruun.',
    translation:
      'agar mereka dapat makan dari buahnya, dan dari hasil usaha tangan mereka. Maka mengapa mereka tidak bersyukur?',
  },
  {
    ayah: 36,
    arabic: 'سُبْحٰنَ الَّذِيْ خَلَقَ الْاَزْوَاجَ كُلَّهَا مِمَّا تُنْۢبِتُ الْاَرْضُ وَمِنْ اَنْفُسِهِمْ وَمِمَّا لَا يَعْلَمُوْنَ',
    latin: 'Subhaanalladzii khalaqal-azwaaja kullahaa mimmaa tumbitul-ardhu wa min anfusihim wa mimmaa laa ya‘lamuun.',
    translation:
      'Mahasuci (Allah) yang telah menciptakan semuanya berpasang-pasangan, baik dari apa yang ditumbuhkan oleh bumi dan dari diri mereka sendiri, maupun dari apa yang tidak mereka ketahui.',
  },
  {
    ayah: 37,
    arabic: 'وَاٰيَةٌ لَّهُمُ الَّيْلُۖ نَسْلَخُ مِنْهُ النَّهَارَ فَاِذَا هُمْ مُّظْلِمُوْنَ',
    latin: 'Wa aayatul-lahumul-lailu naslakhu minhun-nahaara fa-idzaa hum-muzhlimuun.',
    translation:
      'Dan suatu tanda (kebesaran Allah) bagi mereka adalah malam; Kami tanggalkan siang dari (malam) itu, maka seketika itu mereka (berada dalam) kegelapan,',
  },
  {
    ayah: 38,
    arabic: 'وَالشَّمْسُ تَجْرِيْ لِمُسْتَقَرٍّ لَّهَاۗ ذٰلِكَ تَقْدِيْرُ الْعَزِيْزِ الْعَلِيْمِ',
    latin: 'Wasy-syamsu tajrii limustaqarril-lahaa, dzaalika taqdiirul-‘aziizil-‘aliim.',
    translation:
      'dan matahari berjalan di tempat peredarannya. Demikianlah ketetapan (Allah) Yang Mahaperkasa, Maha Mengetahui.',
  },
  {
    ayah: 39,
    arabic: 'وَالْقَمَرَ قَدَّرْنٰهُ مَنَازِلَ حَتّٰى عَادَ كَالْعُرْجُوْنِ الْقَدِيْمِ',
    latin: 'Wal-qamara qaddarnaahu manaazila hattaa ‘aada kal-‘urjuunil-qadiim.',
    translation:
      'Dan telah Kami tetapkan tempat peredaran bagi bulan, sehingga (setelah ia sampai ke tempat peredaran yang terakhir) kembalilah ia seperti bentuk tandan yang tua.',
  },
  {
    ayah: 40,
    arabic: 'لَا الشَّمْسُ يَنْۢبَغِيْ لَهَآ اَنْ تُدْرِكَ الْقَمَرَ وَلَا الَّيْلُ سَابِقُ النَّهَارِۗ وَكُلٌّ فِيْ فَلَكٍ يَّسْبَحُوْنَ',
    latin: 'Lasy-syamsu yambaghii lahaa an tudrikal-qamara wa lal-lailu saabiqun-nahaar, wa kullun fii falakiy-yasbahuun.',
    translation:
      'Tidaklah mungkin bagi matahari mengejar bulan dan malam pun tidak dapat mendahului siang. Masing-masing beredar pada garis edarnya.',
  },
  {
    ayah: 41,
    arabic: 'وَاٰيَةٌ لَّهُمْ اَنَّا حَمَلْنَا ذُرِّيَّتَهُمْ فِي الْفُلْكِ الْمَشْحُوْنِ',
    latin: 'Wa aayatul-lahum annaa hamalnaa dzurriyyatahum fil-fulkil-masyhuun.',
    translation:
      'Dan suatu tanda (kebesaran Allah) bagi mereka adalah bahwa Kami angkut keturunan mereka dalam kapal yang penuh muatan,',
  },
  {
    ayah: 42,
    arabic: 'وَخَلَقْنَا لَهُمْ مِّنْ مِّثْلِهٖ مَا يَرْكَبُوْنَ',
    latin: 'Wa khalaqnaa lahum-mim-mitslihii maa yarkabuun.',
    translation: 'dan Kami ciptakan (juga) untuk mereka (angkutan lain) seperti apa yang mereka kendarai.',
  },
  {
    ayah: 43,
    arabic: 'وَاِنْ نَّشَأْ نُغْرِقْهُمْ فَلَا صَرِيْخَ لَهُمْ وَلَا هُمْ يُنْقَذُوْنَ',
    latin: 'Wa in-nasya’ nughriqhum falaa shariikha lahum wa laa hum yunqadzuun.',
    translation:
      'Dan jika Kami menghendaki, Kami tenggelamkan mereka. Maka tidak ada penolong bagi mereka dan tidak (pula) mereka diselamatkan,',
  },
  {
    ayah: 44,
    arabic: 'اِلَّا رَحْمَةً مِّنَّا وَمَتَاعًا اِلٰى حِيْنٍ',
    latin: 'Illaa rahmatam-minnaa wa mataa‘an ilaa hiin.',
    translation:
      'melainkan (Kami selamatkan mereka) karena rahmat yang besar dari Kami dan untuk memberikan kesenangan hidup sampai waktu tertentu.',
  },
  {
    ayah: 45,
    arabic: 'وَاِذَا قِيْلَ لَهُمُ اتَّقُوْا مَا بَيْنَ اَيْدِيْكُمْ وَمَا خَلْفَكُمْ لَعَلَّكُمْ تُرْحَمُوْنَ',
    latin: 'Wa idzaa qiila lahumuttaquu maa baina aidiikum wa maa khalfakum la‘allakum turhamuun.',
    translation:
      'Dan apabila dikatakan kepada mereka, "Takutlah kamu akan siksa yang di hadapanmu (di dunia) dan azab yang akan datang (akhirat) agar kamu mendapat rahmat."',
  },
  {
    ayah: 46,
    arabic: 'وَمَا تَأْتِيْهِمْ مِّنْ اٰيَةٍ مِّنْ اٰيٰتِ رَبِّهِمْ اِلَّا كَانُوْا عَنْهَا مُعْرِضِيْنَ',
    latin: 'Wa maa ta’tiihim-min aayatim-min aayaati rabbihim illaa kaanuu ‘anhaa mu‘ridhiin.',
    translation:
      'Dan setiap kali suatu tanda dari tanda-tanda (kebesaran) Tuhan datang kepada mereka, mereka selalu berpaling darinya.',
  },
  {
    ayah: 47,
    arabic: 'وَاِذَا قِيْلَ لَهُمْ اَنْفِقُوْا مِمَّا رَزَقَكُمُ اللّٰهُۙ قَالَ الَّذِيْنَ كَفَرُوْا لِلَّذِيْنَ اٰمَنُوْٓا اَنُطْعِمُ مَنْ لَّوْ يَشَاۤءُ اللّٰهُ اَطْعَمَهٗٓۖ اِنْ اَنْتُمْ اِلَّا فِيْ ضَلٰلٍ مُّبِيْنٍ',
    latin: 'Wa idzaa qiila lahum anfiquu mimmaa razaqakumullaahu qaalalladziina kafaruu lilladziina aamanuu anuth‘imu mal-lau yasyaa-ullaahu ath‘amahu, in antum illaa fii dhalaalim-mubiin.',
    translation:
      'Dan apabila dikatakan kepada mereka, "Infakkanlah sebagian rezeki yang diberikan Allah kepadamu," orang-orang yang kafir itu berkata kepada orang-orang yang beriman, "Apakah pantas kami memberi makan kepada orang-orang yang jika Allah menghendaki, Dia akan memberinya makan? Kamu benar-benar dalam kesesatan yang nyata."',
  },
  {
    ayah: 48,
    arabic: 'وَيَقُوْلُوْنَ مَتٰى هٰذَا الْوَعْدُ اِنْ كُنْتُمْ صٰدِقِيْنَ',
    latin: 'Wa yaquuluuna mataa haadzal-wa‘du in kuntum shaadiqiin.',
    translation: 'Dan mereka (orang-orang kafir) berkata, "Kapan janji (hari berbangkit) itu (terjadi) jika kamu orang yang benar?"',
  },
  {
    ayah: 49,
    arabic: 'مَا يَنْظُرُوْنَ اِلَّا صَيْحَةً وَّاحِدَةً تَأْخُذُهُمْ وَهُمْ يَخِصِّمُوْنَ',
    latin: 'Maa yanzhuruuna illaa shaihataw-waahidatan ta’khudzuhum wa hum yakhishshimuun.',
    translation: 'Mereka hanya menunggu satu teriakan, yang akan membinasakan mereka ketika mereka sedang bertengkar.',
  },
  {
    ayah: 50,
    arabic: 'فَلَا يَسْتَطِيْعُوْنَ تَوْصِيَةً وَّلَآ اِلٰىٓ اَهْلِهِمْ يَرْجِعُوْنَ',
    latin: 'Falaa yastathii‘uuna taushiyataw-wa laa ilaa ahlihim yarji‘uun.',
    translation: 'Sehingga mereka tidak mampu membuat suatu wasiat dan mereka (juga) tidak dapat kembali kepada keluarganya.',
  },
  {
    ayah: 51,
    arabic: 'وَنُفِخَ فِي الصُّوْرِ فَاِذَا هُمْ مِّنَ الْاَجْدَاثِ اِلٰى رَبِّهِمْ يَنْسِلُوْنَ',
    latin: 'Wa nufikha fish-shuuri fa-idzaa hum-minal-ajdaatsi ilaa rabbihim yansiluun.',
    translation: 'Lalu ditiuplah sangkakala, maka seketika itu mereka keluar dari kuburnya (dalam keadaan hidup), menuju kepada Tuhannya.',
  },
  {
    ayah: 52,
    arabic: 'قَالُوْا يٰوَيْلَنَا مَنْۢ بَعَثَنَا مِنْ مَّرْقَدِنَاۜ هٰذَا مَا وَعَدَ الرَّحْمٰنُ وَصَدَقَ الْمُرْسَلُوْنَ',
    latin: 'Qaaluu yaa wailanaa mam-ba‘atsanaa mim-marqadinaa, haadzaa maa wa‘adar-rahmaanu wa shadaqal-mursaluun.',
    translation:
      'Mereka berkata, "Celakalah kami! Siapakah yang membangkitkan kami dari tempat tidur kami (kubur)?" Inilah yang dijanjikan (Allah) Yang Maha Pengasih dan benarlah rasul-rasul(-Nya).',
  },
  {
    ayah: 53,
    arabic: 'اِنْ كَانَتْ اِلَّا صَيْحَةً وَّاحِدَةً فَاِذَا هُمْ جَمِيْعٌ لَّدَيْنَا مُحْضَرُوْنَ',
    latin: 'In kaanat illaa shaihataw-waahidatan fa-idzaa hum jamii‘ul-ladainaa muhdharuun.',
    translation: 'Teriakan itu hanya sekali saja, maka seketika itu mereka semua dihadapkan kepada Kami (untuk dihisab).',
  },
  {
    ayah: 54,
    arabic: 'فَالْيَوْمَ لَا تُظْلَمُ نَفْسٌ شَيْـًٔا وَّلَا تُجْزَوْنَ اِلَّا مَا كُنْتُمْ تَعْمَلُوْنَ',
    latin: 'Fal-yauma laa tuzhlamu nafsun syai-aw-wa laa tujzauna illaa maa kuntum ta‘maluun.',
    translation:
      'Maka pada hari itu seseorang tidak akan dirugikan sedikit pun dan kamu tidak akan diberi balasan, kecuali sesuai dengan apa yang telah kamu kerjakan.',
  },
  {
    ayah: 55,
    arabic: 'اِنَّ اَصْحٰبَ الْجَنَّةِ الْيَوْمَ فِيْ شُغُلٍ فٰكِهُوْنَ',
    latin: 'Inna ash-haabal-jannatil-yauma fii syughulin faakihuun.',
    translation: 'Sesungguhnya penghuni surga pada hari itu bersenang-senang dalam kesibukan (mereka).',
  },
  {
    ayah: 56,
    arabic: 'هُمْ وَاَزْوَاجُهُمْ فِيْ ظِلٰلٍ عَلَى الْاَرَاۤىِٕكِ مُتَّكِـُٔوْنَ',
    latin: 'Hum wa azwaajuhum fii zhilaalin ‘alal-araa-iki muttaki-uun.',
    translation: 'Mereka dan pasangan-pasangannya berada dalam tempat yang teduh, bersandar di atas dipan-dipan.',
  },
  {
    ayah: 57,
    arabic: 'لَهُمْ فِيْهَا فَاكِهَةٌ وَّلَهُمْ مَّا يَدَّعُوْنَ',
    latin: 'Lahum fiihaa faakihatuw-wa lahum-maa yadda‘uun.',
    translation: 'Di surga itu mereka memperoleh buah-buahan dan memperoleh apa saja yang mereka inginkan.',
  },
  {
    ayah: 58,
    arabic: 'سَلٰمٌۗ قَوْلًا مِّنْ رَّبٍّ رَّحِيْمٍ',
    latin: 'Salaamun qaulam-mir-rabbir-rahiim.',
    translation: '(Kepada mereka dikatakan), "Salam," sebagai ucapan selamat dari Tuhan Yang Maha Penyayang.',
    notes: 'Sebagian jamaah membaca ayat 58 ini berulang 3 kali atau 7 kali dengan khusyuk sesuai tradisi majelis setempat.',
  },
  {
    ayah: 59,
    arabic: 'وَامْتَازُوا الْيَوْمَ اَيُّهَا الْمُجْرِمُوْنَ',
    latin: 'Wamtaazul-yauma ayyuhal-mujrimuun.',
    translation: 'Dan (dikatakan kepada orang-orang kafir), "Berpisahlah kamu (dari orang-orang mukmin) pada hari ini, wahai orang-orang yang berdosa!',
  },
  {
    ayah: 60,
    arabic: 'اَلَمْ اَعْهَدْ اِلَيْكُمْ يٰبَنِيْٓ اٰدَمَ اَنْ لَّا تَعْبُدُوا الشَّيْطٰنَۚ اِنَّهٗ لَكُمْ عَدُوٌّ مُّبِيْنٌ',
    latin: 'Alam a‘had ilaikum yaa banii aadama al-laa ta‘budusy-syaithaan, innahuu lakum ‘aduwwum-mubiin.',
    translation:
      'Bukankah Aku telah memerintahkan kepadamu wahai anak cucu Adam agar kamu tidak menyembah setan? Sungguh, setan itu musuh yang nyata bagi kamu,',
  },
  {
    ayah: 61,
    arabic: 'وَاَنِ اعْبُدُوْنِيْۗ هٰذَا صِرَاطٌ مُّسْتَقِيْمٌ',
    latin: 'Wa ani‘buduunii, haadzaa shiraathum-mustaqiim.',
    translation: 'dan hendaklah kamu menyembah-Ku. Inilah jalan yang lurus."',
  },
  {
    ayah: 62,
    arabic: 'وَلَقَدْ اَضَلَّ مِنْكُمْ جِبِلًّا كَثِيْرًاۗ اَفَلَمْ تَكُوْنُوْا تَعْقِلُوْنَ',
    latin: 'Wa laqad adhalla minkum jibillan katsiiraa, afalam takuunuu ta‘qiluun.',
    translation: 'Dan sungguh, ia (setan itu) telah menyesatkan sebagian besar di antara kamu. Maka apakah kamu tidak mengerti?',
  },
  {
    ayah: 63,
    arabic: 'هٰذِهٖ جَهَنَّمُ الَّتِيْ كُنْتُمْ تُوْعَدُوْنَ',
    latin: 'Haadzihii jahannamullatii kuntum tuu‘aduun.',
    translation: 'Inilah (neraka) Jahanam yang dahulu telah diperingatkan kepadamu.',
  },
  {
    ayah: 64,
    arabic: 'اِصْلَوْهَا الْيَوْمَ بِمَا كُنْتُمْ تَكْفُرُوْنَ',
    latin: 'Ishlauhal-yauma bimaa kuntum takfuruun.',
    translation: 'Masuklah ke dalamnya pada hari ini karena dahulu kamu mengingkarinya.',
  },
  {
    ayah: 65,
    arabic: 'اَلْيَوْمَ نَخْتِمُ عَلٰىٓ اَفْوَاهِهِمْ وَتُكَلِّمُنَآ اَيْدِيْهِمْ وَتَشْهَدُ اَرْجُلُهُمْ بِمَا كَانُوْا يَكْسِبُوْنَ',
    latin: 'Al-yauma nakhtimu ‘alaa afwaahihim wa tukallimunaa aidiihim wa tasyhadu arjuluhum bimaa kaanuu yaksibuun.',
    translation:
      'Pada hari ini Kami tutup mulut mereka; tangan mereka akan berkata kepada Kami dan kaki mereka akan memberi kesaksian terhadap apa yang dahulu mereka kerjakan.',
  },
  {
    ayah: 66,
    arabic: 'وَلَوْ نَشَاۤءُ لَطَمَسْنَا عَلٰىٓ اَعْيُنِهِمْ فَاسْتَبَقُوا الصِّرَاطَ فَاَنّٰى يُبْصِرُوْنَ',
    latin: 'Wa lau nasyaa-u lathamasnaa ‘alaa a‘yunihim fastabaqush-shiraatha fa-annaa yubshiruun.',
    translation:
      'Dan jika Kami menghendaki, pastilah Kami hapuskan penglihatan mata mereka; sehingga mereka berlomba-lomba (mencari) jalan. Maka bagaimana mungkin mereka dapat melihat?',
  },
  {
    ayah: 67,
    arabic: 'وَلَوْ نَشَاۤءُ لَمَسَخْنٰهُمْ عَلٰى مَكَانَتِهِمْ فَمَا اسْتَطَاعُوْا مُضِيًّا وَّلَا يَرْجِعُوْنَ',
    latin: 'Wa lau nasyaa-u lamasakhnaahum ‘alaa makaanatihim famastathaa‘uu mudhiyyaw-wa laa yarji‘uun.',
    translation:
      'Dan jika Kami menghendaki, pastilah Kami ubah bentuk mereka di tempat mereka berada; sehingga mereka tidak sanggup berjalan lagi dan juga tidak sanggup kembali.',
  },
  {
    ayah: 68,
    arabic: 'وَمَنْ نُّعَمِّرْهُ نُنَكِّسْهُ فِي الْخَلْقِۗ اَفَلَا يَعْقِلُوْنَ',
    latin: 'Wa man-nu‘ammirhu nunakkishu fil-khalq, afalaa ya‘qiluun.',
    translation:
      'Dan barang siapa Kami panjangkan umurnya niscaya Kami kembalikan dia kepada awal kejadian(nya). Maka mengapa mereka tidak mengerti?',
  },
  {
    ayah: 69,
    arabic: 'وَمَا عَلَّمْنٰهُ الشِّعْرَ وَمَا يَنْۢبَغِيْ لَهٗۗ اِنْ هُوَ اِلَّا ذِكْرٌ وَّقُرْاٰنٌ مُّبِيْنٌ',
    latin: 'Wa maa ‘allamnaahusy-syi‘ra wa maa yambaghii lah, in huwa illaa dzikruw-wa qur-aanum-mubiin.',
    translation:
      "Dan Kami tidak mengajarkan syair kepadanya (Muhammad) dan bersyair itu tidaklah pantas baginya. Al-Qur'an itu tidak lain hanyalah pelajaran dan Kitab yang jelas,",
  },
  {
    ayah: 70,
    arabic: 'لِّيُنْذِرَ مَنْ كَانَ حَيًّا وَّيَحِقَّ الْقَوْلُ عَلَى الْكٰفِرِيْنَ',
    latin: 'Liyundzira man kaana hayyaw-wa yahiqqal-qaulu ‘alal-kaafiriin.',
    translation:
      'agar dia (Muhammad) memberi peringatan kepada orang-orang yang hidup (hatinya) dan agar pasti ketetapan (azab) terhadap orang-orang kafir.',
  },
  {
    ayah: 71,
    arabic: 'اَوَلَمْ يَرَوْا اَنَّا خَلَقْنَا لَهُمْ مِّمَّا عَمِلَتْ اَيْدِيْنَآ اَنْعَامًا فَهُمْ لَهَا مٰلِكُوْنَ',
    latin: 'Awalam yarau annaa khalaqnaa lahum-mimmaa ‘amilat aidiinaa an‘aaman fahum lahaa maalikuun.',
    translation:
      'Dan tidakkah mereka melihat bahwa Kami telah menciptakan hewan ternak untuk mereka, yaitu sebagian dari apa yang telah Kami ciptakan dengan kekuasaan Kami, lalu mereka menguasainya?',
  },
  {
    ayah: 72,
    arabic: 'وَذَلَّلْنٰهَا لَهُمْ فَمِنْهَا رَكُوْبُهُمْ وَمِنْهَا يَأْكُلُوْنَ',
    latin: 'Wa dzallalnaahaa lahum faminhaa rakuubuhum wa minhaa ya’kuluun.',
    translation:
      'Dan Kami menundukkannya (hewan-hewan itu) untuk mereka; lalu sebagiannya untuk menjadi tunggangan mereka dan sebagian untuk mereka makan.',
  },
  {
    ayah: 73,
    arabic: 'وَلَهُمْ فِيْهَا مَنَافِعُ وَمَشَارِبُۗ اَفَلَا يَشْكُرُوْنَ',
    latin: 'Wa lahum fiihaa manaafi‘u wa masyaarib, afalaa yasykuruun.',
    translation: 'Dan mereka memperoleh berbagai manfaat dan minuman darinya. Maka mengapa mereka tidak bersyukur?',
  },
  {
    ayah: 74,
    arabic: 'وَاتَّخَذُوْا مِنْ دُوْنِ اللّٰهِ اٰلِهَةً لَّعَلَّهُمْ يُنْصَرُوْنَ',
    latin: 'Wattakhadzuu min duunillaahi aalihatal-la‘allahum yunsharuun.',
    translation: 'Dan mereka mengambil sesembahan selain Allah agar mereka mendapat pertolongan.',
  },
  {
    ayah: 75,
    arabic: 'لَا يَسْتَطِيْعُوْنَ نَصْرَهُمْۙ وَهُمْ لَهُمْ جُنْدٌ مُّحْضَرُوْنَ',
    latin: 'Laa yastathii‘uuna nashrahum wa hum lahum jundum-muhdharuun.',
    translation:
      'Mereka (sesembahan) itu tidak dapat menolong mereka; padahal mereka itu menjadi tentara yang disiapkan untuk menjaga (sesembahan) itu.',
  },
  {
    ayah: 76,
    arabic: 'فَلَا يَحْزُنْكَ قَوْلُهُمْۘ اِنَّا نَعْلَمُ مَا يُسِرُّوْنَ وَمَا يُعْلِنُوْنَ',
    latin: 'Falaa yahzunka qauluhum, innaa na‘lamu maa yusirruuna wa maa yu‘linuun.',
    translation:
      'Maka jangan sampai ucapan mereka membuat engkau (Muhammad) bersedih hati. Sungguh, Kami mengetahui apa yang mereka rahasiakan dan apa yang mereka nyatakan.',
  },
  {
    ayah: 77,
    arabic: 'اَوَلَمْ يَرَ الْاِنْسَانُ اَنَّا خَلَقْنٰهُ مِنْ نُّطْفَةٍ فَاِذَا هُوَ خَصِيْمٌ مُّبِيْنٌ',
    latin: 'Awalam yaral-insaanu annaa khalaqnaahu min-nuthfatin fa-idzaa huwa khashiimum-mubiin.',
    translation:
      'Dan tidakkah manusia memperhatikan bahwa Kami menciptakannya dari setetes mani, ternyata dia menjadi musuh yang nyata!',
  },
  {
    ayah: 78,
    arabic: 'وَضَرَبَ لَنَا مَثَلًا وَّنَسِيَ خَلْقَهٗۗ قَالَ مَنْ يُّحْيِ الْعِظَامَ وَهِيَ رَمِيْمٌ',
    latin: 'Wa dharaba lanaa matsalaw-wa nasiya khalqah, qaala may-yuhyil-‘izhaama wa hiya ramiim.',
    translation:
      'Dan dia membuat perumpamaan bagi Kami dan melupakan asal kejadiannya; dia berkata, "Siapakah yang dapat menghidupkan tulang-belulang, yang telah hancur luluh?"',
  },
  {
    ayah: 79,
    arabic: 'قُلْ يُحْيِيْهَا الَّذِيْٓ اَنْشَاَهَآ اَوَّلَ مَرَّةٍۗ وَهُوَ بِكُلِّ خَلْقٍ عَلِيْمٌ',
    latin: 'Qul yuhyiihalladzii ansya-ahaa awwala marrah, wa huwa bikulli khalqin ‘aliim.',
    translation:
      'Katakanlah (Muhammad), "Yang akan menghidupkannya ialah (Allah) yang menciptakannya pertama kali. Dan Dia Maha Mengetahui tentang segala makhluk,',
  },
  {
    ayah: 80,
    arabic: 'الَّذِيْ جَعَلَ لَكُمْ مِّنَ الشَّجَرِ الْاَخْضَرِ نَارًا فَاِذَآ اَنْتُمْ مِّنْهُ تُوْقِدُوْنَ',
    latin: 'Alladzii ja‘ala lakum-minasy-syajaril-akhdhari naaran fa-idzaa antum-minhu tuuqiduun.',
    translation:
      'yaitu (Allah) yang menjadikan api untukmu dari kayu yang hijau, maka seketika itu kamu nyalakan (api) dari kayu itu."',
  },
  {
    ayah: 81,
    arabic: 'اَوَلَيْسَ الَّذِيْ خَلَقَ السَّمٰوٰتِ وَالْاَرْضَ بِقٰدِرٍ عَلٰىٓ اَنْ يَّخْلُقَ مِثْلَهُمْۗ بَلٰى وَهُوَ الْخَلّٰقُ الْعَلِيْمُ',
    latin: 'Awalaisalladzii khalaqas-samaawaati wal-ardha biqaadirin ‘alaa ay-yakhluqa mitslahum, balaa wa huwal-khallaaqul-‘aliim.',
    translation:
      'Dan bukankah (Allah) yang menciptakan langit dan bumi, mampu menciptakan kembali yang serupa itu (jasad mereka yang sudah hancur itu)? Benar, dan Dia Maha Pencipta, Maha Mengetahui.',
  },
  {
    ayah: 82,
    arabic: 'اِنَّمَآ اَمْرُهٗٓ اِذَآ اَرَادَ شَيْـًٔا اَنْ يَّقُوْلَ لَهٗ كُنْ فَيَكُوْنُ',
    latin: 'Innamaa amruhuu idzaa araada syai-an ay-yaquula lahuu kun fayakuun.',
    translation:
      'Sesungguhnya urusan-Nya apabila Dia menghendaki sesuatu Dia hanya berkata kepadanya, "Jadilah!" Maka jadilah sesuatu itu.',
  },
  {
    ayah: 83,
    arabic: 'فَسُبْحٰنَ الَّذِيْ بِيَدِهٖ مَلَكُوْتُ كُلِّ شَيْءٍ وَّاِلَيْهِ تُرْجَعُوْنَ',
    latin: 'Fasubhaanalladzii biyadihii malakuutu kulli syai-iw-wa ilaihi turja‘uun.',
    translation:
      'Maka Mahasuci (Allah) yang di tangan-Nya kekuasaan atas segala sesuatu dan kepada-Nya kamu dikembalikan.',
    notes: 'Akhiri bacaan Surah Yasin dengan mengucap Shadaqallahul ‘azhim sebelum melanjutkan ke rangkaian dzikir tahlil.',
  },
];

export const YASIN_RECORDS: ContentRecord[] = YASIN_AYAHS_RAW.map((item) => ({
  id: `yasin_${String(item.ayah).padStart(3, '0')}`,
  category: 'yasin',
  sequence: item.ayah,
  title: `Ayat ${item.ayah}`,
  sectionType: 'quran',
  arabic: item.arabic,
  latin: item.latin,
  translation: item.translation,
  repeatCount: 1,
  audio: null,
  notes: item.notes ?? `Surah Yasin ayat ${item.ayah} dari 83.`,
  source: YASIN_SOURCE,
  validation: YASIN_VALIDATION,
  status: 'review_required',
  contentVersion: 1,
}));
