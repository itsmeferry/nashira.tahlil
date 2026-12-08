import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { DZIKIR_ENTRIES } from '../src/data/dzikirData.ts';
import { readActualDashboardSnapshot } from '../src/features/dashboard/homeDashboardService.ts';
import {
  QURAN_LAST_READ_KEY,
  SURAH_PRIMARY_JUZ,
  calculateDistanceToKaabaKm,
  calculateQiblaBearing,
  normalizeCompassAngle,
  parseAsmaulHusnaCatalog,
  parseEquranSurahDetail,
  parseEquranSurahList,
  parseMyQuranDoaCatalog,
  signedAngleDiffDeg,
} from '../src/services/onlineContentService.ts';

test('Qibla spherical trigonometry computes accurate Indonesia bearings & Kaaba distances', () => {
  // Jakarta (-6.2088, 106.8456) -> ~295.1° WNW
  const jakartaBearing = calculateQiblaBearing(-6.2088, 106.8456);
  assert.ok(jakartaBearing > 294 && jakartaBearing < 296.5, `Unexpected Jakarta bearing: ${jakartaBearing}`);
  const jakartaDist = calculateDistanceToKaabaKm(-6.2088, 106.8456);
  assert.ok(jakartaDist > 7800 && jakartaDist < 8050, `Unexpected Jakarta distance: ${jakartaDist}`);

  // Makassar (-5.1477, 119.4327) -> ~292.3° WNW
  const makassarBearing = calculateQiblaBearing(-5.1477, 119.4327);
  assert.ok(makassarBearing > 291 && makassarBearing < 294, `Unexpected Makassar bearing: ${makassarBearing}`);

  // Jayapura (-2.5916, 140.6690) -> ~291.3° WNW
  const jayapuraBearing = calculateQiblaBearing(-2.5916, 140.669);
  assert.ok(jayapuraBearing > 290 && jayapuraBearing < 293, `Unexpected Jayapura bearing: ${jayapuraBearing}`);

  assert.equal(normalizeCompassAngle(370), 10);
  assert.equal(normalizeCompassAngle(-25), 335);
  assert.equal(signedAngleDiffDeg(10, 350), 20);
  assert.equal(signedAngleDiffDeg(350, 10), -20);
});

test('Online content parsers validate eQuran, MyQuran Doa, Asmaul Husna & Juz mapping', () => {
  assert.equal(SURAH_PRIMARY_JUZ.length, 114);
  assert.equal(SURAH_PRIMARY_JUZ[0], 1);
  assert.equal(SURAH_PRIMARY_JUZ[77], 30);
  assert.equal(SURAH_PRIMARY_JUZ[113], 30);

  // Valid mock 114 surah payload
  const surahs114 = Array.from({ length: 114 }, (_, i) => ({
    nomor: i + 1,
    nama: 'سورة',
    namaLatin: `Surah ${i + 1}`,
    jumlahAyat: 7,
    tempatTurun: 'Mekah',
    arti: 'Arti',
    deskripsi: '<p>Ringkasan</p>',
  }));
  const parsedList = parseEquranSurahList({ code: 200, data: surahs114 });
  assert.ok(parsedList && parsedList.length === 114);
  assert.equal(parsedList[0].deskripsi, 'Ringkasan');

  assert.equal(parseEquranSurahList({ code: 200, data: [] }), null);

  const parsedDetail = parseEquranSurahDetail({
    data: {
      nomor: 1,
      nama: 'الفاتحة',
      namaLatin: 'Al-Fatihah',
      jumlahAyat: 1,
      tempatTurun: 'Mekah',
      arti: 'Pembukaan',
      deskripsi: '<b>Surah pembuka</b>',
      ayat: [
        {
          nomorAyat: 1,
          teksArab: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
          teksLatin: 'Bismillahirrahmanirrahim',
          teksIndonesia: 'Dengan nama Allah',
          audio: { '05': 'https://example.com/001001.mp3' },
        },
      ],
    },
  });
  assert.ok(parsedDetail);
  assert.equal(parsedDetail.ayat[0].audioUrl, 'https://example.com/001001.mp3');

  const doaCatalog = parseMyQuranDoaCatalog({
    status: true,
    data: [
      {
        id: '1',
        judul: 'Doa Sebelum Tidur',
        doa: 'بِاسْمِكَ اللّٰهُمَّ أَمُوْتُ وَأَحْيَا',
        artinya: 'Dengan nama-Mu ya Allah aku mati dan hidup.',
        source: 'harian',
      },
    ],
  });
  assert.ok(doaCatalog && doaCatalog.length === 1);
  assert.equal(doaCatalog[0].sourceCategory, 'harian');

  const husna99 = Array.from({ length: 99 }, (_, i) => ({
    id: i + 1,
    arab: 'الله',
    latin: `Name ${i + 1}`,
    indo: `Arti ${i + 1}`,
  }));
  assert.equal(parseAsmaulHusnaCatalog({ data: husna99 })?.length, 99);
  assert.equal(parseAsmaulHusnaCatalog({ data: husna99.slice(0, 10) }), null);
});

test('Dzikir corpus preserves sourceRef & review_required provenance and Quran last-read integrates in Dashboard', () => {
  assert.ok(DZIKIR_ENTRIES.length >= 15);
  assert.ok(DZIKIR_ENTRIES.every((d) => d.reviewStatus === 'review_required' && d.sourceRef.length > 0));

  const map = new Map<string, string>([
    [
      QURAN_LAST_READ_KEY,
      JSON.stringify({
        surahNumber: 18,
        surahNameLatin: 'Al-Kahf',
        surahArabic: 'الكهف',
        ayahNumber: 10,
        totalAyahs: 110,
        updatedAt: '2026-12-05T10:00:00.000Z',
      }),
    ],
  ]);
  const res = readActualDashboardSnapshot({
    storage: { getItem: (k) => map.get(k) ?? null },
  });
  assert.equal(res.storageError, false);
  assert.equal(res.snapshot.continueReading?.category, 'quran');
  assert.equal(res.snapshot.continueReading?.quranSurahNumber, 18);
  assert.equal(res.snapshot.continueReading?.title, 'QS. Al-Kahf · Ayat 10');

  const bacaanTsx = fs.readFileSync(path.join(process.cwd(), 'src/features/reading/BacaanHub.tsx'), 'utf8');
  const ibadahTsx = fs.readFileSync(path.join(process.cwd(), 'src/features/worship/IbadahHub.tsx'), 'utf8');
  assert.ok(bacaanTsx.includes('QuranView') && bacaanTsx.includes('DzikirDoaView') && bacaanTsx.includes('AsmaulHusnaView'));
  assert.ok(ibadahTsx.includes('QiblaCompassView') && ibadahTsx.includes('TasbihView'));
});
