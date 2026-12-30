import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { generateDailyDummyPrayers, pickDailySeedPrayers, seedPrayerBaseId } from '../src/data/seedPrayers';
import {
  PRAYER_PAGE_SIZE,
  mergePrayersWithSeeds,
  type PrayerRequestItem,
} from '../src/services/prayerRoomUtils';

const root = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

function makePrayer(overrides: Partial<PrayerRequestItem>): PrayerRequestItem {
  return {
    id: 'real_doc_1',
    authorId: 'user_1',
    authorName: 'Pengguna Asli',
    authorFrameId: 'none',
    isVerified: false,
    isAnonymous: false,
    locationLabel: 'Malang',
    category: 'hajat',
    content: 'Doa dari pengguna.',
    amenCount: 1,
    commentCount: 0,
    status: 'active',
    dayKey: '20261230',
    createdAtMs: 1000,
    updatedAtMs: 1000,
    ...overrides,
  };
}

test('audit tahap 4: one timeline, latest on top, real and seed interleaved', () => {
  const now = Date.parse('2026-12-30T12:00:00');
  const realNew = makePrayer({ id: 'real_new', createdAtMs: now - 5 * 60_000 });
  const realOld = makePrayer({ id: 'real_old', createdAtMs: now - 26 * 3_600_000 });
  const seedMorning = makePrayer({
    id: 'seed_doa_01',
    isSeed: true,
    createdAtMs: now - 3 * 3_600_000,
  });
  const seedYesterday = makePrayer({
    id: 'seed_doa_03',
    isSeed: true,
    createdAtMs: now - 17 * 3_600_000,
  });

  const merged = mergePrayersWithSeeds(
    [realOld, realNew],
    [seedYesterday, seedMorning],
    now
  );
  assert.deepEqual(
    merged.map((p) => p.id),
    ['real_new', 'seed_doa_01', 'seed_doa_03', 'real_old']
  );
  for (let i = 1; i < merged.length; i += 1) {
    assert.ok(merged[i - 1].createdAtMs >= merged[i].createdAtMs);
  }
});

test('audit tahap 4: seed scheduled tomorrow / this evening is not shown yet', () => {
  const now = Date.parse('2026-12-30T12:00:00');
  const seedEvening = makePrayer({
    id: 'seed_doa_02',
    isSeed: true,
    createdAtMs: now + 6 * 3_600_000,
  });
  const seedTomorrow = makePrayer({
    id: 'seed_doa_99',
    isSeed: true,
    createdAtMs: now + 20 * 3_600_000,
  });
  const merged = mergePrayersWithSeeds([], [seedEvening, seedTomorrow], now);
  assert.deepEqual(merged, []);
});

test('audit tahap 4: generator adds 2 seed prayers per day at their slots', () => {
  // Midday: today's morning slot has arrived, this evening's has not.
  const midday = new Date(2026, 11, 30, 12, 0, 0);
  const atMidday = generateDailyDummyPrayers(midday, 16);
  assert.equal(atMidday.length, 31);
  assert.ok(atMidday.every((p) => p.createdAtMs <= midday.getTime()));

  // Late evening: both of today's slots are in, full 2 x 16.
  const lateEvening = new Date(2026, 11, 30, 23, 30, 0);
  const atNight = generateDailyDummyPrayers(lateEvening, 16);
  assert.equal(atNight.length, 32);

  // Exactly 2 per local calendar day, morning before evening.
  const perDay = new Map<string, number[]>();
  for (const p of atNight) {
    const d = new Date(p.createdAtMs);
    const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
    perDay.set(key, [...(perDay.get(key) ?? []), d.getHours()]);
  }
  assert.equal(perDay.size, 16);
  for (const hours of perDay.values()) {
    assert.equal(hours.length, 2);
    assert.ok(Math.min(...hours) >= 7 && Math.min(...hours) <= 10);
    assert.ok(Math.max(...hours) >= 18 && Math.max(...hours) <= 21);
  }

  // Timeline order from the generator + merge is strictly latest-first.
  const merged = mergePrayersWithSeeds([], atNight, lateEvening.getTime());
  for (let i = 1; i < merged.length; i += 1) {
    assert.ok(merged[i - 1].createdAtMs >= merged[i].createdAtMs);
  }
});

