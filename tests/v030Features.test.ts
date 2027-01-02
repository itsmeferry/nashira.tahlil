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
  buildSelametanIcsCalendar,
  computePreviousIsoDate,
  deleteSelametanRemindersByRecord,
  getActiveSelametanH1Alerts,
  loadSelametanH1Reminders,
  replaceSelametanRemindersForRecord,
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
import {
  buildUpcomingReminderItems,
  getBatteryOptimizationStatus,
  resolveOptimalWiridTimes,
} from '../src/services/prayerNotificationService.ts';
import {
  DEFAULT_REMINDER_SETTINGS,
  calculateKemenagPrayerSchedule,
} from '../src/services/prayerTimesService.ts';
import { INDONESIA_REGIONS, type IndonesiaTimezone } from '../src/data/indonesiaRegions.ts';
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

test('v1.0.1-rc version metadata, CI versionCode (100013), & elderMode reading preference', () => {
  assert.equal(NASHIRA_VERSION, '1.4.14');
  assert.equal(compareAppVersions('0.4.1-beta', 'v1.4.14'), 1);
  assert.equal(DEFAULT_READING_PREFS.elderMode, false);

  withMockBrowser(() => {
    saveReadingPreferences({ ...DEFAULT_READING_PREFS, elderMode: true });
    assert.equal(loadReadingPreferences().elderMode, true);
  });

  const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8')) as {
    version: string;
  };
  assert.equal(pkg.version, '1.4.14');

  const bullets = extractReleaseFeatureBullets('', '1.0.1-rc');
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
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('android.permission.REQUEST_IGNORE_BATTERY_OPTIMIZATIONS'));
  assert.ok(workflowSrc.includes('isIgnoringBatteryOptimizations'));
  assert.ok(workflowSrc.includes('requestIgnoreBatteryOptimizations'));
  assert.ok(workflowSrc.includes('openExactAlarmSettings'));
  assert.ok(workflowSrc.includes('PowerManager'));
});

