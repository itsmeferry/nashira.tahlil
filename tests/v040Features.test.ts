import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  NASHIRA_VERSION,
  type MajelisSessionConfig,
  type MajelisStageKey,
} from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';
import { applyAudioPlaybackRate } from '../src/services/recitationPlayer.ts';
import {
  QUIET_MODE_STORAGE_KEY,
  formatQuietModeRemaining,
  isNonCriticalNotification,
  isQuietModeActive,
  loadQuietModeState,
  saveQuietModeState,
  setQuietModePreset,
} from '../src/services/prayerNotificationService.ts';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

function withMockBrowser(fn: () => void) {
  const store = new Map<string, string>();
  const dispatched: Array<{ type: string; detail?: unknown }> = [];
  const prevWindow = (globalThis as { window?: unknown }).window;

  class MockCustomEvent {
    type: string;
    detail?: unknown;
    constructor(type: string, init?: { detail?: unknown }) {
      this.type = type;
      this.detail = init?.detail;
    }
  }

  (globalThis as { window?: unknown }).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, String(val));
      },
      removeItem: (key: string) => {
        store.delete(key);
      },
    },
    dispatchEvent: (ev: { type: string; detail?: unknown }) => {
      dispatched.push(ev);
      return true;
    },
  };

  const prevCustomEvent = (globalThis as { CustomEvent?: unknown }).CustomEvent;
  (globalThis as { CustomEvent?: unknown }).CustomEvent = MockCustomEvent;

  try {
    fn();
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as { window?: unknown }).window;
    } else {
      (globalThis as { window?: unknown }).window = prevWindow;
    }
    if (prevCustomEvent === undefined) {
      delete (globalThis as { CustomEvent?: unknown }).CustomEvent;
    } else {
      (globalThis as { CustomEvent?: unknown }).CustomEvent = prevCustomEvent;
    }
  }
}

test('v1.0.1-rc version bump, CI versionCode 100013, & DECISIONS alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.12');
  assert.equal(compareAppVersions('0.4.1-beta', 'v1.4.12'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.12');

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const decisions = readWorkspaceFile('docs/DECISIONS.md');
  assert.ok(decisions.includes('1.0.1-rc'));
  assert.ok(decisions.includes('100013'));
  assert.equal(decisions.includes('1.0.0'), false);
});

test('Bug Fix 1 & 2: TopAppBar Home alignment & GlobalMiniAudioBar suppressed inside active readers', () => {
  const topAppBar = readWorkspaceFile('src/components/shell/TopAppBar.tsx');
  assert.ok(topAppBar.includes('size={38}') && topAppBar.includes('variant="circle"'));
  assert.ok(topAppBar.includes('text-[20px] sm:text-[22px] font-semibold tracking-tight leading-none'));

  const appSrc = readWorkspaceFile('src/App.tsx');
  assert.ok(
    appSrc.includes('isSurahReaderRoute={') &&
      appSrc.includes('miniPlayerBehavior={'),
    'GlobalMiniAudioBar must enforce strict mutual exclusion across reading routes'
  );
});

test('Bug Fix 3: applyAudioPlaybackRate enforces preservesPitch & 0.5x–1.5x live speed + RAF sync', () => {
  const fakeAudio: {
    playbackRate: number;
    defaultPlaybackRate?: number;
    preservesPitch?: boolean;
    webkitPreservesPitch?: boolean;
    mozPreservesPitch?: boolean;
  } = {
    playbackRate: 1,
    defaultPlaybackRate: 1,
    preservesPitch: false,
    webkitPreservesPitch: false,
    mozPreservesPitch: false,
  };

  applyAudioPlaybackRate(fakeAudio as unknown as HTMLAudioElement, 1.25);
  assert.equal(fakeAudio.playbackRate, 1.25);
  assert.equal(fakeAudio.defaultPlaybackRate, 1.25);
  assert.equal(fakeAudio.preservesPitch, true);
  assert.equal(fakeAudio.webkitPreservesPitch, true);
  assert.equal(fakeAudio.mozPreservesPitch, true);

  applyAudioPlaybackRate(fakeAudio as unknown as HTMLAudioElement, 0.2);
  assert.equal(fakeAudio.playbackRate, 0.5);

  const quranView = readWorkspaceFile('src/features/reading/QuranView.tsx');
  const readerView = readWorkspaceFile('src/components/ContinuousReader.tsx');
  assert.ok(quranView.includes('requestAnimationFrame'));
  assert.ok(quranView.includes('applyAudioPlaybackRate'));
  assert.ok(readerView.includes('requestAnimationFrame'));
  assert.ok(readerView.includes('applyAudioPlaybackRate'));
});

