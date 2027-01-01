import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';
import {
  SANTRI_STICKER_PACK,
  encodeStickerComment,
  getStickerById,
  parseStickerComment,
} from '../src/data/stickers.ts';
import { UNIFORM_INNER_RATIO } from '../src/components/profile/avatarFrames.ts';

function readText(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

function walkFiles(dir: string): string[] {
  const results: string[] = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      results.push(...walkFiles(full));
    } else if (/\.(ts|tsx)$/.test(entry.name)) {
      results.push(full);
    }
  }
  return results;
}

test('v1.3.1 release metadata, versionCode 104065, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.13');
  assert.equal(compareAppVersions('1.0.17-rc', 'v1.4.13'), 1);

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.13');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
  };
  assert.equal(versionJson.version, '1.4.13');
  assert.equal(versionJson.versionCode, 104135);
  assert.equal(versionJson.tagName, 'v1.4.13');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.13/nashira-v1.4.13.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.13'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('"1.4.6": 104065'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.13/i.test(readme));
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [1.1.0]'));
});

test('v1.1.0 Santri 3D Clay sticker pack has 19 unique offline assets and safe token roundtrip', () => {
  assert.equal(SANTRI_STICKER_PACK.length, 19);
  const ids = new Set<string>();
  for (const sticker of SANTRI_STICKER_PACK) {
    assert.ok(!ids.has(sticker.id), `Duplicate sticker id: ${sticker.id}`);
    ids.add(sticker.id);

    const diskPath = path.join(process.cwd(), 'public', sticker.webp256.replace(/^\//, ''));
    assert.ok(fs.existsSync(diskPath), `Missing sticker asset: ${diskPath}`);

    const encoded = encodeStickerComment(sticker.id);
    assert.equal(encoded, `[stiker:${sticker.id}]`);
    assert.ok(encoded.length >= 2 && encoded.length <= 240);

    const parsed = parseStickerComment(encoded);
    assert.equal(parsed?.id, sticker.id);
    assert.equal(getStickerById(sticker.id)?.webp256, sticker.webp256);
  }
  assert.ok(fs.existsSync(path.join(process.cwd(), 'public/assets/stickers/manifest.json')));
  assert.equal(parseStickerComment('[stiker:99-tidak-ada]'), null);
  assert.equal(parseStickerComment('Aamiin ya Rabbal Alamin'), null);
  assert.throws(() => encodeStickerComment('invalid-id'));
});

test('v1.1.0 Insight Share Studio assets, portal modal, 1:1 crop rule, 84x84 logo & Hijri/Jawa dates', () => {
  for (const rel of [
    'public/assets/mosque-silhouette.png',
    'public/assets/nashira-mosque-twin-final.png',
    'public/assets/nashira-mosque-grand-silhouette.png',
    'public/assets/nashira-logo-128.png',
  ]) {
    assert.ok(fs.existsSync(path.join(process.cwd(), rel)), `Missing asset: ${rel}`);
  }

  const studioSrc = readText('src/components/InsightShareStudioModal.tsx');
  assert.ok(studioSrc.includes('createPortal('));
  assert.ok(studioSrc.includes('z-50'));
  assert.ok(studioSrc.includes('z-[60]'));
  assert.ok(studioSrc.includes('targetImg.naturalHeight * 0.90'));
  assert.ok(studioSrc.includes('H - 36'));
  assert.ok(studioSrc.includes('padX + boxSize + 22'));
  assert.ok(studioSrc.includes('navigator.share'));
  assert.ok(studioSrc.includes('1080, h: 1920'));
  assert.ok(studioSrc.includes('1080, h: 1350'));
  assert.ok(studioSrc.includes('1080, h: 1080'));
  assert.ok(studioSrc.includes('getJavaneseMonthName'));
  assert.ok(studioSrc.includes('calculateWetonNeptu'));
  assert.ok(studioSrc.includes('../../shared/domain/models'));

  const berandaSrc = readText('src/features/dashboard/BerandaView.tsx');
  assert.ok(berandaSrc.includes('InsightShareStudioModal'));
  assert.ok(berandaSrc.includes('/assets/mosque-silhouette.png'));
  assert.ok(berandaSrc.includes('data-home-mosque-silhouette="true"'));
});

test('v1.1.0 PrayerRoomView upgrades, uniform 48x48 avatars, trimmed bottom padding & dynamic hero backdrops', () => {
  assert.equal(UNIFORM_INNER_RATIO, 0.61);

  const framedSrc = readText('src/components/profile/FramedAvatar.tsx');
  assert.ok(framedSrc.includes('uniformFrameSlot'));

  const prayerSrc = readText('src/features/community/PrayerRoomView.tsx');
  assert.ok(prayerSrc.includes('className="space-y-4"'));
  assert.ok(prayerSrc.includes('komunitas-list-top'));
  assert.equal(prayerSrc.includes('pb-28'), false);
  assert.equal(prayerSrc.includes('ChevronDown'), false);
  assert.ok(prayerSrc.includes('w-12 h-12 rounded-full flex items-center justify-center shrink-0'));
  assert.ok(prayerSrc.includes('uniformFrameSlot'));
  assert.ok(prayerSrc.includes('data-reaction-chip='));
  assert.ok(prayerSrc.includes('data-reaction-picker="true"'));
  assert.ok(prayerSrc.includes('fixed z-[70]'));
  assert.ok(prayerSrc.includes('data-sticker-toggle-btn="true"'));
  assert.ok(prayerSrc.includes('data-sticker-picker-grid="true"'));
  assert.ok(prayerSrc.includes('data-sticker-comment="true"'));
  assert.ok(prayerSrc.includes('w-28 h-28 object-contain'));
  assert.ok(prayerSrc.includes('SANTRI_STICKER_PACK'));
  assert.ok(prayerSrc.includes('commentDraft.trim().length > 0'));

  const backdropSrc = readText('src/components/profile/DynamicProfileHeroBackdrop.tsx');
  assert.ok(backdropSrc.includes("frameId === 'none'"));
  for (const frameId of [
    'emerald-minimal',
    'cahaya-tilawah',
    'istiqomah-dzikir',
    'khatam-majelis',
    'verified-seal',
  ]) {
    assert.ok(
      backdropSrc.includes(`data-profile-hero-motif="${frameId}"`),
      `Missing backdrop motif for frame ${frameId}`
    );
  }

  const profileSubSrc = readText('src/features/settings/ManageProfileView.tsx');
  assert.ok(profileSubSrc.includes('data-profile-hero-card="true"'));
  assert.equal(profileSubSrc.includes('nashira-hero-geo'), false);

  const lainnyaSrc = readText('src/features/settings/LainnyaView.tsx');
  assert.ok(lainnyaSrc.includes('<DynamicProfileHeroBackdrop'));

  // Global hygiene audit
  for (const file of walkFiles(path.join(process.cwd(), 'src'))) {
    const content = fs.readFileSync(file, 'utf8');
    assert.equal(/<select\b/.test(content), false, `Found native <select> in ${file}`);
    assert.equal(/Minta Doa/.test(content), false, `Found "Minta Doa" in ${file}`);
    assert.equal(/\bSparkles\b/.test(content), false, `Found Sparkles in ${file}`);
  }
});
