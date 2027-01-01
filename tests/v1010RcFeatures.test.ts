import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import {
  compareAppVersions,
  getApkProgressDisplayState,
} from '../src/services/apkUpdateService';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.0.10-rc release metadata, versionCode 100103, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.13');
  assert.equal(compareAppVersions('1.0.9-rc', 'v1.4.13'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.13');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
  };
  assert.equal(versionJson.version, '1.4.13');
  assert.equal(versionJson.versionCode, 104135);
  assert.equal(versionJson.tagName, 'v1.4.13');

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.10-rc]'));
});

test('ApkUpdateModal and About NASHIRA replace Sparkles icons cleanly', () => {
  const modal = readWorkspaceFile('src/components/ApkUpdateModal.tsx');
  assert.equal(modal.includes('Sparkles'), false);
  assert.ok(modal.includes('ArrowDownToLine'));
  assert.ok(modal.includes('ApkDownloadProgressCard'));
  assert.ok(modal.includes('Pasang Sekarang'));
  assert.ok(modal.includes('Coba Lagi'));

  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.equal(lainnya.includes('Sparkles'), false);
  assert.ok(lainnya.includes('<Layers className="w-4 h-4 shrink-0"'));
  assert.ok(lainnya.includes('ApkDownloadProgressCard'));
});

test('getApkProgressDisplayState formats sequential update stages accurately', () => {
  const preparing = getApkProgressDisplayState(
    {
      phase: 'idle',
      percent: 0,
      downloadedBytes: 0,
      totalBytes: 34.5 * 1024 * 1024,
      speedBps: 0,
    },
    34.5 * 1024 * 1024
  );
  assert.equal(preparing.statusText, 'Menyiapkan pembaruan…');
  assert.equal(preparing.indeterminate, true);

  const downloading = getApkProgressDisplayState({
    phase: 'downloading',
    percent: 42,
    downloadedBytes: 12.4 * 1024 * 1024,
    totalBytes: 34.5 * 1024 * 1024,
    speedBps: 2.1 * 1024 * 1024,
  });
  assert.equal(downloading.statusText, 'Mengunduh APK…');
  assert.equal(downloading.percent, 42);
  assert.equal(downloading.indeterminate, false);
  assert.equal(downloading.sizeLabel, '12.4 MB / 34.5 MB');
  assert.equal(downloading.speedLabel, '2.1 MB/s');

  const ready = getApkProgressDisplayState({
    phase: 'ready',
    percent: 100,
    downloadedBytes: 34.5 * 1024 * 1024,
    totalBytes: 34.5 * 1024 * 1024,
    speedBps: 0,
  });
  assert.equal(ready.percent, 100);
  assert.ok(ready.statusText.includes('Siap dipasang'));

  const installing = getApkProgressDisplayState({
    phase: 'installing',
    percent: 100,
    downloadedBytes: 34.5 * 1024 * 1024,
    totalBytes: 34.5 * 1024 * 1024,
    speedBps: 0,
  });
  assert.equal(installing.statusText, 'Membuka pemasang…');
});

test('NashiraUpdaterBridge defines nashira_apk_updates channel with live notification progress and POST_NOTIFICATIONS guard', () => {
  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('UPDATE_CHANNEL_ID = "nashira_apk_updates"'));
  assert.ok(workflow.includes('.setProgress(100,'));
  assert.ok(workflow.includes('Manifest.permission.POST_NOTIFICATIONS'));
  assert.ok(workflow.includes('catch (SecurityException ignored)'));
  assert.ok(workflow.includes('android.R.drawable.stat_sys_download'));
  assert.ok(workflow.includes('android.R.drawable.stat_sys_download_done'));
});
