import type { AppLanguageCode } from '../data/languages';

export const HIJRI_MONTH_NAMES_ID = [
  'Muharram',
  'Shafar',
  'Rabiul Awal',
  'Rabiul Akhir',
  'Jumadil Awal',
  'Jumadil Akhir',
  'Rajab',
  'Sya’ban',
  'Ramadhan',
  'Syawal',
  'Dzulqa’dah',
  'Dzulhijjah',
] as const;

export const HIJRI_MONTH_NAMES_EN = [
  'Muharram',
  'Safar',
  'Rabi al-Awwal',
  'Rabi al-Thani',
  'Jumada al-Awwal',
  'Jumada al-Thani',
  'Rajab',
  'Sha’ban',
  'Ramadhan',
  'Shawwal',
  'Dhu al-Qi’dah',
  'Dhu al-Hijjah',
] as const;

export const HIJRI_MONTH_NAMES_MS = [
  'Muharam',
  'Safar',
  'Rabiulawal',
  'Rabiulakhir',
  'Jamadilawal',
  'Jamadilakhir',
  'Rejab',
  'Syaaban',
  'Ramadan',
  'Syawal',
  'Zulkaedah',
  'Zulhijjah',
] as const;

export function getHijriMonthNames(language: AppLanguageCode = 'ID'): readonly string[] {
  if (language === 'EN') return HIJRI_MONTH_NAMES_EN;
  if (language === 'MS') return HIJRI_MONTH_NAMES_MS;
  return HIJRI_MONTH_NAMES_ID;
}

export interface HijriDateInfo {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
  monthName: string;
}

/**
 * Exact Umm al-Qura 12-bit month-length bitmasks for Hijri years 1356 H – 1500 H
 * (covering ~1937-03-14 CE through ~2077-11-16 CE).
 * Bit (m - 1) === 1 indicates month m has 30 days; 0 indicates 29 days.
 * Synchronized with official Kemenag / Umm al-Qura / al-habib.info calendar tables:
 * e.g. 2026-12-01 -> 21 Jumadil Akhir 1448 H, 2026-12-10 -> 1 Rajab 1448 H.
 */
const UMMALQURA_START_YEAR = 1356;
const UMMALQURA_EPOCH_UTC_DAY = -11981; // 1937-03-14 UTC = 1 Muharram 1356 H
const UMMALQURA_MONTH_MASKS = [
  0xeaa, 0xe94, 0xd2a, 0xc56, 0x4ae, 0xa6d, 0x56a, 0xd55, 0xd4a, 0xa93, 0x52b, 0xa5b, 0x53a, 0x6b5,
  0xea9, 0xd52, 0xd29, 0xa55, 0x4ad, 0x56d, 0xaea, 0x6e4, 0xed1, 0xda2, 0xaaa, 0x95a, 0x2da, 0x5b9,
  0xbb2, 0x764, 0x6c9, 0x555, 0x2ab, 0x4db, 0xaba, 0x5b4, 0xda9, 0xd52, 0xaa5, 0x92d, 0x26d, 0x8ed,
  0x2da, 0xad5, 0xaa5, 0xa4b, 0x497, 0x937, 0x2b6, 0x975, 0xd69, 0xd52, 0xc95, 0x92b, 0x25b, 0x4db,
  0x9d5, 0x5d2, 0xda5, 0xd4a, 0xa95, 0x54d, 0xaad, 0x3aa, 0xbd2, 0xbc4, 0xb89, 0xa95, 0x52d, 0x5ad,
  0xb6a, 0x6d4, 0xdc9, 0xd92, 0xaa6, 0x956, 0x2ae, 0x56d, 0x36a, 0xb55, 0xaaa, 0x94d, 0x49d, 0x95d,
  0x2ba, 0x5b5, 0x5aa, 0xd55, 0xa9a, 0x92e, 0x26e, 0x55d, 0xada, 0x6d4, 0x6a5, 0xb27, 0xa4d, 0x4ad,
  0x56d, 0xb5a, 0x754, 0xf49, 0xe92, 0xd26, 0xa56, 0x356, 0x6b5, 0xbaa, 0xb92, 0xb25, 0x68b, 0xa9b,
  0x55a, 0xada, 0x5b4, 0xda9, 0xb52, 0xa9a, 0x536, 0x276, 0x575, 0xaf2, 0x6d4, 0x6a9, 0x555, 0x2ad,
  0x4bd, 0x9ba, 0x574, 0xb69, 0xb52, 0xa95, 0x52d, 0xa5d, 0x4da, 0xad9, 0x6b2, 0xe95, 0xe2a, 0xc96,
  0x92e, 0xaad, 0x56a, 0xd65, 0xd4a,
] as const;
const UMMALQURA_END_YEAR = UMMALQURA_START_YEAR + UMMALQURA_MONTH_MASKS.length - 1;

