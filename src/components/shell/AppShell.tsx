import type { ReactNode } from 'react';
import { BottomNavigationBar } from './BottomNavigationBar';
import { NavigationRail } from './NavigationRail';
import { NavigationSidebar } from './NavigationSidebar';
import { TopAppBar } from './TopAppBar';
import { PRIMARY_NAV_ITEMS, type PrimaryNavId } from './navigationConfig';
import { useAdaptiveLayout } from './useAdaptiveLayout';

export interface AppShellProps {
  activeNav: PrimaryNavId;
  onSelectNav: (id: PrimaryNavId) => void;
  pageTitle: string;
  pageSubtitle?: string;
  canGoBack?: boolean;
  onBack?: () => void;
  backLabel?: string;
  topBarLeadingAction?: ReactNode;
  topBarActions?: ReactNode;
  secondaryPane?: ReactNode;
  hideChrome?: boolean;
  hideTopBar?: boolean;
  navLabels?: Partial<Record<PrimaryNavId, string>>;
  brandTagline?: string;
  brandFooterSubtitle?: string;
  children: ReactNode;
}

/**
 * Global Adaptive App Shell for NASHIRA v2.0.
 * - Android Phone (< 600px): Material 3 Bottom Navigation Bar
 * - Tablet (600px–1023px or wide touch tablet >= 1024px): Adaptive Navigation Rail
 * - Foldable: Navigation Rail + hinge-safe dual-pane or tabletop split layout with fallback
 * - Web Desktop (>= 1024px non-tablet/non-foldable): Persistent Left Sidebar
 */
export function AppShell({
  activeNav,
  onSelectNav,
  pageTitle,
  pageSubtitle,
  canGoBack = false,
  onBack,
  backLabel,
  topBarLeadingAction,
  topBarActions,
  secondaryPane,
  hideChrome = false,
  hideTopBar = false,
  navLabels,
  brandTagline,
  brandFooterSubtitle,
  children,
}: AppShellProps) {
  const layout = useAdaptiveLayout();

  if (hideChrome) {
    return (
      <div
        data-device-category={layout.deviceCategory}
        data-nav-mode={layout.navigationMode}
        data-posture={layout.posture}
        className="min-h-dvh w-full flex flex-col overflow-x-clip"
        style={{
          backgroundColor: 'var(--nashira-bg)',
          color: 'var(--nashira-text)',
        }}
      >
        <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 pt-[max(env(safe-area-inset-top),var(--nashira-safe-top,0px))] pb-[max(24px,env(safe-area-inset-bottom),var(--nashira-safe-bottom,0px))]">
          {children}
        </main>
      </div>
    );
  }

  const isBottomBar = layout.navigationMode === 'bottom-bar';
  const isRail = layout.navigationMode === 'rail';
  const isSidebar = layout.navigationMode === 'sidebar';

  const mainBottomPadding =
    isBottomBar && !layout.keyboardOpen
      ? 'pb-[calc(104px+env(safe-area-inset-bottom))]'
      : 'pb-[max(24px,env(safe-area-inset-bottom),var(--nashira-safe-bottom,0px))]';

  const mainTopPadding = hideTopBar ? 'pt-0' : 'pt-6';

  const hasDualPane = layout.posture === 'foldable-dual-pane' && layout.dualPane !== null;
  const hasTabletopSplit = layout.posture === 'foldable-tabletop' && layout.verticalPane !== null;

  return (
    <div
      data-device-category={layout.deviceCategory}
      data-nav-mode={layout.navigationMode}
      data-posture={layout.posture}
      className="min-h-dvh w-full flex overflow-x-clip"
      style={{
        backgroundColor: 'var(--nashira-bg)',
        color: 'var(--nashira-text)',
      }}
    >
      {isSidebar && (
        <NavigationSidebar
          items={PRIMARY_NAV_ITEMS}
          activeId={activeNav}
          onSelect={onSelectNav}
          labels={navLabels}
          tagline={brandTagline}
          footerSubtitle={brandFooterSubtitle}
        />
      )}

      {isRail && (
        <NavigationRail
          items={PRIMARY_NAV_ITEMS}
          activeId={activeNav}
          onSelect={onSelectNav}
          labels={navLabels}
        />
      )}

      <div className="flex-1 min-w-0 flex flex-col">
        {!hideTopBar && (
          <TopAppBar
            title={pageTitle}
            subtitle={pageSubtitle}
            showBrandMark={isBottomBar && !canGoBack}
            canGoBack={canGoBack}
            onBack={onBack}
            backLabel={backLabel}
            leadingAction={topBarLeadingAction}
            actions={topBarActions}
          />
        )}

        {hasDualPane && layout.dualPane ? (
          <main
            data-foldable-split="dual-pane"
            className={`flex-1 w-full min-w-0 flex items-stretch ${mainTopPadding} ${mainBottomPadding}`}
          >
            <div
              data-foldable-pane="primary"
              className="min-w-0 px-4 sm:px-6 overflow-y-auto"
              style={{
                flex: `${layout.dualPane.primaryPaneWidthPx} 1 0%`,
              }}
            >
              {children}
            </div>

            <div
              aria-hidden="true"
              data-foldable-hinge="vertical"
              className="shrink-0 pointer-events-none select-none"
              style={{ width: `${layout.dualPane.hingeGapPx}px` }}
            />

            <div
              data-foldable-pane="secondary"
              className="min-w-0 px-4 sm:px-6 overflow-y-auto"
              style={{
                flex: `${layout.dualPane.rightSegmentWidthPx} 1 0%`,
              }}
            >
              {secondaryPane ?? null}
            </div>
          </main>
        ) : hasTabletopSplit && layout.verticalPane ? (
          <main
            data-foldable-split="tabletop"
            className={`flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 ${hideTopBar ? 'pt-0' : 'pt-4'} flex flex-col ${mainBottomPadding}`}
          >
            <div
              data-foldable-pane="upper"
              className="min-h-0 overflow-y-auto"
              style={{
                minHeight: `${Math.max(120, layout.verticalPane.topSegmentHeightPx - 80)}px`,
              }}
            >
              {children}
            </div>

            <div
              aria-hidden="true"
              data-foldable-hinge="horizontal"
              className="shrink-0 pointer-events-none select-none"
              style={{ height: `${layout.verticalPane.hingeGapPx}px` }}
            />

            {secondaryPane ? (
              <div data-foldable-pane="lower" className="min-h-0 flex-1 overflow-y-auto pt-2">
                {secondaryPane}
              </div>
            ) : null}
          </main>
        ) : (
          <main className={`flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 ${mainTopPadding} ${mainBottomPadding}`}>
            {children}
          </main>
        )}
      </div>

      {isBottomBar && (
        <BottomNavigationBar
          items={PRIMARY_NAV_ITEMS}
          activeId={activeNav}
          onSelect={onSelectNav}
          labels={navLabels}
          hidden={layout.keyboardOpen}
        />
      )}
    </div>
  );
}
