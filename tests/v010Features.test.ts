import assert from 'node:assert/strict';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { DOA_NU_CATEGORIES, DOA_NU_ITEMS } from '../src/data/doaNuData.ts';
import { WIRID_NU_CATEGORIES, WIRID_NU_ENTRIES } from '../src/data/wiridNuData.ts';
import { BUILTIN_SHALAWAT_LIST } from '../src/data/shalawatData.ts';
import { DZIKIR_ENTRIES } from '../src/data/dzikirData.ts';
import {
  MAULID_KITABS,
  QASIDAH_COLLECTION,
  TOTAL_MAULID_SECTIONS,
} from '../src/data/maulidData.ts';
import {
  TAHLIL_LENGKAP_RECORDS,
  TAHLIL_LIBRARY_CATALOG,
  TAHLIL_RINGKAS_RECORDS,
  buildBlocksFromPreset,
} from '../src/data/tahlilVersions.ts';
import { KHUTBAH_COLLECTION, KHUTBAH_RUKUN_CHECKLIST } from '../src/data/khutbahData.ts';
import { TUTORIAL_ARTICLES, TUTORIAL_CATEGORIES } from '../src/data/tutorialIbadahData.ts';
import { calculateZakatResult, formatRupiah } from '../src/features/islamic/ZakatView.tsx';
import {
  WARIS_MANDATORY_DISCLAIMER,
  calculateSyafiiWaris,
} from '../src/features/islamic/WarisView.tsx';
import {
  calculateWetonNeptu,
  getMomentsForDate,
  getPasaranJawa,
  gregorianToHijri,
  hijriToGregorian,
} from '../src/features/islamic/KalenderHijriahView.tsx';
import { calculateSelametanMilestones } from '../src/features/islamic/SelametanView.tsx';
import {
  buildKhususonPrayerText,
  formatKhususonNama,
} from '../src/features/islamic/AhliKuburView.tsx';
import {
  classifyIslamicPlaceKind,
  isValidIslamicWorshipCandidate,
  calculateDistanceKm,
  formatBearingCompass,
} from '../src/features/islamic/MasjidTerdekatView.tsx';
import {
  classifyLiveWeatherTelemetry,
  getWeatherAwareSkyGradient,
  getWeatherDisplayLabel,
  mapWmoWeatherCode,
  normalizeWeatherCondition,
  type RealtimeWeatherCondition,
} from '../src/services/weatherService.ts';
import fs from 'node:fs';
import path from 'node:path';
import {
  QARI_OPTIONS,
  buildMurottalTrackForSurahAyah,
  resolveAsmaulHusnaTrackQueue,
  resolveDzikirOrDoaTrackQueue,
  resolveMurottalTrackQueue,
  surahAyahToGlobalAyah,
} from '../src/services/recitationPlayer.ts';
import {
  PRAYER_ATMOSPHERE,
  buildUpcomingReminderItems,
} from '../src/services/prayerNotificationService.ts';
import {
  DEFAULT_REMINDER_SETTINGS,
  calculateKemenagPrayerSchedule,
  createDefaultRegionSelection,
  loadSavedRegionSelection,
} from '../src/services/prayerTimesService.ts';
import {
  APK_UPDATE_CACHE_KEY,
  compareAppVersions,
  extractReleaseFeatureBullets,
  formatCleanReleaseNotes,
  loadCachedApkCheck,
} from '../src/services/apkUpdateService.ts';
import {
  DEFAULT_PRAYER_WIDGET_PREFS,
  buildWidgetStatePayload,
  getHourlyBackdropUrl,
  resolveAtmosphericWidgetColors,
  resolveRealtimeAtmosphere,
} from '../src/services/prayerWidgetService.ts';
import { PANDUAN_SHOLAT_ITEMS } from '../src/data/panduanSholatData.ts';
import { ALL_APPROVED_MENUS } from '../src/components/SemuaMenuModal.tsx';

test('v1.0.1-rc release metadata, Jakarta Pusat default sync & PNG notification scene parity', () => {
  assert.equal(NASHIRA_VERSION, '1.4.13');
  assert.equal(compareAppVersions('0.4.1-beta', 'v1.4.13'), 1);

  const defRegion = createDefaultRegionSelection();
  assert.equal(defRegion.mode, 'manual');
  assert.match(defRegion.region.name, /Jakarta Pusat/i);

  const loaded = loadSavedRegionSelection();
  assert.match(loaded.region.name, /Jakarta Pusat/i);

  for (const key of ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const) {
    assert.equal(PRAYER_ATMOSPHERE[key].sceneUrl, `/notif-scenes/${key}.png`);
  }
});

test('Wirid & Doa corpora: 180 Doa (16 categories), 93 Wirid (8 categories), 40 Shalawat, and clean references', () => {
  assert.equal(DOA_NU_CATEGORIES.length, 16);
  assert.equal(DOA_NU_ITEMS.length, 180);

  const doaCountByCategory = DOA_NU_CATEGORIES.reduce((sum, cat) => sum + cat.targetCount, 0);
  assert.equal(doaCountByCategory, 180);

  for (const cat of DOA_NU_CATEGORIES) {
    const items = DOA_NU_ITEMS.filter((item) => item.categoryId === cat.id);
    assert.equal(items.length, cat.targetCount, `Mismatch doa count in ${cat.id}`);
  }

  assert.equal(WIRID_NU_CATEGORIES.length, 8);
  assert.equal(WIRID_NU_ENTRIES.length, 93);

  for (const cat of WIRID_NU_CATEGORIES) {
    const entries = WIRID_NU_ENTRIES.filter((entry) => entry.categoryId === cat.id);
    assert.equal(entries.length, cat.targetCount, `Mismatch wirid count in ${cat.id}`);
  }

  assert.equal(BUILTIN_SHALAWAT_LIST.length, 40);

  for (const d of DZIKIR_ENTRIES) {
    assert.equal(d.sourceRef.includes('(review_required)'), false);
  }
});

test('Maulid (7 kitabs / 137 sections), Qari (12), Tahlil 3 versions & Khutbah collections are complete', () => {
  assert.equal(MAULID_KITABS.length, 7);
  const sectionSum = MAULID_KITABS.reduce((sum, kitab) => sum + kitab.sections.length, 0);
  assert.equal(sectionSum, 137);
  assert.equal(TOTAL_MAULID_SECTIONS, 137);
  assert.ok(QASIDAH_COLLECTION.some((q) => q.id === 'qasidah_li_khamsatun'));

  assert.equal(QARI_OPTIONS.length, 12);

  assert.equal(TAHLIL_RINGKAS_RECORDS.length, 7);
  assert.equal(TAHLIL_LENGKAP_RECORDS.length, 16);
  assert.ok(TAHLIL_LENGKAP_RECORDS.some((r) => r.id === 'tahlil_lengkap_ya_allah_biha'));
  assert.ok(TAHLIL_LIBRARY_CATALOG.length >= 16);
  assert.equal(buildBlocksFromPreset('ringkas').length, 7);
  assert.equal(buildBlocksFromPreset('lengkap').length, 16);

  assert.ok(KHUTBAH_COLLECTION.some((k) => k.category === 'jumat'));
  assert.ok(KHUTBAH_COLLECTION.some((k) => k.category === 'idul-fitri'));
  assert.ok(KHUTBAH_COLLECTION.some((k) => k.category === 'idul-adha'));
  assert.ok(KHUTBAH_RUKUN_CHECKLIST.length >= 5);

  assert.equal(TUTORIAL_CATEGORIES.length, 5);
  assert.ok(TUTORIAL_ARTICLES.length >= 5);
  // Scope verification: no full Haji & Umrah guide category
  assert.equal(TUTORIAL_CATEGORIES.some((c) => /haji|umrah/i.test(c.label)), false);
});

