// Wirid & Ratib corpus (audit tahap 6): full texts per category module.
// Sources, rejected sources, variants, and honest gaps are recorded in each
// module header under src/data/wirid/. Counts: 93 entries / 8 categories
// (Wirid Harian 6, Shalawat 40, Asmaul Husna 3, Istighotsah 7, Ratib 6,
// Hizib 9, Dalailul Khairat 13, Manaqib 9).
import { BUILTIN_SHALAWAT_LIST } from './shalawatData';
import type { WiridNuCategory, WiridNuEntry } from './wirid/shared';
import { ASMAUL_HUSNA_WIRID, ISTIGHOTSAH_ENTRIES, WIRID_HARIAN_ENTRIES } from './wirid/harian';
import { RATIB_ENTRIES } from './wirid/ratib';
import { HIZIB_ENTRIES } from './wirid/hizib';
import { DALAIL_ENTRIES } from './wirid/dalail';
import { MANAQIB_ENTRIES } from './wirid/manaqib';

export type { WiridNuCategory, WiridNuEntry, WiridSectionItem } from './wirid/shared';

export const WIRID_NU_CATEGORIES: WiridNuCategory[] = [
  { id: 'wirid-harian', label: 'Wirid Harian', targetCount: 6, description: 'Wirdul Latif, Wirdus Sakran, & wirid ba’da sholat' },
  { id: 'shalawat', label: 'Shalawat', targetCount: 40, description: '40 Shalawat mu’tabarah tradisi pesantren & majelis' },
  { id: 'asmaul-husna', label: 'Asmaul Husna', targetCount: 3, description: 'Nadhom 99 Asmaul Husna & wirid Yaa Lathiif' },
  { id: 'istighotsah', label: 'Istighotsah & Mujahadah', targetCount: 7, description: 'Urutan istighotsah warga NU & doa mujahadah' },
  { id: 'ratib', label: 'Ratib', targetCount: 6, description: 'Ratib al-Haddad, Ratib al-Attas & ratib auliya' },
  { id: 'hizib', label: 'Hizib', targetCount: 9, description: 'Hizib Nashr, Hizib Bahr, Hizib Nawawi & Hizib Autad' },
  { id: 'dalail', label: 'Dalailul Khairat', targetCount: 13, description: 'Muqaddimah, 201 Asmaun Nabi & 8 hizib harian Dalail' },
  { id: 'manaqib', label: 'Manaqib Syekh Abdul Qadir', targetCount: 9, description: 'Kitab al-Lujainud Dani, tawassul & doa manaqiban' },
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

// Generic chunk titles ("Bagian N") get their entry name as context so the
// reader never shows a bare filler-style heading over a full text.
function withSectionContext(entries: WiridNuEntry[]): WiridNuEntry[] {
  return entries.map((entry) => ({
    ...entry,
    sections: entry.sections.map((s) =>
      /^Bagian \d+$/.test(s.title) ? { ...s, title: `${entry.title} — ${s.title}` } : s
    ),
  }));
}

export const WIRID_NU_ENTRIES: WiridNuEntry[] = withSectionContext([
  ...WIRID_HARIAN_ENTRIES,
  ...SHALAWAT_WIRID_ENTRIES,
  ...ASMAUL_HUSNA_WIRID,
  ...ISTIGHOTSAH_ENTRIES,
  ...RATIB_ENTRIES,
  ...HIZIB_ENTRIES,
  ...DALAIL_ENTRIES,
  ...MANAQIB_ENTRIES,
]);
