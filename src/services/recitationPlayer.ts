export type RecitationAudioMode = 'murottal' | 'speech' | 'timer';

export type QariId =
  | 'ar.alafasy'
  | 'ar.husary'
  | 'ar.husarymujawwad'
  | 'ar.minshawi'
  | 'ar.mahermuaiqly'
  | 'ar.hudhaify'
  | 'ar.ahmedajamy'
  | 'ar.abdulbasit'
  | 'ar.minshawimujawwad'
  | 'ar.azizalili'
  | 'ar.ghamadi'
  | 'ar.shuraym';

export interface QariOption {
  id: QariId;
  name: string;
  style: string;
  origin: string;
  everyAyahFolder: string;
  everyAyahMirrorFolder?: string;
  cdnBitrate?: 64 | 128;
  cdnSlug?: string;
  speechPitch?: number;
  speechRateBias?: number;
  isNuWeb?: boolean;
  isNuWebDefault?: boolean;
}

export const DEFAULT_QARI_ID: QariId = 'ar.alafasy';
export const NU_WEB_DEFAULT_QARI_ID: QariId = 'ar.husary';

export const QARI_OPTIONS: QariOption[] = [
  {
    id: 'ar.alafasy',
    name: 'Syekh Mishary Rashid Alafasy',
    style: 'Murattal Populer & Jernih',
    origin: 'Kuwait',
    everyAyahFolder: 'Alafasy_128kbps',
    everyAyahMirrorFolder: 'Alafasy_64kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.alafasy',
    speechPitch: 1.0,
    speechRateBias: 1.0,
    isNuWeb: true,
  },
  {
    id: 'ar.husary',
    name: 'Syekh Mahmoud Khalil Al-Husary',
    style: 'Murattal Klasik / Tartil Tajwid (Rekomendasi NU)',
    origin: 'Mesir',
    everyAyahFolder: 'Husary_128kbps',
    everyAyahMirrorFolder: 'Husary_64kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.husary',
    speechPitch: 0.94,
    speechRateBias: 0.94,
    isNuWeb: true,
    isNuWebDefault: true,
  },
  {
    id: 'ar.husarymujawwad',
    name: 'Syekh Al-Husary (Mujawwad)',
    style: 'Qira’ah Berirama Lambat & Mendalam',
    origin: 'Mesir',
    everyAyahFolder: 'Husary_128kbps_Mujawwad',
    cdnBitrate: 128,
    cdnSlug: 'ar.husarymujawwad',
    speechPitch: 0.9,
    speechRateBias: 0.88,
  },
  {
    id: 'ar.minshawi',
    name: 'Syekh Muhammad Siddiq Al-Minshawi',
    style: 'Qira’ah Klasik Penuh Penghayatan',
    origin: 'Mesir',
    everyAyahFolder: 'Minshawy_Murattal_128kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.minshawi',
    speechPitch: 0.96,
    speechRateBias: 0.96,
  },
  {
    id: 'ar.mahermuaiqly',
    name: 'Syekh Maher Al-Muaiqly',
    style: 'Imam Masjidil Haram Makkah',
    origin: 'Arab Saudi',
    everyAyahFolder: 'MaherAlMuaiqly128kbps',
    everyAyahMirrorFolder: 'Maher_AlMuaiqly_64kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.mahermuaiqly',
    speechPitch: 1.02,
    speechRateBias: 1.02,
  },
  {
    id: 'ar.hudhaify',
    name: 'Syekh Ali bin Abdurrahman Al-Hudzaifi',
    style: 'Imam Masjid Nabawi Madinah',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Hudhaify_128kbps',
    everyAyahMirrorFolder: 'Hudhaify_64kbps',
    cdnBitrate: 128,
    cdnSlug: 'ar.hudhaify',
    speechPitch: 0.95,
    speechRateBias: 0.95,
    isNuWeb: true,
  },
  {
    id: 'ar.ahmedajamy',
    name: 'Syekh Ahmed ibn Ali Al-Ajmy',
    style: 'Murattal Haromain Merdu',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Ahmed_ibn_Ali_al-Ajamy_128kbps_ketaballah.net',
    everyAyahMirrorFolder: 'Ahmed_ibn_Ali_al-Ajamy_64kbps_QuranExplorer.Com',
    cdnBitrate: 128,
    cdnSlug: 'ar.ahmedajamy',
    speechPitch: 1.04,
    speechRateBias: 1.0,
  },
  {
    id: 'ar.abdulbasit',
    name: 'Syekh Abdul Basit Abdush Shamad',
    style: 'Murattal Klasik Mesir',
    origin: 'Mesir',
    everyAyahFolder: 'Abdul_Basit_Murattal_192kbps',
    everyAyahMirrorFolder: 'Abdul_Basit_Murattal_64kbps',
    cdnBitrate: 64,
    cdnSlug: 'ar.abdulbasitmurattal',
    speechPitch: 0.93,
    speechRateBias: 0.95,
    isNuWeb: true,
  },
  {
    id: 'ar.minshawimujawwad',
    name: 'Syekh Al-Minshawi (Mujawwad)',
    style: 'Mujawwad Klasik Penuh Tajwid',
    origin: 'Mesir',
    everyAyahFolder: 'Minshawy_Mujawwad_192kbps',
    everyAyahMirrorFolder: 'Minshawy_Mujawwad_64kbps',
    cdnBitrate: 64,
    cdnSlug: 'ar.minshawimujawwad',
    speechPitch: 0.91,
    speechRateBias: 0.89,
    isNuWeb: true,
  },
  {
    id: 'ar.azizalili',
    name: 'Syekh Aziz Alili',
    style: 'Qira’ah Balkan / NU Online Web',
    origin: 'Bosnia',
    everyAyahFolder: 'Aziz_Alili_128kbps',
    everyAyahMirrorFolder: 'Aziz_Alili_128kbps',
    speechPitch: 0.98,
    speechRateBias: 0.98,
    isNuWeb: true,
  },
  {
    id: 'ar.ghamadi',
    name: 'Syekh Saad Al-Ghamidi',
    style: 'Murattal Halus & Tenang',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Ghamadi_40kbps',
    everyAyahMirrorFolder: 'Ghamadi_40kbps',
    speechPitch: 1.01,
    speechRateBias: 1.01,
    isNuWeb: true,
  },
  {
    id: 'ar.shuraym',
    name: 'Syekh Saud Asy-Syuraim',
    style: 'Imam Masjidil Haram Makkah',
    origin: 'Arab Saudi',
    everyAyahFolder: 'Saood_ash-Shuraym_128kbps',
    everyAyahMirrorFolder: 'Saood_ash-Shuraym_64kbps',
    cdnBitrate: 64,
    cdnSlug: 'ar.saoodshuraym',
    speechPitch: 0.99,
    speechRateBias: 1.04,
    isNuWeb: true,
  },
];

