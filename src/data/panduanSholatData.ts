export type HukumGroup = 'wajib' | 'sunnah';

export type HukumSubCategory =
  | 'fardhu-ain'
  | 'wajib-khusus'
  | 'fardhu-kifayah'
  | 'sunnah-muakkad'
  | 'sunnah-ghairu-muakkad'
  | 'sunnah-lainnya';

export type NiatRole = 'sendiri' | 'imam' | 'makmum';

export interface NiatVariant {
  id: string;
  role: NiatRole;
  roleLabel: string;
  sectionHeading?: string;
  note?: string;
  arabic: string;
  latin: string;
  meaning: string;
}

export interface PanduanSholatItem {
  id: string;
  title: string;
  hukumGroup: HukumGroup;
  hukumSubCategory: HukumSubCategory;
  hukumLabel: string;
  rakaatLabel: string;
  waktuLabel: string;
  canCongregate: boolean;
  jamaahRequired?: boolean;
  jamaahNote?: string;
  variants: NiatVariant[];
  explanations: string[];
}

export interface HukumGlossaryItem {
  id: string;
  title: string;
  hukumGroup: HukumGroup | 'istilah';
  summary: string;
}

export const HUKUM_SUBCATEGORY_META: Record<
  HukumSubCategory,
  { group: HukumGroup; title: string; badge: string; description: string }
> = {
  'fardhu-ain': {
    group: 'wajib',
    title: 'Fardhu Ain',
    badge: 'Wajib Perorangan',
    description:
      'Kewajiban setiap Muslim yang memenuhi syarat. Jika waktunya masuk, wajib ditunaikan dan tidak gugur oleh orang lain.',
  },
  'wajib-khusus': {
    group: 'wajib',
    title: 'Wajib (Nazar)',
    badge: 'Wajib Karena Sebab',
    description:
      'Menjadi wajib ketika seseorang mengucapkan nazar ibadah yang sah dan syaratnya telah terpenuhi.',
  },
  'fardhu-kifayah': {
    group: 'wajib',
    title: 'Fardhu Kifayah',
    badge: 'Wajib Kolektif',
    description:
      'Kewajiban bersama kaum Muslimin. Jika sebagian telah melaksanakannya secara sah, gugurlah dosa dari yang lain.',
  },
  'sunnah-muakkad': {
    group: 'sunnah',
    title: 'Sunnah Muakkad',
    badge: 'Sangat Dianjurkan',
    description:
      'Sholat sunnah yang sangat ditekankan oleh syariat. Berpahala besar bila dikerjakan dan tidak layak diremehkan.',
  },
  'sunnah-ghairu-muakkad': {
    group: 'sunnah',
    title: 'Sunnah Ghairu Muakkad',
    badge: 'Dianjurkan',
    description:
      'Sholat sunnah yang tetap dianjurkan dan berpahala, namun tingkat penekanannya di bawah sunnah muakkad.',
  },
  'sunnah-lainnya': {
    group: 'sunnah',
    title: 'Sunnah Lainnya',
    badge: 'Sunnah Harian & Sebab Khusus',
    description:
      'Sholat sunnah yang dilakukan pada waktu tertentu (seperti Tahajud dan Dhuha) maupun karena sebab/kebutuhan khusus.',
  },
};

export const HUKUM_GLOSSARY: HukumGlossaryItem[] = [
  {
    id: 'fardhu-ain',
    title: 'A. Fardhu Ain',
    hukumGroup: 'wajib',
    summary:
      'Kewajiban yang dibebankan kepada setiap Muslim yang memenuhi syarat, seperti sholat lima waktu dan sholat Jumat bagi laki-laki yang memenuhi syarat.',
  },
  {
    id: 'fardhu-kifayah',
    title: 'B. Fardhu Kifayah',
    hukumGroup: 'wajib',
    summary:
      'Kewajiban bersama. Jika telah dilaksanakan oleh sebagian orang dengan cukup, gugurlah kewajiban dari yang lain. Contoh utamanya adalah sholat jenazah.',
  },
  {
    id: 'sunnah-muakkad',
    title: 'C. Sunnah Muakkad',
    hukumGroup: 'sunnah',
    summary:
      'Amalan sunnah yang sangat dianjurkan dan sangat ditekankan. Mengerjakannya berpahala dan meninggalkannya tidak berdosa, tetapi tidak semestinya diremehkan.',
  },
  {
    id: 'sunnah-ghairu-muakkad',
    title: 'D. Sunnah Ghairu Muakkad',
    hukumGroup: 'sunnah',
    summary:
      'Amalan sunnah yang dianjurkan, tetapi tingkat penekanannya tidak sekuat sunnah muakkad. Mengerjakannya tetap bernilai pahala.',
  },
  {
    id: 'istilah-ada-qadha',
    title: "Ada'an & Qadha'an",
    hukumGroup: 'istilah',
    summary:
      "Ada'an berarti menunaikan sholat tepat pada waktunya. Qadha'an berarti mengerjakan sholat setelah waktunya berlalu.",
  },
  {
    id: 'istilah-qabliyah-badiyah',
    title: "Qabliyah & Ba'diyah",
    hukumGroup: 'istilah',
    summary:
      "Qabliyah berarti sholat sunnah sebelum sholat fardhu, sedangkan Ba'diyah berarti sholat sunnah sesudah sholat fardhu.",
  },
  {
    id: 'istilah-imam-makmum',
    title: 'Imam & Makmum',
    hukumGroup: 'istilah',
    summary:
      'Imam adalah orang yang memimpin sholat berjamaah (lafaz imaaman), sedangkan makmum adalah orang yang mengikutinya (lafaz ma’muuman / muqtadiyan bil-imaam).',
  },
];