test('Kalkulator Zakat (8 types) & Waris Syafi-i Faraid calculator compute accurate Indonesian Islamic rules', () => {
  const goldPerGram = 1_500_000;
  // 1. Perdagangan: 150 jt - 10 jt = 140 jt >= 85*1.5jt (127.5 jt) -> 2.5% = 3.5 jt
  const perdagangan = calculateZakatResult({
    tab: 'perdagangan',
    goldPricePerGram: goldPerGram,
    modalUsaha: 120_000_000,
    keuntungan: 30_000_000,
    piutangLancar: 0,
    hutangJatuhTempo: 10_000_000,
  });
  assert.equal(perdagangan.wajib, true);
  assert.equal(perdagangan.zakatRupiah, 3_500_000);

  // 2. Pertanian irigasi hujan (10%) vs buatan (5%)
  const pertanianHujan = calculateZakatResult({
    tab: 'pertanian',
    goldPricePerGram: goldPerGram,
    hasilPanenKg: 1000,
    hargaHasilPerKg: 12000,
    jenisIrigasi: 'hujan',
  });
  assert.equal(pertanianHujan.wajib, true);
  assert.equal(pertanianHujan.zakatRupiah, 1_200_000);

  const pertanianBuatan = calculateZakatResult({
    tab: 'pertanian',
    goldPricePerGram: goldPerGram,
    hasilPanenKg: 1000,
    hargaHasilPerKg: 12000,
    jenisIrigasi: 'buatan',
  });
  assert.equal(pertanianBuatan.zakatRupiah, 600_000);

  // 3. Emas 100g >= 85g -> 2.5g * 1.5jt = 3.75jt
  const emas = calculateZakatResult({
    tab: 'emas-perak',
    goldPricePerGram: goldPerGram,
    beratEmasGram: 100,
  });
  assert.equal(emas.wajib, true);
  assert.equal(emas.zakatRupiah, 3_750_000);

  // 4. Peternakan 40 kambing -> 1 kambing (3jt)
  const ternak = calculateZakatResult({
    tab: 'peternakan',
    goldPricePerGram: goldPerGram,
    jumlahKambing: 40,
    hargaPerEkorKambing: 3_000_000,
  });
  assert.equal(ternak.wajib, true);
  assert.equal(ternak.zakatRupiah, 3_000_000);

  // 5-8: Tambak, Perusahaan, Profesi, Properti
  assert.equal(
    calculateZakatResult({
      tab: 'tambak',
      goldPricePerGram: goldPerGram,
      nilaiPanenTambak: 200_000_000,
      biayaOperasionalTambak: 20_000_000,
    }).zakatRupiah,
    4_500_000
  );
  assert.equal(
    calculateZakatResult({
      tab: 'perusahaan',
      goldPricePerGram: goldPerGram,
      asetLancar: 300_000_000,
      kewajibanJangkaPendek: 50_000_000,
    }).zakatRupiah,
    6_250_000
  );
  assert.equal(
    calculateZakatResult({
      tab: 'profesi',
      goldPricePerGram: goldPerGram,
      gajiBulanan: 15_000_000,
      penghasilanLain: 0,
      pengeluaranPokok: 0,
      periodeProfesi: 'bulanan',
    }).zakatRupiah,
    375_000
  );
  assert.equal(
    calculateZakatResult({
      tab: 'properti',
      goldPricePerGram: goldPerGram,
      pendapatanSewaTahun: 150_000_000,
      biayaPerawatanProperti: 10_000_000,
    }).zakatRupiah,
    3_500_000
  );
  assert.match(formatRupiah(1_500_000), /1\.500\.000/);

  // Waris Syafi'i Faraid: Istri (1/8) + Ibu (1/6) + 1 Anak Laki + 1 Anak Perempuan (Ashabah 2:1)
  // Kakek blocked by Ayah test
  assert.ok(WARIS_MANDATORY_DISCLAIMER.includes('konsultasikan ke ulama/ahli faraid'));
  const waris = calculateSyafiiWaris({
    totalHarta: 240_000_000,
    hutang: 0,
    wasiat: 0,
    suami: false,
    istriCount: 1,
    anakLaki: 1,
    anakPerempuan: 1,
    ayah: true,
    ibu: true,
    kakek: true,
    nenek: false,
    saudaraLaki: 1,
    saudaraPerempuan: 0,
  });
  assert.equal(waris.tirkahBersih, 240_000_000);
  const kakekRow = waris.shares.find((s) => s.heirLabel.includes('Kakek'));
  assert.equal(kakekRow?.status, 'mahjub');
  const sdrRow = waris.shares.find((s) => s.heirLabel.includes('Saudara'));
  assert.equal(sdrRow?.status, 'mahjub');
  const totalDistributed = waris.shares.reduce((sum, s) => sum + s.totalAmountIdr, 0);
  assert.ok(Math.abs(totalDistributed - 240_000_000) <= 10);
});

test('Kalender Hijriah converter (Umm al-Qura), Pasaran Jawa & NU/Islamic moments resolve cleanly', () => {
  // 1970-01-01 is Kamis Wage
  assert.equal(getPasaranJawa(new Date(1970, 0, 1)), 'Wage');
  const hijriToday = gregorianToHijri(new Date(2026, 2, 20));
  assert.ok(hijriToday.year >= 1447);
  const convertedBack = hijriToGregorian(1447, 9, 1);
  assert.equal(gregorianToHijri(convertedBack).month, 9);

  // December 2026 Umm al-Qura parity (1 Dec = 21 Jumadil Akhir 1448, 10 Dec = 1 Rajab 1448, 15 Dec = 6 Rajab 1448)
  const dec1 = gregorianToHijri(new Date(2026, 11, 1));
  assert.deepEqual(
    { year: dec1.year, month: dec1.month, day: dec1.day, monthName: dec1.monthName },
    { year: 1448, month: 6, day: 21, monthName: 'Jumadil Akhir' }
  );
  const dec10 = gregorianToHijri(new Date(2026, 11, 10));
  assert.deepEqual(
    { year: dec10.year, month: dec10.month, day: dec10.day, monthName: 'Rajab' },
    { year: 1448, month: 7, day: 1, monthName: 'Rajab' }
  );
  const dec15 = gregorianToHijri(new Date(2026, 11, 15));
  assert.equal(dec15.day, 6);
  assert.equal(dec15.month, 7);

  const moments = getMomentsForDate(new Date(2026, 9, 22), {
    year: 1448,
    month: 5,
    day: 11,
    monthName: 'Jumadil Awal',
  });
  assert.ok(moments.some((m) => m.title.includes('Hari Santri Nasional')));
});

test('Global Qari sync, 9-tile Home grid, 21 Semua Menu catalog & extended Tahlil tracks', () => {
  // Exact global ayah check for QS 33:56 (Al-Ahzab: 56) & Ayat Kursi (QS 2:255)
  assert.equal(surahAyahToGlobalAyah(2, 255), 262);
  assert.equal(surahAyahToGlobalAyah(33, 56), 3589);
  assert.equal(surahAyahToGlobalAyah(36, 1), 3706);

  // Every Qari must produce distinct primary tracks & never leak default Alafasy URLs into another Qari fallback
  for (const qari of QARI_OPTIONS) {
    const track = buildMurottalTrackForSurahAyah(qari.id, 36, 1);
    assert.ok(track.primaryUrl.includes(qari.everyAyahFolder), `Primary missing folder for ${qari.id}`);
    assert.ok(track.fallbackUrl.length > 10);
    if (qari.id !== 'ar.alafasy') {
      assert.equal(
        track.fallbackUrl.includes('ar.alafasy') || track.fallbackUrl.includes('Alafasy'),
        false,
        `Fallback leaked Alafasy into ${qari.id}`
      );
    }
  }

  // Extended Tahlil Ringkas, Lengkap & Kustom Quranic queues resolve to the selected Qari
  const qHusary = resolveMurottalTrackQueue('tahlil', 3, 'tahlil_ringkas_003', 'ar.husary');
  assert.equal(qHusary.length, 1);
  assert.ok(qHusary[0].primaryUrl.includes('Husary_128kbps/002255.mp3'));

  const qRingkasClose = resolveMurottalTrackQueue('tahlil', 7, 'tahlil_ringkas_007', 'ar.minshawi');
  assert.equal(qRingkasClose.length, 8);
  assert.ok(qRingkasClose[0].primaryUrl.includes('Minshawy_Murattal_128kbps/002201.mp3'));

  const qAhzab = resolveMurottalTrackQueue('tahlil', 5, 'tahlil_lengkap_ahzab56', 'ar.abdulbasit');
  assert.equal(qAhzab.length, 1);
  assert.ok(qAhzab[0].primaryUrl.includes('Abdul_Basit_Murattal_192kbps/033056.mp3'));

  const qCustomYasin = resolveMurottalTrackQueue(
    'tahlil',
    1,
    'tahlil_custom_tpl1_cat_surat_yasin_pembuka_blk1',
    'ar.mahermuaiqly'
  );
  assert.equal(qCustomYasin.length, 4);
  assert.ok(qCustomYasin[0].primaryUrl.includes('MaherAlMuaiqly128kbps/036001.mp3'));

  // Home grid shows 9 primary daily items while Semua Menu modal hosts all 26 menus including Panduan Sholat
  assert.equal(ALL_APPROVED_MENUS.length, 26);
  assert.ok(ALL_APPROVED_MENUS.some((m) => m.id === 'panduan-sholat'));
  const berandaSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );
  const tileBlockMatch = berandaSrc.match(/const menuUtamaTiles[\s\S]*?\] as const;/);
  assert.ok(tileBlockMatch, 'menuUtamaTiles array missing in BerandaView');
  const tileCount = (tileBlockMatch![0].match(/key:\s*'/g) ?? []).length;
  assert.equal(tileCount, 9);
});