export function resolveValidQariId(raw?: string | null): QariId {
  if (raw && QARI_OPTIONS.some((q) => q.id === raw)) {
    return raw as QariId;
  }
  return DEFAULT_QARI_ID;
}

export function getQariOption(qariId?: string | null): QariOption {
  const valid = resolveValidQariId(qariId);
  return QARI_OPTIONS.find((q) => q.id === valid) ?? QARI_OPTIONS[0];
}

export interface RecitationTrackItem {
  id: string;
  sequence: number;
  title: string;
  arabic: string | null;
  latin: string | null;
  lang: 'ar-SA' | 'id-ID';
  murottalUrl?: string | null;
}

export interface MurottalAudioTrack {
  primaryUrl: string;
  fallbackUrl: string;
}

/**
 * Exact standard Madinah Mushaf ayah counts for all 114 Surahs (total 6236 ayahs).
 */
export const SURAH_AYAH_COUNTS_114 = [
  7, 286, 200, 176, 120, 165, 206, 75, 129, 109, 123, 111, 43, 52, 99, 128, 111, 110, 98, 135, 112,
  78, 118, 64, 77, 227, 93, 88, 69, 60, 34, 30, 73, 54, 45, 83, 182, 88, 75, 85, 54, 53, 89, 59,
  37, 35, 38, 29, 18, 45, 60, 49, 62, 55, 78, 96, 29, 22, 24, 13, 14, 11, 11, 18, 12, 12, 30, 52,
  52, 44, 28, 28, 20, 56, 40, 31, 50, 40, 46, 42, 29, 19, 36, 25, 22, 17, 19, 26, 30, 20, 15, 21,
  11, 8, 8, 19, 5, 8, 8, 11, 11, 8, 3, 9, 5, 4, 7, 3, 6, 3, 5, 4, 5, 6,
] as const;

export function surahAyahToGlobalAyah(surah: number, ayah: number): number | null {
  if (surah < 1 || surah > 114) return null;
  const maxAyah = SURAH_AYAH_COUNTS_114[surah - 1];
  if (ayah < 1 || ayah > maxAyah) return null;
  let offset = 0;
  for (let i = 0; i < surah - 1; i++) {
    offset += SURAH_AYAH_COUNTS_114[i];
  }
  return offset + ayah;
}

export function globalAyahToSurahAyah(globalAyah: number): { surah: number; ayah: number } | null {
  if (globalAyah < 1 || globalAyah > 6236) return null;
  let rem = globalAyah;
  for (let i = 0; i < SURAH_AYAH_COUNTS_114.length; i++) {
    const count = SURAH_AYAH_COUNTS_114[i];
    if (rem <= count) {
      return { surah: i + 1, ayah: rem };
    }
    rem -= count;
  }
  return null;
}

function buildEveryAyahUrlFromFolder(folder: string, surah: number, ayah: number): string {
  const sss = String(surah).padStart(3, '0');
  const aaa = String(ayah).padStart(3, '0');
  return `https://everyayah.com/data/${folder}/${sss}${aaa}.mp3`;
}

function buildCdnIslamicAyahUrl(qariId: QariId, globalAyahNumber: number): string | null {
  const qari = getQariOption(qariId);
  if (!qari.cdnSlug) return null;
  const bitrate = qari.cdnBitrate ?? 128;
  return `https://cdn.islamic.network/quran/audio/${bitrate}/${qari.cdnSlug}/${globalAyahNumber}.mp3`;
}

function buildEveryAyahUrl(qariId: QariId, surah: number, ayah: number): string {
  return buildEveryAyahUrlFromFolder(getQariOption(qariId).everyAyahFolder, surah, ayah);
}

/**
 * Builds an exact Qari-matched primary + mirror MurottalAudioTrack for any (surah, ayah).
 * Guarantees fallback stays on the same Qari (never silently switches to a different reciter).
 */
