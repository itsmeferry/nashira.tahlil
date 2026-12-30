import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { hexWithAlpha, mixHexColors, parseHexColor } from '../src/design-system/colorMix';

const ROOT = process.cwd();

function walk(dir: string): string[] {
  return fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return walk(full);
    return /\.(ts|tsx|css)$/.test(entry.name) ? [full] : [];
  });
}

test('tahap 14: tidak ada color-mix() aktif di src (WebView lama tidak mendukungnya)', () => {
  const offenders: string[] = [];
  for (const file of walk(path.join(ROOT, 'src'))) {
    const text = fs.readFileSync(file, 'utf8');
    // Abaikan penyebutan di komentar; yang dilarang pemakaian fungsinya.
    if (/color-mix\(\s*in[\s_]srgb/.test(text)) {
      offenders.push(path.relative(ROOT, file));
    }
  }
  assert.deepEqual(offenders, []);
});

test('tahap 14: token channel RGB terdefinisi untuk palet dan token turunan', () => {
  const tokens = fs.readFileSync(path.join(ROOT, 'src/styles/tokens.css'), 'utf8');
  for (const name of [
    '--nashira-primary-r',
    '--nashira-primary-container-r',
    '--nashira-surface-r',
    '--nashira-bg-r',
    '--surface-2-r',
    '--nashira-surface-container-low-r',
    '--nashira-error-r',
  ]) {
    assert.ok(tokens.includes(`${name}:`), `${name} harus terdefinisi di tokens.css`);
  }
  // 10 palet x terang/gelap: channel primary muncul di tiap blok palet.
  const primaryChannels = tokens.match(/--nashira-primary-r: \d+;/g) ?? [];
  assert.ok(primaryChannels.length >= 20, `channel primary per palet: ${primaryChannels.length}`);

  const themeEngine = fs.readFileSync(
    path.join(ROOT, 'src/design-system/themeEngine.ts'),
    'utf8'
  );
  assert.ok(themeEngine.includes('parseHexColor'), 'dynamic color harus sinkron channel RGB');
});

test('tahap 14: helper campuran warna JS setara color-mix srgb', () => {
  assert.deepEqual(parseHexColor('#176b55'), { r: 23, g: 107, b: 85 });
  assert.equal(hexWithAlpha('#176b55', 0.12), 'rgba(23, 107, 85, 0.12)');
  assert.equal(mixHexColors('#000000', 0.5, '#ffffff'), 'rgb(128, 128, 128)');
  assert.equal(hexWithAlpha('bukan-warna', 0.5), 'bukan-warna');
});

test('tahap 14: helper Beranda dan Quran terpisah tanpa mengubah ekspor view', () => {
  const beranda = fs.readFileSync(
    path.join(ROOT, 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );
  const berandaHelpers = fs.readFileSync(
    path.join(ROOT, 'src/features/dashboard/berandaHelpers.tsx'),
    'utf8'
  );
  assert.ok(beranda.includes('export function BerandaView'));
  assert.ok(beranda.includes("from './berandaHelpers'"));
  assert.ok(berandaHelpers.includes('export function renderDynamicCelestialCorner'));
  assert.ok(beranda.split('\n').length < 2300, 'BerandaView harus menyusut dari 2771 baris');

  const quran = fs.readFileSync(path.join(ROOT, 'src/features/reading/QuranView.tsx'), 'utf8');
  const quranHelpers = fs.readFileSync(
    path.join(ROOT, 'src/features/reading/quranViewHelpers.tsx'),
    'utf8'
  );
  assert.ok(quran.includes('export function QuranView'));
  assert.ok(quran.includes("from './quranViewHelpers'"));
  assert.ok(quranHelpers.includes('export function renderTajwidArabic'));
});
