import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import {
  ayahAudioUrl,
  loadJuzContinuous,
  loadQuranSurahDetail,
  loadQuranSurahList,
  loadSurahTafsir,
  parseBundledSurahDetail,
  parseBundledSurahList,
  searchQuranVersesOnlineOrCached,
} from '../src/services/onlineContentService.ts';

// Audit tahap 8: Qur'an/tafsir were online-first with cache only after first
// open, so a fresh install offline could not read at all. Now Arabic +
// Latin + Indonesian translation (Kemenag) and per-ayah tafsir ship bundled
// in public/quran/ (EQuran.id API v2 / Kemenag RI, same source as before),
// lazy-loaded per surah. Audio stays streaming (derived URL, not bundled).

const bundleDir = join(process.cwd(), 'public', 'quran');
const readBundle = (file: string) =>
  JSON.parse(readFileSync(join(bundleDir, file), 'utf8')) as unknown;

test('tahap8: bundle holds 114 surah, 6236 ayat, 6236 tafsir', () => {
  const files = readdirSync(bundleDir);
  assert.equal(files.filter((f) => /^surah-\d+\.json$/.test(f)).length, 114);
  assert.equal(files.filter((f) => /^tafsir-\d+\.json$/.test(f)).length, 114);

  const list = parseBundledSurahList(readBundle('index.json'));
  assert.ok(list);
  assert.equal(list.length, 114);
  assert.equal(
    list.reduce((sum, s) => sum + s.jumlahAyat, 0),
    6236
  );

  let ayatTotal = 0;
  let tafsirTotal = 0;
  for (let n = 1; n <= 114; n++) {
    const detail = parseBundledSurahDetail(readBundle(`surah-${n}.json`));
    assert.ok(detail, `surah ${n}`);
    assert.equal(detail.ayat.length, detail.jumlahAyat, `surah ${n} count`);
    detail.ayat.forEach((a, idx) => {
      assert.equal(a.nomorAyat, idx + 1, `surah ${n} ayah order`);
      assert.ok(a.teksArab.trim().length > 0, `surah ${n}:${a.nomorAyat} arab`);
      assert.ok(a.teksIndonesia.trim().length > 0, `surah ${n}:${a.nomorAyat} terjemah`);
    });
    ayatTotal += detail.ayat.length;
    const tafsir = readBundle(`tafsir-${n}.json`) as Array<[number, string]>;
    assert.equal(tafsir.length, detail.jumlahAyat, `tafsir ${n} count`);
    tafsir.forEach(([ayat, teks], idx) => {
      assert.equal(ayat, idx + 1);
      assert.ok(teks.trim().length > 0, `tafsir ${n}:${ayat}`);
    });
    tafsirTotal += tafsir.length;
  }
  assert.equal(ayatTotal, 6236);
  assert.equal(tafsirTotal, 6236);
});

test('tahap8: sample ayat parity with Kemenag source text', () => {
  const baqarah = parseBundledSurahDetail(readBundle('surah-2.json'));
  assert.ok(baqarah);
  const kursi = baqarah.ayat[254];
  assert.equal(kursi.nomorAyat, 255);
  assert.ok(kursi.teksArab.startsWith('اَللّٰهُ لَآ اِلٰهَ اِلَّا هُوَ'));
  assert.ok(
    kursi.teksIndonesia.startsWith(
      'Allah, tidak ada tuhan selain Dia, Yang Maha Hidup lagi terus-menerus mengurus'
    )
  );

  const ikhlas = parseBundledSurahDetail(readBundle('surah-112.json'));
  assert.ok(ikhlas);
  assert.equal(ikhlas.ayat[0].teksArab, 'قُلْ هُوَ اللّٰهُ اَحَدٌۚ');
  assert.equal(
    ikhlas.ayat[0].teksIndonesia,
    'Katakanlah (Nabi Muhammad), “Dialah Allah Yang Maha Esa.'
  );
  // Audio is a derived streaming URL, never bundled data.
  assert.equal(
    ikhlas.ayat[0].audioUrl,
    'https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/112001.mp3'
  );
  assert.equal(
    ayahAudioUrl(2, 255),
    'https://cdn.equran.id/audio-partial/Misyari-Rasyid-Al-Afasi/002255.mp3'
  );
});

test('tahap8: bundle size stays lazy per surah', () => {
  const total = readdirSync(bundleDir).reduce(
    (sum, f) => sum + statSync(join(bundleDir, f)).size,
    0
  );
  // ~12.6 MB raw JSON total; APK zip compression brings this to ~3.7 MB.
  assert.ok(total < 14 * 1024 * 1024, `bundle ${total} bytes`);
  // Largest single lazy file (tafsir Al-Baqarah) stays well under 1 MB.
  assert.ok(statSync(join(bundleDir, 'tafsir-2.json')).size < 1024 * 1024);
  assert.ok(statSync(join(bundleDir, 'index.json')).size < 128 * 1024);
});

test('tahap8: reading, tafsir, juz, and search work fully offline', async () => {
  const originalFetch = globalThis.fetch;
  const externalCalls: string[] = [];
  // Simulate offline: only same-origin bundle files resolve (as in the APK),
  // every external request fails like a dead network.
  globalThis.fetch = (async (input: string | URL | Request) => {
    const url = String(input);
    const match = url.match(/quran\/([a-z]+-\d+\.json|index\.json)$/);
    if (match) {
      return new Response(readFileSync(join(bundleDir, match[1]), 'utf8'), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      });
    }
    externalCalls.push(url);
    throw new Error('offline');
  }) as typeof fetch;

  try {
    const list = await loadQuranSurahList();
    assert.equal(list.source, 'bundled');
    assert.equal(list.items.length, 114);

    const yasin = await loadQuranSurahDetail(36);
    assert.equal(yasin.source, 'bundled');
    assert.equal(yasin.items.ayat.length, 83);

    const tafsir = await loadSurahTafsir(112);
    assert.equal(Object.keys(tafsir).length, 4);
    assert.ok(tafsir[1].tahlili.includes('Allah menyuruh Nabi Muhammad menjawab'));

    const juz30 = await loadJuzContinuous(30);
    assert.equal(juz30.slices.length, 37); // An-Naba' 78 .. An-Nas 114
    assert.equal(juz30.slices[0].surah.nomor, 78);

    const byRef = await searchQuranVersesOnlineOrCached('2:255');
    assert.equal(byRef.length, 1);
    assert.equal(byRef[0].ayahNumber, 255);

    // Full-text search reaches a surah never opened/cached before.
    const hits = await searchQuranVersesOnlineOrCached('tidak ada tuhan selain Dia');
    assert.ok(hits.some((h) => h.surahNumber === 2 && h.ayahNumber === 255));

    assert.deepEqual(externalCalls, []);
  } finally {
    globalThis.fetch = originalFetch;
  }
});
