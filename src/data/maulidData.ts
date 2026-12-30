import type { ReadableSectionItem } from '../components/ContinuousReader';
import { DIBAI_SECTIONS } from './maulid/dibai';
import { BARZANJI_SECTIONS } from './maulid/barzanji';
import { SYARAFIL_SECTIONS } from './maulid/syarafil';
import { SIMTHUD_SECTIONS } from './maulid/simthud';
import { BURDAH_SECTIONS } from './maulid/burdah';
import { DLIYAUL_SECTIONS } from './maulid/dliyaul';
import { AZAB_SECTIONS } from './maulid/azab';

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

/** Satu fasal/bab naskah penuh dari berkas src/data/maulid/*.ts. */
export interface MaulidRawSection {
  title: string;
  arabic: string;
  latin: string;
  translation: string;
}

function categoryOf(title: string): string {
  if (/mahallul qiy/i.test(title)) return 'Mahallul Qiyam';
  if (/^doa/i.test(title)) return 'Doa Penutup';
  return 'Fasal';
}

/**
 * Susun fasal apa adanya dari naskah sumber — TANPA pengulangan/padding.
 * Jumlah fasal = jumlah naskah yang benar-benar tersedia (audit tahap 5:
 * sebelumnya 85 dari 137 bacaan adalah duplikat pengisi "Bagian N").
 */
function buildKitabSections(
  bookId: string,
  raw: MaulidRawSection[],
  note: string
): MaulidSection[] {
  return raw.map((sec, i) => ({
    id: `${bookId}_${String(i + 1).padStart(2, '0')}`,
    sequence: i + 1,
    title: sec.title,
    sectionCategory: categoryOf(sec.title),
    arabic: sec.arabic,
    latin: sec.latin,
    translation: sec.translation,
    notes: note,
  }));
}

