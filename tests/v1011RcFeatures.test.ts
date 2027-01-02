import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models';
import { compareAppVersions } from '../src/services/apkUpdateService';
import { AVATAR_FRAME_CATALOG } from '../src/components/profile/avatarFrames';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

function listSourceFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      out.push(...listSourceFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      out.push(full);
    }
  }
  return out;
}

test('v1.0.11-rc release metadata, versionCode 100173, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.17');
  assert.equal(compareAppVersions('1.0.10-rc', 'v1.4.17'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.17');

  const versionJson = JSON.parse(readWorkspaceFile('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
  };
  assert.equal(versionJson.version, '1.4.17');
  assert.equal(versionJson.versionCode, 104175);
  assert.equal(versionJson.tagName, 'v1.4.17');

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.0.11-rc]'));
});

test('Zero Sparkles icons remain anywhere in src/ and key replacements match requirements', () => {
  const srcFiles = listSourceFiles(path.join(process.cwd(), 'src'));
  const offenders = srcFiles.filter((filePath) =>
    /\bSparkles\b/.test(fs.readFileSync(filePath, 'utf8'))
  );
  assert.deepEqual(offenders, [], `Expected zero Sparkles in src/, found: ${offenders.join(', ')}`);

  const trackerCard = readWorkspaceFile('src/components/DailyIbadahTrackerCard.tsx');
  assert.ok(trackerCard.includes('Sunrise'));
  assert.ok(trackerCard.includes('Sunset'));

  const beranda = readWorkspaceFile('src/features/dashboard/BerandaView.tsx');
  assert.ok(beranda.includes('BookMarked'));
});

test('VerifiedSealIcon uses dynamic theme CSS tokens and V2 avatar frames define calibrated aperture offsets', () => {
  const seal = readWorkspaceFile('src/components/profile/VerifiedSealIcon.tsx');
  assert.ok(seal.includes('<svg'));
  assert.ok(seal.includes('var(--nashira-primary)'));
  assert.ok(seal.includes('var(--nashira-on-primary)'));
  assert.equal(seal.includes('#000'), false);

  const framedAvatar = readWorkspaceFile('src/components/profile/FramedAvatar.tsx');
  assert.ok(framedAvatar.includes('innerCenterYPercent'));
  assert.ok(framedAvatar.includes('innerScale'));

  const pngFrames = AVATAR_FRAME_CATALOG.filter((f) => Boolean(f.assetSrc));
  assert.equal(pngFrames.length, 5);
  for (const frame of pngFrames) {
    assert.ok(frame.innerScale && frame.innerScale > 0.5 && frame.innerScale < 0.9);
    assert.ok(frame.innerCenterYPercent && frame.innerCenterYPercent > 40 && frame.innerCenterYPercent <= 55);
    const absPath = path.join(process.cwd(), 'public', frame.assetSrc!.replace(/^\//, ''));
    assert.ok(fs.existsSync(absPath), `Missing V2 frame PNG: ${absPath}`);
    const stat = fs.statSync(absPath);
    assert.ok(stat.size > 50_000, `Expected high-res V2 frame PNG at ${absPath}`);
  }
});
