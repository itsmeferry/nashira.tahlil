export type TutorialCategoryId = 'bersuci' | 'shalat' | 'puasa' | 'kematian' | 'zakat';

export interface TutorialStepItem {
  number: number;
  heading: string;
  detail: string;
  arabic?: string;
  latin?: string;
  translation?: string;
}

export interface TutorialArticle {
  id: string;
  category: TutorialCategoryId;
  categoryLabel: string;
  title: string;
  summary: string;
  madzhabBasis: string;
  relatedDoaCategoryId?: string;
  steps: TutorialStepItem[];
}

export const TUTORIAL_CATEGORIES: Array<{
  id: TutorialCategoryId;
  label: string;
  description: string;
}> = [
  {
    id: 'bersuci',
    label: 'Bersuci (Thaharah)',
    description: 'Najis, wudhu, tayamum, mandi wajib, istinja’, menyamak & mengusap khuf',
  },
  {
    id: 'shalat',
    label: 'Shalat',
    description: 'Tata cara shalat fardhu dan shalat sunnah harian',
  },
  {
    id: 'puasa',
    label: 'Puasa',
    description: 'Syarat, rukun, niat, pembatal & puasa sunnah',
  },
  {
    id: 'kematian',
    label: 'Tata Cara Kematian',
    description: 'Pendampingan sakaratul maut, memandikan, mengafani, menshalati, talqin & takziah',
  },
  {
    id: 'zakat',
    label: 'Ringkasan Zakat',
    description: 'Pengantar kewajiban zakat mal dan zakat fitrah menuju kalkulator',
  },
];

