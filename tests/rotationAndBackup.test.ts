import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  NASHIRA_APP_ID,
  type BackupArchive,
  type Officer,
  type RoleRotationQueue,
  type TahlilSchedule,
} from '../shared/domain/models.ts';
import {
  createInitialReadingProgress,
  mergeOrReplaceBackupArchive,
  parseAndValidateBackupArchive,
} from '../src/services/appStorageService.ts';
import {
  hydrateStorageFromIndexedDb,
  idbGetItem,
  isIndexedDbAvailable,
} from '../src/services/indexedDbService.ts';
import {
  advanceQueuesForScheduleStatus,
  buildAutoAssignmentsFromQueues,
  createScheduleHistoryRecord,
  getNextEligibleOfficerForRole,
  removeOfficerSafely,
  syncQueuesWithOfficers,
  toggleSkipOfficerInQueue,
  validateManualAssignment,
  validateOfficerDraft,
} from '../src/services/rotationService.ts';

const ROOT = process.cwd();

const SAMPLE_OFFICERS: Officer[] = [
  {
    id: 'off_a',
    displayName: 'Bapak Ahmad',
    eligibleRoles: ['mc', 'doa'],
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'off_b',
    displayName: 'Bapak Budi',
    eligibleRoles: ['mc', 'yasin'],
    isActive: true,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
  {
    id: 'off_c',
    displayName: 'Bapak Citra',
    eligibleRoles: ['tahlil', 'doa'],
    isActive: false,
    createdAt: '2026-12-01T00:00:00.000Z',
  },
];

function createBaseQueues(): Record<'mc' | 'yasin' | 'tahlil' | 'doa', RoleRotationQueue> {
  return syncQueuesWithOfficers(SAMPLE_OFFICERS, {
    mc: { role: 'mc', orderedOfficerIds: [], nextIndex: 0 },
    yasin: { role: 'yasin', orderedOfficerIds: [], nextIndex: 0 },
    tahlil: { role: 'tahlil', orderedOfficerIds: [], nextIndex: 0 },
    doa: { role: 'doa', orderedOfficerIds: [], nextIndex: 0 },
  });
}

test('validateOfficerDraft rejects empty name, empty roles, and case-insensitive duplicates', () => {
  const emptyName = validateOfficerDraft(SAMPLE_OFFICERS, {
    displayName: '   ',
    eligibleRoles: ['mc'],
  });
  assert.equal(emptyName.ok, false);

  const emptyRoles = validateOfficerDraft(SAMPLE_OFFICERS, {
    displayName: 'Bapak Baru',
    eligibleRoles: [],
  });
  assert.equal(emptyRoles.ok, false);

  const duplicate = validateOfficerDraft(SAMPLE_OFFICERS, {
    displayName: '  bapak   AHMAD ',
    eligibleRoles: ['mc'],
  });
  assert.equal(duplicate.ok, false);
  if (!duplicate.ok) {
    assert.ok(duplicate.error.includes('Bapak Ahmad'));
  }

  // Editing the same officer ID keeps the existing name valid
  const sameIdEdit = validateOfficerDraft(SAMPLE_OFFICERS, {
    id: 'off_a',
    displayName: 'Bapak Ahmad',
    eligibleRoles: ['mc', 'doa'],
  });
  assert.deepEqual(sameIdEdit, { ok: true, cleanedName: 'Bapak Ahmad' });
});

test('syncQueuesWithOfficers, skip turns, and getNextEligibleOfficerForRole operate cleanly per role', () => {
  const queues = createBaseQueues();
  assert.deepEqual(queues.mc.orderedOfficerIds, ['off_a', 'off_b']);
  assert.deepEqual(queues.yasin.orderedOfficerIds, ['off_b']);
  assert.deepEqual(queues.tahlil.orderedOfficerIds, ['off_c']);
  assert.deepEqual(queues.doa.orderedOfficerIds, ['off_a', 'off_c']);

  // Normal next MC officer is off_a
  assert.equal(getNextEligibleOfficerForRole(SAMPLE_OFFICERS, queues.mc)?.id, 'off_a');

  // Skip off_a in MC queue -> next eligible MC becomes off_b
  const skippedMcQueue = toggleSkipOfficerInQueue(queues.mc, 'off_a');
  assert.equal(getNextEligibleOfficerForRole(SAMPLE_OFFICERS, skippedMcQueue)?.id, 'off_b');

  // Inactive officer (off_c) is skipped automatically even when queued in tahlil
  assert.equal(getNextEligibleOfficerForRole(SAMPLE_OFFICERS, queues.tahlil), null);

  // Doa only returns active off_a, skipping inactive off_c
  assert.equal(getNextEligibleOfficerForRole(SAMPLE_OFFICERS, queues.doa)?.id, 'off_a');
});

test('advanceQueuesForScheduleStatus advances on completed and leaves queues untouched on cancelled', () => {
  const queues = createBaseQueues();
  const assignments = buildAutoAssignmentsFromQueues(SAMPLE_OFFICERS, queues);
  assert.equal(assignments.mc?.officerId, 'off_a');

  const schedule: TahlilSchedule = {
    id: 'sch_rot_1',
    title: 'Tahlil Malam Jumat',
    dateISO: '2026-12-04',
    timeLocal: '19:30',
    location: 'Rumah Bapak Ahmad',
    notes: '',
    status: 'scheduled',
    assignments,
  };

  // Cancelled schedule MUST NOT advance nextIndex
  const afterCancel = advanceQueuesForScheduleStatus(
    SAMPLE_OFFICERS,
    queues,
    schedule,
    'cancelled'
  );
  assert.equal(afterCancel.mc.nextIndex, 0);
  assert.equal(afterCancel.yasin.nextIndex, 0);

  // Completed schedule advances MC nextIndex from 0 (off_a) -> 1 (off_b)
  const afterComplete = advanceQueuesForScheduleStatus(
    SAMPLE_OFFICERS,
    queues,
    schedule,
    'completed'
  );
  assert.equal(afterComplete.mc.nextIndex, 1);
  assert.equal(getNextEligibleOfficerForRole(SAMPLE_OFFICERS, afterComplete.mc)?.id, 'off_b');
});

test('validateManualAssignment enforces non-empty overrideReason for inactive or cross-role officers', () => {
  // Normal active eligible officer
  const validNormal = validateManualAssignment(SAMPLE_OFFICERS, 'mc', 'off_b', null);
  assert.equal(validNormal.ok, true);
  if (validNormal.ok) {
    assert.equal(validNormal.mode, 'manual');
    assert.equal(validNormal.reason, null);
  }

  // Inactive officer without reason -> rejected
  const inactiveNoReason = validateManualAssignment(SAMPLE_OFFICERS, 'tahlil', 'off_c', '   ');
  assert.equal(inactiveNoReason.ok, false);

  // Out-of-role active officer without reason -> rejected
  const crossRoleNoReason = validateManualAssignment(SAMPLE_OFFICERS, 'tahlil', 'off_b', '');
  assert.equal(crossRoleNoReason.ok, false);

  // Inactive or out-of-role officer WITH overrideReason -> allowed as override
  const validOverride = validateManualAssignment(
    SAMPLE_OFFICERS,
    'tahlil',
    'off_b',
    'Petugas utama berhalangan hadir'
  );
  assert.equal(validOverride.ok, true);
  if (validOverride.ok) {
    assert.equal(validOverride.mode, 'override');
    assert.equal(validOverride.reason, 'Petugas utama berhalangan hadir');
  }
});

test('removeOfficerSafely updates roster/queues/scheduled slots while keeping ActivityHistoryRecord immutable', () => {
  const queues = createBaseQueues();
  const assignments = buildAutoAssignmentsFromQueues(SAMPLE_OFFICERS, queues);
  const completedSchedule: TahlilSchedule = {
    id: 'sch_hist_1',
    title: 'Tahlil Lalu',
    dateISO: '2026-11-27',
    timeLocal: '19:30',
    location: 'Masjid Al-Ikhlas',
    notes: 'Lancar',
    status: 'completed',
    assignments,
  };
  const upcomingSchedule: TahlilSchedule = {
    id: 'sch_next_1',
    title: 'Tahlil Berikutnya',
    dateISO: '2026-12-11',
    timeLocal: '19:30',
    location: 'Rumah Ibu Siti',
    notes: '',
    status: 'scheduled',
    assignments: { ...assignments },
  };

  const historyRecord = createScheduleHistoryRecord(completedSchedule, 'completed');
  const removed = removeOfficerSafely(
    SAMPLE_OFFICERS,
    queues,
    [completedSchedule, upcomingSchedule],
    'off_a'
  );

  // Roster and queues no longer include off_a
  assert.equal(removed.officers.some((o) => o.id === 'off_a'), false);
  assert.equal(removed.queues.mc.orderedOfficerIds.includes('off_a'), false);
  assert.equal(removed.queues.doa.orderedOfficerIds.includes('off_a'), false);

  // Upcoming scheduled slot is cleared cleanly; completed schedule & history snapshot remain intact
  const updatedUpcoming = removed.schedules.find((s) => s.id === 'sch_next_1');
  assert.equal(updatedUpcoming?.assignments.mc, null);
  assert.equal(historyRecord.assignmentsSnapshot.mc?.officerId, 'off_a');
  assert.equal(historyRecord.assignmentsSnapshot.mc?.officerNameSnapshot, 'Bapak Ahmad');
});

test('parseAndValidateBackupArchive and mergeOrReplaceBackupArchive handle invalid files, merge, and replace', () => {
  const invalidJson = parseAndValidateBackupArchive('{not-json');
  assert.equal(invalidJson.ok, false);

  const wrongAppId = parseAndValidateBackupArchive(
    JSON.stringify({ schemaVersion: 1, appId: 'other.app' })
  );
  assert.equal(wrongAppId.ok, false);

  const incomingArchive: BackupArchive = {
    schemaVersion: 1,
    appId: NASHIRA_APP_ID,
    exportedAt: '2026-12-04T09:00:00.000Z',
    onboardingCompleted: true,
    officers: [
      {
        id: 'off_b',
        displayName: 'Bapak Budi Versi Backup',
        eligibleRoles: ['mc'],
        isActive: true,
        createdAt: '2026-12-01T00:00:00.000Z',
      },
      {
        id: 'off_new',
        displayName: 'Ustadz Hasan',
        eligibleRoles: ['tahlil', 'doa'],
        isActive: true,
        createdAt: '2026-12-04T08:00:00.000Z',
      },
    ],
    schedules: [
      {
        id: 'sch_backup_1',
        title: 'Tahlil Arsip',
        dateISO: '2026-12-12',
        timeLocal: '19:30',
        location: 'Rumah Ustadz Hasan',
        notes: '',
        status: 'scheduled',
        assignments: { mc: null, yasin: null, tahlil: null, doa: null },
      },
    ],
    rotationQueues: createBaseQueues(),
    activityHistory: [],
    lastReadingPosition: {
      category: 'yasin',
      contentId: 'yasin_036',
      sequence: 36,
      updatedAt: '2026-12-04T09:00:00.000Z',
    },
    readingProgress: createInitialReadingProgress(),
    bookmarks: [
      {
        id: 'bmk_1',
        category: 'yasin',
        contentId: 'yasin_036',
        title: 'Surah Yasin Ayat 36',
        savedAt: '2026-12-04T09:00:00.000Z',
      },
    ],
    preferences: {
      palette: 'samudra-blue',
      themeMode: 'dark',
      dynamicColor: false,
      reading: {
        showArabic: true,
        showLatin: true,
        showTranslation: true,
        arabicScale: 1,
        latinScale: 1,
        translationScale: 1,
      },
    },
  };

  const validated = parseAndValidateBackupArchive(JSON.stringify(incomingArchive));
  assert.equal(validated.ok, true);
  if (validated.ok) {
    assert.equal(validated.preview.officersCount, 2);
    assert.equal(validated.preview.schedulesCount, 1);
    assert.equal(validated.preview.bookmarksCount, 1);
  }

  const currentData = {
    onboardingCompleted: false,
    officers: SAMPLE_OFFICERS,
    schedules: [],
    queues: createBaseQueues(),
    history: [],
    bookmarks: [],
    lastReadingPosition: null,
    readingProgress: createInitialReadingProgress(),
  };

  // Merge preserves Bapak Ahmad & Bapak Budi while adding off_new + sch_backup_1
  const merged = mergeOrReplaceBackupArchive(currentData, incomingArchive, 'merge');
  assert.equal(merged.onboardingCompleted, true);
  assert.equal(merged.officers.length, 4);
  assert.equal(merged.officers.find((o) => o.id === 'off_b')?.displayName, 'Bapak Budi');
  assert.equal(merged.officers.some((o) => o.id === 'off_new'), true);
  assert.equal(merged.schedules.length, 1);
  assert.equal(merged.bookmarks.length, 1);
  assert.equal(merged.lastReadingPosition?.contentId, 'yasin_036');

  // Replace overwrites current officers with exact archive officers
  const replaced = mergeOrReplaceBackupArchive(currentData, incomingArchive, 'replace');
  assert.equal(replaced.officers.length, 2);
  assert.equal(replaced.officers.some((o) => o.id === 'off_a'), false);
  assert.equal(replaced.officers.find((o) => o.id === 'off_b')?.displayName, 'Bapak Budi Versi Backup');
});

test('indexedDbService degrades safely in non-browser Node runtime and Root App integrates Master Builder flows', async () => {
  assert.equal(isIndexedDbAvailable(), false);
  assert.equal(await idbGetItem('any_key'), null);
  assert.deepEqual(await hydrateStorageFromIndexedDb(['any_key']), []);

  const appTsx = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.ok(appTsx.includes('SplashAndOnboardingModal'), 'App.tsx must mount SplashAndOnboardingModal');
  assert.ok(appTsx.includes('OfflineIndicator'), 'App.tsx must mount OfflineIndicator');
  assert.ok(
    appTsx.includes('hydrateAppStorageFromIndexedDb'),
    'App.tsx must hydrate storage from IndexedDB on boot'
  );

  const readerTsx = fs.readFileSync(path.join(ROOT, 'src/components/ContinuousReader.tsx'), 'utf8');
  assert.ok(
    readerTsx.includes('onToggleFullscreen'),
    'ContinuousReader.tsx must wire onToggleFullscreen control'
  );

  const settingsTsx = fs.readFileSync(path.join(ROOT, 'src/features/settings/LainnyaView.tsx'), 'utf8');
  assert.ok(
    settingsTsx.includes('pendingBackupPreview'),
    'LainnyaView.tsx must confirm backup merge/replace before importing'
  );
  assert.ok(
    settingsTsx.includes('onReplayOnboarding'),
    'LainnyaView.tsx must expose onboarding replay action in About'
  );
});
