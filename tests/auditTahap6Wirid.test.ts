import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { WIRID_NU_CATEGORIES, WIRID_NU_ENTRIES } from '../src/data/wiridNuData.ts';
import { BUILTIN_SHALAWAT_LIST } from '../src/data/shalawatData.ts';

// Audit tahap 6: Wirid/Ratib full texts. Before: 93 entries but ~119 sections,
// most non-shalawat entries were 1-line snippets/summaries. After: same 93
// entries / 8 categories, 852 sections of sourced full text.
const EXPECTED_SECTIONS: Record<string, number> = {
  'wirid-harian': 83,
  shalawat: 241,
  'asmaul-husna': 41,
  istighotsah: 43,
  ratib: 131,
  hizib: 101,
  dalail: 147,
  manaqib: 65,
};

test('tahap6: 93 wirid entries, honest per-category counts', () => {
  assert.equal(WIRID_NU_ENTRIES.length, 93);
  assert.equal(WIRID_NU_CATEGORIES.length, 8);
  for (const cat of WIRID_NU_CATEGORIES) {
    const entries = WIRID_NU_ENTRIES.filter((e) => e.categoryId === cat.id);
    assert.equal(entries.length, cat.targetCount, cat.id);
    const sections = entries.reduce((n, e) => n + e.sections.length, 0);
    assert.equal(sections, EXPECTED_SECTIONS[cat.id], `${cat.id} sections`);
  }
  assert.equal(BUILTIN_SHALAWAT_LIST.length, 40);
  assert.equal(BUILTIN_SHALAWAT_LIST.reduce((n, s) => n + s.verses.length, 0), 241);
});

test('tahap6: every section complete, sequenced, no placeholder/snippet markers', () => {
  const ids = new Set<string>();
  for (const entry of WIRID_NU_ENTRIES) {
    assert.ok(!ids.has(entry.id), `duplicate entry ${entry.id}`);
    ids.add(entry.id);
    assert.ok(entry.sections.length >= 1, entry.id);
    entry.sections.forEach((s, i) => {
      assert.equal(s.sequence, i + 1, `${entry.id} sequence`);
      for (const field of ['title', 'arabic', 'latin', 'translation'] as const) {
        assert.ok(s[field].trim().length > 0, `${entry.id}/${s.id} ${field} empty`);
        assert.ok(!/review_required|placeholder|lorem|^Bagian \d+$/.test(s[field]), `${entry.id}/${s.id} marker`);
      }
      assert.ok(/[\u0600-\u06FF]/.test(s.arabic), `${entry.id}/${s.id} arabic script`);
    });
  }
});

test('tahap6: entry bodies unique (no duplicate filler)', () => {
  const hashes = new Map<string, string>();
  for (const entry of WIRID_NU_ENTRIES) {
    const h = createHash('sha256').update(entry.sections.map((s) => s.arabic).join(' ')).digest('hex');
    assert.ok(!hashes.has(h), `${entry.id} duplicates ${hashes.get(h)}`);
    hashes.set(h, entry.id);
  }
  assert.equal(hashes.size, 93);
});

test('tahap6: key full texts present (Sayyidul Istighfar, Ratib Haddad counts, Dalail 201 asma)', () => {
  const byId = new Map(WIRID_NU_ENTRIES.map((e) => [e.id, e]));
  const sayyidul = byId.get('wrd_harian_5_sayyidul_istighfar')!;
  assert.ok(sayyidul.sections.some((s) => s.arabic.includes('أَنْتَ رَبِّيْ') || s.latin.includes('Anta rabbii')));
  const haddad = byId.get('wrd_ratib_1_al_haddad')!;
  assert.equal(haddad.sections.length, 34);
  assert.ok(haddad.sections.some((s) => s.repeatCount === 7), 'Ya Dzal Jalali 7x');
  const asma = byId.get('wrd_dalail_03_asma_nabi')!;
  const joined = asma.sections.map((s) => s.latin).join(' ');
  assert.ok((joined.match(/shallaa llaahu 'alayhi wa-sallam/g) ?? []).length >= 190, '201 asma refrain');
  const nadhom = byId.get('wrd_asma_1_nadhom')!;
  assert.ok(nadhom.sections.length >= 26, '99 names nadhom');
});
