import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import {
  COMPASS_ABSOLUTE_FALLBACK_DELAY_MS,
  COMPASS_EMA_ALPHA,
  COMPASS_TILT_THRESHOLD_DEG,
  GOOGLE_QIBLA_FINDER_URL,
  QIBLA_ALIGNED_THRESHOLD_DEG,
  isDeviceTilted,
  mapAndroidSensorAccuracy,
  mapWebkitAccuracy,
  shortestArcDeltaDeg,
  shouldAcceptFallbackOrientationEvent,
  stepUnwrappedAngle,
} from '../src/services/qiblaCompassEngine';

const rootDir = process.cwd();
const readText = (rel: string) => fs.readFileSync(path.join(rootDir, rel), 'utf8');

test('v1.0.14-rc historical docs & active v1.0.17-rc metadata, versionCode 100173, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.11');
  assert.equal(compareAppVersions('1.0.13-rc', 'v1.4.11'), 1);

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.11');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
  };
  assert.equal(versionJson.version, '1.4.11');
  assert.equal(versionJson.versionCode, 104115);
  assert.equal(versionJson.tagName, 'v1.4.11');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.11/nashira-v1.4.11.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.11'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const readme = readText('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.14-rc]'));
});

test('qiblaCompassEngine shortest-arc math and EMA unwrapped smoothing prevent 359°↔0° spin', () => {
  assert.equal(COMPASS_EMA_ALPHA, 0.14);
  assert.equal(COMPASS_TILT_THRESHOLD_DEG, 35);
  assert.equal(COMPASS_ABSOLUTE_FALLBACK_DELAY_MS, 1500);
  assert.equal(QIBLA_ALIGNED_THRESHOLD_DEG, 4);
  assert.equal(GOOGLE_QIBLA_FINDER_URL, 'https://qiblafinder.withgoogle.com/');

  // Shortest arc across north boundary
  assert.equal(shortestArcDeltaDeg(1, 359), 2);
  assert.equal(shortestArcDeltaDeg(359, 1), -2);
  // Safe modulo for large unwrapped angles (negative & positive)
  assert.equal(shortestArcDeltaDeg(1, 719), 2);
  assert.equal(shortestArcDeltaDeg(359, -359), -2);
  assert.equal(shortestArcDeltaDeg(0, 180), -180);

  // Unwrapped EMA step moves forward +2° * 0.14 instead of backward -358°
  const steppedForward = stepUnwrappedAngle(359, 1, 0.14);
  assert.ok(Math.abs(steppedForward - 359.28) < 1e-6);

  const steppedBackward = stepUnwrappedAngle(1, 359, 0.14);
  assert.ok(Math.abs(steppedBackward - 0.72) < 1e-6);

  // Crossing continuously through 360° converges smoothly
  let angle = 359;
  for (let i = 0; i < 60; i++) {
    angle = stepUnwrappedAngle(angle, 1, 0.14);
  }
  assert.ok(Math.abs(angle - 361) < 0.05);
});

test('qiblaCompassEngine tilt detection, accuracy mapping, and exclusive fallback rules', () => {
  assert.equal(isDeviceTilted(10, -15), false);
  assert.equal(isDeviceTilted(35, 35), false);
  assert.equal(isDeviceTilted(36, 0), true);
  assert.equal(isDeviceTilted(0, -42), true);

  assert.equal(mapAndroidSensorAccuracy(3), 'high');
  assert.equal(mapAndroidSensorAccuracy(2), 'medium');
  assert.equal(mapAndroidSensorAccuracy(1), 'low');
  assert.equal(mapAndroidSensorAccuracy(0), 'low');
  assert.equal(mapAndroidSensorAccuracy(undefined), 'unknown');

  assert.equal(mapWebkitAccuracy(10), 'high');
  assert.equal(mapWebkitAccuracy(20), 'medium');
  assert.equal(mapWebkitAccuracy(40), 'low');
  assert.equal(mapWebkitAccuracy(-1), 'unknown');

  // Native & absolute streams always block plain deviceorientation
  assert.equal(
    shouldAcceptFallbackOrientationEvent({
      hasNativeStream: true,
      hasAbsoluteStream: false,
      eventIsAbsolute: true,
      hasWebkitHeading: true,
      fallbackUnlocked: true,
    }),
    false
  );
  assert.equal(
    shouldAcceptFallbackOrientationEvent({
      hasNativeStream: false,
      hasAbsoluteStream: true,
      eventIsAbsolute: true,
      hasWebkitHeading: true,
      fallbackUnlocked: true,
    }),
    false
  );
  // Before 1.5s fallback delay, non-absolute non-webkit events are rejected
  assert.equal(
    shouldAcceptFallbackOrientationEvent({
      hasNativeStream: false,
      hasAbsoluteStream: false,
      eventIsAbsolute: false,
      hasWebkitHeading: false,
      fallbackUnlocked: false,
    }),
    false
  );
  // Allowed when webkitCompassHeading exists, ev.absolute is true, or delay elapsed
  assert.equal(
    shouldAcceptFallbackOrientationEvent({
      hasNativeStream: false,
      hasAbsoluteStream: false,
      eventIsAbsolute: false,
      hasWebkitHeading: true,
      fallbackUnlocked: false,
    }),
    true
  );
  assert.equal(
    shouldAcceptFallbackOrientationEvent({
      hasNativeStream: false,
      hasAbsoluteStream: false,
      eventIsAbsolute: false,
      hasWebkitHeading: false,
      fallbackUnlocked: true,
    }),
    true
  );
});

test('QiblaCompassView and release-apk.yml ship upgraded sensor engine, UI markers, and native bridge', () => {
  const view = readText('src/features/worship/QiblaCompassView.tsx');
  assert.ok(view.includes('deviceorientationabsolute'));
  assert.ok(view.includes('nashira-native-compass'));
  assert.ok(view.includes('visibilitychange'));
  assert.ok(view.includes('requestAnimationFrame'));
  assert.ok(view.includes('Tepat ke Arah Kiblat'));
  assert.ok(view.includes('Pegang ponsel mendatar untuk akurasi maksimal'));
  assert.ok(view.includes('Gunakan Google Qibla Finder'));
  assert.ok(view.includes('navigator.vibrate'));
  assert.ok(view.includes('#DC2626'));
  assert.ok(view.includes("letter: 'U', full: 'UTARA'"));
  assert.ok(view.includes("letter: 'T', full: 'TIMUR'"));
  assert.ok(view.includes("letter: 'S', full: 'SELATAN'"));
  assert.ok(view.includes("letter: 'B', full: 'BARAT'"));
  assert.ok(view.includes('Arah Kiblat'));
  assert.ok(view.includes('Hadap Saat Ini'));
  assert.ok(view.includes('Jarak Ka’bah'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('NashiraCompassBridge'));
  assert.ok(workflow.includes('NashiraAndroidCompass'));
  assert.ok(workflow.includes('TYPE_ROTATION_VECTOR'));
  assert.ok(workflow.includes('TYPE_GEOMAGNETIC_ROTATION_VECTOR'));
  assert.ok(workflow.includes('pauseFromLifecycle'));
});
