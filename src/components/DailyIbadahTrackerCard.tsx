import { useEffect, useState } from 'react';
import {
  BookOpenCheck,
  Check,
  Flame,
  Minus,
  Moon,
  Plus,
  Sunrise,
  Sunset,
} from 'lucide-react';
import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import {
  DAILY_PRAYER_CHECK_ORDER,
  TOTAL_MUSHAF_PAGES,
  adjustQadhaDebt,
  advanceKhatamPages,
  estimateKhatamDaysLeft,
  getLocalDateKey,
  loadDailyIbadahRecord,
  loadKhatamFastingState,
  saveDailyIbadahRecord,
  setKhatamPace,
  toggleDailyFast,
  type DailyIbadahRecord,
  type FastKind,
  type KhatamFastingState,
  type KhatamPace,
  type TrackablePrayerId,
} from '../services/dailyIbadahService';
import { recordDzikirActivityDay } from '../services/frameProgressService';

interface DailyIbadahTrackerCardProps {
  timezone: IndonesiaTimezone;
  onOpenQuran?: () => void;
  onOpenWirid?: (mode: 'pagi' | 'petang') => void;
}

export function DailyIbadahTrackerCard({
  timezone,
  onOpenQuran,
  onOpenWirid,
}: DailyIbadahTrackerCardProps) {
  const [record, setRecord] = useState<DailyIbadahRecord>(() => loadDailyIbadahRecord(timezone));
  const [khatamState, setKhatamState] = useState<KhatamFastingState>(loadKhatamFastingState);

  useEffect(() => {
    setRecord(loadDailyIbadahRecord(timezone));
  }, [timezone]);

  useEffect(() => {
    const sync = () => setKhatamState(loadKhatamFastingState());
    window.addEventListener('nashira-khatam-fasting-updated', sync);
    return () => window.removeEventListener('nashira-khatam-fasting-updated', sync);
  }, []);

  const todayKey = getLocalDateKey(timezone);
  const todayFast = khatamState.fastingHistory[todayKey] ?? null;
  const khatamPct = Math.round((khatamState.currentPage / TOTAL_MUSHAF_PAGES) * 100);
  const daysLeft = estimateKhatamDaysLeft(khatamState.currentPage, khatamState.targetPagesPerDay);

  const completedTotal = DAILY_PRAYER_CHECK_ORDER.filter((p) => record.prayers[p.id]).length;
  const wajibCompleted = DAILY_PRAYER_CHECK_ORDER.filter(
    (p) => p.group === 'wajib' && record.prayers[p.id]
  ).length;
  const progressPct = Math.round((completedTotal / DAILY_PRAYER_CHECK_ORDER.length) * 100);

  const togglePrayer = (id: TrackablePrayerId) => {
    const nextVal = !record.prayers[id];
    const updated = saveDailyIbadahRecord({
      ...record,
      prayers: {
        ...record.prayers,
        [id]: nextVal,
      },
    });
    setRecord(updated);
  };

  const adjustTilawah = (delta: number) => {
    const updated = saveDailyIbadahRecord({
      ...record,
      tilawahAyatCount: Math.max(0, record.tilawahAyatCount + delta),
    });
    setRecord(updated);
  };

  const toggleWirid = (kind: 'wiridPagi' | 'wiridPetang') => {
    const nextVal = !record[kind];
    const updated = saveDailyIbadahRecord({
      ...record,
      [kind]: nextVal,
    });
    if (nextVal) recordDzikirActivityDay(record.dateKey);
    setRecord(updated);
  };

  const fastOptions: ReadonlyArray<{ id: FastKind; label: string }> = [
    { id: 'senin-kamis', label: 'Senin/Kamis' },
    { id: 'ayyamul-bidh', label: 'Ayyamul Bidh' },
    { id: 'qadha', label: 'Qadha Ramadhan' },
  ];

  const paceOptions: ReadonlyArray<{ val: KhatamPace; label: string }> = [
    { val: 5, label: '5 hal/hr' },
    { val: 10, label: '10 hal/hr' },
    { val: 20, label: '1 juz/hr' },
  ];

  return (
    <section
      aria-label="Mutaba'ah Ibadah Harian"
      data-home-section="daily-mutabaah"
      className="rounded-[24px] border p-4 sm:p-5 space-y-3.5"
      style={{
        backgroundColor: 'var(--nashira-surface)',
        borderColor: 'var(--nashira-outline)',
        boxShadow: 'var(--nashira-elevation-1)',
      }}
    >
      <div className="flex items-center justify-between gap-2.5">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h2 className="text-sm sm:text-base font-bold tracking-tight">
              Mutaba’ah Ibadah Harian
            </h2>
            {record.streakDays > 0 && (
              <span
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Flame className="w-3 h-3" />
                <span>{record.streakDays} hr</span>
              </span>
            )}
          </div>
          <p className="text-[11px] sm:text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
            {wajibCompleted}/5 sholat wajib · {completedTotal}/7 total hari ini
          </p>
        </div>

        <span
          className="text-xs font-extrabold tabular-nums px-2.5 py-1 rounded-xl"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            color: 'var(--nashira-primary)',
          }}
        >
          {progressPct}%
        </span>
      </div>

      {/* Progress bar */}
      <div
        className="h-1.5 w-full rounded-full overflow-hidden"
        style={{ backgroundColor: 'var(--nashira-surface-container)' }}
      >
        <div
          className="h-full rounded-full transition-all duration-300"
          style={{
            width: `${Math.max(progressPct, 4)}%`,
            backgroundColor: 'var(--nashira-primary)',
          }}
        />
      </div>

      {/* 7 Prayer Checkboxes (5 Wajib + Tahajud & Dhuha) */}
      <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
        {DAILY_PRAYER_CHECK_ORDER.map((item) => {
          const checked = record.prayers[item.id];
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => togglePrayer(item.id)}
              aria-pressed={checked}
              className="nashira-tap min-h-[54px] rounded-2xl border-0 px-1.5 py-2 flex flex-col items-center justify-center gap-1.5 cursor-pointer transition-colors"
              style={{
                backgroundColor: checked
                  ? 'rgb(calc(var(--nashira-primary-container-r)*0.78 + var(--nashira-surface-r)*0.22), calc(var(--nashira-primary-container-g)*0.78 + var(--nashira-surface-g)*0.22), calc(var(--nashira-primary-container-b)*0.78 + var(--nashira-surface-b)*0.22))'
                  : 'var(--nashira-surface-container)',
                color: checked ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                boxShadow: checked ? 'var(--good-shadow-sm)' : 'none',
              }}
            >
              <span
                className="w-[22px] h-[22px] rounded-full flex items-center justify-center shrink-0 transition-colors"
                style={{
                  backgroundColor: checked
                    ? 'var(--nashira-primary)'
                    : 'rgb(calc(var(--nashira-text-muted-r)*0.16 + var(--nashira-surface-r)*0.84), calc(var(--nashira-text-muted-g)*0.16 + var(--nashira-surface-g)*0.84), calc(var(--nashira-text-muted-b)*0.16 + var(--nashira-surface-b)*0.84))',
                  color: checked
                    ? 'var(--nashira-on-primary)'
                    : 'rgba(var(--nashira-text-muted-r), var(--nashira-text-muted-g), var(--nashira-text-muted-b), 0.52)',
                  border: 'none',
                  boxShadow: 'none',
                }}
              >
                <Check className={checked ? 'w-3 h-3 stroke-[3]' : 'w-2.5 h-2.5 stroke-[2]'} />
              </span>
              <span className="text-[10px] font-semibold leading-none truncate max-w-full">
                {item.label}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tilawah Target & Wirid Quick Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-0.5">
        <div
          className="rounded-xl border px-3 py-2 flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--nashira-surface-container)',
            borderColor: 'var(--nashira-outline)',
          }}
        >
          <button
            type="button"
            onClick={() => {
              onOpenQuran?.();
            }}
            className="flex items-center gap-2 min-w-0 text-left cursor-pointer"
          >
            <BookOpenCheck className="w-4 h-4 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <div className="min-w-0">
              <div className="text-[11px] font-semibold truncate">Tilawah Hari Ini</div>
              <div className="text-[10px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                {record.tilawahAyatCount} ayat / halaman
              </div>
            </div>
          </button>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => adjustTilawah(-1)}
              aria-label="Kurangi hitungan tilawah"
              className="nashira-tap w-8 h-8 rounded-lg border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <Minus className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => adjustTilawah(1)}
              aria-label="Tambah hitungan tilawah"
              className="nashira-tap w-8 h-8 rounded-lg flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-1.5">
          <button
            type="button"
            onClick={() => toggleWirid('wiridPagi')}
            onDoubleClick={() => onOpenWirid?.('pagi')}
            aria-pressed={record.wiridPagi}
            className="nashira-tap min-h-[44px] rounded-2xl border-0 px-2.5 py-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold cursor-pointer transition-colors"
            style={{
              backgroundColor: record.wiridPagi
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              color: record.wiridPagi
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
              boxShadow: record.wiridPagi ? 'var(--good-shadow-sm)' : 'none',
            }}
          >
            <Sunrise className="w-4 h-4 shrink-0" strokeWidth={1.9} />
            <span className="truncate">Wirid Pagi</span>
          </button>
          <button
            type="button"
            onClick={() => toggleWirid('wiridPetang')}
            onDoubleClick={() => onOpenWirid?.('petang')}
            aria-pressed={record.wiridPetang}
            className="nashira-tap min-h-[44px] rounded-2xl border-0 px-2.5 py-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold cursor-pointer transition-colors"
            style={{
              backgroundColor: record.wiridPetang
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              color: record.wiridPetang
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
              boxShadow: record.wiridPetang ? 'var(--good-shadow-sm)' : 'none',
            }}
          >
            <Sunset className="w-4 h-4 shrink-0" strokeWidth={1.9} />
            <span className="truncate">Wirid Petang</span>
          </button>
        </div>
      </div>

      {/* Khatam Al-Qur'an Tracker (604 Mushaf Pages) */}
      <div
        className="rounded-2xl border p-3 space-y-2.5"
        style={{
          backgroundColor: 'var(--nashira-surface-container-low)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="min-w-0">
            <div className="text-xs font-bold flex items-center gap-1.5">
              <span>Pelacak Khatam Al-Qur’an</span>
              {khatamState.completedKhatams > 0 && (
                <span className="text-[11px] font-bold" style={{ color: 'var(--nashira-primary)' }}>
                  · {khatamState.completedKhatams}× Khatam
                </span>
              )}
            </div>
            <div className="text-[11px] tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
              Hal {khatamState.currentPage}/{TOTAL_MUSHAF_PAGES} ({khatamPct}%) · Estimasi {daysLeft} hari lagi
            </div>
          </div>

          <div className="flex items-center gap-1">
            {paceOptions.map((p) => {
              const active = khatamState.targetPagesPerDay === p.val;
              return (
                <button
                  key={p.val}
                  type="button"
                  onClick={() => setKhatamState(setKhatamPace(khatamState, p.val))}
                  className="nashira-tap min-h-[30px] px-2 rounded-full border text-[10px] font-semibold cursor-pointer"
                  style={{
                    backgroundColor: active
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-surface)',
                    borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                    color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                  }}
                >
                  {p.label}
                </button>
              );
            })}
          </div>
        </div>

        <div
          className="h-1.5 w-full rounded-full overflow-hidden"
          style={{ backgroundColor: 'var(--nashira-surface-container)' }}
        >
          <div
            className="h-full rounded-full transition-all duration-300"
            style={{
              width: `${Math.max(khatamPct, 2)}%`,
              backgroundColor: 'var(--nashira-primary)',
            }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-[11px]" style={{ color: 'var(--nashira-text-muted)' }}>
            Catat halaman mushaf selesai:
          </span>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setKhatamState(advanceKhatamPages(khatamState, -1))}
              aria-label="Kurangi 1 halaman khatam"
              className="nashira-tap min-h-[34px] px-2.5 rounded-lg border text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              -1
            </button>
            <button
              type="button"
              onClick={() => setKhatamState(advanceKhatamPages(khatamState, 1))}
              aria-label="Tambah 1 halaman khatam"
              className="nashira-tap min-h-[34px] px-2.5 rounded-lg text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              +1 Hal
            </button>
            <button
              type="button"
              onClick={() => setKhatamState(advanceKhatamPages(khatamState, 5))}
              aria-label="Tambah 5 halaman khatam"
              className="nashira-tap min-h-[34px] px-2.5 rounded-lg border text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                borderColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              +5 Hal
            </button>
          </div>
        </div>
      </div>

      {/* Puasa Sunnah & Hutang Qadha Ramadhan */}
      <div
        className="rounded-2xl border p-3 space-y-2"
        style={{
          backgroundColor: 'var(--nashira-surface-container-low)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="text-xs font-bold flex items-center gap-1.5">
            <Moon className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
            <span>Puasa Hari Ini &amp; Qadha</span>
          </div>
          <div className="flex items-center gap-1.5 text-[11px]">
            <span style={{ color: 'var(--nashira-text-muted)' }}>Hutang Qadha:</span>
            <button
              type="button"
              onClick={() => setKhatamState(adjustQadhaDebt(khatamState, -1))}
              aria-label="Kurangi hutang qadha"
              className="w-6 h-6 rounded-md border flex items-center justify-center font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              -
            </button>
            <span className="font-bold tabular-nums min-w-[1.5rem] text-center">
              {khatamState.qadhaDebt} hr
            </span>
            <button
              type="button"
              onClick={() => setKhatamState(adjustQadhaDebt(khatamState, 1))}
              aria-label="Tambah hutang qadha"
              className="w-6 h-6 rounded-md border flex items-center justify-center font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              +
            </button>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {fastOptions.map((opt) => {
            const active = todayFast === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                aria-pressed={active}
                onClick={() => setKhatamState(toggleDailyFast(khatamState, todayKey, opt.id))}
                className="nashira-tap min-h-[38px] px-2 rounded-xl border text-[11px] font-semibold cursor-pointer truncate transition-colors"
                style={{
                  backgroundColor: active
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-surface)',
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
  );
}