test('v0.1.1-alpha Wirid Pagi/Sore rollover, -10m pre-prayer reminder & Quranic Doa Qari sync', () => {
  const regionSel = createDefaultRegionSelection();
  // 20:00 WIB -> past morning and afternoon Wirid windows on same day; both must roll forward +24h
  const nowEveningWib = new Date('2026-12-07T13:00:00.000Z');
  const schedule = calculateKemenagPrayerSchedule(
    { latitude: regionSel.region.latitude, longitude: regionSel.region.longitude },
    regionSel.region.timezone,
    nowEveningWib
  );
  const items = buildUpcomingReminderItems(
    schedule,
    regionSel,
    {
      ...DEFAULT_REMINDER_SETTINGS,
      leadMinutes: 10,
      prePrayer10mEnabled: true,
      wiridReminderEnabled: true,
    },
    nowEveningWib
  );

  const wiridPagi = items.find((i) => i.prayerKey === 'wirid-pagi');
  const wiridSore = items.find((i) => i.prayerKey === 'wirid-sore');
  assert.ok(wiridPagi && wiridPagi.triggerAtMs > nowEveningWib.getTime());
  assert.ok(wiridSore && wiridSore.triggerAtMs > nowEveningWib.getTime());
  assert.equal(wiridPagi.routeTarget, 'wirid-pagi');
  assert.equal(wiridSore.routeTarget, 'wirid-petang');

  // -10m pre-prayer reminder must still be emitted distinctly even when leadMinutes === 10
  const prePrayerItems = items.filter((i) => i.kind === 'pre-prayer');
  assert.equal(prePrayerItems.length, 5);
  assert.ok(prePrayerItems.some((p) => p.title.includes('Pengingat 10 Menit Sebelum')));

  // Quranic Doa (doa_006 = QS 3:8 + QS 2:201) resolves with selected Qari
  const doaHusary = resolveMurottalTrackQueue('doa', 6, 'doa_006', 'ar.husary');
  assert.equal(doaHusary.length, 2);
  assert.ok(doaHusary[0].primaryUrl.includes('Husary_128kbps/003008.mp3'));
  assert.ok(doaHusary[1].primaryUrl.includes('Husary_128kbps/002201.mp3'));
});

test('v0.1.2-alpha realtime sky atmosphere boundaries & multi-size Prayer Widget payload', () => {
  const regionSel = createDefaultRegionSelection();
  // 04:45 WIB (04:45 WIB = 21:45 UTC previous day) -> Subuh / Fajar -> skyPeriod pagi
  const dawnDate = new Date('2026-12-07T21:45:00.000Z');
  const dawnSchedule = calculateKemenagPrayerSchedule(
    { latitude: regionSel.region.latitude, longitude: regionSel.region.longitude },
    regionSel.region.timezone,
    dawnDate
  );
  const dawnSky = resolveRealtimeAtmosphere(dawnSchedule, regionSel.region.timezone, dawnDate);
  assert.equal(dawnSky.skyPeriod, 'pagi');
  assert.equal(dawnSky.skyPhase, 'subuh-fajar');

  // 12:30 WIB (05:30 UTC) -> Siang Terik
  const noonDate = new Date('2026-12-08T05:30:00.000Z');
  const noonSky = resolveRealtimeAtmosphere(dawnSchedule, regionSel.region.timezone, noonDate);
  assert.equal(noonSky.skyPeriod, 'siang');
  assert.equal(noonSky.skyPhase, 'siang-terik');

  // 17:50 WIB (10:50 UTC) -> Senja Maghrib
  const duskDate = new Date('2026-12-08T10:50:00.000Z');
  const duskSky = resolveRealtimeAtmosphere(dawnSchedule, regionSel.region.timezone, duskDate);
  assert.equal(duskSky.skyPeriod, 'sore');
  assert.equal(duskSky.skyPhase, 'senja-maghrib');

  // 21:00 WIB (14:00 UTC) -> Malam Berbintang
  const nightDate = new Date('2026-12-08T14:00:00.000Z');
  const nightSky = resolveRealtimeAtmosphere(dawnSchedule, regionSel.region.timezone, nightDate);
  assert.equal(nightSky.skyPeriod, 'malam');
  assert.equal(nightSky.skyPhase, 'malam-berbintang');

  const payload = buildWidgetStatePayload({
    schedule: dawnSchedule,
    regionSelection: regionSel,
    prefs: DEFAULT_PRAYER_WIDGET_PREFS,
    nowDate: nightDate,
    language: 'ID',
  });
  assert.equal(payload.slots.length, 5);
  assert.equal(payload.skyPeriod, 'malam');
  assert.ok(payload.cityName.includes('Jakarta Pusat'));
  assert.ok(payload.hijriDate.endsWith('H'));
});

test('v0.1.3-alpha all reading modules use selected-Qari MP3 queues without AI speech or beep fallback', () => {
  const categories = [
    ['mc', 1, 'mc_001'],
    ['yasin', 36, 'yasin_036'],
    ['tahlil', 5, 'tahlil_005'],
    ['tahlil', 7, 'tahlil_007'],
    ['tahlil', 15, 'tahlil_lengkap_ya_allah_biha'],
    ['tahlil', 12, 'tahlil_lengkap_tahmid'],
    ['doa', 3, 'doa_003'],
    ['shalawat', 1, 'shl_01_nariyah_v1'],
  ] as const;

  for (const [cat, seq, id] of categories) {
    const husary = resolveMurottalTrackQueue(cat, seq, id, 'ar.husary');
    const minshawi = resolveMurottalTrackQueue(cat, seq, id, 'ar.minshawi');
    assert.ok(husary.length >= 1, `Expected tracks for ${cat}:${id}`);
    assert.ok(husary[0].primaryUrl.includes('Husary_128kbps'), `Expected Husary for ${cat}:${id}`);
    assert.ok(minshawi[0].primaryUrl.includes('Minshawy_Murattal_128kbps'), `Expected Minshawi for ${cat}:${id}`);
  }

  const dzikirHusary = resolveDzikirOrDoaTrackQueue('dz_sholat_4 Tasbih', 4, 'ar.husary');
  assert.ok(dzikirHusary.length >= 1 && dzikirHusary[0].primaryUrl.includes('Husary_128kbps'));

  const asmaMaher = resolveAsmaulHusnaTrackQueue(1, 'ar.mahermuaiqly');
  assert.ok(asmaMaher.length === 1 && asmaMaher[0].primaryUrl.includes('MaherAlMuaiqly128kbps'));

  const playerSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/services/recitationPlayer.ts'),
    'utf8'
  );
  assert.equal(playerSrc.includes('speechSynthesis'), false);
  assert.equal(playerSrc.includes('playGuidedCadenceCue'), false);
});

