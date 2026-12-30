import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import { APP_LANGUAGES } from '../src/data/languages';
import { getLocaleExt } from '../src/data/localeExtensions';
import {
  buildDailyInsightShareText,
  resolveDailyInsight,
} from '../src/data/dailyInsights';
import { SEED_PRAYERS } from '../src/data/seedPrayers';
import {
  buildPrayerTemplate,
  detectDeceasedHonorific,
  extractDeceasedNameFromPrayer,
  isDeveloperPrayerAccount,
  mergePrayersWithSeeds,
} from '../src/services/prayerRoomUtils';

function walkSrc(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkSrc(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

test('v1.0.16-rc historical docs & active v1.0.17-rc metadata, versionCode 100173, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.11');
  assert.equal(compareAppVersions('1.0.15-rc', 'v1.4.11'), 1);

  const pkg = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'package.json'), 'utf8'));
  assert.equal(pkg.version, '1.4.11');

  const versionJson = JSON.parse(
    fs.readFileSync(path.join(process.cwd(), 'public/version.json'), 'utf8')
  );
  assert.equal(versionJson.version, '1.4.11');
  assert.equal(versionJson.versionCode, 104115);
  assert.equal(versionJson.tagName, 'v1.4.11');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.11/nashira-v1.4.11.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.11'));

  const workflow = fs.readFileSync(
    path.join(process.cwd(), '.github/workflows/release-apk.yml'),
    'utf8'
  ) + fs.readFileSync(path.join(process.cwd(), 'scripts/prepare-android.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/configure-signing.py'), 'utf8') + fs.readFileSync(path.join(process.cwd(), 'scripts/release-notes.py'), 'utf8');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const readme = fs.readFileSync(path.join(process.cwd(), 'README.md'), 'utf8');
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = fs.readFileSync(path.join(process.cwd(), 'CHANGELOG.md'), 'utf8');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.16-rc]'));
});

test('v1.0.16-rc global audit: zero native <select>, zero "Minta Doa", zero Sparkles in src/', () => {
  const files = walkSrc(path.join(process.cwd(), 'src'));
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(/<select\b/.test(content), false, `Found native <select> in ${file}`);
    assert.equal(/Minta Doa/.test(content), false, `Found "Minta Doa" in ${file}`);
    assert.equal(/\bSparkles\b/.test(content), false, `Found Sparkles in ${file}`);
  }
});

test('v1.0.16-rc localeExtensions covers all 12 active languages including regional languages', () => {
  assert.equal(APP_LANGUAGES.length, 12);
  for (const lang of APP_LANGUAGES) {
    const ext = getLocaleExt(lang.code);
    assert.ok(ext.header.qiblaTitle.length > 0, `${lang.code} missing qiblaTitle`);
    assert.ok(ext.homeCards.titipDoaTitle.length > 0, `${lang.code} missing titipDoaTitle`);
    assert.ok(ext.homeCards.dailyInsightTitle.length > 0, `${lang.code} missing dailyInsightTitle`);
    assert.ok(ext.quran.tabJuzAmma.length > 0, `${lang.code} missing tabJuzAmma`);
    assert.ok(ext.prayerRoom.quotaExhaustedBtn.length > 0, `${lang.code} missing quotaExhaustedBtn`);
    assert.ok(ext.calendar.todayBtn.length > 0, `${lang.code} missing todayBtn`);
  }
});

test('v1.0.16-rc dailyInsights returns valid quotes, share text, and Friday special day priority', () => {
  const friday = new Date(2026, 11, 18, 9, 0, 0); // Friday, Dec 18, 2026
  const insight = resolveDailyInsight(friday);
  assert.ok(insight.entry.textId.length > 10);
  assert.ok(insight.entry.source.length > 3);
  assert.ok(insight.isSpecialDay);

  const share = buildDailyInsightShareText(insight, 'ID');
  assert.ok(share.includes(insight.entry.source));
  assert.ok(share.includes('NASHIRA'));
});

