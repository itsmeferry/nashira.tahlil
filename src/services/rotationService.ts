import {
  OFFICER_ROLE_METADATA,
  type ActivityHistoryRecord,
  type Officer,
  type OfficerRoleKey,
  type RoleRotationQueue,
  type ScheduleAssignments,
  type TahlilSchedule,
} from '../../shared/domain/models';

const ALL_ROLES: readonly OfficerRoleKey[] = ['mc', 'yasin', 'tahlil', 'doa'];

export function normalizeOfficerName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').toLowerCase();
}

export function validateOfficerDraft(
  officers: Officer[],
  draft: { id?: string; displayName: string; eligibleRoles: OfficerRoleKey[] }
): { ok: true; cleanedName: string } | { ok: false; error: string } {
  const cleanedName = draft.displayName.trim().replace(/\s+/g, ' ');
  if (!cleanedName) {
    return { ok: false, error: 'Nama petugas tidak boleh kosong.' };
  }
  if (!Array.isArray(draft.eligibleRoles) || draft.eligibleRoles.length === 0) {
    return { ok: false, error: 'Pilih minimal satu peran kelayakan petugas.' };
  }
  const norm = normalizeOfficerName(cleanedName);
  const duplicate = officers.find(
    (o) => o.id !== draft.id && normalizeOfficerName(o.displayName) === norm
  );
  if (duplicate) {
    return {
      ok: false,
      error: `Nama petugas "${duplicate.displayName}" sudah terdaftar di ruang majelis ini.`,
    };
  }
  return { ok: true, cleanedName };
}

export function syncQueuesWithOfficers(
  officers: Officer[],
  queues: Record<OfficerRoleKey, RoleRotationQueue>
): Record<OfficerRoleKey, RoleRotationQueue> {
  const nextQueues: Record<OfficerRoleKey, RoleRotationQueue> = {
    mc: { ...queues.mc },
    yasin: { ...queues.yasin },
    tahlil: { ...queues.tahlil },
    doa: { ...queues.doa },
  };

  for (const role of ALL_ROLES) {
    const existing = nextQueues[role];
    const eligibleIds = officers
      .filter((o) => o.eligibleRoles.includes(role))
      .map((o) => o.id);
    const eligibleSet = new Set(eligibleIds);

    const ordered = existing.orderedOfficerIds.filter((id) => eligibleSet.has(id));
    for (const id of eligibleIds) {
      if (!ordered.includes(id)) {
        ordered.push(id);
      }
    }

    const skipped = (existing.skippedOfficerIds ?? []).filter((id) => ordered.includes(id));
    const safeNextIndex =
      ordered.length === 0 ? 0 : Math.max(0, existing.nextIndex % ordered.length);

    nextQueues[role] = {
      role,
      orderedOfficerIds: ordered,
      nextIndex: safeNextIndex,
      ...(skipped.length > 0 ? { skippedOfficerIds: skipped } : {}),
    };
  }

  return nextQueues;
}

export function isOfficerSkippedInQueue(queue: RoleRotationQueue, officerId: string): boolean {
  return Boolean(queue.skippedOfficerIds?.includes(officerId));
}

export function toggleSkipOfficerInQueue(
  queue: RoleRotationQueue,
  officerId: string
): RoleRotationQueue {
  const currentSkipped = queue.skippedOfficerIds ?? [];
  const exists = currentSkipped.includes(officerId);
  const nextSkipped = exists
    ? currentSkipped.filter((id) => id !== officerId)
    : [...currentSkipped, officerId];

  return {
    ...queue,
    ...(nextSkipped.length > 0 ? { skippedOfficerIds: nextSkipped } : { skippedOfficerIds: [] }),
  };
}

export function getNextEligibleOfficerForRole(
  officers: Officer[],
  queue: RoleRotationQueue
): Officer | null {
  const orderedIds = queue.orderedOfficerIds;
  const skippedSet = new Set(queue.skippedOfficerIds ?? []);

  if (orderedIds.length > 0) {
    const startIdx = queue.nextIndex % orderedIds.length;
    for (let offset = 0; offset < orderedIds.length; offset += 1) {
      const idx = (startIdx + offset) % orderedIds.length;
      const candidateId = orderedIds[idx];
      if (skippedSet.has(candidateId)) continue;
      const candidate = officers.find(
        (o) => o.id === candidateId && o.isActive && o.eligibleRoles.includes(queue.role)
      );
      if (candidate) return candidate;
    }
  }

  return (
    officers.find(
      (o) => o.isActive && o.eligibleRoles.includes(queue.role) && !skippedSet.has(o.id)
    ) ?? null
  );
}

export function buildAutoAssignmentsFromQueues(
  officers: Officer[],
  queues: Record<OfficerRoleKey, RoleRotationQueue>
): ScheduleAssignments {
  const assignments: ScheduleAssignments = {
    mc: null,
    yasin: null,
    tahlil: null,
    doa: null,
  };

  for (const role of ALL_ROLES) {
    const picked = getNextEligibleOfficerForRole(officers, queues[role]);
    if (picked) {
      assignments[role] = {
        officerId: picked.id,
        officerNameSnapshot: picked.displayName,
        mode: 'auto',
        overrideReason: null,
      };
    }
  }

  return assignments;
}

