import assert from 'node:assert/strict';
import test from 'node:test';
import {
  SEED_PRAYER_COMMENTS,
  generateDailyDummyPrayers,
  seedPrayerBaseId,
  withSeedThreadCommentCounts,
} from '../src/data/seedPrayers';
import { mergePrayersWithSeeds } from '../src/services/prayerRoomUtils';

test('seed ruang doa: commentCount kartu sama dengan isi thread seed', () => {
  const items = generateDailyDummyPrayers(new Date('2027-01-02T12:00:00+07:00'), 16);
  assert.ok(items.length > 0);
  for (const item of items) {
    const thread = SEED_PRAYER_COMMENTS[seedPrayerBaseId(item.id)] ?? [];
    assert.equal(item.commentCount, thread.length, item.id);
  }
});

test('seed ruang doa: balasan lokal pengguna (teks + stiker) ikut terhitung di kartu', () => {
  const items = generateDailyDummyPrayers(new Date('2027-01-02T12:00:00+07:00'), 16);
  const target = items.find((item) => item.commentCount === 2) ?? items[0];
  const localReplies: Record<string, number> = { [target.id]: 2 }; // 1 teks + 1 stiker
  const counted = withSeedThreadCommentCounts(items, (id) => localReplies[id] ?? 0);
  const card = counted.find((item) => item.id === target.id);
  assert.equal(card?.commentCount, target.commentCount + 2);
  for (const item of counted) {
    if (item.id === target.id) continue;
    const original = items.find((x) => x.id === item.id);
    assert.equal(item.commentCount, original?.commentCount, item.id);
  }
});

test('seed ruang doa: tetap 2 per hari, latest di atas, tanpa label Contoh', () => {
  const items = generateDailyDummyPrayers(new Date('2027-01-02T23:00:00+07:00'), 16);
  const perDay = new Map<string, number>();
  for (const item of items) perDay.set(item.dayKey, (perDay.get(item.dayKey) ?? 0) + 1);
  for (const count of perDay.values()) assert.ok(count <= 2);
  const merged = mergePrayersWithSeeds([], items, new Date('2027-01-02T23:00:00+07:00').getTime());
  for (let i = 1; i < merged.length; i += 1) {
    assert.ok(merged[i - 1].createdAtMs >= merged[i].createdAtMs);
  }
  assert.doesNotMatch(JSON.stringify(items), /Contoh/);
});
