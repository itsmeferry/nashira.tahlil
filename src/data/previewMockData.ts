import type {
  ActivityHistoryRecord,
  BookmarkItem,
  Officer,
  OfficerRoleKey,
  ReadingProgressMap,
  RoleRotationQueue,
  TahlilSchedule,
} from '../../shared/domain/models';

export const PREVIEW_OFFICERS: Officer[] = [
  {
    id: 'off_001',
    displayName: 'Bapak Ahmad',
    eligibleRoles: ['mc'],
    isActive: true,
    notes: 'Petugas MC rutin Blok A RT 17',
    createdAt: '2026-11-01T10:00:00.000Z',
  },
  {
    id: 'off_002',
    displayName: 'Bapak Budi',
    eligibleRoles: ['yasin'],
    isActive: true,
    notes: 'Koordinator pembaca Yasin',
    createdAt: '2026-11-01T10:05:00.000Z',
  },
  {
    id: 'off_003',
    displayName: 'Bapak Slamet',
    eligibleRoles: ['tahlil'],
    isActive: true,
    notes: 'Pembaca tahlil rutin',
    createdAt: '2026-11-01T10:10:00.000Z',
  },
  {
    id: 'off_004',
    displayName: 'Bapak Hadi',
    eligibleRoles: ['doa'],
    isActive: true,
    notes: 'Pembaca doa penutup & arwah',
    createdAt: '2026-11-01T10:15:00.000Z',
  },
  {
    id: 'off_005',
    displayName: 'Bapak Hendra',
    eligibleRoles: ['mc', 'yasin'],
    isActive: true,
    notes: 'Cadangan MC & Yasin',
    createdAt: '2026-11-05T14:00:00.000Z',
  },
  {
    id: 'off_006',
    displayName: 'Bapak Wahyu',
    eligibleRoles: ['tahlil', 'doa'],
    isActive: false,
    notes: 'Sedang tugas luar kota',
    createdAt: '2026-11-06T09:00:00.000Z',
  },
];

export const PREVIEW_SCHEDULES: TahlilSchedule[] = [
  {
    id: 'sch_001',
    title: 'Tahlil Rutin',
    dateISO: '2026-12-05',
    timeLocal: '19:30',
    location: 'Kediaman Bapak Ahmad · RT 17',
    notes: 'Pertemuan rutin malam Sabtu warga RT 17.',
    status: 'scheduled',
    assignments: {
      mc: {
        officerId: 'off_001',
        officerNameSnapshot: 'Bapak Ahmad',
        mode: 'auto',
        overrideReason: null,
      },
      yasin: {
        officerId: 'off_002',
        officerNameSnapshot: 'Bapak Budi',
        mode: 'auto',
        overrideReason: null,
      },
      tahlil: {
        officerId: 'off_003',
        officerNameSnapshot: 'Bapak Slamet',
        mode: 'auto',
        overrideReason: null,
      },
      doa: {
        officerId: 'off_004',
        officerNameSnapshot: 'Bapak Hadi',
        mode: 'auto',
        overrideReason: null,
      },
    },
  },
  {
    id: 'sch_002',
    title: 'Tahlil Rutin',
    dateISO: '2026-12-12',
    timeLocal: '19:30',
    location: 'Kediaman Bapak Budi · RT 17',
    notes: 'Pertemuan pekan kedua Desember.',
    status: 'scheduled',
    assignments: {
      mc: {
        officerId: 'off_005',
        officerNameSnapshot: 'Bapak Hendra',
        mode: 'auto',
        overrideReason: null,
      },
      yasin: {
        officerId: 'off_002',
        officerNameSnapshot: 'Bapak Budi',
        mode: 'manual',
        overrideReason: 'Tuan rumah turut memimpin Yasin',
      },
      tahlil: {
        officerId: 'off_003',
        officerNameSnapshot: 'Bapak Slamet',
        mode: 'auto',
        overrideReason: null,
      },
      doa: {
        officerId: 'off_004',
        officerNameSnapshot: 'Bapak Hadi',
        mode: 'auto',
        overrideReason: null,
      },
    },
  },
  {
    id: 'sch_003',
    title: 'Tahlil Akhir Bulan',
    dateISO: '2026-12-26',
    timeLocal: '19:30',
    location: 'Musholla Al-Ikhlas · RT 17',
    notes: 'Tahlil akhir bulan bersama warga.',
    status: 'scheduled',
    assignments: {
      mc: null,
      yasin: null,
      tahlil: null,
      doa: null,
    },
  },
];

