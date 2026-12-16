export { AppShell, type AppShellProps } from './AppShell';
export { BottomNavigationBar, type BottomNavigationBarProps } from './BottomNavigationBar';
export { NavigationRail, type NavigationRailProps } from './NavigationRail';
export { NavigationSidebar, type NavigationSidebarProps } from './NavigationSidebar';
export {
  NeutralPagePlaceholder,
  NeutralSecondaryPane,
  type NeutralPagePlaceholderProps,
} from './NeutralPagePlaceholder';
export {
  HeaderActionPill,
  HeaderPillDivider,
  HeaderScrimLayer,
} from './HeaderChrome';
export { TopAppBar, type TopAppBarProps } from './TopAppBar';
export {
  PRIMARY_NAV_ITEMS,
  getPrimaryNavItem,
  isPrimaryNavId,
  type PrimaryNavId,
  type PrimaryNavItem,
} from './navigationConfig';
export {
  DEFAULT_HINGE_SAFE_GAP_PX,
  NAVIGATION_RAIL_WIDTH_PX,
  SIDEBAR_WIDTH_PX,
  resolveShellLayout,
  useAdaptiveLayout,
  type AdaptiveLayoutState,
  type DeviceCategory,
  type DualPaneGeometry,
  type FoldablePosture,
  type ResolveShellLayoutParams,
  type ShellNavigationMode,
  type VerticalPaneGeometry,
  type ViewportSegment,
  type ViewportSizeClass,
} from './useAdaptiveLayout';
