import { useEffect, useMemo, useState } from 'react';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Clock,
  History,
  MapPin,
  Pencil,
  Play,
  Plus,
  Search,
  Share2,
  Trash2,
  UserCheck,
} from 'lucide-react';
import {
  OFFICER_ROLE_METADATA,
  type ActivityHistoryRecord,
  type OfficerRoleKey,
  type TahlilSchedule,
} from '../../../shared/domain/models';
import { EmptyAndErrorState } from '../../components/EmptyAndErrorState';
import { MajelisInvitationModal } from '../../components/MajelisInvitationModal';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';
import { loadCustomTahlilTemplates } from '../../data/tahlilVersions';

export type JadwalSubView =
  | { type: 'calendar' }
  | { type: 'history' }
  | { type: 'detail'; scheduleId: string }
  | { type: 'form'; editingId: string | null };

const MONTH_NAMES_ID = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];
const DAY_LABELS_ID = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

function formatDateID(dateISO: string): string {
  const parsed = new Date(`${dateISO}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return dateISO;
  return new Intl.DateTimeFormat('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(parsed);
}

interface JadwalViewProps {
  language: AppLanguageCode;
  activeWorkspaceName?: string | null;
  subView: JadwalSubView;
  onChangeSubView: (view: JadwalSubView) => void;
  schedules: TahlilSchedule[];
  history: ActivityHistoryRecord[];
  onSaveSchedule: (data: {
    id?: string;
    title: string;
    dateISO: string;
    timeLocal: string;
    location: string;
    notes: string;
    tahlilVersionLabel?: string;
  }) => void;
  onUpdateScheduleStatus: (scheduleId: string, status: 'completed' | 'cancelled') => void;
  onDeleteSchedule: (scheduleId: string) => void;
  onOpenManualAssign: (scheduleId: string) => void;
  onStartMajelisSession?: (schedule: TahlilSchedule) => void;
}

export function JadwalView({
  language,
  activeWorkspaceName,
  subView,
  onChangeSubView,
  schedules,
  history,
  onSaveSchedule,
  onUpdateScheduleStatus,
  onDeleteSchedule,
  onOpenManualAssign,
  onStartMajelisSession,
}: JadwalViewProps) {
  const t = useAppStrings(language);
  const [todayDate, setTodayDate] = useState(() => new Date());
  useEffect(() => {
    const syncToday = () => {
      const now = new Date();
      setTodayDate((prev) =>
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
    const interval = window.setInterval(syncToday, 60_000);
    document.addEventListener('visibilitychange', onVis);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener('visibilitychange', onVis);
    };
  }, []);
  const initialTodayISO = `${todayDate.getFullYear()}-${String(todayDate.getMonth() + 1).padStart(2, '0')}-${String(todayDate.getDate()).padStart(2, '0')}`;
  const [year, setYear] = useState(todayDate.getFullYear());
  const [month, setMonth] = useState(todayDate.getMonth());
  const [selectedDay, setSelectedDay] = useState<number | null>(null);
  const [historyQuery, setHistoryQuery] = useState('');
  const [confirmDeleteScheduleId, setConfirmDeleteScheduleId] = useState<string | null>(null);
  const [invitationSchedule, setInvitationSchedule] = useState<TahlilSchedule | null>(null);

  // Form state for SCR-013
  const editingSchedule =
    subView.type === 'form' && subView.editingId
      ? schedules.find((s) => s.id === subView.editingId) ?? null
      : null;

  const [formTitle, setFormTitle] = useState(editingSchedule?.title ?? 'Tahlil Rutin');
  const [formDate, setFormDate] = useState(editingSchedule?.dateISO ?? initialTodayISO);
  const [formTime, setFormTime] = useState(editingSchedule?.timeLocal ?? '19:30');
  const [formLocation, setFormLocation] = useState(editingSchedule?.location ?? '');
  const [formNotes, setFormNotes] = useState(editingSchedule?.notes ?? '');
  const [formTahlilVersion, setFormTahlilVersion] = useState(
    editingSchedule?.tahlilVersionLabel ?? 'Tahlil Ringkas'
  );

  const tahlilVersionOptions = useMemo(() => {
    const customs = loadCustomTahlilTemplates().map((tpl) => `Kustom: ${tpl.name}`);
    return ['Tahlil Ringkas', 'Tahlil Lengkap', ...customs];
  }, []);

  useEffect(() => {
    setConfirmDeleteScheduleId(null);
    if (subView.type !== 'form') return;
    const target = subView.editingId
      ? schedules.find((s) => s.id === subView.editingId) ?? null
      : null;
    setFormTitle(target?.title ?? 'Tahlil Rutin');
    setFormDate(target?.dateISO ?? initialTodayISO);
    setFormTime(target?.timeLocal ?? '19:30');
    setFormLocation(target?.location ?? '');
    setFormNotes(target?.notes ?? '');
    setFormTahlilVersion(target?.tahlilVersionLabel ?? 'Tahlil Ringkas');
  }, [subView, schedules, initialTodayISO]);

  const openForm = (editingId: string | null) => {
    const target = editingId ? schedules.find((s) => s.id === editingId) : null;
    setFormTitle(target?.title ?? 'Tahlil Rutin');
    setFormDate(target?.dateISO ?? initialTodayISO);
    setFormTime(target?.timeLocal ?? '19:30');
    setFormLocation(target?.location ?? '');
    setFormNotes(target?.notes ?? '');
    setFormTahlilVersion(target?.tahlilVersionLabel ?? 'Tahlil Ringkas');
    onChangeSubView({ type: 'form', editingId });
  };

  const daysInMonth = useMemo(() => new Date(year, month + 1, 0).getDate(), [year, month]);
  const firstWeekday = useMemo(() => new Date(year, month, 1).getDay(), [year, month]);

  const monthPrefix = `${year}-${String(month + 1).padStart(2, '0')}`;
  const scheduledInMonth = useMemo(
    () =>
      schedules.filter(
        (s) => s.status === 'scheduled' && s.dateISO.startsWith(monthPrefix)
      ),
    [schedules, monthPrefix]
  );

  const dayHasEvent = (day: number) => {
    const iso = `${monthPrefix}-${String(day).padStart(2, '0')}`;
    return schedules.some((s) => s.dateISO === iso && s.status === 'scheduled');
  };

  // SCR-013 — Create / Edit Event
  if (subView.type === 'form') {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
          {activeWorkspaceName
            ? `Lengkapi rincian pertemuan untuk ${activeWorkspaceName}.`
            : 'Lengkapi rincian pertemuan jadwal tahlil di perangkat Anda.'}
        </p>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveSchedule({
              id: editingSchedule?.id,
              title: formTitle.trim() || 'Tahlil Rutin',
              dateISO: formDate,
              timeLocal: formTime,
              location: formLocation.trim() || activeWorkspaceName || 'Rumah Warga',
              notes: formNotes.trim(),
              tahlilVersionLabel: formTahlilVersion,
            });
            onChangeSubView({ type: 'calendar' });
          }}
          className="rounded-3xl border p-6 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Nama Kegiatan</span>
            <input
              type="text"
              required
              value={formTitle}
              onChange={(e) => setFormTitle(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Tanggal Lokal</span>
              <input
                type="date"
                required
                value={formDate}
                onChange={(e) => setFormDate(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm tabular-nums"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
            </label>
            <label className="block space-y-1.5 text-sm">
              <span className="font-medium">Waktu (WIB)</span>
              <input
                type="time"
                required
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm tabular-nums"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
            </label>
          </div>

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Lokasi / Tuan Rumah</span>
            <input
              type="text"
              required
              value={formLocation}
              onChange={(e) => setFormLocation(e.target.value)}
              placeholder="Contoh: Musholla Al-Ikhlas / Kediaman Bapak Ahmad"
              className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Versi Bacaan Tahlil</span>
            <select
              value={formTahlilVersion}
              onChange={(e) => setFormTahlilVersion(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
                color: 'var(--nashira-text)',
              }}
            >
              {tahlilVersionOptions.map((opt) => (
                <option key={opt} value={opt}>
                  {opt}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Catatan Tambahan</span>
            <textarea
              rows={3}
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Contoh: Dzikir rutin malam Sabtu"
              className="w-full p-3.5 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => onChangeSubView({ type: 'calendar' })}
              className="min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              {t.jadwal.cancelBtn}
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              {t.jadwal.saveBtn}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // SCR-014 — Event Detail
  if (subView.type === 'detail') {
    const schedule = schedules.find((s) => s.id === subView.scheduleId);
    if (!schedule) {
      return (
        <EmptyAndErrorState
          variant="empty-schedule"
          onAction={() => onChangeSubView({ type: 'calendar' })}
        />
      );
    }

    return (
      <div className="max-w-3xl mx-auto space-y-5">
        <div
          className="rounded-3xl border p-6 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="space-y-1">
              <div className="text-xs font-medium" style={{ color: 'var(--nashira-primary)' }}>
                Detail Jadwal · {schedule.status === 'scheduled' ? 'Terjadwal' : schedule.status === 'completed' ? 'Selesai' : 'Dibatalkan'}
              </div>
              <h1 className="text-2xl font-bold">{schedule.title}</h1>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {onStartMajelisSession && (
                <button
                  type="button"
                  onClick={() => onStartMajelisSession(schedule)}
                  className="nashira-tap min-h-[40px] px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Mulai Sesi Majelis</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setInvitationSchedule(schedule)}
                className="nashira-tap min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  borderColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Bagikan Undangan</span>
              </button>
              <button
                type="button"
                onClick={() => openForm(schedule.id)}
                className="min-h-[40px] px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Ubah Info</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            <div className="flex items-center gap-2 tabular-nums">
              <Clock className="w-4 h-4 shrink-0" />
              <span>{formatDateID(schedule.dateISO)} · {schedule.timeLocal.replace(':', '.')} WIB</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 shrink-0" />
              <span>{schedule.location}</span>
            </div>
          </div>

          {schedule.tahlilVersionLabel && (
            <div className="text-xs font-semibold pt-2 border-t flex items-center gap-2" style={{ borderColor: 'var(--nashira-outline)', color: 'var(--nashira-primary)' }}>
              <span>Versi Bacaan: {schedule.tahlilVersionLabel}</span>
            </div>
          )}

          {schedule.notes && (
            <p className="text-sm pt-2 border-t" style={{ borderColor: 'var(--nashira-outline)', color: 'var(--nashira-text-muted)' }}>
              {schedule.notes}
            </p>
          )}
        </div>

        {/* Assigned 4 Officers */}
        <div
          className="rounded-3xl border p-6 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">Penugasan 4 Peran Resmi</h2>
            <button
              type="button"
              onClick={() => onOpenManualAssign(schedule.id)}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              <UserCheck className="w-4 h-4" />
              <span>Atur Petugas</span>
            </button>
          </div>

          <div className="divide-y" style={{ borderColor: 'var(--nashira-outline)' }}>
            {(Object.keys(OFFICER_ROLE_METADATA) as OfficerRoleKey[]).map((roleKey) => {
              const slot = schedule.assignments[roleKey];
              return (
                <div
                  key={roleKey}
                  className="py-3 flex items-center justify-between gap-3 text-sm"
                  style={{ borderColor: 'var(--nashira-outline)' }}
                >
                  <div>
                    <div className="font-medium">{OFFICER_ROLE_METADATA[roleKey].label}</div>
                    <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                      {slot
                        ? `${slot.mode === 'auto' ? 'Rotasi otomatis' : 'Penunjukan manual'}${slot.overrideReason ? ` · ${slot.overrideReason}` : ''}`
                        : 'Belum ditunjuk'}
                    </div>
                  </div>
                  <div className="font-semibold">
                    {slot ? slot.officerNameSnapshot : '—'}
                  </div>
                </div>
              );
            })}
          </div>

          {schedule.status === 'scheduled' && (
            <div className="space-y-3 pt-3 border-t" style={{ borderColor: 'var(--nashira-outline)' }}>
              {confirmDeleteScheduleId === schedule.id && (
                <div
                  className="rounded-2xl border p-4 space-y-3 text-xs"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-primary)',
                  }}
                >
                  <p className="font-medium">
                    Hapus jadwal <strong>{schedule.title}</strong> secara permanen tanpa mengarsipkan ke riwayat?
                  </p>
                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteScheduleId(null)}
                      className="min-h-[40px] px-3.5 rounded-xl border font-medium cursor-pointer"
                      style={{ borderColor: 'var(--nashira-outline)' }}
                    >
                      Batal
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSchedule(schedule.id);
                        setConfirmDeleteScheduleId(null);
                        onChangeSubView({ type: 'calendar' });
                      }}
                      className="min-h-[40px] px-4 rounded-xl font-semibold cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      Ya, Hapus Jadwal
                    </button>
                  </div>
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmDeleteScheduleId(schedule.id)}
                  className="min-h-[44px] px-4 py-2 rounded-xl border text-xs font-medium flex items-center gap-1.5 cursor-pointer"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                    color: 'var(--nashira-text-muted)',
                  }}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Hapus Jadwal</span>
                </button>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateScheduleStatus(schedule.id, 'cancelled');
                      onChangeSubView({ type: 'history' });
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl border text-xs font-medium cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    Batalkan Acara
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateScheduleStatus(schedule.id, 'completed');
                      onChangeSubView({ type: 'history' });
                    }}
                    className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    Tandai Selesai (Arsipkan)
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
        <MajelisInvitationModal
          open={Boolean(invitationSchedule)}
          schedule={invitationSchedule}
          onClose={() => setInvitationSchedule(null)}
        />
      </div>
    );
  }

  // Top Header Switcher between SCR-012 Calendar & SCR-019 History
  const topSwitcher = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        className="inline-flex p-1 rounded-xl border"
        style={{
          backgroundColor: 'var(--nashira-surface-container)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        <button
          type="button"
          onClick={() => onChangeSubView({ type: 'calendar' })}
          className="min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: subView.type === 'calendar' ? 'var(--nashira-surface)' : 'transparent',
            color: subView.type === 'calendar' ? 'var(--nashira-text)' : 'var(--nashira-text-muted)',
          }}
        >
          <CalendarIcon className="w-4 h-4" />
          <span>{t.jadwal.calendarTab}</span>
        </button>
        <button
          type="button"
          onClick={() => onChangeSubView({ type: 'history' })}
          className="min-h-[40px] px-4 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
          style={{
            backgroundColor: subView.type === 'history' ? 'var(--nashira-surface)' : 'transparent',
            color: subView.type === 'history' ? 'var(--nashira-text)' : 'var(--nashira-text-muted)',
          }}
        >
          <History className="w-4 h-4" />
          <span className="tabular-nums">{t.jadwal.historyTab} ({history.length})</span>
        </button>
      </div>

      <button
        type="button"
        onClick={() => openForm(null)}
        className="min-h-[44px] px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
        style={{
          backgroundColor: 'var(--nashira-primary)',
          color: 'var(--nashira-on-primary)',
        }}
      >
        <Plus className="w-4 h-4" />
        <span>{t.jadwal.addEventBtn.replace(/^\+\s*/, '')}</span>
      </button>
    </div>
  );

  // SCR-019 — Activity History
  if (subView.type === 'history') {
    const filteredHistory = history.filter((item) => {
      const q = historyQuery.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.actualRunNotes.toLowerCase().includes(q)
      );
    });

    return (
      <div className="space-y-5">
        {topSwitcher}

        <div className="relative">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--nashira-text-muted)' }}
          />
          <input
            type="search"
            value={historyQuery}
            onChange={(e) => setHistoryQuery(e.target.value)}
            placeholder={t.jadwal.searchHistoryPlaceholder}
            aria-label={t.jadwal.searchHistoryPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border text-sm"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          />
        </div>

        <div className="space-y-3">
          {filteredHistory.map((item) => (
            <article
              key={item.id}
              className="rounded-2xl border p-4 sm:p-5 space-y-2"
              style={{
                backgroundColor: 'var(--nashira-surface)',
                borderColor: 'var(--nashira-outline)',
                boxShadow: 'var(--nashira-elevation-1)',
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-xs tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                  {formatDateID(item.dateISO)} · {item.timeLocal.replace(':', '.')} WIB · {item.location}
                </div>
                <span
                  className="text-xs font-semibold"
                  style={{
                    color:
                      item.status === 'completed'
                        ? 'var(--nashira-primary)'
                        : 'var(--nashira-text-muted)',
                  }}
                >
                  {item.status === 'completed' ? 'Selesai' : 'Dibatalkan'}
                </span>
              </div>
              <h2 className="text-base font-semibold">{item.title}</h2>
              {item.actualRunNotes && (
                <p className="text-xs leading-relaxed" style={{ color: 'var(--nashira-text-muted)' }}>
                  {item.actualRunNotes}
                </p>
              )}
              <div className="text-xs pt-2 border-t flex flex-wrap gap-x-4 gap-y-1" style={{ borderColor: 'var(--nashira-outline)', color: 'var(--nashira-text-muted)' }}>
                {(Object.keys(OFFICER_ROLE_METADATA) as OfficerRoleKey[]).map((rk) => (
                  <span key={rk}>
                    {OFFICER_ROLE_METADATA[rk].shortLabel}:{' '}
                    <strong style={{ color: 'var(--nashira-text)' }}>
                      {item.assignmentsSnapshot[rk]?.officerNameSnapshot ?? '—'}
                    </strong>
                  </span>
                ))}
              </div>
            </article>
          ))}
        </div>
      </div>
    );
  }

  // SCR-012 — Schedule Calendar & Upcoming Events
  const upcomingAll = schedules
    .filter((s) => s.status === 'scheduled')
    .sort((a, b) => a.dateISO.localeCompare(b.dateISO));
  const selectedDayISO =
    selectedDay !== null ? `${monthPrefix}-${String(selectedDay).padStart(2, '0')}` : null;
  const upcoming = selectedDayISO
    ? upcomingAll.filter((s) => s.dateISO === selectedDayISO)
    : upcomingAll;

  return (
    <div className="space-y-5">
      {topSwitcher}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* CMP-09: Monthly Calendar Grid */}
        <section
          className="lg:col-span-6 rounded-3xl border p-5 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              aria-label="Bulan sebelumnya"
              onClick={() => {
                setSelectedDay(null);
                if (month === 0) {
                  setMonth(11);
                  setYear((y) => y - 1);
                } else {
                  setMonth((m) => m - 1);
                }
              }}
              className="min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <h2 className="font-semibold text-base tabular-nums">
              {MONTH_NAMES_ID[month]} {year}
            </h2>
            <button
              type="button"
              aria-label="Bulan berikutnya"
              onClick={() => {
                setSelectedDay(null);
                if (month === 11) {
                  setMonth(0);
                  setYear((y) => y + 1);
                } else {
                  setMonth((m) => m + 1);
                }
              }}
              className="min-h-[44px] min-w-[44px] rounded-xl border flex items-center justify-center cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 text-center text-xs font-medium" style={{ color: 'var(--nashira-text-muted)' }}>
            {DAY_LABELS_ID.map((d) => (
              <div key={d} className="py-1.5">
                {d}
              </div>
            ))}
          </div>

          <div className="grid grid-cols-7 gap-1 text-center">
            {Array.from({ length: firstWeekday }).map((_, idx) => (
              <div key={`pad-${idx}`} />
            ))}
            {Array.from({ length: daysInMonth }, (_, idx) => {
              const day = idx + 1;
              const isEvent = dayHasEvent(day);
              const isSelected = selectedDay === day;
              return (
                <button
                  key={day}
                  type="button"
                  onClick={() => setSelectedDay((prev) => (prev === day ? null : day))}
                  className="min-h-[40px] rounded-full flex flex-col items-center justify-center text-xs font-medium tabular-nums cursor-pointer transition-colors"
                  style={{
                    backgroundColor: isSelected
                      ? 'var(--nashira-primary)'
                      : isEvent
                        ? 'var(--nashira-primary-container)'
                        : 'transparent',
                    color: isSelected
                      ? 'var(--nashira-on-primary)'
                      : isEvent
                        ? 'var(--nashira-on-primary-container)'
                        : 'var(--nashira-text)',
                  }}
                >
                  <span>{day}</span>
                </button>
              );
            })}
          </div>

          <div className="text-xs tabular-nums pt-2 border-t flex items-center justify-between gap-2" style={{ borderColor: 'var(--nashira-outline)', color: 'var(--nashira-text-muted)' }}>
            <span>{scheduledInMonth.length} kegiatan terjadwal pada bulan {MONTH_NAMES_ID[month]} {year}.</span>
            {selectedDay !== null && (
              <button
                type="button"
                onClick={() => setSelectedDay(null)}
                className="font-semibold underline cursor-pointer shrink-0"
                style={{ color: 'var(--nashira-primary)' }}
              >
                Semua tanggal
              </button>
            )}
          </div>
        </section>

        {/* Kegiatan Mendatang List */}
        <section className="lg:col-span-6 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">{t.jadwal.upcomingSection}</h2>
            {selectedDayISO && (
              <span
                className="text-[11px] font-semibold px-2.5 py-1 rounded-full"
                style={{
                  backgroundColor: 'var(--nashira-primary-container)',
                  color: 'var(--nashira-on-primary-container)',
                }}
              >
                Filter: {formatDateID(selectedDayISO)}
              </span>
            )}
          </div>
          {upcoming.length === 0 ? (
            <EmptyAndErrorState variant="empty-schedule" onAction={() => openForm(null)} />
          ) : (
            upcoming.map((sch) => (
              <div
                key={sch.id}
                className="w-full rounded-2xl border p-3.5 sm:p-4 flex items-center justify-between gap-2.5"
                style={{
                  backgroundColor: 'var(--nashira-surface)',
                  borderColor: 'var(--nashira-outline)',
                  boxShadow: 'var(--nashira-elevation-1)',
                }}
              >
                <button
                  type="button"
                  onClick={() => onChangeSubView({ type: 'detail', scheduleId: sch.id })}
                  className="flex-1 min-w-0 text-left flex items-center justify-between gap-3 cursor-pointer"
                >
                  <div className="space-y-1 min-w-0">
                    <div className="flex items-center gap-2 text-xs tabular-nums" style={{ color: 'var(--nashira-primary)' }}>
                      <span>Terjadwal</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatDateID(sch.dateISO)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{sch.timeLocal.replace(':', '.')} WIB</span>
                    </div>
                    <div className="font-semibold text-base truncate">{sch.title}</div>
                    <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                      {sch.location}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 shrink-0" style={{ color: 'var(--nashira-text-muted)' }} />
                </button>
                <div className="flex items-center gap-1.5 shrink-0">
                  {onStartMajelisSession && (
                    <button
                      type="button"
                      onClick={() => onStartMajelisSession(sch)}
                      aria-label={`Mulai Sesi Majelis ${sch.title}`}
                      title="Mulai Sesi Majelis (MC → Yasin → Tahlil → Doa)"
                      className="nashira-tap min-h-[40px] px-2.5 sm:px-3 rounded-xl text-xs font-semibold inline-flex items-center gap-1 cursor-pointer shrink-0"
                      style={{
                        backgroundColor: 'var(--nashira-primary)',
                        color: 'var(--nashira-on-primary)',
                      }}
                    >
                      <Play className="w-3.5 h-3.5 fill-current shrink-0" />
                      <span>Mulai Sesi</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setInvitationSchedule(sch)}
                    aria-label={`Bagikan undangan ${sch.title}`}
                    title="Bagikan Undangan Majelis"
                    className="nashira-tap min-h-[40px] px-2.5 sm:px-3 rounded-xl border text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      borderColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    <Share2 className="w-3.5 h-3.5 shrink-0" />
                    <span className="hidden sm:inline">Undangan</span>
                  </button>
                </div>
              </div>
            ))
          )}
        </section>
      </div>

      <MajelisInvitationModal
        open={Boolean(invitationSchedule)}
        schedule={invitationSchedule}
        onClose={() => setInvitationSchedule(null)}
      />
    </div>
  );
}
