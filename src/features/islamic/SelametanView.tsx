import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  CalendarPlus,
  Check,
  Copy,
  Plus,
  Trash2,
} from 'lucide-react';
import {
  calculateWetonNeptu,
  gregorianToHijri,
} from './KalenderHijriahView';
import {
  loadSelametanH1Reminders,
  upsertSelametanH1Reminder,
} from '../../services/selametanReminderService';

export interface SelametanMilestone {
  key: 'geblag' | '3hari' | '7hari' | '40hari' | '100hari' | 'pendhak1' | 'pendhak2' | 'nyewu';
  label: string;
  dayCountLabel: string;
  offsetDays: number;
  date: Date;
  iso: string;
  masehiStr: string;
  hijriStr: string;
  wetonStr: string;
  neptu: number;
}

export interface SavedSelametanRecord {
  id: string;
  nama: string;
  relasiBin: 'bin' | 'binti';
  namaOrangTua: string;
  wafatIso: string;
  createdAt: string;
}

const SELAMETAN_STORAGE_KEY = 'nashira.selametan.records.v1';

const MILESTONE_DEFS: ReadonlyArray<{
  key: SelametanMilestone['key'];
  label: string;
  dayCountLabel: string;
  offsetDays: number;
}> = [
  { key: 'geblag', label: 'Geblag (Hari Wafat)', dayCountLabel: 'Hari ke-1', offsetDays: 0 },
  { key: '3hari', label: 'Nelung Dino', dayCountLabel: '3 Hari', offsetDays: 2 },
  { key: '7hari', label: 'Mitung Dino', dayCountLabel: '7 Hari', offsetDays: 6 },
  { key: '40hari', label: 'Matang Puluh', dayCountLabel: '40 Hari', offsetDays: 39 },
  { key: '100hari', label: 'Nyatus', dayCountLabel: '100 Hari', offsetDays: 99 },
  { key: 'pendhak1', label: 'Pendhak Pisan (1 Tahun Jawa)', dayCountLabel: '354 Hari', offsetDays: 353 },
  { key: 'pendhak2', label: 'Pendhak Pindho (2 Tahun Jawa)', dayCountLabel: '708 Hari', offsetDays: 707 },
  { key: 'nyewu', label: 'Nyewu (Seribu Hari)', dayCountLabel: '1000 Hari', offsetDays: 999 },
];

export function formatIsoDateLocal(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function calculateSelametanMilestones(wafatDate: Date): SelametanMilestone[] {
  const baseUtcMidday = new Date(
    wafatDate.getFullYear(),
    wafatDate.getMonth(),
    wafatDate.getDate(),
    12,
    0,
    0,
    0
  );

  return MILESTONE_DEFS.map((def) => {
    const target = new Date(baseUtcMidday.getTime());
    target.setDate(target.getDate() + def.offsetDays);

    const hijri = gregorianToHijri(target);
    const weton = calculateWetonNeptu(target);
    const masehiStr = new Intl.DateTimeFormat('id-ID', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }).format(target);

    return {
      key: def.key,
      label: def.label,
      dayCountLabel: def.dayCountLabel,
      offsetDays: def.offsetDays,
      date: target,
      iso: formatIsoDateLocal(target),
      masehiStr,
      hijriStr: `${hijri.day} ${hijri.monthName} ${hijri.year} H`,
      wetonStr: `${weton.hari} ${weton.pasaran}`,
      neptu: weton.neptu,
    };
  });
}

function loadSavedSelametan(): SavedSelametanRecord[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(SELAMETAN_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as unknown;
    return Array.isArray(parsed) ? (parsed as SavedSelametanRecord[]) : [];
  } catch {
    return [];
  }
}

function persistSavedSelametan(records: SavedSelametanRecord[]) {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(SELAMETAN_STORAGE_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota error
  }
}