test('v1.0.16-rc seedPrayers has 15 entries and merges on one latest-first timeline', () => {
  assert.ok(SEED_PRAYERS.length >= 15);
  const realPrayer = {
    ...SEED_PRAYERS[0],
    id: 'real_doc_1',
    isSeed: false,
    content: 'Doa asli dari pengguna nyata.',
  };
  const merged = mergePrayersWithSeeds([realPrayer], SEED_PRAYERS);
  assert.ok(merged.some((p) => p.id === 'real_doc_1'));
  assert.ok(merged.length >= 16);
  for (let i = 1; i < merged.length; i += 1) {
    assert.ok(merged[i - 1].createdAtMs >= merged[i].createdAtMs);
  }
});

test('v1.0.16-rc Titip Doa bin/binti detection, deceased pill extraction & developer whitelist', () => {
  assert.equal(detectDeceasedHonorific('Winarsih binti Wagimun Ali'), 'Almarhumah');
  assert.equal(detectDeceasedHonorific('Ahmad Fauzi bin Abdullah'), 'Almarhum');

  const tmplFemale = buildPrayerTemplate('al-fatihah', 'ID', 'Winarsih binti Wagimun Ali');
  assert.ok(tmplFemale.includes('Almarhumah'));
  assert.equal(tmplFemale.includes('Almarhum/Almarhumah'), false);

  const extracted = extractDeceasedNameFromPrayer({
    category: 'al-fatihah',
    deceasedName: 'Almarhumah Winarsih binti Wagimun Ali',
    content: 'Mohon doa Al-Fatihah',
  });
  assert.equal(extracted, 'Almarhumah Winarsih binti Wagimun Ali');

  assert.equal(
    isDeveloperPrayerAccount({ username: '@itsmefsw', emailVerified: false }),
    true
  );
  assert.equal(
    isDeveloperPrayerAccount({ email: 'fsurya1992@gmail.com', emailVerified: true }),
    true
  );
  assert.equal(
    isDeveloperPrayerAccount({ username: '@jamaahlain', email: 'user@example.com', emailVerified: true }),
    false
  );
});

test('v1.0.16-rc QuranView Portal settings, 9 featured surahs (no Yasin), Juz Amma pill & CleanSelectDropdown', () => {
  const quranSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/reading/QuranView.tsx'),
    'utf8'
  );
  assert.ok(quranSrc.includes('createPortal'));
  assert.ok(quranSrc.includes('z-[60]'));
  assert.ok(quranSrc.includes('data-quran-featured-carousel="true"'));
  assert.ok(quranSrc.includes('CleanSelectDropdown'));
  assert.equal(quranSrc.includes("name: 'Yasin'"), false);
  const quranHelpersSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/reading/quranViewHelpers.tsx'),
    'utf8'
  );
  for (const num of [18, 55, 56, 67, 44, 31, 12, 19, 94]) {
    assert.ok(quranHelpersSrc.includes(`nomor: ${num}`), `Missing featured surah ${num}`);
  }
  assert.equal(quranSrc.includes('Juz Amma (Juz 30)'), false);
});

test('v1.0.16-rc Beranda top-right 3-icon capsule without divider, stacked Titip Doa & icon-only insight share', () => {
  const appSrc = fs.readFileSync(path.join(process.cwd(), 'src/App.tsx'), 'utf8');
  const homeBarStart = appSrc.indexOf('const topBarActions = isHomeTopBar ?');
  const quranBarStart = appSrc.indexOf(': isQuranDirectoryTopBar ?');
  const homeBarBlock = appSrc.slice(homeBarStart, quranBarStart);
  assert.ok(homeBarBlock.includes('<Compass'));
  assert.ok(homeBarBlock.includes('<Bell'));
  assert.equal(homeBarBlock.includes('<HeaderPillDivider'), false);

  const berandaSrc = fs.readFileSync(
    path.join(process.cwd(), 'src/features/dashboard/BerandaView.tsx'),
    'utf8'
  );
  assert.ok(berandaSrc.includes('data-home-section="titip-doa"'));
  assert.ok(berandaSrc.includes('data-home-section="daily-insight"'));
  assert.ok(berandaSrc.includes('data-insight-share-btn="icon-only"'));
  assert.equal(berandaSrc.includes('Doa lain'), false);
});
