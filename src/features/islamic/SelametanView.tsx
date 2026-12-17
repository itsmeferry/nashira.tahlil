import { useEffect, useMemo, useState } from 'react';
import {
  BookOpen,
  CalendarCheck,
  Check,
  Copy,
  Download,
  Pencil,
  Play,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import {
  calculateWetonNeptu,
  gregorianToHijri,
} from './KalenderHijriahView';
import {
  SELAMETAN_RECORDS_KEY,
  deleteSelametanFromDeviceCalendar,
  deleteSelametanRemindersByRecord,
  downloadSelametanIcsFile,
  replaceSelametanRemindersForRecord,
  syncSelametanToDeviceCalendar,
  type SelametanDeviceCalendarEvent,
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
  updatedAt?: string;
}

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
    const raw = window.localStorage.getItem(SELAMETAN_RECORDS_KEY);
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
    window.localStorage.setItem(SELAMETAN_RECORDS_KEY, JSON.stringify(records));
  } catch {
    // Ignore storage quota error
  }
  window.dispatchEvent(new CustomEvent('nashira-selametan-records-updated'));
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
  onSyncSelametanRecord?: (
    record: SavedSelametanRecord,
    milestones: SelametanMilestone[]
  ) => void;
  onDeleteSelametanRecord?: (recordId: string) => void;
  onStartSelametanMajelis?: (payload: {
    subjectName: string;
    milestone: SelametanMilestone;
  }) => void;
}

export function buildSelametanSubjectName(
  nama: string,
  relasiBin: 'bin' | 'binti',
  namaOrangTua: string
): string {
  const cleanName = nama.trim();
  const cleanParent = namaOrangTua.trim();
  if (!cleanName) return 'Almarhum / Almarhumah';
  return cleanParent ? `${cleanName} ${relasiBin} ${cleanParent}` : cleanName;
}

export function buildDeviceCalendarEventsForRecord(
  record: SavedSelametanRecord,
  list: SelametanMilestone[]
): SelametanDeviceCalendarEvent[] {
  const subjectName = buildSelametanSubjectName(
    record.nama,
    record.relasiBin,
    record.namaOrangTua
  );
  return list.map((m) => ({
    uid: `slm_${record.id}_${m.key}`,
    milestoneKey: m.key,
    title: `Kirim Doa ${m.dayCountLabel} · ${subjectName}`,
    description: `Selametan ${m.label} untuk ${subjectName} (${m.wetonStr}, Neptu ${m.neptu} · ${m.hijriStr}). Pengingat H-1 aktif.`,
    dateISO: m.iso,
    timeLocal: '18:30',
    location: 'Kediaman Keluarga',
  }));
}