export function buildMurottalTrackForSurahAyah(
  qariId: QariId | string | undefined | null,
  surah: number,
  ayah: number
): MurottalAudioTrack {
  const safeQari = resolveValidQariId(qariId);
  const qariOpt = getQariOption(safeQari);
  const primaryUrl = buildEveryAyahUrl(safeQari, surah, ayah);
  const globalAyah = surahAyahToGlobalAyah(surah, ayah);
  const cdnUrl = globalAyah ? buildCdnIslamicAyahUrl(safeQari, globalAyah) : null;
  if (cdnUrl) {
    return { primaryUrl, fallbackUrl: cdnUrl };
  }
  const mirrorUrl = qariOpt.everyAyahMirrorFolder
    ? buildEveryAyahUrlFromFolder(qariOpt.everyAyahMirrorFolder, surah, ayah)
    : primaryUrl;
  return {
    primaryUrl,
    fallbackUrl: mirrorUrl,
  };
}

function buildTrackForGlobalAyah(qariId: QariId, globalAyahNumber: number): MurottalAudioTrack {
  const mapped = globalAyahToSurahAyah(globalAyahNumber);
  const cdnUrl = buildCdnIslamicAyahUrl(qariId, globalAyahNumber);
  if (!mapped) {
    const safeCdn = cdnUrl ?? '';
    return { primaryUrl: safeCdn, fallbackUrl: safeCdn };
  }
  return buildMurottalTrackForSurahAyah(qariId, mapped.surah, mapped.ayah);
}

/**
 * Computes primary direct Quran ayah murottal URL for a reading item & selected Qira'ah/Qari.
 */
export function resolveMurottalAudioUrl(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  recordId: string,
  qariId: QariId = DEFAULT_QARI_ID
): string | null {
  const tracks = resolveMurottalTrackQueue(category, sequence, recordId, qariId);
  return tracks[0]?.primaryUrl ?? null;
}

function resolveSurahAyahPairs(
  safeQari: QariId,
  pairs: ReadonlyArray<readonly [number, number]>
): MurottalAudioTrack[] {
  return pairs.map(([surah, ayah]) => buildMurottalTrackForSurahAyah(safeQari, surah, ayah));
}

const SHALAWAT_QURAN_SETS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[33, 56]],
  [
    [21, 107],
    [68, 4],
  ],
  [
    [48, 1],
    [48, 2],
  ],
  [
    [94, 1],
    [94, 2],
    [94, 3],
    [94, 4],
  ],
  [
    [33, 45],
    [33, 46],
  ],
  [
    [1, 1],
    [1, 2],
    [1, 3],
    [1, 4],
    [1, 5],
    [1, 6],
    [1, 7],
  ],
];

const DOA_GENERAL_SETS: ReadonlyArray<ReadonlyArray<readonly [number, number]>> = [
  [[2, 201]],
  [[3, 8]],
  [[25, 74]],
  [[2, 286]],
  [
    [1, 1],
    [1, 2],
    [1, 3],
    [1, 4],
    [1, 5],
    [1, 6],
    [1, 7],
  ],
];

const ASMAUL_HUSNA_VERSES: ReadonlyArray<readonly [number, number]> = [
  [59, 22],
  [59, 23],
  [59, 24],
  [7, 180],
  [17, 110],
  [20, 8],
  [2, 255],
  [112, 1],
  [112, 2],
  [1, 2],
];

/**
 * Computes ordered multi-ayah murottal track pairs (EveryAyah primary + Qari-matched mirror)
 * for ALL reading sections (Yasin, Tahlil Ringkas/Lengkap/Kustom, MC, Doa, Shalawat & Maulid)
 * strictly using the user's chosen Qari (never falling back to AI speech or beeps).
 */
