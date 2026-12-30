import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import {
  PRAYER_DAILY_LIMIT,
  PRAYER_MAX_LENGTH,
  buildPrayerShareText,
  buildPrayerTemplate,
  validatePrayerContent,
} from '../src/services/prayerRoomUtils';
import {
  formatHijriNumber,
  formatJavaneseMonthSpan,
  getIndonesianNationalHolidayForDate,
  resolveHijriDate,
  toArabicIndicDigits,
} from '../src/services/hijriCalendarService';
import { calculateWetonNeptu } from '../src/features/islamic/KalenderHijriahView';

const rootDir = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v1.0.17-rc release metadata, versionCode 100173, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.10');
  assert.equal(compareAppVersions('1.0.14-rc', 'v1.0.17-rc'), 1);

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.10');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
  };
  assert.equal(versionJson.version, '1.4.10');
  assert.equal(versionJson.versionCode, 104105);
  assert.equal(versionJson.tagName, 'v1.4.10');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.10/nashira-v1.4.10.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.10'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.10/i.test(readme));
  assert.ok(readme.includes('CHANGELOG.md'));
  assert.ok(readme.includes('Titip Doa') || readme.includes('Komunitas'));
  assert.ok(readme.includes('Komunitas'));
  assert.ok(readme.includes('Titip Doa'));
  assert.ok(readme.includes('Tahlil'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.15-rc]'));
});

test('Ruang Doa templates, anti-spam validation, share attribution, and daily limit', () => {
  assert.equal(PRAYER_DAILY_LIMIT, 3);
  assert.equal(PRAYER_MAX_LENGTH, 350);

  const fatihahId = buildPrayerTemplate('al-fatihah', 'ID', 'H. Ahmad bin Abdullah');
  assert.ok(fatihahId.includes('H. Ahmad bin Abdullah'));
  assert.ok(fatihahId.includes('Al-Fatihah'));

  const fatihahEn = buildPrayerTemplate('al-fatihah', 'EN', 'Hj. Aminah binti Ismail');
  assert.ok(fatihahEn.includes('Hj. Aminah binti Ismail'));

  assert.equal(validatePrayerContent('Mohon doa kesembuhan untuk orang tua kami. Aamiin.', 'ID').valid, true);
  assert.equal(validatePrayerContent('Cek https://spam.com untuk info', 'ID').reason, 'url');
  assert.equal(validatePrayerContent('Hubungi saya di 0812-3456-7890 ya', 'ID').reason, 'phone');
  assert.equal(validatePrayerContent('Promo diskon spesial hari ini saja!', 'ID').reason, 'promo');
  assert.equal(validatePrayerContent('pendek', 'ID').reason, 'too-short');
  assert.equal(validatePrayerContent('a'.repeat(351), 'ID').reason, 'too-long');

  const shareText = buildPrayerShareText(
    {
      id: 'doa_1',
      authorId: 'u1',
      authorName: 'Budi',
      authorFrameId: 'none',
      isVerified: true,
      isAnonymous: true,
      category: 'kesembuhan',
      content: 'Mohon doa kesembuhan.',
      amenCount: 5,
      commentCount: 1,
      status: 'active',
      dayKey: '20261220',
      createdAtMs: Date.now(),
      updatedAtMs: Date.now(),
    },
    'ID'
  );
  assert.ok(shareText.includes('Hamba Allah'));
  assert.ok(shareText.includes('NASHIRA'));
});

