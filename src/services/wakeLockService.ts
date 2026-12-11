import { useEffect } from 'react';

interface AndroidWakeLockBridge {
  setKeepScreenOn?: (keepOn: boolean) => void;
}

function getAndroidWakeLockBridge(): AndroidWakeLockBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { NashiraWakeLock?: AndroidWakeLockBridge }).NashiraWakeLock;
}

let activeSentinel: { release: () => Promise<void> } | null = null;
let wakeLockRefCount = 0;

async function acquireWebWakeLock(): Promise<void> {
  if (typeof navigator === 'undefined') return;
  const wl = (
    navigator as unknown as {
      wakeLock?: { request: (type: 'screen') => Promise<{ release: () => Promise<void> }> };
    }
  ).wakeLock;
  if (!wl) return;
  try {
    if (!activeSentinel) {
      activeSentinel = await wl.request('screen');
    }
  } catch {
    // Browser may block wake lock when tab isn't visible or unsupported
  }
}

async function releaseWebWakeLock(): Promise<void> {
  if (!activeSentinel) return;
  const target = activeSentinel;
  activeSentinel = null;
  try {
    await target.release();
  } catch {
    // Ignore release error
  }
}

export function setNativeKeepScreenOn(keepOn: boolean): void {
  try {
    getAndroidWakeLockBridge()?.setKeepScreenOn?.(keepOn);
  } catch {
    // Ignore native bridge error
  }
}

/**
 * Keeps screen awake while enabled and document is visible (supports Android native Flag + Web WakeLock API).
 */
export function useKeepScreenOn(enabled: boolean): void {
  useEffect(() => {
    if (!enabled || typeof window === 'undefined') return;

    wakeLockRefCount += 1;
    setNativeKeepScreenOn(true);
    void acquireWebWakeLock();

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        setNativeKeepScreenOn(true);
        void acquireWebWakeLock();
      } else {
        setNativeKeepScreenOn(false);
        void releaseWebWakeLock();
      }
    };

    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      wakeLockRefCount = Math.max(0, wakeLockRefCount - 1);
      if (wakeLockRefCount === 0) {
        setNativeKeepScreenOn(false);
        void releaseWebWakeLock();
      }
    };
  }, [enabled]);
}
