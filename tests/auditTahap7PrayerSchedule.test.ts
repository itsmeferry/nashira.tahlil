import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  PRAYER_SCHEDULE_HORIZON_DAYS,
  buildMultiDayReminderItems,
  buildUpcomingReminderItems,
  computeReminderAlarmId,
} from '../src/services/prayerNotificationService.ts';
import {
  DEFAULT_REMINDER_SETTINGS,
  calculateKemenagPrayerSchedule,
  createDefaultRegionSelection,
  type PrayerReminderSettings,
} from '../src/services/prayerTimesService.ts';

// Audit tahap 7: before, JS synced only today's remaining prayers to native
// alarms (wirid/sunnah next occurrence, Nashira Daily 7 days), so adzan stopped
// the next day if the app was not opened, and reboot wiped alarms with no boot
// receiver. After: a 14-day horizon of unique-id alarms is synced on every app
// open; native persists the set and reschedules it after reboot/timezone change
// (workflow patch applied via AI Studio, Muse's GitHub App lacks workflows
// permission).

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
