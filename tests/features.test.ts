import assert from 'node:assert/strict';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { APP_LANGUAGES } from '../src/data/languages.ts';
import { APP_I18N, useAppStrings } from '../src/data/i18n.ts';
import {
  BUILTIN_SHALAWAT_LIST,
  SHALAWAT_CATEGORIES,
  buildShalawatFromDraft,
  parseShalawatImportText,
} from '../src/data/shalawatData.ts';
import { PALETTE_LIST } from '../src/design-system/tokens.ts';
import {
  compareAppVersions,
  formatBytesMb,
  formatTransferSpeed,
  selectLatestReleaseFromList,
} from '../src/services/apkUpdateService.ts';
import {
  NotificationCenterModal,
  filterArchivedNotifications,
  filterClearedNotifications,
  mergeArchivedNotificationIds,
  mergeClearedNotificationIds,
  removeArchivedNotificationId,
  type NotificationFeedItem,
} from '../src/components/NotificationCenterModal.tsx';
import {
  PRAYER_ATMOSPHERE,
  adzanChannelIdForTone,
  adzanRawSoundForTone,
  resolveCurrentAtmospherePrayer,
} from '../src/services/prayerNotificationService.ts';
import {
  ADZAN_TONE_OPTIONS,
  DEFAULT_REMINDER_SETTINGS,
  calculateKemenagPrayerSchedule,
  formatLocalizedCountdown,
} from '../src/services/prayerTimesService.ts';
import {
  QARI_OPTIONS,
  estimateTrackDurationMs,
  getReadingSectionCategory,
  resolveMurottalAudioQueue,
  resolveMurottalAudioUrl,
  resolveMurottalTrackQueue,
  resolveValidQariId,
  splitKaraokeWords,
} from '../src/services/recitationPlayer.ts';

test('APP_I18N covers all 12 official languages with complete UI sections', () => {
  assert.equal(APP_LANGUAGES.length, 12);

  for (const lang of APP_LANGUAGES) {
    const strings = useAppStrings(lang.code);
    assert.ok(APP_I18N[lang.code], `Missing APP_I18N entry for ${lang.code}`);
    assert.ok(strings.nav.beranda.length > 0);
    assert.ok(strings.nav.jadwal.length > 0);
    assert.ok(strings.nav.bacaan.length > 0);
    assert.ok(strings.nav.petugas.length > 0);
    assert.ok(strings.nav.settings.length > 0);
    assert.ok(strings.beranda.heroDesc.length > 20);
    assert.ok(strings.beranda.cardShalawatDesc(14).includes('14'));
    assert.ok(strings.bacaan.bookmarksBtn(3).includes('3'));
    assert.ok(strings.shalawat.versesCount(2).includes('2'));
    assert.ok(strings.settings.aboutFeatures.length >= 6 && strings.settings.aboutFeatures.length <= 7);
    assert.ok(strings.notifications.title.length > 0);
    assert.ok(strings.notifications.unreadCount(4).includes('4'));
    assert.ok(strings.apkUpdate.rowTitle.length > 0);
    assert.ok(strings.apkUpdate.checkBtn.length > 0);
  }
});

test('BUILTIN_SHALAWAT_LIST provides at least 14 complete shalawat with Arabic, Latin, and Indonesian translations', () => {
  assert.ok(
    BUILTIN_SHALAWAT_LIST.length >= 14,
    `Expected >= 14 built-in shalawat, got ${BUILTIN_SHALAWAT_LIST.length}`
  );

  const validCats = new Set(SHALAWAT_CATEGORIES.filter((c) => c !== 'Semua'));

  for (const item of BUILTIN_SHALAWAT_LIST) {
    assert.ok(item.id.startsWith('shl_'));
    assert.match(item.numberLabel, /^\d{2}$/);
    assert.ok(item.title.trim().length >= 5);
    assert.ok(item.altName.trim().length >= 4);
    assert.ok(/[\u0600-\u06FF]/.test(item.arabicSnippet), `Missing Arabic snippet for ${item.id}`);
    assert.ok(item.virtueSummary.trim().length >= 15);
    assert.ok(item.categories.length >= 1);
    for (const cat of item.categories) {
      assert.ok(validCats.has(cat), `Unexpected category ${cat}`);
    }
    assert.ok(item.verses.length >= 1, `Expected >= 1 verse in ${item.id}`);
    for (const verse of item.verses) {
      assert.ok(/[\u0600-\u06FF]/.test(verse.arabic), `Missing Arabic text in ${verse.id}`);
      assert.ok(verse.latin.trim().length >= 10, `Missing Latin text in ${verse.id}`);
      assert.ok(verse.translation.trim().length >= 10, `Missing translation in ${verse.id}`);
    }
  }
});

