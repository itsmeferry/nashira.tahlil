import { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeftRight,
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Moon,
  Plus,
  Sparkles,
} from 'lucide-react';
import {
  adjustQadhaDebt,
  loadKhatamFastingState,
  toggleDailyFast,
  type FastKind,
  type KhatamFastingState,
} from '../../services/dailyIbadahService';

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
];

export const PASARAN_JAWA = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'] as const;
export type PasaranJawa = (typeof PASARAN_JAWA)[number];

export interface HijriDateInfo {
  year: number;
  month: number; // 1..12
  day: number; // 1..30
  monthName: string;
}

// Algorithmic Umm al-Qura / Kuwaiti tabular Hijri converter
function gregorianToJd(y: number, m: number, d: number): number {
  let yy = y;
  let mm = m;
  if (mm <= 2) {
    yy -= 1;
    mm += 12;
  }
  const a = Math.floor(yy / 100);
  const b = 2 - a + Math.floor(a / 4);
  return (
    Math.floor(365.25 * (yy + 4716)) +
    Math.floor(30.6001 * (mm + 1)) +
    d +
    b -
    1524
  );
}

function jdToGregorian(jd: number): Date {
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

export function gregorianToHijri(date: Date): HijriDateInfo {
  // Tabular Islamic calendar aligned with Nusantara calculation
  const jd = gregorianToJd(date.getFullYear(), date.getMonth() + 1, date.getDate());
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
    monthName: HIJRI_MONTH_NAMES_ID[month - 1] ?? `Bulan ${month}`,
  };
}

export function hijriToGregorian(hYear: number, hMonth: number, hDay: number): Date {
  const jd =
    Math.floor((11 * hYear + 3) / 30) +
    354 * hYear +
    30 * hMonth -
    Math.floor((hMonth - 1) / 2) +
    hDay +
    1948440 -
    385;
  return jdToGregorian(jd);
}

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
const DAY_SHORT_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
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

