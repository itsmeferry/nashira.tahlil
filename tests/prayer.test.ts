import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_INDONESIA_REGION,
  INDONESIA_REGIONS,
  findNearestIndonesianRegion,
  searchIndonesianRegions,
} from '../src/data/indonesiaRegions.ts';
import {
  PRAYER_ORDER,
  calculateKemenagPrayerSchedule,
  createKemenagCalculationParameters,
  formatCountdownIndonesian,
  getZoneCalendarParts,
} from '../src/services/prayerTimesService.ts';
import { Madhab } from 'adhan';

test('Indonesian region dataset covers WIB, WITA, and WIT provinces with valid coordinates', () => {
  assert.ok(INDONESIA_REGIONS.length >= 100, 'Expected at least 100 Indonesian regions');

  const zones = new Set(INDONESIA_REGIONS.map((r) => r.timezone));
  assert.ok(zones.has('WIB'));
  assert.ok(zones.has('WITA'));
  assert.ok(zones.has('WIT'));

  for (const region of INDONESIA_REGIONS) {
    assert.ok(region.latitude >= -11.5 && region.latitude <= 6.5, `Invalid lat for ${region.name}`);
    assert.ok(region.longitude >= 94.5 && region.longitude <= 142.0, `Invalid lng for ${region.name}`);
  }
});

test('findNearestIndonesianRegion matches coordinates accurately across WIB, WITA, and WIT', () => {
  const surabayaMatch = findNearestIndonesianRegion(-7.26, 112.75);
  assert.equal(surabayaMatch.region.id, 'surabaya');
  assert.equal(surabayaMatch.region.timezone, 'WIB');
  assert.equal(surabayaMatch.isWithinIndonesia, true);

  const denpasarMatch = findNearestIndonesianRegion(-8.67, 115.21);
  assert.equal(denpasarMatch.region.id, 'denpasar');
  assert.equal(denpasarMatch.region.timezone, 'WITA');
  assert.equal(denpasarMatch.isWithinIndonesia, true);

  const jayapuraMatch = findNearestIndonesianRegion(-2.59, 140.67);
  assert.equal(jayapuraMatch.region.id, 'jayapura');
  assert.equal(jayapuraMatch.region.timezone, 'WIT');
  assert.equal(jayapuraMatch.isWithinIndonesia, true);

  const overseasMatch = findNearestIndonesianRegion(35.6762, 139.6503);
  assert.equal(overseasMatch.isWithinIndonesia, false);
  assert.ok(overseasMatch.distanceKm > 500);
});

test('searchIndonesianRegions filters by city name, province, and timezone', () => {
  const jawaTimur = searchIndonesianRegions('Jawa Timur', 'WIB');
  assert.ok(jawaTimur.some((r) => r.id === 'malang'));
  assert.ok(jawaTimur.every((r) => r.timezone === 'WIB'));

  const makassar = searchIndonesianRegions('Makassar', 'ALL');
  assert.equal(makassar[0]?.id, 'makassar');
  assert.equal(makassar[0]?.timezone, 'WITA');
});

test('Kemenag RI parameters use Fajr 20 deg, Isha 18 deg, Shafi madhab, and +2 min ihtiyati', () => {
  const params = createKemenagCalculationParameters();
  assert.equal(params.fajrAngle, 20);
  assert.equal(params.ishaAngle, 18);
  assert.equal(params.madhab, Madhab.Shafi);
  assert.equal(params.adjustments.fajr, 2);
  assert.equal(params.adjustments.dhuhr, 2);
  assert.equal(params.adjustments.asr, 2);
  assert.equal(params.adjustments.maghrib, 2);
  assert.equal(params.adjustments.isha, 2);
});

test('calculateKemenagPrayerSchedule computes ordered prayer times and real-time countdown', () => {
  // 2026-12-02 07:00:00Z = 14:00:00 WIB (menjelang Ashar di Jakarta)
  const sampleInstant = new Date('2026-12-02T07:00:00.000Z');
  const schedule = calculateKemenagPrayerSchedule(
    {
      latitude: DEFAULT_INDONESIA_REGION.latitude,
      longitude: DEFAULT_INDONESIA_REGION.longitude,
    },
    'WIB',
    sampleInstant
  );

  assert.equal(schedule.slots.length, 5);
  assert.deepEqual(
    schedule.slots.map((s) => s.key),
    PRAYER_ORDER
  );

  // Strict monotonic sequence: Imsak < Subuh < Terbit < Dzuhur < Ashar < Maghrib < Isya
  assert.ok(schedule.imsakTimestampMs < schedule.slots[0].timestampMs);
  assert.ok(schedule.slots[0].timestampMs < schedule.terbitTimestampMs);
  assert.ok(schedule.terbitTimestampMs < schedule.slots[1].timestampMs);
  for (let i = 0; i < schedule.slots.length - 1; i++) {
    assert.ok(
      schedule.slots[i].timestampMs < schedule.slots[i + 1].timestampMs,
      `Expected ${schedule.slots[i].key} before ${schedule.slots[i + 1].key}`
    );
  }

  for (const slot of schedule.slots) {
    assert.match(slot.timeFormatted, /^\d{2}:\d{2}$/);
  }
  assert.match(schedule.imsakFormatted, /^\d{2}:\d{2}$/);
  assert.match(schedule.terbitFormatted, /^\d{2}:\d{2}$/);

  assert.equal(schedule.nextPrayerKey, 'ashar');
  assert.equal(schedule.isTomorrowNextPrayer, false);
  assert.ok(schedule.progressPercent >= 0 && schedule.progressPercent <= 100);
  assert.match(schedule.localClockFormatted, /^14:00:00$/);
});

test('calculateKemenagPrayerSchedule rolls over to tomorrow Subuh after Isya', () => {
  // 2026-12-02 15:30:00Z = 22:30:00 WIB (setelah Isya di Jakarta)
  const nightInstant = new Date('2026-12-02T15:30:00.000Z');
  const schedule = calculateKemenagPrayerSchedule(
    {
      latitude: DEFAULT_INDONESIA_REGION.latitude,
      longitude: DEFAULT_INDONESIA_REGION.longitude,
    },
    'WIB',
    nightInstant
  );

  assert.equal(schedule.nextPrayerKey, 'subuh');
  assert.equal(schedule.isTomorrowNextPrayer, true);
  assert.ok(schedule.nextPrayerTimestampMs > nightInstant.getTime());
});

test('getZoneCalendarParts shifts UTC cleanly across WIB/WITA/WIT date boundaries', () => {
  // 2026-12-02 16:30:00Z -> WIB 23:30 (Dec 2), WITA 00:30 (Dec 3), WIT 01:30 (Dec 3)
  const instant = new Date('2026-12-02T16:30:00.000Z');
  const wib = getZoneCalendarParts(instant, 'WIB');
  const wita = getZoneCalendarParts(instant, 'WITA');
  const wit = getZoneCalendarParts(instant, 'WIT');

  assert.equal(wib.day, 2);
  assert.equal(wib.hour, 23);
  assert.equal(wita.day, 3);
  assert.equal(wita.hour, 0);
  assert.equal(wit.day, 3);
  assert.equal(wit.hour, 1);

  const countdown = formatCountdownIndonesian(3665 * 1000);
  assert.equal(countdown.full, '1 jam 1 menit 5 detik');
});
