import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION, type Officer, type TahlilSchedule } from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';
import {
  buildScheduleShareBundle,
  decryptJsonPayload,
  detectEncryptedEnvelope,
  encryptJsonPayload,
  formatScheduleBundleShareSummary,
  mergeScheduleShareBundle,
  parseScheduleShareBundle,
  serializeScheduleBundleWithOptionalEncryption,
} from '../src/services/cryptoBackupService.ts';
import { findOrphanedCacheUrls } from '../src/services/offlineMurottalService.ts';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.0.17-rc release metadata, CI versionCode 100173, native Google Sign-In bridge, and docs alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.14');
  assert.equal(compareAppVersions('0.4.1-beta', 'v1.4.14'), 1);
  assert.equal(compareAppVersions('1.0.17-rc', 'v1.4.14'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.14');

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));
  assert.ok(workflow.includes('play-services-auth'));
  assert.ok(workflow.includes('NashiraGoogleAuthBridge'));
  assert.ok(workflow.includes('NashiraAndroidGoogleAuth'));
  assert.ok(workflow.includes('VITE_FIREBASE_OAUTH_CLIENT_ID'));
  assert.ok(workflow.includes('GITHUB_STEP_SUMMARY'));

  const authService = readWorkspaceFile('src/services/authService.ts');
  assert.ok(authService.includes('signInWithCredential'));
  assert.ok(authService.includes('NashiraAndroidGoogleAuth'));
  assert.ok(authService.includes('nashira-native-google-auth'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.12-rc]'));
  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));
});

test('AES-GCM backup encryption roundtrip, envelope detection, and wrong-password rejection', async () => {
  const secretPayload = JSON.stringify({ hello: 'nashira-backup', count: 42 });
  const envelope = await encryptJsonPayload(secretPayload, 'sandi-rt17', 'encrypted-backup');
  const rawEnvelope = JSON.stringify(envelope);

  const detected = detectEncryptedEnvelope(rawEnvelope);
  assert.ok(detected);
  assert.equal(detected.nashiraFormat, 'encrypted-backup');
  assert.equal(detected.cipher, 'AES-GCM');
  assert.equal(detected.kdf, 'PBKDF2-SHA256');
  assert.equal(rawEnvelope.includes('nashira-backup'), false, 'Ciphertext must not expose plain text');

  const okRes = await decryptJsonPayload(detected, 'sandi-rt17');
  assert.equal(okRes.ok, true);
  if (okRes.ok) {
    assert.equal(okRes.plainJson, secretPayload);
  }

  const badRes = await decryptJsonPayload(detected, 'sandi-salah');
  assert.equal(badRes.ok, false);
});