test('Shalawat draft builder and JSON/pipe-text importer parse valid custom entries', () => {
  const custom = buildShalawatFromDraft({
    title: 'Shalawat Uji Komunitas',
    altName: 'Kustom RT 17',
    arabicText: 'اَللّٰهُمَّ صَلِّ عَلٰى سَيِّدِنَا مُحَمَّدٍ',
    latinText: 'Allaahumma shalli ‘alaa sayyidinaa Muhammad',
    translationText: 'Ya Allah limpahkanlah shalawat atas Nabi Muhammad.',
    virtueSummary: 'Bacaan tambahan majelis.',
    recommendedCount: '3×',
    categories: ['Tahlil'],
    existingCount: 14,
  });

  assert.equal(custom.numberLabel, '15');
  assert.equal(custom.isCustom, true);
  assert.equal(custom.verses.length, 1);

  const jsonImported = parseShalawatImportText(
    JSON.stringify([
      {
        title: 'Shalawat Ekspor',
        arabic: 'صَلَّى اللّٰهُ عَلٰى مُحَمَّدٍ',
        latin: 'Shallallaahu ‘alaa Muhammad',
        translation: 'Semoga shalawat tercurah atas Nabi Muhammad.',
      },
    ]),
    14
  );
  assert.equal(jsonImported.length, 1);
  assert.equal(jsonImported[0].title, 'Shalawat Ekspor');
  assert.equal(jsonImported[0].numberLabel, '15');

  const pipeImported = parseShalawatImportText(
    'Shalawat Busyro Test | اَللّٰهُمَّ صَلِّ | Allaahumma shalli | Ya Allah bershalawatlah',
    15
  );
  assert.equal(pipeImported.length, 1);
  assert.equal(pipeImported[0].numberLabel, '16');
  assert.equal(pipeImported[0].verses[0].latin, 'Allaahumma shalli');
});

test('Recitation audio mapper, karaoke tokenizer, and Scroll-Spy categories behave deterministically', () => {
  assert.equal(
    resolveMurottalAudioUrl('yasin', 1, 'yasin_001'),
    'https://everyayah.com/data/Alafasy_128kbps/036001.mp3'
  );
  assert.equal(
    resolveMurottalAudioUrl('yasin', 83, 'yasin_083'),
    'https://everyayah.com/data/Alafasy_128kbps/036083.mp3'
  );
  assert.equal(
    resolveMurottalAudioUrl('tahlil', 3, 'tahlil_003_kursi'),
    'https://everyayah.com/data/Alafasy_128kbps/002001.mp3'
  );
  assert.equal(
    resolveMurottalAudioUrl('mc', 1, 'mc_001', 'ar.husary'),
    'https://everyayah.com/data/Husary_128kbps/001001.mp3'
  );

  assert.ok(getReadingSectionCategory('yasin', 1).includes('1–12'));
  assert.ok(getReadingSectionCategory('yasin', 20).includes('13–32'));
  assert.ok(getReadingSectionCategory('yasin', 83).includes('69–83'));
  assert.ok(getReadingSectionCategory('tahlil', 7).includes('Istighfar'));
  assert.equal(getReadingSectionCategory('shalawat', 1, 'Bait Inti'), 'Bait Inti');

  const arabicWords = splitKaraokeWords('بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ');
  assert.equal(arabicWords.length, 4);

  const duration = estimateTrackDurationMs(
    {
      id: 'x',
      sequence: 1,
      title: 'Test',
      arabic: 'بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ',
      latin: 'Bismillaahir rahmaanir rahiim',
      lang: 'ar-SA',
    },
    1
  );
  assert.ok(duration >= 2800);
});

test('0.0.6-beta defaults: 9 Material You palettes, Adzan ON / Sound & Vibrate OFF, and APK updater helpers', () => {
  assert.equal(PALETTE_LIST.length, 9);
  assert.equal(PALETTE_LIST[0].id, 'nashira-green');

  assert.equal(DEFAULT_REMINDER_SETTINGS.masterEnabled, true);
  assert.equal(DEFAULT_REMINDER_SETTINGS.adzanEnabled, true);
  assert.equal(DEFAULT_REMINDER_SETTINGS.adzanTone, 'makkah');
  assert.equal(DEFAULT_REMINDER_SETTINGS.soundEnabled, false);
  assert.equal(DEFAULT_REMINDER_SETTINGS.vibrateEnabled, false);
  assert.equal(ADZAN_TONE_OPTIONS.length, 3);

  assert.equal(compareAppVersions('0.0.6-beta', 'v0.0.7-beta'), 1);
  assert.equal(compareAppVersions('0.0.6-beta', '0.0.6'), 1);
  assert.equal(compareAppVersions('0.0.6-beta', 'v0.0.6-beta'), 0);
  assert.equal(compareAppVersions('0.0.6-beta', '0.0.5-beta'), -1);

  assert.equal(formatBytesMb(5 * 1024 * 1024), '5.0 MB');
  assert.equal(formatBytesMb(512 * 1024), '0.5 MB');
  assert.equal(formatBytesMb(64 * 1024), '64 KB');
  assert.equal(formatTransferSpeed(1.5 * 1024 * 1024), '1.5 MB/s');
  assert.equal(formatTransferSpeed(420 * 1024), '420 KB/s');
});

