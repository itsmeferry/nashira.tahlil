export type KhutbahCategoryId = 'jumat' | 'idul-fitri' | 'idul-adha';

export interface KhutbahRukunItem {
  id: string;
  label: string;
}

export interface KhutbahPart {
  title: string;
  arabicIntro: string;
  latinIntro: string;
  bodyParagraphs: string[];
  dalilRef: string;
}

export interface KhutbahEntry {
  id: string;
  category: KhutbahCategoryId;
  categoryLabel: string;
  title: string;
  themeTag: string;
  authorNote: string;
  estimatedMinutes: number;
  khutbah1: KhutbahPart;
  khutbah2: KhutbahPart;
}

export const KHUTBAH_RUKUN_CHECKLIST: KhutbahRukunItem[] = [
  { id: 'rukun_hamdalah', label: '1. Membaca Hamdalah (Alhamdulillah) di Khutbah 1 & 2' },
  { id: 'rukun_shalawat', label: '2. Membaca Shalawat kepada Nabi Muhammad SAW di Khutbah 1 & 2' },
  { id: 'rukun_taqwa', label: '3. Wasiat Takwa kepada Allah SWT di Khutbah 1 & 2' },
  { id: 'rukun_ayat', label: '4. Membaca Minimal Satu Ayat Suci Al-Qur’an di salah satu Khutbah' },
  { id: 'rukun_doa', label: '5. Memanjatkan Doa untuk Kaum Mukminin pada Khutbah Kedua' },
];