export function KalenderHijriahView() {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const [selectedDay, setSelectedDay] = useState(today.getDate());
  const [notesMap, setNotesMap] = useState<Record<string, string>>(loadNotesMap);
  const [noteDraft, setNoteDraft] = useState('');
  const [fastState, setFastState] = useState<KhatamFastingState>(loadKhatamFastingState);

  useEffect(() => {
    const sync = () => setFastState(loadKhatamFastingState());
    window.addEventListener('nashira-khatam-fasting-updated', sync);
    return () => window.removeEventListener('nashira-khatam-fasting-updated', sync);
  }, []);

  // Konverter Masehi <-> Hijriah state
  const [convGregorianStr, setConvGregorianStr] = useState(
    `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`
  );
  const initHijri = useMemo(() => gregorianToHijri(today), [today]);
  const [convHYear, setConvHYear] = useState(initHijri.year);
  const [convHMonth, setConvHMonth] = useState(initHijri.month);
  const [convHDay, setConvHDay] = useState(initHijri.day);

  const daysInMonth = useMemo(() => new Date(viewYear, viewMonth + 1, 0).getDate(), [viewYear, viewMonth]);
  const firstWeekday = useMemo(() => new Date(viewYear, viewMonth, 1).getDay(), [viewYear, viewMonth]);

  const selectedDate = useMemo(
    () => new Date(viewYear, viewMonth, Math.min(selectedDay, daysInMonth)),
    [daysInMonth, selectedDay, viewMonth, viewYear]
  );
  const selectedHijri = useMemo(() => gregorianToHijri(selectedDate), [selectedDate]);
  const selectedWeton = useMemo(() => calculateWetonNeptu(selectedDate), [selectedDate]);
  const selectedMoments = useMemo(() => getMomentsForDate(selectedDate, selectedHijri), [selectedDate, selectedHijri]);
  const selectedIso = `${selectedDate.getFullYear()}-${String(selectedDate.getMonth() + 1).padStart(2, '0')}-${String(selectedDate.getDate()).padStart(2, '0')}`;

  const convHijriResult = useMemo(() => {
    const parsed = new Date(`${convGregorianStr}T12:00:00`);
    if (Number.isNaN(parsed.getTime())) return null;
    return {
      hijri: gregorianToHijri(parsed),
      weton: calculateWetonNeptu(parsed),
    };
  }, [convGregorianStr]);

  const convGregResult = useMemo(() => {
    const d = hijriToGregorian(convHYear, convHMonth, convHDay);
    return {
      dateStr: new Intl.DateTimeFormat('id-ID', {
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric',
      }).format(d),
      weton: calculateWetonNeptu(d),
    };
  }, [convHDay, convHMonth, convHYear]);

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

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <h2 className="text-lg sm:text-xl font-bold tracking-tight">Kalender Hijriah &amp; Weton Jawa</h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            Penanggalan Masehi–Hijriah, Weton &amp; Neptu Jawa, jadwal puasa sunnah, momen NU, dan konverter tanggal.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setViewYear(today.getFullYear());
            setViewMonth(today.getMonth());
            setSelectedDay(today.getDate());
          }}
          className="nashira-tap min-h-[38px] px-3.5 rounded-full text-xs font-semibold cursor-pointer"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          Kembali ke Hari Ini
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
              aria-label="Bulan sebelumnya"
              onClick={() => {
                if (viewMonth === 0) {
                  setViewMonth(11);
                  setViewYear((y) => y - 1);
                } else {
                  setViewMonth((m) => m - 1);
                }
              }}
              className="min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-center">
              <div className="text-sm sm:text-base font-bold">
                {MONTH_NAMES_ID[viewMonth]} {viewYear}
              </div>
              <div className="text-[11px]" style={{ color: 'var(--nashira-primary)' }}>
                {selectedHijri.monthName} {selectedHijri.year} H
              </div>
            </div>
            <button
              type="button"
              aria-label="Bulan berikutnya"
              onClick={() => {
                if (viewMonth === 11) {
                  setViewMonth(0);
                  setViewYear((y) => y + 1);
                } else {
                  setViewMonth((m) => m + 1);
                }
              }}
              className="min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center cursor-pointer"
              style={{ backgroundColor: 'var(--nashira-surface-container)', borderColor: 'var(--nashira-outline)' }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-[11px] font-semibold" style={{ color: 'var(--nashira-text-muted)' }}>
            {DAY_SHORT_ID.map((d) => (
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
              const hObj = gregorianToHijri(dObj);
              const moments = getMomentsForDate(dObj, hObj);
              const hasHoliday = moments.some((m) => m.kind !== 'puasa');
              const hasPuasa = moments.some((m) => m.kind === 'puasa');
              const isSelected = selectedDay === day;
              const iso = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const hasNote = Boolean(notesMap[iso]);

              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay(day)}
                  className="min-h-[48px] rounded-2xl border p-1 flex flex-col items-center justify-center cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--nashira-primary)'
                      : hasHoliday
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface-container-low)',
                    borderColor: isSelected
                      ? 'var(--nashira-primary)'
                      : hasPuasa || hasNote
                        ? 'var(--nashira-primary)'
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
                </button>
              );
            })}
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
                {selectedDate.getDate()} {MONTH_NAMES_ID[selectedDate.getMonth()]} {selectedDate.getFullYear()}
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
                    <Sparkles className="w-3.5 h-3.5 shrink-0" />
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
              Hari biasa tanpa hari besar khusus.
            </p>
          )}

          {/* Fasting Log & Qadha Ramadhan for Selected Date */}
          <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--nashira-outline)' }}>
            <div className="flex items-center justify-between gap-2">
              <div className="text-xs font-bold flex items-center gap-1.5">
                <Moon className="w-3.5 h-3.5" style={{ color: 'var(--nashira-primary)' }} />
                <span>Catat Puasa Tanggal Ini</span>
              </div>
              <div className="flex items-center gap-1 text-[11px]">
                <span style={{ color: 'var(--nashira-text-muted)' }}>Hutang Qadha:</span>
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
                  {fastState.qadhaDebt} hr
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
                  { id: 'senin-kamis', label: 'Senin/Kamis' },
                  { id: 'ayyamul-bidh', label: 'Ayyamul Bidh' },
                  { id: 'qadha', label: 'Qadha Ramadhan' },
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
            <div className="text-xs font-bold">Catatan Pribadi Tanggal Ini</div>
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
                placeholder="Tambah catatan pribadi..."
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
                <span>Simpan</span>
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
          <span>Konverter Tanggal Masehi ↔ Hijriah</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div
            className="rounded-2xl border p-3.5 space-y-2"
            style={{ backgroundColor: 'var(--nashira-surface-container-low)', borderColor: 'var(--nashira-outline)' }}
          >
            <div className="font-bold">Masehi → Hijriah &amp; Pasaran Jawa</div>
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
            <div className="font-bold">Hijriah → Masehi &amp; Pasaran Jawa</div>
            <div className="grid grid-cols-3 gap-1.5">
              <input
                type="number"
                min={1}
                max={30}
                value={convHDay}
                onChange={(e) => setConvHDay(Math.min(30, Math.max(1, Number(e.target.value) || 1)))}
                className="min-h-[40px] px-2 rounded-xl border text-xs tabular-nums"
                style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
              />
              <select
                value={convHMonth}
                onChange={(e) => setConvHMonth(Number(e.target.value))}
                className="min-h-[40px] px-2 rounded-xl border text-xs"
                style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
              >
                {HIJRI_MONTH_NAMES_ID.map((m, idx) => (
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
                onChange={(e) => setConvHYear(Math.max(1, Number(e.target.value) || 1447))}
                className="min-h-[40px] px-2 rounded-xl border text-xs tabular-nums"
                style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
              />
            </div>
            <div className="font-semibold pt-1" style={{ color: 'var(--nashira-primary)' }}>
              {convGregResult.dateStr} · Weton {convGregResult.weton.pasaran} (Neptu {convGregResult.weton.neptu})
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
