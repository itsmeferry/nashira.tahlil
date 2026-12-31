import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  ChevronLeft,
  ChevronRight,
  Minus,
  Moon,
  MoonStar,
  Plus,
  SlidersHorizontal,
} from 'lucide-react';
import type { AppLanguageCode } from '../../data/languages';
import { SlidingSegmentedPill } from '../../components/ui/SlidingSegmentedPill';
import { CleanSelectDropdown } from '../../components/ui/CleanSelectDropdown';
import {
  adjustQadhaDebt,
  loadKhatamFastingState,
  toggleDailyFast,
  type FastKind,
  type KhatamFastingState,
} from '../../services/dailyIbadahService';
import {
  HIJRI_MONTH_NAMES_ID,
  HIJRI_MONTH_NAMES_EN,
  HIJRI_MONTH_NAMES_MS,
  formatHijriNumber,
  formatJavaneseMonthSpan,
  getHijriMonthNames,
  getHijriMonthLength,
  getIndonesianNationalHolidayForDate,
  gregorianToHijri,
  gregorianPartsToHijri,
  hijriToGregorian,
  isNuIkhbarKnown,
  normalizeHijriMethod,
  resolveGregorianFromHijri,
  resolveHijriDate,
  type HijriDateInfo,
  type HijriMethod,
  type HijriNumeralStyle,
} from '../../services/hijriCalendarService';

export {
  HIJRI_MONTH_NAMES_ID,
  HIJRI_MONTH_NAMES_EN,
  HIJRI_MONTH_NAMES_MS,
  getHijriMonthNames,
  getHijriMonthLength,
  gregorianToHijri,
  gregorianPartsToHijri,
  hijriToGregorian,
  type HijriDateInfo,
};

export const PASARAN_JAWA = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'] as const;
export type PasaranJawa = (typeof PASARAN_JAWA)[number];

/**
 * 1970-01-01 adalah hari Kamis Wage (indeks Pasaran = 3).
 */
export function getPasaranJawa(date: Date): PasaranJawa {
  const utcDays = Math.floor(
    Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000
  );
  const idx = (((utcDays + 3) % 5) + 5) % 5;
  return PASARAN_JAWA[idx];
}

const HARI_JAWA_NEPTU: ReadonlyArray<{ hari: string; neptu: number }> = [
  { hari: 'Minggu', neptu: 5 },
  { hari: 'Senin', neptu: 4 },
  { hari: 'Selasa', neptu: 3 },
  { hari: 'Rabu', neptu: 7 },
  { hari: 'Kamis', neptu: 8 },
  { hari: 'Jumat', neptu: 6 },
  { hari: 'Sabtu', neptu: 9 },
];

const PASARAN_NEPTU_MAP: Record<PasaranJawa, number> = {
  Legi: 5,
  Pahing: 9,
  Pon: 7,
  Wage: 4,
  Kliwon: 8,
};

export interface WetonJawaInfo {
  hari: string;
  pasaran: PasaranJawa;
  neptuHari: number;
  neptuPasaran: number;
  neptu: number;
}

export function calculateWetonNeptu(date: Date): WetonJawaInfo {
  const dayInfo = HARI_JAWA_NEPTU[date.getDay()] ?? HARI_JAWA_NEPTU[0];
  const pasaran = getPasaranJawa(date);
  const neptuPasaran = PASARAN_NEPTU_MAP[pasaran];
  return {
    hari: dayInfo.hari,
    pasaran,
    neptuHari: dayInfo.neptu,
    neptuPasaran,
    neptu: dayInfo.neptu + neptuPasaran,
  };
}

export interface CalendarMomentInfo {
  title: string;
  kind: 'islam' | 'nu' | 'nasional' | 'puasa' | 'ayyamul-bidh';
  description: string;
}