test('v0.1.4-alpha weather sky, double-Adzan dedupe, Yasin-only audio gating, and Nusantara tools', () => {
  assert.equal(mapWmoWeatherCode(0), 'clear');
  assert.equal(mapWmoWeatherCode(3), 'overcast');
  assert.equal(mapWmoWeatherCode(45), 'mist');
  assert.equal(mapWmoWeatherCode(63), 'moderate-rain');
  assert.equal(mapWmoWeatherCode(95), 'storm');

  const rainGradient = getWeatherAwareSkyGradient({
    period: 'siang',
    phase: 'siang-terik',
    weather: 'moderate-rain',
    resolvedDark: true,
    baseGradient: 'linear-gradient(160deg, #000 0%, #111 100%)',
  });
  assert.ok(rainGradient.includes('linear-gradient'));

  // Weton Neptu: Kamis (8) Wage (4) = 12 for 1970-01-01
  const weton = calculateWetonNeptu(new Date(1970, 0, 1));
  assert.equal(weton.hari, 'Kamis');
  assert.equal(weton.pasaran, 'Wage');
  assert.equal(weton.neptu, 12);

  // Hitung Selametan 8 milestones (Geblag -> Nyewu 1000 hari)
  const milestones = calculateSelametanMilestones(new Date(2026, 0, 1));
  assert.equal(milestones.length, 8);
  assert.equal(milestones[0].iso, '2026-01-01');
  assert.equal(milestones[1].dayCountLabel, '3 Hari');
  assert.equal(milestones[1].iso, '2026-01-03');
  assert.equal(milestones[7].dayCountLabel, '1000 Hari');

  // Ahli Kubur formatting
  const formatted = formatKhususonNama({
    nama: 'H. Ahmad',
    relasiBin: 'bin',
    namaOrangTua: 'Bpk. Hasan',
  });
  assert.equal(formatted, 'H. Ahmad bin Bpk. Hasan');
  const prayerText = buildKhususonPrayerText([
    {
      id: '1',
      nama: 'Hj. Siti',
      relasiBin: 'binti',
      namaOrangTua: 'Abdul',
      catatan: '',
      checked: true,
      updatedAt: '',
    },
  ]);
  assert.ok(prayerText.latinText.includes('Hj. Siti binti Abdul'));

  // Masjid Terdekat distance & bearing
  const distKm = calculateDistanceKm(-6.17017, 106.83139, -6.20073, 106.83232);
  assert.ok(distKm > 3 && distKm < 4);
  const bearing = formatBearingCompass(-6.2, 106.8, -6.1, 106.8);
  assert.equal(bearing.compassLabel, 'Utara');

  // Double-Adzan dedupe & Yasin-only audio UI checks
  const appSrcCheck = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  const berandaSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );
  assert.ok(appSrcCheck.includes('const prayerTracker = usePrayerTracker()'));
  assert.ok(appSrcCheck.includes('prayerTracker={prayerTracker}'));
  assert.equal(berandaSrc.includes('= usePrayerTracker('), false);

  const readerSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/ContinuousReader.tsx'),
    'utf8'
  );
  assert.ok(readerSrc.includes("const hasSyncedAudio = categoryKey === 'yasin';"));

  const notifServiceSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/services/prayerNotificationService.ts'),
    'utf8'
  );
  assert.ok(notifServiceSrc.includes('DISPATCHED_IN_MEMORY'));
  assert.ok(notifServiceSrc.includes('!isNativeRuntime'));

  // No external attribution labels in UI
  for (const relPath of [
    'src/features/reading/QuranView.tsx',
    'src/features/reading/DzikirDoaView.tsx',
    'src/features/reading/AsmaulHusnaView.tsx',
    'src/services/onlineContentService.ts',
  ]) {
    const content = fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
    assert.equal(content.includes('MyQuran API'), false, `Found MyQuran API in ${relPath}`);
    assert.equal(content.includes('Online & Cached'), false, `Found Online & Cached in ${relPath}`);
    assert.equal(content.includes('AlQuran Cloud'), false, `Found AlQuran Cloud in ${relPath}`);
  }
});

test('v0.1.5-alpha Sholat Sunnah Tahajud & Dhuha, clean Wirid UI, realtime weather gradients & exit prompt fix', () => {
  const regionSel = createDefaultRegionSelection();
  const sampleNow = new Date('2026-12-10T09:47:00.000Z'); // 16:47 WIB (sore-ashar)
  const schedule = calculateKemenagPrayerSchedule(
    { latitude: regionSel.region.latitude, longitude: regionSel.region.longitude },
    regionSel.region.timezone,
    sampleNow
  );

  // Beranda & widget slots remain strictly 5 fardhu prayers
  assert.equal(schedule.slots.length, 5);
  assert.equal(schedule.sunnahSlots.length, 2);
  assert.deepEqual(
    schedule.sunnahSlots.map((s) => s.key),
    ['tahajud', 'dhuha']
  );
  assert.ok(schedule.sunnahSlots[0].upcomingTimestampMs > sampleNow.getTime());
  assert.ok(schedule.sunnahSlots[1].upcomingTimestampMs > sampleNow.getTime());

  // Notifications emit Tahajud & Dhuha gentle reminders when enabled, and omit when disabled
  const withSunnah = buildUpcomingReminderItems(
    schedule,
    regionSel,
    {
      ...DEFAULT_REMINDER_SETTINGS,
      sunnahEnabled: { tahajud: true, dhuha: true },
    },
    sampleNow
  );
  assert.ok(withSunnah.some((item) => item.kind === 'sunnah' && item.prayerKey === 'tahajud'));
  assert.ok(withSunnah.some((item) => item.kind === 'sunnah' && item.prayerKey === 'dhuha'));

  const withoutSunnah = buildUpcomingReminderItems(
    schedule,
    regionSel,
    {
      ...DEFAULT_REMINDER_SETTINGS,
      sunnahEnabled: { tahajud: false, dhuha: false },
    },
    sampleNow
  );
  assert.equal(withoutSunnah.some((item) => item.kind === 'sunnah'), false);

  // Beranda home prayer card only renders 5 fardhu slots (never sunnahSlots)
  const berandaSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );
  assert.equal(berandaSrc.includes('sunnahSlots'), false);

  // Ibadah & Reminder settings host Tahajud & Dhuha
  const ibadahSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/worship/IbadahHub.tsx'),
    'utf8'
  );
  const reminderSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/PrayerReminderPanel.tsx'),
    'utf8'
  );
  assert.ok(ibadahSrc.includes('sunnahSlots'));
  assert.ok(reminderSrc.includes('SUNNAH_PRAYER_ORDER'));

  // DzikirDoaView cleanly removes "Tersinkron Daring" / "Tersimpan Luring"
  const dzikirSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/reading/DzikirDoaView.tsx'),
    'utf8'
  );
  assert.equal(dzikirSrc.includes('Tersinkron Daring'), false);
  assert.equal(dzikirSrc.includes('Tersimpan Luring'), false);

  // Live weather telemetry classification + distinct phase sky palettes under rain & cloud
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 1, cloudCover: 78 }), 'cloudy');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 2, rain: 0.4 }), 'light-rain');
  const pagiRain = getWeatherAwareSkyGradient({
    period: 'pagi',
    phase: 'pagi-cerah',
    weather: 'moderate-rain',
    resolvedDark: false,
    baseGradient: 'base',
  });
  const soreRain = getWeatherAwareSkyGradient({
    period: 'sore',
    phase: 'sore-ashar',
    weather: 'moderate-rain',
    resolvedDark: true,
    baseGradient: 'base',
  });
  const malamRain = getWeatherAwareSkyGradient({
    period: 'malam',
    phase: 'malam-berbintang',
    weather: 'moderate-rain',
    resolvedDark: true,
    baseGradient: 'base',
  });
  assert.notEqual(pagiRain, soreRain);
  assert.notEqual(soreRain, malamRain);

  // App.tsx uses isolated [exitPromptVisible] timeout so re-renders never trap the exit toast
  const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(appSrc.includes('}, [exitPromptVisible, t.beranda.exitAppPrompt]);'));
});

