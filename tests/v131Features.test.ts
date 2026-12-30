import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import { resolveAudioOverlayMode } from '../src/components/GlobalMiniAudioBar';
import {
  computeWaveformBars,
  shouldUseCorsAnonymous,
} from '../src/services/audioAnalyser';
import {
  dismissGlobalPlayback,
  getGlobalPlaybackSnapshot,
  updateGlobalPlaybackSnapshot,
  resetGlobalPlaybackDismiss,
} from '../src/services/recitationPlayer';

const root = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

test('v1.3.1 release metadata, versionCode 104065, README, CHANGELOG & workflow alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.10');
  assert.equal(compareAppVersions('1.3.0', 'v1.4.10'), 1);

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
  assert.ok(workflow.includes('"1.4.6": 104065'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.10/i.test(readme));
  assert.ok(readme.includes('Your Islamic Companion'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));

  const versioning = readText('docs/VERSIONING.md');
  assert.ok(versioning.includes('104065'));
});

test('v1.3.1 enforces strict mutual exclusion in resolveAudioOverlayMode across all routes and behaviors', () => {
  // Normal Surah/Yasin route shows morphing-pill only when enabled and not dismissed
  assert.equal(
    resolveAudioOverlayMode({
      isSurahReaderRoute: true,
      fullscreen: false,
      showSurahAudioPill: true,
      miniPlayerBehavior: 'playing-only',
      hasActiveAudio: false,
      isPlaying: false,
      isDismissed: false,
      pillExpanded: false,
      active: false,
    }),
    'morphing-pill'
  );

  // Disabled toggle hides morphing pill on surah pages
  assert.equal(
    resolveAudioOverlayMode({
      isSurahReaderRoute: true,
      fullscreen: false,
      showSurahAudioPill: false,
      miniPlayerBehavior: 'playing-only',
      hasActiveAudio: true,
      isPlaying: true,
      isDismissed: false,
      pillExpanded: true,
      active: true,
    }),
    'none'
  );

  // Fullscreen on surah page switches exclusively to mini-capsule (never morphing-pill)
  assert.equal(
    resolveAudioOverlayMode({
      isSurahReaderRoute: true,
      fullscreen: true,
      showSurahAudioPill: true,
      miniPlayerBehavior: 'playing-only',
      hasActiveAudio: true,
      isPlaying: true,
      isDismissed: false,
      pillExpanded: true,
      active: true,
    }),
    'mini-capsule'
  );

  // Outside Yasin/Al-Qur'an (Beranda/Ibadah/Komunitas/Profil/Tahlil/Dzikir):
  // Paused under default 'playing-only' MUST auto-hide
  assert.equal(
    resolveAudioOverlayMode({
      isSurahReaderRoute: false,
      fullscreen: false,
      showSurahAudioPill: true,
      miniPlayerBehavior: 'playing-only',
      hasActiveAudio: true,
      isPlaying: false,
      isDismissed: false,
      pillExpanded: true,
      active: true,
    }),
    'none'
  );

  // Playing outside Yasin/Al-Qur'an shows mini-capsule only
  assert.equal(
    resolveAudioOverlayMode({
      isSurahReaderRoute: false,
      fullscreen: false,
      showSurahAudioPill: true,
      miniPlayerBehavior: 'playing-only',
      hasActiveAudio: true,
      isPlaying: true,
      isDismissed: false,
      pillExpanded: true,
      active: true,
    }),
    'mini-capsule'
  );

  // 'always-active' keeps mini-capsule visible when paused & not dismissed
  assert.equal(
    resolveAudioOverlayMode({
      isSurahReaderRoute: false,
      fullscreen: false,
      showSurahAudioPill: true,
      miniPlayerBehavior: 'always-active',
      hasActiveAudio: true,
      isPlaying: false,
      isDismissed: false,
      pillExpanded: true,
      active: true,
    }),
    'mini-capsule'
  );

  // 'off' completely suppresses mini-capsule outside reading pages
  assert.equal(
    resolveAudioOverlayMode({
      isSurahReaderRoute: false,
      fullscreen: false,
      showSurahAudioPill: true,
      miniPlayerBehavior: 'off',
      hasActiveAudio: true,
      isPlaying: true,
      isDismissed: false,
      pillExpanded: true,
      active: true,
    }),
    'none'
  );

  // Dismiss (×) immediately hides ALL pills across ALL pages
  for (const isSurahReaderRoute of [true, false]) {
    for (const fullscreen of [true, false]) {
      assert.equal(
        resolveAudioOverlayMode({
          isSurahReaderRoute,
          fullscreen,
          showSurahAudioPill: true,
          miniPlayerBehavior: 'always-active',
          hasActiveAudio: true,
          isPlaying: true,
          isDismissed: true,
          pillExpanded: true,
          active: true,
        }),
        'none'
      );
    }
  }
});