export interface SelametanScheduleDraft {
  title: string;
  dateISO: string;
  timeLocal: string;
  location: string;
  notes: string;
  tahlilVersionLabel?: string;
  milestoneKey: string;
}

interface SelametanViewProps {
  onOpenTahlil?: () => void;
  onScheduleMilestone?: (draft: SelametanScheduleDraft) => void;
}

export function SelametanView({ onOpenTahlil, onScheduleMilestone }: SelametanViewProps) {
  const [todayIso, setTodayIso] = useState(() => formatIsoDateLocal(new Date()));

  useEffect(() => {
    const syncToday = () => {
      const next = formatIsoDateLocal(new Date());
      setTodayIso((prev) => (prev === next ? prev : next));
    };
    const onVis = () => {
      if (document.visibilityState === 'visible') syncToday();
    };
    const interval = window.setInterval(syncToday, 60_000);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);

  const [nama, setNama] = useState('');
  const [relasiBin, setRelasiBin] = useState<'bin' | 'binti'>('bin');
  const [namaOrangTua, setNamaOrangTua] = useState('');
  const [wafatIso, setWafatIso] = useState(todayIso);
  const [savedRecords, setSavedRecords] = useState<SavedSelametanRecord[]>(loadSavedSelametan);
  const [copied, setCopied] = useState(false);
  const [scheduledKeys, setScheduledKeys] = useState<Record<string, boolean>>(() => {
    const existing = loadSelametanH1Reminders();
    const map: Record<string, boolean> = {};
    for (const r of existing) map[`${r.milestoneKey}:${r.eventDateISO}`] = true;
    return map;
  });
  const [scheduleNotice, setScheduleNotice] = useState<string | null>(null);

  const parsedWafatDate = useMemo(() => {
    const d = new Date(`${wafatIso}T12:00:00`);
    return Number.isNaN(d.getTime()) ? new Date() : d;
  }, [wafatIso]);

  const milestones = useMemo(
    () => calculateSelametanMilestones(parsedWafatDate),
    [parsedWafatDate]
  );

  const nextUpcomingKey = useMemo(() => {
    const hit = milestones.find((m) => m.iso >= todayIso);
    return hit?.key ?? null;
  }, [milestones, todayIso]);

  const displaySubjectName = useMemo(() => {
    const cleanName = nama.trim();
    const cleanParent = namaOrangTua.trim();
    if (!cleanName) return 'Almarhum / Almarhumah';
    return cleanParent ? `${cleanName} ${relasiBin} ${cleanParent}` : cleanName;
  }, [nama, namaOrangTua, relasiBin]);

  const handleSaveRecord = () => {
    const cleanName = nama.trim();
    if (!cleanName) return;
    const entry: SavedSelametanRecord = {
      id: `slm_${Date.now()}`,
      nama: cleanName,
      relasiBin,
      namaOrangTua: namaOrangTua.trim(),
      wafatIso,
      createdAt: new Date().toISOString(),
    };
    const next = [entry, ...savedRecords].slice(0, 30);
    setSavedRecords(next);
    persistSavedSelametan(next);
  };

  const handleDeleteRecord = (id: string) => {
    const next = savedRecords.filter((r) => r.id !== id);
    setSavedRecords(next);
    persistSavedSelametan(next);
  };

  const handleScheduleToMajelis = (item: SelametanMilestone) => {
    const cleanSubject =
      displaySubjectName === 'Almarhum / Almarhumah'
        ? 'Keluarga Tercinta'
        : displaySubjectName;
    const title = `Kirim Doa ${item.dayCountLabel} · ${cleanSubject}`;
    const notes = `Selametan ${item.label} (${item.wetonStr}, Neptu ${item.neptu} · ${item.hijriStr}). Pengingat H-1 aktif.`;

    upsertSelametanH1Reminder({
      milestoneKey: item.key,
      title,
      subjectName: cleanSubject,
      eventDateISO: item.iso,
      timeLocal: '18:30',
    });

    onScheduleMilestone?.({
      title,
      dateISO: item.iso,
      timeLocal: '18:30',
      location: 'Kediaman Keluarga',
      notes,
      tahlilVersionLabel: 'Tahlil Lengkap',
      milestoneKey: item.key,
    });

    setScheduledKeys((prev) => ({ ...prev, [`${item.key}:${item.iso}`]: true }));
    setScheduleNotice(
      `Agenda "${title}" ditambahkan ke Jadwal Majelis & pengingat H-1 telah diaktifkan.`
    );
  };

  const handleCopySummary = async () => {
    const lines = [
      `Jadwal Peringatan Tahlil & Selametan`,
      `Almarhum/ah: ${displaySubjectName}`,
      ``,
      ...milestones.map(
        (m) =>
          `• ${m.dayCountLabel} (${m.label}): ${m.masehiStr} · ${m.wetonStr} (Neptu ${m.neptu}) · ${m.hijriStr}`
      ),
    ];
    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard unavailability
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs sm:text-sm flex-1 min-w-[200px]" style={{ color: 'var(--nashira-text-muted)' }}>
          Hitung otomatis jadwal kirim doa tahlil Geblag, 3, 7, 40, 100 hari, Pendhak 1–2, hingga Nyewu lengkap dengan Hijriah &amp; Weton Jawa.
        </p>

        {onOpenTahlil && (
          <button
            type="button"
            onClick={onOpenTahlil}
            className="nashira-tap min-h-[40px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>Buka Bacaan Tahlil</span>
          </button>
        )}
      </div>

      {/* Input Card */}
      <section
        className="rounded-3xl border p-4 sm:p-5 space-y-3"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <div className="grid grid-cols-1 sm:grid-cols-12 gap-3">
          <label className="sm:col-span-5 space-y-1">
            <span className="text-xs font-semibold block">Nama Almarhum / Almarhumah</span>
            <input
              type="text"
              value={nama}
              onChange={(e) => setNama(e.target.value)}
              placeholder="Contoh: H. Ahmad Fauzi"
              className="w-full min-h-[42px] px-3 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </label>

          <label className="sm:col-span-2 space-y-1">
            <span className="text-xs font-semibold block">Nasab</span>
            <select
              value={relasiBin}
              onChange={(e) => setRelasiBin(e.target.value === 'binti' ? 'binti' : 'bin')}
              className="w-full min-h-[42px] px-3 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              <option value="bin">bin</option>
              <option value="binti">binti</option>
            </select>
          </label>

          <label className="sm:col-span-5 space-y-1">
            <span className="text-xs font-semibold block">Nama Orang Tua (Opsional)</span>
            <input
              type="text"
              value={namaOrangTua}
              onChange={(e) => setNamaOrangTua(e.target.value)}
              placeholder="Contoh: Bpk. Abdul Hamid"
              className="w-full min-h-[42px] px-3 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </label>
        </div>

        <div className="flex flex-wrap items-end justify-between gap-3">
          <label className="w-full sm:w-64 space-y-1">
            <span className="text-xs font-semibold block">Tanggal Wafat (Geblag / Hari ke-1)</span>
            <input
              type="date"
              value={wafatIso}
              onChange={(e) => setWafatIso(e.target.value)}
              className="w-full min-h-[42px] px-3 rounded-xl border text-sm tabular-nums"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSaveRecord}
              disabled={!nama.trim()}
              className="nashira-tap min-h-[42px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Simpan Catatan</span>
            </button>

            <button
              type="button"
              onClick={() => {
                void handleCopySummary();
              }}
              className="nashira-tap min-h-[42px] px-4 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              <span>{copied ? 'Tersalin!' : 'Salin Jadwal'}</span>
            </button>
          </div>
        </div>

        {savedRecords.length > 0 && (
          <div className="pt-2 border-t space-y-2" style={{ borderColor: 'var(--nashira-outline)' }}>
            <div className="text-[11px] font-bold uppercase tracking-wider" style={{ color: 'var(--nashira-text-muted)' }}>
              Catatan Keluarga Tersimpan ({savedRecords.length})
            </div>
            <div className="flex flex-wrap gap-2">
              {savedRecords.map((rec) => (
                <div
                  key={rec.id}
                  className="inline-flex items-center rounded-full border pl-3 pr-1.5 py-1 text-xs gap-1.5"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container-low)',
                    borderColor: 'var(--nashira-outline)',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setNama(rec.nama);
                      setRelasiBin(rec.relasiBin);
                      setNamaOrangTua(rec.namaOrangTua);
                      setWafatIso(rec.wafatIso);
                    }}
                    className="font-semibold cursor-pointer hover:underline"
                  >
                    {rec.nama}
                    {rec.namaOrangTua ? ` ${rec.relasiBin} ${rec.namaOrangTua}` : ''} ({rec.wafatIso})
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteRecord(rec.id)}
                    aria-label={`Hapus ${rec.nama}`}
                    className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer hover:opacity-80"
                    style={{ color: 'var(--nashira-text-muted)' }}
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}
      </section>

      {scheduleNotice && (
        <div
          role="status"
          className="rounded-2xl border px-4 py-2.5 text-xs font-medium flex items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <span>{scheduleNotice}</span>
          <button
            type="button"
            onClick={() => setScheduleNotice(null)}
            className="text-xs font-semibold underline cursor-pointer shrink-0"
          >
            Tutup
          </button>
        </div>
      )}

      {/* Milestones List */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {milestones.map((item) => {
          const isNext = item.key === nextUpcomingKey;
          const isPast = item.iso < todayIso;
          const isScheduled = Boolean(scheduledKeys[`${item.key}:${item.iso}`]);
          return (
            <div
              key={item.key}
              className="rounded-2xl border p-4 space-y-2 transition-colors"
              style={{
                backgroundColor: isNext
                  ? 'var(--nashira-primary-container)'
                  : 'var(--nashira-surface)',
                borderColor: isNext ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                color: isNext ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                opacity: isPast ? 0.78 : 1,
              }}
            >
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 min-w-0">
                  <CalendarCheck className="w-4 h-4 shrink-0" style={{ color: isNext ? 'inherit' : 'var(--nashira-primary)' }} />
                  <span className="text-sm font-bold truncate">{item.dayCountLabel}</span>
                </div>
                <span
                  className="text-[11px] font-semibold shrink-0"
                  style={{
                    color: isNext ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text-muted)',
                  }}
                >
                  {isNext ? `Terdekat · ${item.label}` : item.label}
                </span>
              </div>

              <div className="text-sm font-bold leading-snug">{item.masehiStr}</div>
              <div className="text-xs opacity-90">
                Weton: <span className="font-semibold">{item.wetonStr}</span> (Neptu {item.neptu}) · {item.hijriStr}
              </div>
              {isNext && (
                <div className="text-[11px] font-medium opacity-85 pt-0.5">
                  Agenda: {item.label} — {displaySubjectName}
                </div>
              )}

              {!isPast && (
                <div className="pt-1">
                  <button
                    type="button"
                    onClick={() => handleScheduleToMajelis(item)}
                    className="nashira-tap min-h-[38px] px-3.5 py-1.5 rounded-full border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: isScheduled
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-surface-container)',
                      borderColor: isScheduled ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: isScheduled ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                    }}
                  >
                    {isScheduled ? (
                      <Check className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <CalendarPlus className="w-3.5 h-3.5 shrink-0" style={{ color: 'var(--nashira-primary)' }} />
                    )}
                    <span>{isScheduled ? 'Terjadwal + Pengingat H-1' : 'Jadwalkan ke Majelis'}</span>
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </section>
    </div>
  );
}