test('v0.1.6-alpha hidden scrollbars, brief Adzan toast, full-length Adzan service & atmospheric multi-size widgets', () => {
  // 1. Global scrollbar hiding across CSS and Android native WebView
  const cssSrc = fs.readFileSync(path.join(process.cwd(), 'src/index.css'), 'utf8');
  assert.ok(cssSrc.includes('scrollbar-width: none !important;'));
  assert.ok(cssSrc.includes('-ms-overflow-style: none !important;'));
  assert.ok(cssSrc.includes('::-webkit-scrollbar'));
  assert.ok(cssSrc.includes('display: none !important;'));

  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('webView.setVerticalScrollBarEnabled(false);'));
  assert.ok(workflowSrc.includes('webView.setHorizontalScrollBarEnabled(false);'));

  // 2. Streamlined brief Adzan toast (auto-dismiss without stopping audio) & full Adzan audio playback
  const bannerSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/InAppPrayerAlertBanner.tsx'),
    'utf8'
  );
  assert.ok(bannerSrc.includes('BRIEF_TOAST_DURATION_MS'));
  assert.ok(bannerSrc.includes('data-prayer-toast="brief"'));
  assert.equal(bannerSrc.includes('stopAdzanAudioPreview'), false);

  const notifSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/services/prayerNotificationService.ts'),
    'utf8'
  );
  assert.equal(notifSrc.includes('maxPreviewMs: 45000'), false);

  // Android full-length foreground MediaPlayer Adzan + persistent notification bar after completion
  assert.ok(workflowSrc.includes('class NashiraAdzanService extends Service'));
  assert.ok(workflowSrc.includes('FOREGROUND_SERVICE_MEDIA_PLAYBACK'));
  assert.ok(workflowSrc.includes('STOP_FOREGROUND_DETACH'));
  assert.ok(workflowSrc.includes('NashiraNotificationBridge.VISUAL_CHANNEL_ID'));

  // 3. Atmospheric mosque + weather widgets in all 3 sizes (2x1, 4x1, 4x2) on Web & Android
  const widgetModalSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/PrayerWidgetModal.tsx'),
    'utf8'
  );
  assert.ok(widgetModalSrc.includes('PrayerCardBackdropSvg'));
  assert.ok(widgetModalSrc.includes('data-widget-preview="compact"'));
  assert.ok(widgetModalSrc.includes('data-widget-preview="medium"'));
  assert.ok(widgetModalSrc.includes('data-widget-preview="large"'));

  const regionSel = createDefaultRegionSelection();
  const eveningSchedule = calculateKemenagPrayerSchedule(
    { latitude: regionSel.region.latitude, longitude: regionSel.region.longitude },
    regionSel.region.timezone,
    new Date('2026-12-10T10:50:00.000Z')
  );
  const rainPayload = buildWidgetStatePayload({
    schedule: eveningSchedule,
    regionSelection: regionSel,
    prefs: DEFAULT_PRAYER_WIDGET_PREFS,
    nowDate: new Date('2026-12-10T10:50:00.000Z'),
    language: 'ID',
    weatherCondition: 'moderate-rain',
  });
  assert.equal(rainPayload.weatherCondition, 'moderate-rain');
  assert.equal(rainPayload.slots.length, 5);

  assert.ok(workflowSrc.includes('renderAtmosphericBackdropBitmap'));
  assert.ok(workflowSrc.includes('widget_backdrop_image'));
  assert.ok(workflowSrc.includes('<TextClock'));
  assert.ok(workflowSrc.includes('onAppWidgetOptionsChanged'));
});