// Precompute cumulative day offsets from UMMALQURA_EPOCH_UTC_DAY for each Hijri year start
const YEAR_START_OFFSETS: number[] = [];
(() => {
  let acc = 0;
  for (let i = 0; i < UMMALQURA_MONTH_MASKS.length; i++) {
    YEAR_START_OFFSETS.push(acc);
    const mask = UMMALQURA_MONTH_MASKS[i];
    let daysInYear = 0;
    for (let m = 0; m < 12; m++) {
      daysInYear += (mask & (1 << m)) !== 0 ? 30 : 29;
    }
    acc += daysInYear;
  }
  YEAR_START_OFFSETS.push(acc); // End boundary sentinel
})();

const MS_PER_DAY = 86_400_000;

function toUtcDayNumber(year: number, month1Based: number, day: number): number {
  return Math.floor(Date.UTC(year, month1Based - 1, day) / MS_PER_DAY);
}

function gregorianPartsToJd(y: number, m: number, d: number): number {
  let yy = y;
  let mm = m;
  if (mm <= 2) {
    yy -= 1;
    mm += 12;
  }
  const a = Math.floor(yy / 100);
  const b = 2 - a + Math.floor(a / 4);
  return Math.floor(365.25 * (yy + 4716)) + Math.floor(30.6001 * (mm + 1)) + d + b - 1524;
}

function jdToGregorianDate(jd: number): Date {
  const z = jd;
  const alpha = Math.floor((z - 1867216.25) / 36524.25);
  const a = z + 1 + alpha - Math.floor(alpha / 4);
  const b = a + 1524;
  const c = Math.floor((b - 122.1) / 365.25);
  const d = Math.floor(365.25 * c);
  const e = Math.floor((b - d) / 30.6001);
  const day = b - d - Math.floor(30.6001 * e);
  const month = e < 14 ? e - 1 : e - 13;
  const year = month > 2 ? c - 4716 : c - 4715;
  return new Date(year, month - 1, day);
}

function tabularIsHijriLeapYear(hYear: number): boolean {
  return (11 * hYear + 14) % 30 < 11;
}

export function getHijriMonthLength(
  hYear: number,
  hMonth: number,
  method: HijriMethod = DEFAULT_HIJRI_METHOD
): number {
  const m = Math.min(12, Math.max(1, Math.trunc(hMonth)));
  const y = Math.trunc(hYear);
  if (normalizeHijriMethod(method) === 'nu') {
    // Panjang bulan NU mengikuti jarak awal bulan ini ke awal bulan berikut
    // menurut ikhbar/perkiraan, mis. Sya'ban 1448 H NU 29 hari.
    const start = resolveGregorianFromHijri(y, m, 1, { method: 'nu' });
    const next =
      m === 12
        ? resolveGregorianFromHijri(y + 1, 1, 1, { method: 'nu' })
        : resolveGregorianFromHijri(y, m + 1, 1, { method: 'nu' });
    return Math.round(
      (Date.UTC(next.getFullYear(), next.getMonth(), next.getDate()) -
        Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) /
        MS_PER_DAY
    );
  }
  if (y >= UMMALQURA_START_YEAR && y <= UMMALQURA_END_YEAR) {
    const mask = UMMALQURA_MONTH_MASKS[y - UMMALQURA_START_YEAR];
    return (mask & (1 << (m - 1))) !== 0 ? 30 : 29;
  }
  if (m === 12) return tabularIsHijriLeapYear(y) ? 30 : 29;
  return m % 2 === 1 ? 30 : 29;
}