test('v1.3.1 single global host owns 40px idle orb, AnalyserNode waveform helper & dismiss lifecycle', () => {
  const globalBar = readText('src/components/GlobalMiniAudioBar.tsx');
  assert.ok(globalBar.includes('w-[40px] h-[40px]'));
  assert.ok(globalBar.includes('subscribeAudioWaveform(5, setWave5)'));
  assert.ok(globalBar.includes('subscribeAudioWaveform(4, setWave4)'));
  assert.ok(globalBar.includes('dismissGlobalPlayback'));

  // Duplicate portals/legacy bars removed from ContinuousReader & QuranView
  const reader = readText('src/components/ContinuousReader.tsx');
  assert.equal(reader.includes('data-floating-audio-pill="true"'), false);
  assert.equal(reader.includes('<DynamicAudioMiniCapsule'), false);
  assert.ok(reader.includes('isActiveTab && !hasSyncedAudio'));

  const quran = readText('src/features/reading/QuranView.tsx');
  assert.equal(quran.includes('renderFloatingAudioBar'), false);
  assert.ok(quran.includes('bindActiveAudioElement'));

  // Pure waveform analyser math
  const pausedSample = computeWaveformBars([200, 180, 150, 120], 5, false);
  assert.equal(pausedSample.hasLiveEnergy, false);
  assert.equal(pausedSample.levels.length, 5);
  assert.ok(pausedSample.levels.every((lvl) => lvl <= 0.25));

  const silentSample = computeWaveformBars([0, 0, 0, 0, 0, 0], 4, true);
  assert.equal(silentSample.hasLiveEnergy, false);
  assert.equal(silentSample.levels.length, 4);

  const activeSample = computeWaveformBars([0, 190, 140, 95, 160, 110, 60, 80], 5, true);
  assert.equal(activeSample.hasLiveEnergy, true);
  assert.equal(activeSample.levels.length, 5);
  assert.ok(activeSample.levels.some((lvl) => lvl > 0.5));

  assert.equal(shouldUseCorsAnonymous('blob:https://nashira.app/123', true), false);
  assert.equal(shouldUseCorsAnonymous('https://everyayah.com/data/036001.mp3', false), true);

  // Dismiss state contract
  updateGlobalPlaybackSnapshot({
    active: true,
    hasActiveAudio: true,
    isPlaying: true,
    isDismissed: false,
    pillExpanded: true,
  });
  assert.equal(getGlobalPlaybackSnapshot().isPlaying, true);
  dismissGlobalPlayback();
  const afterDismiss = getGlobalPlaybackSnapshot();
  assert.equal(afterDismiss.hasActiveAudio, false);
  assert.equal(afterDismiss.isPlaying, false);
  assert.equal(afterDismiss.isDismissed, true);
  resetGlobalPlaybackDismiss();
  assert.equal(getGlobalPlaybackSnapshot().isDismissed, false);
});

test('v1.3.1 redesigns Preferensi Audio & Bacaan with grouped Material 3 Expressive cards and manual audio controls', () => {
  const hub = readText('src/features/reading/BacaanHub.tsx');
  assert.ok(hub.includes('Pemutar &amp; Pill Audio'));
  assert.ok(hub.includes('Pill Audio di Halaman Surah'));
  assert.ok(hub.includes('Perilaku Mini Player'));
  assert.ok(hub.includes('Saat Diputar (Auto-Hide)'));
  assert.ok(hub.includes('Selalu Saat Aktif'));
  assert.ok(hub.includes('Gelombang Suara Dinamis'));
  assert.ok(hub.includes('Tampilan Bacaan &amp; Subtitle'));
  assert.ok(hub.includes('Transliterasi Latin'));
  assert.ok(hub.includes('Arti / Terjemahan'));
  assert.ok(hub.includes('Qari Global &amp; Kecepatan Putar'));
  assert.ok(hub.includes('Kecepatan Putar'));
});
