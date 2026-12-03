import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Plus,
  RefreshCw,
  Search,
  UserCheck,
  Users,
} from 'lucide-react';
import {
  OFFICER_ROLE_METADATA,
  type Officer,
  type OfficerRoleKey,
  type RoleRotationQueue,
  type TahlilSchedule,
} from '../../../shared/domain/models';
import { EmptyAndErrorState } from '../../components/EmptyAndErrorState';
import { useAppStrings } from '../../data/i18n';
import type { AppLanguageCode } from '../../data/languages';

export type PetugasSubView =
  | { type: 'roster' }
  | { type: 'form'; editingId: string | null }
  | { type: 'rotation' }
  | { type: 'assign'; scheduleId: string | null };

interface PetugasViewProps {
  language: AppLanguageCode;
  subView: PetugasSubView;
  onChangeSubView: (view: PetugasSubView) => void;
  officers: Officer[];
  schedules: TahlilSchedule[];
  queues: Record<OfficerRoleKey, RoleRotationQueue>;
  onSaveOfficer: (data: {
    id?: string;
    displayName: string;
    eligibleRoles: OfficerRoleKey[];
    isActive: boolean;
    notes: string;
  }) => void;
  onToggleOfficerActive: (officerId: string) => void;
  onReorderQueue: (role: OfficerRoleKey, orderedIds: string[]) => void;
  onAdvanceRotationPreview: (role: OfficerRoleKey) => void;
  onAssignOfficer: (
    scheduleId: string,
    role: OfficerRoleKey,
    officerId: string,
    overrideReason: string | null
  ) => void;
}