export const NIAT_IMPORTANT_NOTES: string[] = [
  'Niat berada di dalam hati. Melafalkan niat dengan lisan bukan rukun dan bukan syarat sah sholat; lafaz Arab membantu menghadirkan maksud di hati.',
  'Niat sholat fardhu dilakukan bersamaan dengan takbiratul ihram menurut mazhab Syafi’i dengan menentukan jenis sholatnya.',
  'Niat imam dan makmum perlu disesuaikan pada sholat berjamaah, terutama yang mensyaratkan berjamaah seperti Jumat.',
  'Jumlah rakaat dan gerakan harus mengikuti jenis sholatnya: sholat jenazah memakai 4 takbir tanpa rukuk/sujud, sedangkan sholat gerhana memiliki 2 rukuk setiap rakaat.',
  'Perhatikan waktu terlarang untuk sholat sunnah mutlak; sholat yang memiliki sebab khusus dibahas tersendiri oleh ahli fikih.',
  'Bedakan derajat anjuran: sunnah muakkad lebih ditekankan daripada sunnah ghairu muakkad.',
  'Perbedaan rincian antarmazhab adalah hal yang maklum dalam fikih; ikutilah guru atau panduan mazhab setempat secara konsisten.',
  'Terjemahan niat berfungsi menjelaskan maksud bacaan agar lebih khusyuk.',
];