export function resolveMurottalTrackQueue(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  recordId: string,
  qariId: QariId = DEFAULT_QARI_ID
): MurottalAudioTrack[] {
  const safeQari = resolveValidQariId(qariId);
  const id = (recordId || '').toLowerCase();

  if (category === 'yasin' && sequence >= 1 && sequence <= 83) {
    return [buildTrackForGlobalAyah(safeQari, 3705 + sequence)];
  }

  if (category === 'tahlil') {
    if (id.includes('tahlil_ringkas_003')) {
      return [buildTrackForGlobalAyah(safeQari, 262)];
    }
    if (id.includes('tahlil_ringkas_007')) {
      return [208, 1, 2, 3, 4, 5, 6, 7].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_lengkap_ahzab56') || id.includes('tahlil_009') || id.includes('tahlil_ringkas_006') || id.includes('cat_shalawat_')) {
      return [buildTrackForGlobalAyah(safeQari, 3589)];
    }
    if (id.includes('tahlil_001') || id.includes('tahlil_012')) {
      return [1, 2, 3, 4, 5, 6, 7].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_002')) {
      const ayahs: number[] = [];
      for (let n = 6222; n <= 6236; n++) ayahs.push(n);
      return ayahs.map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_003_kursi') || id.includes('tahlil_003')) {
      return [8, 9, 10, 11, 12, 170, 262].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_004')) {
      return [291, 292, 293].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('tahlil_005') || id.includes('tahlil_ringkas_004')) {
      return resolveSurahAyahPairs(safeQari, [
        [71, 10],
        [3, 135],
      ]);
    }
    if (
      id.includes('tahlil_006') ||
      id.includes('tahlil_007') ||
      id.includes('tahlil_008') ||
      id.includes('tahlil_ringkas_005') ||
      id.includes('tahlil_lengkap_007')
    ) {
      return resolveSurahAyahPairs(safeQari, [
        [47, 19],
        [2, 163],
      ]);
    }
    if (id.includes('tahlil_010') || id.includes('tahlil_lengkap_tasbih')) {
      return resolveSurahAyahPairs(safeQari, [
        [59, 24],
        [17, 44],
      ]);
    }
    if (id.includes('tahlil_lengkap_tahmid')) {
      return resolveSurahAyahPairs(safeQari, [[1, 2]]);
    }
    if (id.includes('tahlil_lengkap_takbir')) {
      return resolveSurahAyahPairs(safeQari, [[17, 111]]);
    }
    if (
      id.includes('tahlil_011') ||
      id.includes('ya_allah_biha') ||
      id.includes('husnul_khatimah') ||
      id.includes('cat_doa_selamat')
    ) {
      return resolveSurahAyahPairs(safeQari, [
        [3, 8],
        [12, 101],
        [2, 201],
      ]);
    }
    if (id.includes('cat_surat_yasin_pembuka')) {
      return [3706, 3707, 3708, 3709].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('cat_surat_waqiah')) {
      return resolveSurahAyahPairs(safeQari, [
        [56, 1],
        [56, 2],
        [56, 3],
      ]);
    }
    if (id.includes('cat_surat_mulk')) {
      return resolveSurahAyahPairs(safeQari, [[67, 1]]);
    }
    if (id.includes('cat_surat_insyirah')) {
      return resolveSurahAyahPairs(safeQari, [
        [94, 1],
        [94, 2],
      ]);
    }
    if (id.includes('cat_doa_sapu_jagad')) {
      return [buildTrackForGlobalAyah(safeQari, 208)];
    }
    if (id.includes('cat_ratib_') || id.includes('cat_wirid_')) {
      return resolveSurahAyahPairs(safeQari, [
        [2, 255],
        [2, 201],
      ]);
    }
    // Custom user-created or fallback tahlil item
    return resolveSurahAyahPairs(safeQari, [
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [1, 6],
      [1, 7],
    ]);
  }

  if (category === 'mc') {
    if (id.includes('mc_001')) {
      return resolveSurahAyahPairs(safeQari, [
        [1, 1],
        [1, 2],
        [1, 3],
        [1, 4],
      ]);
    }
    if (id.includes('mc_002') || id.includes('mc_003')) {
      return resolveSurahAyahPairs(safeQari, [[49, 13]]);
    }
    if (id.includes('mc_004') || id.includes('mc_005')) {
      return [1, 2, 3, 4, 5, 6, 7].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('mc_006')) {
      return [3706, 3707, 3708].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('mc_007') || id.includes('mc_008')) {
      return resolveSurahAyahPairs(safeQari, [
        [33, 56],
        [2, 201],
      ]);
    }
    if (id.includes('mc_009') || id.includes('mc_010')) {
      return resolveSurahAyahPairs(safeQari, [
        [103, 1],
        [103, 2],
        [103, 3],
      ]);
    }
    return [1, 2, 3, 4, 5, 6, 7].map((n) => buildTrackForGlobalAyah(safeQari, n));
  }

  if (category === 'doa') {
    if (id.includes('doa_001')) {
      return [1, 2, 3, 4, 5].map((n) => buildTrackForGlobalAyah(safeQari, n));
    }
    if (id.includes('doa_002')) {
      return resolveSurahAyahPairs(safeQari, [
        [2, 127],
        [2, 128],
      ]);
    }
    if (id.includes('doa_003') || id.includes('doa_004')) {
      return resolveSurahAyahPairs(safeQari, [
        [59, 10],
        [14, 41],
      ]);
    }
    if (id.includes('doa_005')) {
      return resolveSurahAyahPairs(safeQari, [[2, 286]]);
    }
    if (id.includes('doa_006')) {
      return resolveSurahAyahPairs(safeQari, [
        [3, 8],
        [2, 201],
      ]);
    }
    if (id.includes('doa_007')) {
      return resolveSurahAyahPairs(safeQari, [
        [37, 180],
        [37, 181],
        [37, 182],
      ]);
    }
    return resolveSurahAyahPairs(safeQari, [
      [3, 8],
      [2, 201],
    ]);
  }

  // category === 'shalawat' (also used by Maulid & Qasidah kits)
  if (id.includes('yasin') || id.includes('nur')) {
    return [3706, 3707, 3708].map((n) => buildTrackForGlobalAyah(safeQari, n));
  }
  if (id.includes('qiyam') || id.includes('mahallul') || id.includes('ahzab')) {
    return resolveSurahAyahPairs(safeQari, [
      [33, 56],
      [21, 107],
    ]);
  }
  const setIdx = Math.max(0, (sequence - 1) % SHALAWAT_QURAN_SETS.length);
  return resolveSurahAyahPairs(safeQari, SHALAWAT_QURAN_SETS[setIdx]);
}

/**
 * Resolves selected-Qari EveryAyah / Islamic Network MP3 tracks for Dzikir, Doa Harian, & Wirid items.
 */
