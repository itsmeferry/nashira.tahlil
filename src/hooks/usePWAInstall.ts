import { useEffect, useState } from 'react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed'; platform: string }>;
}

function detectInstalledOrNativeApp(): boolean {
  if (typeof window === 'undefined') return false;
  const win = window as unknown as {
    Capacitor?: { isNativePlatform?: () => boolean };
    NashiraAndroidUpdater?: unknown;
    NashiraAndroidNotifier?: unknown;
    NashiraAndroidBack?: unknown;
    NashiraAndroidWidget?: unknown;
  };
  const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
  const isAndroidWebView = /\bwv\b/i.test(ua) && /android/i.test(ua);
  if (
    win.Capacitor?.isNativePlatform?.() ||
    Boolean(
      win.NashiraAndroidUpdater ||
        win.NashiraAndroidNotifier ||
        win.NashiraAndroidBack ||
        win.NashiraAndroidWidget
    ) ||
    isAndroidWebView ||
    window.location.protocol === 'capacitor:'
  ) {
    return true;
  }

  const standaloneMode =
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: fullscreen)').matches ||
    window.matchMedia('(display-mode: minimal-ui)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches ||
    (window.navigator as unknown as { standalone?: boolean }).standalone === true ||
    document.referrer.startsWith('android-app://');

  if (standaloneMode) {
    return true;
  }

  try {
    return window.localStorage.getItem('nashira_pwa_installed_v1') === '1';
  } catch {
    return false;
  }
}

export function usePWAInstall() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [isInstalled, setIsInstalled] = useState<boolean>(() => detectInstalledOrNativeApp());
  const [isIOS, setIsIOS] = useState(false);

  useEffect(() => {
    setIsInstalled(detectInstalledOrNativeApp());

    const nav = window.navigator as Navigator & {
      getInstalledRelatedApps?: () => Promise<Array<{ platform?: string; id?: string }>>;
    };
    if (typeof nav.getInstalledRelatedApps === 'function') {
      void nav
        .getInstalledRelatedApps()
        .then((apps) => {
          if (Array.isArray(apps) && apps.length > 0) {
            setIsInstalled(true);
            try {
              window.localStorage.setItem('nashira_pwa_installed_v1', '1');
            } catch {
              // Ignore storage restrictions
            }
          }
        })
        .catch(() => undefined);
    }

    const userAgent = window.navigator.userAgent.toLowerCase();
    setIsIOS(/iphone|ipad|ipod/.test(userAgent));

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      // If browser explicitly offers install prompt, user is in browser tab & PWA is not installed yet
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      if (!detectInstalledOrNativeApp()) {
        setIsInstalled(false);
      }
    };

    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      try {
        window.localStorage.setItem('nashira_pwa_installed_v1', '1');
      } catch {
        // Ignore storage restrictions
      }
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return false;
    await deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === 'accepted') {
      setIsInstalled(true);
      setDeferredPrompt(null);
      try {
        window.localStorage.setItem('nashira_pwa_installed_v1', '1');
      } catch {
        // Ignore storage restrictions
      }
      return true;
    }
    return false;
  };

  return {
    isInstallable: !!deferredPrompt,
    isInstalled,
    isIOS,
    install,
  };
}

export function useOnlineStatus(): boolean {
  const [isOnline, setIsOnline] = useState(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  return isOnline;
}
