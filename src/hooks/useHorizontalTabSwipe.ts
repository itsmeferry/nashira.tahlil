import { useCallback, useEffect, useRef, useState, type RefObject, type TouchEvent as ReactTouchEvent } from 'react';

export interface HorizontalSwipeEvaluation {
  dx: number;
  dy: number;
  elapsedMs: number;
  minDistancePx?: number;
  axisDominanceRatio?: number;
  maxDurationMs?: number;
}

/**
 * Pure gesture classifier used by both the hook and unit tests.
 * Returns 'next' (swipe left), 'prev' (swipe right), or null when the gesture
 * looks like a vertical scroll, short tap, or ambiguous diagonal drag.
 */
export function resolveHorizontalTabSwipeDirection({
  dx,
  dy,
  elapsedMs,
  minDistancePx = 56,
  axisDominanceRatio = 1.35,
  maxDurationMs = 900,
}: HorizontalSwipeEvaluation): 'next' | 'prev' | null {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return null;
  if (elapsedMs < 0 || elapsedMs > maxDurationMs) return null;
  const absDx = Math.abs(dx);
  const absDy = Math.abs(dy);
  if (absDx < minDistancePx) return null;
  if (absDx <= absDy * axisDominanceRatio) return null;
  return dx < 0 ? 'next' : 'prev';
}

const INTERACTIVE_SWIPE_BLOCK_SELECTOR = [
  'input',
  'textarea',
  'select',
  'option',
  '[role="slider"]',
  '[data-no-tab-swipe="true"]',
  '.nashira-horizontal-strip',
].join(',');

function shouldIgnoreSwipeTarget(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return false;
  if (target.closest(INTERACTIVE_SWIPE_BLOCK_SELECTOR)) {
    return true;
  }

  let el: Element | null = target;
  while (el && el !== document.body && el !== document.documentElement) {
    if (el instanceof HTMLElement && el.scrollWidth > el.clientWidth + 4) {
      const style = window.getComputedStyle(el);
      if (style.overflowX === 'auto' || style.overflowX === 'scroll') {
        return true;
      }
    }
    el = el.parentElement;
  }
  return false;
}

/**
 * Smoothly scrolls an active tab button horizontally into view inside its own
 * tab bar container ONLY (never scrolls the vertical page viewport).
 */
