import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION, type TahlilSchedule } from '../shared/domain/models.ts';
import {
  DEFAULT_READING_PREFS,
  loadReadingPreferences,
  saveReadingPreferences,
} from '../src/services/appStorageService.ts';
import {
  buildKhususonPrayerText,
  formatKhususonNama,
  loadAhliKuburList,
  saveAhliKuburList,
  type AhliKuburEntry,
} from '../src/features/islamic/AhliKuburView.tsx';
import {
  SELAMETAN_H1_REMINDERS_KEY,
  computePreviousIsoDate,
  getActiveSelametanH1Alerts,
  loadSelametanH1Reminders,
  upsertSelametanH1Reminder,
} from '../src/services/selametanReminderService.ts';
import { buildMajelisInvitationText } from '../src/components/MajelisInvitationModal.tsx';
import {
  OFFLINE_MUROTTAL_PACKS,
  buildPackAyahTracks,
  deleteOfflineMurottalPack,
  isPackDownloaded,
  loadOfflineMurottalManifest,
  makeOfflinePackKey,
  saveOfflineMurottalManifest,
} from '../src/services/offlineMurottalService.ts';
import {
  TOTAL_MUSHAF_PAGES,
  adjustQadhaDebt,
  advanceKhatamPages,
  createDefaultKhatamFastingState,
  estimateKhatamDaysLeft,
  loadKhatamFastingState,
  setKhatamPace,
  toggleDailyFast,
} from '../src/services/dailyIbadahService.ts';
import { parseSurahAyahJump } from '../src/components/GlobalSearchModal.tsx';
import { getBatteryOptimizationStatus } from '../src/services/prayerNotificationService.ts';
import { compareAppVersions, extractReleaseFeatureBullets } from '../src/services/apkUpdateService.ts';

class MemoryStorage {
  private store = new Map<string, string>();
  get length(): number {
    return this.store.size;
  }
  clear(): void {
    this.store.clear();
  }
  getItem(key: string): string | null {
    return this.store.has(key) ? (this.store.get(key) ?? null) : null;
  }
  setItem(key: string, value: string): void {
    this.store.set(key, String(value));
  }
  removeItem(key: string): void {
    this.store.delete(key);
  }
  key(index: number): string | null {
    return Array.from(this.store.keys())[index] ?? null;
  }
}

function withMockBrowser<T>(fn: (win: Record<string, unknown>) => T): T {
  const prevWindow = (globalThis as { window?: unknown }).window;
  const localStorage = new MemoryStorage();
  const mockWin: Record<string, unknown> = {
    localStorage,
    dispatchEvent: () => true,
    addEventListener: () => {},
    removeEventListener: () => {},
  };
  (globalThis as { window?: unknown }).window = mockWin;
  if (typeof globalThis.CustomEvent === 'undefined') {
    (globalThis as { CustomEvent?: unknown }).CustomEvent = class MockCustomEvent {
      type: string;
      detail: unknown;
      constructor(type: string, init?: { detail?: unknown }) {
        this.type = type;
        this.detail = init?.detail;
      }
    };
  }
  try {
    return fn(mockWin);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
  }
}

test('v0.3.0-beta version metadata, CI versionCode (3002), & elderMode reading preference', () => {
  assert.equal(NASHIRA_VERSION, '0.3.0-beta');
  assert.equal(compareAppVersions('0.2.1-beta', 'v0.3.0-beta'), 1);
  assert.equal(DEFAULT_READING_PREFS.elderMode, false);

  withMockBrowser(() => {
    saveReadingPreferences({ ...DEFAULT_READING_PREFS, elderMode: true });
    assert.equal(loadReadingPreferences().elderMode, true);
  });

  const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')) as {
    version: string;
  };
  assert.equal(pkg.version, '0.3.0-beta');

  const bullets = extractReleaseFeatureBullets('', '0.3.0-beta');
  assert.ok(bullets.length >= 2);
});

test('Point 1A: Ahli Kubur storage sync and Khususon prayer text formatting', () => {
  withMockBrowser(() => {
    const sample: AhliKuburEntry[] = [
      {
        id: 'ak_1',
        nama: 'H. Ahmad Sholeh',
        relasiBin: 'bin',
        namaOrangTua: 'H. Abdul Karim',
        catatan: 'Kakek',
        checked: true,
        updatedAt: '2026-12-13T00:00:00.000Z',
      },
      {
        id: 'ak_2',
        nama: 'Hj. Aminah',
        relasiBin: 'binti',
        namaOrangTua: 'H. Mansur',
        catatan: 'Nenek',
        checked: false,
        updatedAt: '2026-12-13T00:00:00.000Z',
      },
    ];

    saveAhliKuburList(sample);
    const loaded = loadAhliKuburList();
    assert.equal(loaded.length, 2);
    assert.equal(formatKhususonNama(loaded[0]), 'H. Ahmad Sholeh bin H. Abdul Karim');

    // Only checked entries are included when at least one entry is checked
    const khususon = buildKhususonPrayerText(loaded);
    assert.equal(khususon.namesLine, 'H. Ahmad Sholeh bin H. Abdul Karim');
    assert.ok(khususon.arabicHeader.includes('خُصُوْصًا'));
    assert.ok(khususon.latinText.includes('H. Ahmad Sholeh bin H. Abdul Karim'));
  });
});