test('v0.3.1-beta assets integrity, clipping layout fixes & non-overlapping Wirid scheduling', () => {
  // 1. All 24 hourly masjid backdrop WebP images exist and are substantial (> 40 KB)
  for (let h = 0; h < 24; h++) {
    const hh = String(h).padStart(2, '0');
    const filePath = path.join(process.cwd(), 'public', 'backdrops', `jam_${hh}.webp`);
    assert.ok(fs.existsSync(filePath), `Missing backdrop jam_${hh}.webp`);
    const stat = fs.statSync(filePath);
    assert.ok(stat.size > 40_000, `Backdrop jam_${hh}.webp unexpectedly small (${stat.size} bytes)`);
  }

  // 2. All 7 prayer notification PNG scenes + 2 dedicated Wirid scenes exist, start with PNG magic, and stay < 1 MB
  const pngHeader = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  for (const key of ['tahajud', 'subuh', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya', 'wirid-pagi', 'wirid-sore']) {
    const filePath = path.join(process.cwd(), 'public', 'notif-scenes', `${key}.png`);
    assert.ok(fs.existsSync(filePath), `Missing notif-scene ${key}.png`);
    const buf = fs.readFileSync(filePath);
    assert.ok(buf.subarray(0, 8).equals(pngHeader), `${key}.png is not a valid PNG`);
    assert.ok(buf.byteLength < 1_000_000, `${key}.png exceeds 1 MB (${buf.byteLength} bytes)`);
  }

  // 3. Web & Android widget clipping regression checks (no space-y margin on inset-0 backdrop parent)
  const berandaSrc = fs.readFileSync(path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'), 'utf8');
  const prayerSectionIdx = berandaSrc.indexOf('data-home-section="prayer-schedule"');
  assert.ok(prayerSectionIdx > 0);
  const prayerSectionTag = berandaSrc.slice(Math.max(0, prayerSectionIdx - 90), prayerSectionIdx + 360);
  assert.equal(prayerSectionTag.includes('space-y-'), false, 'Beranda prayer-schedule outer section must not use space-y-*');

  const widgetModalSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/PrayerWidgetModal.tsx'), 'utf8');
  for (const size of ['compact', 'medium', 'large']) {
    const idx = widgetModalSrc.indexOf(`data-widget-preview="${size}"`);
    assert.ok(idx > 0);
    const snippet = widgetModalSrc.slice(Math.max(0, idx - 260), idx + 120);
    assert.equal(snippet.includes('space-y-'), false, `Widget preview ${size} outer container must not use space-y-*`);
  }

  const backdropSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/PrayerCardBackdropSvg.tsx'), 'utf8');
  assert.ok(backdropSrc.includes('!m-0'));

  const notifModalSrc = fs.readFileSync(path.join(process.cwd(), 'src/components/NotificationCenterModal.tsx'), 'utf8');
  assert.ok(notifModalSrc.includes('aspect-[12/5]'));

  const workflowSrc = fs.readFileSync(path.join(process.cwd(), '.github/workflows/release-apk.yml'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('notif_scene_wirid_pagi'));
  assert.ok(workflowSrc.includes('notif_scene_wirid_sore'));
  assert.ok(workflowSrc.includes('inScaled = false'));
  assert.ok(workflowSrc.includes('widget_border_overlay'));
  assert.equal((workflowSrc.match(/android:clipToOutline="true"/g) ?? []).length >= 3, true);

  // 4. Non-overlapping Wirid Pagi & Sore scheduling across WIB, WITA & WIT cities
  const sampleCities: Array<{ name: string; lat: number; lon: number; tz: IndonesiaTimezone; iana: 'Asia/Jakarta' | 'Asia/Makassar' | 'Asia/Jayapura'; offset: 7 | 8 | 9 }> = [
    { name: 'Jakarta Pusat', lat: -6.1805, lon: 106.8284, tz: 'WIB', iana: 'Asia/Jakarta', offset: 7 },
    { name: 'Kabupaten Malang', lat: -8.0462, lon: 112.5678, tz: 'WIB', iana: 'Asia/Jakarta', offset: 7 },
    { name: 'Banda Aceh', lat: 5.5483, lon: 95.3238, tz: 'WIB', iana: 'Asia/Jakarta', offset: 7 },
    { name: 'Makassar', lat: -5.1477, lon: 119.4327, tz: 'WITA', iana: 'Asia/Makassar', offset: 8 },
    { name: 'Jayapura', lat: -2.5916, lon: 140.669, tz: 'WIT', iana: 'Asia/Jayapura', offset: 9 },
  ];

  const refDate = new Date('2026-12-13T00:00:00.000Z');
  for (const city of sampleCities) {
    const schedule = calculateKemenagPrayerSchedule({ latitude: city.lat, longitude: city.lon }, city.tz, refDate);
    const wirid = resolveOptimalWiridTimes(schedule);
    const pagiTotal = wirid.pagiHour * 60 + wirid.pagiMinute;
    const soreTotal = wirid.soreHour * 60 + wirid.soreMinute;

    const toMin = (hhmm: string) => {
      const [h, m] = hhmm.split(':').map(Number);
      return h * 60 + m;
    };

    const subuhMin = toMin(schedule.slots.find((s) => s.key === 'subuh')!.timeFormatted);
    const dzuhurMin = toMin(schedule.slots.find((s) => s.key === 'dzuhur')!.timeFormatted);
    const asharMin = toMin(schedule.slots.find((s) => s.key === 'ashar')!.timeFormatted);
    const maghribMin = toMin(schedule.slots.find((s) => s.key === 'maghrib')!.timeFormatted);
    const dhuhaMin = toMin(schedule.sunnahSlots.find((s) => s.key === 'dhuha')!.timeFormatted);

    // Morning Wirid sits calmly between Dhuha and Dzuhur with >= 60m clearance
    assert.ok(pagiTotal >= dhuhaMin + 60, `${city.name} pagi too close to Dhuha (${wirid.pagiFormatted})`);
    assert.ok(pagiTotal <= dzuhurMin - 60, `${city.name} pagi too close to Dzuhur (${wirid.pagiFormatted})`);
    assert.ok(pagiTotal - subuhMin >= 180, `${city.name} pagi must be hours after Subuh`);

    // Afternoon Wirid sits calmly between Ashar and Maghrib with >= 45m clearance
    assert.ok(soreTotal >= asharMin + 45, `${city.name} sore too close to Ashar (${wirid.soreFormatted})`);
    assert.ok(soreTotal <= maghribMin - 45, `${city.name} sore too close to Maghrib (${wirid.soreFormatted})`);

    // Also verify buildUpcomingReminderItems emits wirid-pagi/wirid-sore with new PNG paths & >=45m separation from all prayer alerts
    const upcoming = buildUpcomingReminderItems(
      schedule,
      {
        mode: 'manual',
        region: {
          id: city.name.toLowerCase(),
          name: city.name,
          province: city.name,
          latitude: city.lat,
          longitude: city.lon,
          timezone: city.tz,
          ianaTimezone: city.iana,
          utcOffsetHours: city.offset,
        },
        coordinates: { latitude: city.lat, longitude: city.lon },
        updatedAt: refDate.toISOString(),
      },
      { ...DEFAULT_REMINDER_SETTINGS, prePrayer10mEnabled: true, wiridReminderEnabled: true },
      refDate
    );
    const wPagiItem = upcoming.find((i) => i.prayerKey === 'wirid-pagi');
    const wSoreItem = upcoming.find((i) => i.prayerKey === 'wirid-sore');
    assert.equal(wPagiItem?.image, '/notif-scenes/wirid-pagi.png');
    assert.equal(wSoreItem?.image, '/notif-scenes/wirid-sore.png');

    for (const pItem of upcoming.filter((i) => i.kind === 'prayer' || i.kind === 'pre-prayer' || i.kind === 'sunnah')) {
      const diffPagi = Math.abs((wPagiItem?.triggerAtMs ?? 0) - pItem.triggerAtMs);
      const diffSore = Math.abs((wSoreItem?.triggerAtMs ?? 0) - pItem.triggerAtMs);
      assert.ok(diffPagi >= 44 * 60 * 1000, `${city.name} wirid-pagi overlapped ${pItem.id}`);
      assert.ok(diffSore >= 44 * 60 * 1000, `${city.name} wirid-sore overlapped ${pItem.id}`);
    }
  }
});

test('v0.3.5-beta Umm al-Qura Hijri accuracy, converter clamping, dual-month span, timezone widget parity & localized Ibadah titles', async () => {
  const {
    gregorianPartsToHijri,
    gregorianToHijri,
    hijriToGregorian,
    getHijriMonthLength,
  } = await import('../src/services/hijriCalendarService.ts');
  const { formatHijriSpanLabel, getMomentsForDate } = await import(
    '../src/features/islamic/KalenderHijriahView.tsx'
  );
  const { buildWidgetStatePayload, DEFAULT_PRAYER_WIDGET_PREFS } = await import(
    '../src/services/prayerWidgetService.ts'
  );

  // 1. Exact December 2026 Umm al-Qura alignment (matching al-habib.info / Kemenag standard)
  assert.deepEqual(gregorianPartsToHijri(2026, 12, 1), {
    year: 1448,
    month: 6,
    day: 21,
    monthName: 'Jumadil Akhir',
  });
  assert.deepEqual(gregorianPartsToHijri(2026, 12, 9), {
    year: 1448,
    month: 6,
    day: 29,
    monthName: 'Jumadil Akhir',
  });
  assert.deepEqual(gregorianPartsToHijri(2026, 12, 10), {
    year: 1448,
    month: 7,
    day: 1,
    monthName: 'Rajab',
  });
  assert.deepEqual(gregorianPartsToHijri(2026, 12, 15), {
    year: 1448,
    month: 7,
    day: 6,
    monthName: 'Rajab',
  });
  assert.deepEqual(gregorianPartsToHijri(2026, 12, 31), {
    year: 1448,
    month: 7,
    day: 22,
    monthName: 'Rajab',
  });

  // Ayyamul Bidh Rajab 1448 falls on 22-24 December 2026
  for (const gd of [22, 23, 24]) {
    const dt = new Date(2026, 11, gd);
    const h = gregorianToHijri(dt);
    const moments = getMomentsForDate(dt, h);
    assert.ok(
      moments.some((m) => m.title.includes('Ayyamul Bidh')),
      `Expected Ayyamul Bidh on 2026-12-${gd}`
    );
  }

  // 2. 29-day Hijri month clamping & dual month header label
  assert.equal(getHijriMonthLength(1448, 6), 29);
  assert.equal(getHijriMonthLength(1448, 7), 30);
  const clamped = hijriToGregorian(1448, 6, 30);
  assert.equal(clamped.getFullYear(), 2026);
  assert.equal(clamped.getMonth(), 11);
  assert.equal(clamped.getDate(), 9);
  assert.equal(
    formatHijriSpanLabel(
      gregorianPartsToHijri(2026, 12, 1),
      gregorianPartsToHijri(2026, 12, 31)
    ),
    'Jumadil Akhir – Rajab 1448 H'
  );

  // 3. Roundtrip consistency across 1950..2075
  for (let y = 1950; y <= 2075; y += 5) {
    for (const m of [1, 3, 6, 9, 12]) {
      const d = new Date(y, m - 1, 15);
      const h = gregorianToHijri(d);
      const back = hijriToGregorian(h.year, h.month, h.day);
      assert.equal(back.getFullYear(), y);
      assert.equal(back.getMonth(), m - 1);
      assert.equal(back.getDate(), 15);
    }
  }

  // 4. Timezone-aware widget date crossover: 2026-12-09T16:30:00Z is 23:30 WIB (9 Dec = 29 Jumadil Akhir),
  //    but already 00:30 WITA on 10 Dec (= 1 Rajab 1448 H).
  const crossUtc = new Date('2026-12-09T16:30:00.000Z');
  const wibRegion = INDONESIA_REGIONS.find((r) => r.timezone === 'WIB') ?? INDONESIA_REGIONS[0];
  const witaRegion = INDONESIA_REGIONS.find((r) => r.timezone === 'WITA') ?? INDONESIA_REGIONS[0];
  const wibSched = calculateKemenagPrayerSchedule(
    { latitude: wibRegion.latitude, longitude: wibRegion.longitude },
    wibRegion.timezone,
    crossUtc
  );
  const witaSched = calculateKemenagPrayerSchedule(
    { latitude: witaRegion.latitude, longitude: witaRegion.longitude },
    witaRegion.timezone,
    crossUtc
  );
  const wibWidget = buildWidgetStatePayload({
    schedule: wibSched,
    regionSelection: {
      mode: 'manual',
      region: wibRegion,
      coordinates: { latitude: wibRegion.latitude, longitude: wibRegion.longitude },
      updatedAt: crossUtc.toISOString(),
    },
    prefs: DEFAULT_PRAYER_WIDGET_PREFS,
    nowDate: crossUtc,
  });
  const witaWidget = buildWidgetStatePayload({
    schedule: witaSched,
    regionSelection: {
      mode: 'manual',
      region: witaRegion,
      coordinates: { latitude: witaRegion.latitude, longitude: witaRegion.longitude },
      updatedAt: crossUtc.toISOString(),
    },
    prefs: DEFAULT_PRAYER_WIDGET_PREFS,
    nowDate: crossUtc,
  });
  assert.equal(wibWidget.hijriDate, '29 Jumadil Akhir 1448 H');
  assert.equal(witaWidget.hijriDate, '1 Rajab 1448 H');

  // 5. Verify localized header titles in App.tsx & pure-Java Umm al-Qura rollover in workflow
  const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(appSrc.includes('Hijri Calendar & Weton'));
  assert.ok(appSrc.includes('Adhan Reminders'));
  const kalSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/islamic/KalenderHijriahView.tsx'),
    'utf8'
  );
  assert.ok(kalSrc.includes('Weton {convGregResult.weton.hari} {convGregResult.weton.pasaran}'));
  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('UMMALQURA_MONTH_MASKS'));
  assert.ok(workflowSrc.includes('formatHijriDateForCalendar'));
});

test('v0.3.6-beta smooth gradient TopAppBar scrim, unified action pill & silent background APK auto-download', () => {
  const indexCss = fs.readFileSync(path.join(process.cwd(), 'src/index.css'), 'utf8');
  assert.ok(indexCss.includes('.nashira-header-scrim'));
  assert.ok(indexCss.includes('linear-gradient('));
  assert.ok(indexCss.includes('blur(14px)'));
  assert.ok(indexCss.includes('.nashira-action-pill'));

  const chromeSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/shell/HeaderChrome.tsx'),
    'utf8'
  );
  assert.ok(chromeSrc.includes('nashira-header-scrim'));
  assert.ok(chromeSrc.includes('nashira-action-pill'));
  assert.ok(chromeSrc.includes('h-[44px]'));
  assert.ok(chromeSrc.includes('rounded-full'));

  const topBarSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/shell/TopAppBar.tsx'),
    'utf8'
  );
  assert.equal(topBarSrc.includes('border-b'), false);
  assert.ok(topBarSrc.includes('HeaderScrimLayer'));
  assert.ok(topBarSrc.includes('--nashira-safe-top'));

  const appShellSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/shell/AppShell.tsx'),
    'utf8'
  );
  assert.ok(appShellSrc.includes("hideTopBar ? 'pt-0' : 'pt-4'"));

  const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  const topBarIdx = appSrc.indexOf('const topBarActions =');
  const navLabelsIdx = appSrc.indexOf('const navLabels:', topBarIdx);
  const topBarBlock = appSrc.slice(topBarIdx, navLabelsIdx);
  assert.ok(topBarBlock.includes('<HeaderActionPill'));
  assert.ok(topBarBlock.includes('<HeaderPillDivider />'));
  assert.ok(topBarBlock.includes('w-[38px] h-[38px]'));
  assert.ok(topBarBlock.includes('Compass'));
  assert.ok(topBarBlock.includes('unreadNotifCount > 0'));
  assert.ok(appSrc.includes('onInstallUpdate={apkUpdater.installDownloadedApk}'));

  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('public void downloadApkInBackground('));
  assert.ok(workflowSrc.includes('performApkDownload(downloadUrl, rawFilename, false);'));
  assert.ok(workflowSrc.includes('public void installLastDownloadedApk()'));

  const hookSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/hooks/useApkUpdater.ts'),
    'utf8'
  );
  assert.ok(hookSrc.includes('startNativeAndroidApkBackgroundDownload'));
  assert.ok(hookSrc.includes('downloadedTagRef.current === release.tagName'));
  assert.ok(hookSrc.includes('void beginBackgroundDownload(res.release)'));
  assert.ok(hookSrc.includes('installDownloadedApk'));

  const modalSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ApkUpdateModal.tsx'),
    'utf8'
  );
  assert.ok(modalSrc.includes('ApkDownloadProgressCard'));
  assert.ok(modalSrc.includes('ArrowDownToLine'));
  assert.ok(modalSrc.includes('Pasang Sekarang'));
  assert.ok(modalSrc.includes('Menyiapkan pembaruan…'));
  assert.ok(modalSrc.includes('Membuka pemasang…'));
  assert.ok(modalSrc.includes('Unduh APK Langsung via Browser'));
});