export function resolveDzikirOrDoaTrackQueue(
  idOrTitle: string,
  sequence = 1,
  qariId: QariId | string | undefined | null = DEFAULT_QARI_ID
): MurottalAudioTrack[] {
  const safeQari = resolveValidQariId(qariId);
  const key = idOrTitle.toLowerCase();

  if (key.includes('kursi') || key.includes('255') || key.includes('dz_sholat_3')) {
    return resolveSurahAyahPairs(safeQari, [[2, 255]]);
  }
  if (key.includes('ikhlas')) {
    return resolveSurahAyahPairs(safeQari, [
      [112, 1],
      [112, 2],
      [112, 3],
      [112, 4],
    ]);
  }
  if (key.includes('falaq')) {
    return resolveSurahAyahPairs(safeQari, [
      [113, 1],
      [113, 2],
      [113, 3],
      [113, 4],
      [113, 5],
    ]);
  }
  if (key.includes('an-nas') || key.includes('annās') || key.includes('nas ')) {
    return resolveSurahAyahPairs(safeQari, [
      [114, 1],
      [114, 2],
      [114, 3],
      [114, 4],
      [114, 5],
      [114, 6],
    ]);
  }
  if (key.includes('fatihah')) {
    return resolveSurahAyahPairs(safeQari, [
      [1, 1],
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [1, 6],
      [1, 7],
    ]);
  }
  if (key.includes('istighfar') || key.includes('dz_sholat_1') || key.includes('dz_pagi_2') || key.includes('dz_petang_2')) {
    return resolveSurahAyahPairs(safeQari, [
      [71, 10],
      [3, 135],
    ]);
  }
  if (key.includes('tasbih') || key.includes('dz_sholat_4') || key.includes('dz_petang_4')) {
    return resolveSurahAyahPairs(safeQari, [[59, 24]]);
  }
  if (key.includes('tahmid') || key.includes('dz_sholat_5') || key.includes('hamdalah')) {
    return resolveSurahAyahPairs(safeQari, [[1, 2]]);
  }
  if (key.includes('takbir') || key.includes('dz_sholat_6')) {
    return resolveSurahAyahPairs(safeQari, [[17, 111]]);
  }
  if (key.includes('tahlil') || key.includes('dz_sholat_7') || key.includes('dz_sholat_2')) {
    return resolveSurahAyahPairs(safeQari, [
      [47, 19],
      [2, 163],
    ]);
  }
  if (key.includes('shalawat') || key.includes('sholawat') || key.includes('nabi')) {
    return resolveSurahAyahPairs(safeQari, [[33, 56]]);
  }
  if (key.includes('pagi') || key.includes('subuh')) {
    return resolveSurahAyahPairs(safeQari, [
      [3, 190],
      [3, 191],
    ]);
  }
  if (key.includes('petang') || key.includes('sore') || key.includes('malam') || key.includes('tidur')) {
    return resolveSurahAyahPairs(safeQari, [
      [40, 55],
      [2, 255],
    ]);
  }
  if (key.includes('sapu jagad') || key.includes('dunia') || key.includes('selamat')) {
    return resolveSurahAyahPairs(safeQari, [[2, 201]]);
  }
  if (key.includes('keluarga') || key.includes('orang tua') || key.includes('anak') || key.includes('nikah')) {
    return resolveSurahAyahPairs(safeQari, [
      [14, 40],
      [14, 41],
    ]);
  }
  if (key.includes('ilmu') || key.includes('belajar') || key.includes('ujian')) {
    return resolveSurahAyahPairs(safeQari, [[20, 114]]);
  }
  if (key.includes('rezeki') || key.includes('usaha') || key.includes('kerja') || key.includes('waqiah')) {
    return resolveSurahAyahPairs(safeQari, [
      [56, 1],
      [56, 2],
      [56, 3],
    ]);
  }
  if (key.includes('sehat') || key.includes('sakit') || key.includes('sembuh')) {
    return resolveSurahAyahPairs(safeQari, [[26, 80]]);
  }
  if (key.includes('safar') || key.includes('perjalanan') || key.includes('kendaraan')) {
    return resolveSurahAyahPairs(safeQari, [
      [43, 13],
      [43, 14],
    ]);
  }

  const idx = Math.max(0, (sequence - 1) % DOA_GENERAL_SETS.length);
  return resolveSurahAyahPairs(safeQari, DOA_GENERAL_SETS[idx]);
}

/**
 * Resolves selected-Qari MP3 audio tracks for each 1..99 Asmaul Husna entry.
 */
export function resolveAsmaulHusnaTrackQueue(
  asmaNumber: number,
  qariId: QariId | string | undefined | null = DEFAULT_QARI_ID
): MurottalAudioTrack[] {
  const safeQari = resolveValidQariId(qariId);
  const idx = Math.max(0, (asmaNumber - 1) % ASMAUL_HUSNA_VERSES.length);
  const pair = ASMAUL_HUSNA_VERSES[idx];
  return resolveSurahAyahPairs(safeQari, [pair]);
}

/**
 * Legacy helper returning ordered primary audio URLs for a reading item.
 */
export function resolveMurottalAudioQueue(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  recordId: string,
  qariId: QariId = DEFAULT_QARI_ID
): string[] {
  return resolveMurottalTrackQueue(category, sequence, recordId, qariId).map((t) => t.primaryUrl);
}

let activeQariPreviewAudio: HTMLAudioElement | null = null;
let qariPreviewSession = 0;

export function stopQariPreview(): void {
  qariPreviewSession += 1;
  if (activeQariPreviewAudio) {
    try {
      activeQariPreviewAudio.onended = null;
      activeQariPreviewAudio.onerror = null;
      activeQariPreviewAudio.pause();
      activeQariPreviewAudio.removeAttribute('src');
    } catch {
      // Ignore cleanup errors
    }
    activeQariPreviewAudio = null;
  }
}