export function gregorianPartsToHijri(
  gregYear: number,
  gregMonth1Based: number,
  gregDay: number,
  language: AppLanguageCode = 'ID'
): HijriDateInfo {
  const monthNames = getHijriMonthNames(language);
  const utcDay = toUtcDayNumber(gregYear, gregMonth1Based, gregDay);
  const relDay = utcDay - UMMALQURA_EPOCH_UTC_DAY;
  const maxRel = YEAR_START_OFFSETS[YEAR_START_OFFSETS.length - 1];

  if (relDay >= 0 && relDay < maxRel) {
    // Binary search for Hijri year
    let lo = 0;
    let hi = UMMALQURA_MONTH_MASKS.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (YEAR_START_OFFSETS[mid] <= relDay) lo = mid;
      else hi = mid - 1;
    }
    const year = UMMALQURA_START_YEAR + lo;
    let remainingDays = relDay - YEAR_START_OFFSETS[lo];
    const mask = UMMALQURA_MONTH_MASKS[lo];
    let month = 1;
    while (month <= 12) {
      const mLen = (mask & (1 << (month - 1))) !== 0 ? 30 : 29;
      if (remainingDays < mLen) {
        return {
          year,
          month,
          day: remainingDays + 1,
          monthName: monthNames[month - 1] ?? `Bulan ${month}`,
        };
      }
      remainingDays -= mLen;
      month += 1;
    }
  }

  // Tabular fallback outside 1356..1500 H
  const jd = gregorianPartsToJd(gregYear, gregMonth1Based, gregDay);
  const l = jd - 1948440 + 10632;
  const n = Math.floor((l - 1) / 10631);
  const l2 = l - 10631 * n + 354;
  const j =
    Math.floor((10985 - l2) / 5316) * Math.floor((50 * l2) / 17719) +
    Math.floor(l2 / 5670) * Math.floor((43 * l2) / 15238);
  const l3 =
    l2 -
    Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50) -
    Math.floor(j / 16) * Math.floor((15238 * j) / 43) +
    29;
  const month = Math.floor((24 * l3) / 709);
  const day = l3 - Math.floor((709 * month) / 24);
  const year = 30 * n + j - 30;
  return {
    year,
    month,
    day,
    monthName: monthNames[month - 1] ?? `Bulan ${month}`,
  };
}

export function gregorianToHijri(date: Date, language: AppLanguageCode = 'ID'): HijriDateInfo {
  return gregorianPartsToHijri(date.getFullYear(), date.getMonth() + 1, date.getDate(), language);
}

export function hijriToGregorian(hYear: number, hMonth: number, hDay: number): Date {
  const y = Math.trunc(hYear);
  const m = Math.min(12, Math.max(1, Math.trunc(hMonth)));
  const maxDay = getHijriMonthLength(y, m);
  const d = Math.min(maxDay, Math.max(1, Math.trunc(hDay)));

  if (y >= UMMALQURA_START_YEAR && y <= UMMALQURA_END_YEAR) {
    const idx = y - UMMALQURA_START_YEAR;
    const mask = UMMALQURA_MONTH_MASKS[idx];
    let daysOffset = YEAR_START_OFFSETS[idx];
    for (let cm = 1; cm < m; cm++) {
      daysOffset += (mask & (1 << (cm - 1))) !== 0 ? 30 : 29;
    }
    daysOffset += d - 1;
    const targetUtc = new Date((UMMALQURA_EPOCH_UTC_DAY + daysOffset) * MS_PER_DAY);
    return new Date(targetUtc.getUTCFullYear(), targetUtc.getUTCMonth(), targetUtc.getUTCDate());
  }

  const jd =
    Math.floor((11 * y + 3) / 30) +
    354 * y +
    30 * m -
    Math.floor((m - 1) / 2) +
    d +
    1948440 -
    385;
  return jdToGregorianDate(jd);
}

