import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { MAULID_KITABS, TOTAL_MAULID_SECTIONS } from '../src/data/maulidData.ts';

// Audit tahap 5: naskah Maulid penuh, tanpa duplikat pengisi "Bagian N".
// Jumlah per kitab: Diba'i 29, Barzanji 20, Syarafil Anam 39 (fasal
// Lâ ilâha illallâh dari HISANIYAH/NU melengkapi yang hilang), Simthud
// Durar 17, Burdah 10, adl-Dliyaul Lami' 11, al-Azab 11 = 137 fasal/bab.
const EXPECTED: Record<string, number> = {
  maulid_dibai: 29,
  maulid_barzanji: 20,
  maulid_syarafil: 39,
  maulid_simthud: 17,
  maulid_burdah: 10,
  maulid_dliyaul: 11,
  maulid_azab: 11,
};

test('tahap 5: jumlah fasal per kitab jujur, total 137', () => {
  assert.equal(MAULID_KITABS.length, 7);
  for (const kitab of MAULID_KITABS) {
    assert.equal(kitab.sections.length, EXPECTED[kitab.id], kitab.id);
    assert.equal(kitab.expectedCount, kitab.sections.length, kitab.id);
  }
  assert.equal(TOTAL_MAULID_SECTIONS, 137);
});

test('tahap 5: tidak ada judul pengisi "Bagian N" dan tidak ada badan Arab duplikat', () => {
  const hashes = new Set<string>();
  for (const kitab of MAULID_KITABS) {
    for (const sec of kitab.sections) {
      assert.equal(/— Bagian \d+$/.test(sec.title), false, `${kitab.id}: ${sec.title}`);
      assert.ok(sec.arabic.trim().length > 0, `${kitab.id} fasal ${sec.sequence} Arab kosong`);
      const normalized = sec.arabic.replace(/\s+/g, ' ').trim();
      const hash = createHash('sha256').update(normalized).digest('hex');
      assert.equal(hashes.has(hash), false, `duplikat badan Arab: ${kitab.id} fasal ${sec.sequence}`);
      hashes.add(hash);
    }
  }
  assert.equal(hashes.size, 137);
});

test('tahap 5: latin + terjemah lengkap sejajar per baris di semua kitab', () => {
  // Barzanji 479 baris (LilMuslimin/Ahsan Dasuki ditriangulasi Alkhoirot,
  // salawat.com, HISANIYAH, archive.org) dan Syarafil Anam 319 baris
  // (HISANIYAH selaras Menara Kudus, struktur 39 dikorroborasi NU Online)
  // dilengkapi atas arahan Ferry; refrain latin Simthud Durar dilengkapi.
  const lineTotals: Record<string, number> = {
    maulid_barzanji: 479,
    maulid_syarafil: 319,
    maulid_simthud: 104,
  };
  for (const kitab of MAULID_KITABS) {
    let total = 0;
    for (const sec of kitab.sections) {
      const arabic = sec.arabic.split('\n');
      const latin = sec.latin.split('\n');
      const translation = sec.translation.split('\n');
      assert.equal(latin.length, arabic.length, `${kitab.id} fasal ${sec.sequence} latin tidak sejajar`);
      assert.equal(translation.length, arabic.length, `${kitab.id} fasal ${sec.sequence} terjemah tidak sejajar`);
      for (const line of [...latin, ...translation]) {
        assert.ok(line.trim().length > 0, `${kitab.id} fasal ${sec.sequence} baris latin/terjemah kosong`);
      }
      total += arabic.length;
    }
    if (lineTotals[kitab.id]) assert.equal(total, lineTotals[kitab.id], kitab.id);
  }
});