export function SelametanView({
  onOpenTahlil,
  onSyncSelametanRecord,
  onDeleteSelametanRecord,
  onStartSelametanMajelis,
}: SelametanViewProps) {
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
  const [editingRecordId, setEditingRecordId] = useState<string | null>(null);
  const [savedRecords, setSavedRecords] = useState<SavedSelametanRecord[]>(loadSavedSelametan);
  const [copied, setCopied] = useState(false);
  const [lastSyncedIcsPayload, setLastSyncedIcsPayload] = useState<{
    recordId: string;
    subjectName: string;
    events: SelametanDeviceCalendarEvent[];
  } | null>(null);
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

  const displaySubjectName = useMemo(
    () => buildSelametanSubjectName(nama, relasiBin, namaOrangTua),
    [nama, namaOrangTua, relasiBin]
  );

  const resetForm = () => {
    setNama('');
    setRelasiBin('bin');
    setNamaOrangTua('');
    setWafatIso(todayIso);
    setEditingRecordId(null);
  };

  const handleSaveRecord = () => {
    const cleanName = nama.trim();
    if (!cleanName) return;

    const existingTarget = editingRecordId
      ? savedRecords.find((r) => r.id === editingRecordId)
      : undefined;
    const nowIso = new Date().toISOString();
    const entry: SavedSelametanRecord = {
      id: existingTarget?.id ?? `slm_${Date.now()}`,
      nama: cleanName,
      relasiBin,
      namaOrangTua: namaOrangTua.trim(),
      wafatIso,
      createdAt: existingTarget?.createdAt ?? nowIso,
      updatedAt: existingTarget ? nowIso : undefined,
    };

    const parsedDate = new Date(`${entry.wafatIso}T12:00:00`);
    const recordMilestones = calculateSelametanMilestones(
      Number.isNaN(parsedDate.getTime()) ? new Date() : parsedDate
    );
    const subjectName = buildSelametanSubjectName(
      entry.nama,
      entry.relasiBin,
      entry.namaOrangTua
    );

    const next = existingTarget
      ? savedRecords.map((r) => (r.id === entry.id ? entry : r))
      : [entry, ...savedRecords].slice(0, 30);
    setSavedRecords(next);
    persistSavedSelametan(next);

    // 1. Replace / sync H-1 reminders for all 8 milestones (Hari ke-1 s/d 1000 Hari)
    replaceSelametanRemindersForRecord(
      entry.id,
      recordMilestones.map((m) => ({
        milestoneKey: m.key,
        title: `Kirim Doa ${m.dayCountLabel} · ${subjectName}`,
        subjectName,
        eventDateISO: m.iso,
        timeLocal: '18:30',
      }))
    );

    // 2. Automatically sync all 8 milestones into in-app Jadwal Tahlil & App Calendar
    onSyncSelametanRecord?.(entry, recordMilestones);

    // 3. Automatically sync all 8 milestones to Phone Calendar (Android CalendarContract or multi-event .ics)
    const calendarEvents = buildDeviceCalendarEventsForRecord(entry, recordMilestones);
    const syncPayload = {
      recordId: entry.id,
      subjectName,
      events: calendarEvents,
    };
    setLastSyncedIcsPayload(syncPayload);
    const deviceSync = syncSelametanToDeviceCalendar(syncPayload);

    const actionWord = existingTarget ? 'diperbarui' : 'disimpan';
    const calendarDetail =
      deviceSync.mode === 'android-native'
        ? 'Kalender HP (Android), Kalender Aplikasi, Jadwal Tahlil, dan pengingat H-1'
        : 'Kalender Aplikasi, Jadwal Tahlil, pengingat H-1, serta file Kalender HP (.ics)';

    setScheduleNotice(
      `Catatan ${subjectName} ${actionWord}. Rangkaian Hari ke-1 hingga 1000 Hari (${recordMilestones.length} agenda) otomatis tersinkron ke ${calendarDetail}.`
    );
    setEditingRecordId(null);
  };

  const handleStartEditRecord = (rec: SavedSelametanRecord) => {
    setNama(rec.nama);
    setRelasiBin(rec.relasiBin);
    setNamaOrangTua(rec.namaOrangTua);
    setWafatIso(rec.wafatIso);
    setEditingRecordId(rec.id);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleDeleteRecord = (rec: SavedSelametanRecord) => {
    const next = savedRecords.filter((r) => r.id !== rec.id);
    setSavedRecords(next);
    persistSavedSelametan(next);

    // Cascade delete from H-1 reminders, in-app Tahlil schedule & calendar, and Phone Calendar
    deleteSelametanRemindersByRecord(rec.id);
    onDeleteSelametanRecord?.(rec.id);
    deleteSelametanFromDeviceCalendar(rec.id);

    if (editingRecordId === rec.id) {
      resetForm();
    }
    if (lastSyncedIcsPayload?.recordId === rec.id) {
      setLastSyncedIcsPayload(null);
    }

    const subjectName = buildSelametanSubjectName(
      rec.nama,
      rec.relasiBin,
      rec.namaOrangTua
    );
    setScheduleNotice(
      `Catatan ${subjectName} beserta seluruh rangkaian agenda 1–1000 Hari dihapus dari Jadwal Tahlil, pengingat H-1, dan Kalender.`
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
          Hitung otomatis jadwal kirim doa tahlil Geblag (Hari ke-1) hingga Nyewu (1000 Hari). Menyimpan catatan akan menjadwalkan seluruh rangkaian ke Jadwal Majelis, Kalender Aplikasi, &amp; Kalender HP.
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
          borderColor: editingRecordId ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
        }}
      >
        {editingRecordId && (
          <div
            className="rounded-2xl border px-3.5 py-2 flex items-center justify-between gap-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--nashira-primary-container)',
              borderColor: 'var(--nashira-primary)',
              color: 'var(--nashira-on-primary-container)',
            }}
          >
            <span>Mode Edit Catatan Keluarga — jadwal 1–1000 hari akan diperbarui otomatis</span>
            <button
              type="button"
              onClick={resetForm}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                color: 'var(--nashira-text)',
              }}
            >
              <X className="w-3 h-3" />
              <span>Batal</span>
            </button>
          </div>
        )}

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
              {editingRecordId ? (
                <Check className="w-3.5 h-3.5" />
              ) : (
                <Plus className="w-3.5 h-3.5" />
              )}
              <span>{editingRecordId ? 'Simpan Perubahan' : 'Simpan Catatan'}</span>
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
              {savedRecords.map((rec) => {
                const isEditingThis = editingRecordId === rec.id;
                return (
                  <div
                    key={rec.id}
                    className="inline-flex items-center rounded-full border pl-3 pr-1.5 py-1 text-xs gap-1"
                    style={{
                      backgroundColor: isEditingThis
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface-container-low)',
                      borderColor: isEditingThis
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-outline)',
                    }}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setNama(rec.nama);
                        setRelasiBin(rec.relasiBin);
                        setNamaOrangTua(rec.namaOrangTua);
                        setWafatIso(rec.wafatIso);
                        setEditingRecordId(null);
                      }}
                      className="font-semibold cursor-pointer hover:underline mr-1"
                    >
                      {rec.nama}
                      {rec.namaOrangTua ? ` ${rec.relasiBin} ${rec.namaOrangTua}` : ''} ({rec.wafatIso})
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStartEditRecord(rec)}
                      aria-label={`Edit ${rec.nama}`}
                      title={`Edit ${rec.nama}`}
                      className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer hover:opacity-80"
                      style={{ color: 'var(--nashira-primary)' }}
                    >
                      <Pencil className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteRecord(rec)}
                      aria-label={`Hapus ${rec.nama}`}
                      title={`Hapus ${rec.nama}`}
                      className="w-6 h-6 rounded-full flex items-center justify-center cursor-pointer hover:opacity-80"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </section>

      {scheduleNotice && (
        <div
          role="status"
          className="rounded-2xl border px-4 py-2.5 text-xs font-medium flex flex-wrap items-center justify-between gap-2"
          style={{
            backgroundColor: 'var(--nashira-primary-container)',
            borderColor: 'var(--nashira-primary)',
            color: 'var(--nashira-on-primary-container)',
          }}
        >
          <span className="flex-1 min-w-[200px]">{scheduleNotice}</span>
          <div className="flex items-center gap-2 shrink-0">
            {lastSyncedIcsPayload && (
              <button
                type="button"
                onClick={() => downloadSelametanIcsFile(lastSyncedIcsPayload)}
                className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  color: 'var(--nashira-text)',
                }}
              >
                <Download className="w-3 h-3" />
                <span>Unduh .ics</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setScheduleNotice(null)}
              className="text-xs font-semibold underline cursor-pointer shrink-0"
            >
              Tutup
            </button>
          </div>
        </div>
      )}

      {/* Milestones List */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {milestones.map((item) => {
          const isNext = item.key === nextUpcomingKey;
          const isPast = item.iso < todayIso;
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
              {onStartSelametanMajelis && (
                <div className="pt-1 flex justify-end">
                  <button
                    type="button"
                    onClick={() =>
                      onStartSelametanMajelis({
                        subjectName: displaySubjectName,
                        milestone: item,
                      })
                    }
                    className="nashira-tap min-h-[36px] px-3.5 py-1.5 rounded-full text-[11px] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <Play className="w-3 h-3 fill-current shrink-0" />
                    <span>Mulai Sesi Majelis</span>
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
