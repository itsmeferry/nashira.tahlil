import { createRoot } from 'react-dom/client';
import { registerSW } from 'virtual:pwa-register';
import App from './App.tsx';
import './index.css';

function isNativeAndroidAppRuntime(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    NashiraAndroidUpdater?: unknown;
    NashiraAndroidWidget?: unknown;
    NashiraAndroidNotifier?: unknown;
    Capacitor?: { isNativePlatform?: () => boolean };
  };
  return Boolean(
    win.NashiraAndroidUpdater ||
      win.NashiraAndroidWidget ||
      win.NashiraAndroidNotifier ||
      win.Capacitor?.isNativePlatform?.() ||
      /\bwv\b/i.test(navigator.userAgent)
  );
}

if (typeof window !== 'undefined' && 'serviceWorker' in navigator) {
  if (isNativeAndroidAppRuntime()) {
    // Never allow WebView Service Worker precache to serve stale bundles across APK upgrades
    const hadController = Boolean(navigator.serviceWorker.controller);
    void navigator.serviceWorker
      .getRegistrations()
      .then((regs) => Promise.all(regs.map((reg) => reg.unregister())))
      .then(async () => {
        if ('caches' in window) {
          const keys = await caches.keys();
          await Promise.all(keys.map((key) => caches.delete(key)));
        }
        if (hadController && !window.sessionStorage.getItem('nashira_native_sw_purged_v1')) {
          window.sessionStorage.setItem('nashira_native_sw_purged_v1', '1');
          window.location.reload();
        }
      })
      .catch(() => {
        // Ignore SW cleanup errors in restricted WebViews
      });
  } else {
    registerSW({ immediate: true });
  }
}

function syncAndroidSafeAreaInsets() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const root = document.documentElement;
  const probe = document.createElement('div');
  probe.style.cssText =
    'position:fixed;top:0;left:0;width:0;height:0;padding-top:env(safe-area-inset-top,0px);padding-bottom:env(safe-area-inset-bottom,0px);pointer-events:none;visibility:hidden;';
  document.body?.appendChild(probe);
  const computed = probe ? window.getComputedStyle(probe) : null;
  const envTop = computed ? parseFloat(computed.paddingTop || '0') : 0;
  const envBottom = computed ? parseFloat(computed.paddingBottom || '0') : 0;
  probe.remove();

  const win = window as unknown as {
    NashiraAndroidInsets?: { getTopInsetPx?: () => number; getBottomInsetPx?: () => number };
    __nashiraSetSafeInsets?: (topPx: number, bottomPx: number) => void;
  };

  win.__nashiraSetSafeInsets = (topPx: number, bottomPx: number) => {
    const safeTop = Math.max(0, Math.round(topPx));
    const safeBottom = Math.max(0, Math.round(bottomPx));
    if (safeTop > 0) root.style.setProperty('--nashira-safe-top', `${safeTop}px`);
    if (safeBottom > 0) root.style.setProperty('--nashira-safe-bottom', `${safeBottom}px`);
  };

  if (envTop <= 0 && win.NashiraAndroidInsets?.getTopInsetPx) {
    const nativeTop = Number(win.NashiraAndroidInsets.getTopInsetPx() || 0);
    if (nativeTop > 0) root.style.setProperty('--nashira-safe-top', `${Math.round(nativeTop)}px`);
  }
  if (envBottom <= 0 && win.NashiraAndroidInsets?.getBottomInsetPx) {
    const nativeBottom = Number(win.NashiraAndroidInsets.getBottomInsetPx() || 0);
    if (nativeBottom > 0) root.style.setProperty('--nashira-safe-bottom', `${Math.round(nativeBottom)}px`);
  }
}

syncAndroidSafeAreaInsets();
createRoot(document.getElementById('root')!).render(<App />);