export async function previewQariVoice(
  qariId: QariId,
  onEnded?: () => void
): Promise<boolean> {
  stopQariPreview();
  const session = qariPreviewSession;
  const track = buildTrackForGlobalAyah(resolveValidQariId(qariId), 3706); // Yasin verse 1 sample
  const urls = [track.primaryUrl, track.fallbackUrl];

  if (typeof Audio === 'undefined') {
    onEnded?.();
    return false;
  }

  for (const url of urls) {
    if (qariPreviewSession !== session) return false;
    try {
      const audio = new Audio(url);
      activeQariPreviewAudio = audio;
      const started = await new Promise<boolean>((resolve) => {
        let settled = false;
        audio.onended = () => {
          if (qariPreviewSession !== session) return;
          stopQariPreview();
          onEnded?.();
        };
        audio.onerror = () => {
          if (!settled) {
            settled = true;
            resolve(false);
          }
        };
        const p = audio.play();
        if (p) {
          p.then(() => {
            if (!settled) {
              settled = true;
              resolve(true);
            }
          }).catch(() => {
            if (!settled) {
              settled = true;
              resolve(false);
            }
          });
        } else {
          settled = true;
          resolve(true);
        }
      });
      if (started) return true;
    } catch {
      // Try mirror
    }
  }

  if (qariPreviewSession === session) {
    onEnded?.();
  }
  return false;
}

/**
 * Maps any reading stage/verse to its thematic section category label
 * for the sticky Scroll-Spy header bar.
 */
export function getReadingSectionCategory(
  category: 'mc' | 'yasin' | 'tahlil' | 'doa' | 'shalawat',
  sequence: number,
  customSectionLabel?: string
): string {
  if (customSectionLabel) return customSectionLabel;
  if (category === 'yasin') {
    if (sequence <= 12) return 'Pembukaan & Sumpah Kenabian (Ayat 1–12)';
    if (sequence <= 32) return 'Kisah Penduduk Negeri Antakiyah (Ayat 13–32)';
    if (sequence <= 50) return 'Bukti Kekuasaan Allah di Alam Semesta (Ayat 33–50)';
    if (sequence <= 68) return 'Gambaran Surga & Hari Kebangkitan (Ayat 51–68)';
    return 'Penegasan Tauhid & Penutup (Ayat 69–83)';
  }
  if (category === 'tahlil') {
    if (sequence === 1) return 'Pembukaan & Hadiah Al-Fatihah';
    if (sequence <= 4) return 'Surat & Ayat Pilihan Al-Qur’an';
    if (sequence <= 8) return 'Istighfar & Dzikir Inti Tahlil';
    return 'Shalawat, Tasbih & Penutup Dzikir';
  }
  if (category === 'mc') {
    if (sequence <= 4) return 'Pembukaan & Susunan Acara';
    if (sequence <= 8) return 'Transisi Rangkaian Pembacaan';
    return 'Penutup & Ramah Tamah';
  }
  if (category === 'doa') {
    if (sequence <= 2) return 'Pembuka & Pengiriman Pahala';
    if (sequence <= 4) return 'Doa Khusus Ahli Kubur & Arwah';
    return 'Doa Keselamatan & Penutup Majelis';
  }
  return 'Bait Shalawat';
}

export function splitKaraokeWords(text: string | null | undefined): string[] {
  if (!text) return [];
  return text.trim().split(/\s+/).filter(Boolean);
}

/**
 * Estimates reasonable recitation duration in milliseconds when MP3 metadata isn't fixed yet.
 */
export function estimateTrackDurationMs(item: RecitationTrackItem, rate: number): number {
  const arabicWords = splitKaraokeWords(item.arabic).length;
  const latinWords = splitKaraokeWords(item.latin).length;
  const wordCount = Math.max(arabicWords, Math.round(latinWords * 0.85), 6);
  const safeRate = Math.max(0.5, Math.min(2, rate));
  return Math.max(2800, Math.round((wordCount * 460) / safeRate));
}

export function applyAudioPlaybackRate(
  audioEl: HTMLAudioElement | null | undefined,
  rate: number
): number {
  const safeRate = Number.isFinite(rate)
    ? Math.max(0.5, Math.min(2, Number(rate.toFixed(2))))
    : 1;
  if (!audioEl) return safeRate;
  try {
    const pitchedAudio = audioEl as HTMLAudioElement & {
      preservesPitch?: boolean;
      webkitPreservesPitch?: boolean;
      mozPreservesPitch?: boolean;
    };
    pitchedAudio.preservesPitch = true;
    pitchedAudio.webkitPreservesPitch = true;
    pitchedAudio.mozPreservesPitch = true;
    if (audioEl.defaultPlaybackRate !== safeRate) {
      audioEl.defaultPlaybackRate = safeRate;
    }
    if (audioEl.playbackRate !== safeRate) {
      audioEl.playbackRate = safeRate;
    }
  } catch {
    // Ignore playbackRate / preservesPitch restriction
  }
  return safeRate;
}

export function stopAllAudioPlayback(audioEl: HTMLAudioElement | null): void {
  if (audioEl) {
    try {
      audioEl.onplay = null;
      audioEl.onended = null;
      audioEl.onerror = null;
      audioEl.pause();
      audioEl.removeAttribute('src');
      audioEl.load();
    } catch {
      // Ignore cleanup failures
    }
  }
}

