import { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calculator,
  Calendar,
  MapPin,
  MoonStar,
  Sun,
} from 'lucide-react';
import type { AppLanguageCode } from '../../data/languages';
import type { usePrayerTracker } from '../../hooks/usePrayerTracker';
import { gregorianToHijri, hijriToGregorian } from '../../services/hijriCalendarService';

interface RamadhanViewProps {
  language?: AppLanguageCode;
  prayerTracker: ReturnType<typeof usePrayerTracker>;
  onOpenRegionPicker: () => void;
  onOpenQuran: () => void;
  onOpenKalender: () => void;
  onOpenZakat: () => void;
  onOpenTutorialPuasa: () => void;
}

const TARAWIH_STORAGE_KEY = 'nashira.ramadhan.tarawih.v1';

function loadTarawihDoneForDate(dateIso: string): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(TARAWIH_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as unknown;
    return Boolean(parsed && typeof parsed === 'object' && (parsed as Record<string, boolean>)[dateIso]);
  } catch {
    return false;
  }
}

function saveTarawihDoneForDate(dateIso: string, done: boolean): void {
  if (typeof window === 'undefined') return;
  try {
    const raw = window.localStorage.getItem(TARAWIH_STORAGE_KEY);
    const prev =
      raw && typeof JSON.parse(raw) === 'object' ? (JSON.parse(raw) as Record<string, boolean>) : {};
    const next = { ...prev, [dateIso]: done };
    window.localStorage.setItem(TARAWIH_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage error
  }
}

const RAMADHAN_PRAYERS = [
  {
    id: 'niat_ramadhan',
    title: 'Niat Puasa Ramadhan (Dibaca Malam Hari)',
    arabic: 'نَوَيْتُ صَوْمَ غَدٍ عَنْ أَدَاءِ فَرْضِ شَهْرِ رَمَضَانَ هٰذِهِ السَّنَةِ لِلّٰهِ تَعَالٰى',
    latin: 'Nawaitu shauma ghadin ‘an adaa-i fardhi syahri Ramadhaana haadzihis-sanati lillaahi ta‘aalaa.',
    translation: 'Aku berniat berpuasa esok hari untuk menunaikan kewajiban bulan Ramadhan tahun ini karena Allah Ta’ala.',
  },
  {
    id: 'doa_buka_puasa',
    title: 'Doa Berbuka Puasa',
    arabic: 'اَللّٰهُمَّ لَكَ صُمْتُ وَبِكَ آمَنْتُ وَعَلٰى رِزْقِكَ أَفْطَرْتُ بِرَحْمَتِكَ يَا أَرْحَمَ الرَّاحِمِيْنَ',
    latin: 'Allaahumma laka shumtu wa bika aamantu wa ‘alaa rizqika afthartu birahmatika yaa arhamar-raahimiin.',
    translation: 'Ya Allah, karena-Mu aku berpuasa, kepada-Mu aku beriman, dan dengan rezeki-Mu aku berbuka berkat rahmat-Mu wahai Yang Maha Penyayang.',
  },
  {
    id: 'doa_lailatul_qadar',
    title: 'Doa Malam Lailatul Qadar',
    arabic: 'اَللّٰهُمَّ إِنَّكَ عَفُوٌّ كَرِيْمٌ تُحِبُّ الْعَفْوَ فَاعْفُ عَنِّيْ',
    latin: 'Allaahumma innaka ‘afuwwun kariimun tuhibbul-‘afwa fa‘fu ‘annii.',
    translation: 'Ya Allah, sesungguhnya Engkau Maha Pemaaf lagi Maha Mulia, Engkau menyukai pemaafan maka maafkanlah diriku.',
  },
];

function formatDateLong(date: Date, language: AppLanguageCode = 'ID'): string {
  const intlLocale = language === 'EN' ? 'en-US' : language === 'MS' ? 'ms-MY' : 'id-ID';
  return new Intl.DateTimeFormat(intlLocale, {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

function addMinutesToTimeFormatted(timeStr: string, deltaMinutes: number): string {
  const [hStr, mStr] = timeStr.split(':');
  const h = parseInt(hStr ?? '0', 10);
  const m = parseInt(mStr ?? '0', 10);
  if (!Number.isFinite(h) || !Number.isFinite(m)) return timeStr;
  let total = h * 60 + m + deltaMinutes;
  while (total < 0) total += 1440;
  total = total % 1440;
  return `${String(Math.floor(total / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
}

export function RamadhanView({
  language = 'ID',
  prayerTracker,
  onOpenRegionPicker,
  onOpenQuran,
  onOpenKalender,
  onOpenZakat,
  onOpenTutorialPuasa,
}: RamadhanViewProps) {
  const isEn = language === 'EN';
  const [today, setToday] = useState(() => new Date());
  const todayIso = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const [tarawihDone, setTarawihDone] = useState(() => loadTarawihDoneForDate(todayIso));

  useEffect(() => {
    setTarawihDone(loadTarawihDoneForDate(todayIso));
  }, [todayIso]);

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

  const hijriToday = useMemo(() => gregorianToHijri(today, language), [language, today]);

  const countdown = useMemo(() => {
    const todayUtcMs = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
    const targetYear =
      hijriToday.month > 9 || (hijriToday.month === 9 && hijriToday.day > 1)
        ? hijriToday.year + 1
        : hijriToday.year;
    const nextRamadhan = hijriToGregorian(targetYear, 9, 1);

    const syawalYear =
      hijriToday.month > 10 || (hijriToday.month === 10 && hijriToday.day > 1)
        ? hijriToday.year + 1
        : hijriToday.year;
    const nextSyawal = hijriToGregorian(syawalYear, 10, 1);

    const ramadhanUtcMs = Date.UTC(
      nextRamadhan.getFullYear(),
      nextRamadhan.getMonth(),
      nextRamadhan.getDate()
    );
    const syawalUtcMs = Date.UTC(
      nextSyawal.getFullYear(),
      nextSyawal.getMonth(),
      nextSyawal.getDate()
    );

    const daysToRamadhan = Math.max(0, Math.round((ramadhanUtcMs - todayUtcMs) / 86_400_000));
    const daysToSyawal = Math.max(0, Math.round((syawalUtcMs - todayUtcMs) / 86_400_000));

    return {
      isRamadhanNow: hijriToday.month === 9,
      ramadhanDay: hijriToday.day,
      daysToRamadhan,
      nextRamadhanDate: formatDateLong(nextRamadhan, language),
      daysToSyawal,
      nextSyawalDate: formatDateLong(nextSyawal, language),
    };
  }, [hijriToday, language, today]);

  const { schedule, regionSelection } = prayerTracker;
  const subuhSlot = schedule.slots.find((s) => s.key === 'subuh');
  const maghribSlot = schedule.slots.find((s) => s.key === 'maghrib');
  const imsakFormatted = subuhSlot ? addMinutesToTimeFormatted(subuhSlot.timeFormatted, -10) : '04:15';

  return (
    <div className="space-y-4">
      {/* Hero Ramadhan Countdown */}
      <section
        className="rounded-3xl border p-5 sm:p-6 space-y-4"
        style={{
          background:
            'linear-gradient(135deg, var(--nashira-primary) 0%, var(--nashira-primary-container) 100%)',
          borderColor: 'var(--nashira-primary)',
          color: 'var(--nashira-on-primary)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider">
            <MoonStar className="w-4 h-4" />
            <span>{isEn ? 'Ramadhan Worship Hub' : 'Pusat Ibadah Ramadhan'}</span>
          </div>
          <button
            type="button"
            onClick={onOpenRegionPicker}
            className="min-h-[34px] px-3 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'rgba(255,255,255,0.2)',
              color: '#ffffff',
            }}
          >
            <MapPin className="w-3.5 h-3.5" />
            <span>{regionSelection.region.name}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="rounded-2xl p-4" style={{ backgroundColor: 'rgba(0,0,0,0.18)' }}>
            {countdown.isRamadhanNow ? (
              <>
                <div className="text-xs opacity-90">
                  {isEn ? 'Holy Month in Progress' : 'Bulan Suci Berlangsung'}
                </div>
                <div className="text-2xl font-extrabold mt-0.5 tabular-nums">
                  {isEn ? `Day ${countdown.ramadhanDay} of Ramadhan` : `Hari ke-${countdown.ramadhanDay} Ramadhan`}
                </div>
              </>
            ) : (
              <>
                <div className="text-xs opacity-90">
                  {isEn ? `Until 1 Ramadhan (${countdown.nextRamadhanDate})` : `Menuju 1 Ramadhan (${countdown.nextRamadhanDate})`}
                </div>
                <div className="text-2xl font-extrabold mt-0.5 tabular-nums">
                  {countdown.daysToRamadhan} {isEn ? 'Days Left' : 'Hari Lagi'}
                </div>
              </>
            )}
          </div>

          <div className="rounded-2xl p-4" style={{ backgroundColor: 'rgba(0,0,0,0.18)' }}>
            <div className="text-xs opacity-90">
              {isEn ? `Until 1 Shawwal (${countdown.nextSyawalDate})` : `Menuju 1 Syawal (${countdown.nextSyawalDate})`}
            </div>
            <div className="text-2xl font-extrabold mt-0.5 tabular-nums">
              {countdown.daysToSyawal} {isEn ? 'Days Left' : 'Hari Lagi'}
            </div>
          </div>
        </div>
      </section>

      {/* Jadwal Imsakiyah Synced to User Region */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm sm:text-base font-bold">
              {isEn ? 'Today’s Imsakiyah Schedule' : 'Jadwal Imsakiyah Hari Ini'}
            </h2>
            <p className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              {isEn ? 'Synced to' : 'Tersinkron ke wilayah'} {regionSelection.region.name} ({regionSelection.region.timezone})
            </p>
          </div>
          <Sun className="w-5 h-5" style={{ color: 'var(--nashira-primary)' }} />
        </div>

        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2 text-center">
          <div
            className="rounded-2xl border py-2.5 px-2"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              borderColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <div className="text-[11px] font-semibold">Imsak</div>
            <div className="text-sm font-bold tabular-nums mt-0.5">{imsakFormatted}</div>
          </div>
          {schedule.slots.map((slot) => (
            <div
              key={slot.key}
              className="rounded-2xl border py-2.5 px-2"
              style={{
                backgroundColor:
                  slot.key === 'maghrib'
                    ? 'var(--nashira-primary-container)'
                    : 'var(--nashira-surface-container-low)',
                borderColor: slot.key === 'maghrib' ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              }}
            >
              <div className="text-[11px] font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
                {slot.key === 'maghrib'
                  ? isEn
                    ? 'Iftar'
                    : 'Berbuka'
                  : slot.key.charAt(0).toUpperCase() + slot.key.slice(1)}
              </div>
              <div className="text-sm font-bold tabular-nums mt-0.5">{slot.timeFormatted}</div>
            </div>
          ))}
        </div>
        {maghribSlot && (
          <div className="text-xs font-medium" style={{ color: 'var(--nashira-primary)' }}>
            {isEn
              ? `Iftar (Maghrib) time today is at ${maghribSlot.timeFormatted} ${regionSelection.region.timezone}.`
              : `Waktu berbuka puasa (Maghrib) hari ini pukul ${maghribSlot.timeFormatted} ${regionSelection.region.timezone}.`}
          </div>
        )}
      </section>

      {/* Amalan Harian Shortcuts */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <button
          type="button"
          onClick={onOpenQuran}
          className="nashira-tap rounded-3xl border p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
          style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <BookOpen className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">Tadarus Al-Qur’an</div>
              <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                {isEn ? 'Continue khatam by juz & surah' : 'Lanjutkan khataman per juz & surah'}
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
        </button>

        <button
          type="button"
          onClick={() => {
            setTarawihDone((prev) => {
              const next = !prev;
              saveTarawihDoneForDate(todayIso, next);
              return next;
            });
          }}
          className="nashira-tap rounded-3xl border p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
          style={{
            backgroundColor: tarawihDone ? 'var(--nashira-primary-container)' : 'var(--nashira-surface)',
            borderColor: tarawihDone ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
          }}
        >
          <div className="min-w-0">
            <div className="text-sm font-bold">
              {isEn ? 'Tarawih & Witr Prayer' : 'Shalat Tarawih & Witir'}
            </div>
            <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
              {tarawihDone
                ? isEn
                  ? 'Recorded tonight (20 rakaat + 3 witr)'
                  : 'Tercatat malam ini (20 rakaat + 3 witir)'
                : isEn
                  ? 'Tap to mark tonight’s prayer'
                  : 'Ketuk untuk menandai ibadah malam ini'}
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onOpenKalender}
          className="nashira-tap rounded-3xl border p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
          style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Calendar className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {isEn ? 'Sunnah Fasting Calendar' : 'Kalender Puasa Sunnah'}
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                {isEn ? 'Ayyamul Bidh, Shawwal 6 days & Mon-Thu' : 'Lihat Ayyamul Bidh, Syawal 6 hari & Senin-Kamis'}
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
        </button>

        <button
          type="button"
          onClick={onOpenZakat}
          className="nashira-tap rounded-3xl border p-4 text-left flex items-center justify-between gap-3 cursor-pointer"
          style={{ backgroundColor: 'var(--nashira-surface)', borderColor: 'var(--nashira-outline)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <Calculator className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <div className="min-w-0">
              <div className="text-sm font-bold truncate">
                {isEn ? 'Zakat Fitrah & Calculator' : 'Zakat Fitrah & Kalkulator'}
              </div>
              <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                {isEn ? '2.5 kg staple grain per person · Family calculator' : '2,5 kg beras per jiwa · Hitung zakat keluarga'}
              </div>
            </div>
          </div>
          <ArrowRight className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
        </button>
      </div>

      {/* Niat & Doa Ramadhan */}
      <section className="space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold">
            {isEn ? 'Ramadhan Intentions & Supplications' : 'Niat & Doa Utama Ramadhan'}
          </h2>
          <button
            type="button"
            onClick={onOpenTutorialPuasa}
            className="text-xs font-semibold underline cursor-pointer"
            style={{ color: 'var(--nashira-primary)' }}
          >
            {isEn ? 'Open Fasting Fiqh Guide →' : 'Buka Panduan Fiqih Puasa →'}
          </button>
        </div>

        {RAMADHAN_PRAYERS.map((p) => (
          <article
            key={p.id}
            className="rounded-3xl border p-4 space-y-2"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <h3 className="text-xs sm:text-sm font-bold">{p.title}</h3>
            <p dir="rtl" lang="ar" className="font-arabic text-right text-lg leading-[2]">
              {p.arabic}
            </p>
            <p className="text-xs italic font-medium" style={{ color: 'var(--nashira-primary)' }}>
              {p.latin}
            </p>
            <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
              {p.translation}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}