test('v0.3.7-beta unified gradient scrim headers & HeaderActionPill across ContinuousReader, QuranView, and NashiraShell', () => {
  const continuousSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ContinuousReader.tsx'),
    'utf8'
  );
  const crStart = continuousSrc.indexOf('<header');
  const crEnd = continuousSrc.indexOf('</header>', crStart);
  const crHeader = continuousSrc.slice(crStart, crEnd);
  assert.equal(crHeader.includes('border-b'), false);
  assert.equal(crHeader.includes('elevation-1'), false);
  assert.ok(crHeader.includes('<HeaderScrimLayer />'));
  assert.ok(crHeader.includes('<HeaderActionPill'));
  assert.equal(crHeader.includes('rounded-full border'), false);

  const quranSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/reading/QuranView.tsx'),
    'utf8'
  );
  const qHeaders = [...quranSrc.matchAll(/<header[\s\S]*?<\/header>/g)].map((m) => m[0]);
  assert.equal(qHeaders.length, 2, 'Expected both Juz Reader and Surah Detail Reader headers');
  for (const h of qHeaders) {
    assert.equal(h.includes('border-b'), false);
    assert.equal(h.includes('elevation-1'), false);
    assert.ok(h.includes('<HeaderScrimLayer />'));
    assert.ok(h.includes('<HeaderActionPill>'));
  }
  assert.ok(qHeaders[1].includes('<HeaderPillDivider />'));
  assert.ok(qHeaders[1].includes('top-[50px]'));

  // NashiraShell legacy dihapus audit tahap 13; shell aktif AppShell/TopAppBar.
});