export const KHUTBAH_COLLECTION: KhutbahEntry[] = [
  {
    id: 'khutbah_jumat_1_ketenangan',
    category: 'jumat',
    categoryLabel: 'Khutbah Jumat',
    title: 'Menjaga Ketenangan Hati & Persaudaraan di Tengah Perubahan Zaman',
    themeTag: 'Ukhuwah & Akhlak Sosial',
    authorNote: 'Khutbah Jumat NU Lengkap · Rukun Syafi’iyah',
    estimatedMinutes: 12,
    khutbah1: {
      title: 'Khutbah Pertama — Taqwa dan Kejujuran Hati',
      arabicIntro:
        'اَلْحَمْدُ لِلّٰهِ الَّذِيْ هَدَانَا لِهٰذَا وَمَا كُنَّا لِنَهْتَدِيَ لَوْلَا أَنْ هَدَانَا اللّٰهُ. أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَحْدَهٗ لَا شَرِيْكَ لَهٗ، وَأَشْهَدُ أَنَّ سَيِّدَنَا مُحَمَّدًا عَبْدُهٗ وَرَسُوْلُهٗ. اَللّٰهُمَّ صَلِّ وَسَلِّمْ وَبَارِكْ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِهٖ وَأَصْحَابِهٖ أَجْمَعِيْنَ. أَمَّا بَعْدُ، فَيَا أَيُّهَا الْمُسْلِمُوْنَ، أُوْصِيْكُمْ وَنَفْسِيْ بِتَقْوَى اللّٰهِ فَقَدْ فَازَ الْمُتَّقُوْنَ.',
      latinIntro:
        'Alhamdulillaahil-ladzii hadaanaa lihaadzaa... Asyhadu al-laa ilaaha illallaah wa asyhadu anna sayyidanaa Muhammadan ‘abduhuu wa rasuuluh. Allaahumma shalli wa sallim ‘alaa sayyidinaa Muhammad. Uushiikum wa nafsii bitaqwallaahi faqad faazal-muttaquun.',
      bodyParagraphs: [
        'Ma’asyiral Muslimin rahimakumullah. Marilah kita senantiasa meningkatkan ketakwaan kepada Allah SWT dengan menjalankan segala perintah-Nya dan menjauhi seluruh larangan-Nya. Ketakwaan bukan hanya tampak pada ibadah ritual, melainkan juga pada kebersihan lisan, kejujuran bekerja, dan kehangatan kita memperlakukan tetangga serta sesama.',
        'Allah SWT berfirman dalam Surah Al-Hujurat ayat 10: "Innamal-mu’minuuna ikhwatun fa ashlihuu baina akhawaikum wattaqullaaha la‘allakum turhamuun." — Sesungguhnya orang-orang mukmin itu bersaudara, maka damaikanlah di antara kedua saudaramu dan bertakwalah kepada Allah agar kamu mendapat rahmat.',
        'Di tengah arus informasi yang serba cepat hari ini, seorang mukmin dituntut untuk menahan diri sebelum menyebarkan kabar yang belum jelas kebenarannya (tabayyun), menjaga silaturahmi, dan menebarkan kesejukan di lingkungan masyarakat.',
        'Semoga Allah menjaga hati kita agar selalu lapang memaafkan, ringan membantu yang kesusahan, dan istiqamah berada di jalan Ahlussunnah wal Jamaah.',
      ],
      dalilRef: 'QS. Al-Hujurat: 10 · HR. Bukhari tentang hakikat muslim yang menyelamatkan sesama dari gangguan lisan dan tangannya.',
    },
    khutbah2: {
      title: 'Khutbah Kedua — Wasiat Takwa & Doa Kaum Mukminin',
      arabicIntro:
        'اَلْحَمْدُ لِلّٰهِ حَمْدًا كَثِيْرًا كَمَا أَمَرَ. أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهٗ وَرَسُوْلُهٗ. اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ وَعَلٰى آلِهٖ وَصَحْبِهٖ أَجْمَعِيْنَ. أَمَّا بَعْدُ، فَاتَّقُوا اللّٰهَ حَقَّ تُقَاتِهٖ. إِنَّ اللّٰهَ وَمَلَائِكَتَهٗ يُصَلُّوْنَ عَلَى النَّبِيِّ يَا أَيُّهَا الَّذِيْنَ آمَنُوْا صَلُّوْا عَلَيْهِ وَسَلِّمُوْا تَسْلِيْمًا. اَللّٰهُمَّ اغْفِرْ لِلْمُسْلِمِيْنَ وَالْمُسْلِمَاتِ وَالْمُؤْمِنِيْنَ وَالْمُؤْمِنَاتِ الْأَحْيَاءِ مِنْهُمْ وَالْأَمْوَاتِ. رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ. عِبَادَ اللّٰهِ، إِنَّ اللّٰهَ يَأْمُرُ بِالْعَدْلِ وَالْإِحْسَانِ...',
      latinIntro:
        'Alhamdulillaahi hamdan katsiiran kamaa amar... Allaahumma shalli ‘alaa sayyidinaa Muhammad... Allaahummagh-fir lil-muslimiina wal-muslimaati wal-mu’miniina wal-mu’minaat al-ahyaa-i minhum wal-amwaat. ‘Ibaadallaah, innallaaha ya’muru bil-‘adli wal-ihsaan...',
      bodyParagraphs: [
        'Jamaah Jumat yang dimuliakan Allah. Tutup khutbah kedua ini dengan memperbanyak shalawat kepada Baginda Nabi Muhammad SAW serta memanjatkan doa agar Allah mengampuni dosa kaum muslimin dan muslimat, melapangkan rezeki keluarga kita, menyembuhkan saudara kita yang sakit, dan meneguhkan negeri kita dalam kedamaian.',
        'Ibadallah, sesungguhnya Allah menyuruh berlaku adil, berbuat ihsan, serta memberi bantuan kepada kerabat; dan Dia melarang perbuatan keji, kemungkaran, serta permusuhan. Ingatlah kepada Allah niscaya Dia akan mengingat kalian.',
      ],
      dalilRef: 'QS. Al-Ahzab: 56 & QS. An-Nahl: 90',
    },
  },
  {
    id: 'khutbah_jumat_2_rezeki_berkah',
    category: 'jumat',
    categoryLabel: 'Khutbah Jumat',
    title: 'Menjemput Rezeki Halal dan Keberkahan Nafkah Keluarga',
    themeTag: 'Etos Kerja & Keberkahan',
    authorNote: 'Khutbah Jumat Ekonomi Syariah & Keluarga',
    estimatedMinutes: 10,
    khutbah1: {
      title: 'Khutbah Pertama — Bekerja Keras dengan Jalan Halal',
      arabicIntro:
        'اَلْحَمْدُ لِلّٰهِ الرَّزَّاقِ ذِي الْقُوَّةِ الْمَتِيْنِ. أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ. اَللّٰهُمَّ صَلِّ وَسَلِّمْ عَلٰى سَيِّدِنَا مُحَمَّدٍ. أُوْصِيْكُمْ وَنَفْسِيْ بِتَقْوَى اللّٰهِ.',
      latinIntro:
        'Alhamdulillaahir-razzaaqi dzil-quwwatil-matiin... Allaahumma shalli ‘alaa sayyidinaa Muhammad. Uushiikum wa nafsii bitaqwallaah.',
      bodyParagraphs: [
        'Hadirin jamaah Jumat rahimakumullah. Islam memuliakan usaha manusia yang keluar mencari nafkah dengan keringat halal untuk menghidupi istri, anak-anak, dan berbakti kepada orang tua. Tidak ada keberkahan dalam jumlah harta yang banyak apabila diperoleh dengan menipu atau merampas hak orang lain.',
        'Allah SWT mengingatkan dalam Surah Al-Mulk ayat 15 agar manusia berjalan di penjuru bumi mencari karunia Allah, seraya tetap sadar bahwa kepada-Nyalah tempat kembali. Kejujuran pedagang, amanah pegawai, dan ketulusan petani adalah bentuk ibadah sosial apabila diniatkan lillahi ta‘ala.',
        'Sisihkan sebagian rezeki melalui zakat dan sedekah. Harta yang dizakati tidak akan berkurang, melainkan dibersihkan dari hak fakir miskin dan dilipatgandakan ketenangan di dalam rumah tangga kita.',
      ],
      dalilRef: 'QS. Al-Mulk: 15 · QS. Ath-Thalaq: 2–3 (Barangsiapa bertakwa, Allah berikan jalan keluar dan rezeki dari arah tak disangka).',
    },
    khutbah2: {
      title: 'Khutbah Kedua — Shalawat & Doa Keberkahan Usaha',
      arabicIntro:
        'اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ وَالصَّلَاةُ وَالسَّلَامُ عَلٰى أَشْرَفِ الْمُرْسَلِيْنَ. اِتَّقُوا اللّٰهَ حَقَّ تُقَاتِهٖ. اَللّٰهُمَّ ارْزُقْنَا حَلَالًا طَيِّبًا وَبَارِكْ لَنَا فِيْمَا رَزَقْتَنَا وَأَغْفِرْ لِلْمُؤْمِنِيْنَ وَالْمُؤْمِنَاتِ.',
      latinIntro:
        'Alhamdulillaahi rabbil-‘aalamiin... Allaahummar-zuqnaa halaalan thayyiban wa baarik lanaa fiimaa razaqtanaa.',
      bodyParagraphs: [
        'Semoga Allah mengaruniakan kekuatan iman, kesehatan badan, kelancaran ikhtiar mencari nafkah halal, dan membebaskan siapa pun di antara jamaah yang sedang dililit utang maupun kesempitan hidup.',
      ],
      dalilRef: 'QS. Al-Ahzab: 56 & Doa Keberkahan Rezeki',
    },
  },
  {
    id: 'khutbah_fitri_1_kembali_fitrah',
    category: 'idul-fitri',
    categoryLabel: 'Khutbah Idul Fitri',
    title: 'Merawat Cahaya Ramadhan: Kembali Fitri dengan Saling Memaafkan',
    themeTag: 'Syawal, Halal Bihalal & Istiqamah',
    authorNote: 'Khutbah Idul Fitri 1 Syawal (Takbir 9× Khutbah I, 7× Khutbah II)',
    estimatedMinutes: 14,
    khutbah1: {
      title: 'Khutbah Pertama — Takbir Kemenangan Jiwa',
      arabicIntro:
        'اَللّٰهُ أَكْبَرُ (٩×) اَلْحَمْدُ لِلّٰهِ الَّذِيْ جَعَلَ الْأَعْيَادَ فَرْحَةً لِلصَّائِمِيْنَ. أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ. اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ. أُوْصِيْكُمْ وَنَفْسِيْ بِتَقْوَى اللّٰهِ.',
      latinIntro:
        'Allaahu akbar (9×). Alhamdulillaahil-ladzii ja‘alal-a‘yaada farhatan lish-shaa-imiin... Allaahumma shalli ‘alaa sayyidinaa Muhammad.',
      bodyParagraphs: [
        'Allahu Akbar, Allahu Akbar, Allahu Akbar, wa lillahil hamd. Setelah sebulan penuh ditempa oleh puasa, shalat tarawih, tadarus Al-Qur’an, serta zakat fitrah, tibalah kita pada pagi 1 Syawal yang penuh sukacita.',
        'Makna idul fitri bukan sekadar pakaian baru, melainkan kembalinya kesucian hati. Zakat fitrah menyucikan jiwa yang berpuasa dan menguatkan kepedulian kepada fakir miskin agar tidak seorang pun kelaparan di hari kemenangan.',
        'Mari jadikan momentum silaturahmi dan halal bihalal hari ini untuk melepas dendam, memeluk kedua orang tua, memohon ridha ayah-ibu bagi yang masih mendampingi, dan mengirimkan doa Al-Fatihah serta ziarah penuh kasih bagi leluhur yang telah mendahului kita.',
      ],
      dalilRef: 'QS. Ali Imran: 134 (Orang bertakwa menahan amarah dan memaafkan kesalahan manusia).',
    },
    khutbah2: {
      title: 'Khutbah Kedua — Takbir 7× & Doa Penerimaan Amal Ramadhan',
      arabicIntro:
        'اَللّٰهُ أَكْبَرُ (٧×) اَلْحَمْدُ لِلّٰهِ عَلٰى إِحْسَانِهٖ وَالشُّكْرُ لَهٗ عَلٰى تَوْفِيْقِهٖ. اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ. اَللّٰهُمَّ تَقَبَّلْ مِنَّا صِيَامَنَا وَقِيَامَنَا وَاغْفِرْ لِلْمُسْلِمِيْنَ وَالْمُسْلِمَاتِ.',
      latinIntro:
        'Allaahu akbar (7×). Alhamdulillaahi ‘alaa ihsaanih... Allaahumma taqabbal minnaa shiyaamanaa wa qiyaamanaa.',
      bodyParagraphs: [
        'Ya Allah, terimalah puasa Ramadhan kami, shalat malam kami, zakat kami, dan jadikanlah ketakwaan Ramadhan terus hidup sepanjang sebelas bulan berikutnya.',
      ],
      dalilRef: 'Taqabbalallaahu minnaa wa minkum · QS. Al-Baqarah: 185',
    },
  },
  {
    id: 'khutbah_adha_1_nabi_ibrahim',
    category: 'idul-adha',
    categoryLabel: 'Khutbah Idul Adha',
    title: 'Meneladani Ketulusan Pengorbanan Nabi Ibrahim & Ismail AS',
    themeTag: 'Kurban, Ketaatan & Kepedulian Sosial',
    authorNote: 'Khutbah Idul Adha 10 Dzulhijjah (Takbir 9× Khutbah I, 7× Khutbah II)',
    estimatedMinutes: 14,
    khutbah1: {
      title: 'Khutbah Pertama — Makna Pengorbanan Keluarga Ibrahim AS',
      arabicIntro:
        'اَللّٰهُ أَكْبَرُ (٩×) اَلْحَمْدُ لِلّٰهِ الَّذِيْ شَرَعَ الْأُضْحِيَّةَ تَقَرُّبًا إِلَيْهِ. أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا رَسُوْلُ اللّٰهِ. اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ. أُوْصِيْكُمْ بِتَقْوَى اللّٰهِ.',
      latinIntro:
        'Allaahu akbar (9×). Alhamdulillaahil-ladzii syara‘al-udh-hiyyata taqarruban ilaih... Allaahumma shalli ‘alaa sayyidinaa Muhammad.',
      bodyParagraphs: [
        'Allahu Akbar, Allahu Akbar, Allahu Akbar, wa lillahil hamd. Pada hari raya kurban ini kita mengenang kisah keluarga teladan sepanjang masa: Nabi Ibrahim AS, Siti Hajar, dan Nabi Ismail AS yang mendahulukan ketaatan kepada Allah di atas kecintaan duniawi.',
        'Allah SWT menegaskan dalam Surah Al-Hajj ayat 37 bahwa bukan daging maupun darah hewan kurban yang sampai kepada Allah, melainkan ketakwaan dan keikhlasan hati orang yang berkurban.',
        'Oleh karena itu, mari kita sembelih pula sifat egois, kesombongan, dan kelalaian terhadap sesama, sembari membagikan kebahagiaan daging kurban kepada tetangga, kaum dhuafa, dan saudara-saudara kita.',
      ],
      dalilRef: 'QS. Al-Hajj: 37 & QS. Ash-Shaffat: 102',
    },
    khutbah2: {
      title: 'Khutbah Kedua — Takbir 7× & Doa Jamaah Haji serta Umat',
      arabicIntro:
        'اَللّٰهُ أَكْبَرُ (٧×) اَلْحَمْدُ لِلّٰهِ رَبِّ الْعَالَمِيْنَ وَالصَّلَاةُ وَالسَّلَامُ عَلٰى سَيِّدِنَا مُحَمَّدٍ. اَللّٰهُمَّ تَقَبَّلْ أُضْحِيَّتَنَا وَاجْعَلْ حَجَّ إِخْوَانِنَا حَجًّا مَبْرُوْرًا وَاغْفِرْ لِلْمُؤْمِنِيْنَ وَالْمُؤْمِنَاتِ.',
      latinIntro:
        'Allaahu akbar (7×). Allaahumma taqabbal udh-hiyyatanaa waj-‘al hajja ikhwaaninaa hajjan mabruuraa.',
      bodyParagraphs: [
        'Semoga Allah menerima kurban saudara-saudara kita, melapangkan rezeki masyarakat yang belum sempat berkurban tahun ini, dan menganugerahkan haji mabrur bagi para tamu Allah di Tanah Suci.',
      ],
      dalilRef: 'QS. Al-Kautsar: 1–3',
    },
  },
];
