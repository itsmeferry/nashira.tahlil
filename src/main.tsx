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

createRoot(document.getElementById('root')!).render(<App />);
