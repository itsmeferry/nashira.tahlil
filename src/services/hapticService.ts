export type HapticStyle = 'light' | 'medium' | 'success';

interface AndroidHapticBridge {
  vibrateTick?: (isTargetComplete: boolean) => void;
  vibrateStyle?: (style: string) => void;
}

function getAndroidHapticBridge(): AndroidHapticBridge | undefined {
  if (typeof window === 'undefined') return undefined;
  return (window as unknown as { NashiraAndroidHaptic?: AndroidHapticBridge })
    .NashiraAndroidHaptic;
}

/**
 * Fires subtle, consistent tactile feedback across Android native WebView bridge
 * and browser Vibration API without throwing in restricted contexts.
 */
export function triggerHaptic(style: HapticStyle = 'light'): void {
  if (typeof window === 'undefined') return;
  const bridge = getAndroidHapticBridge();
  if (bridge) {
    try {
      if (typeof bridge.vibrateStyle === 'function') {
        bridge.vibrateStyle(style);
        return;
      }
      if (typeof bridge.vibrateTick === 'function') {
        bridge.vibrateTick(style === 'success');
        return;
      }
    } catch {
      // Fall back to navigator.vibrate
    }
  }

  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      if (style === 'success') {
        navigator.vibrate([26, 45, 40]);
      } else if (style === 'medium') {
        navigator.vibrate(22);
      } else {
        navigator.vibrate(12);
      }
    } catch {
      // Ignore browser vibration policy restrictions
    }
  }
}
