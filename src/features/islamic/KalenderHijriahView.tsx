import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Moon,
  MoonStar,
  Plus,
} from 'lucide-react';
import type { AppLanguageCode } from '../../data/languages';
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
  getHijriMonthNames,
  getHijriMonthLength,
  gregorianToHijri,
  gregorianPartsToHijri,
  hijriToGregorian,
  type HijriDateInfo,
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
  kind: 'islam' | 'nu' | 'nasional' | 'puasa';
  description: string;
}

export function getMomentsForDate(date: Date, hijri: HijriDateInfo): CalendarMomentInfo[] {
  const list: CalendarMomentInfo[] = [];
  const gm = date.getMonth() + 1;
  const gd = date.getDate();
  const dow = date.getDay(); // 0 Min, 1 Sen, 4 Kam

  // Momen Besar Islam & Momen NU berdasarkan Hijriah
  if (hijri.month === 1 && hijri.day === 1) {
    list.push({ title: '1 Muharram · Tahun Baru Islam', kind: 'islam', description: 'Membaca doa awal & akhir tahun serta meneladani semangat hijrah.' });
  }
  if (hijri.month === 1 && hijri.day === 9) {
    list.push({ title: 'Puasa Tasu’a (9 Muharram)', kind: 'puasa', description: 'Puasa sunnah sebelum hari Asyura.' });
  }
  if (hijri.month === 1 && hijri.day === 10) {
    list.push({ title: 'Hari Asyura (10 Muharram)', kind: 'puasa', description: 'Puasa Asyura (menghapus dosa setahun yang lalu) & menyantuni anak yatim.' });
  }
  if (hijri.month === 3 && hijri.day === 12) {
    list.push({ title: 'Maulid Nabi Muhammad SAW (12 Rabiul Awal)', kind: 'islam', description: 'Hari lahir Baginda Nabi Muhammad SAW, dihidupkan dengan pembacaan Maulid & shalawat.' });
  }
  if (hijri.month === 7 && hijri.day === 16) {
    list.push({ title: 'Harlah Nahdlatul Ulama (16 Rajab Hijriah)', kind: 'nu', description: 'Hari lahir Jam’iyyah Nahdlatul Ulama (16 Rajab 1344 H).' });
  }
  if (hijri.month === 7 && hijri.day === 27) {
    list.push({ title: 'Isra Mi’raj Nabi Muhammad SAW', kind: 'islam', description: 'Peristiwa turunnya perintah shalat lima waktu.' });
  }
  if (hijri.month === 8 && hijri.day === 15) {
    list.push({ title: 'Nisfu Sya’ban (15 Sya’ban)', kind: 'nu', description: 'Malam pengampunan; tradisi membaca Surah Yasin 3× & doa memohon keberkahan umur.' });
  }
  if (hijri.month === 9 && hijri.day === 1) {
    list.push({ title: '1 Ramadhan · Awal Puasa Wajib', kind: 'islam', description: 'Hari pertama puasa Ramadhan dan shalat Tarawih berjamaah.' });
  }
  if (hijri.month === 9 && hijri.day === 17) {
    list.push({ title: 'Nuzulul Qur’an (17 Ramadhan)', kind: 'islam', description: 'Peringatan turunnya wahyu pertama Al-Qur’an.' });
  }
  if (hijri.month === 10 && hijri.day === 1) {
    list.push({ title: 'Hari Raya Idul Fitri (1 Syawal)', kind: 'islam', description: 'Hari kemenangan umat Islam setelah Ramadhan.' });
  }
  if (hijri.month === 10 && hijri.day >= 2 && hijri.day <= 7) {
    list.push({ title: 'Puasa Sunnah Syawal', kind: 'puasa', description: 'Puasa 6 hari di bulan Syawal seperti berpuasa setahun penuh.' });
  }
  if (hijri.month === 12 && hijri.day === 8) {
    list.push({ title: 'Puasa Tarwiyah (8 Dzulhijjah)', kind: 'puasa', description: 'Puasa sunnah menjelang hari Arafah.' });
  }
  if (hijri.month === 12 && hijri.day === 9) {
    list.push({ title: 'Puasa Arafah (9 Dzulhijjah)', kind: 'puasa', description: 'Menghapus dosa setahun lalu & setahun akan datang.' });
  }
  if (hijri.month === 12 && hijri.day === 10) {
    list.push({ title: 'Hari Raya Idul Adha (10 Dzulhijjah)', kind: 'islam', description: 'Shalat Id dan penyembelihan hewan kurban.' });
  }

  // Ayyamul Bidh (kecuali 13 Dzulhijjah Tasyrik)
  if (hijri.day >= 13 && hijri.day <= 15 && !(hijri.month === 12 && hijri.day === 13)) {
    list.push({
      title: 'Puasa Sunnah Ayyamul Bidh',
      kind: 'puasa',
      description: 'Puasa sunnah pertengahan bulan Hijriah tanggal 13, 14, dan 15.',
    });
  }

  // Senin-Kamis
  if ((dow === 1 || dow === 4) && hijri.month !== 9 && !(hijri.month === 10 && hijri.day === 1)) {
    list.push({
      title: dow === 1 ? 'Puasa Sunnah Senin' : 'Puasa Sunnah Kamis',
      kind: 'puasa',
      description: 'Hari diangkatnya catatan amal manusia; disunnahkan berpuasa.',
    });
  }

  // Momen NU & Hari Nasional tetap berdasarkan Masehi
  if (gm === 1 && gd === 1) list.push({ title: 'Tahun Baru Masehi', kind: 'nasional', description: 'Hari libur nasional.' });
  if (gm === 1 && gd === 31) list.push({ title: 'Harlah NU (31 Januari 1926)', kind: 'nu', description: 'Peringatan berdirinya Jam’iyyah Nahdlatul Ulama secara kalender Masehi.' });
  if (gm === 8 && gd === 17) list.push({ title: 'Hari Kemerdekaan RI (17 Agustus)', kind: 'nasional', description: 'Hari Ulang Tahun Kemerdekaan Republik Indonesia.' });
  if (gm === 10 && gd === 22) list.push({ title: 'Hari Santri Nasional (22 Oktober)', kind: 'nu', description: 'Memperingati Resolusi Jihad 22 Oktober 1945 yang dicetuskan KH. Hasyim Asy’ari.' });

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
  const [notesMap, setNotesMap] = useState<Record<string, string>>(loadNotesMap);
  const [noteDraft, setNoteDraft] = useState('');
  const [fastState, setFastState] = useState<KhatamFastingState>(loadKhatamFastingState);
  const [agendaVersion, setAgendaVersion] = useState(0);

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
    const map: Record<string, Array<{ id: string; title: string; subtitle: string; kind: 'selametan' | 'majelis' }>> = {};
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
          const r = item as { id?: string; title?: string; eventDateISO?: string; timeLocal?: string; subjectName?: string };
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

  // Refresh today automatically across midnight or visibility resume in keep-alive tabs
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
    const midnightTimer = window.setTimeout(syncToday, Math.max(1000, nextMidnight.getTime() - now.getTime()));
    const interval = window.setInterval(syncToday, 60_000);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearTimeout(midnightTimer);
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  // Konverter Masehi <-> Hijriah state
  const [convGregorianStr, setConvGregorianStr] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  );
  const initHijri = useMemo(() => gregorianToHijri(today, language), [language, today]);
  const [convHYear, setConvHYear] = useState(initHijri.year);
  const [convHMonth, setConvHMonth] = useState(initHijri.month);
  const [convHDay, setConvHDay] = useState(initHijri.day);

  const maxConvHijriDay = useMemo(
    () => getHijriMonthLength(convHYear, convHMonth),
    [convHMonth, convHYear]
  );
  const clampedConvHDay = Math.min(convHDay, maxConvHijriDay);

  useEffect(() => {
    if (convHDay > maxConvHijriDay) {
      setConvHDay(maxConvHijriDay);
    }
  }, [convHDay, maxConvHijriDay]);

  const daysInMonth = useMemo(() => new Date(viewYear, viewMonth + 1, 0).getDate(), [viewYear, viewMonth]);
  const firstWeekday = useMemo(() => new Date(viewYear, viewMonth, 1).getDay(), [viewYear, viewMonth]);

  const headerHijriSpan = useMemo(() => {
    const startH = gregorianToHijri(new Date(viewYear, viewMonth, 1), language);
    const endH = gregorianToHijri(new Date(viewYear, viewMonth, daysInMonth), language);
    return formatHijriSpanLabel(startH, endH);
  }, [daysInMonth, language, viewMonth, viewYear]);

  const safeSelectedDay = Math.min(selectedDay, daysInMonth);
  const selectedDate = useMemo(
    () => new Date(viewYear, viewMonth, safeSelectedDay),
    [safeSelectedDay, viewMonth, viewYear]
  );
  const selectedHijri = useMemo(
    () => gregorianToHijri(selectedDate, language),
    [language, selectedDate]
  );
  const selectedWeton = useMemo(() => calculateWetonNeptu(selectedDate), [selectedDate]);
  const selectedMoments = useMemo(
    () => getMomentsForDate(selectedDate, selectedHijri),
    [selectedDate, selectedHijri]
  );
  const selectedIso = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

  const convHijriResult = useMemo(() => {
    const parsed = new Date(`${convGregorianStr}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return null;
    return {
      hijri: gregorianToHijri(parsed, language),
      weton: calculateWetonNeptu(parsed),
    };
  }, [convGregorianStr, language]);

  const convGregResult = useMemo(() => {
    const d = hijriToGregorian(convHYear, convHMonth, clampedConvHDay);
    return {
      dateStr: new Intl.DateTimeFormat(intlLocale, {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(d),
      weton: calculateWetonNeptu(d),
    };
  }, [clampedConvHDay, convHMonth, convHYear, intlLocale]);

  const handleShiftMonth = (delta: -1 | 1) => {
    const nextDate = new Date(viewYear, viewMonth + delta, 1);
    const ny = nextDate.getFullYear();
    const nm = nextDate.getMonth();
    const maxNextDays = new Date(ny, nm + 1, 0).getDate();
    setViewYear(ny);
    setViewMonth(nm);
    setSelectedDay((prev) => Math.min(prev, maxNextDays));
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
  };

  const todayYear = today.getFullYear();
  const todayMonth = today.getMonth();
  const todayDateNum = today.getDate();

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm flex-1 min-w-[200px]" style={{ color: 'var(--nashira-text-muted)' }}>
          {isEn
            ? 'Umm al-Qura Hijri & Gregorian dates, Javanese Weton & Neptu, Sunnah fasting tracker, Islamic moments, and converter.'
            : isMs
              ? 'Takwim Masihi–Hijrah Umm al-Qura, Weton & Neptu Jawa, jadual puasa sunat, hari kebesaran Islam & penukar tarikh.'
              : 'Penanggalan Masehi–Hijriah (Umm al-Qura), Weton & Neptu Jawa, jadwal puasa sunnah, momen NU, dan konverter tanggal.'}
        </p>

        <button
          type="button"
          onClick={() => {
            const now = new Date();
            setToday(now);
            setViewYear(now.getFullYear());
            setViewMonth(now.getMonth());
            setSelectedDay(now.getDate());
          }}
          className="nashira-tap min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          {isEn ? 'Back to Today' : isMs ? 'Kembali ke Hari Ini' : 'Kembali ke Hari Ini'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Monthly Calendar */}
        <section
          className="lg:col-span-7 rounded-3xl border p-4 sm:p-5 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label={isEn ? 'Previous month' : 'Bulan sebelumnya'}
              onClick={() => handleShiftMonth(-1)}
              className="min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center cursor-pointer nashira-tap"
              style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center min-w-0">
              <div className="text-sm sm:text-base font-bold">
                {gregorianMonths[viewMonth]} {viewYear}
              </div>
              <div className="text-[11px] font-medium truncate" style={{ color: 'var(--nashira-primary)' }}>
                {headerHijriSpan}
              </div>
            </div>
            <button
              type="button"
              aria-label={isEn ? 'Next month' : 'Bulan berikutnya'}
              onClick={() => handleShiftMonth(1)}
              className="min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center cursor-pointer nashira-tap"
              style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] font-semibold" style={{ color: 'var(--nashira-text-muted)' }}>
            {dayShorts.map((d) => (
              <div key={d} className="py-1">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: firstWeekday }).map((_, i) => (
              <div key={`pad_${i}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, i) => {
              const day = i + 1;
              const dObj = new Date(viewYear, viewMonth, day);
              const hObj = gregorianToHijri(dObj, language);
              const moments = getMomentsForDate(dObj, hObj);
              const hasHoliday = moments.some((m) => m.kind !== 'puasa');
              const hasPuasaMoment = moments.some((m) => m.kind === 'puasa');
              const isSelected = safeSelectedDay === day;
              const isToday =
                viewYear === todayYear && viewMonth === todayMonth && day === todayDateNum;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const hasUserFast = Boolean(fastState.fastingHistory[iso]);
              const hasNote = Boolean(notesMap[iso]);
              const hasAgenda = Boolean(agendasByDate[iso]?.length);

              const bgColor = isSelected
                ? 'var(--nashira-primary)'
                : hasHoliday
                  ? 'color-mix(in srgb, var(--nashira-primary-container) 55%, var(--nashira-surface-container-low))'
                  : isToday
                    ? 'color-mix(in srgb, var(--nashira-primary) 12%, var(--nashira-surface-container-low))'
                    : 'var(--nashira-surface-container-low)';

              return (
                <button
                  key={day}
                  type="button"
                  aria-current={isToday ? 'date' : undefined}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedDay(day)}
                  className={`relative min-h-[50px] rounded-2xl border p-1 flex flex-col items-center justify-center cursor-pointer transition-colors ${
                    isToday && !isSelected ? 'ring-2 ring-[var(--nashira-primary)]' : ''
                  }`}
                  style={{
                    backgroundColor: bgColor,
                    borderColor:
                      isSelected || isToday
                        ? 'var(--nashira-primary)'
                        : hasHoliday
                          ? 'color-mix(in srgb, var(--nashira-primary) 55%, var(--nashira-outline))'
                          : 'var(--nashira-outline)',
                    color: isSelected
                      ? 'var(--nashira-on-primary)'
                      : hasHoliday
                        ? 'var(--nashira-on-primary-container)'
                        : 'var(--nashira-text)',
                  }}
                >
                  <span className="text-xs font-bold tabular-nums leading-none">{day}</span>
                  <span className="text-[10px] opacity-80 tabular-nums mt-0.5 leading-none">
                    {hObj.day}
                  </span>
                  {(hasHoliday || hasPuasaMoment || hasUserFast || hasNote || hasAgenda) && (
                    <span className="flex items-center gap-0.5 mt-0.5 h-1.5" aria-hidden="true">
                      {hasHoliday && (
                        <span
                          className="w-1 h-1 rounded-full"
                          style={{
                            backgroundColor: isSelected
                              ? 'var(--nashira-on-primary)'
                              : 'var(--nashira-primary)',
                          }}
                        />
                      )}
                      {(hasPuasaMoment || hasUserFast) && (
                        <span
                          className="w-1 h-1 rounded-full"
                          style={{
                            backgroundColor: isSelected
                              ? 'var(--nashira-on-primary)'
                              : 'color-mix(in srgb, var(--nashira-primary) 72%, var(--nashira-text))',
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
                </button>
              );
            })}
          </div>

          <div
            className="flex flex-wrap items-center gap-3 pt-1 text-[10px]"
            style={{ color: 'var(--nashira-text-muted)' }}
          >
            <span className="inline-flex items-center gap-1">
              <span
                className="w-2.5 h-2.5 rounded-full border-2"
                style={{ borderColor: 'var(--nashira-primary)' }}
              />
              <span>{isEn ? 'Today' : 'Hari Ini'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span
                className="w-2.5 h-2.5 rounded-full"
                style={{ backgroundColor: 'var(--nashira-primary-container)' }}
              />
              <span>{isEn ? 'Islamic / NU Moment' : 'Momen Islam / NU'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: 'var(--nashira-primary)' }} />
              <span>{isEn ? 'Sunnah Fast' : 'Puasa Sunnah'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#10B981' }} />
              <span>{isEn ? 'Selametan / Majelis' : 'Selametan / Majelis'}</span>
            </span>
            <span className="inline-flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: '#F59E0B' }} />
              <span>{isEn ? 'Note' : 'Catatan'}</span>
            </span>
          </div>
        </section>

        {/* Detail Tanggal Terpilih & Catatan */}
        <section
          className="lg:col-span-5 rounded-3xl border p-4 sm:p-5 space-y-3"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <div className="inline-flex flex-wrap items-center gap-1.5">
                <span
                  className="px-2.5 py-0.5 rounded-full text-[11px] font-bold"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  Weton Jawa: {selectedWeton.hari} {selectedWeton.pasaran} (Neptu {selectedWeton.neptu})
                </span>
              </div>
              <h3 className="text-base font-bold">
                {selectedDate.getDate()} {gregorianMonths[selectedDate.getMonth()]} {selectedDate.getFullYear()}
              </h3>
              <div className="text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                {selectedHijri.day} {selectedHijri.monthName} {selectedHijri.year} H · Dino {selectedWeton.neptuHari} + Pasaran {selectedWeton.neptuPasaran}
              </div>
            </div>
            <CalendarIcon className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
          </div>

          {selectedMoments.length > 0 ? (
            <div className="space-y-2">
              {selectedMoments.map((m, idx) => (
                <div
                  key={`${m.title}_${idx}`}
                  className="rounded-2xl border p-3 space-y-0.5"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <div className="flex items-center gap-1.5 text-xs font-bold" style={{ color: 'var(--nashira-primary)' }}>
                    <MoonStar className="w-3.5 h-3.5 shrink-0" />
                    <span>{m.title}</span>
                  </div>
                  <p className="text-[11px] leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                    {m.description}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              {isEn ? 'Regular day without a special Islamic commemoration.' : 'Hari biasa tanpa hari besar khusus.'}
            </p>
          )}

          {(agendasByDate[selectedIso]?.length ?? 0) > 0 && (
            <div className="space-y-1.5 pt-1">
              <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-primary)' }}>
                {isEn ? 'Selametan & Majelis Agenda' : 'Agenda Selametan & Majelis'}
              </div>
              {agendasByDate[selectedIso].map((ag) => (
                <div
                  key={ag.id}
                  className="rounded-2xl border p-2.5 space-y-0.5"
                  style={{
                    backgroundColor: 'var(--nashira-primary-container)',
                    borderColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary-container)',
                  }}
                >
                  <div className="text-xs font-bold leading-snug">{ag.title}</div>
                  <div className="text-[11px] opacity-85">{ag.subtitle}</div>
                </div>
              ))}
            </div>
          )}

          {/* Fasting Log & Qadha Ramadhan for Selected Date */}
          <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--nashira-outline)' }}>
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                <span>{isEn ? 'Log Fasting for Date' : 'Catat Puasa Tanggal Ini'}</span>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                <span style={{ color: 'var(--nashira-text-muted)' }}>
                  {isEn ? 'Qadha Debt:' : 'Hutang Qadha:'}
                </span>
                <button
                  type="button"
                  onClick={() => setFastState(adjustQadhaDebt(fastState, -1))}
                  aria-label="Kurangi hutang qadha"
                  className="w-6 h-6 rounded-md border flex items-center justify-center font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
                >
                  -
                </button>
                <span className="font-bold tabular-nums min-w-[2rem] text-center">
                  {fastState.qadhaDebt} {isEn ? 'd' : 'hr'}
                </span>
                <button
                  type="button"
                  onClick={() => setFastState(adjustQadhaDebt(fastState, 1))}
                  aria-label="Tambah hutang qadha"
                  className="w-6 h-6 rounded-md border flex items-center justify-center font-bold cursor-pointer"
                  style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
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
                  { id: 'qadha', label: isEn ? 'Qadha Fast' : 'Qadha Ramadhan' },
                ] as ReadonlyArray<{ id: FastKind; label: string }>
              ).map((opt) => {
                const active = fastState.fastingHistory[selectedIso] === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setFastState(toggleDailyFast(fastState, selectedIso, opt.id))}
                    className="nashira-tap min-h-[36px] px-2 rounded-xl border text-[11px] font-semibold cursor-pointer truncate transition-colors"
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

          {/* Personal Note */}
          <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--nashira-outline)' }}>
            <div className="text-xs font-bold">
              {isEn ? 'Personal Note for Date' : 'Catatan Pribadi Tanggal Ini'}
            </div>
            {notesMap[selectedIso] && (
              <div
                className="rounded-2xl border p-2.5 text-xs"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                {notesMap[selectedIso]}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                value={noteDraft}
                onChange={(e) => setNoteDraft(e.target.value)}
                placeholder={isEn ? 'Add personal note...' : 'Tambah catatan pribadi...'}
                className="flex-1 min-h-[38px] px-3 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
              />
              <button
                type="button"
                onClick={saveDateNote}
                className="min-h-[38px] px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer"
                style={{ backgroundColor: 'var(--nashira-primary)', color: 'var(--nashira-on-primary)' }}
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{isEn ? 'Save' : 'Simpan'}</span>
              </button>
            </div>
          </div>
        </section>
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
            style={{ backgroundColor: 'var(--nashira-surface-container-low)', borderColor: 'var(--nashira-outline)' }}
          >
            <div className="font-bold">
              {isEn ? 'Gregorian → Hijri & Javanese Pasaran' : 'Masehi → Hijriah & Pasaran Jawa'}
            </div>
            <input
              type="date"
              value={convGregorianStr}
              onChange={(e) => setConvGregorianStr(e.target.value)}
              className="w-full min-h-[40px] px-3 rounded-xl border text-sm tabular-nums"
              style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
            />
            {convHijriResult && (
              <div className="font-semibold pt-1" style={{ color: 'var(--nashira-primary)' }}>
                {convHijriResult.hijri.day} {convHijriResult.hijri.monthName} {convHijriResult.hijri.year} H · Weton{' '}
                {convHijriResult.weton.hari} {convHijriResult.weton.pasaran} (Neptu {convHijriResult.weton.neptu})
              </div>
            )}
          </div>

          <div
            className="rounded-2xl border p-3.5 space-y-2"
            style={{ backgroundColor: 'var(--nashira-surface-container-low)', borderColor: 'var(--nashira-outline)' }}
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
                onChange={(e) => setConvHDay(Math.min(maxConvHijriDay, Math.max(1, Number(e.target.value) || 1)))}
                className="min-h-[40px] px-2 rounded-xl border text-xs tabular-nums"
                style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
              />
              <select
                value={convHMonth}
                onChange={(e) => setConvHMonth(Number(e.target.value))}
                className="min-h-[40px] px-2 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
              >
                {hijriMonthNames.map((m, idx) => (
                  <option key={m} value={idx + 1}>
                    {m}
                  </option>
                ))}
              </select>
              <input
                type="number"
                min={1300}
                max={1600}
                value={convHYear}
                onChange={(e) => setConvHYear(Math.max(1, Number(e.target.value) || 1448))}
                className="min-h-[40px] px-2 rounded-xl border text-xs tabular-nums"
                style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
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
