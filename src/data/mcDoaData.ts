import type { ContentRecord, ContentSourceRef, ContentValidationState } from '../../shared/domain/models';

const MC_SOURCE: ContentSourceRef = {
  name: 'Pedoman Pembawa Acara Majelis Tahlil Warga NASHIRA',
  reference: 'Naskah MC 10 Tahap Tahlilan Lingkungan',
  edition: 'Edisi Warga RT 17 (0.0.5-beta)',
};

const DOA_SOURCE: ContentSourceRef = {
  name: 'Rangkaian Doa Tahlil & Doa Arwah Tradisi Amaliyah Indonesia',
  reference: 'Majmu’ Syarif / Doa Tahlil Lengkap',
  edition: 'Naskah Bahasa Indonesia & Arab Berharakat (0.0.5-beta)',
};

const MC_VALIDATION: ContentValidationState = {
  arabic: 'not_applicable',
  harakat: 'not_applicable',
  latin: 'verified',
  translation: 'not_applicable',
  sequence: 'pending',
  reviewer: null,
  reviewedAt: null,
};

const MC_WITH_ARABIC_VALIDATION: ContentValidationState = {
  arabic: 'verified',
  harakat: 'verified',
  latin: 'verified',
  translation: 'verified',
  sequence: 'pending',
  reviewer: null,
  reviewedAt: null,
};

const DOA_VALIDATION: ContentValidationState = {
  arabic: 'verified',
  harakat: 'verified',
  latin: 'verified',
  translation: 'verified',
  sequence: 'pending',
  reviewer: null,
  reviewedAt: null,
};

