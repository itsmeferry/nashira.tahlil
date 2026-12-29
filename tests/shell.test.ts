import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import test from 'node:test';
import {
  PRIMARY_NAV_ITEMS,
  getPrimaryNavItem,
  isPrimaryNavId,
} from '../src/components/shell/navigationConfig.ts';
import {
  NAVIGATION_RAIL_WIDTH_PX,
  SIDEBAR_WIDTH_PX,
  resolveShellLayout,
} from '../src/components/shell/useAdaptiveLayout.ts';

const ROOT = process.cwd();

test('PRIMARY_NAV_ITEMS defines exact 5 destinations in approved order without Workspace Selector', () => {
  assert.equal(PRIMARY_NAV_ITEMS.length, 5);
  assert.deepEqual(
    PRIMARY_NAV_ITEMS.map((item) => item.id),
    ['beranda', 'bacaan', 'ibadah', 'komunitas', 'akun']
  );
  assert.deepEqual(
    PRIMARY_NAV_ITEMS.map((item) => item.label),
    ['Beranda', 'Bacaan', 'Ibadah', 'Komunitas', 'Profile']
  );

  assert.equal(isPrimaryNavId('beranda'), true);
  assert.equal(isPrimaryNavId('komunitas'), true);
  assert.equal(isPrimaryNavId('workspace'), false);
  assert.equal(getPrimaryNavItem('akun').label, 'Profile');
});