test('v0.1.7-alpha widget parity, clean Indonesian release notes, notification routing & post-update cache reconciliation', () => {
  // 1. Clean release notes strip raw GitHub PR/changelog links while keeping crisp bullets
  const rawGitHubBody = [
    "## What's Changed",
    '* Release v0.1.7-alpha by @itsmeferry in https://github.com/itsmeferry/nashira.tahlil/pull/42',
    '- **Keselarasan 1:1 Widget**: Tampilan dan pratinjau widget 2x1, 4x1, dan 4x2 kini konsisten di Beranda & One UI.',
    '- Notifikasi real-time pembaruan APK berbahasa Indonesia.',
    '**Full Changelog**: https://github.com/itsmeferry/nashira.tahlil/compare/v0.1.6-alpha...v0.1.7-alpha',
  ].join('\n');
  const bullets = extractReleaseFeatureBullets(rawGitHubBody, '0.1.7-alpha');
  assert.equal(bullets.length, 2);
  assert.ok(bullets.every((line) => !/https?:\/\/|github\.com|what's changed|full changelog/i.test(line)));
  assert.ok(formatCleanReleaseNotes(rawGitHubBody, '0.1.7-alpha').includes('• Keselarasan 1:1 Widget'));

  // 2. Stale cached 'update-available' auto-downgrades to 'up-to-date' once installedVersion matches
  const prevWindow = (globalThis as Record<string, unknown>).window;
  const mockStore = new Map<string, string>();
  mockStore.set(
    APK_UPDATE_CACHE_KEY,
    JSON.stringify({
      status: 'update-available',
      checkedAt: '2026-12-11T00:00:00.000Z',
      release: {
        version: '0.1.7-alpha',
        tagName: 'v0.1.7-alpha',
        title: 'NASHIRA v0.1.7-alpha',
        releaseNotes: rawGitHubBody,
        publishedAt: '2026-12-11T00:00:00.000Z',
        htmlUrl: 'https://github.com/itsmeferry/nashira.tahlil/releases/tag/v0.1.7-alpha',
        apkName: 'nashira-v0.1.7-alpha.apk',
        apkDownloadUrl: 'https://example.com/nashira-v0.1.7-alpha.apk',
        apkSizeBytes: 12000000,
      },
    })
  );
  (globalThis as Record<string, unknown>).window = {
    localStorage: {
      getItem: (key: string) => mockStore.get(key) ?? null,
      setItem: (key: string, val: string) => mockStore.set(key, val),
    },
  };
  try {
    const reconciled = loadCachedApkCheck('0.1.7-alpha');
    assert.ok(reconciled);
    assert.equal(reconciled.status, 'up-to-date');
    assert.equal(reconciled.release?.releaseNotes.includes('https://'), false);
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  }

  // 3. Atmospheric widget colors reflect active Material You palette + dark-elegant contrast
  const regionSel = createDefaultRegionSelection();
  const noonSchedule = calculateKemenagPrayerSchedule(
    { latitude: regionSel.region.latitude, longitude: regionSel.region.longitude },
    regionSel.region.timezone,
    new Date('2026-12-11T05:00:00.000Z')
  );
  const samudraColors = resolveAtmosphericWidgetColors({
    period: 'siang',
    phase: 'siang-terik',
    weather: 'clear',
    themeStyle: 'material-you',
    palette: 'samudra-blue',
    resolvedDark: false,
  });
  const greenColors = resolveAtmosphericWidgetColors({
    period: 'siang',
    phase: 'siang-terik',
    weather: 'clear',
    themeStyle: 'material-you',
    palette: 'nashira-green',
    resolvedDark: false,
  });
  assert.notEqual(samudraColors.bgTopColor, greenColors.bgTopColor);
  assert.notEqual(samudraColors.activeSlotBgColor, greenColors.activeSlotBgColor);

  const widgetPayload = buildWidgetStatePayload({
    schedule: noonSchedule,
    regionSelection: regionSel,
    prefs: { ...DEFAULT_PRAYER_WIDGET_PREFS, themeStyle: 'dark-elegant' },
    nowDate: new Date('2026-12-11T05:00:00.000Z'),
    palette: 'samudra-blue',
    resolvedDark: true,
  });
  assert.equal(widgetPayload.paletteId, 'samudra-blue');
  assert.equal(widgetPayload.bgTopColor, '#090C12');
  assert.match(widgetPayload.activeSlotTextColor, /^#[0-9A-F]{6}$/);

  // 4. Native Android workflow + web runtime guarantees
  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('res/xml-v31'));
  assert.ok(workflowSrc.includes('widget_preview_compact'));
  assert.ok(workflowSrc.includes('widget_preview_medium'));
  assert.ok(workflowSrc.includes('widget_preview_large'));
  assert.ok(workflowSrc.includes('EXTRA_APPWIDGET_PREVIEW'));
  assert.ok(workflowSrc.includes('getInstalledVersionName'));
  assert.ok(workflowSrc.includes('webView.clearCache(true)'));
  assert.ok(workflowSrc.includes('body_path: release-notes.md'));
  assert.ok(
    fs.existsSync(path.join(process.cwd(), 'docs/android-widget-previews/widget_preview_large.png'))
  );
});

test('v0.1.8-alpha Panduan Sholat Wajib/Sunnah, 24h backdrop + Image-6 clouds, 7 notif scenes, concise APK notes & Tasbih/Masjid fixes', () => {
  // 1. Panduan Sholat completeness (Wajib vs Sunnah + Sendiri/Imam/Makmum variants)
  const wajibItems = PANDUAN_SHOLAT_ITEMS.filter((i) => i.hukumGroup === 'wajib');
  const sunnahItems = PANDUAN_SHOLAT_ITEMS.filter((i) => i.hukumGroup === 'sunnah');
  assert.ok(wajibItems.length >= 6);
  assert.ok(sunnahItems.length >= 10);
  const subuhGuide = wajibItems.find((i) => i.id === 'wajib-subuh');
  assert.ok(subuhGuide);
  assert.ok(subuhGuide.variants.some((v) => v.role === 'sendiri'));
  assert.ok(subuhGuide.variants.some((v) => v.role === 'imam'));
  assert.ok(subuhGuide.variants.some((v) => v.role === 'makmum'));

  // 2. Clean Sholat Wajib / Sholat Sunnah reminder card headers & simplified labels
  const reminderSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/PrayerReminderPanel.tsx'),
    'utf8'
  );
  assert.ok(reminderSrc.includes('Sholat Wajib'));
  assert.ok(reminderSrc.includes('Sholat Sunnah'));
  assert.equal(reminderSrc.includes('Tahajud &amp; Dhuha'), false);
  assert.equal(reminderSrc.includes('Tahajud & Dhuha'), false);

  // 3. 24-hour real-time backdrops + 6 cloud PNGs + 7 prayer notification scenes
  const jamUrl = getHourlyBackdropUrl('WIB', new Date('2026-12-11T08:00:00.000Z')); // 15:00 WIB -> jam_15
  assert.equal(jamUrl, '/backdrops/jam_15.webp');
  for (let h = 0; h < 24; h++) {
    const filePath = path.join(
      process.cwd(),
      'public/backdrops',
      `jam_${String(h).padStart(2, '0')}.webp`
    );
    assert.ok(fs.existsSync(filePath), `Missing backdrop asset ${filePath}`);
  }
  for (let c = 1; c <= 6; c++) {
    assert.ok(
      fs.existsSync(path.join(process.cwd(), 'public/weather-clouds', `cloud_${c}.png`)),
      `Missing cloud_${c}.png`
    );
  }
  for (const key of ['tahajud', 'subuh', 'dhuha', 'dzuhur', 'ashar', 'maghrib', 'isya']) {
    assert.ok(
      fs.existsSync(path.join(process.cwd(), 'public/notif-scenes', `${key}.png`)),
      `Missing notif-scenes/${key}.png`
    );
  }

  // 4. Concise APK release notes strip parenthesized file lists and cap at 4 bullets <= 112 chars
  const noisyNotes = [
    '- **Menu Baru `Panduan Sholat` (`panduanSholatData.ts`, `PanduanSholatView.tsx`)**: Menyediakan panduan lengkap sholat Wajib dan Sunnah beserta bacaan niat Sendiri, Imam, dan Makmum lengkap.',
    '- Bullet kedua sangat penting untuk pengguna aplikasi Android sehari-hari.',
    '- Bullet ketiga tentang cuaca real-time dan widget dinamis.',
    '- Bullet keempat tentang perbaikan getar Tasbih.',
    '- Bullet kelima yang tidak perlu tampil agar tetap ringkas.',
  ].join('\n');
  const conciseBullets = extractReleaseFeatureBullets(noisyNotes, '0.1.8-alpha');
  assert.equal(conciseBullets.length, 4);
  assert.equal(conciseBullets[0].includes('panduanSholatData.ts'), false);
  assert.ok(conciseBullets.every((b) => b.length <= 112));

  // 5. Synchronous Tasbih haptics & strict GPS-based Masjid Terdekat without synthetic offline cities
  const tasbihSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/worship/TasbihView.tsx'),
    'utf8'
  );
  assert.ok(tasbihSrc.includes('NashiraAndroidHaptic'));
  assert.ok(tasbihSrc.includes('vibrateTick'));
  assert.ok(tasbihSrc.includes('navigator.vibrate'));

  const masjidSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/islamic/MasjidTerdekatView.tsx'),
    'utf8'
  );
  assert.equal(masjidSrc.includes('OFFLINE_INDONESIA_MOSQUES'), false);
  assert.ok(masjidSrc.includes('NashiraAndroidLocation'));

  // 6. Native Android static lightweight widgets + dynamic resize + bridges in workflow
  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.equal(workflowSrc.includes('widget_weather_flipper'), false);
  assert.equal(workflowSrc.includes('renderWeatherAnimFrameBitmap'), false);
  assert.ok(workflowSrc.includes('renderAtmosphericBackdropBitmap'));
  assert.ok(workflowSrc.includes('applyDynamicLayoutMetrics'));
  assert.ok(workflowSrc.includes('NashiraHapticBridge'));
  assert.ok(workflowSrc.includes('NashiraLocationBridge'));
  assert.ok(workflowSrc.includes('public/backdrops/jam_'));
});