/**
 * Advances rotation pointers ONLY when an event transitions to `'completed'`.
 * Cancelled schedules NEVER advance rotation turns so scheduled turns are preserved.
 */
export function advanceQueuesForScheduleStatus(
  officers: Officer[],
  queues: Record<OfficerRoleKey, RoleRotationQueue>,
  schedule: TahlilSchedule,
  nextStatus: 'completed' | 'cancelled'
): Record<OfficerRoleKey, RoleRotationQueue> {
  if (nextStatus !== 'completed') {
    return queues;
  }

  const nextQueues: Record<OfficerRoleKey, RoleRotationQueue> = {
    mc: { ...queues.mc },
    yasin: { ...queues.yasin },
    tahlil: { ...queues.tahlil },
    doa: { ...queues.doa },
  };

  for (const role of ALL_ROLES) {
    const q = nextQueues[role];
    const len = q.orderedOfficerIds.length;
    if (len === 0) continue;

    const assignedSlot = schedule.assignments[role];
    if (!assignedSlot) continue;

    const assignedIdx = q.orderedOfficerIds.indexOf(assignedSlot.officerId);
    const baseIdx = assignedIdx >= 0 ? assignedIdx : q.nextIndex % len;

    // Advance pointer past the officer who completed this session, skipping inactive/skipped entries if possible
    const skippedSet = new Set(q.skippedOfficerIds ?? []);
    let targetNextIdx = (baseIdx + 1) % len;
    for (let offset = 1; offset <= len; offset += 1) {
      const candidateIdx = (baseIdx + offset) % len;
      const candidateId = q.orderedOfficerIds[candidateIdx];
      const candidate = officers.find((o) => o.id === candidateId && o.isActive);
      if (candidate && !skippedSet.has(candidateId)) {
        targetNextIdx = candidateIdx;
        break;
      }
    }

    nextQueues[role] = {
      ...q,
      nextIndex: targetNextIdx,
    };
  }

  return nextQueues;
}

export function validateManualAssignment(
  officers: Officer[],
  role: OfficerRoleKey,
  officerId: string,
  overrideReason: string | null
):
  | { ok: true; mode: 'manual' | 'override'; reason: string | null; officer: Officer }
  | { ok: false; error: string } {
  const officer = officers.find((o) => o.id === officerId);
  if (!officer) {
    return { ok: false, error: 'Petugas tidak ditemukan.' };
  }

  const trimmedReason = overrideReason?.trim() ?? '';
  const isNormallyEligible = officer.isActive && officer.eligibleRoles.includes(role);

  if (!isNormallyEligible && !trimmedReason) {
    const roleLabel = OFFICER_ROLE_METADATA[role].label;
    return {
      ok: false,
      error: `${officer.displayName} berstatus ${officer.isActive ? `tidak terdaftar di ${roleLabel}` : 'nonaktif'}. Isi alasan penggantian (override) untuk menunjuknya.`,
    };
  }

  return {
    ok: true,
    mode: trimmedReason || !isNormallyEligible ? 'override' : 'manual',
    reason: trimmedReason || null,
    officer,
  };
}

export function removeOfficerSafely(
  officers: Officer[],
  queues: Record<OfficerRoleKey, RoleRotationQueue>,
  schedules: TahlilSchedule[],
  officerId: string
): {
  officers: Officer[];
  queues: Record<OfficerRoleKey, RoleRotationQueue>;
  schedules: TahlilSchedule[];
} {
  const nextOfficers = officers.filter((o) => o.id !== officerId);
  const nextQueues = syncQueuesWithOfficers(nextOfficers, queues);

  // Preserve historical records untouched; for still-scheduled upcoming events, clear slot if officer was deleted so UI stays valid
  const nextSchedules = schedules.map((sch) => {
    if (sch.status !== 'scheduled') return sch;
    const updatedAssignments: ScheduleAssignments = { ...sch.assignments };
    let changed = false;
    for (const role of ALL_ROLES) {
      if (updatedAssignments[role]?.officerId === officerId) {
        updatedAssignments[role] = null;
        changed = true;
      }
    }
    return changed ? { ...sch, assignments: updatedAssignments } : sch;
  });

  return { officers: nextOfficers, queues: nextQueues, schedules: nextSchedules };
}

export function createScheduleHistoryRecord(
  schedule: TahlilSchedule,
  status: 'completed' | 'cancelled'
): ActivityHistoryRecord {
  return {
    id: `hist_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    scheduleId: schedule.id,
    title: schedule.title,
    dateISO: schedule.dateISO,
    timeLocal: schedule.timeLocal,
    location: schedule.location,
    status,
    completedAt: new Date().toISOString(),
    actualRunNotes:
      schedule.notes ||
      (status === 'completed'
        ? 'Kegiatan selesai dilaksanakan dan diarsipkan.'
        : 'Kegiatan dibatalkan; antrean rotasi dipertahankan.'),
    assignmentsSnapshot: { ...schedule.assignments },
  };
}