test('0.0.7-beta features: localized countdown, atmospheric prayer scenes, and real notification clear persistence', () => {
  // Localized countdown EN vs ID
  const remainingMs = (7 * 3600 + 17 * 60 + 16) * 1000;
  const enStrings = useAppStrings('EN');
  const idStrings = useAppStrings('ID');
  assert.equal(
    formatLocalizedCountdown(remainingMs, {
      hourUnit: enStrings.beranda.unitHourShort,
      minUnit: enStrings.beranda.unitMinShort,
      secUnit: enStrings.beranda.unitSecShort,
      suffix: enStrings.beranda.prayerCountdownSuffix,
    }),
    '7 h 17 m 16 s left'
  );
  assert.equal(
    formatLocalizedCountdown(remainingMs, {
      hourUnit: idStrings.beranda.unitHourShort,
      minUnit: idStrings.beranda.unitMinShort,
      secUnit: idStrings.beranda.unitSecShort,
      suffix: idStrings.beranda.prayerCountdownSuffix,
    }),
    '7 j 17 m 16 d lagi'
  );

  // All 5 atmospheric prayer notification configs & real-time slot resolution
  const schedule = calculateKemenagPrayerSchedule(
    { latitude: -6.2088, longitude: 106.8456 },
    'WIB',
    new Date('2026-12-02T05:00:00Z') // 12:00 WIB -> Dzuhur period
  );
  assert.equal(schedule.slots.length, 5);
  assert.equal(resolveCurrentAtmospherePrayer(schedule, new Date('2026-12-02T05:30:00Z').getTime()), 'dzuhur');
  assert.equal(resolveCurrentAtmospherePrayer(schedule, new Date('2026-12-02T14:00:00Z').getTime()), 'isya');

  for (const key of ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'] as const) {
    const info = PRAYER_ATMOSPHERE[key];
    assert.equal(info.sceneUrl, `/notif-scenes/${key}.png`);
    assert.ok(info.headline.length > 10);
    assert.ok(info.reflection.length > 15);
  }

  // Notification Center persistent clear helpers
  const sampleFeed: NotificationFeedItem[] = [
    {
      id: 'notif-1',
      category: 'prayer',
      title: 'Isya berjamaah',
      subtitle: 'Hati yang lelah seharian akan kembali segar.',
      meta: 'Pengingat Sholat',
      timestampLabel: '19:12 WIB',
      actionType: 'prayer-modal',
    },
    {
      id: 'notif-2',
      category: 'event',
      title: 'Tahlil Malam Jumat',
      subtitle: 'Rumah Bapak Ahmad',
      meta: 'Jadwal Tahlil',
      timestampLabel: '19.30 WIB',
      actionType: 'jadwal-tab',
    },
  ];
  const clearedIds = mergeClearedNotificationIds([], sampleFeed);
  assert.deepEqual(clearedIds, ['notif-1', 'notif-2']);
  assert.equal(filterClearedNotifications(sampleFeed, clearedIds).length, 0);

  // Newly arriving notification ID remains visible even after earlier clear
  const withNewArrival: NotificationFeedItem[] = [
    ...sampleFeed,
    {
      id: 'notif-3-new',
      category: 'update',
      title: 'Update Baru',
      subtitle: 'Tersedia rilis baru',
      meta: 'Update',
      timestampLabel: 'Baru saja',
      actionType: 'apk-update',
    },
  ];
  const visible = filterClearedNotifications(withNewArrival, clearedIds);
  assert.equal(visible.length, 1);
  assert.equal(visible[0].id, 'notif-3-new');

  // Verify swipe-left archive & restore state helpers
  assert.equal(typeof NotificationCenterModal, 'function');
  const archivedIds = mergeArchivedNotificationIds([], [withNewArrival[0]]);
  assert.equal(
    filterArchivedNotifications(withNewArrival, archivedIds, 'exclude-archived').length,
    2
  );
  assert.equal(
    filterArchivedNotifications(withNewArrival, archivedIds, 'only-archived')[0].id,
    'notif-1'
  );
  const restored = removeArchivedNotificationId(archivedIds, 'notif-1');
  assert.equal(restored.length, 0);
});

