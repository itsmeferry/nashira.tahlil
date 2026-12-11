import { useCallback, useEffect, useRef, useState } from 'react';
import {
  checkForLatestApkRelease,
  compareAppVersions,
  downloadApkWithProgress,
  extractReleaseFeatureBullets,
  getEffectiveInstalledVersion,
  hasNativeAndroidApkUpdater,
  loadCachedApkCheck,
  startNativeAndroidApkUpdate,
  triggerApkInstall,
  type ApkCheckResult,
  type ApkDownloadProgress,
  type NativeAndroidApkProgressDetail,
} from '../services/apkUpdateService';
import { dispatchPrayerNotification } from '../services/prayerNotificationService';

const DISMISSED_VERSION_KEY = 'nashira_apk_dismissed_tag_v1';
const NOTIFIED_VERSION_KEY = 'nashira_apk_notified_tag_v1';
const AUTO_CHECK_MIN_INTERVAL_MS = 2 * 60 * 1000;
const REALTIME_POLL_INTERVAL_MS = 15 * 60 * 1000;

export function useApkUpdater() {
  const [installedVersion] = useState<string>(() => getEffectiveInstalledVersion());
  const [checkResult, setCheckResult] = useState<ApkCheckResult>(() => {
    return (
      loadCachedApkCheck(installedVersion) ?? {
        status: 'idle',
        release: null,
        checkedAt: '',
      }
    );
  });
  const [checking, setChecking] = useState(false);
  const [popupOpen, setPopupOpen] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState<ApkDownloadProgress>({
    phase: 'idle',
    percent: 0,
    downloadedBytes: 0,
    totalBytes: 0,
    speedBps: 0,
  });

  const abortRef = useRef<AbortController | null>(null);
  const autoCheckedRef = useRef(false);
  const lastCheckAtRef = useRef(0);

  // Listen to native Android APK downloader & FileProvider installer events
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onNativeProgress = (ev: Event) => {
      const detail = (ev as CustomEvent<NativeAndroidApkProgressDetail>).detail;
      if (!detail) return;
      setDownloadProgress((prev) => ({
        phase: detail.phase,
        percent: detail.percent ?? (detail.phase === 'ready' ? 100 : prev.percent),
        downloadedBytes: detail.downloadedBytes ?? prev.downloadedBytes,
        totalBytes: detail.totalBytes ?? prev.totalBytes,
        speedBps: detail.speedBps ?? 0,
        installMode: 'native-bridge',
        downloadedObjectUrl:
          checkResult.release?.apkDownloadUrl ?? prev.downloadedObjectUrl,
        filename: detail.filename ?? prev.filename,
        errorMessage: detail.errorMessage,
      }));
    };
    window.addEventListener('nashira-native-apk-progress', onNativeProgress);
    return () => {
      window.removeEventListener('nashira-native-apk-progress', onNativeProgress);
    };
  }, [checkResult.release?.apkDownloadUrl]);

  const runCheck = useCallback(
    async (opts?: { isAuto?: boolean; force?: boolean }) => {
      const now = Date.now();
      if (opts?.isAuto && !opts?.force && now - lastCheckAtRef.current < AUTO_CHECK_MIN_INTERVAL_MS) {
        return checkResult;
      }
      lastCheckAtRef.current = now;

      const currentInstalled = getEffectiveInstalledVersion();
      setChecking(true);
      const res = await checkForLatestApkRelease(currentInstalled);
      setCheckResult(res);
      setChecking(false);

      const trulyNewer =
        res.status === 'update-available' &&
        Boolean(res.release) &&
        compareAppVersions(currentInstalled, res.release!.version) === 1;

      if (trulyNewer && res.release) {
        let dismissedTag: string | null = null;
        let lastNotifiedTag: string | null = null;
        try {
          dismissedTag = window.localStorage.getItem(DISMISSED_VERSION_KEY);
          lastNotifiedTag = window.localStorage.getItem(NOTIFIED_VERSION_KEY);
        } catch {
          // Ignore storage errors
        }

        const shouldOpenPopup = !opts?.isAuto || dismissedTag !== res.release.tagName;
        if (shouldOpenPopup) {
          setPopupOpen(true);
        }

        // Push real-time notification directly to HP status bar once per newly discovered tag
        if (lastNotifiedTag !== res.release.tagName) {
          try {
            window.localStorage.setItem(NOTIFIED_VERSION_KEY, res.release.tagName);
          } catch {
            // Ignore storage errors
          }
          const highlights = extractReleaseFeatureBullets(
            res.release.releaseNotes,
            res.release.version
          );
          const highlightPreview = highlights[0] ?? 'Fitur & perbaikan terbaru tersedia.';
          void dispatchPrayerNotification({
            title: `Pembaruan NASHIRA v${res.release.version} Tersedia`,
            body: `${highlightPreview} Ketuk untuk memperbarui APK sekarang.`,
            tag: `apk-update-${res.release.tagName}`,
            prayerKey: 'apk-update',
            routeTarget: 'apk-update',
            sound: true,
            vibrate: true,
            emitInAppBanner: !shouldOpenPopup,
          });
        }
      }

      return res;
    },
    [checkResult]
  );

  // Real-time update watcher: on app launch, foreground resume, online reconnect, and periodic polling
  useEffect(() => {
    if (!autoCheckedRef.current) {
      autoCheckedRef.current = true;
      void runCheck({ isAuto: true, force: true });
    }

    const onVisibility = () => {
      if (document.visibilityState === 'visible') {
        void runCheck({ isAuto: true });
      }
    };
    const onOnline = () => {
      void runCheck({ isAuto: true, force: true });
    };

    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('online', onOnline);
    const intervalId = window.setInterval(() => {
      void runCheck({ isAuto: true });
    }, REALTIME_POLL_INTERVAL_MS);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('online', onOnline);
      window.clearInterval(intervalId);
    };
  }, [runCheck]);

  const dismissPopup = useCallback(() => {
    setPopupOpen(false);
    if (checkResult.release?.tagName) {
      try {
        window.localStorage.setItem(DISMISSED_VERSION_KEY, checkResult.release.tagName);
      } catch {
        // Ignore storage error
      }
    }
  }, [checkResult.release?.tagName]);

  const startDownloadAndInstall = useCallback(async () => {
    const release = checkResult.release;
    if (!release) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setDownloadProgress({
      phase: 'downloading',
      percent: 0,
      downloadedBytes: 0,
      totalBytes: release.apkSizeBytes,
      speedBps: 0,
      filename: release.apkName,
    });

    if (
      hasNativeAndroidApkUpdater() &&
      startNativeAndroidApkUpdate(release.apkDownloadUrl, release.apkName)
    ) {
      setDownloadProgress((prev) => ({
        ...prev,
        installMode: 'native-bridge',
      }));
      return;
    }

    try {
      const { objectUrl, filename } = await downloadApkWithProgress(
        release.apkDownloadUrl,
        release.apkSizeBytes,
        release.apkName,
        (next) => setDownloadProgress(next),
        controller.signal
      );

      const installMode = triggerApkInstall(objectUrl, filename);
      setDownloadProgress((prev) => ({
        ...prev,
        phase: 'ready',
        percent: 100,
        installMode,
        downloadedObjectUrl: objectUrl,
        filename,
      }));
    } catch (err) {
      if (controller.signal.aborted) {
        setDownloadProgress({
          phase: 'idle',
          percent: 0,
          downloadedBytes: 0,
          totalBytes: 0,
          speedBps: 0,
        });
        return;
      }

      const fallbackMode = triggerApkInstall(release.apkDownloadUrl, release.apkName);
      if (
        err instanceof TypeError ||
        /cors|failed to fetch|network/i.test(err instanceof Error ? err.message : '')
      ) {
        setDownloadProgress({
          phase: 'ready',
          percent: 100,
          downloadedBytes: release.apkSizeBytes,
          totalBytes: release.apkSizeBytes,
          speedBps: 0,
          installMode: fallbackMode,
          downloadedObjectUrl: release.apkDownloadUrl,
          filename: release.apkName,
        });
        return;
      }

      setDownloadProgress({
        phase: 'error',
        percent: 0,
        downloadedBytes: 0,
        totalBytes: release.apkSizeBytes,
        speedBps: 0,
        errorMessage:
          err instanceof Error
            ? err.message
            : 'Unduhan langsung terganggu. Gunakan tombol unduh langsung di bawah.',
      });
    }
  }, [checkResult.release]);

  const cancelDownload = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    installedVersion,
    checkResult,
    checking,
    popupOpen,
    setPopupOpen,
    dismissPopup,
    downloadProgress,
    manualCheckForUpdates: () => runCheck({ isAuto: false, force: true }),
    startDownloadAndInstall,
    cancelDownload,
  };
}
