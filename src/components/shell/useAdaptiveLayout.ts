import { useEffect, useState } from 'react';
import { BREAKPOINTS_PX } from '../../design-system/tokens';

export type ShellNavigationMode = 'bottom-bar' | 'rail' | 'sidebar';
export type ViewportSizeClass = 'compact' | 'medium' | 'expanded';
export type FoldablePosture = 'standard' | 'foldable-dual-pane' | 'foldable-tabletop';
export type DeviceCategory = 'phone' | 'tablet' | 'foldable' | 'desktop';

export const NAVIGATION_RAIL_WIDTH_PX = 96;
export const SIDEBAR_WIDTH_PX = 276;
export const DEFAULT_HINGE_SAFE_GAP_PX = 24;

export interface ViewportSegment {
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DualPaneGeometry {
  leftSegmentWidthPx: number;
  primaryPaneWidthPx: number;
  hingeLeftPx: number;
  hingeGapPx: number;
  rightSegmentLeftPx: number;
  rightSegmentWidthPx: number;
}

export interface VerticalPaneGeometry {
  topSegmentHeightPx: number;
  hingeTopPx: number;
  hingeGapPx: number;
  bottomSegmentTopPx: number;
  bottomSegmentHeightPx: number;
}

export interface AdaptiveLayoutState {
  width: number;
  height: number;
  sizeClass: ViewportSizeClass;
  deviceCategory: DeviceCategory;
  navigationMode: ShellNavigationMode;
  posture: FoldablePosture;
  keyboardOpen: boolean;
  hingeGapPx: number;
  dualPane: DualPaneGeometry | null;
  verticalPane: VerticalPaneGeometry | null;
}

export interface ResolveShellLayoutParams {
  width: number;
  height: number;
  isCoarsePointer?: boolean;
  canHover?: boolean;
  maxTouchPoints?: number;
  isTabletUserAgent?: boolean;
  isFoldableDeviceHint?: boolean;
  devicePostureType?: 'continuous' | 'folded';
  segments?: readonly ViewportSegment[];
  isDualHorizontalSegments?: boolean;
  isDualVerticalSegments?: boolean;
  isDeviceFolded?: boolean;
  hingeGapPx?: number;
  keyboardOpen?: boolean;
}

/**
 * Adaptive Layout Classification Rules (NASHIRA v2.0 — Task 01 Revision):
 *
 * 1. Foldable (segments >= 2, devicePosture='folded', or foldable device posture API):
 *    - Dual horizontal segments -> posture 'foldable-dual-pane', 'rail', explicit 2-pane geometry excluding hinge.
 *    - Dual vertical segments or devicePosture='folded' -> posture 'foldable-tabletop',
 *      'bottom-bar' when folded to compact cover screen (< 600px without dual segments), else 'rail'.
 *    - Foldable unfolded single screen (>= 600px) -> 'rail'.
 * 2. Phone (width < 600px without multi-segment split):
 *    - deviceCategory 'phone', navigationMode 'bottom-bar'.
 * 3. Tablet (600px–1023px OR width >= 1024px with tablet signals: tablet UA, coarse touch primary
 *    without hover, or touch-only maxTouchPoints > 0 without hover):
 *    - deviceCategory 'tablet', navigationMode 'rail' (stays Navigation Rail even at 1024px/1280px landscape).
 * 4. Desktop Web (width >= 1024px without foldable/tablet signals, e.g. fine pointer + hover):
 *    - deviceCategory 'desktop', navigationMode 'sidebar'.
 */
export function resolveShellLayout(params: ResolveShellLayoutParams): AdaptiveLayoutState {
  const {
    width,
    height,
    isCoarsePointer,
    canHover,
    maxTouchPoints = 0,
    isTabletUserAgent = false,
    isFoldableDeviceHint = false,
    devicePostureType,
    segments,
    isDualHorizontalSegments = false,
    isDualVerticalSegments = false,
    isDeviceFolded = false,
    hingeGapPx: explicitHingeGapPx = 0,
    keyboardOpen = false,
  } = params;

  const sizeClass: ViewportSizeClass =
    width < BREAKPOINTS_PX.medium
      ? 'compact'
      : width < BREAKPOINTS_PX.expanded
        ? 'medium'
        : 'expanded';

  let hasHorizontalSegments = isDualHorizontalSegments;
  let hasVerticalSegments = isDualVerticalSegments;
  let dualPane: DualPaneGeometry | null = null;
  let verticalPane: VerticalPaneGeometry | null = null;
  let hingeGapPx = explicitHingeGapPx;

  if (Array.isArray(segments) && segments.length >= 2) {
    const first = segments[0];
    const second = segments[1];
    if (second.left >= first.left + first.width) {
      hasHorizontalSegments = true;
      const measuredGap = Math.max(0, second.left - (first.left + first.width));
      const safeGap = Math.max(measuredGap, DEFAULT_HINGE_SAFE_GAP_PX);
      const extraEachSide = Math.floor((safeGap - measuredGap) / 2);
      hingeGapPx = measuredGap;
      dualPane = {
        leftSegmentWidthPx: Math.max(0, first.width - extraEachSide),
        primaryPaneWidthPx: Math.max(200, first.width - NAVIGATION_RAIL_WIDTH_PX - extraEachSide),
        hingeLeftPx: first.left + first.width - extraEachSide,
        hingeGapPx: safeGap,
        rightSegmentLeftPx: second.left + extraEachSide,
        rightSegmentWidthPx: Math.max(200, second.width - extraEachSide),
      };
    } else if (second.top >= first.top + first.height) {
      hasVerticalSegments = true;
      const measuredGap = Math.max(0, second.top - (first.top + first.height));
      const safeGap = Math.max(measuredGap, DEFAULT_HINGE_SAFE_GAP_PX);
      const extraEachSide = Math.floor((safeGap - measuredGap) / 2);
      hingeGapPx = measuredGap;
      verticalPane = {
        topSegmentHeightPx: Math.max(160, first.height - extraEachSide),
        hingeTopPx: first.top + first.height - extraEachSide,
        hingeGapPx: safeGap,
        bottomSegmentTopPx: second.top + extraEachSide,
        bottomSegmentHeightPx: Math.max(160, second.height - extraEachSide),
      };
    }
  } else if (hasHorizontalSegments) {
    const safeGap = Math.max(explicitHingeGapPx, DEFAULT_HINGE_SAFE_GAP_PX);
    const leftSegWidth = Math.max(280, Math.floor((width - safeGap) / 2));
    const rightSegWidth = Math.max(240, width - leftSegWidth - safeGap);
    hingeGapPx = explicitHingeGapPx;
    dualPane = {
      leftSegmentWidthPx: leftSegWidth,
      primaryPaneWidthPx: Math.max(200, leftSegWidth - NAVIGATION_RAIL_WIDTH_PX),
      hingeLeftPx: leftSegWidth,
      hingeGapPx: safeGap,
      rightSegmentLeftPx: leftSegWidth + safeGap,
      rightSegmentWidthPx: rightSegWidth,
    };
  } else if (hasVerticalSegments) {
    const safeGap = Math.max(explicitHingeGapPx, DEFAULT_HINGE_SAFE_GAP_PX);
    const topSegHeight = Math.max(200, Math.floor((height - safeGap) / 2));
    const bottomSegHeight = Math.max(180, height - topSegHeight - safeGap);
    hingeGapPx = explicitHingeGapPx;
    verticalPane = {
      topSegmentHeightPx: topSegHeight,
      hingeTopPx: topSegHeight,
      hingeGapPx: safeGap,
      bottomSegmentTopPx: topSegHeight + safeGap,
      bottomSegmentHeightPx: bottomSegHeight,
    };
  }

  const foldedByPosture = isDeviceFolded || devicePostureType === 'folded';
  let posture: FoldablePosture = 'standard';
  if (hasHorizontalSegments) {
    posture = 'foldable-dual-pane';
  } else if (hasVerticalSegments || foldedByPosture) {
    posture = 'foldable-tabletop';
  }

  const hasTouchPrimaryTabletSignal =
    isTabletUserAgent ||
    (isCoarsePointer === true && canHover !== true) ||
    (canHover === false && maxTouchPoints > 0);

  const isFoldable = posture !== 'standard' || isFoldableDeviceHint;

  let deviceCategory: DeviceCategory;
  let navigationMode: ShellNavigationMode;

  if (isFoldable) {
    deviceCategory = 'foldable';
    if (width < BREAKPOINTS_PX.medium && !hasHorizontalSegments && !hasVerticalSegments) {
      navigationMode = 'bottom-bar';
    } else {
      navigationMode = 'rail';
    }
  } else if (width < BREAKPOINTS_PX.medium) {
    deviceCategory = 'phone';
    navigationMode = 'bottom-bar';
  } else if (width < 1024 || hasTouchPrimaryTabletSignal) {
    deviceCategory = 'tablet';
    navigationMode = 'rail';
  } else {
    deviceCategory = 'desktop';
    navigationMode = 'sidebar';
  }

  return {
    width,
    height,
    sizeClass,
    deviceCategory,
    navigationMode,
    posture,
    keyboardOpen,
    hingeGapPx,
    dualPane,
    verticalPane,
  };
}

function detectTabletUserAgent(): boolean {
  if (typeof navigator === 'undefined') return false;
  const ua = navigator.userAgent || '';
  if (/\b(iPad|Tablet|PlayBook|Silk)\b/i.test(ua)) return true;
  if (/Android/i.test(ua) && !/Mobile/i.test(ua)) return true;
  if (/Macintosh/i.test(ua) && (navigator.maxTouchPoints ?? 0) > 1) return true;
  return false;
}

function readCurrentLayout(): AdaptiveLayoutState {
  if (typeof window === 'undefined') {
    return resolveShellLayout({ width: 1280, height: 800, canHover: true, isCoarsePointer: false });
  }

  const width = window.innerWidth;
  const height = window.innerHeight;

  const vv = window.visualViewport as
    | (VisualViewport & { segments?: ViewportSegment[] })
    | null;
  const segments = vv?.segments;

  const isDualHorizontalSegments =
    !Array.isArray(segments) && window.matchMedia
      ? window.matchMedia('(horizontal-viewport-segments: 2)').matches
      : false;
  const isDualVerticalSegments =
    !Array.isArray(segments) && window.matchMedia
      ? window.matchMedia('(vertical-viewport-segments: 2)').matches
      : false;

  const isCoarsePointer = window.matchMedia
    ? window.matchMedia('(pointer: coarse)').matches
    : undefined;
  const canHover = window.matchMedia
    ? window.matchMedia('(hover: hover)').matches
    : undefined;
  const maxTouchPoints = typeof navigator !== 'undefined' ? (navigator.maxTouchPoints ?? 0) : 0;
  const isTabletUserAgent = detectTabletUserAgent();

  const navWithPosture = navigator as Navigator & {
    devicePosture?: { type?: 'continuous' | 'folded' };
  };
  const devicePostureType = navWithPosture.devicePosture?.type;

  const activeEl = document.activeElement;
  const isTextInputFocused = Boolean(
    activeEl &&
      (activeEl.tagName === 'INPUT' ||
        activeEl.tagName === 'TEXTAREA' ||
        activeEl.tagName === 'SELECT' ||
        (activeEl as HTMLElement).isContentEditable)
  );
  const keyboardOpen = Boolean(
    vv &&
      width < BREAKPOINTS_PX.medium &&
      vv.height < height * 0.74 &&
      isTextInputFocused
  );

  return resolveShellLayout({
    width,
    height,
    isCoarsePointer,
    canHover,
    maxTouchPoints,
    isTabletUserAgent,
    devicePostureType,
    segments,
    isDualHorizontalSegments,
    isDualVerticalSegments,
    isDeviceFolded: devicePostureType === 'folded',
    keyboardOpen,
  });
}

export function useAdaptiveLayout(): AdaptiveLayoutState {
  const [layout, setLayout] = useState<AdaptiveLayoutState>(() => readCurrentLayout());

  useEffect(() => {
    if (typeof window === 'undefined') return;

    const update = () => {
      setLayout(readCurrentLayout());
    };

    update();
    window.addEventListener('resize', update);
    window.addEventListener('orientationchange', update);
    window.addEventListener('focusin', update);
    window.addEventListener('focusout', update);

    const vv = window.visualViewport;
    if (vv) {
      vv.addEventListener('resize', update);
    }

    const navWithPosture = navigator as Navigator & {
      devicePosture?: EventTarget & { type?: string };
    };
    const postureTarget = navWithPosture.devicePosture;
    if (postureTarget?.addEventListener) {
      postureTarget.addEventListener('change', update);
    }

    return () => {
      window.removeEventListener('resize', update);
      window.removeEventListener('orientationchange', update);
      window.removeEventListener('focusin', update);
      window.removeEventListener('focusout', update);
      if (vv) {
        vv.removeEventListener('resize', update);
      }
      if (postureTarget?.removeEventListener) {
        postureTarget.removeEventListener('change', update);
      }
    };
  }, []);

  return layout;
}