export const PANDUAN_SHOLAT_ITEMS: PanduanSholatItem[] = [
  // =========================================================================
  // 1. SHOLAT WAJIB
  // =========================================================================
  {
    id: 'wajib-subuh',
    title: 'Sholat Subuh',
    hukumGroup: 'wajib',
    hukumSubCategory: 'fardhu-ain',
    hukumLabel: 'Fardhu Ain',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Sejak terbit fajar shadiq hingga terbit matahari',
    canCongregate: true,
    variants: [
      {
        id: 'wajib-subuh-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'نَوَيْتُ أَنْ أُصَلِّيَ فَرْضَ الصُّبْحِ رَكْعَتَيْنِ أَدَاءً لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhash-shubhi rak'ataini adaa'an lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Subuh dua rakaat karena Allah Ta’ala.',
      },
      {
        id: 'wajib-subuh-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ أَدَاءً إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhash-shubhi rak'ataini adaa'an imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Subuh dua rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'wajib-subuh-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ أَدَاءً مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhash-shubhi rak'ataini adaa'an ma'muuman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Subuh dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Sholat Subuh terdiri dari dua rakaat dan termasuk salah satu dari lima sholat wajib harian.',
      'Waktunya dimulai ketika fajar shadiq (cahaya putih membentang di ufuk timur) dan berakhir saat matahari terbit.',
      'Disunnahkan melaksanakan sholat qabliyah Subuh dua rakaat sebelum sholat fardhu.',
      "Dalam mazhab Syafi'i, membaca qunut pada rakaat kedua setelah rukuk merupakan sunnah ab'adh; jika ditinggalkan disunnahkan sujud sahwi.",
      'Sholat Subuh wajib dilaksanakan pada waktunya. Jika terlewat, wajib diqadha.',
    ],
  },
  {
    id: 'wajib-zuhur',
    title: 'Sholat Zuhur',
    hukumGroup: 'wajib',
    hukumSubCategory: 'fardhu-ain',
    hukumLabel: 'Fardhu Ain',
    rakaatLabel: '4 Rakaat',
    waktuLabel: 'Setelah matahari tergelincir dari titik tengah langit hingga masuk Asar',
    canCongregate: true,
    variants: [
      {
        id: 'wajib-zuhur-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'نَوَيْتُ أَنْ أُصَلِّيَ فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ أَدَاءً لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhazh-zhuhri arba'a raka'aatin adaa'an lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Zuhur empat rakaat karena Allah Ta’ala.',
      },
      {
        id: 'wajib-zuhur-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ أَدَاءً إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhazh-zhuhri arba'a raka'aatin adaa'an imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Zuhur empat rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'wajib-zuhur-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ أَدَاءً مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhazh-zhuhri arba'a raka'aatin adaa'an ma'muuman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Zuhur empat rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Sholat Zuhur terdiri dari empat rakaat.',
      'Waktunya dimulai setelah zawal, yaitu ketika matahari mulai bergeser ke arah barat.',
      "Rawatib yang sangat dianjurkan mengiringinya adalah qabliyah dan ba'diyah Zuhur.",
      'Pada hari Jumat, laki-laki Muslim yang memenuhi syarat wajib melaksanakan sholat Jumat sebagai pengganti sholat Zuhur.',
    ],
  },
  {
    id: 'wajib-asar',
    title: 'Sholat Asar',
    hukumGroup: 'wajib',
    hukumSubCategory: 'fardhu-ain',
    hukumLabel: 'Fardhu Ain',
    rakaatLabel: '4 Rakaat',
    waktuLabel: 'Setelah berakhir waktu Zuhur hingga terbenam matahari',
    canCongregate: true,
    variants: [
      {
        id: 'wajib-asar-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'نَوَيْتُ أَنْ أُصَلِّيَ فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ أَدَاءً لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-'ashri arba'a raka'aatin adaa'an lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Asar empat rakaat karena Allah Ta’ala.',
      },
      {
        id: 'wajib-asar-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ أَدَاءً إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-'ashri arba'a raka'aatin adaa'an imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Asar empat rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'wajib-asar-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي فَرْضَ الْعَصْرِ أَرْبَعَ رَكَعَاتٍ أَدَاءً مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-'ashri arba'a raka'aatin adaa'an ma'muuman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Asar empat rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Sholat Asar terdiri dari empat rakaat.',
      'Sholat sunnah qabliyah Asar empat rakaat dianjurkan, tetapi bukan rawatib muakkad dalam susunan yang umum diajarkan di mazhab Syafi’i.',
      'Jangan sengaja menunda sholat hingga matahari hampir terbenam tanpa alasan syar’i.',
    ],
  },
  {
    id: 'wajib-magrib',
    title: 'Sholat Magrib',
    hukumGroup: 'wajib',
    hukumSubCategory: 'fardhu-ain',
    hukumLabel: 'Fardhu Ain',
    rakaatLabel: '3 Rakaat',
    waktuLabel: 'Sejak matahari terbenam hingga hilangnya mega merah di ufuk barat',
    canCongregate: true,
    variants: [
      {
        id: 'wajib-magrib-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'نَوَيْتُ أَنْ أُصَلِّيَ فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ أَدَاءً لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-maghribi tsalaatsa raka'aatin adaa'an lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Magrib tiga rakaat karena Allah Ta’ala.',
      },
      {
        id: 'wajib-magrib-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ أَدَاءً إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-maghribi tsalaatsa raka'aatin adaa'an imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Magrib tiga rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'wajib-magrib-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي فَرْضَ الْمَغْرِبِ ثَلَاثَ رَكَعَاتٍ أَدَاءً مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-maghribi tsalaatsa raka'aatin adaa'an ma'muuman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Magrib tiga rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Sholat Magrib terdiri dari tiga rakaat.',
      'Waktunya dimulai ketika seluruh bulatan matahari terbenam dan berakhir ketika mega merah menghilang.',
      "Ba'diyah Magrib dua rakaat termasuk rawatib muakkad; qabliyah Magrib dua rakaat termasuk sunnah ghairu muakkad.",
    ],
  },
  {
    id: 'wajib-isya',
    title: 'Sholat Isya',
    hukumGroup: 'wajib',
    hukumSubCategory: 'fardhu-ain',
    hukumLabel: 'Fardhu Ain',
    rakaatLabel: '4 Rakaat',
    waktuLabel: 'Sejak hilangnya mega merah hingga terbit fajar shadiq',
    canCongregate: true,
    variants: [
      {
        id: 'wajib-isya-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'نَوَيْتُ أَنْ أُصَلِّيَ فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ أَدَاءً لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-'isyaa'i arba'a raka'aatin adaa'an lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Isya empat rakaat karena Allah Ta’ala.',
      },
      {
        id: 'wajib-isya-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ أَدَاءً إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-'isyaa'i arba'a raka'aatin adaa'an imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Isya empat rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'wajib-isya-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي فَرْضَ الْعِشَاءِ أَرْبَعَ رَكَعَاتٍ أَدَاءً مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-'isyaa'i arba'a raka'aatin adaa'an ma'muuman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Isya empat rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Sholat Isya terdiri dari empat rakaat.',
      "Ba'diyah Isya dua rakaat termasuk rawatib muakkad.",
      'Sholat Witir dapat dikerjakan setelah Isya hingga sebelum Subuh dan dianjurkan menjadi penutup sholat malam.',
    ],
  },
  {
    id: 'wajib-jumat',
    title: 'Sholat Jumat',
    hukumGroup: 'wajib',
    hukumSubCategory: 'fardhu-ain',
    hukumLabel: 'Fardhu Ain (Laki-laki memenuhi syarat)',
    rakaatLabel: '2 Rakaat Berjamaah + 2 Khutbah',
    waktuLabel: 'Pada waktu Zuhur hari Jumat',
    canCongregate: true,
    jamaahRequired: true,
    jamaahNote:
      'Sholat Jumat wajib dilaksanakan secara berjamaah dan tidak sah dikerjakan sendirian.',
    variants: [
      {
        id: 'wajib-jumat-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic:
          'نَوَيْتُ أَنْ أُصَلِّيَ فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ مُقْتَدِيًا بِالْإِمَامِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-jumu'ati rak'ataini muqtadiyan bil-imaami lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat fardhu Jumat dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
      {
        id: 'wajib-jumat-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي فَرْضَ الْجُمُعَةِ رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhal-jumu'ati rak'ataini imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Jumat dua rakaat sebagai imam karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Wajib bagi laki-laki Muslim yang memenuhi syarat; tidak diwajibkan bagi perempuan, anak belum baligh, orang sakit dengan uzur, atau musafir sesuai ketentuan fikih.',
      'Menggantikan sholat Zuhur bagi yang wajib Jumat dan menunaikannya secara sah.',
      'Pelaksanaannya didahului dua khutbah yang memenuhi syarat serta dilaksanakan berjamaah.',
      'Jika tidak wajib Jumat dan tidak menghadiri sholat Jumat, tetap wajib menunaikan sholat Zuhur 4 rakaat.',
    ],
  },
  {
    id: 'wajib-qadha',
    title: 'Sholat Qadha',
    hukumGroup: 'wajib',
    hukumSubCategory: 'fardhu-ain',
    hukumLabel: 'Fardhu Ain bagi yang memiliki tanggungan',
    rakaatLabel: 'Mengikuti sholat fardhu yang diganti',
    waktuLabel: 'Segera ketika ingat atau sempat, di luar kondisi terhalang',
    canCongregate: true,
    variants: [
      {
        id: 'wajib-qadha-subuh-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        sectionHeading: 'Contoh Niat Qadha Subuh',
        arabic: 'نَوَيْتُ أَنْ أُصَلِّيَ فَرْضَ الصُّبْحِ رَكْعَتَيْنِ قَضَاءً لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhash-shubhi rak'ataini qadhaa'an lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Subuh dua rakaat secara qadha karena Allah Ta’ala.',
      },
      {
        id: 'wajib-qadha-zuhur-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        sectionHeading: 'Contoh Niat Qadha Zuhur',
        arabic: 'نَوَيْتُ أَنْ أُصَلِّيَ فَرْضَ الظُّهْرِ أَرْبَعَ رَكَعَاتٍ قَضَاءً لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhazh-zhuhri arba'a raka'aatin qadhaa'an lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat fardhu Zuhur empat rakaat secara qadha karena Allah Ta’ala.',
      },
      {
        id: 'wajib-qadha-imam',
        role: 'imam',
        roleLabel: 'Imam',
        sectionHeading: 'Niat Qadha Berjamaah (Contoh Subuh)',
        arabic: 'أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ قَضَاءً إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhash-shubhi rak'ataini qadhaa'an imaaman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat fardhu Subuh dua rakaat secara qadha sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'wajib-qadha-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        sectionHeading: 'Niat Qadha Berjamaah (Contoh Subuh)',
        arabic: 'أُصَلِّي فَرْضَ الصُّبْحِ رَكْعَتَيْنِ قَضَاءً مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhash-shubhi rak'ataini qadhaa'an ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat fardhu Subuh dua rakaat secara qadha sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Sholat yang tertinggal karena lupa atau tertidur wajib segera dikerjakan ketika ingat atau terbangun.',
      'Dalam mazhab Syafi’i, sholat fardhu yang terlewat tetap menjadi tanggungan dan wajib diqadha, termasuk yang ditinggalkan sengaja disertai taubat.',
      'Niat qadha harus menentukan jenis sholat yang diganti; contoh Subuh dan Zuhur di atas dapat disesuaikan untuk Asar, Magrib, dan Isya.',
    ],
  },
  {
    id: 'wajib-nazar',
    title: 'Sholat Nazar',
    hukumGroup: 'wajib',
    hukumSubCategory: 'wajib-khusus',
    hukumLabel: 'Wajib saat nazar terpenuhi',
    rakaatLabel: 'Mengikuti bentuk nazar yang diucapkan (contoh 2 rakaat)',
    waktuLabel: 'Sesuai waktu/ketentuan nazar yang sah',
    canCongregate: true,
    variants: [
      {
        id: 'wajib-nazar-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي فَرْضَ النَّذْرِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhan-nadzri rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat menunaikan sholat nazar dua rakaat karena Allah Ta’ala.',
      },
      {
        id: 'wajib-nazar-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي فَرْضَ النَّذْرِ رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhan-nadzri rak'ataini imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat menunaikan sholat nazar dua rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'wajib-nazar-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي فَرْضَ النَّذْرِ رَكْعَتَيْنِ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli fardhan-nadzri rak'ataini ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat menunaikan sholat nazar dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Nazar adalah janji taat kepada Allah; jika syarat nazar yang sah terpenuhi, menunaikan sholat sesuai isi nazar hukumnya wajib.',
      'Lafaz di atas adalah contoh nazar sholat dua rakaat dan disesuaikan bila jumlah rakaatnya berbeda.',
      'Bila ragu apakah suatu ucapan termasuk nazar yang mengikat, tanyakan kepada ustaz atau ahli fikih.',
    ],
  },
  {
    id: 'wajib-jenazah',
    title: 'Sholat Jenazah',
    hukumGroup: 'wajib',
    hukumSubCategory: 'fardhu-kifayah',
    hukumLabel: 'Fardhu Kifayah',
    rakaatLabel: '4 Takbir (Tanpa rukuk & sujud)',
    waktuLabel: 'Setelah jenazah siap disholatkan hingga sebelum pemakaman',
    canCongregate: true,
    variants: [
      {
        id: 'wajib-jenazah-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        note: 'Untuk jenazah perempuan, ganti هٰذَا الْمَيِّتِ menjadi هٰذِهِ الْمَيِّتَةِ (haadzihil-mayyitati).',
        arabic: 'أُصَلِّي عَلَى هٰذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin:
          "Ushalli 'alaa haadzal-mayyiti arba'a takbiiraatin fardhal-kifaayati ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat atas jenazah ini dengan empat takbir, fardhu kifayah, sebagai makmum karena Allah Ta’ala.',
      },
      {
        id: 'wajib-jenazah-imam',
        role: 'imam',
        roleLabel: 'Imam',
        note: 'Untuk jenazah perempuan, ganti هٰذَا الْمَيِّتِ menjadi هٰذِهِ الْمَيِّتَةِ (haadzihil-mayyitati).',
        arabic: 'أُصَلِّي عَلَى هٰذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin:
          "Ushalli 'alaa haadzal-mayyiti arba'a takbiiraatin fardhal-kifaayati imaaman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat atas jenazah ini dengan empat takbir, fardhu kifayah, sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'wajib-jenazah-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي عَلَى هٰذَا الْمَيِّتِ أَرْبَعَ تَكْبِيرَاتٍ فَرْضَ الْكِفَايَةِ لِلّٰهِ تَعَالَى',
        latin:
          "Ushalli 'alaa haadzal-mayyiti arba'a takbiiraatin fardhal-kifaayati lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat atas jenazah ini dengan empat takbir, fardhu kifayah, karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilakukan berdiri bagi yang mampu dengan empat kali takbir tanpa rukuk, i’tidal, atau sujud.',
      'Urutan pokok: takbir ke-1 membaca Al-Fatihah, takbir ke-2 shalawat Nabi, takbir ke-3 doa untuk jenazah, takbir ke-4 doa penutup lalu salam.',
      'Jika sebagian kaum Muslimin telah melaksanakannya secara sah, kewajiban gugur dari yang lain.',
    ],
  },

  // =========================================================================
  // 2. SHOLAT SUNNAH MUAKKAD
  // =========================================================================
  {
    id: 'sunnah-rawatib-qabliyah-subuh',
    title: 'Rawatib: Qabliyah Subuh',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Setelah masuk waktu Subuh dan sebelum sholat fardhu Subuh',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-qabliyah-subuh-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الصُّبْحِ رَكْعَتَيْنِ قَبْلِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatash-shubhi rak'ataini qabliyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sebelum Subuh dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Termasuk 10 rakaat Rawatib Muakkad yang paling ditekankan dalam mazhab Syafi’i.',
      'Dilaksanakan setelah azan/masuk waktu Subuh sebelum fardhu Subuh; sholat rawatib dikerjakan secara sendiri (munfarid).',
    ],
  },
  {
    id: 'sunnah-rawatib-qabliyah-zuhur',
    title: 'Rawatib: Qabliyah Zuhur',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Setelah masuk waktu Zuhur dan sebelum sholat fardhu Zuhur',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-qabliyah-zuhur-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatazh-zhuhri rak'ataini qabliyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sebelum Zuhur dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Bagian dari 10 rakaat Rawatib Muakkad pengiring sholat fardhu Zuhur.',
      'Dalam beberapa riwayat fikih dapat disempurnakan hingga empat rakaat.',
    ],
  },
  {
    id: 'sunnah-rawatib-badiyah-zuhur',
    title: "Rawatib: Ba'diyah Zuhur",
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Setelah sholat fardhu Zuhur',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-badiyah-zuhur-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ بَعْدِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatazh-zhuhri rak'ataini ba'diyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sesudah Zuhur dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilaksanakan setelah menunaikan sholat fardhu Zuhur.',
      'Dua rakaat termasuk susunan rawatib muakkad yang umum diajarkan.',
    ],
  },
  {
    id: 'sunnah-rawatib-badiyah-magrib',
    title: "Rawatib: Ba'diyah Magrib",
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Setelah sholat fardhu Magrib',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-badiyah-magrib-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الْمَغْرِبِ رَكْعَتَيْنِ بَعْدِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-maghribi rak'ataini ba'diyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sesudah Magrib dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilaksanakan setelah sholat fardhu Magrib dan termasuk rawatib muakkad.',
    ],
  },
  {
    id: 'sunnah-rawatib-badiyah-isya',
    title: "Rawatib: Ba'diyah Isya",
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Setelah sholat fardhu Isya',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-badiyah-isya-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ بَعْدِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-'isyaa'i rak'ataini ba'diyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sesudah Isya dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilaksanakan setelah sholat fardhu Isya, lalu dapat dilanjutkan dengan sholat Witir.',
    ],
  },
  {
    id: 'sunnah-witir',
    title: 'Sholat Witir',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad',
    rakaatLabel: 'Ganjil (1, 3, 5, 7, 9, atau 11 rakaat)',
    waktuLabel: 'Setelah sholat Isya hingga terbit fajar',
    canCongregate: true,
    variants: [
      {
        id: 'sunnah-witir-2-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        sectionHeading: 'Dua Rakaat Pertama (Witir 3 Rakaat)',
        arabic: 'أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-witri rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Witir dua rakaat karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-witir-1-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        sectionHeading: 'Satu Rakaat Terakhir (Witir)',
        arabic: 'أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-witri rak'atan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Witir satu rakaat karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-witir-imam',
        role: 'imam',
        roleLabel: 'Imam',
        sectionHeading: 'Berjamaah Ramadhan (Dua / Satu Rakaat)',
        arabic: 'أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-witri rak'ataini imaaman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah Witir dua rakaat sebagai imam karena Allah Ta’ala (untuk 1 rakaat: rak’atan imaaman).',
      },
      {
        id: 'sunnah-witir-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        sectionHeading: 'Berjamaah Ramadhan (Dua / Satu Rakaat)',
        arabic: 'أُصَلِّي سُنَّةَ الْوِتْرِ رَكْعَتَيْنِ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-witri rak'ataini ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah Witir dua rakaat sebagai makmum karena Allah Ta’ala (untuk 1 rakaat: rak’atan ma’muuman).',
      },
    ],
    explanations: [
      'Witir berarti ganjil dan menjadi penutup sholat malam.',
      'Cara yang lazim adalah dua rakaat salam lalu satu rakaat salam.',
      'Jika yakin bangun di akhir malam, mengakhirkan Witir lebih utama; bila khawatir tertidur, kerjakan sebelum tidur.',
    ],
  },
  {
    id: 'sunnah-tarawih',
    title: 'Sholat Tarawih',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad',
    rakaatLabel: '20 Rakaat (Syafi’i) / 8 Rakaat, tiap 2 rakaat salam',
    waktuLabel: 'Malam bulan Ramadan setelah sholat Isya hingga sebelum fajar',
    canCongregate: true,
    variants: [
      {
        id: 'sunnah-tarawih-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic:
          'أُصَلِّي سُنَّةَ التَّرَاوِيحِ رَكْعَتَيْنِ مُقْتَدِيًا بِالْإِمَامِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-taraawiihi rak'ataini muqtadiyan bil-imaami lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah Tarawih dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-tarawih-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي سُنَّةَ التَّرَاوِيحِ رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-taraawiihi rak'ataini imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Tarawih dua rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-tarawih-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ التَّرَاوِيحِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-taraawiihi rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Tarawih dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dikerjakan dua rakaat salam berulang sesuai jumlah yang diamalkan setelah Isya di bulan Ramadan.',
      'Umumnya dikerjakan berjamaah di masjid, namun tetap sah dilakukan sendiri di rumah.',
      'Tarawih bukan pengganti sholat Isya dan dapat ditutup dengan sholat Witir.',
    ],
  },
  {
    id: 'sunnah-idulfitri',
    title: 'Sholat Idulfitri',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad (Mazhab Syafi’i)',
    rakaatLabel: '2 Rakaat (7 takbir rakaat ke-1, 5 takbir rakaat ke-2) + Khutbah',
    waktuLabel: 'Pagi 1 Syawal setelah matahari terbit setinggi tombak hingga sebelum zawal',
    canCongregate: true,
    variants: [
      {
        id: 'sunnah-idulfitri-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي سُنَّةَ عِيدِ الْفِطْرِ رَكْعَتَيْنِ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata 'iidil-fithri rak'ataini ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah Idulfitri dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-idulfitri-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي سُنَّةَ عِيدِ الْفِطْرِ رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata 'iidil-fithri rak'ataini imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Idulfitri dua rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-idulfitri-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ عِيدِ الْفِطْرِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata 'iidil-fithri rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Idulfitri dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Lazimnya dilaksanakan berjamaah pada pagi 1 Syawal, diikuti dua khutbah setelah sholat selesai.',
      'Dalam tata cara mazhab Syafi’i terdapat 7 takbir tambahan pada rakaat pertama (setelah takbiratul ihram) dan 5 takbir tambahan pada rakaat kedua.',
    ],
  },
  {
    id: 'sunnah-iduladha',
    title: 'Sholat Iduladha',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad (Mazhab Syafi’i)',
    rakaatLabel: '2 Rakaat (7 takbir rakaat ke-1, 5 takbir rakaat ke-2) + Khutbah',
    waktuLabel: 'Pagi 10 Zulhijah setelah matahari terbit cukup tinggi hingga sebelum zawal',
    canCongregate: true,
    variants: [
      {
        id: 'sunnah-iduladha-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي سُنَّةَ عِيدِ الْأَضْحَى رَكْعَتَيْنِ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata 'iidil-adhhaa rak'ataini ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah Iduladha dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-iduladha-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي سُنَّةَ عِيدِ الْأَضْحَى رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata 'iidil-adhhaa rak'ataini imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Iduladha dua rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-iduladha-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ عِيدِ الْأَضْحَى رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata 'iidil-adhhaa rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Iduladha dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Tata caranya sama seperti sholat Idulfitri (dua rakaat dengan takbir tambahan), dilanjutkan khutbah Id.',
      'Waktu penyembelihan hewan kurban dimulai setelah selesainya waktu sholat Id pada 10 Zulhijah.',
    ],
  },
  {
    id: 'sunnah-kusuf',
    title: 'Sholat Gerhana Matahari (Kusuf)',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad (Dianjurkan berjamaah)',
    rakaatLabel: '2 Rakaat (Masing-masing 2 Al-Fatihah & 2 rukuk)',
    waktuLabel: 'Selama gerhana matahari berlangsung di wilayah setempat',
    canCongregate: true,
    variants: [
      {
        id: 'sunnah-kusuf-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ كُسُوفِ الشَّمْسِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata kusuufisy-syamsi rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah gerhana matahari dua rakaat karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-kusuf-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي سُنَّةَ كُسُوفِ الشَّمْسِ رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata kusuufisy-syamsi rak'ataini imaaman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah gerhana matahari dua rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-kusuf-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي سُنَّةَ كُسُوفِ الشَّمْسِ رَكْعَتَيْنِ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata kusuufisy-syamsi rak'ataini ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah gerhana matahari dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilakukan hanya ketika gerhana matahari benar-benar terjadi di tempat tersebut.',
      'Setiap rakaat memiliki dua kali berdiri membaca Al-Fatihah & surah dan dua kali rukuk sebelum sujud.',
      'Disunnahkan memperbanyak doa, zikir, istighfar, dan sedekah.',
    ],
  },
  {
    id: 'sunnah-khusuf',
    title: 'Sholat Gerhana Bulan (Khusuf)',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-muakkad',
    hukumLabel: 'Sunnah Muakkad (Dianjurkan berjamaah)',
    rakaatLabel: '2 Rakaat (Masing-masing 2 Al-Fatihah & 2 rukuk)',
    waktuLabel: 'Selama gerhana bulan berlangsung',
    canCongregate: true,
    variants: [
      {
        id: 'sunnah-khusuf-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ خُسُوفِ الْقَمَرِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata khusuufil-qamari rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah gerhana bulan dua rakaat karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-khusuf-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي سُنَّةَ خُسُوفِ الْقَمَرِ رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata khusuufil-qamari rak'ataini imaaman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah gerhana bulan dua rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-khusuf-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي سُنَّةَ خُسُوفِ الْقَمَرِ رَكْعَتَيْنِ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata khusuufil-qamari rak'ataini ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah gerhana bulan dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Tata caranya sama seperti sholat gerhana matahari: dua rakaat dengan dua rukuk di setiap rakaat.',
      'Dianjurkan berjamaah dan memperbanyak zikir, doa, istighfar, serta amal kebajikan.',
    ],
  },

  // =========================================================================
  // 3. SHOLAT SUNNAH GHAIRU MUAKKAD & SUNNAH LAINNYA
  // =========================================================================
  {
    id: 'sunnah-rawatib-qabliyah-asar',
    title: 'Rawatib: Qabliyah Asar',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-ghairu-muakkad',
    hukumLabel: 'Sunnah Ghairu Muakkad',
    rakaatLabel: '2 atau 4 Rakaat (2×2 rakaat)',
    waktuLabel: 'Setelah masuk waktu Asar dan sebelum sholat fardhu Asar',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-qabliyah-asar-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الْعَصْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-'ashri rak'ataini qabliyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sebelum Asar dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dapat dikerjakan dua atau empat rakaat (dengan dua rakaat salam); empat rakaat sebelum Asar memiliki keutamaan tersendiri dalam hadis.',
      'Tidak termasuk lima rawatib muakkad yang paling masyhur.',
    ],
  },
  {
    id: 'sunnah-rawatib-qabliyah-magrib',
    title: 'Rawatib: Qabliyah Magrib',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-ghairu-muakkad',
    hukumLabel: 'Sunnah Ghairu Muakkad',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Setelah matahari terbenam (azan Magrib) dan sebelum fardhu Magrib',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-qabliyah-magrib-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الْمَغْرِبِ رَكْعَتَيْنِ قَبْلِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-maghribi rak'ataini qabliyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sebelum Magrib dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dikerjakan singkat di antara azan dan iqamah Magrib tanpa menunda pelaksanaan fardhu Magrib.',
    ],
  },
  {
    id: 'sunnah-rawatib-qabliyah-isya',
    title: 'Rawatib: Qabliyah Isya',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-ghairu-muakkad',
    hukumLabel: 'Sunnah Ghairu Muakkad',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Setelah masuk waktu Isya dan sebelum sholat fardhu Isya',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-qabliyah-isya-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ قَبْلِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-'isyaa'i rak'ataini qabliyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sebelum Isya dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Termasuk sholat sunnah antara azan dan iqamah Isya yang dianjurkan, selama tidak tertinggal takbiratul ihram imam.',
    ],
  },
  {
    id: 'sunnah-rawatib-tambahan',
    title: 'Tambahan Rawatib (Zuhur & Isya)',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-ghairu-muakkad',
    hukumLabel: 'Sunnah Ghairu Muakkad / Tambahan',
    rakaatLabel: '2 Rakaat tambahan (menyempurnakan 4 rakaat)',
    waktuLabel: 'Sebelum/Sesudah Zuhur atau setelah Ba’diyah Isya',
    canCongregate: false,
    variants: [
      {
        id: 'rawatib-tambahan-qabliyah-zuhur',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        sectionHeading: 'Tambahan Qabliyah Zuhur (2 Rakaat)',
        arabic: 'أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ قَبْلِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatazh-zhuhri rak'ataini qabliyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sebelum Zuhur dua rakaat karena Allah Ta’ala.',
      },
      {
        id: 'rawatib-tambahan-badiyah-zuhur',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        sectionHeading: "Tambahan Ba'diyah Zuhur (2 Rakaat)",
        arabic: 'أُصَلِّي سُنَّةَ الظُّهْرِ رَكْعَتَيْنِ بَعْدِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatazh-zhuhri rak'ataini ba'diyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sesudah Zuhur dua rakaat karena Allah Ta’ala.',
      },
      {
        id: 'rawatib-tambahan-badiyah-isya',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        sectionHeading: "Tambahan Ba'diyah Isya (2 Rakaat)",
        arabic: 'أُصَلِّي سُنَّةَ الْعِشَاءِ رَكْعَتَيْنِ بَعْدِيَّةً لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-'isyaa'i rak'ataini ba'diyyatan lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah sesudah Isya dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Lafaz niat sama dengan rawatib pokok; dua rakaat tambahan ini menyempurnakan menjadi empat rakaat sesuai hadis variasi jumlah rawatib.',
    ],
  },
  {
    id: 'sunnah-tahajud',
    title: 'Sholat Tahajud',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah (Sangat dianjurkan sebagai sholat malam)',
    rakaatLabel: 'Minimal 2 rakaat (2 rakaat salam, tanpa batas maksimal)',
    waktuLabel: 'Setelah tidur pada malam hari hingga sebelum Subuh (utama sepertiga malam terakhir)',
    canCongregate: true,
    variants: [
      {
        id: 'sunnah-tahajud-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-tahajjudi rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Tahajud dua rakaat karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-tahajud-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-tahajjudi rak'ataini imaaman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Tahajud dua rakaat sebagai imam karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-tahajud-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي سُنَّةَ التَّهَجُّدِ رَكْعَتَيْنِ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-tahajjudi rak'ataini ma'muuman lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Tahajud dua rakaat sebagai makmum karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Tahajud adalah sholat malam yang dikerjakan setelah tidur walaupun sebentar.',
      'Sepertiga malam terakhir adalah waktu yang paling utama untuk berdoa dan bermunajat.',
      'Dikerjakan dua rakaat salam dan dapat ditutup dengan sholat Witir.',
    ],
  },
  {
    id: 'sunnah-dhuha',
    title: 'Sholat Dhuha',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah',
    rakaatLabel: 'Minimal 2 rakaat (dapat 4, 6, 8, atau 12 rakaat)',
    waktuLabel: 'Setelah matahari naik (±20 menit pasca Terbit) hingga menjelang zawal/Dzuhur',
    canCongregate: false,
    variants: [
      {
        id: 'sunnah-dhuha-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الضُّحَى رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatadh-dhuhaa rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Dhuha dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dikerjakan pada pagi hari setelah matahari naik, bukan tepat saat matahari baru terbit.',
      'Waktu yang lebih utama adalah ketika sinar matahari sudah mulai terasa hangat (pertengahan pagi hingga menjelang Zuhur).',
      'Salam setiap dua rakaat sebagai wujud syukur atas nikmat Allah.',
    ],
  },
  {
    id: 'sunnah-istikharah',
    title: 'Sholat Istikharah',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Kapan saja di luar waktu terlarang sholat sunnah mutlak',
    canCongregate: false,
    variants: [
      {
        id: 'sunnah-istikharah-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الِاسْتِخَارَةِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-istikhaarati rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Istikharah dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilakukan ketika menghadapi pilihan mubah atau urusan penting untuk memohon keteguhan pilihan terbaik kepada Allah.',
      'Setelah sholat, baca doa istikharah lalu tetap berikhtiar, bermusyawarah, dan bertawakal (tidak harus berupa mimpi).',
    ],
  },
  {
    id: 'sunnah-hajat',
    title: 'Sholat Hajat',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah',
    rakaatLabel: 'Umumnya 2 rakaat',
    waktuLabel: 'Di luar waktu terlarang untuk sholat sunnah',
    canCongregate: false,
    variants: [
      {
        id: 'sunnah-hajat-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الْحَاجَةِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-haajati rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Hajat dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilakukan ketika memiliki kebutuhan atau permohonan penting kepada Allah Ta’ala.',
      'Setelah salam, berdoalah dengan rendah hati sambil tetap menempuh ikhtiar yang halal.',
    ],
  },
  {
    id: 'sunnah-taubat',
    title: 'Sholat Taubat',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Kapan saja di luar waktu terlarang sholat sunnah',
    canCongregate: false,
    variants: [
      {
        id: 'sunnah-taubat-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ التَّوْبَةِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-taubati rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Taubat dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilakukan ketika menyesali dosa dan bersungguh-sungguh kembali kepada Allah.',
      'Inti taubat adalah berhenti dari dosa, menyesal, bertekad tidak mengulanginya, dan menyelesaikan hak sesama manusia jika terkait.',
    ],
  },
  {
    id: 'sunnah-tasbih',
    title: 'Sholat Tasbih',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah (Ulama yang menerima pensyariatannya)',
    rakaatLabel: '4 Rakaat (75 tasbih per rakaat, total 300 tasbih)',
    waktuLabel: 'Di luar waktu terlarang sholat sunnah',
    canCongregate: true,
    variants: [
      {
        id: 'sunnah-tasbih-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ التَّسْبِيحِ أَرْبَعَ رَكَعَاتٍ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-tasbiihi arba'a raka'aatin lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Tasbih empat rakaat karena Allah Ta’ala.',
      },
      {
        id: 'sunnah-tasbih-imam',
        role: 'imam',
        roleLabel: 'Imam',
        arabic: 'أُصَلِّي سُنَّةَ التَّسْبِيحِ أَرْبَعَ رَكَعَاتٍ إِمَامًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-tasbiihi arba'a raka'aatin imaaman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah Tasbih empat rakaat sebagai imam karena Allah Ta’ala (bila dikerjakan 2 rakaat salam: rak’ataini imaaman).',
      },
      {
        id: 'sunnah-tasbih-makmum',
        role: 'makmum',
        roleLabel: 'Makmum',
        arabic: 'أُصَلِّي سُنَّةَ التَّسْبِيحِ أَرْبَعَ رَكَعَاتٍ مَأْمُومًا لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatat-tasbiihi arba'a raka'aatin ma'muuman lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah Tasbih empat rakaat sebagai makmum karena Allah Ta’ala (bila dikerjakan 2 rakaat salam: rak’ataini ma’muuman).',
      },
    ],
    explanations: [
      'Membaca tasbih Subhaanallaahi walhamdu lillaahi wa laa ilaaha illallaahu wallaahu akbar sebanyak 75 kali pada tiap rakaat (total 300 kali).',
      'Bila dilakukan malam hari, dalam mazhab Syafi’i lebih utama dikerjakan dua rakaat salam sebanyak dua kali.',
    ],
  },
  {
    id: 'sunnah-awwabin',
    title: 'Sholat Awwabin',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah (Dianjurkan setelah Magrib)',
    rakaatLabel: '6 Rakaat (3×2 rakaat salam) dalam praktik Syafi’iyah',
    waktuLabel: 'Setelah sholat Magrib dan Ba’diyah Magrib hingga menjelang Isya',
    canCongregate: false,
    variants: [
      {
        id: 'sunnah-awwabin-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الْأَوَّابِينَ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-awwaabiina rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Awwabin dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dalam sebagian kitab fikih Syafi’iyah diamalkan enam rakaat setelah Magrib dengan dua rakaat salam sebanyak tiga kali.',
      'Sebagian ulama juga menyebut sholat Dhuha sebagai sholat Awwabin.',
    ],
  },
  {
    id: 'sunnah-tahiyyatul-masjid',
    title: 'Sholat Tahiyyatul Masjid',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Ketika masuk masjid sebelum duduk',
    canCongregate: false,
    variants: [
      {
        id: 'sunnah-tahiyyatul-masjid-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ تَحِيَّةِ الْمَسْجِدِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata tahiyyatil-masjidi rak'ataini lillaahi ta'aalaa.",
        meaning:
          'Aku berniat sholat sunnah Tahiyyatul Masjid dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Dilakukan sebagai penghormatan terhadap masjid sebelum duduk.',
      'Jika imam telah memulai sholat fardhu, dahulukan langsung mengikuti sholat berjamaah.',
    ],
  },
  {
    id: 'sunnah-wudhu',
    title: 'Sholat Sunnah Wudhu',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah',
    rakaatLabel: '2 Rakaat',
    waktuLabel: 'Segera setelah selesai berwudhu sempurna',
    canCongregate: false,
    variants: [
      {
        id: 'sunnah-wudhu-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ الْوُضُوءِ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnatal-wudhuu'i rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah Wudhu dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Mengiringi kesucian wudhu dengan dua rakaat sholat sunnah.',
      'Jika langsung melaksanakan sholat fardhu atau rawatib setelah berwudhu, keutamaannya sudah tercakup.',
    ],
  },
  {
    id: 'sunnah-mutlak',
    title: 'Sholat Sunnah Mutlak',
    hukumGroup: 'sunnah',
    hukumSubCategory: 'sunnah-lainnya',
    hukumLabel: 'Sunnah',
    rakaatLabel: 'Umumnya 2 rakaat setiap salam',
    waktuLabel: 'Kapan saja di luar waktu terlarang sholat sunnah',
    canCongregate: false,
    variants: [
      {
        id: 'sunnah-mutlak-sendiri',
        role: 'sendiri',
        roleLabel: 'Sendiri',
        arabic: 'أُصَلِّي سُنَّةَ رَكْعَتَيْنِ لِلّٰهِ تَعَالَى',
        latin: "Ushalli sunnata rak'ataini lillaahi ta'aalaa.",
        meaning: 'Aku berniat sholat sunnah dua rakaat karena Allah Ta’ala.',
      },
    ],
    explanations: [
      'Sholat sunnah yang tidak terikat waktu atau sebab khusus.',
      'Hindari mengerjakannya pada waktu-waktu terlarang seperti tepat setelah Subuh hingga matahari naik, saat zawal tepat tengah hari, dan sesudah Asar hingga Magrib.',
    ],
  },
];