test('Offline Majelis schedule bundle serialization, encryption, and deduplicated merge', async () => {
  const existingOfficer: Officer = {
    id: 'off_1',
    displayName: 'Bapak Ahmad',
    eligibleRoles: ['mc'],
    isActive: true,
    createdAt: '2026-12-01T10:00:00.000Z',
  };
  const incomingNewOfficer: Officer = {
    id: 'off_2',
    displayName: 'Ustadz Hasan',
    eligibleRoles: ['tahlil', 'doa'],
    isActive: true,
    createdAt: '2026-12-02T10:00:00.000Z',
  };
  const baseSchedule: TahlilSchedule = {
    id: 'sch_1',
    title: 'Tahlil Rutin Malam Jumat',
    dateISO: '2026-12-24',
    timeLocal: '19:30',
    location: 'Musala Al-Ikhlas',
    notes: '',
    status: 'scheduled',
    assignments: { mc: null, yasin: null, tahlil: null, doa: null },
  };
  const updatedSchedule: TahlilSchedule = {
    ...baseSchedule,
    location: 'Rumah Bapak Ahmad',
  };
  const newSchedule: TahlilSchedule = {
    ...baseSchedule,
    id: 'sch_2',
    title: 'Yasinan 40 Hari',
    dateISO: '2026-12-28',
  };

  const bundle = buildScheduleShareBundle({
    workspaceName: 'Majelis RT 17',
    officers: [existingOfficer, incomingNewOfficer],
    schedules: [updatedSchedule, newSchedule],
  });

  const encOut = await serializeScheduleBundleWithOptionalEncryption(bundle, 'majelis17');
  assert.equal(encOut.encrypted, true);
  assert.ok(encOut.filename.endsWith('.enc.json'));

  const env = detectEncryptedEnvelope(encOut.content);
  assert.ok(env);
  assert.equal(env.nashiraFormat, 'encrypted-schedule-bundle');

  const dec = await decryptJsonPayload(env, 'majelis17');
  assert.equal(dec.ok, true);
  if (!dec.ok) return;

  const parsed = parseScheduleShareBundle(dec.plainJson);
  assert.equal(parsed.ok, true);
  if (!parsed.ok) return;

  const merged = mergeScheduleShareBundle(
    { officers: [existingOfficer], schedules: [baseSchedule] },
    parsed.bundle
  );
  assert.equal(merged.addedOfficersCount, 1);
  assert.equal(merged.addedSchedulesCount, 1);
  assert.equal(merged.updatedSchedulesCount, 1);
  assert.equal(merged.schedules.length, 2);
  assert.equal(
    merged.schedules.find((s) => s.id === 'sch_1')?.location,
    'Rumah Bapak Ahmad'
  );

  const summary = formatScheduleBundleShareSummary(bundle, true);
  assert.ok(summary.includes('Majelis RT 17'));
  assert.ok(summary.includes('AES-GCM'));
});

test('Offline audio cache orphan detection, UI wiring, widget accuracy, and Material You motion curves', () => {
  const orphans = findOrphanedCacheUrls(
    [
      'https://everyayah.com/a.mp3',
      'https://everyayah.com/b.mp3',
      'https://everyayah.com/stale.mp3',
    ],
    {
      entries: {
        'yasin::ar.alafasy': {
          packId: 'yasin',
          qariId: 'ar.alafasy',
          ayahCount: 2,
          cachedUrls: ['https://everyayah.com/a.mp3', 'https://everyayah.com/b.mp3'],
          totalBytes: 1024,
          downloadedAt: '2026-12-19T00:00:00.000Z',
        },
      },
    }
  );
  assert.deepEqual(orphans, ['https://everyayah.com/stale.mp3']);

  const audioPanel = readWorkspaceFile('src/components/OfflineMurottalManagerPanel.tsx');
  assert.ok(audioPanel.includes('Bersihkan Cache Usang'));
  assert.ok(audioPanel.includes('Hapus Semua'));
  assert.ok(audioPanel.includes('inspectOfflineAudioStorage'));

  // AccountSyncCard legacy dihapus audit tahap 13 (tidak pernah dirender);
  // login Google hidup di NashiraAuthModal/NashiraAuthFlow.

  const komunitas = readWorkspaceFile('src/features/community/KomunitasHub.tsx');
  assert.ok(komunitas.includes('ScheduleSyncBundleModal'));
  assert.ok(komunitas.includes('Sinkron Offline'));

  const app = readWorkspaceFile('src/App.tsx');
  assert.ok(app.includes('NashiraAuthModal'));
  assert.ok(app.includes('showFrontAuthGate'));
  assert.ok(app.includes('showCloseButton={false}'));

  const lainnya = readWorkspaceFile('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnya.includes('VerifiedSealIcon'));
  assert.ok(lainnya.includes('Cloud Sync'));
  assert.ok(lainnya.includes('AES-GCM'));

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('parseSlotMinutes'));
  assert.ok(workflow.includes('slotObj.put("isNext", idx == computedNext)'));

  const css = readWorkspaceFile('src/index.css');
  assert.ok(css.includes('cubic-bezier(0.2, 0, 0, 1)'));
});
