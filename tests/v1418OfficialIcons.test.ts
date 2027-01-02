import assert from 'node:assert/strict';
import fs from 'node:fs';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';

const read = (rel: string) => fs.readFileSync(rel, 'utf8');

test('v1.4.18 release metadata, versionCode 104185, README, CHANGELOG (3 visible + 5 details), signing & workflow', () => {
  assert.equal(NASHIRA_VERSION, '1.4.18');
  assert.equal(compareAppVersions('1.4.17', 'v1.4.18'), 1);

  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.version, '1.4.18');

  const versionJson = JSON.parse(read('public/version.json'));
  assert.equal(versionJson.version, '1.4.18');
  assert.equal(versionJson.versionCode, 104185);
  assert.equal(versionJson.tagName, 'v1.4.18');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.18/nashira-v1.4.18.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.18'));
  assert.equal(versionJson.highlights.length, 4);

  const workflow = read('.github/workflows/release-apk.yml');
  assert.ok(workflow.includes('v1.4.18 (versionCode 104185)'));

  const signing = read('scripts/configure-signing.py');
  assert.ok(signing.includes('"1.4.18": 104185'));

  const readme = read('README.md');
  assert.ok(readme.includes('VERSION-V1.4.18'));

  const changelog = read('CHANGELOG.md');
  const detailsIdx = changelog.indexOf('<details>');
  assert.ok(detailsIdx > 0);
  const visible = changelog.slice(0, detailsIdx);
  const archive = changelog.slice(detailsIdx);
  assert.equal((visible.match(/^### `v\d+\.\d+\.\d+`/gm) || []).length, 3);
  assert.equal((archive.match(/^- `v\d+\.\d+\.\d+`/gm) || []).length, 5);
  assert.ok(visible.includes('### `v1.4.18`'));
  assert.ok(visible.includes('### `v1.4.17`'));
  assert.ok(visible.includes('### `v1.4.16`'));

  const versioning = read('docs/VERSIONING.md');
  assert.ok(versioning.includes('104185'));
  assert.ok(versioning.includes('1.4.18'));
});

test('v1.4.18 official Simple Icons / Wikimedia Commons SVGs for WhatsApp & 4 e-wallets inside .nashira-icon-badge', () => {
  const sub = read('src/features/settings/ProfileSubViews.tsx');

  // No hardcoded neon/brand badge backgrounds
  for (const hex of ['#25D366', '#EE4D2D', '#118EEA', '#00AED6', '#4C3494']) {
    assert.ok(!sub.includes(hex), `Unexpected hardcoded brand color ${hex}`);
  }

  // Exact official SVG path fingerprints
  assert.ok(sub.includes('M17.472 14.382c-.297-.149-1.758-.867-2.03-.967')); // WhatsApp (Simple Icons)
  assert.ok(sub.includes('M15.9414 17.9633c.229-1.879-.981-3.077-4.1758-4.0969')); // ShopeePay (Simple Icons shopee)
  assert.ok(sub.includes('M86.43,54.84V70.21c0,1-.43,1.21-1.27.72')); // DANA (Wikimedia Commons)
  assert.ok(sub.includes('M600.69,277.94c-2.79-61.35-55.77-108.75-117.12-105.97')); // GoPay (Wikimedia Commons)
  assert.ok(sub.includes('M21.19,20.24a12.54,12.54,0,0,1-8.8,3.45')); // OVO (Wikimedia Commons)

  // Contact channels: all 3 rows use .nashira-icon-badge
  const contactSection = sub.slice(sub.indexOf('t.profile.contactChannels'), sub.indexOf('t.profile.quickTroubleshooting'));
  assert.equal((contactSection.match(/className="nashira-icon-badge"/g) || []).length, 3);

  // E-wallet modal rows: use .nashira-icon-badge without inline bg/fg style
  const ewalletStart = sub.indexOf('EWALLET_PROVIDERS.map');
  const ewalletEnd = sub.indexOf('t.profile.supportUploadProof', ewalletStart);
  const ewalletMap = sub.slice(ewalletStart, ewalletEnd);
  assert.ok(ewalletMap.includes('<span className="nashira-icon-badge shrink-0">'));
  assert.ok(!ewalletMap.includes('wallet.bg'));
  assert.ok(!ewalletMap.includes('wallet.fg'));
  assert.ok(ewalletMap.includes('Ketuk untuk salin nomor'));
});