export type HijriMethod = 'kemenag' | 'nu' | 'umm-al-qura';

export const DEFAULT_HIJRI_METHOD: HijriMethod = 'kemenag';

/**
 * Migrasi preferensi lama: mode gabungan 'nu-kemenag' tidak lagi ada karena
 * NU (LF PBNU) dan Kemenag bisa berbeda 1 hari (mis. Rajab 1448 H).
 * Pengguna lama dipindah ke default Kemenag; metode NU dipilih manual.
 */
export function normalizeHijriMethod(value: unknown): HijriMethod {
  if (value === 'nu' || value === 'umm-al-qura' || value === 'kemenag') return value;
  return DEFAULT_HIJRI_METHOD;
}

/**
 * Selisih metode NU (LF PBNU) terhadap basis Kemenag/Umm al-Qura, per bulan
 * Hijriah, dari ikhbar resmi yang sudah diketahui. Nilai -1 berarti tanggal
 * Hijriah NU satu hari lebih awal dari basis pada tanggal Masehi yang sama
 * (awal bulan NU jatuh sehari sesudah Kemenag, mis. istikmal).
 * Bulan yang tidak tercantum belum ada ikhbarnya di aplikasi: metode NU
 * mengikuti Kemenag sebagai perkiraan, BUKAN offset tetap.
 * Rajab 1448 H: ikhbar LF PBNU 1 Rajab = 11 Des 2026 (Kemenag 10 Des 2026).
 * Sya'ban 1448 H: 1 Sya'ban NU = 10 Jan 2027 (Kemenag 9 Jan 2027).
 */
const NU_IKHBAR_OFFSET_DAYS: Readonly<Record<string, number>> = {
  '1448-7': -1,
  '1448-8': -1,
};

export function isNuIkhbarKnown(hYear: number, hMonth: number): boolean {
  return `${Math.trunc(hYear)}-${Math.trunc(hMonth)}` in NU_IKHBAR_OFFSET_DAYS;
}
export type HijriNumeralStyle = 'latin' | 'arabic';

export const JAVANESE_MONTH_NAMES = [
  'Sura',
  'Sapar',
  'Mulud',
  'Bakda Mulud',
  'Jumadilawal',
  'Jumadilakir',
  'Rejeb',
  'Ruwah',
  'Pasa',
  'Sawal',
  'Dulkangidah',
  'Besar',
] as const;

export function getJavaneseMonthName(hijriMonth1Based: number): string {
  const idx = Math.min(11, Math.max(0, Math.trunc(hijriMonth1Based) - 1));
  return JAVANESE_MONTH_NAMES[idx] ?? 'Sura';
}

export function formatJavaneseMonthSpan(
  startHijri: HijriDateInfo,
  endHijri: HijriDateInfo
): string {
  const startWulan = getJavaneseMonthName(startHijri.month);
  const endWulan = getJavaneseMonthName(endHijri.month);
  return startWulan === endWulan ? startWulan : `${startWulan} – ${endWulan}`;
}

const ARABIC_INDIC_DIGITS = ['٠', '١', '٢', '٣', '٤', '٥', '٦', '٧', '٨', '٩'] as const;

export function toArabicIndicDigits(input: number | string): string {
  return String(input).replace(/[0-9]/g, (d) => ARABIC_INDIC_DIGITS[Number(d)] ?? d);
}

export function formatHijriNumber(
  value: number,
  numeralStyle: HijriNumeralStyle = 'latin'
): string {
  return numeralStyle === 'arabic' ? toArabicIndicDigits(value) : String(value);
}

export function getMethodBaseOffsetDays(
  method: HijriMethod,
  hYear?: number,
  hMonth?: number
): number {
  // Kemenag (KHI/SKB) dan Umm al-Qura sama dengan tabel basis (offset 0):
  // 1 Rajab 1448 H = 10 Des 2026, 1 Jan 2027 = 23 Rajab 1448 H.
  // NU mengikuti ikhbar per bulan bila diketahui (Rajab 1448 H: -1, sehingga
  // 1 Jan 2027 = 22 Rajab 1448 H); bulan lain perkiraan mengikuti Kemenag.
  if (method !== 'nu' || hYear === undefined || hMonth === undefined) return 0;
  return NU_IKHBAR_OFFSET_DAYS[`${Math.trunc(hYear)}-${Math.trunc(hMonth)}`] ?? 0;
}

