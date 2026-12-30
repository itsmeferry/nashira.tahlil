import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  DAILY_INSIGHT_TABLE_DAYS,
  PRAYER_SCHEDULE_HORIZON_DAYS,
  buildDailyInsightTableItems,
  buildMultiDayReminderItems,
  buildNativeScheduleConfig,
  buildUpcomingReminderItems,
  computeReminderAlarmId,
  resolveOptimalWiridTimes,
} from '../src/services/prayerNotificationService.ts';
import { computeNativeDayTimes } from '../src/services/prayerEnginePort.ts';
import { INDONESIA_REGIONS } from '../src/data/indonesiaRegions.ts';
import {
  DEFAULT_REMINDER_SETTINGS,
  calculateKemenagPrayerSchedule,
  createDefaultRegionSelection,
  type PrayerReminderSettings,
} from '../src/services/prayerTimesService.ts';

// Audit tahap 7: before, JS synced only today's remaining prayers to native
// alarms (wirid/sunnah next occurrence, Nashira Daily 7 days), so adzan stopped
// the next day if the app was not opened, and reboot wiped alarms with no boot
// receiver. Revision (Ferry: adzan must not stop after 14 days either): JS
// syncs location+method config to native; the native engine recomputes each
// future date's realtime adzan times from the stored coordinates (port of the
// adhan/Kemenag calculation, mirrored in prayerEnginePort.ts) and renews the
// armed 14-day horizon by itself via daily maintenance alarm, firing receiver
// and boot/timezone/package-replaced receiver. Nashira Daily content is a
// precomputed table; adzan/wirid/sunnah need no table and are indefinite.

const region = createDefaultRegionSelection();
const settings: PrayerReminderSettings = { ...DEFAULT_REMINDER_SETTINGS };
// 20:00 WIB, after Isya: the old code would leave tomorrow with no adzan.
const afterIsya = new Date('2026-12-30T20:00:00+07:00');

test('tahap7: horizon is 14 days and covers tomorrow Subuh after Isya', () => {
  assert.equal(PRAYER_SCHEDULE_HORIZON_DAYS, 14);
  const items = buildMultiDayReminderItems(region, settings, afterIsya);
  const prayer = items.filter((i) => i.kind === 'prayer');
  // 14 calendar days x 5 prayers, minus today's already-past slots.
  assert.ok(prayer.length >= 13 * 5 && prayer.length <= 14 * 5, `prayer=${prayer.length}`);
  const tomorrowSubuh = prayer.find((i) => i.id.startsWith('2026-12-31:subuh'));
  assert.ok(tomorrowSubuh, 'tomorrow Subuh scheduled without opening the app');
  assert.ok(tomorrowSubuh.triggerAtMs > afterIsya.getTime());
  const day14 = prayer.filter((i) => i.id.startsWith('2027-01-12:'));
  assert.equal(day14.length, 5, 'last horizon day has all five prayers');
  const beyond = prayer.filter((i) => i.id.startsWith('2027-01-13:'));
  assert.equal(beyond.length, 0, 'nothing beyond the 14-day horizon');
});

test('tahap7: pre-10m, wirid, sunnah and Daily repeat every horizon day', () => {
  const items = buildMultiDayReminderItems(region, settings, afterIsya);
  const count = (kind: string) => items.filter((i) => i.kind === kind).length;
  assert.equal(count('pre-prayer'), count('prayer'), 'one -10m reminder per prayer');
  assert.ok(count('wirid') >= 26, `wirid=${count('wirid')}`);
  assert.ok(count('sunnah') >= 26, `sunnah=${count('sunnah')}`);
  // 14 calendar days; today's 07:00 already passed at 20:00, so 13 future.
  assert.equal(count('insight'), 13, 'Nashira Daily for the full horizon');
  for (const item of items) {
    assert.ok(item.triggerAtMs > afterIsya.getTime(), item.id);
  }
  const sorted = [...items].sort((a, b) => a.triggerAtMs - b.triggerAtMs);
  assert.deepEqual(items.map((i) => i.id), sorted.map((i) => i.id), 'sorted by trigger');
});

test('tahap7: item ids and alarm request codes are unique and stable', () => {
  const items = buildMultiDayReminderItems(region, settings, afterIsya);
  assert.equal(new Set(items.map((i) => i.id)).size, items.length, 'unique item ids');
  const alarmIds = items.map((i) => computeReminderAlarmId(i.id));
  assert.equal(new Set(alarmIds).size, items.length, 'unique alarm request codes');
  // Same item synced again tomorrow keeps its alarm id (replace, not duplicate),
  // and the -10m reminder never collides with its main prayer alarm.
  assert.equal(
    computeReminderAlarmId('2026-12-31:subuh:0'),
    computeReminderAlarmId('2026-12-31:subuh:0')
  );
  assert.notEqual(
    computeReminderAlarmId('2026-12-31:subuh:0'),
    computeReminderAlarmId('2026-12-31:subuh:pre10m')
  );
  assert.notEqual(
    computeReminderAlarmId('2026-12-31:subuh:0'),
    computeReminderAlarmId('2027-01-01:subuh:0')
  );
});

