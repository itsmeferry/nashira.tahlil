import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import test from 'node:test';

const read = (p: string) => readFileSync(p, 'utf8');

test('tahap 12: banner README tanpa motif sabit+bintang, memakai Pita N', () => {
  const dir = 'docs/branding/readme';
  const svgs = readdirSync(dir).filter((f) => f.endsWith('.svg'));
  assert.ok(svgs.length >= 10);
  for (const f of svgs) {
    const s = read(`${dir}/${f}`);
    // Crescent path signatures used by the old banners
    assert.ok(!s.includes('M1018 55a78'), `${f} masih memuat sabit besar`);
    assert.ok(!s.includes('M20 14.5A8 8'), `${f} masih memuat ikon bulan sabit`);
    assert.ok(!s.includes('M1100 70l8 18'), `${f} masih memuat bintang sabit`);
    // Valid XML-ish structure
    assert.ok(s.trimStart().startsWith('<svg'), `${f} bukan SVG valid`);
    assert.ok(s.includes('</svg>'), `${f} tidak tertutup`);
  }
  // Pita N ribbon paths (from public/icon.svg) present in replaced banners
  for (const f of ['catalog.svg', 'ibadah.svg']) {
    assert.ok(read(`${dir}/${f}`).includes('M124 140C124 115.699'), `${f} belum memakai Pita N`);
  }
  // Header README menampilkan logo Pita N (embedded) + tagline
  const header = read(`${dir}/header.svg`);
  assert.ok(header.includes('data:image/webp'));
  assert.ok(header.includes('YOUR ISLAMIC COMPANION'));
});

test('tahap 12: semua banner yang dirujuk README/docs ada', () => {
  for (const doc of ['README.md', 'CONTRIBUTING.md', 'CHANGELOG.md', 'NOTICE.md']) {
    const refs = [...read(doc).matchAll(/docs\/branding\/readme\/[\w-]+\.svg/g)].map((m) => m[0]);
    for (const r of refs) assert.ok(existsSync(r), `${doc} merujuk ${r} yang tidak ada`);
  }
});

test('tahap 12: BRAND.md memuat makna Pita N, aturan tanpa sabit, warna & tagline', () => {
  const brand = read('docs/BRAND.md');
  for (const needle of ['Pita N', 'Tanpa sabit', '#176B55', 'Your Islamic Companion', 'pembawa kabar baik']) {
    assert.ok(brand.includes(needle), `BRAND.md belum memuat: ${needle}`);
  }
  const design = read('docs/DESIGN_SYSTEM.md');
  assert.ok(!design.includes('kubah masjid dan bulan sabit'), 'DESIGN_SYSTEM masih menyebut ikon sabit lama');
  assert.ok(design.includes('Pita N'));
});