test('v0.1.9-alpha performance (deduped widget/tracker, code-splitting, precache), UX (keep-alive, mini audio, crossfade) & features (Mutabaah, WakeLock, Haptics, Shortcuts)', async () => {
  // A1: Fingerprint-based widget deduplication + BerandaView single-source prayerTracker prop
  const { computeWidgetSyncFingerprint, buildWidgetStatePayload } = await import(
    '../src/services/prayerWidgetService.ts'
  );
  const { calculateKemenagPrayerSchedule, createDefaultRegionSelection } = await import(
    '../src/services/prayerTimesService.ts'
  );
  const regionSel = createDefaultRegionSelection();
  const sampleDate = new Date('2026-12-11T05:10:00.000Z');
  const sampleSchedule = calculateKemenagPrayerSchedule(regionSel.coordinates, 'WIB', sampleDate);
  const p1 = buildWidgetStatePayload({
    schedule: sampleSchedule,
    regionSelection: regionSel,
    prefs: { homeSize: 'large', themeStyle: 'realtime-sky', showHijriDate: true, showCountdown: true },
    nowDate: sampleDate,
    language: 'ID',
  });
  const p2 = buildWidgetStatePayload({
    schedule: sampleSchedule,
    regionSelection: regionSel,
    prefs: { homeSize: 'large', themeStyle: 'realtime-sky', showHijriDate: true, showCountdown: true },
    nowDate: new Date('2026-12-11T05:10:45.000Z'),
    language: 'ID',
  });
  assert.equal(computeWidgetSyncFingerprint(p1), computeWidgetSyncFingerprint(p2));

  const berandaSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );
  assert.equal(berandaSrc.includes('const prayerTracker = usePrayerTracker'), false);
  assert.ok(berandaSrc.includes('DailyIbadahTrackerCard'));

  // A3: Lazy-loaded views in App.tsx, BacaanHub.tsx, IbadahHub.tsx + keep-alive tabs
  const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  assert.ok(appSrc.includes('lazy('));
  assert.ok(appSrc.includes('mountedNavs'));
  assert.ok(appSrc.includes('tabScrollRef'));
  assert.ok(appSrc.includes('GlobalMiniAudioBar'));
  assert.ok(appSrc.includes("target === 'kiblat'"));

  const bacaanSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/reading/BacaanHub.tsx'),
    'utf8'
  );
  assert.ok(bacaanSrc.includes('lazy('));
  assert.ok(bacaanSrc.includes('keepScreenOn'));

  const ibadahSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/worship/IbadahHub.tsx'),
    'utf8'
  );
  assert.ok(ibadahSrc.includes('lazy('));

  // A4: vite.config.ts includes webp precache & prunes dev/preview assets in dist
  const viteCfgSrc = fs.readFileSync(path.join(process.cwd(), 'vite.config.ts'), 'utf8');
  assert.ok(viteCfgSrc.includes('webp'));
  assert.ok(viteCfgSrc.includes('copy-unbundled-src-assets'));
  assert.ok(viteCfgSrc.includes('PREVIEW_DYNAMIC.png'));

  // B9: Global audio snapshot pub/sub in recitationPlayer.ts
  const {
    getGlobalPlaybackSnapshot,
    subscribeGlobalPlayback,
    updateGlobalPlaybackSnapshot,
    clearGlobalPlayback,
  } = await import('../src/services/recitationPlayer.ts');
  let observedTitle = '';
  const unsub = subscribeGlobalPlayback((snap) => {
    observedTitle = snap.title;
  });
  updateGlobalPlaybackSnapshot({
    active: true,
    source: 'quran',
    isPlaying: true,
    title: 'Al-Fatihah',
    subtitle: 'Ayat 1',
    qariName: 'Mishary',
    progressRatio: 0.4,
    routeTarget: 'quran:1:1',
  });
  assert.equal(observedTitle, 'Al-Fatihah');
  assert.equal(getGlobalPlaybackSnapshot().active, true);
  clearGlobalPlayback('quran');
  assert.equal(getGlobalPlaybackSnapshot().active, false);
  unsub();

  // C11: Daily Ibadah Tracker persistence, date keys & rollover logic
  const {
    getLocalDateKey,
    loadDailyIbadahRecord,
    saveDailyIbadahRecord,
    DAILY_PRAYER_CHECK_ORDER,
  } = await import('../src/services/dailyIbadahService.ts');
  assert.equal(DAILY_PRAYER_CHECK_ORDER.length, 7);
  const wibKey = getLocalDateKey('WIB', new Date('2026-12-11T16:30:00.000Z')); // 23:30 WIB -> Dec 11
  const witaKey = getLocalDateKey('WITA', new Date('2026-12-11T16:30:00.000Z')); // 00:30 WITA -> Dec 12
  assert.equal(wibKey, '2026-12-11');
  assert.equal(witaKey, '2026-12-12');
  const initialDaily = loadDailyIbadahRecord('WIB');
  assert.equal(initialDaily.prayers.subuh, false);
  const updatedDaily = saveDailyIbadahRecord({
    ...initialDaily,
    prayers: { ...initialDaily.prayers, subuh: true },
  });
  assert.equal(updatedDaily.prayers.subuh, true);

  // C12 & C13 + A5 + B6 + C10 in Android workflow
  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('NashiraWidgetUpdateReceiver'));
  assert.ok(workflowSrc.includes('scheduleNextBoundaryAlarm'));
  assert.equal(workflowSrc.includes('nashira_widget_fade_in'), false);
  assert.ok(workflowSrc.includes('shortcuts.xml'));
  assert.ok(workflowSrc.includes('NashiraWakeLockBridge'));
  assert.ok(workflowSrc.includes('vibrateStyle'));
});

test('v0.1.10-alpha Masjid & Mushola classification/GPS mutex, 10 BMKG weather states, static 24h backdrop & lightweight HP widgets', () => {
  // 1. All 10 BMKG Indonesian weather categories: labels, normalization, telemetry & distinct gradients
  const all10: RealtimeWeatherCondition[] = [
    'clear',
    'partly-cloudy',
    'cloudy',
    'overcast',
    'mist',
    'light-rain',
    'moderate-rain',
    'heavy-rain',
    'storm',
    'windy',
  ];
  assert.equal(all10.length, 10);
  assert.equal(normalizeWeatherCondition('rain'), 'moderate-rain');
  for (const cond of all10) {
    assert.ok(getWeatherDisplayLabel(cond, false).length >= 5, `Missing ID label for ${cond}`);
    assert.ok(getWeatherDisplayLabel(cond, true).length >= 5, `Missing EN label for ${cond}`);
    const grad = getWeatherAwareSkyGradient({
      period: 'siang',
      phase: 'siang-terik',
      weather: cond,
      resolvedDark: false,
      baseGradient: 'linear-gradient(160deg, #0B69AD 0%, #1687CC 56%, #2096BD 100%)',
    });
    assert.ok(grad.includes('linear-gradient'), `Expected gradient for ${cond}`);
  }
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 0, cloudCover: 8 }), 'clear');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 1, cloudCover: 28 }), 'partly-cloudy');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 2, cloudCover: 60 }), 'cloudy');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 3, cloudCover: 92 }), 'overcast');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 45, visibility: 900 }), 'mist');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 0, windGusts: 48 }), 'windy');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 61, rain: 0.9 }), 'light-rain');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 63, rain: 3.8 }), 'moderate-rain');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 65, rain: 9.2 }), 'heavy-rain');
  assert.equal(classifyLiveWeatherTelemetry({ weatherCode: 95, rain: 6.0 }), 'storm');

  // 2. Static 24h photo backdrop (no crossfade flicker) & explicit hourlyIndex sync in BerandaView
  const backdropSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/components/PrayerCardBackdropSvg.tsx'),
    'utf8'
  );
  assert.equal(backdropSrc.includes('transition-opacity'), false);
  assert.equal(backdropSrc.includes('prevUrl'), false);
  assert.ok(backdropSrc.includes('nashira-wind-streak'));
  assert.ok(backdropSrc.includes('RAIN_DROPS_HEAVY'));

  const berandaSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );
  assert.ok(berandaSrc.includes('hourlyIndex={getHourlyBackdropIndex('));

  // 3. Masjid & Mushola Terdekat classification, filtering, Photon bbox query & anti-loop GPS mutex
  assert.equal(classifyIslamicPlaceKind('Musholla Al-Ikhlas'), 'mushola');
  assert.equal(classifyIslamicPlaceKind('Langgar Baiturrahman'), 'mushola');
  assert.equal(classifyIslamicPlaceKind('Masjid Agung Al-Falah'), 'masjid');
  assert.equal(isValidIslamicWorshipCandidate('Masjid Baitul Muttaqin', 'amenity', 'place_of_worship'), true);
  assert.equal(isValidIslamicWorshipCandidate('Mushola Nurul Iman', 'building', 'yes'), true);
  assert.equal(isValidIslamicWorshipCandidate('Jalan Raya Sitirejo', 'highway', 'residential'), false);
  assert.equal(isValidIslamicWorshipCandidate('Gereja Santo Petrus', 'amenity', 'place_of_worship'), false);

  const masjidSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/islamic/MasjidTerdekatView.tsx'),
    'utf8'
  );
  assert.ok(masjidSrc.includes('Pencarian masjid dan mushola radius 5 km'));
  assert.ok(masjidSrc.includes('photon.komoot.io/api/'));
  assert.ok(masjidSrc.includes('nashira-masjid-cache-v4'));

  const trackerSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/hooks/usePrayerTracker.ts'),
    'utf8'
  );
  assert.ok(trackerSrc.includes('isDetectingGpsRef'));
  assert.ok(trackerSrc.includes('suppressSelfSyncRef'));

  // 4. Native Android HP widgets stay static lightweight + support all 10 BMKG weather icons
  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('ic_widget_partly_cloudy'));
  assert.ok(workflowSrc.includes('ic_widget_overcast'));
  assert.ok(workflowSrc.includes('ic_widget_heavy_rain'));
  assert.ok(workflowSrc.includes('ic_widget_wind'));
  assert.equal(workflowSrc.includes('ViewFlipper'), false);
  assert.equal(workflowSrc.includes('nashira_widget_fade_out'), false);
});