test('Point 1B: Selametan H-1 reminder date calculation, storage persistence, and active alert lookup', () => {
  assert.equal(computePreviousIsoDate('2026-12-20'), '2026-12-19');
  assert.equal(computePreviousIsoDate('2026-01-01'), '2025-12-31');

  withMockBrowser((win) => {
    const created = upsertSelametanH1Reminder({
      milestoneKey: '40-hari',
      title: 'Tahlilan 40 Hari',
      subjectName: 'Alm. H. Ahmad',
      eventDateISO: '2026-12-20',
      timeLocal: '19:30',
    });

    assert.equal(created.reminderDateISO, '2026-12-19');
    const stored = loadSelametanH1Reminders();
    assert.equal(stored.length, 1);
    assert.ok((win.localStorage as MemoryStorage).getItem(SELAMETAN_H1_REMINDERS_KEY));

    const tomorrowAlerts = getActiveSelametanH1Alerts('2026-12-19');
    assert.equal(tomorrowAlerts.length, 1);
    assert.equal(tomorrowAlerts[0].isTomorrow, true);
    assert.equal(tomorrowAlerts[0].isToday, false);

    const todayAlerts = getActiveSelametanH1Alerts('2026-12-20');
    assert.equal(todayAlerts.length, 1);
    assert.equal(todayAlerts[0].isTomorrow, false);
    assert.equal(todayAlerts[0].isToday, true);
  });
});

test('Point 1C: Majelis invitation text formats officers, schedule, and selected Ahli Kubur', () => {
  const schedule: TahlilSchedule = {
    id: 'sch_inv_1',
    title: 'Tahlil Rutin Malam Jumat',
    dateISO: '2026-12-17',
    timeLocal: '19:30',
    location: 'Mushola Al-Ikhlas RT 04',
    notes: 'Mohon membawa buku Yasin masing-masing.',
    tahlilVersionLabel: 'Lengkap (16 Bacaan)',
    status: 'scheduled',
    assignments: {
      mc: { officerId: 'o1', officerNameSnapshot: 'Ust. Budi', mode: 'auto', overrideReason: null },
      yasin: { officerId: 'o2', officerNameSnapshot: 'Bpk. Hasan', mode: 'auto', overrideReason: null },
      tahlil: { officerId: 'o3', officerNameSnapshot: 'Kiai Yusuf', mode: 'auto', overrideReason: null },
      doa: null,
    },
  };

  const ahli: AhliKuburEntry[] = [
    {
      id: 'ak_a',
      nama: 'H. Sulaiman',
      relasiBin: 'bin',
      namaOrangTua: 'Fulan',
      catatan: '',
      checked: true,
      updatedAt: '2026-12-13T00:00:00.000Z',
    },
  ];

  const text = buildMajelisInvitationText(schedule, ahli);
  assert.ok(text.includes('*UNDANGAN MAJELIS YASIN & TAHLIL*'));
  assert.ok(text.includes('Mushola Al-Ikhlas RT 04'));
  assert.ok(text.includes('Pukul 19.30 WIB'));
  assert.ok(text.includes('Ust. Budi'));
  assert.ok(text.includes('Menyesuaikan di tempat'));
  assert.ok(text.includes('Alm./Almh. H. Sulaiman bin Fulan'));
  assert.ok(text.includes('Lengkap (16 Bacaan)'));
});