export function scrollActiveTabIntoBar<T extends string>(
  tabBarEl: HTMLElement | null,
  activeTab: T
): void {
  if (!tabBarEl || typeof window === 'undefined') return;
  if (tabBarEl.scrollWidth <= tabBarEl.clientWidth + 2) return;
  const escaped =
    typeof CSS !== 'undefined' && typeof CSS.escape === 'function'
      ? CSS.escape(activeTab)
      : activeTab.replace(/["\\]/g, '\\$&');
  const activeBtn = tabBarEl.querySelector<HTMLElement>(`[data-tab-id="${escaped}"]`);
  if (!activeBtn) return;

  const barRect = tabBarEl.getBoundingClientRect();
  const btnRect = activeBtn.getBoundingClientRect();
  const desiredLeft =
    tabBarEl.scrollLeft + (btnRect.left - barRect.left) - (barRect.width - btnRect.width) / 2;
  const maxScrollLeft = Math.max(0, tabBarEl.scrollWidth - tabBarEl.clientWidth);
  const clampedLeft = Math.max(0, Math.min(maxScrollLeft, desiredLeft));

  if (Math.abs(tabBarEl.scrollLeft - clampedLeft) < 2) return;
  const prefersReduced =
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  tabBarEl.scrollTo({
    left: clampedLeft,
    behavior: prefersReduced ? 'auto' : 'smooth',
  });
}

export interface UseHorizontalTabSwipeOptions<T extends string> {
  tabs: readonly T[];
  activeTab: T;
  onChangeTab: (tab: T) => void;
  enabled?: boolean;
  minDistancePx?: number;
  axisDominanceRatio?: number;
  tabBarRef?: RefObject<HTMLElement | null>;
}

export function useHorizontalTabSwipe<T extends string>({
  tabs,
  activeTab,
  onChangeTab,
  enabled = true,
  minDistancePx = 56,
  axisDominanceRatio = 1.35,
  tabBarRef,
}: UseHorizontalTabSwipeOptions<T>) {
  const [transitionDir, setTransitionDir] = useState<'next' | 'prev' | null>(null);
  const prevTabIndexRef = useRef<number>(tabs.indexOf(activeTab));
  const gestureRef = useRef<{
    startX: number;
    startY: number;
    startAt: number;
    blocked: boolean;
  } | null>(null);

  useEffect(() => {
    const nextIdx = tabs.indexOf(activeTab);
    const prevIdx = prevTabIndexRef.current;
    if (nextIdx !== -1 && prevIdx !== -1 && nextIdx !== prevIdx) {
      setTransitionDir(nextIdx > prevIdx ? 'next' : 'prev');
    }
    if (nextIdx !== -1) {
      prevTabIndexRef.current = nextIdx;
    }
    if (tabBarRef?.current) {
      scrollActiveTabIntoBar(tabBarRef.current, activeTab);
    }
  }, [activeTab, tabBarRef, tabs]);

  const onTouchStart = useCallback(
    (e: ReactTouchEvent<HTMLElement>) => {
      if (!enabled || e.touches.length !== 1) {
        gestureRef.current = null;
        return;
      }
      if (shouldIgnoreSwipeTarget(e.target)) {
        gestureRef.current = { startX: 0, startY: 0, startAt: 0, blocked: true };
        return;
      }
      const touch = e.touches[0];
      gestureRef.current = {
        startX: touch.clientX,
        startY: touch.clientY,
        startAt: Date.now(),
        blocked: false,
      };
    },
    [enabled]
  );

  const onTouchMove = useCallback((e: ReactTouchEvent<HTMLElement>) => {
    const state = gestureRef.current;
    if (!state || state.blocked || e.touches.length !== 1) return;
    const touch = e.touches[0];
    const absDx = Math.abs(touch.clientX - state.startX);
    const absDy = Math.abs(touch.clientY - state.startY);
    if (absDy > 14 && absDy > absDx * 1.15) {
      state.blocked = true;
    }
  }, []);

  const onTouchEnd = useCallback(
    (e: ReactTouchEvent<HTMLElement>) => {
      const state = gestureRef.current;
      gestureRef.current = null;
      if (!enabled || !state || state.blocked || e.changedTouches.length !== 1) return;

      const touch = e.changedTouches[0];
      const dx = touch.clientX - state.startX;
      const dy = touch.clientY - state.startY;
      const direction = resolveHorizontalTabSwipeDirection({
        dx,
        dy,
        elapsedMs: Date.now() - state.startAt,
        minDistancePx,
        axisDominanceRatio,
      });
      if (!direction) return;

      const currentIdx = tabs.indexOf(activeTab);
      if (currentIdx === -1) return;
      const targetIdx = direction === 'next' ? currentIdx + 1 : currentIdx - 1;
      if (targetIdx < 0 || targetIdx >= tabs.length) return;

      setTransitionDir(direction);
      onChangeTab(tabs[targetIdx]);
    },
    [activeTab, axisDominanceRatio, enabled, minDistancePx, onChangeTab, tabs]
  );

  const onTouchCancel = useCallback(() => {
    gestureRef.current = null;
  }, []);

  const panelAnimationClass =
    transitionDir === 'next'
      ? 'nashira-tab-slide-next'
      : transitionDir === 'prev'
        ? 'nashira-tab-slide-prev'
        : '';

  return {
    swipeHandlers: {
      onTouchStart,
      onTouchMove,
      onTouchEnd,
      onTouchCancel,
    },
    panelAnimationClass,
    transitionDir,
  };
}