test('tahap7: settings respected across the horizon, master off is empty', () => {
  const noSubuh: PrayerReminderSettings = {
    ...settings,
    enabled: { ...settings.enabled, subuh: false },
    prePrayer10mEnabled: false,
    wiridReminderEnabled: false,
    dailyInsightEnabled: false,
    sunnahEnabled: { tahajud: false, dhuha: false },
  };
  const items = buildMultiDayReminderItems(region, noSubuh, afterIsya);
  assert.ok(items.every((i) => i.kind === 'prayer' && i.prayerKey !== 'subuh'));
  assert.ok(items.length >= 13 * 4);
  assert.deepEqual(
    buildMultiDayReminderItems(region, { ...settings, masterEnabled: false }, afterIsya),
    []
  );
});

test('tahap7: today-only upcoming builder behaviour is unchanged', () => {
  const schedule = calculateKemenagPrayerSchedule(
    region.coordinates,
    region.region.timezone,
    afterIsya
  );
  const items = buildUpcomingReminderItems(schedule, region, settings, afterIsya);
  assert.equal(items.filter((i) => i.kind === 'insight').length, 7, 'Daily still 7 in today view');
  assert.ok(items.some((i) => i.prayerKey === 'wirid-pagi'), 'wirid next occurrence kept');
});

test('tahap7 revisi: native config carries location, method inputs and settings', () => {
  const config = buildNativeScheduleConfig(region, settings, afterIsya.getTime());
  assert.equal(config.version, 2);
  assert.equal(config.latitude, region.coordinates.latitude);
  assert.equal(config.longitude, region.coordinates.longitude);
  assert.equal(config.timezoneOffsetHours, region.region.utcOffsetHours);
  assert.equal(config.timezoneLabel, region.region.timezone);
  assert.equal(config.masterEnabled, true);
  assert.deepEqual(config.enabled, settings.enabled);
  assert.equal(config.atmosphere.subuh.headline.length > 0, true);
  const off = buildNativeScheduleConfig(
    region,
    { ...settings, masterEnabled: false },
    afterIsya.getTime()
  );
  assert.equal(off.masterEnabled, false, 'master off syncs so native cancels renewal');
});

test('tahap7 revisi: Daily table is long, unique and future-only', () => {
  const table = buildDailyInsightTableItems(region, settings, afterIsya);
  assert.equal(DAILY_INSIGHT_TABLE_DAYS, 1096);
  // 1096 days from today; today's 07:00 already passed at 20:00.
  assert.equal(table.length, DAILY_INSIGHT_TABLE_DAYS - 1);
  assert.equal(new Set(table.map((i) => i.id)).size, table.length);
  assert.ok(table.every((i) => i.triggerAtMs > afterIsya.getTime()));
  assert.ok(table[table.length - 1].id.startsWith('2029-'), 'table reaches ~3 years');
  assert.deepEqual(
    buildDailyInsightTableItems(region, { ...settings, dailyInsightEnabled: false }, afterIsya),
    []
  );
});

test('tahap7 revisi: native engine parity vs JS/Kemenag for distant dates', () => {
  // The native Java engine is a line-for-line port of prayerEnginePort.ts.
  // Each future date is computed from coordinates for that date (realtime
  // daily adzan), never copied from today: Subuh clock time must drift.
  const picks = ['jkt-pusat', 'makassar', 'jayapura', 'banda-aceh', 'kupang']
    .map((id) => INDONESIA_REGIONS.find((r) => r.id === id))
    .filter((r): r is (typeof INDONESIA_REGIONS)[number] => Boolean(r));
  assert.ok(picks.length >= 3, `regions found: ${picks.map((r) => r.id).join(',')}`);
  let maxDiffMin = 0;
  const subuhClock = new Set();
  for (const r of picks) {
    for (const addDays of [0, 1, 30, 180, 365, 730]) {
      const base = new Date(Date.UTC(2026, 11, 30, 12, 0) + addDays * 86400000);
      const y = base.getUTCFullYear();
      const m = base.getUTCMonth() + 1;
      const d = base.getUTCDate();
      const anchor = new Date(Date.UTC(y, m - 1, d, 12 - r.utcOffsetHours, 0));
      const js = calculateKemenagPrayerSchedule(
        { latitude: r.latitude, longitude: r.longitude },
        r.timezone,
        anchor
      );
      const nat = computeNativeDayTimes(r.latitude, r.longitude, y, m, d);
      const pairs = [
        [js.slots[0].timestampMs, nat.subuh],
        [js.slots[1].timestampMs, nat.dzuhur],
        [js.slots[2].timestampMs, nat.ashar],
        [js.slots[3].timestampMs, nat.maghrib],
        [js.slots[4].timestampMs, nat.isya],
        [js.terbitTimestampMs, nat.sunrise],
        [js.sunnahSlots[0].timestampMs, nat.tahajud],
        [js.sunnahSlots[1].timestampMs, nat.dhuha],
      ];
      for (const [a, b] of pairs) {
        maxDiffMin = Math.max(maxDiffMin, Math.abs(a - b) / 60000);
      }
      if (r.id === picks[0]?.id) subuhClock.add(js.slots[0].timeFormatted);
      // Wirid windows derive from the same day's times in both engines.
      const wirid = resolveOptimalWiridTimes(js);
      assert.ok(wirid.pagiFormatted < wirid.soreFormatted);
    }
  }
  assert.equal(maxDiffMin, 0, `max native-vs-JS diff ${maxDiffMin} minutes`);
  assert.ok(subuhClock.size >= 3, `Subuh drifts across dates: ${[...subuhClock].join(' ')}`);
});