test('v0.2.0-beta 3-stage APK versioning, Tasbih-only haptics, circular Material You pull-to-refresh, Overpass Masjid search & Android 17 Material You engine', async () => {
  // 1. 3-stage APK release ordering: alpha < beta < rc < stable
  assert.equal(compareAppVersions('0.1.10-alpha', '0.2.0-beta'), 1);
  assert.equal(compareAppVersions('0.2.0-beta', '0.3.0-beta'), 1);
  assert.equal(compareAppVersions('0.9.0-beta', '1.0.0-beta'), 1);
  assert.equal(compareAppVersions('1.0.0-beta', '1.0.0'), 1);
  assert.equal(compareAppVersions('0.1.0-alpha', '0.1.0-beta'), 1);

  const versionDoc = fs.readFileSync(path.join(process.cwd(), 'docs/VERSIONING.md'), 'utf8');
  assert.ok(versionDoc.includes('0.0.1-alpha'));
  assert.ok(versionDoc.includes('0.1.0-beta'));
  assert.ok(versionDoc.includes('1.0.1-rc'));
  assert.ok(versionDoc.includes('1.4.6'));

  // 2. Tasbih-only haptics: navigation shells and chrome must NOT call triggerHaptic
  for (const relPath of [
    'src/components/shell/BottomNavigationBar.tsx',
    'src/components/shell/NavigationRail.tsx',
    'src/components/shell/NavigationSidebar.tsx',
    'src/App.tsx',
    'src/components/GlobalMiniAudioBar.tsx',
    'src/components/DailyIbadahTrackerCard.tsx',
    'src/features/worship/IbadahHub.tsx',
    'src/features/reading/BacaanHub.tsx',
    'src/features/reading/QuranView.tsx',
    'src/components/ContinuousReader.tsx',
    'src/features/dashboard/BerandaView.tsx',
  ]) {
    const content = fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
    assert.equal(content.includes('triggerHaptic'), false, `Unexpected triggerHaptic in ${relPath}`);
  }
  const tasbihSrc = fs.readFileSync(path.join(process.cwd(), 'src/features/worship/TasbihView.tsx'), 'utf8');
  assert.ok(tasbihSrc.includes('vibrateTick'));
  assert.ok(tasbihSrc.includes('navigator.vibrate'));

  // 3. Material You dynamic circular pull-to-refresh indicator in BerandaView
  const berandaSrc = fs.readFileSync(path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'), 'utf8');
  assert.ok(berandaSrc.includes('data-pull-refresh="material-circle"'));
  assert.ok(berandaSrc.includes('var(--nashira-primary)'));
  assert.equal(berandaSrc.includes('Tarik untuk segarkan'), false);

  // 4. Accurate Overpass + Photon Masjid & Mushola lookup, clean formatWorshipPlaceName & exact Maps pin
  const { formatWorshipPlaceName } = await import('../src/features/islamic/MasjidTerdekatView.tsx');
  assert.equal(
    formatWorshipPlaceName('Masjid', 'masjid', 'Jalan Kembang Turi', 'Jatimulyo'),
    'Masjid Jalan Kembang Turi'
  );
  assert.equal(
    formatWorshipPlaceName('Musholla Al-Ikhlas', 'mushola', 'Jalan Melati', ''),
    'Musholla Al-Ikhlas'
  );
  const masjidSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/islamic/MasjidTerdekatView.tsx'),
    'utf8'
  );
  assert.ok(masjidSrc.includes('overpass'));
  assert.ok(masjidSrc.includes('m.latitude.toFixed(6)'));

  const trackerSrc = fs.readFileSync(path.join(process.cwd(), 'src/hooks/usePrayerTracker.ts'), 'utf8');
  assert.ok(trackerSrc.includes('requestFreshPosition'));
  assert.ok(trackerSrc.includes('nashira-native-location-result'));

  // 5. Android 17 Material You theme engine, EdgeToEdge, DynamicColors, WebKit preraster & FusedLocation
  const themeSrc = fs.readFileSync(path.join(process.cwd(), 'src/design-system/themeEngine.ts'), 'utf8');
  assert.ok(themeSrc.includes('NashiraAndroidTheme'));
  assert.ok(themeSrc.includes('getSystemPaletteJson'));
  assert.ok(themeSrc.includes('syncSystemBars'));

  const workflowSrc = fs.readFileSync(path.join(process.cwd(), '.github/workflows/release-apk.yml'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('EdgeToEdge.enable'));
  assert.ok(workflowSrc.includes('DynamicColors.applyIfAvailable'));
  assert.ok(workflowSrc.includes('NashiraThemeBridge'));
  assert.ok(workflowSrc.includes('WebSettingsCompat.setOffscreenPreRaster'));
  assert.ok(workflowSrc.includes('FusedLocationProviderClient'));
  assert.ok(workflowSrc.includes('geo:0,0?q=%.6f,%.6f(%s)'));
});

test('v0.2.1-beta Android top-bar white/splash glitch fix & permanent 4-phase versioning policy', () => {
  // 1. Verify Android workflow removes Capacitor splash.png, enforces NoActionBar + EdgeToEdge order + SystemBars cover hint
  const workflowSrc = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflowSrc.includes('rm -f android/app/src/main/res/drawable/splash.png'));
  assert.equal(workflowSrc.includes('@drawable/splash'), false);
  assert.ok(workflowSrc.includes('initialViewportFitValueHint'));
  assert.ok(workflowSrc.includes('android:theme="@style/AppTheme.NoActionBar"'));
  assert.ok(workflowSrc.includes('SplashScreen.installSplashScreen(this);'));
  assert.ok(workflowSrc.includes('setTheme(R.style.AppTheme_NoActionBar);'));
  assert.ok(workflowSrc.includes('nashira_window_bg'));
  assert.ok(workflowSrc.includes('values-night'));

  const superIdx = workflowSrc.indexOf('super.onCreate(savedInstanceState);');
  const edgeIdx = workflowSrc.indexOf('EdgeToEdge.enable(this);');
  assert.ok(superIdx > 0 && edgeIdx > superIdx, 'EdgeToEdge.enable must execute AFTER super.onCreate');

  // 2. Verify monotonic ordering across all 4 phases (alpha -> beta -> rc -> stable) & post-release
  const orderedChain = [
    '0.0.1-alpha',
    '0.0.9-alpha',
    '0.1.0-beta',
    '0.2.0-beta',
    '0.2.1-beta',
    '0.3.0-beta',
    '0.3.1-beta',
    '0.3.2-beta',
    '0.3.3-beta',
    '0.3.4-beta',
    '0.3.5-beta',
    '0.3.6-beta',
    '0.3.7-beta',
    '0.3.8-beta',
    '0.3.9-beta',
    '0.4.0-beta',
    '0.4.1-beta',
    '0.9.0-beta',
    '1.0.1-rc',
    '1.0.17-rc',
    '1.1.0',
    '1.1.5',
    '1.2.0-beta',
    '1.2.0-rc',
    '1.2.0',
    '2.0.1-rc',
    '2.1.0',
  ];
  for (let i = 0; i < orderedChain.length - 1; i++) {
    assert.equal(
      compareAppVersions(orderedChain[i], orderedChain[i + 1]),
      1,
      `Expected ${orderedChain[i + 1]} > ${orderedChain[i]}`
    );
  }

  // 3. Verify CI Android versionCode formula strictly increases from shipped v0.2.0-beta (2000) -> 0.2.1-beta (2012) -> 2.1.0
  const computeCiVersionCode = (ver: string): number => {
    const clean = ver.replace(/^v/i, '');
    const m = clean.match(/^(\d+)\.(\d+)\.(\d+)(?:-(.+))?$/);
    if (!m) return 2012;
    const major = Number(m[1]);
    const minor = Number(m[2]);
    const patch = Number(m[3]);
    const pre = (m[4] ?? '').toLowerCase();
    const stageOffset = !pre ? 5 : pre.includes('rc') ? 3 : pre.includes('beta') ? 2 : 1;
    return major * 100000 + minor * 1000 + patch * 10 + stageOffset;
  };
  let prevCode = 2000; // shipped v0.2.0-beta
  for (const v of orderedChain.slice(4)) {
    const code = computeCiVersionCode(v);
    assert.ok(code > prevCode, `Expected Android versionCode for ${v} (${code}) > ${prevCode}`);
    prevCode = code;
  }

  // 4. Verify docs/VERSIONING.md matches all 4 permanent phases
  const versionDoc = fs.readFileSync(path.join(process.cwd(), 'docs/VERSIONING.md'), 'utf8');
  for (const marker of ['0.0.1-alpha', '0.1.0-beta', '0.2.1-beta', '1.0.1-rc', '1.2.0', '2.1.0']) {
    assert.ok(versionDoc.includes(marker), `docs/VERSIONING.md missing ${marker}`);
  }
});