export function PetugasView({
  language,
  subView,
  onChangeSubView,
  officers,
  schedules,
  queues,
  onSaveOfficer,
  onToggleOfficerActive,
  onReorderQueue,
  onAdvanceRotationPreview,
  onAssignOfficer,
}: PetugasViewProps) {
  const t = useAppStrings(language);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'semua' | OfficerRoleKey>('semua');
  const [activeRotationRole, setActiveRotationRole] = useState<OfficerRoleKey>('mc');
  const [overrideInput, setOverrideInput] = useState('');

  // Form state for SCR-016
  const editingOfficer =
    subView.type === 'form' && subView.editingId
      ? officers.find((o) => o.id === subView.editingId) ?? null
      : null;

  const [formName, setFormName] = useState(editingOfficer?.displayName ?? '');
  const [formRoles, setFormRoles] = useState<OfficerRoleKey[]>(
    editingOfficer?.eligibleRoles ?? ['mc']
  );
  const [formActive, setFormActive] = useState(editingOfficer?.isActive ?? true);
  const [formNotes, setFormNotes] = useState(editingOfficer?.notes ?? '');

  useEffect(() => {
    if (subView.type !== 'form') return;
    const target = subView.editingId
      ? officers.find((o) => o.id === subView.editingId) ?? null
      : null;
    setFormName(target?.displayName ?? '');
    setFormRoles(target?.eligibleRoles ?? ['mc']);
    setFormActive(target?.isActive ?? true);
    setFormNotes(target?.notes ?? '');
  }, [subView, officers]);

  const openForm = (editingId: string | null) => {
    const target = editingId ? officers.find((o) => o.id === editingId) : null;
    setFormName(target?.displayName ?? '');
    setFormRoles(target?.eligibleRoles ?? ['mc']);
    setFormActive(target?.isActive ?? true);
    setFormNotes(target?.notes ?? '');
    onChangeSubView({ type: 'form', editingId });
  };

  const upcomingSchedules = schedules.filter((s) => s.status === 'scheduled');
  const selectedScheduleId =
    subView.type === 'assign' && subView.scheduleId
      ? subView.scheduleId
      : upcomingSchedules[0]?.id ?? null;

  // SCR-016 — Officer Form
  if (subView.type === 'form') {
    const toggleRole = (role: OfficerRoleKey) => {
      setFormRoles((prev) =>
        prev.includes(role)
          ? prev.length > 1
            ? prev.filter((r) => r !== role)
            : prev
          : [...prev, role]
      );
    };

    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">
            {editingOfficer ? 'Ubah Data Petugas' : 'Tambah Petugas Baru'}
          </h1>
          <p className="text-sm" style={{ color: 'var(--nashira-text-muted)' }}>
            Tetapkan nama tampilan warga dan kelayakan peran petugas tahlil.
          </p>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSaveOfficer({
              id: editingOfficer?.id,
              displayName: formName.trim() || 'Warga RT 17',
              eligibleRoles: formRoles,
              isActive: formActive,
              notes: formNotes.trim(),
            });
            onChangeSubView({ type: 'roster' });
          }}
          className="rounded-3xl border p-6 space-y-5"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Nama Petugas</span>
            <input
              type="text"
              required
              placeholder="Contoh: Bapak Ahmad"
              value={formName}
              onChange={(e) => setFormName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>

          <div className="space-y-2">
            <div className="text-sm font-medium">Kelayakan Peran Resmi</div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(OFFICER_ROLE_METADATA) as OfficerRoleKey[]).map((roleKey) => {
                const checked = formRoles.includes(roleKey);
                return (
                  <button
                    key={roleKey}
                    type="button"
                    onClick={() => toggleRole(roleKey)}
                    aria-pressed={checked}
                    className="min-h-[44px] px-3.5 py-2 rounded-xl border text-xs font-medium flex items-center justify-between cursor-pointer"
                    style={{
                      backgroundColor: checked
                        ? 'var(--nashira-primary-container)'
                        : 'var(--nashira-surface-container)',
                      borderColor: checked ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                      color: checked ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                    }}
                  >
                    <span>{OFFICER_ROLE_METADATA[roleKey].label}</span>
                    <span>{checked ? 'Dipilih' : '—'}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setFormActive((prev) => !prev)}
            className="w-full min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium flex items-center justify-between cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'var(--nashira-outline)',
            }}
          >
            <span>Status Keaktifan</span>
            <span style={{ color: 'var(--nashira-primary)' }}>
              {formActive ? 'Aktif Bertugas' : 'Nonaktif Sementara'}
            </span>
          </button>

          <label className="block space-y-1.5 text-sm">
            <span className="font-medium">Catatan</span>
            <input
              type="text"
              value={formNotes}
              onChange={(e) => setFormNotes(e.target.value)}
              placeholder="Contoh: Petugas rutin Blok A"
              className="w-full min-h-[44px] px-3.5 rounded-xl border text-sm"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            />
          </label>

          <div className="flex justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => onChangeSubView({ type: 'roster' })}
              className="min-h-[44px] px-4 py-2 rounded-xl border text-sm font-medium cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-surface-container)',
                borderColor: 'var(--nashira-outline)',
              }}
            >
              Batal
            </button>
            <button
              type="submit"
              className="min-h-[44px] px-5 py-2 rounded-xl text-sm font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary)',
                color: 'var(--nashira-on-primary)',
              }}
            >
              Simpan Petugas
            </button>
          </div>
        </form>
      </div>
    );
  }

  // Top Switcher across SCR-015 Roster, SCR-017 Rotation, SCR-018 Manual Assignment
  const topBar = (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div
        className="inline-flex flex-wrap p-1 rounded-xl border"
        style={{
          backgroundColor: 'var(--nashira-surface-container)',
          borderColor: 'var(--nashira-outline)',
        }}
      >
        {[
          { id: 'roster' as const, label: t.petugas.rosterTab, icon: Users },
          { id: 'rotation' as const, label: t.petugas.rotationTab, icon: RefreshCw },
          { id: 'assign' as const, label: t.petugas.assignTab, icon: UserCheck },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = subView.type === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() =>
                onChangeSubView(
                  tab.id === 'assign'
                    ? { type: 'assign', scheduleId: upcomingSchedules[0]?.id ?? null }
                    : { type: tab.id }
                )
              }
              className="min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-medium flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              style={{
                backgroundColor: active ? 'var(--nashira-surface)' : 'transparent',
                color: active ? 'var(--nashira-text)' : 'var(--nashira-text-muted)',
              }}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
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
        <span>{t.petugas.addOfficerBtn.replace(/^\+\s*/, '')}</span>
      </button>
    </div>
  );

  // SCR-017 — Per-role Rotation Settings
  if (subView.type === 'rotation') {
    const queue = queues[activeRotationRole];
    const nextOfficerId = queue.orderedOfficerIds[queue.nextIndex] ?? null;
    const nextOfficer = officers.find((o) => o.id === nextOfficerId);

    return (
      <div className="space-y-5">
        {topBar}

        <div className="flex flex-wrap gap-2">
          {(Object.keys(OFFICER_ROLE_METADATA) as OfficerRoleKey[]).map((rk) => {
            const active = activeRotationRole === rk;
            return (
              <button
                key={rk}
                type="button"
                onClick={() => setActiveRotationRole(rk)}
                className="min-h-[40px] px-4 py-2 rounded-xl border text-xs font-medium cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active
                    ? 'var(--nashira-primary)'
                    : 'var(--nashira-surface)',
                  borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  color: active ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
                }}
              >
                {OFFICER_ROLE_METADATA[rk].label}
              </button>
            );
          })}
        </div>

        <div
          className="rounded-3xl border p-5 sm:p-6 space-y-4"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b" style={{ borderColor: 'var(--nashira-outline)' }}>
            <div>
              <div className="text-xs font-medium" style={{ color: 'var(--nashira-primary)' }}>
                Antrean Terpisah · {OFFICER_ROLE_METADATA[activeRotationRole].label}
              </div>
              <h2 className="text-lg font-bold">
                Giliran Berikutnya: {nextOfficer?.displayName ?? 'Belum ada petugas'}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onAdvanceRotationPreview(activeRotationRole)}
              className="min-h-[40px] px-4 py-2 rounded-xl text-xs font-semibold cursor-pointer"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              Simulasikan Giliran Lanjut
            </button>
          </div>

          <div className="space-y-2">
            {queue.orderedOfficerIds.map((officerId, idx) => {
              const officer = officers.find((o) => o.id === officerId);
              if (!officer) return null;
              const isNext = idx === queue.nextIndex;
              return (
                <div
                  key={officerId}
                  className="rounded-2xl border p-3.5 flex items-center justify-between gap-3"
                  style={{
                    backgroundColor: isNext
                      ? 'var(--nashira-primary-container)'
                      : 'var(--nashira-surface-container)',
                    borderColor: isNext ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  }}
                >
                  <div className="min-w-0">
                    <div className="font-semibold text-sm">
                      <span className="tabular-nums mr-2">{idx + 1}.</span>
                      {officer.displayName}
                    </div>
                    <div className="text-xs" style={{ color: 'var(--nashira-text-muted)' }}>
                      {isNext ? 'Giliran berikutnya' : 'Menunggu giliran'} · {officer.isActive ? 'Aktif' : 'Nonaktif'}
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      disabled={idx === 0}
                      aria-label={`Naikkan urutan ${officer.displayName}`}
                      onClick={() => {
                        const copy = [...queue.orderedOfficerIds];
                        [copy[idx - 1], copy[idx]] = [copy[idx], copy[idx - 1]];
                        onReorderQueue(activeRotationRole, copy);
                      }}
                      className="min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-40"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    >
                      <ArrowUp className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx >= queue.orderedOfficerIds.length - 1}
                      aria-label={`Turunkan urutan ${officer.displayName}`}
                      onClick={() => {
                        const copy = [...queue.orderedOfficerIds];
                        [copy[idx + 1], copy[idx]] = [copy[idx], copy[idx + 1]];
                        onReorderQueue(activeRotationRole, copy);
                      }}
                      className="min-h-[40px] min-w-[40px] rounded-xl border flex items-center justify-center cursor-pointer disabled:opacity-40"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    >
                      <ArrowDown className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  // SCR-018 — Manual Assignment
  if (subView.type === 'assign') {
    const activeSchedule =
      schedules.find((s) => s.id === selectedScheduleId) ?? upcomingSchedules[0] ?? null;

    return (
      <div className="space-y-5">
        {topBar}

        {!activeSchedule ? (
          <EmptyAndErrorState variant="empty-schedule" />
        ) : (
          <div
            className="rounded-3xl border p-5 sm:p-6 space-y-5"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
              boxShadow: 'var(--nashira-elevation-1)',
            }}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium" style={{ color: 'var(--nashira-primary)' }}>
                  Penugasan Manual / Penggantian Petugas
                </div>
                <h2 className="text-lg font-bold">
                  {activeSchedule.title} · {activeSchedule.dateISO}
                </h2>
              </div>
              <select
                aria-label="Pilih jadwal"
                value={activeSchedule.id}
                onChange={(e) =>
                  onChangeSubView({ type: 'assign', scheduleId: e.target.value })
                }
                className="min-h-[44px] px-3 rounded-xl border text-xs font-medium cursor-pointer"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              >
                {upcomingSchedules.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.title} ({s.dateISO})
                  </option>
                ))}
              </select>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="font-medium">Catatan Alasan Penggantian (Opsional)</span>
              <input
                type="text"
                value={overrideInput}
                onChange={(e) => setOverrideInput(e.target.value)}
                placeholder="Contoh: Petugas terjadwal berhalangan hadir"
                className="w-full min-h-[40px] px-3.5 rounded-xl border text-sm"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                }}
              />
            </label>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {(Object.keys(OFFICER_ROLE_METADATA) as OfficerRoleKey[]).map((roleKey) => {
                const assigned = activeSchedule.assignments[roleKey];
                const eligibleOfficers = officers.filter(
                  (o) => o.isActive && o.eligibleRoles.includes(roleKey)
                );
                return (
                  <div
                    key={roleKey}
                    className="rounded-2xl border p-4 space-y-2.5"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                    }}
                  >
                    <div className="font-semibold text-sm">
                      {OFFICER_ROLE_METADATA[roleKey].label}
                    </div>
                    <select
                      aria-label={`Petugas untuk ${OFFICER_ROLE_METADATA[roleKey].label}`}
                      value={assigned?.officerId ?? ''}
                      onChange={(e) => {
                        if (e.target.value) {
                          onAssignOfficer(
                            activeSchedule.id,
                            roleKey,
                            e.target.value,
                            overrideInput.trim() || null
                          );
                        }
                      }}
                      className="w-full min-h-[44px] px-3 rounded-xl border text-sm cursor-pointer"
                      style={{
                        backgroundColor: 'var(--nashira-surface)',
                        borderColor: 'var(--nashira-outline)',
                      }}
                    >
                      <option value="">— Pilih petugas aktif —</option>
                      {eligibleOfficers.map((o) => (
                        <option key={o.id} value={o.id}>
                          {o.displayName}
                        </option>
                      ))}
                    </select>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    );
  }

  // SCR-015 — Officer Roster
  const filteredOfficers = officers.filter((o) => {
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery = !q || o.displayName.toLowerCase().includes(q);
    const matchesRole = roleFilter === 'semua' || o.eligibleRoles.includes(roleFilter);
    return matchesQuery && matchesRole;
  });

  return (
    <div className="space-y-5">
      {topBar}

      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2"
            style={{ color: 'var(--nashira-text-muted)' }}
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.petugas.searchPlaceholder}
            aria-label={t.petugas.searchPlaceholder}
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border text-sm"
            style={{
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'var(--nashira-outline)',
            }}
          />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {(['semua', 'mc', 'yasin', 'tahlil', 'doa'] as const).map((rf) => {
            const active = roleFilter === rf;
            return (
              <button
                key={rf}
                type="button"
                onClick={() => setRoleFilter(rf)}
                className="min-h-[44px] px-3.5 rounded-xl border text-xs font-medium cursor-pointer whitespace-nowrap"
                style={{
                  backgroundColor: active
                    ? 'var(--nashira-primary-container)'
                    : 'var(--nashira-surface)',
                  borderColor: active ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
                  color: active ? 'var(--nashira-on-primary-container)' : 'var(--nashira-text)',
                }}
              >
                {rf === 'semua' ? t.petugas.allRoles : OFFICER_ROLE_METADATA[rf].shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {filteredOfficers.length === 0 ? (
        <EmptyAndErrorState variant="empty-officers" onAction={() => openForm(null)} />
      ) : (
        <div
          className="rounded-2xl border divide-y"
          style={{
            backgroundColor: 'var(--nashira-surface)',
            borderColor: 'var(--nashira-outline)',
            boxShadow: 'var(--nashira-elevation-1)',
          }}
        >
          {filteredOfficers.map((officer) => {
            const initial = officer.displayName.replace(/^Bapak\s+/i, '').charAt(0).toUpperCase();
            return (
              <div
                key={officer.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3"
                style={{ borderColor: 'var(--nashira-outline)' }}
              >
                <button
                  type="button"
                  onClick={() => openForm(officer.id)}
                  className="flex items-center gap-3.5 text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div
                    className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    {initial || 'P'}
                  </div>
                  <div className="min-w-0">
                    <div className="font-semibold text-sm truncate">{officer.displayName}</div>
                    <div className="text-xs truncate" style={{ color: 'var(--nashira-text-muted)' }}>
                      {officer.eligibleRoles.map((r) => OFFICER_ROLE_METADATA[r].label).join(' · ')}
                    </div>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => onToggleOfficerActive(officer.id)}
                  className="min-h-[40px] px-3 py-1.5 rounded-xl border text-xs font-medium cursor-pointer whitespace-nowrap"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-outline)',
                    color: officer.isActive
                      ? 'var(--nashira-primary)'
                      : 'var(--nashira-text-muted)',
                  }}
                >
                  {officer.isActive ? t.petugas.activeLabel : t.petugas.inactiveLabel}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