export const MC_RECORDS: ContentRecord[] = [
  {
    id: 'mc_001',
    category: 'mc',
    sequence: 1,
    title: 'Salam Pembuka & Muqaddimah',
    sectionType: 'mc_stage',
    arabic:
      'اَلسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ. اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ، وَالصَّلَاةُ وَالسَّلَامُ عَلٰى أَشْرَفِ الْأَنْبِيَاءِ وَالْمُرْسَلِيْنَ سَيِّدِنَا مُحَمَّدٍ وَعَلٰى اٰلِهٖ وَصَحْبِهٖ أَجْمَعِيْنَ.',
    latin:
      "Assalamu'alaikum warahmatullahi wabarakatuh. Alhamdulillahi rabbil 'alamin, wash-shalatu wassalamu 'ala asyrafil anbiya-i wal mursalin, Sayyidina Muhammadin wa 'ala alihi wa shahbihi ajma'in. Amma ba'du.\n\nPuji syukur ke hadirat Allah SWT yang telah melimpahkan nikmat iman, sehat, serta kesempatan sehingga kita dapat berkumpul bersama di majelis malam ini. Shalawat serta salam semoga senantiasa tercurah kepada junjungan kita Nabi Besar Muhammad SAW, keluarga, sahabat, serta umatnya hingga akhir zaman.",
    translation:
      'Semoga keselamatan, rahmat, dan keberkahan Allah tercurah atas kalian. Segala puji bagi Allah Tuhan semesta alam; shalawat dan salam semoga terlimpah kepada semulia-mulia nabi dan rasul, junjungan kita Nabi Muhammad SAW, beserta seluruh keluarga dan sahabat beliau.',
    repeatCount: 1,
    audio: null,
    notes:
      'Awali dengan suara yang tenang, jelas, dan senyum ramah setelah jamaah duduk tertib. Pastikan pengeras suara terdengar nyaman di seluruh ruangan.',
    source: MC_SOURCE,
    validation: MC_WITH_ARABIC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_002',
    category: 'mc',
    sequence: 2,
    title: 'Penghormatan & Sapaan',
    sectionType: 'mc_stage',
    arabic: null,
    latin:
      'Yang kami hormati keluarga besar Shohibul Bait, Bapak/Ibu [Nama Tuan Rumah] sekeluarga selaku tuan rumah.\nYang kami hormati Bapak Ketua RT / pengurus lingkungan, para alim ulama, sesepuh pinisepuh, serta seluruh bapak, ibu, dan jamaah hadirin yang dimuliakan Allah SWT.',
    translation: null,
    repeatCount: 1,
    audio: null,
    notes:
      'Sesuaikan urutan sapaan apabila hadir tokoh masyarakat, takmir musholla/masjid, atau keluarga sepuh tertentu sebelum masuk ke penyampaian hajat.',
    source: MC_SOURCE,
    validation: MC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_003',
    category: 'mc',
    sequence: 3,
    title: 'Penyampaian Hajat Tuan Rumah',
    sectionType: 'mc_stage',
    arabic: null,
    latin:
      'Hadirin jamaah yang dirahmati Allah, pada kesempatan malam hari ini kita hadir memenuhi undangan keluarga Bapak/Ibu [Nama Tuan Rumah] dalam rangka tahlilan dan doa bersama untuk mendoakan almarhum/almarhumah [Nama Almarhum/Almarhumah], serta memohonkan keberkahan dan keselamatan bagi keluarga yang ditinggalkan.\n\n(Catatan penyesuaian hajat syukuran: "...dalam rangka tasyakuran dan doa bersama memohon keberkahan atas [sebutkan hajat tuan rumah] keluarga Bapak/Ibu [Nama Tuan Rumah].")',
    translation: null,
    repeatCount: 1,
    audio: null,
    notes:
      'Konfirmasikan ejaan nama lengkap [Nama Almarhum/Almarhumah] beserta bin/binti-nya kepada Shohibul Bait sebelum acara dimulai agar petugas tawassul dan doa tidak keliru menyebut.',
    source: MC_SOURCE,
    validation: MC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_004',
    category: 'mc',
    sequence: 4,
    title: 'Pembacaan Susunan Acara',
    sectionType: 'mc_stage',
    arabic: null,
    latin:
      'Agar majelis malam ini berjalan tertib dan khusyuk, izinkan saya membacakan susunan acara kita pada malam hari ini:\n1. Pembukaan\n2. Pengantar Tawassul dan Pembacaan Surah Al-Fatihah\n3. Pembacaan Surah Yasin (83 ayat)\n4. Rangkaian Dzikir dan Tahlil\n5. Doa Penutup dan Doa Arwah\n6. Ramah Tamah dan Penutup.\n\nMarilah kita buka majelis ini dengan membaca Ummul Kitab, Surah Al-Fatihah, dengan niat tulus mengharap ridha Allah SWT. \'Ala hadzihin-niyyah wa likulli niyyatin shalihah, Al-Fatihah...',
    translation: null,
    repeatCount: 1,
    audio: null,
    notes:
      'Beri jeda sejenak sekitar 15–20 detik agar jamaah selesai membaca Surah Al-Fatihah pembuka dengan tenang sebelum melanjutkan ke tahap berikutnya.',
    source: MC_SOURCE,
    validation: MC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_005',
    category: 'mc',
    sequence: 5,
    title: 'Pengantar Tawassul & Al-Fatihah',
    sectionType: 'mc_stage',
    arabic: null,
    latin:
      'Alhamdulillah, acara telah kita buka bersama. Memasuki acara kedua yaitu pengantar tawassul dan pengiriman pahala Surah Al-Fatihah yang ditujukan kepada Rasulullah SAW, para ulama, orang tua, serta khusus kepada almarhum/almarhumah [Nama Almarhum/Almarhumah].\n\nKepada yang terhormat Bapak [Nama Imam/Petugas Tawassul], waktu dan tempat kami persilakan.',
    translation: null,
    repeatCount: 1,
    audio: null,
    notes:
      'Jika tawassul langsung dipimpin oleh Pembaca Tahlil atau Pembaca Yasin, sebutkan nama petugas yang sesuai pada jadwal aktif.',
    source: MC_SOURCE,
    validation: MC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_006',
    category: 'mc',
    sequence: 6,
    title: 'Transisi Pembacaan Surah Yasin',
    sectionType: 'mc_stage',
    arabic: null,
    latin:
      'Terima kasih kami sampaikan. Acara berikutnya adalah pembacaan Surah Yasin secara bersama-sama, dari ayat pertama hingga ayat ke-83, yang insya Allah akan dipimpin oleh Bapak [Nama Pembaca Yasin].\n\nKepada jamaah sekalian mari kita ikuti dengan tartil dan penuh kekhusyukan. Kepada Bapak [Nama Pembaca Yasin], kami persilakan.',
    translation: null,
    repeatCount: 1,
    audio: null,
    notes:
      'Tunggu hingga pembacaan Surah Yasin ayat ke-83 benar-benar rampung dan jamaah mengucap Shadaqallahul ‘azhim sebelum mengambil alih mikrofon kembali.',
    source: MC_SOURCE,
    validation: MC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_007',
    category: 'mc',
    sequence: 7,
    title: 'Transisi Dzikir & Tahlil',
    sectionType: 'mc_stage',
    arabic: null,
    latin:
      'Shadaqallahul \'azhim. Jazakumullahu khairan katsiran kepada Bapak [Nama Pembaca Yasin] beserta seluruh jamaah atas lantunan ayat suci Surah Yasin.\n\nSelanjutnya kita memasuki acara keempat, yaitu pembacaan rangkaian dzikir, istighfar, tasbih, shalawat, serta tahlil yang akan dipandu oleh Bapak [Nama Pembaca Tahlil]. Kepada beliau, waktu kami persilakan.',
    translation: null,
    repeatCount: 1,
    audio: null,
    notes:
      'Pastikan jamaah siap mengikuti irama bacaan dzikir tahlil. Jika memakai penghitung dzikir, petugas dapat memanfaatkan mode Pembaca Tahlil pada aplikasi.',
    source: MC_SOURCE,
    validation: MC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_008',
    category: 'mc',
    sequence: 8,
    title: 'Transisi Doa Penutup & Doa Arwah',
    sectionType: 'mc_stage',
    arabic: null,
    latin:
      'Alhamdulillahi rabbil \'alamin, rangkaian bacaan dzikir dan tahlil telah kita lalui bersama dengan khidmat.\n\nTibalah kita pada puncak acara, yakni pembacaan doa penutup dan doa khusus ahli kubur yang akan dipimpin oleh Bapak [Nama Pembaca Doa]. Mari kita tengadahkan tangan dengan penuh harap agar segala doa diijabah oleh Allah SWT. Kepada Bapak [Nama Pembaca Doa], kami persilakan.',
    translation: null,
    repeatCount: 1,
    audio: null,
    notes:
      'Segera serahkan mikrofon atau isyarat kepada Pembaca Doa agar suasana khusyuk jamaah tetap terjaga tanpa jeda terlalu lama.',
    source: MC_SOURCE,
    validation: MC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_009',
    category: 'mc',
    sequence: 9,
    title: 'Ucapan Terima Kasih Tuan Rumah',
    sectionType: 'mc_stage',
    arabic: null,
    latin:
      'Amin ya Rabbal \'alamin. Atas nama keluarga besar Bapak/Ibu [Nama Tuan Rumah] selaku tuan rumah, kami menghaturkan terima kasih yang sebesar-besarnya atas kehadiran, keikhlasan doa, serta keluangan waktu bapak, ibu, dan seluruh jamaah.\n\nTuan rumah juga memohon maaf yang setulus-tulusnya apabila dalam penyambutan, tempat duduk, maupun hidangan yang disajikan terdapat hal yang kurang berkenan. Setelah majelis ditutup, kami persilakan jamaah untuk menikmati hidangan ramah tamah yang telah disediakan.',
    translation: null,
    repeatCount: 1,
    audio: null,
    notes:
      'Sampaikan juga informasi singkat jadwal pertemuan tahlilan warga berikutnya bila ada titipan pengumuman dari pengurus RT.',
    source: MC_SOURCE,
    validation: MC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'mc_010',
    category: 'mc',
    sequence: 10,
    title: 'Salam Penutup',
    sectionType: 'mc_stage',
    arabic:
      'سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ، أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا أَنْتَ، أَسْتَغْفِرُكَ وَأَتُوْبُ إِلَيْكَ. وَالسَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ.',
    latin:
      "Marilah kita tutup acara pada malam hari ini dengan bacaan hamdalah bersama, Alhamdulillahi rabbil 'alamin, serta doa kafaratul majelis: Subhanakallahumma wabihamdika, asyhadu alla ilaha illa anta, astaghfiruka wa atubu ilaik.\n\nSaya selaku pembawa acara mohon maaf atas segala khilaf dan tutur kata yang kurang berkenan. Billahit-taufiq wal hidayah, wassalamu'alaikum warahmatullahi wabarakatuh.",
    translation:
      'Mahasuci Engkau ya Allah dan segala puji bagi-Mu. Aku bersaksi bahwa tiada Tuhan selain Engkau; aku memohon ampun dan bertobat kepada-Mu. Semoga keselamatan, rahmat, dan keberkahan Allah tercurah atas kalian.',
    repeatCount: 1,
    audio: null,
    notes:
      'Akhiri dengan salam yang tegas namun hangat, lalu persilakan jamaah beramah tamah dengan tertib.',
    source: MC_SOURCE,
    validation: MC_WITH_ARABIC_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
];

export const DOA_RECORDS: ContentRecord[] = [
  {
    id: 'doa_001',
    category: 'doa',
    sequence: 1,
    title: 'Pembuka Doa (Ta’awudz, Hamdalah & Shalawat)',
    sectionType: 'established_prayer',
    arabic:
      'أَعُوْذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيْمِ. بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ. اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ، حَمْدَ الشَّاكِرِيْنَ، حَمْدَ النَّاعِمِيْنَ، حَمْدًا يُوَافِيْ نِعَمَهٗ وَيُكَافِئُ مَزِيْدَهٗ. يَا رَبَّنَا لَكَ الْحَمْدُ كَمَا يَنْبَغِيْ لِجَلَالِ وَجْهِكَ وَعَظِيْمِ سُلْطَانِكَ. اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى اٰلِ سَيِّدِنَا مُحَمَّدٍ.',
    latin:
      "A'udzu billahi minasy-syaithanir-rajim. Bismillahirrahmanirrahim. Alhamdulillahi rabbil 'alamin, hamdasy-syakirin, hamdan-na'imin, hamdan yuwafi ni'amahu wa yukafi-u mazidah. Ya rabbana lakal hamdu kama yanbaghi lijalali wajhika wa 'azhimi sulthanik. Allahumma shalli wasallim 'ala Sayyidina Muhammadin wa 'ala ali Sayyidina Muhammad.",
    translation:
      'Aku berlindung kepada Allah dari godaan setan yang terkutuk. Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang. Segala puji bagi Allah Tuhan semesta alam, pujian orang-orang yang bersyukur, pujian orang-orang yang memperoleh nikmat, pujian yang menyamai nikmat-nikmat-Nya dan sepadan dengan tambahan karunia-Nya. Wahai Tuhan kami, hanya bagi-Mu segala puji sebagaimana layak bagi keagungan wajah-Mu dan kebesaran kekuasaan-Mu. Ya Allah, limpahkanlah shalawat dan salam kepada junjungan kami Nabi Muhammad beserta keluarganya.',
    repeatCount: 1,
    audio: null,
    notes:
      'Dibaca tenang di awal doa sebagai pembuka munajat sebelum memanjatkan permohonan pahala bacaan dan doa arwah.',
    source: DOA_SOURCE,
    validation: DOA_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'doa_002',
    category: 'doa',
    sequence: 2,
    title: 'Doa Penerimaan & Penyerahan Pahala Bacaan',
    sectionType: 'established_prayer',
    arabic:
      'اَللّٰهُمَّ تَقَبَّلْ وَأَوْصِلْ ثَوَابَ مَا قَرَأْنَاهُ مِنَ الْقُرْاٰنِ الْعَظِيْمِ، وَمَا هَلَّلْنَا وَمَا سَبَّحْنَا وَمَا اسْتَغْفَرْنَا وَمَا صَلَّيْنَا عَلٰى سَيِّدِنَا مُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ، هَدِيَّةً وَاصِلَةً وَرَحْمَةً نَازِلَةً وَبَرَكَةً شَامِلَةً، نُقَدِّمُ ذٰلِكَ وَنُهْدِيْهِ إِلٰى حَضْرَةِ حَبِيْبِنَا وَشَفِيْعِنَا رَسُوْلِ اللّٰهِ سَيِّدِنَا مُحَمَّدٍ صَلَّى اللّٰهُ عَلَيْهِ وَسَلَّمَ، وَإِلٰى جَمِيْعِ إِخْوَانِهٖ مِنَ الْأَنْبِيَاءِ وَالْمُرْسَلِيْنَ وَالْأَوْلِيَاءِ وَالشُّهَدَاءِ وَالصَّالِحِيْنَ، وَخُصُوْصًا إِلٰى رُوْحِ مَنِ اجْتَمَعْنَا هٰهُنَا بِسَبَبِهٖ.',
    latin:
      "Allahumma taqabbal wa aushil tsawaba ma qara'nahu minal Qur'anil 'azhim, wa ma hallalna, wa ma sabbahna, wa mastaghfarna, wa ma shallaina 'ala Sayyidina Muhammadin shallallahu 'alaihi wasallam, hadiyyatan washilatan wa rahmatan nazilatan wa barakatan syamilatan, nuqaddimu dzalika wa nuhdihi ila hadhrati habibina wa syafi'ina Rasulillahi Sayyidina Muhammadin shallallahu 'alaihi wasallam, wa ila jami'i ikhwanihi minal anbiya-i wal mursalin wal auliya-i wasy-syuhada-i wash-shalihin, wa khushushan ila ruhi manijtama'na hahuna bisababihi ([Nama Almarhum/Almarhumah]).",
    translation:
      'Ya Allah, terimalah dan sampaikanlah pahala ayat-ayat Al-Qur’an yang agung yang telah kami baca, tahlil, tasbih, istighfar, serta shalawat kepada junjungan kami Nabi Muhammad SAW sebagai hadiah yang sampai, rahmat yang turun, dan keberkahan yang merata. Kami haturkan pahala itu ke hadirat kekasih dan pemberi syafaat kami Rasulullah SAW, kepada seluruh nabi, rasul, wali, syuhada, dan orang-orang shalih, serta terkhusus kepada ruh almarhum/almarhumah yang menjadi sebab berkumpulnya kami di tempat ini.',
    repeatCount: 1,
    audio: null,
    notes:
      'Saat sampai pada bagian akhir (...manijtama’na hahuna bisababihi), sebutkan nama lengkap [Nama Almarhum/Almarhumah] bin/binti ayah kandungnya.',
    source: DOA_SOURCE,
    validation: DOA_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'doa_003',
    category: 'doa',
    sequence: 3,
    title: 'Doa Khusus Ahli Kubur & Arwah',
    sectionType: 'established_prayer',
    arabic:
      'اَللّٰهُمَّ اغْفِرْ لَهُمْ وَارْحَمْهُمْ وَعَافِهِمْ وَاعْفُ عَنْهُمْ، وَأَكْرِمْ نُزُلَهُمْ وَوَسِّعْ مَدْخَلَهُمْ وَاغْسِلْهُمْ بِالْمَاءِ وَالثَّلْجِ وَالْبَرَدِ وَنَقِّهِمْ مِنَ الْخَطَايَا كَمَا يُنَقَّى الثَّوْبُ الْأَبْيَضُ مِنَ الدَّنَسِ، وَأَبْدِلْهُمْ دَارًا خَيْرًا مِنْ دَارِهِمْ وَأَهْلًا خَيْرًا مِنْ أَهْلِهِمْ وَأَدْخِلْهُمُ الْجَنَّةَ وَأَعِذْهُمْ مِنْ عَذَابِ الْقَبْرِ وَفِتْنَتِهٖ وَمِنْ عَذَابِ النَّارِ.',
    latin:
      "Allahummaghfir lahum warhamhum wa 'afihim wa'fu 'anhum, wa akrim nuzulahum wa wassi' madkhalahum waghsilhum bil-ma-i wats-tsalji wal-baradi wa naqqihim minal khathaya kama yunaqqats-tsaubul abyadhu minad-danas, wa abdilhum daran khairan min darihim wa ahlan khairan min ahlihim wa adkhilhumul jannata wa a'idzhum min 'adzabil qabri wa fitnatihi wa min 'adzabin-nar.",
    translation:
      'Ya Allah, ampunilah mereka, rahmatilah mereka, sejahterakanlah mereka, dan maafkanlah segala kesalahan mereka. Muliakanlah tempat tinggal mereka, luaskanlah kubur mereka, sucikanlah mereka dengan air, salju, dan embun, serta bersihkanlah mereka dari segala dosa sebagaimana kain putih dibersihkan dari kotoran. Gantikanlah bagi mereka rumah yang lebih baik dari rumahnya, keluarga yang lebih baik, masukkanlah mereka ke dalam surga, dan lindungilah mereka dari siksa kubur, fitnah kubur, serta siksa neraka.',
    repeatCount: 1,
    audio: null,
    notes:
      'Dhamir jamak (-hum) pada bacaan ini sekaligus mendoakan [Nama Almarhum/Almarhumah] beserta seluruh ahli kubur keluarga. Apabila mengkhususkan satu orang saja, akhiran dapat dibaca -hu (laki-laki) atau -ha (perempuan).',
    source: DOA_SOURCE,
    validation: DOA_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'doa_004',
    category: 'doa',
    sequence: 4,
    title: 'Doa Kelapangan Kubur & Rahmat Leluhur',
    sectionType: 'established_prayer',
    arabic:
      'اَللّٰهُمَّ أَنْزِلِ الرَّحْمَةَ وَالْمَغْفِرَةَ عَلٰى أَهْلِ الْقُبُوْرِ مِنْ أَهْلِ لَا إِلٰهَ إِلَّا اللّٰهُ مُحَمَّدٌ رَسُوْلُ اللّٰهِ. اَللّٰهُمَّ اجْعَلْ قَبْرَهُمْ رَوْضَةً مِنْ رِيَاضِ الْجِنَانِ، وَلَا تَجْعَلْ قَبْرَهُمْ حُفْرَةً مِنْ حُفَرِ النِّيْرَانِ. اَللّٰهُمَّ اغْفِرْ لِآبَائِنَا وَأُمَّهَاتِنَا وَأَجْدَادِنَا وَجَدَّاتِنَا وَمَشَايِخِنَا وَلِجَمِيْعِ الْمُسْلِمِيْنَ وَالْمُسْلِمَاتِ وَالْمُؤْمِنِيْنَ وَالْمُؤْمِنَاتِ الْأَحْيَاءِ مِنْهُمْ وَالْأَمْوَاتِ.',
    latin:
      "Allahumma anzilir-rahmata wal-maghfirata 'ala ahlil qubur min ahli la ilaha illallah Muhammadur-rasulullah. Allahummaj'al qabrahum raudhatan min riyadhil jinan, wa la taj'al qabrahum hufratan min hufarin-niran. Allahummaghfir li aba-ina wa ummahatina wa ajdadina wa jaddatina wa masyayikhina wa lijami'il muslimina wal muslimat wal mu'minina wal mu'minat al-ahya-i minhum wal amwat.",
    translation:
      'Ya Allah, turunkanlah rahmat dan ampunan atas seluruh penghuni kubur dari golongan ahli kalimat Laa ilaaha illallah Muhammadur-rasulullah. Ya Allah, jadikanlah kubur mereka taman dari taman-taman surga dan jangan Engkau jadikan kubur mereka jurang dari jurang-jurang neraka. Ya Allah, ampunilah ayah-ayah kami, ibu-ibu kami, kakek-nenek kami, para guru kami, serta segenap kaum muslimin dan muslimat, mukminin dan mukminat, baik yang masih hidup maupun yang telah wafat.',
    repeatCount: 1,
    audio: null,
    notes:
      'Memohonkan kelapangan alam kubur tidak hanya untuk almarhum yang dihajatkan, tetapi juga kedua orang tua, para leluhur, guru, dan kaum muslimin.',
    source: DOA_SOURCE,
    validation: DOA_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'doa_005',
    category: 'doa',
    sequence: 5,
    title: 'Doa Keselamatan Tuan Rumah & Jamaah',
    sectionType: 'established_prayer',
    arabic:
      'اَللّٰهُمَّ إِنَّا نَسْأَلُكَ سَلَامَةً فِي الدِّيْنِ، وَعَافِيَةً فِي الْجَسَدِ، وَزِيَادَةً فِي الْعِلْمِ، وَبَرَكَةً فِي الرِّزْقِ، وَتَوْبَةً قَبْلَ الْمَوْتِ، وَرَحْمَةً عِنْدَ الْمَوْتِ، وَمَغْفِرَةً بَعْدَ الْمَوْتِ. اَللّٰهُمَّ هَوِّنْ عَلَيْنَا فِيْ سَكَرَاتِ الْمَوْتِ وَالنَّجَاةَ مِنَ النَّارِ وَالْعَفْوَ عِنْدَ الْحِسَابِ.',
    latin:
      "Allahumma inna nas-aluka salamatan fid-din, wa 'afiyatan fil-jasad, wa ziyadatan fil-'ilmi, wa barakatan fir-rizqi, wa taubatan qablal maut, wa rahmatan 'indal maut, wa maghfiratan ba'dal maut. Allahumma hawwin 'alaina fi sakaratil maut wan-najata minan-nari wal-'afwa 'indal hisab.",
    translation:
      'Ya Allah, sesungguhnya kami memohon kepada-Mu keselamatan dalam beragama, kesehatan jasmani, tambahan ilmu, keberkahan rezeki, tobat sebelum wafat, rahmat ketika wafat, serta ampunan sesudah wafat. Ya Allah, ringankanlah bagi kami sakaratul maut, karuniakanlah keselamatan dari siksa neraka, serta keampunan ketika hari perhitungan.',
    repeatCount: 1,
    audio: null,
    notes:
      "Doa keselamatan (Do'a Selamat) bagi Shohibul Bait dan seluruh jamaah warga agar senantiasa diberi kesehatan, keberkahan rezeki, dan husnul khatimah. Naskah lengkap juga tersedia pada menu Bacaan > Wirid & Doa.",
    source: DOA_SOURCE,
    validation: DOA_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'doa_006',
    category: 'doa',
    sequence: 6,
    title: 'Doa Kebaikan Dunia & Akhirat',
    sectionType: 'established_prayer',
    arabic:
      'رَبَّنَا لَا تُزِغْ قُلُوْبَنَا بَعْدَ إِذْ هَدَيْتَنَا وَهَبْ لَنَا مِنْ لَّدُنْكَ رَحْمَةً إِنَّكَ أَنْتَ الْوَهَّابُ. رَبَّنَا اٰتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْاٰخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ.',
    latin:
      "Rabbana la tuzigh qulubana ba'da idz hadaitana wahab lana min ladunka rahmatan innaka antal wahhab. Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina 'adzaban-nar.",
    translation:
      'Ya Tuhan kami, janganlah Engkau condongkan hati kami kepada kesesatan setelah Engkau beri petunjuk kepada kami, dan karuniakanlah kepada kami rahmat dari sisi-Mu; sesungguhnya Engkau Maha Pemberi. Ya Tuhan kami, berilah kami kebaikan di dunia dan kebaikan di akhirat, serta peliharalah kami dari siksa neraka.',
    repeatCount: 1,
    audio: null,
    notes:
      "Doa sapu jagat (QS. Ali Imran ayat 8 dan QS. Al-Baqarah ayat 201) yang diaminkan secara serempak oleh seluruh jamaah. Tersedia juga sebagai Do'a Sapu Jagad di menu Bacaan > Wirid & Doa.",
    source: DOA_SOURCE,
    validation: DOA_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
  {
    id: 'doa_007',
    category: 'doa',
    sequence: 7,
    title: 'Shalawat Penutup & Al-Fatihah',
    sectionType: 'established_prayer',
    arabic:
      'وَصَلَّى اللّٰهُ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى اٰلِهٖ وَصَحْبِهٖ وَسَلَّمَ. سُبْحَانَ رَبِّكَ رَبِّ الْعِزَّةِ عَمَّا يَصِفُوْنَ، وَسَلَامٌ عَلَى الْمُرْسَلِيْنَ، وَالْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ. اَلْفَاتِحَةُ...',
    latin:
      "Wa shallallahu 'ala Sayyidina Muhammadin wa 'ala alihi wa shahbihi wasallam. Subhana rabbika rabbil 'izzati 'amma yashifun, wa salamun 'alal mursalin, walhamdulillahi rabbil 'alamin. Al-Fatihah...",
    translation:
      'Semoga shalawat dan salam Allah tercurah atas junjungan kami Nabi Muhammad, keluarga, dan para sahabatnya. Mahasuci Tuhanmu Pemilik keagungan dari segala sifat yang mereka tuduhkan, kesejahteraan atas para rasul, dan segala puji bagi Allah Tuhan semesta alam. Al-Fatihah...',
    repeatCount: 1,
    audio: null,
    notes:
      'Setelah bacaan penutup ini, jamaah membaca Surah Al-Fatihah bersama secara perlahan dalam hati sebelum mikrofon dikembalikan kepada Pembawa Acara.',
    source: DOA_SOURCE,
    validation: DOA_VALIDATION,
    status: 'review_required',
    contentVersion: 1,
  },
];