test('resolveShellLayout classifies Phone, Tablet (768/1024/1280), Desktop (1440), and Foldables', () => {
  // Android Phone portrait (< 600px)
  const phone = resolveShellLayout({
    width: 390,
    height: 844,
    isCoarsePointer: true,
    canHover: false,
    maxTouchPoints: 5,
  });
  assert.equal(phone.deviceCategory, 'phone');
  assert.equal(phone.navigationMode, 'bottom-bar');
  assert.equal(phone.sizeClass, 'compact');
  assert.equal(phone.posture, 'standard');

  // Tablet portrait 768px
  const tablet768 = resolveShellLayout({
    width: 768,
    height: 1024,
    isCoarsePointer: true,
    canHover: false,
    maxTouchPoints: 5,
  });
  assert.equal(tablet768.deviceCategory, 'tablet');
  assert.equal(tablet768.navigationMode, 'rail');
  assert.equal(tablet768.sizeClass, 'medium');

  // Tablet landscape 1024px (must stay Navigation Rail, NOT Desktop Sidebar)
  const tablet1024 = resolveShellLayout({
    width: 1024,
    height: 768,
    isCoarsePointer: true,
    canHover: false,
    maxTouchPoints: 5,
  });
  assert.equal(tablet1024.deviceCategory, 'tablet');
  assert.equal(tablet1024.navigationMode, 'rail');
  assert.equal(tablet1024.sizeClass, 'expanded');

  // Tablet landscape 1280px (wide touch tablet / iPad Pro must stay Navigation Rail)
  const tablet1280 = resolveShellLayout({
    width: 1280,
    height: 800,
    isCoarsePointer: true,
    canHover: false,
    maxTouchPoints: 5,
    isTabletUserAgent: true,
  });
  assert.equal(tablet1280.deviceCategory, 'tablet');
  assert.equal(tablet1280.navigationMode, 'rail');
  assert.equal(tablet1280.sizeClass, 'expanded');

  // Desktop Web 1440px (fine pointer + hover -> Persistent Sidebar even when browser exposes continuous posture)
  const desktop1440 = resolveShellLayout({
    width: 1440,
    height: 900,
    isCoarsePointer: false,
    canHover: true,
    maxTouchPoints: 0,
    devicePostureType: 'continuous',
  });
  assert.equal(desktop1440.deviceCategory, 'desktop');
  assert.equal(desktop1440.navigationMode, 'sidebar');
  assert.equal(desktop1440.sizeClass, 'expanded');
  assert.equal(desktop1440.posture, 'standard');

  // Foldable folded (compact outer cover screen < 600px)
  const foldableCover = resolveShellLayout({
    width: 374,
    height: 841,
    isFoldableDeviceHint: true,
    devicePostureType: 'continuous',
    isCoarsePointer: true,
    canHover: false,
  });
  assert.equal(foldableCover.deviceCategory, 'foldable');
  assert.equal(foldableCover.navigationMode, 'bottom-bar');

  // Foldable folded posture (half-open / dual vertical tabletop posture)
  const foldableFolded = resolveShellLayout({
    width: 1080,
    height: 900,
    devicePostureType: 'folded',
    isDeviceFolded: true,
    segments: [
      { left: 0, top: 0, width: 1080, height: 438 },
      { left: 0, top: 462, width: 1080, height: 438 },
    ],
  });
  assert.equal(foldableFolded.deviceCategory, 'foldable');
  assert.equal(foldableFolded.navigationMode, 'rail');
  assert.equal(foldableFolded.posture, 'foldable-tabletop');
  assert.ok(foldableFolded.verticalPane);
  assert.equal(foldableFolded.verticalPane.hingeGapPx, 24);
  assert.equal(foldableFolded.verticalPane.topSegmentHeightPx, 438);
  assert.equal(foldableFolded.verticalPane.bottomSegmentTopPx, 462);

  // Foldable unfolded (single continuous inner display >= 600px -> Navigation Rail)
  const foldableUnfoldedSingle = resolveShellLayout({
    width: 841,
    height: 700,
    isFoldableDeviceHint: true,
    devicePostureType: 'continuous',
    isCoarsePointer: true,
    canHover: false,
  });
  assert.equal(foldableUnfoldedSingle.deviceCategory, 'foldable');
  assert.equal(foldableUnfoldedSingle.navigationMode, 'rail');
  assert.equal(foldableUnfoldedSingle.posture, 'standard');

  // Foldable unfolded with dual horizontal segments & center hinge occlusion
  const foldableUnfoldedDual = resolveShellLayout({
    width: 1280,
    height: 800,
    segments: [
      { left: 0, top: 0, width: 626, height: 800 },
      { left: 654, top: 0, width: 626, height: 800 },
    ],
  });
  assert.equal(foldableUnfoldedDual.deviceCategory, 'foldable');
  assert.equal(foldableUnfoldedDual.navigationMode, 'rail');
  assert.equal(foldableUnfoldedDual.posture, 'foldable-dual-pane');
  assert.equal(foldableUnfoldedDual.hingeGapPx, 28);
  assert.ok(foldableUnfoldedDual.dualPane);
  assert.equal(foldableUnfoldedDual.dualPane.hingeLeftPx, 626);
  assert.equal(foldableUnfoldedDual.dualPane.rightSegmentLeftPx, 654);
  assert.equal(foldableUnfoldedDual.dualPane.hingeGapPx, 28);
  assert.equal(NAVIGATION_RAIL_WIDTH_PX, 96);
  assert.equal(SIDEBAR_WIDTH_PX, 276);
  assert.equal(foldableUnfoldedDual.dualPane.primaryPaneWidthPx, 626 - 96);
  assert.equal(foldableUnfoldedDual.dualPane.rightSegmentWidthPx, 626);

  // Fallback without posture or segment APIs at 1280px desktop
  const fallbackDesktop = resolveShellLayout({
    width: 1280,
    height: 800,
  });
  assert.equal(fallbackDesktop.posture, 'standard');
  assert.equal(fallbackDesktop.dualPane, null);
  assert.equal(fallbackDesktop.verticalPane, null);
  assert.equal(fallbackDesktop.navigationMode, 'sidebar');

  // Mobile virtual keyboard open hides bottom bar
  const phoneKeyboard = resolveShellLayout({
    width: 390,
    height: 844,
    isCoarsePointer: true,
    canHover: false,
    keyboardOpen: true,
  });
  assert.equal(phoneKeyboard.navigationMode, 'bottom-bar');
  assert.equal(phoneKeyboard.keyboardOpen, true);
});