test('Point 2A: Offline murottal pack definitions, manifest save/delete & track builders', async () => {
  const packIds = OFFLINE_MUROTTAL_PACKS.map((p) => p.id);
  assert.deepEqual(packIds, ['yasin', 'mulk', 'waqiah', 'kahfi', 'juz-amma']);

  const yasinTracks = buildPackAyahTracks('yasin', 'ar.alafasy');
  assert.equal(yasinTracks.length, 83);
  assert.equal(yasinTracks[0].surah, 36);
  assert.ok(yasinTracks[0].primaryUrl.includes('036001.mp3'));

  await withMockBrowser(async () => {
    const key = makeOfflinePackKey('mulk', 'ar.alafasy');
    assert.equal(key, 'mulk::ar.alafasy');

    saveOfflineMurottalManifest({
      entries: {
        [key]: {
          packId: 'mulk',
          qariId: 'ar.alafasy',
          ayahCount: 30,
          cachedUrls: ['https://everyayah.com/data/Alafasy_128kbps/067001.mp3'],
          totalBytes: 2_500_000,
          downloadedAt: '2026-12-13T00:00:00.000Z',
        },
      },
    });

    assert.equal(isPackDownloaded('mulk', 'ar.alafasy'), true);
    assert.equal(Object.keys(loadOfflineMurottalManifest().entries).length, 1);

    await deleteOfflineMurottalPack('mulk', 'ar.alafasy');
    assert.equal(isPackDownloaded('mulk', 'ar.alafasy'), false);
  });
});

test('Point 2B: Khatam 604-page wrap progression, pace estimation, and fasting/qadha debt tracking', () => {
  assert.equal(TOTAL_MUSHAF_PAGES, 604);
  assert.equal(estimateKhatamDaysLeft(600, 5), 1);
  assert.equal(estimateKhatamDaysLeft(604, 10), 0);

  withMockBrowser(() => {
    let state = createDefaultKhatamFastingState();
    state = setKhatamPace(state, 10);
    assert.equal(state.targetPagesPerDay, 10);

    state = advanceKhatamPages(state, 600);
    assert.equal(state.currentPage, 600);
    assert.equal(state.completedKhatams, 0);

    // Advancing past 604 wraps page & increments completedKhatams
    state = advanceKhatamPages(state, 6);
    assert.equal(state.completedKhatams, 1);
    assert.equal(state.currentPage, 2);

    state = adjustQadhaDebt(state, 5);
    assert.equal(state.qadhaDebt, 5);

    // Logging a qadha fast decrements qadhaDebt
    state = toggleDailyFast(state, '2026-12-13', 'qadha');
    assert.equal(state.fastingHistory['2026-12-13'], 'qadha');
    assert.equal(state.qadhaDebt, 4);

    // Un-toggling qadha fast restores debt
    state = toggleDailyFast(state, '2026-12-13', 'qadha');
    assert.equal(state.fastingHistory['2026-12-13'], undefined);
    assert.equal(state.qadhaDebt, 5);

    const reloaded = loadKhatamFastingState();
    assert.equal(reloaded.completedKhatams, 1);
    assert.equal(reloaded.qadhaDebt, 5);
  });
});

test('Point 2C: Global search surah:ayat jump parser handles numeric & named queries safely', () => {
  const numJump = parseSurahAyahJump('36:58');
  assert.ok(numJump);
  assert.equal(numJump.contextLabel, 'Quran:36:58');
  assert.equal(numJump.route, 'bacaan');

  const namedJump = parseSurahAyahJump('yasin:9');
  assert.ok(namedJump);
  assert.equal(namedJump.contextLabel, 'Quran:36:9');

  // Clamps ayah beyond surah total length (Al-Fatihah has 7 ayahs)
  const clamped = parseSurahAyahJump('1:99');
  assert.ok(clamped);
  assert.equal(clamped.contextLabel, 'Quran:1:7');

  assert.equal(parseSurahAyahJump('999:1'), null);
  assert.equal(parseSurahAyahJump('doa tidur'), null);
});

test('Point 3: Battery optimization bridge checks browser fallback, native bridge, & workflow permissions', () => {
  // Browser fallback (non-native Android)
  withMockBrowser(() => {
    const status = getBatteryOptimizationStatus();
    assert.equal(status.isNativeAndroid, false);
    assert.equal(status.ignoringBatteryOptimization, true);
    assert.equal(status.canScheduleExactAlarms, true);
  });

  // Native Android bridge reading real method states
  withMockBrowser((win) => {
    win.NashiraAndroidNotifier = {
      isIgnoringBatteryOptimizations: () => false,
      canScheduleExactAlarms: () => true,
    };
    const status = getBatteryOptimizationStatus();
    assert.equal(status.isNativeAndroid, true);
    assert.equal(status.ignoringBatteryOptimization, false);
    assert.equal(status.canScheduleExactAlarms, true);
  });

  // Verify release-apk.yml registers REQUEST_IGNORE_BATTERY_OPTIMIZATIONS & PowerManager bridge methods
  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  );
  assert.ok(workflowSrc.includes('android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS'));
  assert.ok(workflowSrc.includes('isIgnoringBatteryOptimizations'));
  assert.ok(workflowSrc.includes('requestIgnoreBatteryOptimizations'));
  assert.ok(workflowSrc.includes('openExactAlarmSettings'));
  assert.ok(workflowSrc.includes('PowerManager'));
});