test('Feature 1: MajelisSessionConfig structure, placeholders, and launch wiring in Jadwal & Selametan', () => {
  const stages: MajelisStageKey[] = ['mc', 'yasin', 'tahlil', 'doa'];
  const sampleSession: MajelisSessionConfig = {
    id: 'majelis_sch_01',
    title: 'Tahlil Malam Jumat',
    hostName: 'Kediaman Bapak Ahmad',
    ahliKuburLine: 'H. Abdul Karim bin H. Yusuf',
    tahlilVersionLabel: 'Tahlil Lengkap',
    currentStage: stages[0],
    returnNav: 'komunitas',
  };
  assert.equal(sampleSession.currentStage, 'mc');

  const readerSrc = readWorkspaceFile('src/components/ContinuousReader.tsx');
  assert.ok(readerSrc.includes('[Nama Tuan Rumah]'));
  assert.ok(readerSrc.includes('[Nama Imam/Petugas Tawassul]'));
  assert.ok(readerSrc.includes('[Nama Pembaca Yasin]'));
  assert.ok(readerSrc.includes('[Nama Pembaca Tahlil]'));
  assert.ok(readerSrc.includes('[Nama Pembaca Doa]'));
  assert.ok(readerSrc.includes('Sesi Majelis'));

  const jadwalSrc = readWorkspaceFile('src/features/schedule/JadwalView.tsx');
  const selametanSrc = readWorkspaceFile('src/features/islamic/SelametanView.tsx');
  const tahlilSrc = readWorkspaceFile('src/features/reading/TahlilView.tsx');
  assert.ok(jadwalSrc.includes('Mulai Sesi Majelis'));
  assert.ok(selametanSrc.includes('Mulai Sesi Majelis'));
  assert.ok(tahlilSrc.includes('onChangeMajelisStage'));
});

test('Feature 2: Quiet Mode presets, auto-expiry, & selective non-critical suppression', () => {
  withMockBrowser(() => {
    const baseNow = 1_700_000_000_000;
    const oneHour = setQuietModePreset(true, '1h', baseNow);
    assert.equal(oneHour.enabled, true);
    assert.equal(oneHour.preset, '1h');
    assert.equal(oneHour.expiresAtMs, baseNow + 60 * 60 * 1000);
    assert.equal(isQuietModeActive(baseNow + 30 * 60 * 1000), true);
    assert.match(formatQuietModeRemaining(oneHour, baseNow + 30 * 60 * 1000), /30 mnt/);

    // Auto-expiry clears state once deadline passes
    const expired = loadQuietModeState(baseNow + 61 * 60 * 1000);
    assert.equal(expired.enabled, false);
    assert.equal(isQuietModeActive(baseNow + 61 * 60 * 1000), false);

    // 2h & manual (until turned off) presets
    const twoHours = setQuietModePreset(true, '2h', baseNow);
    assert.equal(twoHours.expiresAtMs, baseNow + 2 * 60 * 60 * 1000);
    const untilOff = setQuietModePreset(true, 'manual', baseNow);
    assert.equal(untilOff.expiresAtMs, null);
    assert.match(formatQuietModeRemaining(untilOff, baseNow), /Sampai dimatikan/i);

    saveQuietModeState({ enabled: false, preset: 'manual', activatedAtMs: null, expiresAtMs: null });
    assert.ok(window.localStorage.getItem(QUIET_MODE_STORAGE_KEY));
  });

  assert.equal(isNonCriticalNotification('wirid-pagi', 'wirid-pagi'), true);
  assert.equal(isNonCriticalNotification('apk-update', 'apk-update'), true);
  assert.equal(isNonCriticalNotification('event', 'jadwal-tahlil'), true);
  assert.equal(isNonCriticalNotification('selametan', 'selametan-h-1'), true);
  assert.equal(isNonCriticalNotification('subuh', 'ibadah'), false);
  assert.equal(isNonCriticalNotification('maghrib', 'ibadah'), false);

  const notifModalSrc = readWorkspaceFile('src/components/NotificationCenterModal.tsx');
  const lainnyaSrc = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  const bannerSrc = readWorkspaceFile('src/components/InAppPrayerAlertBanner.tsx');
  const updaterSrc = readWorkspaceFile('src/hooks/useApkUpdater.ts');
  const i18nSrc = readWorkspaceFile('src/data/i18n.ts');
  assert.ok(notifModalSrc.includes('Mode Tenang'));
  assert.ok(lainnyaSrc.includes('t.profile.quietMode') && i18nSrc.includes("quietMode: 'Mode Tenang'"));
  assert.ok(bannerSrc.includes('isQuietModeActive'));
  assert.ok(updaterSrc.includes('isQuietModeActive'));
});
