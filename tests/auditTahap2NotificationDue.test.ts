import assert from 'node:assert/strict';
import test from 'node:test';
import { buildNotificationFeed } from '../src/components/NotificationCenterModal';
import {
  calculateKemenagPrayerSchedule,
  createDefaultRegionSelection,
} from '../src/services/prayerTimesService';
import { resolveOptimalWiridTimes } from '../src/services/prayerNotificationService';

const regionSelection = createDefaultRegionSelection();
const coords = {
  latitude: regionSelection.region.latitude,
  longitude: regionSelection.region.longitude,
};
const tz = regionSelection.region.timezone;

function feedAt(isoUtc: string) {
  const now = new Date(isoUtc);
  const prayerSchedule = calculateKemenagPrayerSchedule(coords, tz, now);
  const items = buildNotificationFeed({
    prayerSchedule,
    regionSelection,
    nextSchedule: null,
    lastReading: { category: 'yasin', contentId: 'yasin_001', sequence: 1, updatedAt: '' },
    bookmarkCount: 0,
    apkCheck: { status: 'up-to-date', release: null, checkedAt: '' },
    prayerNames: {
      subuh: 'Subuh',
      dzuhur: 'Dzuhur',
      ashar: 'Ashar',
      maghrib: 'Maghrib',
      isya: 'Isya',
    },
    now,
  });
  return { items, prayerSchedule };
}

test('tahap 2: pagi hari kartu Dzuhur & Wirid Pagi belum tampil sebelum waktunya', () => {
  // 06.12 WIB — persis temuan screenshot Ferry: Dzuhur 11.35 & Wirid 08.06
  // tampil sebagai "belum dibaca" padahal belum tiba.
  const morning = feedAt('2026-12-29T23:12:00.000Z'); // 06.12 WIB 30 Des 2026
  const dzuhur = morning.prayerSchedule.slots.find((s) => s.key === 'dzuhur')!;
  assert.ok(dzuhur.timestampMs > new Date('2026-12-29T23:12:00.000Z').getTime());
  assert.equal(
    morning.items.some((i) => i.id.includes('-dzuhur')),
    false,
    'kartu Dzuhur tidak boleh tampil sebelum jam Dzuhur'
  );
  assert.equal(
    morning.items.some((i) => i.category === 'wirid'),
    false,
    'Wirid Pagi tidak boleh tampil sebelum jam wirid pagi'
  );
});

test('tahap 2: setelah jam wirid pagi tiba, Wirid Pagi tampil dengan label pagi', () => {
  const probe = feedAt('2026-12-30T02:30:00.000Z'); // 09.30 WIB
  const wiridTimes = resolveOptimalWiridTimes(probe.prayerSchedule);
  assert.ok(wiridTimes.pagiHour * 60 + wiridTimes.pagiMinute <= 9 * 60 + 30);
  const wirid = probe.items.find((i) => i.category === 'wirid');
  assert.ok(wirid, 'wirid pagi harus tampil setelah due');
  assert.equal(wirid.targetId, 'pagi');
  assert.ok(wirid.title.includes('Pagi'));
  assert.equal(wirid.timestampLabel, `${wiridTimes.pagiFormatted} ${tz}`);
});

test('tahap 2: setelah Dzuhur tiba kartu Dzuhur tampil; malam label wirid petang', () => {
  const noon = feedAt('2026-12-30T05:30:00.000Z'); // 12.30 WIB
  const dzuhurCard = noon.items.find((i) => i.category === 'prayer');
  assert.ok(dzuhurCard, 'kartu shalat harus tampil setelah Dzuhur due');
  assert.equal(dzuhurCard.atmospherePrayerKey, 'dzuhur');
  assert.ok(dzuhurCard.id.includes('2026-12-30-dzuhur'));

  const night = feedAt('2026-12-30T14:30:00.000Z'); // 21.30 WIB
  const wirid = night.items.find((i) => i.category === 'wirid');
  assert.ok(wirid, 'wirid petang harus tampil malam hari');
  assert.equal(wirid.targetId, 'petang');
  assert.ok(!wirid.title.includes('Pagi'), 'label malam tidak boleh pagi');
});

test('tahap 2: id kartu stabil dalam sehari dan berganti saat hari berganti', () => {
  const a = feedAt('2026-12-30T05:30:00.000Z').items.find((i) => i.category === 'prayer');
  const b = feedAt('2026-12-30T06:30:00.000Z').items.find((i) => i.category === 'prayer');
  assert.ok(a && b);
  assert.equal(a.id, b.id, 'sudah dibaca tidak boleh jadi unread lagi di periode sama');
  const nextDay = feedAt('2026-12-31T05:30:00.000Z').items.find(
    (i) => i.category === 'prayer'
  );
  assert.ok(nextDay);
  assert.notEqual(nextDay.id, a.id, 'hari baru = notifikasi baru');
});
