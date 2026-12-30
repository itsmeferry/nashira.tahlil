import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import test from 'node:test';
import { MAULID_KITABS, TOTAL_MAULID_SECTIONS } from '../src/data/maulidData.ts';

// Audit tahap 5: naskah Maulid penuh, tanpa duplikat pengisi "Bagian N".
// Jumlah jujur per kitab sesuai naskah sumber yang benar-benar tersedia:
// Diba'i 29, Barzanji 20, Syarafil Anam 38 (dari 39), Simthud Durar 17,
// Burdah 10, adl-Dliyaul Lami' 11, al-Azab 11 = 136 fasal/bab.
const EXPECTED: Record<string, number> = {
  maulid_dibai: 29,
  maulid_barzanji: 20,
  maulid_syarafil: 38,
  maulid_simthud: 17,
  maulid_burdah: 10,
  maulid_dliyaul: 11,
  maulid_azab: 11,
};

test('tahap 5: jumlah fasal per kitab jujur, total 136', () => {
  assert.equal(MAULID_KITABS.length, 7);
  for (const kitab of MAULID_KITABS) {
    assert.equal(kitab.sections.length, EXPECTED[kitab.id], kitab.id);
    assert.equal(kitab.expectedCount, kitab.sections.length, kitab.id);
  }
  assert.equal(TOTAL_MAULID_SECTIONS, 136);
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
  assert.equal(hashes.size, 136);
});

test('tahap 5: kelengkapan latin/terjemah sesuai sumber (gap dinyatakan, bukan dipalsukan)', () => {
  const byId = Object.fromEntries(MAULID_KITABS.map((k) => [k.id, k]));
  // Naskah penuh tiga lapis di setiap fasal.
  for (const id of ['maulid_dibai', 'maulid_burdah', 'maulid_dliyaul', 'maulid_azab']) {
    for (const sec of byId[id].sections) {
      assert.ok(sec.latin.trim().length > 0, `${id} fasal ${sec.sequence} latin kosong`);
      assert.ok(sec.translation.trim().length > 0, `${id} fasal ${sec.sequence} terjemah kosong`);
    }
  }
  // Simthud Durar: terjemah lengkap; latin 88 dari 104 baris di dataset sumber.
  for (const sec of byId.maulid_simthud.sections) {
    assert.ok(sec.translation.trim().length > 0, `simthud fasal ${sec.sequence} terjemah kosong`);
  }
  // Barzanji & Syarafil Anam: naskah Arab penuh; latin/terjemah belum tersedia
  // di dataset sumber — kosong apa adanya, tidak diisi karangan.
  for (const id of ['maulid_barzanji', 'maulid_syarafil']) {
    for (const sec of byId[id].sections) {
      assert.equal(sec.latin, '', `${id} fasal ${sec.sequence}`);
      assert.equal(sec.translation, '', `${id} fasal ${sec.sequence}`);
    }
  }
});