export const PREVIEW_ACTIVITY_HISTORY: ActivityHistoryRecord[] = [
  {
    id: 'hist_001',
    scheduleId: 'sch_prev_001',
    title: 'Tahlil Rutin',
    dateISO: '2026-11-14',
    timeLocal: '19:30',
    location: 'RT 17',
    status: 'completed',
    completedAt: '2026-11-14T21:15:00.000Z',
    actualRunNotes: 'Berjalan khusyuk dan tertib bersama 32 jamaah.',
    assignmentsSnapshot: {
      mc: {
        officerId: 'off_001',
        officerNameSnapshot: 'Bapak Ahmad',
        mode: 'auto',
        overrideReason: null,
      },
      yasin: {
        officerId: 'off_002',
        officerNameSnapshot: 'Bapak Budi',
        mode: 'auto',
        overrideReason: null,
      },
      tahlil: {
        officerId: 'off_003',
        officerNameSnapshot: 'Bapak Slamet',
        mode: 'auto',
        overrideReason: null,
      },
      doa: {
        officerId: 'off_004',
        officerNameSnapshot: 'Bapak Hadi',
        mode: 'auto',
        overrideReason: null,
      },
    },
  },
  {
    id: 'hist_002',
    scheduleId: 'sch_prev_002',
    title: 'Tahlil Rutin',
    dateISO: '2026-10-07',
    timeLocal: '19:30',
    location: 'RT 17',
    status: 'completed',
    completedAt: '2026-10-07T21:10:00.000Z',
    actualRunNotes: 'Terlaksana lancar.',
    assignmentsSnapshot: {
      mc: {
        officerId: 'off_005',
        officerNameSnapshot: 'Bapak Hendra',
        mode: 'manual',
        overrideReason: 'Menggantikan Bapak Ahmad yang berhalangan',
      },
      yasin: {
        officerId: 'off_002',
        officerNameSnapshot: 'Bapak Budi',
        mode: 'auto',
        overrideReason: null,
      },
      tahlil: {
        officerId: 'off_003',
        officerNameSnapshot: 'Bapak Slamet',
        mode: 'auto',
        overrideReason: null,
      },
      doa: {
        officerId: 'off_004',
        officerNameSnapshot: 'Bapak Hadi',
        mode: 'auto',
        overrideReason: null,
      },
    },
  },
  {
    id: 'hist_003',
    scheduleId: 'sch_prev_003',
    title: 'Tahlil Mingguan',
    dateISO: '2026-09-26',
    timeLocal: '19:30',
    location: 'RT 17',
    status: 'cancelled',
    completedAt: null,
    actualRunNotes: 'Ditunda karena kegiatan kerja bakti persiapan lingkungan; antrean rotasi tidak dimajukan.',
    assignmentsSnapshot: {
      mc: {
        officerId: 'off_001',
        officerNameSnapshot: 'Bapak Ahmad',
        mode: 'auto',
        overrideReason: null,
      },
      yasin: null,
      tahlil: null,
      doa: null,
    },
  },
];

export const PREVIEW_ROTATION_QUEUES: Record<OfficerRoleKey, RoleRotationQueue> = {
  mc: { role: 'mc', orderedOfficerIds: ['off_001', 'off_005'], nextIndex: 0, skippedOfficerIds: [] },
  yasin: { role: 'yasin', orderedOfficerIds: ['off_002', 'off_005'], nextIndex: 0, skippedOfficerIds: [] },
  tahlil: { role: 'tahlil', orderedOfficerIds: ['off_003', 'off_006'], nextIndex: 0, skippedOfficerIds: ['off_006'] },
  doa: { role: 'doa', orderedOfficerIds: ['off_004', 'off_006'], nextIndex: 0, skippedOfficerIds: ['off_006'] },
};

export const PREVIEW_INITIAL_BOOKMARKS: BookmarkItem[] = [
  {
    id: 'bmk_001',
    category: 'yasin',
    contentId: 'yasin_001',
    title: 'Surah Yasin · Ayat 1',
    savedAt: '2026-12-01T18:00:00.000Z',
  },
  {
    id: 'bmk_002',
    category: 'tahlil',
    contentId: 'tahlil_001',
    title: 'Bacaan Tahlil · Pengantar Tawassul & Surah Al-Fatihah',
    savedAt: '2026-12-01T18:10:00.000Z',
  },
];

export const PREVIEW_INITIAL_PROGRESS: ReadingProgressMap = {
  mc: { completedCount: 1, totalCount: 10, lastContentId: 'mc_001', updatedAt: '2026-12-01T18:00:00.000Z' },
  yasin: { completedCount: 1, totalCount: 83, lastContentId: 'yasin_001', updatedAt: '2026-12-01T18:05:00.000Z' },
  tahlil: { completedCount: 1, totalCount: 12, lastContentId: 'tahlil_001', updatedAt: '2026-12-01T18:10:00.000Z' },
  doa: { completedCount: 1, totalCount: 7, lastContentId: 'doa_001', updatedAt: '2026-12-01T18:15:00.000Z' },
};
