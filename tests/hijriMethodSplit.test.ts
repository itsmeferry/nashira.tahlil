import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  DEFAULT_HIJRI_METHOD,
  getHijriMonthLength,
  isNuIkhbarKnown,
  normalizeHijriMethod,
  resolveGregorianFromHijri,
  resolveHijriDate,
} from '../src/services/hijriCalendarService';
import { calculateWetonNeptu } from '../src/features/islamic/KalenderHijriahView';

const rootDir = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('metode Hijriah terpisah: Kemenag default, NU ikhbar per bulan, tanpa offset tetap', () => {
  assert.equal(DEFAULT_HIJRI_METHOD, 'kemenag');
  // Preferensi lama mode gabungan dimigrasi ke default Kemenag.
  assert.equal(normalizeHijriMethod('nu-kemenag'), 'kemenag');
  assert.equal(normalizeHijriMethod('nu'), 'nu');
  assert.equal(normalizeHijriMethod('umm-al-qura'), 'umm-al-qura');
  assert.equal(normalizeHijriMethod(undefined), 'kemenag');

  const jan1 = new Date(2027, 0, 1);
  const kemenag = resolveHijriDate(jan1, { language: 'ID', method: 'kemenag' });
  const nu = resolveHijriDate(jan1, { language: 'ID', method: 'nu' });
  const ua = resolveHijriDate(jan1, { language: 'ID', method: 'umm-al-qura' });
  // Kemenag/SKB: 1 Rajab 1448 = 10 Des 2026, jadi 1 Jan 2027 = 23 Rajab.
  assert.deepEqual(
    { day: kemenag.day, month: kemenag.month, year: kemenag.year },
    { day: 23, month: 7, year: 1448 }
  );
  assert.deepEqual({ day: ua.day, month: ua.month }, { day: 23, month: 7 });
  // LF PBNU istikmal: 1 Rajab = 11 Des 2026, jadi 1 Jan 2027 = 22 Rajab.
  assert.deepEqual({ day: nu.day, month: nu.month }, { day: 22, month: 7 });
  // Tanpa method = default Kemenag.
  assert.equal(resolveHijriDate(jan1, { language: 'ID' }).day, 23);

  // Isra Mikraj 27 Rajab: Kemenag 5 Jan 2027, NU 6 Jan 2027.
  assert.equal(resolveHijriDate(new Date(2027, 0, 5), { method: 'kemenag' }).day, 27);
  assert.equal(resolveHijriDate(new Date(2027, 0, 5), { method: 'nu' }).day, 26);
  assert.equal(resolveHijriDate(new Date(2027, 0, 6), { method: 'nu' }).day, 27);

  // 1 Sya'ban 1448: Kemenag 9 Jan 2027, NU 10 Jan 2027.
  const syabanKemenag = resolveHijriDate(new Date(2027, 0, 9), { method: 'kemenag' });
  assert.deepEqual({ day: syabanKemenag.day, month: syabanKemenag.month }, { day: 1, month: 8 });
  const syabanNu = resolveHijriDate(new Date(2027, 0, 10), { method: 'nu' });
  assert.deepEqual({ day: syabanNu.day, month: syabanNu.month }, { day: 1, month: 8 });

  // Ayyamul Bidh Sya'ban mengikuti metode: Kemenag 21-23 Jan, NU 22-24 Jan.
  assert.equal(resolveHijriDate(new Date(2027, 0, 21), { method: 'kemenag' }).day, 13);
  assert.equal(resolveHijriDate(new Date(2027, 0, 22), { method: 'nu' }).day, 13);
  // Nisfu Sya'ban: Kemenag 23 Jan, NU 24 Jan.
  assert.equal(resolveHijriDate(new Date(2027, 0, 23), { method: 'kemenag' }).day, 15);
  assert.equal(resolveHijriDate(new Date(2027, 0, 24), { method: 'nu' }).day, 15);

  // 1 Ramadhan 1448 hisab Kemenag 8 Feb 2027; NU belum ada ikhbar Ramadhan,
  // jadi perkiraan mengikuti Kemenag (bukan offset -1 tetap).
  const ramadhanKemenag = resolveHijriDate(new Date(2027, 1, 8), { method: 'kemenag' });
  assert.deepEqual(
    { day: ramadhanKemenag.day, month: ramadhanKemenag.month },
    { day: 1, month: 9 }
  );
  const ramadhanNu = resolveHijriDate(new Date(2027, 1, 8), { method: 'nu' });
  assert.deepEqual({ day: ramadhanNu.day, month: ramadhanNu.month }, { day: 1, month: 9 });
  assert.equal(isNuIkhbarKnown(1448, 7), true);
  assert.equal(isNuIkhbarKnown(1448, 8), true);
  assert.equal(isNuIkhbarKnown(1448, 9), false);

  // Konverter balik konsisten per metode.
  const rajabNu = resolveGregorianFromHijri(1448, 7, 1, { method: 'nu' });
  assert.deepEqual(
    [rajabNu.getFullYear(), rajabNu.getMonth() + 1, rajabNu.getDate()],
    [2026, 12, 11]
  );
  const rajabKemenag = resolveGregorianFromHijri(1448, 7, 1, { method: 'kemenag' });
  assert.deepEqual(
    [rajabKemenag.getFullYear(), rajabKemenag.getMonth() + 1, rajabKemenag.getDate()],
    [2026, 12, 10]
  );
  const ramadhanDate = resolveGregorianFromHijri(1448, 9, 1, { method: 'kemenag' });
  assert.deepEqual(
    [ramadhanDate.getFullYear(), ramadhanDate.getMonth() + 1, ramadhanDate.getDate()],
    [2027, 2, 8]
  );

  // Panjang bulan NU: Rajab 30 hari, Sya'ban 29 hari (perkiraan Ramadhan).
  assert.equal(getHijriMonthLength(1448, 7, 'nu'), 30);
  assert.equal(getHijriMonthLength(1448, 8, 'nu'), 29);
  assert.equal(getHijriMonthLength(1448, 8, 'kemenag'), 30);

  // Pasaran tidak berubah oleh metode Hijriah.
  const weton = calculateWetonNeptu(jan1);
  assert.equal(weton.hari, 'Jumat');
  assert.equal(weton.pasaran, 'Pon');
  assert.equal(weton.neptu, 13);
});

test('label metode lama NU / Kemenag sudah tidak dipakai di permukaan aplikasi', () => {
  for (const rel of [
    'src/services/hijriCalendarService.ts',
    'src/features/islamic/KalenderHijriahView.tsx',
    'src/data/dailyInsights.ts',
    'src/components/InsightShareStudioModal.tsx',
  ]) {
    const txt = readText(rel);
    assert.equal(txt.includes("'NU / Kemenag'"), false, `label lama masih ada di ${rel}`);
    assert.equal(txt.includes("method: 'nu-kemenag'"), false, `method lama masih ada di ${rel}`);
  }
  const kalender = readText('src/features/islamic/KalenderHijriahView.tsx');
  assert.equal(kalender.includes("{ value: 'kemenag', label: 'Kemenag' }"), true);
  assert.equal(kalender.includes("{ value: 'nu', label: 'NU' }"), true);
  assert.equal(kalender.includes('normalizeHijriMethod(parsed.method)'), true);
});
