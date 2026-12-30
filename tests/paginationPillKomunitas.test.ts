import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { getPaginationItems } from '../src/components/ui/PaginationPillNo3';

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('pagination no3: sliding window angka halaman akurat untuk berbagai total', () => {
  assert.deepEqual(getPaginationItems(1, 1), [1]);
  assert.deepEqual(getPaginationItems(2, 4), [1, 2, 3, 4]);
  assert.deepEqual(getPaginationItems(3, 5), [1, 2, 3, 4, 5]);
  assert.deepEqual(getPaginationItems(1, 9), [1, 2, 3, 'ellipsis', 9]);
  assert.deepEqual(getPaginationItems(3, 9), [1, 2, 3, 'ellipsis', 9]);
  assert.deepEqual(getPaginationItems(5, 9), [1, 'ellipsis', 4, 5, 6, 'ellipsis', 9]);
  assert.deepEqual(getPaginationItems(4, 9), [1, 'ellipsis', 3, 4, 5, 'ellipsis', 9]);
  assert.deepEqual(getPaginationItems(6, 9), [1, 'ellipsis', 5, 6, 7, 'ellipsis', 9]);
  assert.deepEqual(getPaginationItems(7, 9), [1, 'ellipsis', 7, 8, 9]);
  assert.deepEqual(getPaginationItems(9, 9), [1, 'ellipsis', 7, 8, 9]);
});

test('pagination no3: komponen 3 elemen tanpa caption Hal X / Y dan aksesibel', () => {
  const comp = read('src/components/ui/PaginationPillNo3.tsx');
  assert.ok(comp.includes('pg-no3-wrap'));
  assert.ok(comp.includes('pg-circle-btn pg-prev'));
  assert.ok(comp.includes('pg-track-pill'));
  assert.ok(comp.includes('pg-num'));
  assert.ok(comp.includes('pg-ellipsis'));
  assert.ok(comp.includes('pg-circle-btn pg-next'));
  assert.ok(comp.includes('disabled={isFirst}'));
  assert.ok(comp.includes('disabled={isLast}'));
  assert.ok(comp.includes("aria-current={isActive ? 'page' : undefined}"));
  assert.ok(comp.includes('strokeWidth={2.4}'));
  assert.ok(comp.includes('navigator.vibrate?.(8)'));
  assert.ok(!comp.includes('pagination-caption'), 'tidak boleh ada caption Hal X / Y');
  const compCode = comp.replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
  assert.ok(!/Hal\s+\$?\{|Hal\s+\d/.test(compCode), 'tidak boleh menampilkan teks Hal X / Y');
  assert.ok(!/#f5c518|#ffd60a|yellow/i.test(comp), 'tidak ada warna kuning hardcoded');
});

test('pagination no3: CSS statis in-flow, hanya FAB Titip Doa yang fixed, tanpa border/color-mix/blur', () => {
  const css = read('src/styles/pagination.css');
  const cssCode = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!/color-mix\(/.test(cssCode), 'harus bebas color-mix()');
  assert.ok(!/backdrop-filter/.test(cssCode), 'dilarang backdrop-filter blur');
  assert.ok(!/#1a2720|#7cdbb1|#062b1c|#9eb3a8|#eef6f1/.test(cssCode), 'tidak boleh leave fallback hijau hardcoded');

  for (const token of [
    'var(--nashira-primary)',
    'var(--nashira-primary-r)',
    'var(--nashira-on-primary)',
    'var(--nashira-surface)',
    'var(--nashira-surface-container)',
    'var(--nashira-surface-high)',
    'var(--nashira-text)',
    'var(--nashira-text-muted)',
  ]) {
    assert.ok(css.includes(token), `${token} harus dipakai`);
  }

  for (const match of css.matchAll(/border\s*:\s*([^;]+);/g)) {
    assert.equal(match[1].trim(), 'none');
  }

  // Pagination statis in-flow
  assert.ok(cssCode.includes('position: static;'));
  assert.ok(cssCode.includes('margin-top: 20px;'));
  assert.ok(cssCode.includes('margin-bottom: 8px;'));
  assert.ok(!cssCode.includes('.komunitas-action-dock'), 'dock fixed pagination sudah dihapus');

  // Hanya FAB Titip Doa yang fixed di pojok kanan bawah
  assert.ok(cssCode.includes('.fab-titip-doa'));
  assert.ok(cssCode.includes('position: fixed;'));
  assert.ok(cssCode.includes('right: 16px;'));
  assert.ok(cssCode.includes('bottom: calc(88px + env(safe-area-inset-bottom, 0px));'));
  assert.ok(cssCode.includes('z-index: 40;'));
  assert.ok(cssCode.includes('height: 44px;'));
  assert.ok(cssCode.includes('padding: 0 18px 0 15px;'));
  assert.ok(cssCode.includes('box-shadow: 0 8px 20px rgba(0, 0, 0, 0.28);'));
  assert.ok(!/inset\s/i.test(cssCode), 'tidak boleh ada inset shadow');

  assert.ok(cssCode.includes('scroll-margin-top: 72px;'));
  assert.ok(cssCode.includes('padding-bottom: 64px;'));
  assert.ok(cssCode.includes('width: 40px;'));
  assert.ok(cssCode.includes('height: 40px;'));
  assert.ok(cssCode.includes('min-width: 30px;'));
  assert.ok(cssCode.includes('height: 30px;'));
  assert.ok(cssCode.includes('prefers-reduced-motion: reduce'));
  assert.ok(cssCode.includes('.page-feed-enter'));
  assert.ok(read('src/index.css').includes('@import "./styles/pagination.css";'));
});

test('pagination no3: terpasang statis in-flow di Komunitas, hanya FAB yang fixed di portal', () => {
  const view = read('src/features/community/PrayerRoomView.tsx');
  assert.ok(view.includes('<PaginationPillNo3'));
  assert.ok(view.includes('data-prayer-pagination="true"'));
  assert.ok(!view.includes('komunitas-action-dock'), 'dock fixed tidak lagi membungkus pagination');
  assert.ok(!view.includes('komunitas-bottom-fade'));
  assert.ok(view.includes('fab-titip-doa'));
  assert.ok(view.includes('komunitas-list-top'));
  assert.ok(view.includes('komunitas-feed-list'));
  assert.ok(view.includes('page-feed-enter'));
  assert.ok(view.includes('listTopRef'));
  assert.ok(view.includes('startTransition('));
  assert.ok(view.includes('rect.top < 72'));
  assert.ok(view.includes("prefers-reduced-motion: reduce"));
  assert.ok(!view.includes('paginationLabel('), 'caption Hal X / Y sudah dihapus dari UI');
});
