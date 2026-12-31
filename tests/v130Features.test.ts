import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import { OFFICIAL_TAGLINE, getOnboardingLocaleStrings } from '../src/data/languages';

const root = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

test('v1.3.1 release metadata, versionCode 104065, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.12');
  assert.equal(compareAppVersions('1.2.1', 'v1.4.12'), 1);

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.12');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
  };
  assert.equal(versionJson.version, '1.4.12');
  assert.equal(versionJson.versionCode, 104125);
  assert.equal(versionJson.tagName, 'v1.4.12');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.12/nashira-v1.4.12.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.12'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('"1.4.6": 104065'));
  assert.ok(workflow.includes('prerelease: ${{ steps.release_channel.outputs.prerelease }}'));
  assert.ok(workflow.includes('make_latest: ${{ steps.release_channel.outputs.make_latest }}'));
  assert.ok(workflow.includes('gh release delete "$TAG" --cleanup-tag --yes'));
  assert.ok(workflow.includes('KEEP=10'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.12/i.test(readme));
  assert.ok(readme.includes('Your Islamic Companion'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));

  const versioning = readText('docs/VERSIONING.md');
  assert.ok(versioning.includes('104065'));
  assert.ok(versioning.includes('Latest release'));
  assert.ok(versioning.includes('maksimal 10 rilis'));
  assert.ok(versioning.includes('tidak boleh diterjemahkan'));

  const agents = readText('AGENTS.md');
  assert.ok(agents.includes('Your Islamic Companion'));
});

test('v1.3.1 removes legacy audio bar above verses and consolidates Floating Morphing Pill & Dynamic Mini Capsule in GlobalMiniAudioBar', () => {
  const reader = readText('src/components/ContinuousReader.tsx');
  assert.equal(reader.includes('data-yasin-audio-subtitle-bar="true"'), false);
  assert.equal(reader.includes('data-floating-audio-pill="true"'), false);
  assert.equal(reader.includes('<DynamicAudioMiniCapsule'), false);

  const globalBar = readText('src/components/GlobalMiniAudioBar.tsx');
  assert.ok(globalBar.includes('createPortal('));
  assert.ok(globalBar.includes('data-floating-audio-pill="true"'));
  assert.ok(globalBar.includes('data-audio-pill-trigger="true"'));
  assert.ok(globalBar.includes('data-audio-pill-center="true"'));
  assert.ok(globalBar.includes('data-audio-pill-close="true"'));
  assert.ok(globalBar.includes('w-[104px] h-[44px]'));
  assert.ok(globalBar.includes('w-[44px] h-[44px]'));
  assert.ok(globalBar.includes('w-[40px] h-[40px]'));
  assert.ok(globalBar.includes('w-[26px] h-[26px]'));
  assert.ok(globalBar.includes('bottom-[calc(74px+env(safe-area-inset-bottom,0px))]'));
  assert.ok(globalBar.includes('<DynamicAudioMiniCapsule'));

  const mini = readText('src/components/DynamicAudioMiniCapsule.tsx');
  assert.ok(mini.includes('createPortal('));
  assert.ok(mini.includes("width: isPlaying ? '326px' : '214px'"));
  assert.ok(mini.includes('h-[48px]'));
  assert.ok(mini.includes('bottom-[calc(74px+env(safe-area-inset-bottom,0px))]'));
  assert.ok(mini.includes('bottom-[calc(20px+env(safe-area-inset-bottom,0px))]'));
  assert.ok(mini.includes('w-[36px] h-[36px]'));
  assert.ok(mini.includes('w-[32px] h-[32px]'));
  assert.ok(mini.includes('w-[28px] h-[28px]'));
});

test('v1.3.1 locks official tagline Your Islamic Companion across all 12 languages and updates onboarding', () => {
  assert.equal(OFFICIAL_TAGLINE, 'Your Islamic Companion');
  const i18n = readText('src/data/i18n.ts');
  assert.equal(i18n.includes('Teman Ibadah Islami Anda'), false);
  const matches = i18n.match(/heroBadge:\s*'Your Islamic Companion'/g) ?? [];
  assert.equal(matches.length, 12);

  for (const code of ['ID', 'EN', 'MS', 'JV', 'SU', 'MA', 'MI', 'BJ', 'BA', 'BT', 'SA', 'BU'] as const) {
    const onboarding = getOnboardingLocaleStrings(code);
    assert.equal(onboarding.splashTagline, 'Your Islamic Companion');
    assert.equal(onboarding.stage1Eyebrow, 'Your Islamic Companion');
  }

  const onboardingModal = readText('src/components/SplashAndOnboardingModal.tsx');
  assert.ok(onboardingModal.includes("Al-Qur'an Luring, Yasin & Tahlil"));
  assert.ok(onboardingModal.includes('Pengingat Sholat & Widget Dinamis'));
  assert.ok(onboardingModal.includes('Komunitas Titip Doa & Ekspresi Islami'));
  assert.ok(onboardingModal.includes('Kalender Nusantara & Kalkulator Ibadah'));
});
