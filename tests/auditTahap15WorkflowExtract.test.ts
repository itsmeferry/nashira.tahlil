import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';

const root = process.cwd();
const read = (rel: string) => fs.readFileSync(path.join(root, rel), 'utf8');

// Tahap 15: kode native Android yang dulu tertanam sebagai heredoc Python
// raksasa di .github/workflows/release-apk.yml kini file nyata di scripts/.
// Workflow memanggilnya dengan `python3 scripts/<nama>.py`; env (termasuk
// secret Facebook/signing) tetap lewat env step yang sama, jadi perilaku
// identik. Test ini menjaga script hasil ekstraksi tetap utuh.
test('tahap 15: script native hasil ekstraksi ada dan substansial', () => {
  const prepare = read('scripts/prepare-android.py');
  assert.ok(prepare.split('\n').length > 6000, 'prepare-android.py harus memuat generator native penuh');
  assert.ok(read('scripts/configure-signing.py').includes('version_code_overrides'));
  assert.ok(read('scripts/release-notes.py').includes('release-notes.md'));
});

test('tahap 15: mesin adzan tanpa batas + receiver tetap di prepare-android.py', () => {
  const prepare = read('scripts/prepare-android.py');
  for (const marker of [
    'public class NashiraPrayerScheduleEngine',
    'public class NashiraBootReceiver',
    'public class NashiraScheduleMaintenanceReceiver',
    'maybeTopUpSchedule',
  ]) {
    assert.ok(prepare.includes(marker), `marker hilang: ${marker}`);
  }
});

test('tahap 15: notifikasi satu ikon dan bridge Facebook tetap utuh', () => {
  const prepare = read('scripts/prepare-android.py');
  assert.ok(prepare.includes('.setSmallIcon(smallIconRes)'));
  assert.ok(!prepare.includes('.setLargeIcon('), 'setLargeIcon tidak boleh kembali (ikon dobel)');
  assert.ok(prepare.includes('public class NashiraFacebookAuthBridge'));
  assert.ok(prepare.includes('FACEBOOK_APP_ID'));
});

test('tahap 15: script bebas interpolasi GitHub Actions (env lewat os.environ)', () => {
  for (const rel of ['scripts/prepare-android.py', 'scripts/configure-signing.py', 'scripts/release-notes.py']) {
    assert.ok(!read(rel).includes('${{'), `${rel} tidak boleh mengandung ekspresi Actions`);
  }
});