export function getQariSpeechProfile(qariId?: string | null): { pitch: number; rateBias: number } {
  const opt = getQariOption(qariId);
  return {
    pitch: opt.speechPitch ?? 1.0,
    rateBias: opt.speechRateBias ?? 1.0,
  };
}

export interface GlobalAudioControlHandlers {
  onTogglePause?: () => void;
  onStop?: () => void;
  onJumpToPlayer?: () => void;
  onStartIdlePlay?: () => void;
  onRetryAudio?: () => void;
  onClearError?: () => void;
}

export interface GlobalPlaybackSnapshot {
  active: boolean;
  hasActiveAudio: boolean;
  isPlaying: boolean;
  isPaused: boolean;
  isDismissed: boolean;
  pillExpanded: boolean;
  source: 'quran' | 'reader';
  title: string;
  subtitle: string;
  qariName: string;
  progressRatio: number;
  elapsedSec?: number;
  durationSec?: number;
  errorMessage?: string | null;
  routeTarget: string;
}

const INITIAL_GLOBAL_PLAYBACK: GlobalPlaybackSnapshot = {
  active: false,
  hasActiveAudio: false,
  isPlaying: false,
  isPaused: false,
  isDismissed: false,
  pillExpanded: false,
  source: 'reader',
  title: '',
  subtitle: '',
  qariName: '',
  progressRatio: 0,
  elapsedSec: 0,
  durationSec: 0,
  errorMessage: null,
  routeTarget: 'bacaan',
};

let globalPlaybackSnapshot: GlobalPlaybackSnapshot = { ...INITIAL_GLOBAL_PLAYBACK };
let globalAudioControls: GlobalAudioControlHandlers = {};
const globalPlaybackListeners = new Set<(snap: GlobalPlaybackSnapshot) => void>();

function notifyGlobalPlaybackListeners(): void {
  for (const listener of globalPlaybackListeners) {
    try {
      listener(globalPlaybackSnapshot);
    } catch {
      // Ignore subscriber error
    }
  }
}

export function getGlobalPlaybackSnapshot(): GlobalPlaybackSnapshot {
  return globalPlaybackSnapshot;
}

export function subscribeGlobalPlayback(
  listener: (snap: GlobalPlaybackSnapshot) => void
): () => void {
  globalPlaybackListeners.add(listener);
  return () => {
    globalPlaybackListeners.delete(listener);
  };
}

export function updateGlobalPlaybackSnapshot(
  patch: Partial<GlobalPlaybackSnapshot>,
  controls?: GlobalAudioControlHandlers
): void {
  if (controls) {
    globalAudioControls = { ...globalAudioControls, ...controls };
  }
  const hasActivePatch =
    patch.hasActiveAudio !== undefined ? patch.hasActiveAudio : patch.active;
  const next: GlobalPlaybackSnapshot = {
    ...globalPlaybackSnapshot,
    ...patch,
    ...(hasActivePatch !== undefined ? { hasActiveAudio: hasActivePatch } : {}),
  };
  if (patch.isPlaying === true || patch.pillExpanded === true) {
    next.isDismissed = false;
  }
  const changed =
    next.active !== globalPlaybackSnapshot.active ||
    next.hasActiveAudio !== globalPlaybackSnapshot.hasActiveAudio ||
    next.isPlaying !== globalPlaybackSnapshot.isPlaying ||
    next.isPaused !== globalPlaybackSnapshot.isPaused ||
    next.isDismissed !== globalPlaybackSnapshot.isDismissed ||
    next.pillExpanded !== globalPlaybackSnapshot.pillExpanded ||
    next.source !== globalPlaybackSnapshot.source ||
    next.title !== globalPlaybackSnapshot.title ||
    next.subtitle !== globalPlaybackSnapshot.subtitle ||
    next.qariName !== globalPlaybackSnapshot.qariName ||
    next.errorMessage !== globalPlaybackSnapshot.errorMessage ||
    Math.abs(next.progressRatio - globalPlaybackSnapshot.progressRatio) >= 0.008 ||
    Math.floor(next.elapsedSec ?? 0) !== Math.floor(globalPlaybackSnapshot.elapsedSec ?? 0) ||
    Math.floor(next.durationSec ?? 0) !== Math.floor(globalPlaybackSnapshot.durationSec ?? 0) ||
    next.routeTarget !== globalPlaybackSnapshot.routeTarget;
  globalPlaybackSnapshot = next;
  if (changed) {
    notifyGlobalPlaybackListeners();
  }
}

export function registerIdleAudioContext(
  ctx: { source: 'quran' | 'reader'; title: string; routeTarget: string; qariName?: string },
  controls: Pick<GlobalAudioControlHandlers, 'onStartIdlePlay' | 'onJumpToPlayer' | 'onRetryAudio' | 'onClearError'>
): void {
  globalAudioControls = {
    ...globalAudioControls,
    onStartIdlePlay: controls.onStartIdlePlay,
    onJumpToPlayer: controls.onJumpToPlayer ?? globalAudioControls.onJumpToPlayer,
    onRetryAudio: controls.onRetryAudio ?? globalAudioControls.onRetryAudio,
    onClearError: controls.onClearError ?? globalAudioControls.onClearError,
  };
  if (!globalPlaybackSnapshot.active) {
    const next: GlobalPlaybackSnapshot = {
      ...globalPlaybackSnapshot,
      source: ctx.source,
      title: ctx.title,
      qariName: ctx.qariName ?? globalPlaybackSnapshot.qariName,
      routeTarget: ctx.routeTarget,
    };
    if (
      next.source !== globalPlaybackSnapshot.source ||
      next.title !== globalPlaybackSnapshot.title ||
      next.routeTarget !== globalPlaybackSnapshot.routeTarget ||
      next.qariName !== globalPlaybackSnapshot.qariName
    ) {
      globalPlaybackSnapshot = next;
      notifyGlobalPlaybackListeners();
    }
  }
}