test('Komunitas UI, zero Minta Doa/Sparkles audit, and Firestore hardened schema/rules', () => {
  const komunitas = readText('src/features/community/KomunitasHub.tsx');
  assert.ok(komunitas.includes('SlidingSegmentedPill'));
  assert.ok(komunitas.includes('Ruang Doa'));
  assert.ok(komunitas.includes('Ruang Majelis'));
  assert.ok(komunitas.includes("useState<KomunitasRoomTab>('doa')"));

  const prayerView = readText('src/features/community/PrayerRoomView.tsx');
  const localeExt = readText('src/data/localeExtensions.ts');
  assert.ok(prayerView.includes('getLocaleExt'));
  assert.ok(prayerView.includes('Titip Doa'));
  assert.ok(localeExt.includes('Kirim Doa'));
  assert.ok(localeExt.includes('Doa berhasil dititipkan'));
  assert.ok(prayerView.includes('loadAhliKuburList'));
  assert.ok(prayerView.includes('VerifiedSealIcon'));
  assert.ok(prayerView.includes('FramedAvatar'));
  assert.ok(prayerView.includes('data-prayer-room-fab="true"'));
  assert.ok(!prayerView.includes('Minta Doa'));
  assert.ok(!prayerView.includes('Sparkles'));

  const pill = readText('src/components/ui/SlidingSegmentedPill.tsx');
  assert.ok(pill.includes('data-unified-sliding-pill="true"'));
  assert.ok(pill.includes('translateX(100%)'));

  const rules = readText('firestore.rules');
  for (const col of [
    'prayer_requests',
    'amens',
    'comments',
    'prayer_reports',
    'prayer_daily_quota',
    'hasNoSpamOrContactInfo',
    'currentWibDayKey',
  ]) {
    assert.ok(rules.includes(col), `firestore.rules missing ${col}`);
  }

  const bp = JSON.parse(readText('firebase-blueprint.json')) as { firestore: Record<string, unknown> };
  for (const p of [
    '/prayer_requests/{prayerId}',
    '/prayer_requests/{prayerId}/amens/{userId}',
    '/prayer_requests/{prayerId}/comments/{commentId}',
    '/prayer_reports/{reportId}',
    '/prayer_daily_quota/{quotaId}',
  ]) {
    assert.ok(p in bp.firestore, `firebase-blueprint.json missing ${p}`);
  }

  // Global src/ audit: zero "Minta Doa" and zero "Sparkles"
  const walk = (dir: string): string[] => {
    const out: string[] = [];
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) out.push(...walk(full));
      else if (/\.(ts|tsx)$/.test(entry.name)) out.push(full);
    }
    return out;
  };
  for (const f of walk(path.join(rootDir, 'src'))) {
    const txt = fs.readFileSync(f, 'utf8');
    assert.equal(txt.includes('Minta Doa'), false, `Found forbidden 'Minta Doa' in ${f}`);
    assert.equal(txt.includes('Sparkles'), false, `Found forbidden 'Sparkles' in ${f}`);
  }
});

test('Kalender Hijriah & Jawa parity on 21 Dec 2026, Arabic numerals, Wulan Jawa, and holidays', () => {
  const dec21 = new Date(2026, 11, 21);
  const nu = resolveHijriDate(dec21, { language: 'ID', method: 'nu-kemenag', adjustmentDays: 0 });
  const ua = resolveHijriDate(dec21, { language: 'ID', method: 'umm-al-qura', adjustmentDays: 0 });
  const weton = calculateWetonNeptu(dec21);

  assert.deepEqual(
    { day: nu.day, month: nu.month, monthName: nu.monthName, year: nu.year },
    { day: 11, month: 7, monthName: 'Rajab', year: 1448 }
  );
  assert.deepEqual(
    { day: ua.day, month: ua.month, monthName: ua.monthName, year: ua.year },
    { day: 12, month: 7, monthName: 'Rajab', year: 1448 }
  );
  assert.equal(weton.hari, 'Senin');
  assert.equal(weton.pasaran, 'Pahing');
  assert.equal(weton.neptu, 13);

  // Manual correction -2..+2
  const shifted = resolveHijriDate(dec21, { language: 'ID', method: 'nu-kemenag', adjustmentDays: 2 });
  assert.equal(shifted.day, 13);

  // Arabic-Indic numerals
  assert.equal(toArabicIndicDigits(11), '١١');
  assert.equal(formatHijriNumber(11, 'arabic'), '١١');
  assert.equal(formatHijriNumber(11, 'latin'), '11');

  // Wulan Jawa span for Dec 2026
  const dec1Nu = resolveHijriDate(new Date(2026, 11, 1), { language: 'ID', method: 'nu-kemenag' });
  const dec31Nu = resolveHijriDate(new Date(2026, 11, 31), { language: 'ID', method: 'nu-kemenag' });
  assert.equal(formatJavaneseMonthSpan(dec1Nu, dec31Nu), 'Jumadilakir – Rejeb');

  // Holidays
  assert.equal(getIndonesianNationalHolidayForDate(new Date(2026, 11, 24))?.titleId, 'Cuti Bersama Natal');
  assert.equal(
    getIndonesianNationalHolidayForDate(new Date(2026, 11, 25))?.titleId,
    'Kelahiran Yesus Kristus (Natal)'
  );
});