test('0.0.8-beta to 0.3.6-beta features: Qari matching 128kbps, multi-ayah queues, Adzan channels, beta/alpha APK selector & version bump', () => {
  assert.equal(NASHIRA_VERSION, '0.3.6-beta');
  assert.equal(QARI_OPTIONS.length, 12);
  assert.equal(resolveValidQariId('ar.minshawi'), 'ar.minshawi');
  assert.equal(resolveValidQariId('ar.hudhaify'), 'ar.hudhaify');
  assert.equal(resolveValidQariId('invalid-id'), 'ar.alafasy');

  // Verify Tahlil & Yasin resolve cleanly with distinct EveryAyah 128kbps primary + Islamic Network fallback per Qari
  const husaryQueue = resolveMurottalTrackQueue('tahlil', 3, 'tahlil_003', 'ar.husary');
  assert.equal(husaryQueue.length, 7);
  assert.equal(
    husaryQueue[6].primaryUrl,
    'https://everyayah.com/data/Husary_128kbps/002255.mp3'
  );
  assert.equal(
    husaryQueue[6].fallbackUrl,
    'https://cdn.islamic.network/quran/audio/128/ar.husary/262.mp3'
  );

  assert.equal(resolveMurottalAudioQueue('tahlil', 1, 'tahlil_001', 'ar.alafasy').length, 7);
  assert.equal(resolveMurottalAudioQueue('tahlil', 2, 'tahlil_002', 'ar.husary').length, 15);
  assert.equal(resolveMurottalAudioQueue('tahlil', 3, 'tahlil_003', 'ar.minshawi').length, 7);
  assert.equal(resolveMurottalAudioQueue('tahlil', 4, 'tahlil_004', 'ar.mahermuaiqly').length, 3);

  // Verify every Qari uses a unique EveryAyah folder
  const qariFolders = new Set(QARI_OPTIONS.map((q) => q.everyAyahFolder));
  assert.equal(qariFolders.size, QARI_OPTIONS.length);

  // Verify native Android Adzan notification channels, local MP3 assets, and raw sound names
  assert.equal(adzanChannelIdForTone('makkah'), 'nashira_adzan_makkah');
  assert.equal(adzanChannelIdForTone('madinah'), 'nashira_adzan_madinah');
  assert.equal(adzanChannelIdForTone('mishary'), 'nashira_adzan_mishary');
  assert.equal(adzanRawSoundForTone('mishary'), 'adzan_mishary.mp3');

  // Every Adzan tone option must carry a distinct primary URL, localAudioUrl, and fallback mirrors
  const seenPrimary = new Set<string>();
  for (const tone of ADZAN_TONE_OPTIONS) {
    assert.ok(tone.audioUrl.startsWith('https://'));
    assert.ok(tone.localAudioUrl?.startsWith('/audio/adzan_'));
    assert.ok(!seenPrimary.has(tone.audioUrl), `Duplicate primary Adzan URL on ${tone.id}`);
    seenPrimary.add(tone.audioUrl);
    assert.ok((tone.fallbackAudioUrls?.length ?? 0) >= 1, `Missing fallback URLs on ${tone.id}`);
  }

  // Verify prerelease -beta GitHub releases with APK assets are selected properly
  assert.equal(compareAppVersions('0.0.9-beta', 'v0.0.10-beta'), 1);
  const picked = selectLatestReleaseFromList([
    {
      tag_name: 'v0.0.9-beta',
      prerelease: true,
      draft: false,
      assets: [{ name: 'nashira-0.0.9-beta.apk', browser_download_url: 'https://example.com/009.apk', size: 100 }],
    },
    {
      tag_name: 'v0.0.10-beta',
      prerelease: true,
      draft: false,
      assets: [{ name: 'nashira-0.0.10-beta.apk', browser_download_url: 'https://example.com/010.apk', size: 200 }],
    },
    {
      tag_name: 'v0.0.11-beta',
      prerelease: true,
      draft: true,
      assets: [{ name: 'nashira-0.0.11-beta.apk', browser_download_url: 'https://example.com/011.apk', size: 300 }],
    },
  ]);
  assert.ok(picked);
  assert.equal(picked.tagName, 'v0.0.10-beta');
  assert.equal(picked.apkDownloadUrl, 'https://example.com/010.apk');
});
