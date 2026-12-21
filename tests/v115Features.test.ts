import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import {
  DAILY_INSIGHT_BRAND_PILL,
  buildDailyInsightShareText,
  resolveDailyInsightThemeLabel,
  type ResolvedDailyInsight,
} from '../src/data/dailyInsights';

function readText(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.1.5 release metadata, versionCode 101055, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.1.5');
  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.1.5');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
  };
  assert.equal(versionJson.version, '1.1.5');
  assert.equal(versionJson.versionCode, 101055);
  assert.equal(versionJson.tagName, 'v1.1.5');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.1.5/nashira-v1.1.5.apk'));

  const workflow = readText('.github/workflows/release-apk.yml');
  assert.ok(workflow.includes('"1.1.5": 101055'));

  const readme = readText('README.md');
  assert.ok(readme.includes('Version-1.1.5'));
  assert.ok(readme.includes('Nashira Daily'));
  assert.ok(readme.includes('Personalisasi Profil'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('## [1.1.5]'));
});

test('v1.1.5 removes duplicate Qibla button from prayer clock card and uses Nashira Daily + dynamic quote themes', () => {
  const beranda = readText('src/features/dashboard/BerandaView.tsx');
  assert.equal(
    beranda.includes('onOpenQibla='),
    false,
    'Clean-hero PrayerCountdownTicker must not render duplicate Qibla compass shortcut'
  );
  assert.ok(beranda.includes('DAILY_INSIGHT_BRAND_PILL'));
  assert.ok(beranda.includes('resolveDailyInsightThemeLabel(dailyInsight, language)'));
  assert.ok(beranda.includes('data-insight-brand-pill="true"'));

  const studio = readText('src/components/InsightShareStudioModal.tsx');
  assert.ok(studio.includes('DAILY_INSIGHT_BRAND_PILL'));
  assert.ok(studio.includes('resolveDailyInsightThemeLabel(insight, language)'));
  assert.ok(studio.includes('footerSubtitle'));

  assert.equal(DAILY_INSIGHT_BRAND_PILL, 'Nashira Daily');

  const hadithInsight: ResolvedDailyInsight = {
    entry: {
      id: 't-hr',
      textId: 'Barangsiapa memudahkan urusan saudaranya.',
      textEn: 'Whoever eases a brother’s hardship.',
      source: 'HR. Muslim No. 2699',
      category: 'general',
      tagId: 'Insight Islami Harian',
      tagEn: 'Daily Islamic Insight',
    },
    dayOfYear: 1,
    dateKey: '2026-12-22',
    specialBadgeId: 'Insight Islami Harian',
    specialBadgeEn: 'Daily Islamic Insight',
    isSpecialDay: false,
  };
  assert.equal(resolveDailyInsightThemeLabel(hadithInsight, 'ID'), 'Hadits Pilihan');
  assert.equal(resolveDailyInsightThemeLabel(hadithInsight, 'EN'), 'Selected Hadith');
  assert.ok(buildDailyInsightShareText(hadithInsight, 'ID').startsWith('Nashira Daily · Hadits Pilihan'));

  const quranInsight: ResolvedDailyInsight = {
    ...hadithInsight,
    entry: { ...hadithInsight.entry, id: 't-qs', source: 'QS. Al-Insyirah: 5–6' },
  };
  assert.equal(resolveDailyInsightThemeLabel(quranInsight, 'ID'), 'Ayat Hari Ini');
  assert.equal(resolveDailyInsightThemeLabel(quranInsight, 'EN'), 'Verse of the Day');

  const ulamaInsight: ResolvedDailyInsight = {
    ...hadithInsight,
    entry: {
      ...hadithInsight.entry,
      id: 't-ulama',
      source: 'Imam Al-Ghazali · Ihya Ulumuddin',
      tagId: 'Hikmah Ulama',
      tagEn: 'Scholarly Wisdom',
    },
    specialBadgeId: 'Hikmah Ulama',
    specialBadgeEn: 'Scholarly Wisdom',
  };
  assert.equal(resolveDailyInsightThemeLabel(ulamaInsight, 'ID'), 'Hikmah Ulama');

  const mondayInsight: ResolvedDailyInsight = {
    ...hadithInsight,
    entry: {
      ...hadithInsight.entry,
      id: 't-mon',
      category: 'senin',
      tagId: 'Mutiara Senin',
      tagEn: 'Monday Wisdom',
    },
    specialBadgeId: 'Mutiara Senin',
    specialBadgeEn: 'Monday Wisdom',
    isSpecialDay: true,
  };
  assert.equal(resolveDailyInsightThemeLabel(mondayInsight, 'ID'), 'Mutiara Senin');
  assert.equal(resolveDailyInsightThemeLabel(mondayInsight, 'EN'), 'Monday Wisdom');
});

test('v1.1.5 replaces Manage Profile hero card with Personalisasi Profil, adds theme-adaptive UsernamePill & brand-pattern mask', () => {
  const manageProfile = readText('src/features/settings/ProfileSubViews.tsx');
  assert.ok(manageProfile.includes('data-profile-personalize-card="true"'));
  assert.ok(manageProfile.includes('Personalisasi Profil'));
  assert.ok(manageProfile.includes('data-profile-photo-icon-btn="true"'));
  assert.ok(manageProfile.includes('Pilih Bingkai'));
  assert.ok(manageProfile.includes('id="mp-avatar-frames"'));
  assert.ok(manageProfile.includes('<UsernamePill'));
  assert.equal(
    manageProfile.includes('DynamicProfileHeroBackdrop'),
    false,
    'Manage Profile must replace the hero card backdrop with Personalisasi Profil'
  );

  const usernamePill = readText('src/components/profile/UsernamePill.tsx');
  assert.ok(usernamePill.includes('data-username-pill="true"'));
  assert.ok(usernamePill.includes('var(--nashira-primary-container)'));
  assert.ok(usernamePill.includes('var(--nashira-on-primary-container)'));

  const lainnya = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('<UsernamePill'));

  const prayerRoom = readText('src/features/community/PrayerRoomView.tsx');
  assert.ok(prayerRoom.includes('<UsernamePill'));

  const backdrop = readText('src/components/profile/DynamicProfileHeroBackdrop.tsx');
  assert.ok(backdrop.includes('data-brand-pattern-theme-adaptive="true"'));
  assert.ok(backdrop.includes('data-brand-pattern-mask="true"'));
  assert.ok(backdrop.includes('maskImage'));
  assert.ok(backdrop.includes('var(--nashira-primary)'));
  assert.equal(backdrop.includes('#65D84F'), false, 'Brand pattern must not hardcode green pixels');
  assert.equal(backdrop.includes('#059669'), false, 'Brand pattern must not hardcode emerald pixels');
});