test('v0.3.8-beta Home-only Notification/Theme pill & Quran TopAppBar Cari Ayat + Pengaturan pill', () => {
  const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(appSrc.includes("activeNav === 'beranda' && !hasNestedBack"));
  assert.ok(
    appSrc.includes("activeNav === 'bacaan' && readingSubView.type === 'quran'")
  );

  const topBarIdx = appSrc.indexOf('const topBarActions =');
  const navLabelsIdx = appSrc.indexOf('const navLabels:', topBarIdx);
  const topBarBlock = appSrc.slice(topBarIdx, navLabelsIdx);
  assert.ok(topBarBlock.includes('isHomeTopBar ?'));
  assert.ok(topBarBlock.includes(': isQuranDirectoryTopBar ?'));
  assert.ok(topBarBlock.includes(': undefined'));
  assert.ok(topBarBlock.includes("setReadingSubView({ type: 'cari-ayat' })"));
  assert.ok(topBarBlock.includes('setQuranSettingsSignal'));
  assert.ok(topBarBlock.includes('ext.header.searchAyah'));
  assert.ok(topBarBlock.includes('ext.header.quranSettings'));

  const quranSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/reading/QuranView.tsx'),
    'utf8'
  );
  const dirStart = quranSrc.indexOf('// Directory of 114 Surahs');
  const dirIntro = quranSrc.slice(dirStart, dirStart + 320);
  assert.equal(dirIntro.includes('Cari Ayat'), false);
  assert.equal(dirIntro.includes('Pengaturan'), false);
  assert.ok(quranSrc.includes('settingsOpenSignal'));
  assert.ok(quranSrc.includes('nashira-open-quran-settings'));

  const bacaanSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/reading/BacaanHub.tsx'),
    'utf8'
  );
  assert.ok(bacaanSrc.includes('quranSettingsSignal'));
  assert.ok(bacaanSrc.includes('settingsOpenSignal={quranSettingsSignal}'));
});