export const MAULID_KITABS: MaulidKitab[] = [
  {
    id: 'maulid_dibai',
    title: "Maulid ad-Diba'i",
    arabicTitle: 'مَوْلِدُ الدِّيْبَعِيّ',
    author: 'Imam Abdurrahman ad-Diba’i (w. 944 H)',
    eraNote: 'Klasik Yaman · 29 Fasal Naskah Penuh',
    sourceLabel: 'NU Online via dataset terbuka kitab-maulid/sholawat-json (MIT)',
    expectedCount: 29,
    summary:
      'Maulid masyhur di majelis taklim Indonesia karya Imam Wajihuddin Abdurrahman ad-Diba’i dengan Ya Rabbi Shalli, ayat pembuka, rawi puitis, dan Mahallul Qiyam. Naskah penuh 29 fasal: Arab, latin, dan terjemah Indonesia.',
    sections: buildKitabSections(
      'maulid_dibai',
      DIBAI_SECTIONS,
      'Naskah penuh Maulid ad-Diba’i (29 fasal) dari NU Online via dataset kitab-maulid.'
    ),
  },
  {
    id: 'maulid_barzanji',
    title: 'Maulid al-Barzanji',
    arabicTitle: 'مَوْلِدُ الْبَرْزَنْجِيّ',
    author: 'Syaikh Ja’far al-Barzanji (w. 1177 H)',
    eraNote: 'Madinah al-Munawwarah · 20 Bab Naskah Arab Penuh',
    sourceLabel: 'Teks Arab salawat.com via dataset terbuka kitab-maulid (MIT)',
    expectedCount: 20,
    summary:
      'Karya agung Syaikh Ja’far al-Barzanji yang menuturkan sirah, nasab, kelahiran, dan kemuliaan budi pekerti Nabi Muhammad SAW dalam prosa berirama. Naskah Arab penuh 20 bab; latin dan terjemah Indonesia menyusul.',
    sections: buildKitabSections(
      'maulid_barzanji',
      BARZANJI_SECTIONS,
      'Naskah Arab penuh Maulid al-Barzanji (20 bab). Latin dan terjemah Indonesia belum tersedia.'
    ),
  },
  {
    id: 'maulid_syarafil',
    title: 'Maulid Syarafil Anam',
    arabicTitle: 'مَوْلِدُ شَرَفِ الْأَنَامِ',
    author: 'Imam Syihabuddin Ahmad bin Qasim al-Hariri',
    eraNote: '38 Fasal Naskah Arab (dari 39)',
    sourceLabel: 'PDF Ummu Zahwah (2014) + LQK Companion App via dataset kitab-maulid (MIT)',
    expectedCount: 38,
    summary:
      'Kitab maulid yang diawali Assalamu ‘Alaika Zainal Anbiya hingga doa penutup majelis. Naskah Arab 38 fasal; satu fasal di tengah kisah Abdul Wahid serta latin dan terjemah Indonesia menyusul.',
    sections: buildKitabSections(
      'maulid_syarafil',
      SYARAFIL_SECTIONS,
      'Naskah Arab Maulid Syarafil Anam (38 dari 39 fasal). Latin dan terjemah Indonesia belum tersedia.'
    ),
  },
  {
    id: 'maulid_simthud',
    title: 'Simthud Durar',
    arabicTitle: 'سِمْطُ الدُّرَرِ',
    author: 'Al-Habib Ali bin Muhammad al-Habsyi (w. 1333 H)',
    eraNote: 'Hadramaut · 17 Fasal Naskah Penuh',
    sourceLabel: 'NU Online via dataset terbuka kitab-maulid/sholawat-json (MIT)',
    expectedCount: 17,
    summary:
      'Untaian mutiara kisah kelahiran dan keluhuran akhlak Rasulullah SAW (Maulid Habsyi) beserta Mahallul Qiyam. Naskah penuh 17 fasal: Arab dan terjemah Indonesia lengkap, latin sebagian besar.',
    sections: buildKitabSections(
      'maulid_simthud',
      SIMTHUD_SECTIONS,
      'Naskah penuh Simthud Durar (17 fasal) dari NU Online via dataset kitab-maulid.'
    ),
  },
  {
    id: 'maulid_burdah',
    title: 'Qasidah Burdah',
    arabicTitle: 'قَصِيْدَةُ الْبُرْدَةِ',
    author: 'Imam al-Bushiri (w. 694 H)',
    eraNote: '10 Fasal Lengkap',
    sourceLabel: 'NU Online via dataset terbuka kitab-maulid/sholawat-json (MIT)',
    expectedCount: 10,
    summary:
      'Sepuluh fasal Qasidah Burdah karya Imam Muhammad bin Sa’id al-Bushiri berisi kerinduan kepada Nabi, tarbiyah jiwa, mukjizat, hingga munajat penutup. Naskah penuh: Arab, latin, dan terjemah Indonesia.',
    sections: buildKitabSections(
      'maulid_burdah',
      BURDAH_SECTIONS,
      'Naskah penuh 10 fasal Qasidah Burdah Imam al-Bushiri dari NU Online via dataset kitab-maulid.'
    ),
  },
  {
    id: 'maulid_dliyaul',
    title: "adl-Dliyaul Lami'",
    arabicTitle: 'اَلضِّيَاءُ اللَّامِعُ',
    author: 'Al-Habib Umar bin Muhammad bin Salim bin Hafizh',
    eraNote: 'Tarim, Hadramaut · 11 Bagian Naskah Penuh',
    sourceLabel: "HISANIYAH (diselaraskan Khulashotul Madad an-Nabawi hlm. 261–289)",
    expectedCount: 11,
    summary:
      'Maulid karya al-Habib Umar bin Hafizh dengan susunan bait pujian yang menyentuh dan ringkas diamalkan. Naskah penuh 11 bagian: Arab, latin, dan terjemah Indonesia.',
    sections: buildKitabSections(
      'maulid_dliyaul',
      DLIYAUL_SECTIONS,
      "Naskah penuh adl-Dliyaul Lami' (11 bagian) dari HISANIYAH, selaras Khulashotul Madad an-Nabawi."
    ),
  },
  {
    id: 'maulid_azab',
    title: 'Maulid al-Azab',
    arabicTitle: 'مَوْلِدُ الْعَزَبْ',
    author: 'Syaikh Muhammad bin Muhammad al-Azab',
    eraNote: '11 Bagian Naskah Penuh',
    sourceLabel: 'HISANIYAH (diselaraskan cetakan Mesir 1342 H & CV Al-Fikri Semarang)',
    expectedCount: 11,
    summary:
      'Maulid al-Azab berirama syahdu yang masyhur dibacakan di pesantren dan majelis salaf. Naskah penuh 10 bab dan doa penutup: Arab, latin, dan terjemah Indonesia.',
    sections: buildKitabSections(
      'maulid_azab',
      AZAB_SECTIONS,
      'Naskah penuh Maulid al-Azab (10 bab + doa) dari HISANIYAH, selaras cetakan Mesir dan Semarang.'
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