export function getMomentsForDate(
  date: Date,
  hijri: HijriDateInfo,
  language: AppLanguageCode = 'ID'
): CalendarMomentInfo[] {
  const isEn = language === 'EN';
  const list: CalendarMomentInfo[] = [];
  const gm = date.getMonth() + 1;
  const gd = date.getDate();
  const dow = date.getDay(); // 0 Min, 1 Sen, 4 Kam

  // Momen Besar Islam & Momen NU berdasarkan Hijriah
  if (hijri.month === 1 && hijri.day === 1) {
    list.push({
      title: isEn ? '1 Muharram · Islamic New Year' : '1 Muharram · Tahun Baru Islam',
      kind: 'islam',
      description: isEn
        ? 'Reflect and recite prayers for the beginning of the new Hijri year.'
        : 'Membaca doa awal & akhir tahun serta meneladani semangat hijrah.',
    });
  }
  if (hijri.month === 1 && hijri.day === 9) {
    list.push({
      title: isEn ? "Tasu'a Fast (9 Muharram)" : 'Puasa Tasu’a (9 Muharram)',
      kind: 'puasa',
      description: isEn
        ? 'Recommended Sunnah fast before the Day of Ashura.'
        : 'Puasa sunnah sebelum hari Asyura.',
    });
  }
  if (hijri.month === 1 && hijri.day === 10) {
    list.push({
      title: isEn ? 'Day of Ashura (10 Muharram)' : 'Hari Asyura (10 Muharram)',
      kind: 'puasa',
      description: isEn
        ? 'Ashura Sunnah fast and caring for orphans.'
        : 'Puasa Asyura (menghapus dosa setahun yang lalu) & menyantuni anak yatim.',
    });
  }
  if (hijri.month === 3 && hijri.day === 12) {
    list.push({
      title: isEn
        ? 'Mawlid al-Nabi (12 Rabi al-Awwal)'
        : 'Maulid Nabi Muhammad SAW (12 Rabiul Awal)',
      kind: 'islam',
      description: isEn
        ? 'Birth of Prophet Muhammad SAW, celebrated with shalawat.'
        : 'Hari lahir Baginda Nabi Muhammad SAW, dihidupkan dengan pembacaan Maulid & shalawat.',
    });
  }
  if (hijri.month === 7 && hijri.day === 1) {
    list.push({
      title: isEn ? `Start of ${hijri.monthName} ${hijri.year} H` : `Awal Bulan ${hijri.monthName} ${hijri.year} H`,
      kind: 'islam',
      description: isEn
        ? 'First day of the sacred month of Rajab.'
        : 'Awal bulan haram Rajab; dianjurkan memperbanyak istighfar & amal shalih.',
    });
  }
  if (hijri.month === 7 && hijri.day === 16) {
    list.push({
      title: isEn ? 'NU Anniversary (16 Rajab)' : 'Harlah Nahdlatul Ulama (16 Rajab Hijriah)',
      kind: 'nu',
      description: isEn
        ? 'Founding anniversary of Jam’iyyah Nahdlatul Ulama (16 Rajab 1344 H).'
        : 'Hari lahir Jam’iyyah Nahdlatul Ulama (16 Rajab 1344 H).',
    });
  }
  if (hijri.month === 7 && hijri.day === 27) {
    list.push({
      title: isEn ? "Isra' Mi'raj of Prophet Muhammad SAW" : 'Isra Mi’raj Nabi Muhammad SAW',
      kind: 'islam',
      description: isEn
        ? 'Night Journey and gift of the five daily prayers.'
        : 'Peristiwa turunnya perintah shalat lima waktu.',
    });
  }
  if (hijri.month === 8 && hijri.day === 15) {
    list.push({
      title: isEn ? "Nisfu Sha'ban (15 Sha'ban)" : 'Nisfu Sya’ban (15 Sya’ban)',
      kind: 'nu',
      description: isEn
        ? 'Night of mercy; tradition of Surah Yasin 3x and sincere du’a.'
        : 'Malam pengampunan; tradisi membaca Surah Yasin 3× & doa memohon keberkahan umur.',
    });
  }
  if (hijri.month === 9 && hijri.day === 1) {
    list.push({
      title: isEn ? '1 Ramadhan · Start of Fasting' : '1 Ramadhan · Awal Puasa Wajib',
      kind: 'islam',
      description: isEn
        ? 'First day of obligatory Ramadhan fasting and Tarawih.'
        : 'Hari pertama puasa Ramadhan dan shalat Tarawih berjamaah.',
    });
  }
  if (hijri.month === 9 && hijri.day === 17) {
    list.push({
      title: isEn ? "Nuzulul Qur'an (17 Ramadhan)" : 'Nuzulul Qur’an (17 Ramadhan)',
      kind: 'islam',
      description: isEn
        ? 'Commemoration of the first revelation of the Holy Qur’an.'
        : 'Peringatan turunnya wahyu pertama Al-Qur’an.',
    });
  }
  if (hijri.month === 10 && hijri.day === 1) {
    list.push({
      title: isEn ? 'Eid al-Fitr (1 Shawwal)' : 'Hari Raya Idul Fitri (1 Syawal)',
      kind: 'islam',
      description: isEn
        ? 'Day of celebration after Ramadhan.'
        : 'Hari kemenangan umat Islam setelah Ramadhan.',
    });
  }
  if (hijri.month === 10 && hijri.day >= 2 && hijri.day <= 7) {
    list.push({
      title: isEn ? 'Shawwal Sunnah Fast' : 'Puasa Sunnah Syawal',
      kind: 'puasa',
      description: isEn
        ? 'Six recommended days of fasting in Shawwal.'
        : 'Puasa 6 hari di bulan Syawal seperti berpuasa setahun penuh.',
    });
  }
  if (hijri.month === 12 && hijri.day === 8) {
    list.push({
      title: isEn ? 'Tarwiyah Fast (8 Dhu al-Hijjah)' : 'Puasa Tarwiyah (8 Dzulhijjah)',
      kind: 'puasa',
      description: isEn ? 'Sunnah fast ahead of Arafah.' : 'Puasa sunnah menjelang hari Arafah.',
    });
  }
  if (hijri.month === 12 && hijri.day === 9) {
    list.push({
      title: isEn ? 'Arafah Fast (9 Dhu al-Hijjah)' : 'Puasa Arafah (9 Dzulhijjah)',
      kind: 'puasa',
      description: isEn
        ? 'Highly rewarded Sunnah fast for non-pilgrims.'
        : 'Menghapus dosa setahun lalu & setahun akan datang.',
    });
  }
  if (hijri.month === 12 && hijri.day === 10) {
    list.push({
      title: isEn ? 'Eid al-Adha (10 Dhu al-Hijjah)' : 'Hari Raya Idul Adha (10 Dzulhijjah)',
      kind: 'islam',
      description: isEn ? 'Eid prayer and Qurbani sacrifice.' : 'Shalat Id dan penyembelihan hewan kurban.',
    });
  }

  // Ayyamul Bidh (kecuali 13 Dzulhijjah Tasyrik)
  if (hijri.day >= 13 && hijri.day <= 15 && !(hijri.month === 12 && hijri.day === 13)) {
    list.push({
      title: isEn ? 'Ayyamul Bidh Fast' : 'Puasa Sunnah Ayyamul Bidh',
      kind: 'ayyamul-bidh',
      description: isEn
        ? 'Sunnah fast on the 13th, 14th, and 15th of the Hijri month.'
        : 'Puasa sunnah pertengahan bulan Hijriah tanggal 13, 14, dan 15.',
    });
  }

  // Senin-Kamis
  if ((dow === 1 || dow === 4) && hijri.month !== 9 && !(hijri.month === 10 && hijri.day === 1)) {
    list.push({
      title: isEn
        ? dow === 1
          ? 'Monday Sunnah Fast'
          : 'Thursday Sunnah Fast'
        : dow === 1
          ? 'Puasa Sunnah Senin'
          : 'Puasa Sunnah Kamis',
      kind: 'puasa',
      description: isEn
        ? 'Recommended weekly Sunnah fast when deeds are presented.'
        : 'Hari diangkatnya catatan amal manusia; disunnahkan berpuasa.',
    });
  }

  // Hari Libur Nasional / Cuti Bersama Indonesia
  const natHoliday = getIndonesianNationalHolidayForDate(date);
  if (natHoliday) {
    list.push({
      title: isEn ? natHoliday.titleEn : natHoliday.titleId,
      kind: 'nasional',
      description: isEn ? natHoliday.descEn : natHoliday.descId,
    });
  }

  // Momen NU Masehi tetap
  if (gm === 1 && gd === 31) {
    list.push({
      title: isEn ? 'NU Anniversary (31 Jan 1926)' : 'Harlah NU (31 Januari 1926)',
      kind: 'nu',
      description: isEn
        ? 'Gregorian founding anniversary of Nahdlatul Ulama.'
        : 'Peringatan berdirinya Jam’iyyah Nahdlatul Ulama secara kalender Masehi.',
    });
  }
  if (gm === 10 && gd === 22) {
    list.push({
      title: isEn ? 'National Santri Day (22 Oct)' : 'Hari Santri Nasional (22 Oktober)',
      kind: 'nu',
      description: isEn
        ? 'Commemorating the 22 October 1945 Jihad Resolution.'
        : 'Memperingati Resolusi Jihad 22 Oktober 1945 yang dicetuskan KH. Hasyim Asy’ari.',
    });
  }

  return list;
}

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const MONTH_NAMES_EN = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const MONTH_NAMES_MS = [
  'Januari', 'Februari', 'Mac', 'April', 'Mei', 'Jun',
  'Julai', 'Ogos', 'September', 'Oktober', 'November', 'Disember',
];
const DAY_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const DAY_SHORT_EN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_SHORT_MS = ['Ahd', 'Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab'];
const NOTES_STORAGE_KEY = 'nashira.kalender.notes.v1';
const CALENDAR_PREFS_SLOT = 'nashira.kalender.prefs.v1';

