import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { getVisiblePages } from '../src/components/ui/PaginationPill';

const ROOT = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(ROOT, rel), 'utf8');

test('pagination: jendela titik geser maksimal 5 untuk 9 halaman', () => {
  assert.deepEqual(getVisiblePages(1, 9), [1, 2, 3, 4, 5]);
  assert.deepEqual(getVisiblePages(3, 9), [1, 2, 3, 4, 5]);
  assert.deepEqual(getVisiblePages(5, 9), [3, 4, 5, 6, 7]);
  assert.deepEqual(getVisiblePages(7, 9), [5, 6, 7, 8, 9]);
  assert.deepEqual(getVisiblePages(9, 9), [5, 6, 7, 8, 9]);
  assert.deepEqual(getVisiblePages(2, 4), [1, 2, 3, 4]);
  assert.deepEqual(getVisiblePages(1, 1), [1]);
});

test('pagination: komponen 3 elemen, disabled di ujung, aria lengkap', () => {
  const comp = read('src/components/ui/PaginationPill.tsx');
  assert.ok(comp.includes('pagination-prev-btn'));
  assert.ok(comp.includes('pagination-dots-pill'));
  assert.ok(comp.includes('pagination-next-btn'));
  assert.ok(comp.includes('disabled={isFirst}'));
  assert.ok(comp.includes('disabled={isLast}'));
  assert.ok(comp.includes('aria-selected={isActive}'));
  assert.ok(comp.includes('is-edge'));
  assert.ok(comp.includes('aria-live="polite"'));
  assert.ok(!/#f5c518|#ffd60a|yellow/i.test(comp), 'tidak ada kuning hardcoded');
});

test('pagination: CSS token tema, tanpa border, tanpa color-mix, reduced-motion', () => {
  const css = read('src/styles/pagination.css');
  assert.ok(!/color-mix\(\s*in[\s_]srgb/.test(css));
  assert.ok(!/backdrop-filter/.test(css));
  for (const token of [
    'var(--nashira-primary)',
    'var(--nashira-on-primary)',
    'var(--nashira-surface)',
    'var(--nashira-surface-container)',
    'var(--nashira-text)',
    'var(--nashira-text-muted)',
    'var(--nashira-primary-r)',
  ]) {
    assert.ok(css.includes(token), `${token} harus dipakai`);
  }
  // Setiap deklarasi border harus none.
  for (const match of css.matchAll(/border\s*:\s*([^;]+);/g)) {
    assert.equal(match[1].trim(), 'none');
  }
  assert.ok(css.includes('width: 48px'));
  assert.ok(css.includes('height: 48px'));
  assert.ok(css.includes('prefers-reduced-motion'));
  assert.ok(css.includes('scale(0.95)'));
  assert.ok(read('src/index.css').includes('@import "./styles/pagination.css";'));
});

test('pagination: terpasang di Komunitas in-flow dengan ruang FAB, bar lama hilang', () => {
  const view = read('src/features/community/PrayerRoomView.tsx');
  assert.ok(view.includes('<PaginationPill'));
  assert.ok(view.includes('data-prayer-pagination="true"'));
  assert.ok(view.includes('pb-24'), 'padding bawah lega dari FAB Titip Doa');
  assert.ok(view.includes("prefers-reduced-motion: reduce"));
  assert.ok(!view.includes('Modern Dynamic-Theme Pagination Pill'));
});
