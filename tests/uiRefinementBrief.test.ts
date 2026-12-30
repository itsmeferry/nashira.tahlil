import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  COMMENT_GROUP_WINDOW_MS,
  MAX_VISIBLE_POST_REACTIONS,
  PRAYER_REACTION_META,
  groupConsecutiveComments,
  selectTopPostReactions,
} from '../src/services/prayerRoomUtils.ts';

function readText(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('comment grouping merges same-sender messages inside time window and splits on sender/time/day change', () => {
  const base = new Date('2026-12-21T10:00:00.000Z').getTime();
  const sample = [
    { id: 'c1', authorId: 'u1', content: 'Aamiin ya Rabbal Alamin', createdAtMs: base },
    { id: 'c2', authorId: 'u1', content: '[stiker:01-aamiin]', createdAtMs: base + 60_000 },
    { id: 'c3', authorId: 'u1', content: '[emoticon:01-aamiin]', createdAtMs: base + 120_000 },
    { id: 'c4', authorId: 'u2', content: 'InsyaAllah mustajab', createdAtMs: base + 130_000 },
    { id: 'c5', authorId: 'u2', content: 'Semoga dimudahkan', createdAtMs: base + 130_000 + COMMENT_GROUP_WINDOW_MS + 10_000 },
    { id: 'c6', authorId: 'u2', content: 'Besoknya', createdAtMs: base + 24 * 60 * 60 * 1000 },
  ];

  const grouped = groupConsecutiveComments(sample);
  assert.equal(grouped.length, sample.length);
  // Original message order preserved strictly
  assert.deepEqual(grouped.map((g) => g.comment.id), ['c1', 'c2', 'c3', 'c4', 'c5', 'c6']);

  // u1 burst of text -> sticker -> emoticon shares one visual group
  assert.equal(grouped[0].isGroupStart, true);
  assert.equal(grouped[0].isGroupEnd, false);
  assert.equal(grouped[1].isGroupStart, false);
  assert.equal(grouped[1].isGroupEnd, false);
  assert.equal(grouped[2].isGroupStart, false);
  assert.equal(grouped[2].isGroupEnd, true);

  // sender change starts new group
  assert.equal(grouped[3].isGroupStart, true);
  assert.equal(grouped[3].isSingleInGroup, true);

  // time gap > COMMENT_GROUP_WINDOW_MS starts new group
  assert.equal(grouped[4].isGroupStart, true);
  assert.equal(grouped[4].startsNewDay, false);

  // calendar day change starts new group with day divider flag
  assert.equal(grouped[5].isGroupStart, true);
  assert.equal(grouped[5].startsNewDay, true);

  assert.deepEqual(groupConsecutiveComments([]), []);
});

test('selectTopPostReactions caps direct display at 3, preserves counts & active user reaction, and keeps all reaction IDs intact', () => {
  assert.equal(MAX_VISIBLE_POST_REACTIONS, 3);
  assert.equal(PRAYER_REACTION_META.length, 10);

  const res = selectTopPostReactions({
    aamiin: 18,
    doa: 11,
    berkah: 7,
    syukur: 4,
    masyaallah: 2,
    alfatihah: 1,
  });

  assert.equal(res.visible.length, 3);
  assert.deepEqual(res.visible.map((v) => [v.meta.id, v.count]), [
    ['aamiin', 18],
    ['doa', 11],
    ['berkah', 7],
  ]);
  assert.equal(res.overflowCount, 7);
  assert.equal(res.overflowTypes, 3);
  assert.equal(res.totalCount, 43);

  // Active user reaction outside top 3 is promoted into slot 3 so user sees their own selection
  const withActive = selectTopPostReactions(
    {
      aamiin: 18,
      doa: 11,
      berkah: 7,
      dzikir: 2,
    },
    'dzikir'
  );
  assert.equal(withActive.visible.length, 3);
  assert.equal(withActive.visible[2].meta.id, 'dzikir');
  assert.equal(withActive.visible[2].count, 2);
  assert.equal(withActive.overflowCount, 7);
  assert.equal(withActive.totalCount, 38);
});

test('PrayerRoomView implements grouped comments/stickers, top-3 labeled reactions, overflow trigger, spring picker, and undo snackbar', () => {
  const src = readText('src/features/community/PrayerRoomView.tsx');
  assert.ok(src.includes('groupConsecutiveComments(comments)'));
  assert.ok(src.includes('data-comment-group-spacer="true"'));
  assert.ok(src.includes('data-comment-group-start='));
  assert.ok(src.includes('data-comment-day-divider="true"'));
  assert.ok(src.includes('selectTopPostReactions('));
  assert.ok(src.includes('data-reaction-overflow-btn="true"'));
  assert.ok(src.includes('nashira-reaction-bar-enter'));
  assert.ok(src.includes('nashira-reaction-bar-exit'));
  assert.ok(src.includes('nashira-reaction-item-pop'));
  assert.ok(src.includes('nashira-picker-panel-enter'));
  assert.ok(src.includes("ev.key === 'Escape'"));
  assert.ok(src.includes('Urungkan'));
});

test('GlobalToast supports compact icon + interactive snackbar action, FramedAvatar enforces 1:1 with fallback, and hero backdrops are frame-tailored', () => {
  const toastSrc = readText('src/components/GlobalToast.tsx');
  assert.ok(toastSrc.includes('data-toast-kind='));
  assert.ok(toastSrc.includes('data-toast-action-btn="true"'));
  assert.ok(toastSrc.includes("min(78vw, 240px)"));
  assert.ok(toastSrc.includes('calc(74px + env(safe-area-inset-bottom))'));
  assert.equal(toastSrc.includes('backdropFilter'), false);

  const avatarSrc = readText('src/components/profile/FramedAvatar.tsx');
  assert.ok(avatarSrc.includes('aspect-square'));
  assert.ok(avatarSrc.includes('object-cover object-center'));
  assert.ok(avatarSrc.includes('setImgFailed(true)'));

  const berandaSrc = readText('src/features/dashboard/BerandaView.tsx');
  assert.ok(berandaSrc.includes('uniformFrameSlot'));

  const backdropSrc = readText('src/components/profile/DynamicProfileHeroBackdrop.tsx');
  // Warna aksen kini channel RGB (pengganti color-mix, tahap 14):
  // #C89B3C 60% -> 120/93/36, #6E8F8A 56% -> 61.6/80.08/77.28,
  // #B88E3A 54% -> 99.36/76.68/31.32, #10B981 42% -> 6.72/77.7/54.18.
  assert.ok(backdropSrc.includes('calc(120 + var(--nashira-primary-r)*0.4)')); // gold-amber cahaya-tilawah
  assert.ok(backdropSrc.includes('calc(61.6 + var(--nashira-primary-r)*0.44)')); // silver-emerald istiqomah-dzikir
  assert.ok(backdropSrc.includes('calc(99.36 + var(--nashira-primary-r)*0.46)')); // brass rub-el-hizb khatam-majelis
  assert.ok(backdropSrc.includes('calc(6.72 + var(--nashira-primary-r)*0.58)')); // emerald-minimal dual tone
  assert.ok(backdropSrc.includes('STAGGERED_BRICK_SLOTS'));

  const cssSrc = readText('src/index.css');
  assert.ok(cssSrc.includes('@keyframes nashiraReactionBarEnter'));
  assert.ok(cssSrc.includes('@keyframes nashiraReactionBarExit'));
  assert.ok(cssSrc.includes('@keyframes nashiraPickerPanelEnter'));
});