test('v0.3.9-beta Automatic Selametan 1-1000d sync, edit replacement, cascade delete, .ics calendar & Android CalendarContract bridge', () => {
  withMockBrowser(() => {
    const recId = 'rec_test_1000d';
    const initialEntries = [
      { milestoneKey: 'geblag', title: 'Geblag (Hari ke-1) Alm. Bapak fulan', subjectName: 'Bapak fulan bin Fulan', eventDateISO: '2026-12-01' },
      { milestoneKey: 'nelung_dina', title: 'Nelung Dina (3 Hari)', subjectName: 'Bapak fulan bin Fulan', eventDateISO: '2026-12-03' },
      { milestoneKey: 'nyewu', title: 'Nyewu (1000 Hari)', subjectName: 'Bapak fulan bin Fulan', eventDateISO: '2029-08-26' },
    ];
    const created = replaceSelametanRemindersForRecord(recId, initialEntries);
    assert.equal(created.length, 3);
    assert.equal(loadSelametanH1Reminders().filter((r) => r.recordId === recId).length, 3);

    // Editing date/name replaces existing linked reminders atomically without duplicates
    replaceSelametanRemindersForRecord(recId, [
      { milestoneKey: 'geblag', title: 'Geblag (Hari ke-1) Alm. Bapak Baru', subjectName: 'Bapak Baru bin Fulan', eventDateISO: '2026-12-02' },
      { milestoneKey: 'nelung_dina', title: 'Nelung Dina (3 Hari)', subjectName: 'Bapak Baru bin Fulan', eventDateISO: '2026-12-04' },
      { milestoneKey: 'nyewu', title: 'Nyewu (1000 Hari)', subjectName: 'Bapak Baru bin Fulan', eventDateISO: '2029-08-27' },
    ]);
    const updated = loadSelametanH1Reminders().filter((r) => r.recordId === recId);
    assert.equal(updated.length, 3);
    assert.equal(updated.find((r) => r.milestoneKey === 'nyewu')?.eventDateISO, '2029-08-27');

    // RFC-5545 multi-event .ics output with H-1 VALARM
    const ics = buildSelametanIcsCalendar({
      recordId: recId,
      subjectName: 'Bapak Baru bin Fulan',
      events: [
        {
          uid: `slm_${recId}_nyewu`,
          milestoneKey: 'nyewu',
          title: 'Nyewu (1000 Hari) — Bapak Baru bin Fulan',
          description: 'Pengingat Selametan',
          dateISO: '2029-08-27',
          timeLocal: '18:30',
          location: 'Kediaman Keluarga / Majelis Warga',
        },
      ],
    });
    assert.ok(ics.includes('BEGIN:VCALENDAR'));
    assert.ok(ics.includes('BEGIN:VEVENT'));
    assert.ok(ics.includes('TRIGGER:-P1D'));
    assert.ok(ics.includes('END:VCALENDAR'));

    // Deleting cascades all linked reminders cleanly
    deleteSelametanRemindersByRecord(recId);
    assert.equal(loadSelametanH1Reminders().filter((r) => r.recordId === recId).length, 0);
  });

  const selametanSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/islamic/SelametanView.tsx'),
    'utf8'
  );
  assert.ok(!selametanSrc.includes('Jadwalkan ke Majelis'));
  assert.ok(selametanSrc.includes('handleStartEditRecord'));
  assert.ok(selametanSrc.includes('replaceSelametanRemindersForRecord'));
  assert.ok(selametanSrc.includes('syncSelametanToDeviceCalendar'));
  assert.ok(selametanSrc.includes('deleteSelametanFromDeviceCalendar'));
  assert.ok(selametanSrc.includes('onSyncSelametanRecord'));
  assert.ok(selametanSrc.includes('onDeleteSelametanRecord'));

  const kalenderSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/islamic/KalenderHijriahView.tsx'),
    'utf8'
  );
  assert.ok(kalenderSrc.includes('nashira-community-schedules-updated'));
  assert.ok(kalenderSrc.includes('Selametan / Majelis'));

  const workflowYml = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowYml.includes('android.permission.READ_CALENDAR'));
  assert.ok(workflowYml.includes('android.permission.WRITE_CALENDAR'));
  assert.ok(workflowYml.includes('NashiraCalendarBridge'));
  assert.ok(workflowYml.includes('NashiraAndroidCalendar'));
  assert.ok(workflowYml.includes('104065'));
});