export function resetGlobalPlaybackDismiss(): void {
  if (!globalPlaybackSnapshot.isDismissed) return;
  globalPlaybackSnapshot = {
    ...globalPlaybackSnapshot,
    isDismissed: false,
  };
  notifyGlobalPlaybackListeners();
}

export function setGlobalPillExpanded(expanded: boolean): void {
  const nextDismissed = expanded ? false : globalPlaybackSnapshot.isDismissed;
  if (
    globalPlaybackSnapshot.pillExpanded === expanded &&
    globalPlaybackSnapshot.isDismissed === nextDismissed
  ) {
    return;
  }
  globalPlaybackSnapshot = {
    ...globalPlaybackSnapshot,
    pillExpanded: expanded,
    isDismissed: nextDismissed,
  };
  notifyGlobalPlaybackListeners();
}

export function clearGlobalPlayback(
  source?: 'quran' | 'reader',
  options?: { preserveDismissed?: boolean; preserveError?: boolean; preserveIdleHandlers?: boolean }
): void {
  if (source && globalPlaybackSnapshot.active && globalPlaybackSnapshot.source !== source) {
    return;
  }
  const preserveIdle = Boolean(options?.preserveIdleHandlers);
  globalAudioControls = preserveIdle
    ? {
        onStartIdlePlay: globalAudioControls.onStartIdlePlay,
        onJumpToPlayer: globalAudioControls.onJumpToPlayer,
        onRetryAudio: globalAudioControls.onRetryAudio,
        onClearError: globalAudioControls.onClearError,
      }
    : {};
  const nextDismissed = options?.preserveDismissed
    ? globalPlaybackSnapshot.isDismissed
    : false;
  const nextError = options?.preserveError
    ? globalPlaybackSnapshot.errorMessage
    : null;
  if (
    !globalPlaybackSnapshot.active &&
    !globalPlaybackSnapshot.hasActiveAudio &&
    !globalPlaybackSnapshot.isPlaying &&
    !globalPlaybackSnapshot.pillExpanded &&
    globalPlaybackSnapshot.isDismissed === nextDismissed &&
    globalPlaybackSnapshot.errorMessage === nextError
  ) {
    return;
  }
  globalPlaybackSnapshot = {
    ...INITIAL_GLOBAL_PLAYBACK,
    source: globalPlaybackSnapshot.source,
    routeTarget: globalPlaybackSnapshot.routeTarget,
    isDismissed: nextDismissed,
    errorMessage: nextError,
  };
  notifyGlobalPlaybackListeners();
}

/**
 * Dismisses and stops active audio immediately across ALL pages (`isDismissed = true`).
 */
export function dismissGlobalPlayback(): void {
  const stopFn = globalAudioControls.onStop;
  globalPlaybackSnapshot = {
    ...globalPlaybackSnapshot,
    active: false,
    hasActiveAudio: false,
    isPlaying: false,
    isPaused: false,
    isDismissed: true,
    pillExpanded: false,
    progressRatio: 0,
    elapsedSec: 0,
    durationSec: 0,
    errorMessage: null,
  };
  notifyGlobalPlaybackListeners();
  stopFn?.();
}

export function triggerGlobalPlaybackToggle(): void {
  if (globalPlaybackSnapshot.hasActiveAudio && globalAudioControls.onTogglePause) {
    globalAudioControls.onTogglePause();
    return;
  }
  if (globalAudioControls.onStartIdlePlay) {
    globalPlaybackSnapshot = {
      ...globalPlaybackSnapshot,
      isDismissed: false,
      pillExpanded: true,
    };
    notifyGlobalPlaybackListeners();
    globalAudioControls.onStartIdlePlay();
  }
}

export function triggerGlobalIdlePlay(): void {
  globalPlaybackSnapshot = {
    ...globalPlaybackSnapshot,
    isDismissed: false,
    pillExpanded: true,
    errorMessage: null,
  };
  notifyGlobalPlaybackListeners();
  globalAudioControls.onStartIdlePlay?.();
}

export function triggerGlobalPlaybackStop(): void {
  dismissGlobalPlayback();
}

export function triggerGlobalPlaybackJump(): void {
  globalAudioControls.onJumpToPlayer?.();
}

export function triggerGlobalRetryAudio(): void {
  globalPlaybackSnapshot = {
    ...globalPlaybackSnapshot,
    isDismissed: false,
    errorMessage: null,
  };
  notifyGlobalPlaybackListeners();
  globalAudioControls.onRetryAudio?.();
}

export function triggerGlobalClearError(): void {
  globalPlaybackSnapshot = {
    ...globalPlaybackSnapshot,
    errorMessage: null,
  };
  notifyGlobalPlaybackListeners();
  globalAudioControls.onClearError?.();
}
