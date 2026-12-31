import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import { NASHIRA_VERSION } from '../shared/domain/models.ts';
import { compareAppVersions } from '../src/services/apkUpdateService.ts';
import { resolveHorizontalTabSwipeDirection } from '../src/hooks/useHorizontalTabSwipe.ts';
import { ALL_APPROVED_MENUS } from '../src/components/SemuaMenuModal.tsx';

function readWorkspaceFile(relPath: string): string {
  return fs.readFileSync(path.join(process.cwd(), relPath), 'utf8');
}

test('v0.4.1-beta historical release docs & active v1.0.1-rc CI versionCode 100013', () => {
  assert.equal(NASHIRA_VERSION, '1.4.12');
  assert.equal(compareAppVersions('0.4.1-beta', 'v1.4.12'), 1);

  const pkg = JSON.parse(readWorkspaceFile('package.json')) as { version: string };
  assert.equal(pkg.version, '1.4.12');

  const workflow = readWorkspaceFile('.github/workflows/release-apk.yml') + readWorkspaceFile('scripts/prepare-android.py') + readWorkspaceFile('scripts/configure-signing.py') + readWorkspaceFile('scripts/release-notes.py');
  assert.ok(workflow.includes('v1.4.6'));
  assert.ok(workflow.includes('104065'));

  const changelog = readWorkspaceFile('CHANGELOG.md');
  assert.ok(changelog.includes('docs/branding/docs/changelog.svg') || changelog.includes('## [0.4.1-beta]'));

  const readme = readWorkspaceFile('README.md');
  assert.ok(readme.includes('CHANGELOG.md'));
});

test('Improvement 1: Header Home 44px alignment & blurred/darkened header/footer scrims', () => {
  const topAppBar = readWorkspaceFile('src/components/shell/TopAppBar.tsx');
  assert.ok(topAppBar.includes('size={38}') && topAppBar.includes('variant="circle"'));
  assert.ok(topAppBar.includes('text-[20px] sm:text-[22px] font-semibold tracking-tight leading-none'));

  const headerChrome = readWorkspaceFile('src/components/shell/HeaderChrome.tsx');
  assert.ok(headerChrome.includes('h-[44px]'));
  assert.ok(headerChrome.includes('box-border'));

  const appSrc = readWorkspaceFile('src/App.tsx');
  assert.ok(appSrc.includes('w-[38px] h-[38px]'));

  const bottomNav = readWorkspaceFile('src/components/shell/BottomNavigationBar.tsx');
  assert.ok(bottomNav.includes('nashira-footer-scrim'));

  const css = readWorkspaceFile('src/index.css');
  assert.ok(css.includes('.nashira-header-scrim'));
  assert.ok(css.includes('.dark .nashira-header-scrim'));
  assert.ok(css.includes('.nashira-footer-scrim'));
  assert.ok(css.includes('.dark .nashira-footer-scrim'));
  assert.ok(css.includes('blur(14px)'));
  assert.ok(css.includes('.nashira-tab-slide-next'));
  assert.ok(css.includes('.nashira-tab-slide-prev'));
});

test('Improvement 2: resolveHorizontalTabSwipeDirection guards & view wiring', () => {
  // Swipe left (dx < 0) advances to next tab
  assert.equal(resolveHorizontalTabSwipeDirection({ dx: -80, dy: 10, elapsedMs: 200 }), 'next');
  // Swipe right (dx > 0) returns to previous tab
  assert.equal(resolveHorizontalTabSwipeDirection({ dx: 80, dy: -8, elapsedMs: 220 }), 'prev');
  // Short distance ignored
  assert.equal(resolveHorizontalTabSwipeDirection({ dx: -40, dy: 2, elapsedMs: 180 }), null);
  // Mostly vertical gesture ignored
  assert.equal(resolveHorizontalTabSwipeDirection({ dx: -70, dy: 65, elapsedMs: 220 }), null);
  // Too slow drag ignored
  assert.equal(resolveHorizontalTabSwipeDirection({ dx: -100, dy: 0, elapsedMs: 1200 }), null);

  const qibla = readWorkspaceFile('src/features/worship/QiblaCompassView.tsx');
  const noSwipeMatches = qibla.match(/data-no-tab-swipe="true"/g) ?? [];
  assert.ok(noSwipeMatches.length >= 2, 'Qibla dial and manual slider must block tab swipe');

  for (const relPath of [
    'src/features/reading/DzikirDoaView.tsx',
    'src/features/reading/KhutbahView.tsx',
    'src/features/worship/IbadahHub.tsx',
  ]) {
    const src = readWorkspaceFile(relPath);
    assert.ok(src.includes('useHorizontalTabSwipe'), `${relPath} must use useHorizontalTabSwipe`);
    assert.ok(src.includes('swipeHandlers'), `${relPath} must attach swipeHandlers`);
  }
});

test('Improvement 3: Zero duplicate icons across SemuaMenuModal, BerandaView tiles, and IbadahHub', () => {
  assert.equal(ALL_APPROVED_MENUS.length, 26);
  const allMenuIconSet = new Set(ALL_APPROVED_MENUS.map((item) => item.icon));
  assert.equal(
    allMenuIconSet.size,
    ALL_APPROVED_MENUS.length,
    'Every menu item in ALL_APPROVED_MENUS must have a unique icon'
  );

  const beranda = readWorkspaceFile('src/features/dashboard/BerandaView.tsx');
  const berandaBlockMatch = beranda.match(/menuUtamaTiles\s*=\s*\[([\s\S]*?)\]\s*as const;/);
  assert.ok(berandaBlockMatch, 'Could not locate menuUtamaTiles in BerandaView.tsx');
  const berandaIcons = [...berandaBlockMatch[1].matchAll(/icon:\s*([A-Za-z0-9_]+)/g)].map(
    (m) => m[1]
  );
  assert.equal(berandaIcons.length, 9);
  assert.equal(new Set(berandaIcons).size, berandaIcons.length, 'Beranda tiles must have unique icons');

  const ibadah = readWorkspaceFile('src/features/worship/IbadahHub.tsx');
  const ibadahIcons = [...ibadah.matchAll(/icon:\s*([A-Za-z0-9_]+)/g)].map((m) => m[1]);
  assert.equal(ibadahIcons.length, 13);
  assert.equal(new Set(ibadahIcons).size, ibadahIcons.length, 'IbadahHub tabs/pills must have unique icons');
});