export const TUTORIAL_ARTICLES: TutorialArticle[] = [
  {
    id: 'tut_bersuci_najis',
    category: 'bersuci',
    categoryLabel: 'Bersuci (Thaharah)',
    title: 'Cara Menyucikan Najis (Mukhaffafah, Mutawassithah, Mughallazhah)',
    summary: 'Pembagian tiga tingkatan najis dan cara menyucikannya menurut fikih Syafi’iyah.',
    madzhabBasis: 'Safinatun Naja & Fathul Qarib',
    relatedDoaCategoryId: 'wudhu',
    steps: [
      {
        number: 1,
        heading: 'Najis Mukhaffafah (Ringan)',
        detail: 'Air kencing bayi laki-laki di bawah dua tahun yang hanya minum ASI. Cukup lap sisa kencing lalu percikkan air suci menyucikan hingga merata.',
      },
      {
        number: 2,
        heading: 'Najis Mutawassithah (Sedang)',
        detail: 'Kotoran manusia/hewan, darah, nanah, bangkai. Hilangkan wujud fisik (‘ainiyah)-nya terlebih dahulu lalu basuh dengan air mengalir hingga hilang warna, bau, dan rasanya.',
      },
      {
        number: 3,
        heading: 'Najis Mughallazhah (Berat)',
        detail: 'Air liur anjing atau babi. Basuh sebanyak tujuh kali dengan air suci dan salah satu basuhan wajib dicampur tanah/debu yang suci.',
      },
    ],
  },
  {
    id: 'tut_bersuci_wudhu_tayamum_mandi',
    category: 'bersuci',
    categoryLabel: 'Bersuci (Thaharah)',
    title: 'Wudhu, Tayamum, Mandi Besar, Istinja’, Menyamak & Mengusap Khuf',
    summary: 'Panduan lengkap bersuci dari hadas kecil, hadas besar, serta keringanan saat uzur air.',
    madzhabBasis: 'Safinatun Naja & Fashalatan Nusantara',
    relatedDoaCategoryId: 'wudhu',
    steps: [
      {
        number: 1,
        heading: 'Rukun Wudhu (6 Perkara)',
        detail: '1) Niat saat membasuh wajah, 2) Membasuh wajah, 3) Membasuh kedua tangan hingga siku, 4) Mengusap sebagian kulit/rambut kepala, 5) Membasuh kedua kaki hingga mata kaki, 6) Tertib berurutan.',
        arabic: 'نَوَيْتُ الْوُضُوْءَ لِرَفْعِ الْحَدَثِ الْأَصْغَرِ فَرْضًا لِلّٰهِ تَعَالٰى',
        latin: 'Nawaitul-wudhuu-a liraf‘il-hadatsil-ashghari fardhan lillaahi ta‘aalaa.',
        translation: 'Aku berniat wudhu untuk mengangkat hadas kecil fardhu karena Allah Ta’ala.',
      },
      {
        number: 2,
        heading: 'Tata Cara Tayamum (Saat Tidak Ada Air atau Uzur Sakit)',
        detail: 'Siapkan debu suci yang berterbangan. Tepuk kedua telapak tangan ke debu, tiup sedikit, niat tayamum lalu usapkan ke seluruh wajah; tepuk kembali ke debu suci yang berbeda lalu usap tangan kanan dan kiri sampai siku.',
        arabic: 'نَوَيْتُ التَّيَمُّمَ لِاسْتِبَاحَةِ الصَّلَاةِ فَرْضًا لِلّٰهِ تَعَالٰى',
        latin: 'Nawaitut-tayammuma listibaahatish-shalaati fardhan lillaahi ta‘aalaa.',
        translation: 'Aku berniat tayamum agar diperbolehkan melaksanakan shalat fardhu karena Allah Ta’ala.',
      },
      {
        number: 3,
        heading: 'Mandi Besar / Junub (Wajib)',
        detail: 'Hilangkan najis pada badan, niat mandi wajib bersamaan saat air pertama menyentuh kulit, lalu ratakan air suci ke seluruh tubuh termasuk pangkal rambut dan lipatan tubuh.',
      },
      {
        number: 4,
        heading: 'Istinja’, Menyamak Kulit & Mengusap Sepatu/Khuf',
        detail: 'Istinja’ dilakukan dengan air hingga bersih atau minimal tiga usapan batu/tisu suci tanpa merembes. Kulit bangkai hewan (selain anjing/babi) disamak memakai bahan penyamak tajam hingga hilang lendir dan bau amisnya. Mengusap khuf (sepatu kulit penutup mata kaki yang dipakai dalam keadaan suci sempurna) berlaku 1 hari semalam bagi mukim dan 3 hari bagi musafir.',
      },
    ],
  },
  {
    id: 'tut_shalat_fardhu_sunnah',
    category: 'shalat',
    categoryLabel: 'Shalat',
    title: 'Tata Cara Shalat Fardhu & Shalat Sunnah (Rawatib, Dhuha, Tahajud, Tasbih, Jenazah)',
    summary: 'Urutan gerakan dan bacaan rukun shalat lima waktu disertai shalat sunnah anjuran.',
    madzhabBasis: 'Madzhab Syafi’i · Fashalatan KH. Asnawi',
    relatedDoaCategoryId: 'shalat',
    steps: [
      {
        number: 1,
        heading: 'Berdiri Tegak, Niat & Takbiratul Ihram',
        detail: 'Hadap kiblat, hadirkan niat shalat di dalam hati berbarengan dengan melafalkan Allahu Akbar sambil mengangkat kedua tangan sejajar bahu atau daun telinga.',
      },
      {
        number: 2,
        heading: 'Membaca Surah Al-Fatihah & Surat Pendek',
        detail: 'Membaca doa iftitah sunnah, dilanjutkan Surah Al-Fatihah (rukun di setiap rakaat) dengan memperhatikan makhraj dan tasydid, lalu membaca surah Al-Qur’an.',
      },
      {
        number: 3,
        heading: 'Ruku’, I’tidal, Dua Sujud & Duduk Di Antara Dua Sujud',
        detail: 'Setiap perpindahan gerakan dilakukan dengan thuma’ninah (tenang sejenak seukuran bacaan Subhanallah).',
      },
      {
        number: 4,
        heading: 'Tasyahhud Akhir, Shalawat Nabi & Salam Pertama',
        detail: 'Duduk tawarruk, membaca tahiyat akhir hingga shalawat Ibrahimiyah, lalu menoleh ke kanan mengucapkan Assalaamu ‘alaikum wa rahmatullaah sebagai rukun penutup shalat.',
      },
      {
        number: 5,
        heading: 'Ringkasan Shalat Sunnah Utama',
        detail: 'Shalat Rawatib menjaga kekurangan shalat fardhu; Dhuha (2–8 rakaat pagi) membuka keluasan rezeki; Tahajud (setelah tidur malam) sebagai kemuliaan mukmin; Shalat Tasbih membaca tasbih 75× tiap rakaat (total 300×).',
      },
    ],
  },
  {
    id: 'tut_puasa_panduan',
    category: 'puasa',
    categoryLabel: 'Puasa',
    title: 'Panduan Puasa Wajib & Puasa Sunnah Lengkap',
    summary: 'Niat malam hari, hal yang membatalkan puasa, serta daftar puasa sunnah sepanjang tahun.',
    madzhabBasis: 'Fathul Qarib · Kitab Shiyam',
    relatedDoaCategoryId: 'waktu-tertentu',
    steps: [
      {
        number: 1,
        heading: 'Niat Puasa Ramadhan (Dilakukan Malam Hari Sebelum Fajar)',
        detail: 'Dalam madzhab Syafi’i, niat puasa wajib dibaca setiap malam sebelum terbit fajar Subuh.',
        arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالٰى',
        latin: 'Nawaitu shauma ghadin ‘an adaa-i fardhi syahri Ramadhaana haadzihis-sanati lillaahi ta‘aalaa.',
        translation: 'Aku berniat berpuasa esok hari untuk menunaikan kewajiban bulan Ramadhan tahun ini karena Allah Ta’ala.',
      },
      {
        number: 2,
        heading: 'Hal-Hal yang Membatalkan Puasa',
        detail: 'Makan dan minum dengan sengaja, memasukkan benda ke lubang terbuka tubuh secara sengaja, muntah dengan sengaja, berhubungan suami istri di siang hari, keluar mani sengaja, serta haid atau nifas.',
      },
      {
        number: 3,
        heading: 'Adab Sahur, Berbuka & Puasa Sunnah',
        detail: 'Akhirkan makan sahur mendekati imsak, segerakan berbuka saat Maghrib, serta hidupkan puasa sunnah Senin-Kamis, Ayyamul Bidh (13-15 Hijriah), Syawal 6 hari, Tarwiyah & Arafah (8-9 Dzulhijjah), dan Tasua-Asyura (9-10 Muharram).',
      },
    ],
  },
  {
    id: 'tut_kematian_tajhiz',
    category: 'kematian',
    categoryLabel: 'Tata Cara Kematian',
    title: 'Pengurusan Jenazah Lengkap: Sakaratul Maut, Memandikan, Mengafani, Menshalati, Mengiringi & Talqin',
    summary: 'Tuntunan Fardhu Kifayah terhadap muslim yang wafat sesuai tradisi Ahlussunnah wal Jamaah.',
    madzhabBasis: 'Fathul Mu’in · Tajhizul Jana’iz NU',
    relatedDoaCategoryId: 'kematian',
    steps: [
      {
        number: 1,
        heading: 'Mendampingi Sakaratul Maut & Sesaat Setelah Wafat',
        detail: 'Tuntun secara lembut dengan kalimat thayyibah Laa ilaaha illallaah tanpa memaksa. Setelah wafat, pejamkan mata jenazah, ikat dagu secara halus, lembutkan persendian, dan tutupi kain panjang.',
      },
      {
        number: 2,
        heading: 'Memandikan Jenazah',
        detail: 'Mandikan di tempat tertutup oleh mahram/sesama jenis dengan menjaga aurat. Bersihkan kotoran tubuh, wudhukan jenazah, siram merata sisi kanan lalu kiri dengan air suci berbilang ganjil (3×/5×), campurkan kapur barus di bilasan terakhir.',
      },
      {
        number: 3,
        heading: 'Mengafani Jenazah',
        detail: 'Untuk jenazah laki-laki dianjurkan 3 lapis kain kafan putih yang menutupi seluruh badan; untuk perempuan 5 lapis (kain basahan, baju kurung, kerudung, dan dua lembar pembungkus) diberi wewangian non-alkohol.',
      },
      {
        number: 4,
        heading: 'Shalat Jenazah (4 Takbir Tanpa Ruku’ & Sujud)',
        detail: 'Berdiri tegak menghadap kiblat (posisi imam sejajar kepala jenazah laki-laki / pinggang jenazah perempuan). Takbir 1: Al-Fatihah · Takbir 2: Shalawat Nabi · Takbir 3: Doa Jenazah (Allahummaghfir lahu...) · Takbir 4: Allahumma laa tahrimnaa ajrahu... lalu Salam.',
      },
      {
        number: 5,
        heading: 'Mengiringi ke Pemakaman, Menguburkan, Talqin & Adab Takziah',
        detail: 'Baringkan jenazah di liang lahad miring ke kanan menghadap kiblat sambil membaca Bismillaahi wa ‘alaa millati Rasuulillaah. Setelah pemakaman, bacakan talqin atau doa penguatan serta hiburlah keluarga duka dengan takziah dan tahlilan.',
      },
    ],
  },
  {
    id: 'tut_zakat_pengantar',
    category: 'zakat',
    categoryLabel: 'Ringkasan Zakat',
    title: 'Kewajiban Zakat Fitrah & Zakat Mal (Harta)',
    summary: 'Ringkasan syarat wajib zakat, nisab 85 gram emas, serta haul 1 tahun Hijriah.',
    madzhabBasis: 'Baznas & Lembaga Amil Zakat NU (LAZISNU)',
    steps: [
      {
        number: 1,
        heading: 'Zakat Fitrah (Menjelang Idul Fitri)',
        detail: 'Wajib bagi setiap jiwa muslim yang memiliki kelebihan kebutuhan pokok pada malam dan hari raya Idul Fitri, sebesar 2,5 kg atau 3,5 liter beras makanan pokok.',
      },
      {
        number: 2,
        heading: 'Zakat Mal (Harta Simpanan, Usaha, Pertanian, Emas, Profesi)',
        detail: 'Zakat harta dikenakan umumnya sebesar 2,5% apabila harta telah mencapai nisab (setara 85 gram emas murni) dan dimiliki selama satu tahun penuh (haul), kecuali pertanian yang ditunaikan saat panen.',
      },
    ],
  },
];