export function resolveHijriDate(
  date: Date,
  options: {
    language?: AppLanguageCode;
    method?: HijriMethod;
    adjustmentDays?: number;
  } = {}
): HijriDateInfo {
  const language = options.language ?? 'ID';
  const method = normalizeHijriMethod(options.method ?? DEFAULT_HIJRI_METHOD);
  const adj = Math.max(-2, Math.min(2, Math.trunc(options.adjustmentDays ?? 0)));
  const base = gregorianToHijri(date, language);
  const totalOffset = getMethodBaseOffsetDays(method, base.year, base.month) + adj;
  const shifted = new Date(date.getFullYear(), date.getMonth(), date.getDate() + totalOffset);
  return gregorianToHijri(shifted, language);
}

export function resolveGregorianFromHijri(
  hYear: number,
  hMonth: number,
  hDay: number,
  options: { method?: HijriMethod; adjustmentDays?: number } = {}
): Date {
  const method = normalizeHijriMethod(options.method ?? DEFAULT_HIJRI_METHOD);
  const adj = Math.max(-2, Math.min(2, Math.trunc(options.adjustmentDays ?? 0)));
  const totalOffset = getMethodBaseOffsetDays(method, hYear, hMonth) + adj;
  const base = hijriToGregorian(hYear, hMonth, hDay);
  return new Date(base.getFullYear(), base.getMonth(), base.getDate() - totalOffset);
}

export interface IndonesianNationalHoliday {
  month: number; // 1..12
  day: number; // 1..31
  titleId: string;
  titleEn: string;
  descId: string;
  descEn: string;
  isJointLeave?: boolean;
}

const FIXED_ID_HOLIDAYS: readonly IndonesianNationalHoliday[] = [
  {
    month: 1,
    day: 1,
    titleId: 'Tahun Baru Masehi',
    titleEn: "New Year's Day",
    descId: 'Hari libur nasional Republik Indonesia.',
    descEn: 'Indonesian national public holiday.',
  },
  {
    month: 5,
    day: 1,
    titleId: 'Hari Buruh Internasional',
    titleEn: 'International Labor Day',
    descId: 'Hari libur nasional.',
    descEn: 'National public holiday.',
  },
  {
    month: 6,
    day: 1,
    titleId: 'Hari Lahir Pancasila',
    titleEn: 'Pancasila Day',
    descId: 'Peringatan lahirnya Pancasila sebagai dasar negara.',
    descEn: 'Commemoration of the birth of Pancasila.',
  },
  {
    month: 8,
    day: 17,
    titleId: 'Hari Kemerdekaan RI',
    titleEn: 'Indonesia Independence Day',
    descId: 'Hari Ulang Tahun Kemerdekaan Republik Indonesia.',
    descEn: 'Independence Day of the Republic of Indonesia.',
  },
  {
    month: 12,
    day: 24,
    titleId: 'Cuti Bersama Natal',
    titleEn: 'Christmas Collective Leave',
    descId: 'Hari cuti bersama nasional menjelang Natal.',
    descEn: 'National collective leave day ahead of Christmas.',
    isJointLeave: true,
  },
  {
    month: 12,
    day: 25,
    titleId: 'Kelahiran Yesus Kristus (Natal)',
    titleEn: 'Christmas Day',
    descId: 'Hari libur nasional.',
    descEn: 'National public holiday.',
  },
];

export function getIndonesianNationalHolidayForDate(date: Date): IndonesianNationalHoliday | null {
  const m = date.getMonth() + 1;
  const d = date.getDate();
  return FIXED_ID_HOLIDAYS.find((h) => h.month === m && h.day === d) ?? null;
}