test('NASHIRA v2.0 Task 01 files, typography, code quality refinements, and scope boundaries hold', () => {
  const requiredFiles = [
    'src/components/shell/navigationConfig.ts',
    'src/components/shell/useAdaptiveLayout.ts',
    'src/components/shell/TopAppBar.tsx',
    'src/components/shell/BottomNavigationBar.tsx',
    'src/components/shell/NavigationRail.tsx',
    'src/components/shell/NavigationSidebar.tsx',
    'src/components/shell/NeutralPagePlaceholder.tsx',
    'src/components/shell/AppShell.tsx',
    'src/components/shell/index.ts',
    'tests/shell.test.ts',
    'index.html',
    'src/index.css',
    'src/App.tsx',
  ];
  for (const rel of requiredFiles) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing Task 01 file: ${rel}`);
  }

  const indexHtml = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  assert.ok(indexHtml.includes('viewport-fit=cover'), 'index.html must include viewport-fit=cover');
  assert.ok(indexHtml.includes('Roboto'), 'index.html must load Roboto');
  assert.ok(indexHtml.includes('Noto+Naskh+Arabic'), 'index.html must load Noto Naskh Arabic');

  const indexCss = fs.readFileSync(path.join(ROOT, 'src/index.css'), 'utf8');
  assert.ok(indexCss.includes("'Roboto'"), 'src/index.css must use Roboto for Latin/UI text');
  assert.ok(
    indexCss.includes("font-family: 'Noto Naskh Arabic'"),
    'src/index.css must lead .font-arabic with Noto Naskh Arabic'
  );

  const sidebarTsx = fs.readFileSync(path.join(ROOT, 'src/components/shell/NavigationSidebar.tsx'), 'utf8');
  assert.ok(!sidebarTsx.includes('Global App Shell'), 'NavigationSidebar footer must not expose internal label');
  assert.ok(sidebarTsx.includes('rounded-[28px]'), 'NavigationSidebar must adopt rounded container surface');

  const bottomNavTsx = fs.readFileSync(path.join(ROOT, 'src/components/shell/BottomNavigationBar.tsx'), 'utf8');
  assert.ok(bottomNavTsx.includes('rounded-full'), 'BottomNavigationBar must adopt floating capsule styling');

  const railTsx = fs.readFileSync(path.join(ROOT, 'src/components/shell/NavigationRail.tsx'), 'utf8');
  assert.ok(railTsx.includes('rounded-[28px]'), 'NavigationRail must adopt rounded container styling');

  const appShellTsx = fs.readFileSync(path.join(ROOT, 'src/components/shell/AppShell.tsx'), 'utf8');
  assert.ok(
    appShellTsx.includes('pb-[var(--nashira-footer-clearance)]') ||
      appShellTsx.includes('pb-[calc(104px+env(safe-area-inset-bottom))]'),
    'AppShell must keep sufficient bottom clearance above floating rounded capsule bar'
  );

  assert.ok(fs.existsSync(path.join(ROOT, 'src/features/worship/IbadahHub.tsx')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/features/community/KomunitasHub.tsx')));
  assert.ok(fs.existsSync(path.join(ROOT, 'src/services/appStorageService.ts')));

  const appTsx = fs.readFileSync(path.join(ROOT, 'src/App.tsx'), 'utf8');
  assert.ok(appTsx.includes('AppShell'), 'src/App.tsx must render AppShell');
  assert.ok(!appTsx.includes('NashiraShell'), 'src/App.tsx must not import legacy NashiraShell');
  const globalToastTsx = fs.readFileSync(path.join(ROOT, 'src/components/GlobalToast.tsx'), 'utf8');
  assert.ok(
    appTsx.includes('GlobalToastHost') && globalToastTsx.includes('min(78vw, 240px)'),
    'Exit toast must wrap cleanly on viewports below 320px via GlobalToastHost'
  );
  for (const requiredRouteFeature of [
    'BerandaView',
    'BacaanHub',
    'IbadahHub',
    'KomunitasHub',
    'LainnyaView',
    'NotificationCenterModal',
  ]) {
    assert.ok(
      appTsx.includes(requiredRouteFeature),
      `App.tsx must integrate ${requiredRouteFeature} inside the 5 approved destinations`
    );
  }

  const komunitasTsx = fs.readFileSync(
    path.join(ROOT, 'src/features/community/KomunitasHub.tsx'),
    'utf8'
  );
  assert.ok(
    komunitasTsx.includes('data-komunitas-workspace-selector'),
    'Workspace Selector must live strictly inside KomunitasHub'
  );
  assert.ok(komunitasTsx.includes('JadwalView'), 'KomunitasHub must preserve JadwalView');
  assert.ok(komunitasTsx.includes('PetugasView'), 'KomunitasHub must preserve PetugasView');

  const ibadahTsx = fs.readFileSync(
    path.join(ROOT, 'src/features/worship/IbadahHub.tsx'),
    'utf8'
  );
  assert.ok(ibadahTsx.includes('PrayerCountdownTicker'), 'IbadahHub must reuse PrayerCountdownTicker');
  assert.ok(ibadahTsx.includes('PrayerReminderPanel'), 'IbadahHub must reuse PrayerReminderPanel');
  assert.ok(ibadahTsx.includes('RegionPickerModal'), 'IbadahHub must reuse RegionPickerModal');
  assert.ok(ibadahTsx.includes('HorizontalScrollMenu'), 'IbadahHub must wrap secondary services in HorizontalScrollMenu');

  assert.ok(fs.existsSync(path.join(ROOT, 'src/components/HorizontalScrollMenu.tsx')));
  assert.ok(
    !fs.existsSync(path.join(ROOT, 'src/components/FloatingTypographyPill.tsx')),
    'FloatingTypographyPill.tsx must be removed in v0.3.9-beta'
  );

  assert.ok(appShellTsx.includes('overflow-x-clip'), 'AppShell must use overflow-x-clip so sticky headers function');
  assert.ok(!appShellTsx.includes('overflow-x-hidden'), 'AppShell must not use overflow-x-hidden');

  const continuousReaderTsx = fs.readFileSync(
    path.join(ROOT, 'src/components/ContinuousReader.tsx'),
    'utf8'
  );
  assert.ok(
    continuousReaderTsx.includes("const isYasinReader = categoryKey === 'yasin'") &&
      continuousReaderTsx.includes('!isYasinReader || !isActiveTab || !autoScrollPlaying'),
    'Auto-scroll RAF in ContinuousReader must only run when Surah Yasin is open in active tab'
  );
  assert.ok(
    !continuousReaderTsx.includes('FloatingTypographyPill'),
    'ContinuousReader must NOT render cluttered bottom FloatingTypographyPill'
  );
  assert.ok(
    continuousReaderTsx.includes('onEditItem') && continuousReaderTsx.includes('onDeleteItem'),
    'ContinuousReader must support direct edit/delete callbacks on cards'
  );
  assert.ok(
    continuousReaderTsx.includes('--nashira-safe-top'),
    'ContinuousReader header must respect safe-area top inset'
  );

  const quranTsx = fs.readFileSync(path.join(ROOT, 'src/features/reading/QuranView.tsx'), 'utf8');
  assert.ok(quranTsx.includes('autoScroll'), 'QuranView must own Al-Qur’an-exclusive autoScroll');
  assert.ok(quranTsx.includes('onReaderActiveChange'), 'QuranView must report active reader state');
  assert.ok(
    !quranTsx.includes('FloatingTypographyPill'),
    'QuranView must not import or render FloatingTypographyPill'
  );

  const lainnyaTsx = fs.readFileSync(path.join(ROOT, 'src/features/settings/LainnyaView.tsx'), 'utf8');
  assert.ok(lainnyaTsx.includes('Android17Switch'), 'LainnyaView must use Android17Switch');
  assert.ok(
    lainnyaTsx.includes('themeSystem') && lainnyaTsx.includes('themeLight') && lainnyaTsx.includes('themeDark'),
    'LainnyaView theme chooser must include Sistem, Terang, and Gelap cards'
  );

  // v0.3.3-beta UX refinements: dynamic outline-to-filled navbar, rounded-blur strip, tidy Doa filter, clean prayer card, Tahlil merge & instant edit/delete
  assert.ok(bottomNavTsx.includes('renderDockIcon'), 'BottomNavigationBar must render outline idle & filled active icons');
  assert.ok(
    bottomNavTsx.includes("case 'ibadah'") && bottomNavTsx.includes("case 'komunitas'"),
    'BottomNavigationBar must define filled icons for all 5 routes including ibadah & komunitas'
  );

  const hScrollTsx = fs.readFileSync(path.join(ROOT, 'src/components/HorizontalScrollMenu.tsx'), 'utf8');
  assert.ok(
    hScrollTsx.includes('maskImage') && hScrollTsx.includes('backdrop-blur') && hScrollTsx.includes('rounded-full'),
    'HorizontalScrollMenu must use rounded clipping and frosted blur feather caps'
  );

  const dzikirDoaTsx = fs.readFileSync(path.join(ROOT, 'src/features/reading/DzikirDoaView.tsx'), 'utf8');
  assert.ok(dzikirDoaTsx.includes('HorizontalScrollMenu'), 'DzikirDoaView must wrap need filter chips in HorizontalScrollMenu');

  const berandaTsx = fs.readFileSync(path.join(ROOT, 'src/features/dashboard/BerandaView.tsx'), 'utf8');
  assert.ok(!berandaTsx.includes('handleResetLocation'), 'BerandaView prayer card must not render redundant reset/sync button');

  const tahlilTsx = fs.readFileSync(path.join(ROOT, 'src/features/reading/TahlilView.tsx'), 'utf8');
  assert.ok(!tahlilTsx.includes('GripVertical'), 'TahlilView custom editor must remove GripVertical grip dots');
  assert.ok(tahlilTsx.includes('Gabungkan Ayat / Bacaan?'), 'TahlilView must show merge confirmation modal on drop');
  assert.ok(
    tahlilTsx.includes('handleReaderDeleteItem') && tahlilTsx.includes('handleOpenReaderEdit'),
    'TahlilView must wire direct reader edit & delete creating instant custom Tahlil forks'
  );

  // v0.3.4-beta refinements: elliptical rounded fade mask, modern NotificationCenterModal w/ bidirectional swipes, Material You palette->dynamicColor off, & TopAppBar sub-menu promotion
  assert.ok(
    hScrollTsx.includes('radial-gradient(ellipse'),
    'HorizontalScrollMenu must use elliptical radial feather fade near < and >'
  );

  const notifModalTsx = fs.readFileSync(path.join(ROOT, 'src/components/NotificationCenterModal.tsx'), 'utf8');
  assert.ok(
    notifModalTsx.includes('Belum Dibaca') &&
      notifModalTsx.includes('Sudah Dibaca') &&
      notifModalTsx.includes('Diarsipkan') &&
      notifModalTsx.includes('Tandai semua dibaca') &&
      notifModalTsx.includes('onArchiveNotification') &&
      notifModalTsx.includes('onMarkOneUnread') &&
      notifModalTsx.includes('requestAnimationFrame') &&
      notifModalTsx.includes('translate3d'),
    'NotificationCenterModal must implement Unread/Read/Archived tabs, mark-all-read, and GPU-accelerated right read/unread & left archive/delete swipes'
  );

  assert.ok(
    lainnyaTsx.includes('if (dynamicColor) onChangeDynamicColor(false);'),
    'LainnyaView palette click must disable system dynamic color so chosen palette applies immediately'
  );

  assert.ok(
    appTsx.includes('onSubTitleChange={setBacaanSubTitle}') &&
      appTsx.includes('t.profile.themeDisplay') &&
      dzikirDoaTsx.includes('onSubTitleChange'),
    'App shell must promote active sub-menu titles into sticky TopAppBar'
  );

  // v0.3.9-beta structural checks: compact bottom reader/audio pills, Quran/Yasin-only autoScroll, Doa header pill, Komunitas cleanup, QuickPrefs speed slider + auto-close, top scroll reset, Back history stack, and 360px TopAppBar fit
  const bacaanHubTsx = fs.readFileSync(path.join(ROOT, 'src/features/reading/BacaanHub.tsx'), 'utf8');
  assert.ok(!bacaanHubTsx.includes('FloatingTypographyPill'));
  assert.ok(quranTsx.includes('isActiveTab = true') && quranTsx.includes('visibilitychange'));
  assert.ok(continuousReaderTsx.includes('bottom-[calc(74px+'));
  assert.ok(!quranTsx.includes('bottom-[calc(67px+'));
  assert.ok(
    continuousReaderTsx.includes('Android17Slider') &&
      continuousReaderTsx.includes('quickPrefsPointerDownRef') &&
      continuousReaderTsx.includes('!h-[38px]'),
    'ContinuousReader must use Android17Slider for playback speed, auto-close quickPrefs on scroll, and compact fullscreen action pill'
  );
  assert.ok(
    dzikirDoaTsx.includes('{posIdx + 1}/{totalInCat}') && dzikirDoaTsx.includes('rounded-full border'),
    'DzikirDoaView must unify pager counter and bookmark inside card top-right pill'
  );
  assert.ok(
    komunitasTsx.includes('workspaces.length > 1') && komunitasTsx.includes('4 Peran'),
    'KomunitasHub must hide single-workspace switcher chips and place 4-Role guides inline'
  );
  const topBarTsx = fs.readFileSync(
    path.join(ROOT, 'src/components/shell/TopAppBar.tsx'),
    'utf8'
  );
  assert.ok(
    appTsx.includes('navHistoryRef') &&
      appTsx.includes('window.scrollTo({ top: 0') &&
      topBarTsx.includes('text-[15px] sm:text-[22px]'),
    'App must maintain navHistoryRef back stack, reset scroll to top on navigation, and fit 360px TopAppBar titles cleanly'
  );
});
