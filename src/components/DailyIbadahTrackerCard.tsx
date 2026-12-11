import { useEffect, useState } from 'react';
import { BookOpenCheck, Check, Flame, Minus, Plus, Sparkles } from 'lucide-react';
import type { IndonesiaTimezone } from '../data/indonesiaRegions';
import {
  DAILY_PRAYER_CHECK_ORDER,
  loadDailyIbadahRecord,
  saveDailyIbadahRecord,
  type DailyIbadahRecord,
  type TrackablePrayerId,
} from '../services/dailyIbadahService';
import { triggerHaptic } from '../services/hapticService';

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

  useEffect(() => {
    setRecord(loadDailyIbadahRecord(timezone));
  }, [timezone]);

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
    const allFiveDone =
      updated.prayers.subuh &&
      updated.prayers.dzuhur &&
      updated.prayers.ashar &&
      updated.prayers.maghrib &&
      updated.prayers.isya;
    triggerHaptic(nextVal && allFiveDone ? 'success' : 'light');
    setRecord(updated);
  };

  const adjustTilawah = (delta: number) => {
    triggerHaptic('light');
    const updated = saveDailyIbadahRecord({
      ...record,
      tilawahAyatCount: Math.max(0, record.tilawahAyatCount + delta),
    });
    setRecord(updated);
  };

  const toggleWirid = (kind: 'wiridPagi' | 'wiridPetang') => {
    const nextVal = !record[kind];
    triggerHaptic(nextVal ? 'success' : 'light');
    const updated = saveDailyIbadahRecord({
      ...record,
      [kind]: nextVal,
    });
    setRecord(updated);
  };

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
              className="nashira-tap min-h-[44px] rounded-xl border px-1.5 py-1.5 flex flex-col items-center justify-center gap-1 cursor-pointer transition-colors"
              style={{
                backgroundColor: checked
                  ? 'color-mix(in srgb, var(--nashira-primary-container) 70%, var(--nashira-surface))'
                  : 'var(--nashira-surface-container)',
                borderColor: checked ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: checked ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
              }}
            >
              <span
                className="w-4 h-4 rounded-full border flex items-center justify-center shrink-0"
                style={{
                  backgroundColor: checked ? 'var(--nashira-primary)' : 'transparent',
                  borderColor: checked ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  color: checked ? 'var(--nashira-on-primary)' : 'transparent',
                }}
              >
                <Check className="w-2.5 h-2.5 stroke-[3]" />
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
              triggerHaptic('light');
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
              className="nashira-tap w-7 h-7 rounded-lg border flex items-center justify-center cursor-pointer"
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
              className="nashira-tap w-7 h-7 rounded-lg flex items-center justify-center cursor-pointer"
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
            className="nashira-tap rounded-xl border px-2.5 py-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold cursor-pointer"
            style={{
              backgroundColor: record.wiridPagi
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              borderColor: record.wiridPagi ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              color: record.wiridPagi
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Wirid Pagi</span>
          </button>
          <button
            type="button"
            onClick={() => toggleWirid('wiridPetang')}
            onDoubleClick={() => onOpenWirid?.('petang')}
            aria-pressed={record.wiridPetang}
            className="nashira-tap rounded-xl border px-2.5 py-2 flex items-center justify-center gap-1.5 text-[11px] font-semibold cursor-pointer"
            style={{
              backgroundColor: record.wiridPetang
                ? 'var(--nashira-primary-container)'
                : 'var(--nashira-surface-container)',
              borderColor: record.wiridPetang ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
              color: record.wiridPetang
                ? 'var(--nashira-on-primary-container)'
                : 'var(--nashira-text)',
            }}
          >
            <Sparkles className="w-3.5 h-3.5 shrink-0" />
            <span className="truncate">Wirid Petang</span>
          </button>
        </div>
      </div>
    </section>
  );
}
