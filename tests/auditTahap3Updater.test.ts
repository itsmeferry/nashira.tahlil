import assert from 'node:assert/strict';
import test from 'node:test';
import {
  APK_UPDATE_CACHE_KEY,
  compareAppVersions,
  isPrereleaseVersion,
  loadCachedApkCheck,
  selectLatestReleaseFromList,
  type GitHubReleasePayload,
} from '../src/services/apkUpdateService';

function release(tag: string, prerelease: boolean, draft = false): GitHubReleasePayload {
  return {
    tag_name: tag,
    name: `NASHIRA ${tag}`,
    body: 'Catatan rilis',
    draft,
    prerelease,
    published_at: '2026-12-30T00:00:00.000Z',
    html_url: `https://github.com/itsmeferry/nashira.tahlil/releases/tag/${tag}`,
    assets: [
      {
        name: `nashira-${tag}.apk`,
        browser_download_url: `https://example.com/${tag}.apk`,
        size: 1000,
      },
    ],
  };
}

test('tahap 3: update stable biasa tetap ditawarkan', () => {
  assert.equal(compareAppVersions('1.4.6', 'v1.4.7'), 1);
  const picked = selectLatestReleaseFromList(
    [release('v1.4.7', false)],
    '2026-12-30T00:00:00.000Z',
    '1.4.6'
  );
  assert.equal(picked?.tagName, 'v1.4.7');
});

test('tahap 3: prerelease tidak ditawarkan ke instalasi stable', () => {
  const picked = selectLatestReleaseFromList(
    [release('v1.5.0-rc', true), release('v1.4.7', false), release('v1.4.8', false, true)],
    '2026-12-30T00:00:00.000Z',
    '1.4.7'
  );
  // v1.5.0-rc disaring (prerelease), v1.4.8 disaring (draft).
  assert.equal(picked?.tagName, 'v1.4.7');
  assert.equal(compareAppVersions('1.4.7', picked!.version), 0);

  // Tag ber-akhiran rc tetap disaring walau flag prerelease GitHub lupa diset.
  const picked2 = selectLatestReleaseFromList(
    [release('v1.5.0-rc', false)],
    '2026-12-30T00:00:00.000Z',
    '1.4.7'
  );
  assert.equal(picked2, null);
});

test('tahap 3: instalasi prerelease tetap boleh melihat prerelease', () => {
  const picked = selectLatestReleaseFromList(
    [release('v1.5.0-rc', true), release('v1.4.7', false)],
    '2026-12-30T00:00:00.000Z',
    '1.5.0-beta'
  );
  assert.equal(picked?.tagName, 'v1.5.0-rc');
});

test('tahap 3: -stable adalah tahap stable, di atas rc siklus sama', () => {
  assert.equal(isPrereleaseVersion('1.4.7-stable'), false);
  assert.equal(isPrereleaseVersion('1.4.7'), false);
  assert.equal(isPrereleaseVersion('1.4.9-rc'), true);
  assert.equal(compareAppVersions('1.4.9-rc', '1.4.7-stable'), 1);
  assert.equal(compareAppVersions('1.4.7-stable', '1.4.9-rc'), -1);
  assert.equal(compareAppVersions('1.4.7-stable', '1.4.8'), 1);
  assert.equal(compareAppVersions('1.4.8-stable', '1.4.7-stable'), -1);
});

test('tahap 3: versi sama tidak berputar menawarkan update', () => {
  assert.equal(compareAppVersions('1.4.7', 'v1.4.7'), 0);
  assert.equal(compareAppVersions('1.4.7', '1.4.7-stable'), 0);
  assert.equal(compareAppVersions('1.4.7-stable', '1.4.7'), 0);
  assert.equal(compareAppVersions('1.5.0-rc', 'v1.5.0-rc'), 0);
});

test('tahap 3: kandidat cache prerelease direvalidasi untuk instalasi stable', () => {
  const store = new Map<string, string>();
  store.set(
    APK_UPDATE_CACHE_KEY,
    JSON.stringify({
      status: 'update-available',
      checkedAt: '2026-12-30T00:00:00.000Z',
      release: {
        version: '1.5.0-rc',
        tagName: 'v1.5.0-rc',
        title: 'NASHIRA v1.5.0-rc',
        releaseNotes: 'Catatan rilis',
        publishedAt: '2026-12-30T00:00:00.000Z',
        htmlUrl: 'https://example.com',
        apkName: 'nashira-v1.5.0-rc.apk',
        apkDownloadUrl: 'https://example.com/rc.apk',
        apkSizeBytes: 1000,
      },
    })
  );
  const prevWindow = (globalThis as Record<string, unknown>).window;
  (globalThis as Record<string, unknown>).window = {
    localStorage: {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => store.set(key, val),
    },
  };
  try {
    const reconciled = loadCachedApkCheck('1.4.7');
    assert.equal(reconciled?.status, 'up-to-date');
  } finally {
    if (prevWindow === undefined) {
      delete (globalThis as Record<string, unknown>).window;
    } else {
      (globalThis as Record<string, unknown>).window = prevWindow;
    }
  }
});