interface CalendarPrefs {
  method: HijriMethod;
  numeralStyle: HijriNumeralStyle;
  adjustmentDays: number;
}

const DEFAULT_PREFS: CalendarPrefs = {
  method: 'kemenag',
  numeralStyle: 'latin',
  adjustmentDays: 0,
};

function loadCalendarPrefs(): CalendarPrefs {
  if (typeof window === 'undefined') return DEFAULT_PREFS;
  try {
    const raw = window.localStorage.getItem(CALENDAR_PREFS_SLOT);
    if (!raw) return DEFAULT_PREFS;
    const parsed = JSON.parse(raw) as Partial<CalendarPrefs>;
    return {
      // Preferensi lama 'nu-kemenag' dimigrasi ke default Kemenag.
      method: normalizeHijriMethod(parsed.method),
      numeralStyle: parsed.numeralStyle === 'arabic' ? 'arabic' : 'latin',
      adjustmentDays:
        typeof parsed.adjustmentDays === 'number' && Number.isFinite(parsed.adjustmentDays)
          ? Math.max(-2, Math.min(2, Math.trunc(parsed.adjustmentDays)))
          : 0,
    };
  } catch {
    return DEFAULT_PREFS;
  }
}

function saveCalendarPrefs(prefs: CalendarPrefs): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CALENDAR_PREFS_SLOT, JSON.stringify(prefs));
  } catch {
    // Ignore storage error
  }
}

function loadNotesMap(): Record<string, string> {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(NOTES_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, string>) : {};
  } catch {
    return {};
  }
}

export function formatHijriSpanLabel(
  startHijri: HijriDateInfo,
  endHijri: HijriDateInfo
): string {
  if (startHijri.year === endHijri.year) {
    if (startHijri.month === endHijri.month) {
      return `${startHijri.monthName} ${startHijri.year} H`;
    }
    return `${startHijri.monthName} – ${endHijri.monthName} ${startHijri.year} H`;
  }
  return `${startHijri.monthName} ${startHijri.year} – ${endHijri.monthName} ${endHijri.year} H`;
}

interface KalenderHijriahViewProps {
  language?: AppLanguageCode;
}

