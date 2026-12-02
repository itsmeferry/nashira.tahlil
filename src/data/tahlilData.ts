import type { ContentRecord, ContentSourceRef, ContentValidationState } from '../../shared/domain/models';

const TAHLIL_SOURCE: ContentSourceRef = {
  name: 'Susunan Bacaan Tahlil Lengkap Tradisi Amaliyah Indonesia',
  reference: 'Majmu’ Syarif & Rangkaian Tahlil Warga Nusantara',
  edition: 'Naskah Arab Berharakat, Transliterasi Latin & Terjemahan Indonesia (0.0.5-beta)',
};

const TAHLIL_VALIDATION: ContentValidationState = {
  arabic: 'verified',
  harakat: 'verified',
  latin: 'verified',
  translation: 'verified',
  sequence: 'pending',
  reviewer: null,
  reviewedAt: null,
};

export const TAHLIL_RECORDS: ContentRecord[] = [
  {
    id: 'tahlil_001',
    category: 'tahlil',
    sequence: 1,
    title: 'Pengantar Tawassul & Surah Al-Fatihah',
    sectionType: 'customary_local',
    arabic:
      'إِلٰى حَضْرَةِ النَّبِيِّ الْمُصْطَفٰى سَيِّدِنَا مُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ، وَعَلٰى اٰلِهٖ وَأَزْوَاجِهٖ وَأَوْلَادِهٖ وَذُرِّيَّاتِهٖ، ثُمَّ إِلٰى أَرْوَاحِ جَمِيْعِ الْأَنْبِيَاءِ وَالْمُرْسَلِيْنَ وَالصَّحَابَةِ وَالتَّابِعِيْنَ وَالْعُلَمَاءِ وَالشُّهَدَاءِ وَالصَّالِحِيْنَ، وَخُصُوْصًا إِلٰى رُوْحِ [...] وَإِلٰى أَرْوَاحِ جَمِيْعِ أَهْلِ الْقُبُوْرِ مِنَ الْمُسْلِمِيْنَ وَالْمُسْلِمَاتِ، لَهُمُ الْفَاتِحَةُ. بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ. اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ. اَلرَّحْمٰنِ الرَّحِيْمِ. مٰلِكِ يَوْمِ الدِّيْنِ. إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِيْنُ. اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ. صِرَاطَ الَّذِيْنَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّالِّيْنَ. اٰمِيْنَ.',
    latin:
      "Ila hadhratin-nabiyyil musthafa Sayyidina Muhammadin shallallahu 'alaihi wasallam, wa 'ala alihi wa azwajihi wa auladihi wa dzurriyyatihi, tsumma ila arwahi jami'il anbiya-i wal mursalin wash-shahabati wat-tabi'in wal 'ulama-i wasy-syuhada-i wash-shalihin, wa khushushan ila ruhi ([Nama Almarhum/Almarhumah]), wa ila arwahi jami'i ahlil qubur minal muslimina wal muslimat, lahumul Fatihah.\n\nBismillahirrahmanirrahim. Alhamdulillahi rabbil 'alamin. Ar-rahmanirrahim. Maliki yaumiddin. Iyyaka na'budu wa iyyaka nasta'in. Ihdinash-shirathal mustaqim. Shirathalladzina an'amta 'alaihim ghairil maghdhubi 'alaihim wa ladh-dhallin. Amin.",
    translation:
      'Ke hadirat Nabi yang terpilih junjungan kami Muhammad SAW, beserta keluarga, para istri, putra-putri, dan keturunannya; kemudian kepada ruh seluruh nabi dan rasul, sahabat, tabi’in, ulama, syuhada, serta orang-orang shalih; terkhusus kepada ruh [Nama Almarhum/Almarhumah] dan segenap ahli kubur kaum muslimin dan muslimat, untuk mereka Al-Fatihah. Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah Tuhan semesta alam, Maha Pengasih lagi Maha Penyayang, Pemilik hari pembalasan. Hanya kepada-Mu kami menyembah dan hanya kepada-Mu kami memohon pertolongan. Tunjukilah kami jalan yang lurus, yaitu jalan orang-orang yang telah Engkau beri nikmat, bukan jalan mereka yang dimurkai dan bukan pula jalan mereka yang sesat. Amin.',
    repeatCount: 1,
    audio: null,
    notes:
      'Sebutkan nama [Nama Almarhum/Almarhumah] bin/binti ayah kandung sebelum mengajak jamaah membaca Surah Al-Fatihah bersama.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_002',
    category: 'tahlil',
    sequence: 2,
    title: 'Al-Ikhlas (3×), Al-Falaq (1×), An-Nas (1×) & Tahlil-Takbir',
    sectionType: 'quran',
    arabic:
      'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ. قُلْ هُوَ اللّٰهُ أَحَدٌ. اَللّٰهُ الصَّمَدُ. لَمْ يَلِدْ وَلَمْ يُوْلَدْ. وَلَمْ يَكُنْ لَّهٗ كُفُوًا أَحَدٌ. (٣×)\nلَا إِلٰهَ إِلَّا اللّٰهُ وَاللّٰهُ أَكْبَرُ وَلِلّٰهِ الْحَمْدُ.\nبِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ. قُلْ أَعُوْذُ بِرَبِّ الْفَلَقِ. مِنْ شَرِّ مَا خَلَقَ. وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ. وَمِنْ شَرِّ النَّفّٰثٰتِ فِي الْعُقَدِ. وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ.\nلَا إِلٰهَ إِلَّا اللّٰهُ وَاللّٰهُ أَكْبَرُ وَلِلّٰهِ الْحَمْدُ.\nبِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ. قُلْ أَعُوْذُ بِرَبِّ النَّاسِ. مَلِكِ النَّاسِ. إِلٰهِ النَّاسِ. مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ. الَّذِيْ يُوَسْوِسُ فِيْ صُدُوْرِ النَّاسِ. مِنَ الْجِنَّةِ وَالنَّاسِ.\nلَا إِلٰهَ إِلَّا اللّٰهُ وَاللّٰهُ أَكْبَرُ وَلِلّٰهِ الْحَمْدُ.',
    latin:
      "Bismillahirrahmanirrahim. Qul huwallahu ahad. Allahush-shamad. Lam yalid walam yulad. Walam yakul-lahu kufuwan ahad. (dibaca 3×)\nLaa ilaaha illallaahu wallaahu akbar walillaahil hamd.\n\nBismillahirrahmanirrahim. Qul a'udzu birabbil falaq. Min syarri ma khalaq. Wa min syarri ghasiqin idza waqab. Wa min syarrin-naffatsati fil 'uqad. Wa min syarri hasidin idza hasad.\nLaa ilaaha illallaahu wallaahu akbar walillaahil hamd.\n\nBismillahirrahmanirrahim. Qul a'udzu birabbin-nas. Malikin-nas. Ilahin-nas. Min syarril waswasil khannas. Alladzi yuwaswisu fi shudurin-nas. Minal jinnati wan-nas.\nLaa ilaaha illallaahu wallaahu akbar walillaahil hamd.",
    translation:
      'Katakanlah (Muhammad), "Dialah Allah Yang Maha Esa. Allah tempat bergantung segala sesuatu. Dia tidak beranak dan tidak pula diperanakkan, serta tidak ada sesuatu pun yang setara dengan-Nya." (3×) Tiada Tuhan selain Allah, Allah Mahabesar, dan segala puji milik Allah.\nKatakanlah, "Aku berlindung kepada Tuhan yang menguasai subuh, dari kejahatan makhluk-Nya, dari kejahatan malam apabila telah gelap gulita, dari kejahatan tukang sihir yang meniup buhul-buhul, dan dari kejahatan pendengki apabila ia dengki." Tiada Tuhan selain Allah, Allah Mahabesar, dan segala puji milik Allah.\nKatakanlah, "Aku berlindung kepada Tuhan manusia, Raja manusia, Sembahan manusia, dari kejahatan bisikan setan yang bersembunyi, yang membisikkan kejahatan ke dalam dada manusia, dari golongan jin dan manusia." Tiada Tuhan selain Allah, Allah Mahabesar, dan segala puji milik Allah.',
    repeatCount: 1,
    audio: null,
    notes:
      'Baca Surah Al-Ikhlas sebanyak 3 kali, lalu Al-Falaq 1 kali dan An-Nas 1 kali, masing-masing ditutup dengan kalimat tahlil dan takbir secara serempak.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_003',
    category: 'tahlil',
    sequence: 3,
    title: 'Awal Al-Baqarah (1–5), Wa Ilahukum & Ayat Kursi (2:255)',
    sectionType: 'quran',
    arabic:
      'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ. الٓمّٓ. ذٰلِكَ الْكِتٰبُ لَا رَيْبَ ۛ فِيْهِ ۛ هُدًى لِّلْمُتَّقِيْنَ. الَّذِيْنَ يُؤْمِنُوْنَ بِالْغَيْبِ وَيُقِيْمُوْنَ الصَّلٰوةَ وَمِمَّا رَزَقْنٰهُمْ يُنْفِقُوْنَ. وَالَّذِيْنَ يُؤْمِنُوْنَ بِمَآ أُنْزِلَ إِلَيْكَ وَمَآ أُنْزِلَ مِنْ قَبْلِكَ وَبِالْاٰخِرَةِ هُمْ يُوْقِنُوْنَ. أُولٰٓىِٕكَ عَلٰى هُدًى مِّنْ رَّبِّهِمْ ۙ وَأُولٰٓىِٕكَ هُمُ الْمُفْلِحُوْنَ.\nوَإِلٰهُكُمْ إِلٰهٌ وَّاحِدٌ ۚ لَآ إِلٰهَ إِلَّا هُوَ الرَّحْمٰنُ الرَّحِيْمُ.\nاَللّٰهُ لَآ إِلٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّوْمُ ۚ لَا تَأْخُذُهٗ سِنَةٌ وَّلَا نَوْمٌ ۗ لَهٗ مَا فِي السَّمٰوٰتِ وَمَا فِي الْأَرْضِ ۗ مَنْ ذَا الَّذِيْ يَشْفَعُ عِنْدَهٗٓ إِلَّا بِإِذْنِهٖ ۗ يَعْلَمُ مَا بَيْنَ أَيْدِيْهِمْ وَمَا خَلْفَهُمْ ۚ وَلَا يُحِيْطُوْنَ بِشَيْءٍ مِّنْ عِلْمِهٖٓ إِلَّا بِمَا شَاۤءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمٰوٰتِ وَالْأَرْضَ ۚ وَلَا يَـُٔوْدُهٗ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيْمُ.',
    latin:
      "Bismillahirrahmanirrahim. Alif-lam-mim. Dzalikal kitabu la raiba fih, hudal-lil muttaqin. Alladzina yu'minuna bil-ghaibi wa yuqimunash-shalata wa mimma razaqnahum yunfiqun. Walladzina yu'minuna bima unzila ilaika wa ma unzila min qablika wa bil-akhirati hum yuqinun. Ula-ika 'ala hudam-mir-rabbihim wa ula-ika humul muflihun.\n\nWa ilahukum ilahuw-wahid, la ilaha illa huwar-rahmanur-rahim.\n\nAllahu la ilaha illa huwal hayyul qayyum, la ta'khudzuhu sinatuw-wala naum, lahu ma fis-samawati wa ma fil ardh, man dzalladzi yasyfa'u 'indahu illa bi-idznih, ya'lamu ma baina aidihim wa ma khalfahum, wa la yuhithuna bisyai-im-min 'ilmihi illa bima sya-a, wasi'a kursiyyuhus-samawati wal ardha, wa la ya-uduhu hifzhuhuma wa huwal 'aliyyul 'azhim.",
    translation:
      'Alif Lam Mim. Kitab (Al-Qur’an) ini tidak ada keraguan padanya; petunjuk bagi mereka yang bertakwa, yaitu mereka yang beriman kepada yang gaib, melaksanakan sholat, dan menginfakkan sebagian rezeki yang Kami berikan kepada mereka, serta mereka yang beriman kepada kitab yang diturunkan kepadamu dan kitab-kitab yang diturunkan sebelummu, dan mereka yakin akan adanya akhirat. Merekalah yang mendapat petunjuk dari Tuhannya, dan merekalah orang-orang yang beruntung.\nDan Tuhan kamu adalah Tuhan Yang Maha Esa, tidak ada tuhan selain Dia, Yang Maha Pengasih lagi Maha Penyayang.\nAllah, tidak ada tuhan selain Dia. Yang Mahahidup, Yang terus-menerus mengurus (makhluk-Nya), tidak mengantuk dan tidak tidur. Milik-Nya apa yang ada di langit dan di bumi. Tidak ada yang dapat memberi syafaat di sisi-Nya tanpa izin-Nya. Dia mengetahui apa yang di hadapan dan di belakang mereka, dan mereka tidak mengetahui sesuatu pun tentang ilmu-Nya melainkan apa yang Dia kehendaki. Kursi-Nya meliputi langit dan bumi. Dan Dia tidak merasa berat memelihara keduanya, dan Dia Mahatinggi, Mahabesar.',
    repeatCount: 1,
    audio: null,
    notes:
      'Menghimpun awal Surah Al-Baqarah (1–5), ayat keesaan Allah (QS. Al-Baqarah: 163), dan Ayat Kursi (QS. Al-Baqarah: 255).',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_004',
    category: 'tahlil',
    sequence: 4,
    title: 'Akhir Surah Al-Baqarah (284–286) & Irhamna Ya Arhamar Rahimin',
    sectionType: 'quran',
    arabic:
      'لِلّٰهِ مَا فِي السَّمٰوٰتِ وَمَا فِي الْأَرْضِ ۗ وَإِنْ تُبْدُوْا مَا فِيْٓ أَنْفُسِكُمْ أَوْ تُخْفُوْهُ يُحَاسِبْكُمْ بِهِ اللّٰهُ ۗ فَيَغْفِرُ لِمَنْ يَّشَاۤءُ وَيُعَذِّبُ مَنْ يَّشَاۤءُ ۗ وَاللّٰهُ عَلٰى كُلِّ شَيْءٍ قَدِيْرٌ. اٰمَنَ الرَّسُوْلُ بِمَآ أُنْزِلَ إِلَيْهِ مِنْ رَّبِّهٖ وَالْمُؤْمِنُوْنَ ۗ كُلٌّ اٰمَنَ بِاللّٰهِ وَمَلٰٓىِٕكَتِهٖ وَكُتُبِهٖ وَرُسُلِهٖ ۗ لَا نُفَرِّقُ بَيْنَ أَحَدٍ مِّنْ رُّسُلِهٖ ۗ وَقَالُوْا سَمِعْنَا وَأَطَعْنَا غُفْرَانَكَ رَبَّنَا وَإِلَيْكَ الْمَصِيْرُ. لَا يُكَلِّفُ اللّٰهُ نَفْسًا إِلَّا وُسْعَهَا ۗ لَهَا مَا كَسَبَتْ وَعَلَيْهَا مَا اكْتَسَبَتْ ۗ رَبَّنَا لَا تُؤَاخِذْنَآ إِنْ نَّسِيْنَآ أَوْ أَخْطَأْنَا ۚ رَبَّنَا وَلَا تَحْمِلْ عَلَيْنَآ إِصْرًا كَمَا حَمَلْتَهٗ عَلَى الَّذِيْنَ مِنْ قَبْلِنَا ۚ رَبَّنَا وَلَا تُحَمِّلْنَا مَا لَا طَاقَةَ لَنَا بِهٖ ۚ وَاعْفُ عَنَّا ۗ وَاغْفِرْ لَنَا ۗ وَارْحَمْنَا ۗ أَنْتَ مَوْلٰىنَا فَانْصُرْنَا عَلَى الْقَوْمِ الْكٰفِرِيْنَ. اِرْحَمْنَا يَا أَرْحَمَ الرَّاحِمِيْنَ.',
    latin:
      "Lillahi ma fis-samawati wa ma fil ardh, wa in tubdu ma fi anfusikum au tukhfuhu yuhasibkum bihillah, fayaghfiru limay-yasya-u wa yu'adzdzibu may-yasya-u wallahu 'ala kulli syai-in qadir. Amanar-rasulu bima unzila ilaihi mir-rabbihi wal mu'minun, kullun amana billahi wa mala-ikatihi wa kutubihi wa rusulih, la nufarriqu baina ahadim-mir-rusulih, wa qalu sami'na wa atha'na ghufranaka rabbana wa ilaikal mashir. La yukallifullahu nafsan illa wus'aha, laha ma kasabat wa 'alaiha maktasabat, rabbana la tu-akhidzna in-nasina au akhtha'na, rabbana wa la tahmil 'alaina ishran kama hamaltahu 'alalladzina min qablina, rabbana wa la tuhammilna ma la thaqata lana bih, wa'fu 'anna, waghfir lana, warhamna, anta maulana fanshurna 'alal qaumil kafirin. Irhamna ya arhamar-rahimin.",
    translation:
      'Milik Allah-lah apa yang ada di langit dan di bumi. Jika kamu menyatakan apa yang ada di dalam hatimu atau menyembunyikannya, niscaya Allah memperhitungkannya bagimu; Dia mengampuni siapa yang Dia kehendaki dan mengazab siapa yang Dia kehendaki. Allah Mahakuasa atas segala sesuatu. Rasul telah beriman kepada Al-Qur’an yang diturunkan kepadanya dari Tuhannya, demikian pula orang-orang yang beriman; semuanya beriman kepada Allah, malaikat-malaikat-Nya, kitab-kitab-Nya, dan rasul-rasul-Nya, serta berkata, "Kami dengar dan kami taat, ampunilah kami ya Tuhan kami, dan kepada-Mu tempat kembali." Allah tidak membebani seseorang melainkan sesuai kesanggupannya... Ya Tuhan kami, jangan hukum kami jika kami lupa atau bersalah... Maafkanlah kami, ampunilah kami, dan rahmatilah kami; Engkaulah Pelindung kami, maka tolonglah kami atas kaum yang kafir. Rahmatilah kami wahai Tuhan Yang Maha Pengasih di antara para pengasih.',
    repeatCount: 1,
    audio: null,
    notes:
      'Pada penutup ayat 286, kalimat "Wa’fu ‘anna waghfir lana warhamna..." dilanjutkan dengan ucapan bersama "Irhamna ya arhamar-rahimin" (biasanya diulang 3× atau 7×).',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_005',
    category: 'tahlil',
    sequence: 5,
    title: 'Bacaan Istighfar',
    sectionType: 'established_prayer',
    arabic: 'أَسْتَغْفِرُ اللّٰهَ الْعَظِيْمَ',
    latin: "Astaghfirullaahal 'azhiim.",
    translation: 'Aku memohon ampun kepada Allah Yang Maha Agung.',
    repeatCount: 3,
    audio: null,
    notes:
      'Dibaca sebanyak 3 kali dengan khusyuk. Dapat juga disambung "alladzi laa ilaaha illaa huwal hayyul qayyuumu wa atuubu ilaih" pada bacaan ketiga.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_006',
    category: 'tahlil',
    sequence: 6,
    title: 'Pengantar Dzikir Tahlil (Afdhaludz Dzikri)',
    sectionType: 'customary_local',
    arabic:
      'أَفْضَلُ الذِّكْرِ فَاعْلَمْ أَنَّهٗ:\nلَا إِلٰهَ إِلَّا اللّٰهُ، حَيٌّ مَّوْجُوْدٌ.\nلَا إِلٰهَ إِلَّا اللّٰهُ، حَيٌّ مَّعْبُوْدٌ.\nلَا إِلٰهَ إِلَّا اللّٰهُ، حَيٌّ بَاقٍ لَّا يَمُوْتُ.',
    latin:
      "Afdhaludz-dzikri fa'lam annahu:\nLaa ilaaha illallaahu, hayyum-maujuud.\nLaa ilaaha illallaahu, hayyum-ma'buud.\nLaa ilaaha illallaahu, hayyum-baaqil-laa yamuut.",
    translation:
      'Sebaik-baik dzikir maka ketahuilah bahwasanya:\nTiada Tuhan selain Allah, Yang Mahahidup lagi Maha Ada.\nTiada Tuhan selain Allah, Yang Mahahidup lagi Maha Disembah.\nTiada Tuhan selain Allah, Yang Mahahidup lagi Maha Kekal yang tidak pernah mati.',
    repeatCount: 1,
    audio: null,
    notes:
      'Pemimpin tahlil melantunkan "Afdhaludz-dzikri fa’lam annahu" terlebih dahulu, kemudian jamaah menjawab kalimat tahlil pembuka secara beriringan.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_007',
    category: 'tahlil',
    sequence: 7,
    title: 'Bacaan Tahlil Utama (33×)',
    sectionType: 'established_prayer',
    arabic: 'لَا إِلٰهَ إِلَّا اللّٰهُ',
    latin: 'Laa ilaaha illallaah.',
    translation: 'Tiada Tuhan yang berhak disembah selain Allah.',
    repeatCount: 33,
    audio: null,
    notes:
      'Dibaca bersama jamaah dengan irama serempak sebanyak 33 kali (atau sesuai kesepakatan majelis). Gunakan tombol + Hitung di bawah untuk membantu hitungan.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_008',
    category: 'tahlil',
    sequence: 8,
    title: 'Kalimat Syahadat Penutup Tahlil',
    sectionType: 'customary_local',
    arabic:
      'لَا إِلٰهَ إِلَّا اللّٰهُ مُحَمَّدٌ رَّسُوْلُ اللّٰهِ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ، كَلِمَةُ حَقٍّ عَلَيْهَا نَحْيَا وَعَلَيْهَا نَمُوْتُ وَبِهَا نُبْعَثُ إِنْ شَاۤءَ اللّٰهُ تَعَالٰى مِنَ الْاٰمِنِيْنَ.',
    latin:
      "Laa ilaaha illallaahu Muhammadur-rasulullaahi shallallaahu 'alaihi wasallam, kalimatu haqqin 'alaihaa nahyaa wa 'alaihaa namuutu wa bihaa nub'atsu insyaa-allaahu ta'aalaa minal aaminiin.",
    translation:
      'Tiada Tuhan selain Allah dan Muhammad adalah utusan Allah semoga shalawat dan salam tercurah kepadanya; kalimat kebenaran yang dengannya kami hidup, dengannya kami wafat, dan dengannya pula kami dibangkitkan insya Allah termasuk golongan orang-orang yang aman.',
    repeatCount: 1,
    audio: null,
    notes:
      'Dibaca sekali sebagai pengunci setelah hitungan tahlil 33 kali selesai.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_009',
    category: 'tahlil',
    sequence: 9,
    title: 'Shalawat Nabi (3×)',
    sectionType: 'established_prayer',
    arabic: 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ، اَللّٰهُمَّ صَلِّ عَلَيْهِ وَسَلِّمْ.',
    latin: "Allaahumma shalli 'alaa Sayyidinaa Muhammad, Allaahumma shalli 'alaihi wasallim.",
    translation:
      'Ya Allah, limpahkanlah shalawat atas junjungan kami Nabi Muhammad; ya Allah, limpahkanlah shalawat serta salam atas beliau.',
    repeatCount: 3,
    audio: null,
    notes:
      'Dibaca 3 kali (pada bacaan ketiga umumnya jamaah melengkapi dengan "...ya Rabbi shalli ‘alaihi wasallim").',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_010',
    category: 'tahlil',
    sequence: 10,
    title: 'Bacaan Tasbih (33×)',
    sectionType: 'established_prayer',
    arabic: 'سُبْحَانَ اللّٰهِ وَبِحَمْدِهٖ، سُبْحَانَ اللّٰهِ الْعَظِيْمِ.',
    latin: "Subhaanallaahi wabihamdihii, subhaanallaahil 'azhiim.",
    translation:
      'Mahasuci Allah dan segala puji bagi-Nya, Mahasuci Allah Yang Maha Agung.',
    repeatCount: 33,
    audio: null,
    notes:
      'Dibaca secara berjamaah dengan penuh penghayatan sebanyak 33 kali menggunakan penghitung dzikir bila diperlukan.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_011',
    category: 'tahlil',
    sequence: 11,
    title: 'Shalawat & Permohonan Rahmat',
    sectionType: 'customary_local',
    arabic:
      'اَللّٰهُمَّ صَلِّ عَلٰى حَبِيْبِكَ سَيِّدِنَا مُحَمَّدٍ وَعَلٰى اٰلِهٖ وَصَحْبِهٖ وَسَلِّمْ أَجْمَعِيْنَ.',
    latin:
      "Allaahumma shalli 'alaa habiibika Sayyidinaa Muhammadin wa 'alaa aalihii wa shahbihii wasallim ajma'iin.",
    translation:
      'Ya Allah, limpahkanlah shalawat dan salam atas kekasih-Mu junjungan kami Nabi Muhammad beserta seluruh keluarga dan sahabat beliau semuanya.',
    repeatCount: 3,
    audio: null,
    notes:
      'Dibaca 3 kali (pada penutup ketiga biasa dilanjutkan "ajma’iin" dan dijawab "Aamiin yaa Rabbal ‘aalamiin") sebagai pengantar menuju akhir rangkaian dzikir.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'tahlil_012',
    category: 'tahlil',
    sequence: 12,
    title: 'Penutup Rangkaian Dzikir (Al-Fatihah Menuju Doa)',
    sectionType: 'customary_local',
    arabic:
      'اَلْفَاتِحَةُ. بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ. اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ. اَلرَّحْمٰنِ الرَّحِيْمِ. مٰلِكِ يَوْمِ الدِّيْنِ. إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِيْنُ. اِهْدِنَا الصِّرَاطَ الْمُسْتَقِيْمَ. صِرَاطَ الَّذِيْنَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ الْمَغْضُوْبِ عَلَيْهِمْ وَلَا الضَّالِّيْنَ. اٰمِيْنَ.',
    latin:
      "Al-Fatihah. Bismillahirrahmanirrahim. Alhamdulillahi rabbil 'alamin. Ar-rahmanirrahim. Maliki yaumiddin. Iyyaka na'budu wa iyyaka nasta'in. Ihdinash-shirathal mustaqim. Shirathalladzina an'amta 'alaihim ghairil maghdhubi 'alaihim wa ladh-dhallin. Amin.",
    translation:
      'Al-Fatihah. Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah Tuhan semesta alam... Amin.',
    repeatCount: 1,
    audio: null,
    notes:
      'Rangkaian dzikir dan tahlil ditutup dengan membaca Surah Al-Fatihah bersama sebelum beralih ke Pembaca Doa Penutup & Doa Arwah.',
    source: TAHLIL_SOURCE,
    validation: TAHLIL_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
];
