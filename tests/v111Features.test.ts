import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';
import {
  CORE_REACTION_EMOTICONS,
  EXTENDED_REACTION_EMOTICONS,
  NASHIRA_EMOTICON_PACK,
  encodeEmoticonComment,
  getEmoticonById,
  getEmoticonByReactionType,
  parseEmoticonComment,
} from '../src/data/emoticons.ts';
import { PRAYER_REACTION_META } from '../src/services/prayerRoomUtils.ts';

function readText(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v1.3.1 release metadata, versionCode 104065, README & CHANGELOG alignment', () => {
  assert.equal(NASHIRA_VERSION, '1.4.16');
  assert.equal(compareAppVersions('1.1.0', 'v1.4.16'), 1);

  const pkg = JSON.parse(readText('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.16');

  const versionJson = JSON.parse(readText('public/version.json')) as {
    version: string;
    versionCode: number;
    tagName: string;
    targetPackageId: string;
    apkDownloadUrl: string;
    releaseNotesUrl: string;
  };
  assert.equal(versionJson.version, '1.4.16');
  assert.equal(versionJson.versionCode, 104165);
  assert.equal(versionJson.tagName, 'v1.4.16');
  assert.equal(versionJson.targetPackageId, 'com.nashira.fsw');
  assert.ok(versionJson.apkDownloadUrl.includes('v1.4.16/nashira-v1.4.16.apk'));
  assert.ok(versionJson.releaseNotesUrl.includes('releases/tag/v1.4.16'));

  const workflow = readText('.github/workflows/release-apk.yml') + readText('scripts/prepare-android.py') + readText('scripts/configure-signing.py') + readText('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('"1.4.6": 104065'));

  const readme = readText('README.md');
  assert.ok(/VERSION-V1\.4\.16/i.test(readme));
  assert.ok(readme.includes('CHANGELOG.md'));

  const changelog = readText('CHANGELOG.md');
  assert.ok(changelog.includes('v1.4.6'));
});

test('10 NASHIRA 3D Glossy Clay emoticons exist offline (webp_96, webp_256, manifest.json) with safe token roundtrip', () => {
  assert.equal(NASHIRA_EMOTICON_PACK.length, 10);
  assert.equal(CORE_REACTION_EMOTICONS.length, 3);
  assert.equal(EXTENDED_REACTION_EMOTICONS.length, 7);

  const manifestPath = path.join(process.cwd(), 'public/assets/emoticons/manifest.json');
  assert.ok(fs.existsSync(manifestPath), 'Missing public/assets/emoticons/manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8')) as {
    emoticons: Array<{ id: string; is_core: boolean }>;
  };
  assert.equal(manifest.emoticons.length, 10);
  assert.equal(manifest.emoticons.filter((e) => e.is_core).length, 3);
  assert.equal(manifest.emoticons.filter((e) => !e.is_core).length, 7);

  for (const emo of NASHIRA_EMOTICON_PACK) {
    const p96 = path.join(process.cwd(), 'public', emo.webp96.replace(/^\//, ''));
    const p256 = path.join(process.cwd(), 'public', emo.webp256.replace(/^\//, ''));
    assert.ok(fs.existsSync(p96), `Missing webp_96: ${p96}`);
    assert.ok(fs.existsSync(p256), `Missing webp_256: ${p256}`);

    const token = encodeEmoticonComment(emo.id);
    assert.equal(token, `[emoticon:${emo.id}]`);
    assert.ok(token.length <= 240);
    assert.equal(parseEmoticonComment(token)?.id, emo.id);
    assert.equal(getEmoticonById(emo.id)?.webp96, emo.webp96);
    assert.equal(getEmoticonByReactionType(emo.reactionType).id, emo.id);
  }

  assert.equal(parseEmoticonComment('[emoticon:99-tidak-ada]'), null);
  assert.throws(() => encodeEmoticonComment('unknown-emoticon'));
  assert.equal(PRAYER_REACTION_META.length, 10);
  assert.equal(PRAYER_REACTION_META.filter((r) => r.isCore).length, 3);
});

test('PrayerRoomView uses custom 3D emoticons, eager core loading, 36x36 floating bar + expand, and 2-tab WhatsApp picker', () => {
  const src = readText('src/features/community/PrayerRoomView.tsx');
  assert.ok(src.includes('/assets/emoticons/webp_96/01-aamiin.webp'));
  assert.ok(src.includes('rx.webp96'));
  assert.ok(src.includes('rx.webp256'));
  assert.ok(src.includes("loading={rx.isCore ? 'eager' : 'lazy'}"));
  assert.ok(src.includes('loading="eager"'));
  assert.ok(src.includes('w-5 h-5 object-contain select-none pointer-events-none'));
  assert.ok(src.includes('w-9 h-9 object-contain select-none pointer-events-none'));
  assert.ok(src.includes('data-reaction-expand-btn="true"'));
  assert.ok(src.includes('data-picker-tab="stickers"'));
  assert.ok(src.includes('data-picker-tab="emoticons"'));
  assert.ok(src.includes('grid-cols-4'));
  assert.ok(src.includes('grid-cols-5'));
  assert.ok(src.includes('data-emoticon-picker-grid="true"'));
  assert.ok(src.includes('data-emoticon-comment="true"'));
  assert.ok(src.includes('NASHIRA_EMOTICON_PACK'));
  assert.equal(src.includes('ChevronDown'), false);
  assert.equal(src.includes('border-t'), true); // only inside modals/sheets, not action bar
  assert.equal(src.includes('<span className="text-sm leading-none">🤲</span>'), false);
});