export function KalenderHijriahView({ language = 'ID' }: KalenderHijriahViewProps) {
  const isEn = language === 'EN';
  const isMs = language === 'MS';
  const gregorianMonths = isEn ? MONTH_NAMES_EN : isMs ? MONTH_NAMES_MS : MONTH_NAMES_ID;
  const dayShorts = isEn ? DAY_SHORT_EN : isMs ? DAY_SHORT_MS : DAY_SHORT_ID;
  const hijriMonthNames = getHijriMonthNames(language);
  const intlLocale = isEn ? 'en-US' : isMs ? 'ms-MY' : 'id-ID';

  const [today, setToday] = useState(() => new Date());
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [prefs, setPrefs] = useState<CalendarPrefs>(loadCalendarPrefs);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [showNoteEditor, setShowNoteEditor] = useState(false);
  const [notesMap, setNotesMap] = useState<Record<string, string>>(loadNotesMap);
  const [noteDraft, setNoteDraft] = useState('');
  const [fastState, setFastState] = useState<KhatamFastingState>(loadKhatamFastingState);
  const [agendaVersion, setAgendaVersion] = useState(0);

  const updatePrefs = (patch: Partial<CalendarPrefs>) => {
    setPrefs((prev) => {
      const next: CalendarPrefs = {
        ...prev,
        ...patch,
        adjustmentDays: Math.max(
          -2,
          Math.min(2, Math.trunc(patch.adjustmentDays ?? prev.adjustmentDays))
        ),
      };
      saveCalendarPrefs(next);
      return next;
    });
  };

  useEffect(() => {
    const syncFasting = () => setFastState(loadKhatamFastingState());
    const syncAgendas = () => setAgendaVersion((v) => v + 1);
    window.addEventListener('nashira-khatam-fasting-updated', syncFasting);
    window.addEventListener('nashira-community-schedules-updated', syncAgendas);
    window.addEventListener('nashira-selametan-records-updated', syncAgendas);
    window.addEventListener('nashira-selametan-reminders-updated', syncAgendas);
    return () => {
      window.removeEventListener('nashira-khatam-fasting-updated', syncFasting);
      window.removeEventListener('nashira-community-schedules-updated', syncAgendas);
      window.removeEventListener('nashira-selametan-records-updated', syncAgendas);
      window.removeEventListener('nashira-selametan-reminders-updated', syncAgendas);
    };
  }, []);

  const agendasByDate = useMemo(() => {
    const map: Record<
      string,
      Array<{ id: string; title: string; subtitle: string; kind: 'selametan' | 'majelis' }>
    > = {};
    if (typeof window === 'undefined') return map;
    const seen = new Set<string>();
    try {
      const rawSchedules = window.localStorage.getItem('nashira.community.schedules.v1');
      const parsed = rawSchedules ? (JSON.parse(rawSchedules) as unknown) : [];
      if (Array.isArray(parsed)) {
        for (const item of parsed) {
          if (!item || typeof item !== 'object') continue;
          const s = item as {
            id?: string;
            title?: string;
            dateISO?: string;
            timeLocal?: string;
            location?: string;
            status?: string;
            sourceKind?: string;
          };
          if (!s.dateISO || !s.title || s.status === 'cancelled') continue;
          const dedupeKey = `${s.dateISO}::${s.title}`;
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
          if (!map[s.dateISO]) map[s.dateISO] = [];
          map[s.dateISO].push({
            id: s.id ?? dedupeKey,
            title: s.title,
            subtitle: `${s.timeLocal || '18:30'} WIB · ${s.location || 'Majelis'}`,
            kind: s.sourceKind === 'selametan' ? 'selametan' : 'majelis',
          });
        }
      }
    } catch {
      // Ignore parse errors
    }
    try {
      const rawReminders = window.localStorage.getItem('nashira.selametan.h1.reminders.v1');
      const parsedR = rawReminders ? (JSON.parse(rawReminders) as unknown) : [];
      if (Array.isArray(parsedR)) {
        for (const item of parsedR) {
          if (!item || typeof item !== 'object') continue;
          const r = item as {
            id?: string;
            title?: string;
            eventDateISO?: string;
            timeLocal?: string;
            subjectName?: string;
          };
          if (!r.eventDateISO || !r.title) continue;
          const dedupeKey = `${r.eventDateISO}::${r.title}`;
          if (seen.has(dedupeKey)) continue;
          seen.add(dedupeKey);
          if (!map[r.eventDateISO]) map[r.eventDateISO] = [];
          map[r.eventDateISO].push({
            id: r.id ?? dedupeKey,
            title: r.title,
            subtitle: `${r.timeLocal || '18:30'} WIB · ${r.subjectName || 'Keluarga'}`,
            kind: 'selametan',
          });
        }
      }
    } catch {
      // Ignore parse errors
    }
    return map;
  }, [agendaVersion]);

  // Refresh today automatically across midnight or visibility resume
  useEffect(() => {
    const syncToday = () => {
      const now = new Date();
      setToday((prev) =>
        prev.getFullYear() === now.getFullYear() &&
        prev.getMonth() === now.getMonth() &&
        prev.getDate() === now.getDate()
          ? prev
          : now
      );
    };
    const onVis = () => {
      if (document.visibilityState === 'visible') syncToday();
    };
    const now = new Date();
    const nextMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 2);
    const midnightTimer = window.setTimeout(
      syncToday,
      Math.max(1000, nextMidnight.getTime() - now.getTime())
    );
    const interval = window.setInterval(syncToday, 60_000);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearTimeout(midnightTimer);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const hijriOpts = useMemo(
    () => ({
      language,
      method: prefs.method,
      adjustmentDays: prefs.adjustmentDays,
    }),
    [language, prefs.adjustmentDays, prefs.method]
  );

  // Konverter Masehi <-> Hijriah state
  const [convGregorianStr, setConvGregorianStr] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(
      today.getDate()
    ).padStart(2, '0')}`
  );
  const initHijri = useMemo(() => resolveHijriDate(today, hijriOpts), [hijriOpts, today]);
  const [convHYear, setConvHYear] = useState(initHijri.year);
  const [convHMonth, setConvHMonth] = useState(initHijri.month);
  const [convHDay, setConvHDay] = useState(initHijri.day);

  const maxConvHijriDay = useMemo(
    () => getHijriMonthLength(convHYear, convHMonth, prefs.method),
    [convHMonth, convHYear, prefs.method]
  );
  const clampedConvHDay = Math.min(convHDay, maxConvHijriDay);

  useEffect(() => {
    if (convHDay > maxConvHijriDay) {
      setConvHDay(maxConvHijriDay);
    }
  }, [convHDay, maxConvHijriDay]);

  const daysInMonth = useMemo(
    () => new Date(viewYear, viewMonth + 1, 0).getDate(),
    [viewYear, viewMonth]
  );
  const firstWeekday = useMemo(
    () => new Date(viewYear, viewMonth, 1).getDay(),
    [viewYear, viewMonth]
  );

  const startHijri = useMemo(
    () => resolveHijriDate(new Date(viewYear, viewMonth, 1), hijriOpts),
    [hijriOpts, viewMonth, viewYear]
  );
  const endHijri = useMemo(
    () => resolveHijriDate(new Date(viewYear, viewMonth, daysInMonth), hijriOpts),
    [daysInMonth, hijriOpts, viewMonth, viewYear]
  );

  const headerHijriSpan = useMemo(
    () => formatHijriSpanLabel(startHijri, endHijri),
    [endHijri, startHijri]
  );
  const headerJavaneseSpan = useMemo(
    () => formatJavaneseMonthSpan(startHijri, endHijri),
    [endHijri, startHijri]
  );

  const safeSelectedDay = Math.min(selectedDay, daysInMonth);
  const selectedDate = useMemo(
    () => new Date(viewYear, viewMonth, safeSelectedDay),
    [safeSelectedDay, viewMonth, viewYear]
  );
  const selectedHijri = useMemo(
    () => resolveHijriDate(selectedDate, hijriOpts),
    [hijriOpts, selectedDate]
  );
  const selectedWeton = useMemo(() => calculateWetonNeptu(selectedDate), [selectedDate]);
  const selectedMoments = useMemo(
    () => getMomentsForDate(selectedDate, selectedHijri, language),
    [language, selectedDate, selectedHijri]
  );
  const selectedIso = `${selectedDate.getFullYear()}-${String(
    selectedDate.getMonth() + 1
  ).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

  // Collect all notable holidays, Hijri month starts, NU/Islamic moments & agendas in active month
  const monthlyHighlights = useMemo(() => {
    const items: Array<{
      key: string;
      day: number;
      dateLabel: string;
      title: string;
      subtitle: string;
      accent: string;
    }> = [];
    for (let d = 1; d <= daysInMonth; d++) {
      const dObj = new Date(viewYear, viewMonth, d);
      const hObj = resolveHijriDate(dObj, hijriOpts);
      const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      const natHoliday = getIndonesianNationalHolidayForDate(dObj);
      if (natHoliday) {
        items.push({
          key: `nat_${iso}`,
          day: d,
          dateLabel: `${d} ${gregorianMonths[viewMonth]}`,
          title: isEn ? natHoliday.titleEn : natHoliday.titleId,
          subtitle: isEn ? natHoliday.descEn : natHoliday.descId,
          accent: '#DC2626',
        });
      }
      if (hObj.day === 1) {
        items.push({
          key: `hijri_${iso}`,
          day: d,
          dateLabel: `${d} ${gregorianMonths[viewMonth]}`,
          title: isEn
            ? `1 ${hObj.monthName} ${hObj.year} H`
            : `1 ${hObj.monthName} ${hObj.year} H (Awal Bulan)`,
          subtitle: isEn
            ? `First day of ${hObj.monthName} (${methodLabel(prefs.method, isEn)})`
            : `Pergantian bulan Hijriah (${methodLabel(prefs.method, isEn)})`,
          accent: 'var(--nashira-primary)',
        });
      }
      const dateMoments = getMomentsForDate(dObj, hObj, language);
      for (const m of dateMoments) {
        if (m.kind === 'nu' || (m.kind === 'islam' && hObj.day !== 1)) {
          items.push({
            key: `m_${iso}_${m.title}`,
            day: d,
            dateLabel: `${d} ${gregorianMonths[viewMonth]}`,
            title: m.title,
            subtitle: m.description,
            accent: '#D97706',
          });
        }
      }
      for (const ag of agendasByDate[iso] ?? []) {
        items.push({
          key: `ag_${ag.id}`,
          day: d,
          dateLabel: `${d} ${gregorianMonths[viewMonth]}`,
          title: ag.title,
          subtitle: ag.subtitle,
          accent: '#10B981',
        });
      }
    }
    return items.sort((a, b) => a.day - b.day);
  }, [agendasByDate, daysInMonth, gregorianMonths, hijriOpts, isEn, language, prefs.method, viewMonth, viewYear]);

  const convHijriResult = useMemo(() => {
    const parsed = new Date(`${convGregorianStr}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return null;
    return {
      hijri: resolveHijriDate(parsed, hijriOpts),
      weton: calculateWetonNeptu(parsed),
    };
  }, [convGregorianStr, hijriOpts]);

  const convGregResult = useMemo(() => {
    const d = resolveGregorianFromHijri(convHYear, convHMonth, clampedConvHDay, {
      method: prefs.method,
      adjustmentDays: prefs.adjustmentDays,
    });
    return {
      dateStr: new Intl.DateTimeFormat(intlLocale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(d),
      weton: calculateWetonNeptu(d),
    };
  }, [clampedConvHDay, convHMonth, convHYear, intlLocale, prefs.adjustmentDays, prefs.method]);

  const handleShiftMonth = (delta: -1 | 1) => {
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    const ny = nextDate.getFullYear();
    const nm = nextDate.getMonth();
    const maxNextDays = new Date(ny, nm + 1, 0).getDate();
    setViewYear(ny);
    setViewMonth(nm);
    setSelectedDay((prev) => Math.min(prev, maxNextDays));
  };

  const handleJumpToday = () => {
    const now = new Date();
    setToday(now);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
    setSelectedDay(now.getDate());
  };

  const saveDateNote = () => {
    const trimmed = noteDraft.trim();
    const next = { ...notesMap };
    if (trimmed) {
      next[selectedIso] = trimmed;
    } else {
      delete next[selectedIso];
    }
    setNotesMap(next);
    if (typeof window !== 'undefined') {
      try {
        window.localStorage.setItem(NOTES_STORAGE_KEY, JSON.stringify(next));
      } catch {
        // Ignore
      }
    }
    setNoteDraft('');
    setShowNoteEditor(false);
  };

  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDateNum = today.getDate();
  const activeMethodLabel = methodLabel(prefs.method, isEn);

  const selectedIsAyyamulBidh =
    selectedHijri.day >= 13 &&
    selectedHijri.day <= 15 &&
    !(selectedHijri.month === 12 && selectedHijri.day === 13);
  const selectedIsMonThu =
    (selectedDate.getDay() === 1 || selectedDate.getDay() === 4) &&
    selectedHijri.month !== 9 &&
    !(selectedHijri.month === 10 && selectedHijri.day === 1);
  const selectedNatHoliday = getIndonesianNationalHolidayForDate(selectedDate);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Monthly Calendar Card (3-layer cell grid) */}
        <section
          className="lg:col-span-7 rounded-3xl border p-3.5 sm:p-5 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          {/* Month Header: Masehi, Hijri Span, Wulan Jawa, Hari Ini & Hisab Toggle */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                aria-label={isEn ? 'Previous month' : 'Bulan sebelumnya'}
                onClick={() => handleShiftMonth(-1)}
                className="nashira-tap min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <ChevronLeft className="w-4 h-4" />
              </button>

              <div className="text-center min-w-0 flex-1">
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight leading-tight">
                  {gregorianMonths[viewMonth]} {viewYear}
                </h2>
                <div
                  className="text-[11px] sm:text-xs font-bold truncate"
                  style={{ color: 'var(--nashira-primary)' }}
                >
                  {headerHijriSpan}
                </div>
                <div
                  className="text-[10px] sm:text-[11px] font-medium truncate"
                  style={{ color: 'var(--nashira-text-muted)' }}
                >
                  {isEn ? `Javanese Month: ${headerJavaneseSpan}` : `Wulan Jawa: ${headerJavaneseSpan}`}
                </div>
              </div>

              <button
                type="button"
                aria-label={isEn ? 'Next month' : 'Bulan berikutnya'}
                onClick={() => handleShiftMonth(1)}
                className="nashira-tap min-h-[38px] min-w-[38px] rounded-full border flex items-center justify-center cursor-pointer shrink-0"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold">
                <span
                  className="px-2.5 py-1 rounded-full"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  {activeMethodLabel}
                  {prefs.adjustmentDays !== 0
                    ? ` (${prefs.adjustmentDays > 0 ? `+${prefs.adjustmentDays}` : prefs.adjustmentDays}h)`
                    : ''}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSettingsOpen((prev) => !prev)}
                  className="nashira-tap min-h-[32px] px-3 rounded-full border text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: settingsOpen
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container-low)',
                    borderColor: settingsOpen ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: settingsOpen
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text)',
                  }}
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>{isEn ? 'Settings' : 'Hisab'}</span>
                </button>
                <button
                  type="button"
                  onClick={handleJumpToday}
                  className="nashira-tap min-h-[32px] px-3 rounded-full text-[11px] font-bold cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  {isEn ? 'Today' : 'Hari Ini'}
                </button>
              </div>
            </div>

            {/* Hisab, Numeral Style & Manual Correction Panel */}
            {settingsOpen && (
              <div
                className="rounded-2xl border p-3 space-y-3 text-xs"
                style={{
                  backgroundColor: 'var(--nashira-surface-container-low)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold" style={{ color: 'var(--nashira-text-muted)' }}>
                      {isEn ? 'Calculation Method' : 'Metode Hisab'}
                    </div>
                    <SlidingSegmentedPill
                      size="sm"
                      fullWidth
                      ariaLabel={isEn ? 'Hijri calculation method' : 'Metode hisab Hijriah'}
                      value={prefs.method}
                      onChange={(method) => updatePrefs({ method })}
                      options={[
                        { value: 'kemenag', label: 'Kemenag' },
                        { value: 'nu', label: 'NU' },
                        { value: 'umm-al-qura', label: 'Umm al-Qura' },
                      ]}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="text-[11px] font-bold" style={{ color: 'var(--nashira-text-muted)' }}>
                      {isEn ? 'Hijri Numerals' : 'Format Angka Hijriah'}
                    </div>
                    <SlidingSegmentedPill
                      size="sm"
                      fullWidth
                      ariaLabel={isEn ? 'Hijri numeral style' : 'Format angka Hijriah'}
                      value={prefs.numeralStyle}
                      onChange={(numeralStyle) => updatePrefs({ numeralStyle })}
                      options={[
                        { value: 'latin', label: 'Latin (11)' },
                        { value: 'arabic', label: isEn ? 'Arabic (١١)' : 'Arab (١١)' },
                      ]}
                    />
                  </div>
                </div>

                {prefs.method === 'nu' && (
                  <div className="text-[10px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                    {isNuIkhbarKnown(selectedHijri.year, selectedHijri.month)
                      ? isEn
                        ? 'NU (LF PBNU) follows the official ikhbar for this month, which can differ by one day from Kemenag.'
                        : 'NU (LF PBNU) mengikuti ikhbar resmi bulan ini, bisa berbeda 1 hari dari Kemenag.'
                      : isEn
                        ? 'No LF PBNU ikhbar recorded for this month yet: NU dates are an estimate following Kemenag.'
                        : 'Ikhbar LF PBNU bulan ini belum tercatat: tanggal NU masih perkiraan mengikuti Kemenag.'}
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div>
                    <div className="text-[11px] font-bold">
                      {isEn ? 'Manual Hijri Correction' : 'Koreksi Manual Hijriah'}
                    </div>
                    <div className="text-[10px]" style={{ color: 'var(--nashira-text-muted)' }}>
                      {isEn ? 'Adjust -2 to +2 days (saved locally)' : 'Sesuaikan -2 s/d +2 hari (tersimpan lokal)'}
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled={prefs.adjustmentDays <= -2}
                      aria-label={isEn ? 'Subtract one day' : 'Kurangi satu hari'}
                      onClick={() => updatePrefs({ adjustmentDays: prefs.adjustmentDays - 1 })}
                      className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer disabled:opacity-40"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="min-w-[3rem] text-center font-bold tabular-nums">
                      {prefs.adjustmentDays > 0 ? `+${prefs.adjustmentDays}` : prefs.adjustmentDays}{' '}
                      {isEn ? 'd' : 'hr'}
                    </span>
                    <button
                      type="button"
                      disabled={prefs.adjustmentDays >= 2}
                      aria-label={isEn ? 'Add one day' : 'Tambah satu hari'}
                      onClick={() => updatePrefs({ adjustmentDays: prefs.adjustmentDays + 1 })}
                      className="w-8 h-8 rounded-full border flex items-center justify-center cursor-pointer disabled:opacity-40"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Weekday Headers */}
          <div className="grid grid-cols-7 text-center text-[11px] font-bold">
            {dayShorts.map((d, idx) => (
              <div
                key={d}
                className="py-1"
                style={{
                  color:
                    idx === 0
                      ? '#DC2626'
                      : idx === 5
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-text-muted)',
                }}
              >
                {d}
              </div>
            ))}
          </div>

          {/* 3-Layer Calendar Grid */}
          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`pad_${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const dObj = new Date(viewYear, viewMonth, day);
              const dow = dObj.getDay();
              const isSunday = dow === 0;
              const isFriday = dow === 5;
              const hObj = resolveHijriDate(dObj, hijriOpts);
              const weton = getPasaranJawa(dObj);
              const natHoliday = getIndonesianNationalHolidayForDate(dObj);
              const isAyyamulBidh =
                hObj.day >= 13 && hObj.day <= 15 && !(hObj.month === 12 && hObj.day === 13);
              const isMonThu =
                (dow === 1 || dow === 4) &&
                hObj.month !== 9 &&
                !(hObj.month === 10 && hObj.day === 1);
              const isSelected = safeSelectedDay === day;
              const isToday =
                viewYear === todayYear && viewMonth === todayMonth && day === todayDateNum;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(
                day
              ).padStart(2, '0')}`;
              const hasUserFast = Boolean(fastState.fastingHistory[iso]);
              const hasAgenda = Boolean(agendasByDate[iso]?.length);
              const hasNote = Boolean(notesMap[iso]);

              const bgColor = isSelected
                ? 'var(--nashira-primary)'
                : isToday
                  ? 'rgb(calc(var(--nashira-primary-r)*0.12 + var(--nashira-surface-container-low-r)*0.88), calc(var(--nashira-primary-g)*0.12 + var(--nashira-surface-container-low-g)*0.88), calc(var(--nashira-primary-b)*0.12 + var(--nashira-surface-container-low-b)*0.88))'
                  : isAyyamulBidh
                    ? 'rgb(calc(24.5 + var(--nashira-surface-container-low-r)*0.9), calc(15.8 + var(--nashira-surface-container-low-g)*0.9), calc(1.1 + var(--nashira-surface-container-low-b)*0.9))'
                    : natHoliday
                      ? 'rgb(calc(17.6 + var(--nashira-surface-container-low-r)*0.92), calc(3.04 + var(--nashira-surface-container-low-g)*0.92), calc(3.04 + var(--nashira-surface-container-low-b)*0.92))'
                      : 'var(--nashira-surface-container-low)';

              const borderColor =
                isSelected || isToday
                  ? 'var(--nashira-primary)'
                  : isAyyamulBidh
                    ? 'rgba(245, 158, 11, 0.65)'
                    : natHoliday
                      ? 'rgba(220, 38, 38, 0.5)'
                      : 'rgba(0, 0, 0, 0)';

              const gregorianColor = isSelected
                ? 'var(--nashira-on-primary)'
                : isSunday || natHoliday
                  ? '#DC2626'
                  : isFriday
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-text)';

              return (
                <button
                  key={day}
                  type="button"
                  aria-current={isToday ? 'date' : undefined}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDay(day)}
                  className={`relative min-h-[60px] sm:min-h-[68px] rounded-2xl border px-1 py-1.5 flex flex-col items-center justify-between cursor-pointer transition-colors ${
                    isToday && !isSelected ? 'ring-2 ring-[var(--nashira-primary)]' : ''
                  }`}
                  style={{
                    backgroundColor: bgColor,
                    borderColor,
                    color: isSelected ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {/* Top row: Ayyamul Bidh crescent (left) + Hijri date (right) */}
                  <div className="w-full flex items-center justify-between leading-none min-h-[12px]">
                    <span className="text-[9px] leading-none" aria-hidden="true">
                      {isAyyamulBidh ? (
                        <span style={{ color: isSelected ? 'var(--nashira-on-primary)' : '#D97706' }}>
                          ☾
                        </span>
                      ) : null}
                    </span>
                    <span
                      className="text-[9px] sm:text-[10px] font-bold tabular-nums leading-none"
                      style={{
                        color: isSelected
                          ? 'var(--nashira-on-primary)'
                          : 'var(--nashira-text-muted)',
                      }}
                    >
                      {formatHijriNumber(hObj.day, prefs.numeralStyle)}
                    </span>
                  </div>

                  {/* Middle: Bold Gregorian day */}
                  <span
                    className="text-sm sm:text-base font-extrabold tabular-nums leading-none"
                    style={{ color: gregorianColor }}
                  >
                    {day}
                  </span>

                  {/* Bottom: Javanese Pasaran + compact status dots */}
                  <div className="w-full flex flex-col items-center gap-0.5 leading-none">
                    <span
                      className="text-[8px] sm:text-[9px] font-semibold tracking-tight truncate max-w-full leading-none"
                      style={{
                        color: isSelected
                          ? 'var(--nashira-on-primary)'
                          : 'var(--nashira-text-muted)',
                        opacity: isSelected ? 0.92 : 0.9,
                      }}
                    >
                      {weton}
                    </span>
                    {(isMonThu || hasUserFast || hasAgenda || Boolean(natHoliday) || hasNote) && (
                      <span className="flex items-center justify-center gap-0.5 h-1" aria-hidden="true">
                        {natHoliday && (
                          <span
                            className="w-1 h-1 rounded-full"
                            style={{
                              backgroundColor: isSelected ? 'var(--nashira-on-primary)' : '#DC2626',
                            }}
                          />
                        )}
                        {(isMonThu || hasUserFast) && (
                          <span
                            className="w-1 h-1 rounded-full"
                            style={{
                              backgroundColor: isSelected ? 'var(--nashira-on-primary)' : '#2563EB',
                            }}
                          />
                        )}
                        {hasAgenda && (
                          <span
                            className="w-1 h-1 rounded-full"
                            style={{
                              backgroundColor: isSelected ? 'var(--nashira-on-primary)' : '#10B981',
                            }}
                          />
                        )}
                        {hasNote && (
                          <span
                            className="w-1 h-1 rounded-full"
                            style={{
                              backgroundColor: isSelected ? 'var(--nashira-on-primary)' : '#F59E0B',
                            }}
                          />
                        )}
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Concise Legend */}
          <div
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 pt-1 text-[10px]"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            <span className="inline-flex items-center gap-1">
              <span style={{ color: '#D97706' }} className="font-bold">
                ☾
              </span>
              <span>Ayyamul Bidh</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#2563EB' }} />
              <span>{isEn ? 'Mon/Thu Fast' : 'Puasa Sen/Kam'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#10B981' }} />
              <span>{isEn ? 'Selametan / Majelis' : 'Selametan / Majelis'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#DC2626' }} />
              <span>{isEn ? 'National Holiday' : 'Hari Libur'}</span>
            </span>
          </div>
        </section>

        {/* Right Column: Selected Date Detail + Monthly Holidays & Moments */}
        <div className="lg:col-span-5 space-y-4">
          {/* Selected Date Detail Card */}
          <section
            className="rounded-3xl border p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="space-y-1.5 min-w-0">
                <span
                  className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  Weton Jawa: {selectedWeton.hari} {selectedWeton.pasaran} (Neptu{' '}
                  {selectedWeton.neptu})
                </span>
                <h3 className="text-base sm:text-lg font-extrabold leading-tight">
                  {selectedDate.getDate()} {gregorianMonths[selectedDate.getMonth()]}{' '}
                  {selectedDate.getFullYear()}
                </h3>
                <div className="text-xs font-semibold" style={{ color: 'var(--nashira-primary)' }}>
                  {formatHijriNumber(selectedHijri.day, prefs.numeralStyle)}{' '}
                  {selectedHijri.monthName}{' '}
                  {formatHijriNumber(selectedHijri.year, prefs.numeralStyle)} H ·{' '}
                  {activeMethodLabel}
                </div>
              </div>

              {/* Right-side Neptu Score Box */}
              <div
                className="rounded-2xl border px-3 py-2 text-center shrink-0 min-w-[58px]"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.35)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <div className="text-[9px] font-bold uppercase tracking-wider opacity-80">Neptu</div>
                <div className="text-xl font-extrabold tabular-nums leading-tight">
                  {selectedWeton.neptu}
                </div>
              </div>
            </div>

            {/* Quick Status Badges */}
            {(selectedIsAyyamulBidh || selectedIsMonThu || selectedNatHoliday) && (
              <div className="flex flex-wrap gap-1.5">
                {selectedIsAyyamulBidh && (
                  <span
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1"
                    style={{
                      backgroundColor: 'rgba(245, 158, 11, 0.18)',
                      color: '#B45309',
                    }}
                  >
                    <span>☾</span>
                    <span>Ayyamul Bidh</span>
                  </span>
                )}
                {selectedIsMonThu && (
                  <span
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold"
                    style={{
                      backgroundColor: 'rgba(37, 99, 235, 0.15)',
                      color: '#1D4ED8',
                    }}
                  >
                    {selectedDate.getDay() === 1
                      ? isEn
                        ? 'Sunnah Fast · Monday'
                        : 'Puasa Sunnah Senin'
                      : isEn
                        ? 'Sunnah Fast · Thursday'
                        : 'Puasa Sunnah Kamis'}
                  </span>
                )}
                {selectedNatHoliday && (
                  <span
                    className="px-2.5 py-1 rounded-full text-[10px] font-bold"
                    style={{
                      backgroundColor: 'rgba(220, 38, 38, 0.14)',
                      color: '#DC2626',
                    }}
                  >
                    {isEn ? 'National Holiday' : 'Hari Libur'}
                  </span>
                )}
              </div>
            )}

            {/* Moments list */}
            {selectedMoments.length > 0 && (
              <div className="space-y-1.5">
                {selectedMoments.map((m, idx) => (
                  <div
                    key={`${m.title}_${idx}`}
                    className="rounded-2xl border p-2.5 space-y-0.5"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    <div
                      className="flex items-center gap-1.5 text-xs font-bold"
                      style={{
                        color:
                          m.kind === 'nasional'
                            ? '#DC2626'
                            : m.kind === 'ayyamul-bidh'
                              ? '#D97706'
                              : 'var(--nashira-primary)',
                      }}
                    >
                      <MoonStar className="w-3.5 h-3.5 shrink-0" />
                      <span>{m.title}</span>
                    </div>
                    <p
                      className="text-[11px] leading-relaxed"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      {m.description}
                    </p>
                  </div>
                ))}
              </div>
            )}

            {/* Agenda Majelis / Catatan Row with + Tambah */}
            <div
              className="pt-2 border-t space-y-2"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold">
                  {isEn ? 'Majelis Agenda / Notes' : 'Agenda Majelis / Catatan'}
                </div>
                <button
                  type="button"
                  onClick={() => setShowNoteEditor((prev) => !prev)}
                  className="nashira-tap min-h-[28px] px-2.5 rounded-full text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <Plus className="w-3 h-3" />
                  <span>{isEn ? 'Add' : 'Tambah'}</span>
                </button>
              </div>

              {(agendasByDate[selectedIso]?.length ?? 0) > 0 && (
                <div className="space-y-1.5">
                  {agendasByDate[selectedIso].map((ag) => (
                    <div
                      key={ag.id}
                      className="rounded-2xl border p-2.5 space-y-0.5"
                      style={{
                        backgroundColor: 'rgba(16, 185, 129, 0.12)',
                        borderColor: 'rgba(16, 185, 129, 0.4)',
                      }}
                    >
                      <div className="text-xs font-bold leading-snug">{ag.title}</div>
                      <div
                        className="text-[11px]"
                        style={{ color: 'var(--nashira-text-muted)' }}
                      >
                        {ag.subtitle}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {notesMap[selectedIso] && (
                <div
                  className="rounded-2xl border p-2.5 text-xs"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  {notesMap[selectedIso]}
                </div>
              )}

              {showNoteEditor && (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder={
                      isEn ? 'Write agenda or note...' : 'Tulis agenda atau catatan...'
                    }
                    className="flex-1 min-h-[38px] px-3 rounded-xl border text-xs"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  />
                  <button
                    type="button"
                    onClick={saveDateNote}
                    className="min-h-[38px] px-3 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    {isEn ? 'Save' : 'Simpan'}
                  </button>
                </div>
              )}
            </div>

            {/* Fasting Log & Qadha Ramadhan */}
            <div
              className="pt-2 border-t space-y-2"
              style={{ borderColor: 'var(--nashira-outline)' }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="text-xs font-bold flex items-center gap-1.5">
                  <Moon className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                  <span>{isEn ? 'Log Fasting' : 'Catat Puasa'}</span>
                </div>
                <div className="flex items-center gap-1 text-[11px]">
                  <span style={{ color: 'var(--nashira-text-muted)' }}>
                    {isEn ? 'Qadha:' : 'Qadha:'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFastState(adjustQadhaDebt(fastState, -1))}
                    aria-label={isEn ? 'Decrease qadha debt' : 'Kurangi hutang qadha'}
                    className="w-6 h-6 rounded-md border flex items-center justify-center font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    -
                  </button>
                  <span className="font-bold tabular-nums min-w-[2rem] text-center">
                    {fastState.qadhaDebt} {isEn ? 'd' : 'hr'}
                  </span>
                  <button
                    type="button"
                    onClick={() => setFastState(adjustQadhaDebt(fastState, 1))}
                    aria-label={isEn ? 'Increase qadha debt' : 'Tambah hutang qadha'}
                    className="w-6 h-6 rounded-md border flex items-center justify-center font-bold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    +
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: 'senin-kamis', label: isEn ? 'Mon/Thu' : 'Senin/Kamis' },
                    { id: 'ayyamul-bidh', label: 'Ayyamul Bidh' },
                    { id: 'qadha', label: isEn ? 'Qadha Fast' : 'Qadha' },
                  ] as ReadonlyArray<{ id: FastKind; label: string }>
                ).map((opt) => {
                  const active = fastState.fastingHistory[selectedIso] === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setFastState(toggleDailyFast(fastState, selectedIso, opt.id))}
                      className="nashira-tap min-h-[34px] px-2 rounded-xl border text-[11px] font-semibold cursor-pointer truncate transition-colors"
                      style={{
                        backgroundColor: active
                          ? 'var(--nashira-primary)'
                          : 'var(--nashira-surface-container)',
                        borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                        color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Monthly Holidays & Moments Card */}
          <section
            className="rounded-3xl border p-4 sm:p-5 space-y-3"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <h3 className="text-sm font-bold">
              {isEn ? 'Holidays & Moments This Month' : 'Keterangan Libur & Momen'}
            </h3>
            {monthlyHighlights.length === 0 ? (
              <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                {isEn
                  ? 'No national holidays or special moments listed for this month.'
                  : 'Tidak ada hari libur nasional atau momen khusus pada bulan ini.'}
              </p>
            ) : (
              <div className="space-y-2">
                {monthlyHighlights.map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setSelectedDay(item.day)}
                    className="w-full text-left rounded-2xl border p-3 pl-3.5 relative overflow-hidden cursor-pointer transition-opacity hover:opacity-90"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container-low)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    <span
                      aria-hidden="true"
                      className="absolute left-0 top-0 bottom-0 w-1"
                      style={{ backgroundColor: item.accent }}
                    />
                    <div className="text-[10px] font-bold" style={{ color: item.accent }}>
                      {item.dateLabel}
                    </div>
                    <div className="text-xs font-bold leading-snug">{item.title}</div>
                    <div
                      className="text-[11px] leading-snug"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      {item.subtitle}
                    </div>
                  </button>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Konverter Masehi <-> Hijriah */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex items-center gap-2 text-sm font-bold">
          <ArrowLeftRight className="w-4 h-4" style={{ color: 'var(--nashira-primary)' }} />
          <span>
            {isEn ? 'Gregorian ↔ Hijri Date Converter' : 'Konverter Tanggal Masehi ↔ Hijriah'}
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div
            className="rounded-2xl border p-3.5 space-y-2"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="font-bold">
              {isEn ? 'Gregorian → Hijri & Javanese Pasaran' : 'Masehi → Hijriah & Pasaran Jawa'}
            </div>
            <input
              type="date"
              value={convGregorianStr}
              onChange={(e) => setConvGregorianStr(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-xl border text-sm tabular-nums"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
            {convHijriResult && (
              <div className="font-semibold pt-1" style={{ color: 'var(--nashira-primary)' }}>
                {formatHijriNumber(convHijriResult.hijri.day, prefs.numeralStyle)}{' '}
                {convHijriResult.hijri.monthName}{' '}
                {formatHijriNumber(convHijriResult.hijri.year, prefs.numeralStyle)} H · Weton{' '}
                {convHijriResult.weton.hari} {convHijriResult.weton.pasaran} (Neptu{' '}
                {convHijriResult.weton.neptu})
              </div>
            )}
          </div>

          <div
            className="rounded-2xl border p-3.5 space-y-2"
            style={{
              backgroundColor: 'var(--nashira-surface-container-low)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <div className="font-bold">
              {isEn ? 'Hijri → Gregorian & Javanese Pasaran' : 'Hijriah → Masehi & Pasaran Jawa'}
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="number"
                min={1}
                max={maxConvHijriDay}
                value={clampedConvHDay}
                onChange={(e) =>
                  setConvHDay(Math.min(maxConvHijriDay, Math.max(1, Number(e.target.value) || 1)))
                }
                className="min-h-[40px] px-2 rounded-xl border text-xs tabular-nums"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
              <CleanSelectDropdown
                value={String(convHMonth)}
                onChange={(val) => setConvHMonth(Number(val))}
                ariaLabel="Bulan Hijriah"
                options={hijriMonthNames.map((m, idx) => ({
                  value: String(idx + 1),
                  label: m,
                }))}
                triggerClassName="!min-h-[40px] !rounded-xl !text-xs !px-2.5"
              />
              <input
                type="number"
                min={1300}
                max={1600}
                value={convHYear}
                onChange={(e) => setConvHYear(Math.max(1, Number(e.target.value) || 1448))}
                className="min-h-[40px] px-2 rounded-xl border text-xs tabular-nums"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
            </div>
            <div className="font-semibold pt-1" style={{ color: 'var(--nashira-primary)' }}>
              {convGregResult.dateStr} · Weton {convGregResult.weton.hari} {convGregResult.weton.pasaran} (Neptu {convGregResult.weton.neptu})
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

function methodLabel(method: HijriMethod, isEn: boolean): string {
  if (method === 'umm-al-qura') return 'Umm al-Qura';
  if (method === 'nu') return 'NU (LF PBNU)';
  return isEn ? 'Kemenag (KHI/SKB)' : 'Kemenag (KHI/SKB)';
}