test('audit tahap 4: pagination follows the same latest-first order', () => {
  const now = Date.parse('2026-12-30T23:30:00');
  const seeds = generateDailyDummyPrayers(new Date(now), 16);
  const real = makePrayer({ id: 'real_latest', createdAtMs: now - 60_000 });
  const merged = mergePrayersWithSeeds([real], seeds, now);
  assert.equal(merged[0].id, 'real_latest');

  const page1 = merged.slice(0, PRAYER_PAGE_SIZE);
  const page2 = merged.slice(PRAYER_PAGE_SIZE, PRAYER_PAGE_SIZE * 2);
  assert.equal(page1.length, PRAYER_PAGE_SIZE);
  assert.ok(page1[page1.length - 1].createdAtMs >= page2[0].createdAtMs);
});

test('audit tahap 4: seed kept without any Contoh label', () => {
  const prayerRoom = readText('src/features/community/PrayerRoomView.tsx');
  const beranda = readText('src/features/dashboard/BerandaView.tsx');
  for (const source of [prayerRoom, beranda]) {
    assert.equal(source.includes('>Contoh<'), false);
    assert.equal(source.includes("'Contoh'"), false);
    assert.equal(source.includes('"Contoh"'), false);
    assert.ok(source.includes('mergePrayersWithSeeds'));
  }
  assert.ok(prayerRoom.includes('latest entry on top'));
});

test('audit tahap 4: daily picks are random-looking but stable per date', () => {
  // Same date -> same two prayers, every refresh, every user.
  const a = generateDailyDummyPrayers(new Date(2026, 11, 30, 23, 30), 16);
  const b = generateDailyDummyPrayers(new Date(2026, 11, 30, 23, 59), 16);
  assert.deepEqual(a.map((p) => p.id), b.map((p) => p.id));

  // Picks are not the plain sequential pool order.
  const sequential = Array.from({ length: 32 }, (_, i) =>
    `seed_doa_${String(i + 1).padStart(2, '0')}`
  );
  const pickedBaseIds = a.map((p) => seedPrayerBaseId(p.id));
  assert.notDeepEqual([...pickedBaseIds].sort(), sequential.slice().sort().reverse());
  assert.notDeepEqual(pickedBaseIds, sequential);

  // No repeats at all inside the 16-day window, and consecutive days differ.
  assert.equal(new Set(pickedBaseIds).size, pickedBaseIds.length);
  const today = pickDailySeedPrayers(29).map((r) => r.id);
  const yesterday = pickDailySeedPrayers(28).map((r) => r.id);
  const tomorrow = pickDailySeedPrayers(30).map((r) => r.id);
  assert.equal(today.filter((id) => yesterday.includes(id)).length, 0);
  assert.equal(today.filter((id) => tomorrow.includes(id)).length, 0);
  // Across a cycle boundary (day 15 -> 16) still no near repeat.
  const cycleEnd = pickDailySeedPrayers(15).map((r) => r.id);
  const cycleStart = pickDailySeedPrayers(16).map((r) => r.id);
  assert.equal(cycleEnd.filter((id) => cycleStart.includes(id)).length, 0);
});

test('audit tahap 4: every seed prayer is complete like a real prayer', () => {
  const items = generateDailyDummyPrayers(new Date(2026, 11, 30, 23, 30), 16);
  assert.equal(items.length, 32);
  for (const p of items) {
    assert.ok(p.authorName.trim().length > 0, p.id);
    assert.ok((p.locationLabel ?? '').trim().length > 0, p.id);
    assert.ok(p.content.trim().length >= 40, p.id);
    assert.ok(p.category.length > 0, p.id);
    assert.ok(p.createdAtMs > 0, p.id);
    assert.ok(p.amenCount > 0, p.id);
    assert.ok(p.reactionCounts, p.id);
    assert.ok(p.reactionCounts.aamiin > 0, p.id);
    assert.ok(p.commentCount > 0, p.id);
    if (!p.isAnonymous) {
      assert.ok((p.authorUsername ?? '').length > 0, p.id);
    }
    if (p.category === 'al-fatihah') {
      assert.ok((p.deceasedName ?? '').length > 0, p.id);
    }
  }
});
