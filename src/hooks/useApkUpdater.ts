import { useCallback, useEffect, useRef, useState } from 'react';
import {
  checkForLatestApkRelease,
  compareAppVersions,
  downloadApkWithProgress,
  extractReleaseFeatureBullets,
  getEffectiveInstalledVersion,
  loadCachedApkCheck,
  startNativeAndroidApkBackgroundDownload,
  triggerApkInstall,
  type ApkCheckResult,
  type ApkDownloadProgress,
  type ApkReleaseInfo,
  type NativeAndroidApkProgressDetail,
} from '../services/apkUpdateService';
import {
  dispatchPrayerNotification,
  isQuietModeActive,
} from '../services/prayerNotificationService';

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
  const latestCheckResultRef = useRef<ApkCheckResult>(checkResult);
  const downloadedTagRef = useRef<string | null>(null);
  const downloadPhaseRef = useRef<ApkDownloadProgress['phase']>('idle');
  const previousBlobUrlRef = useRef<string | null>(null);
  const installResetTimerRef = useRef<number | null>(null);

  latestCheckResultRef.current = checkResult;

  // Cleanup any created blob URL or timer on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      if (installResetTimerRef.current !== null) {
        window.clearTimeout(installResetTimerRef.current);
      }
      if (previousBlobUrlRef.current?.startsWith('blob:')) {
        try {
          URL.revokeObjectURL(previousBlobUrlRef.current);
        } catch {
          // Ignore revoke error
        }
      }
    };
  }, []);

  // Listen to native Android APK downloader events (background download completes without auto-install)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const onNativeProgress = (ev: Event) => {
      const detail = (ev as CustomEvent<NativeAndroidApkProgressDetail>).detail;
      if (!detail) return;
      downloadPhaseRef.current = detail.phase;
      if (detail.phase === 'error') {
        downloadedTagRef.current = null;
      }
      setDownloadProgress((prev) => ({
        phase: detail.phase,
        percent: detail.percent ?? (detail.phase === 'ready' ? 100 : prev.percent),
        downloadedBytes: detail.downloadedBytes ?? prev.downloadedBytes,
        totalBytes: detail.totalBytes ?? prev.totalBytes,
        speedBps: detail.speedBps ?? 0,
        installMode: 'native-bridge',
        downloadedObjectUrl:
          latestCheckResultRef.current.release?.apkDownloadUrl ?? prev.downloadedObjectUrl,
        filename: detail.filename ?? prev.filename,
        errorMessage: detail.errorMessage,
      }));
    };
    window.addEventListener('nashira-native-apk-progress', onNativeProgress);
    return () => {
      window.removeEventListener('nashira-native-apk-progress', onNativeProgress);
    };
  }, []);

  const beginBackgroundDownload = useCallback(async (release: ApkReleaseInfo) => {
    // Guard against re-downloading the exact same release tag while downloading or already ready
    if (
      downloadedTagRef.current === release.tagName &&
      (downloadPhaseRef.current === 'downloading' || downloadPhaseRef.current === 'ready')
    ) {
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    if (previousBlobUrlRef.current?.startsWith('blob:')) {
      try {
        URL.revokeObjectURL(previousBlobUrlRef.current);
      } catch {
        // Ignore
      }
      previousBlobUrlRef.current = null;
    }

    downloadedTagRef.current = release.tagName;
    downloadPhaseRef.current = 'downloading';
    setDownloadProgress({
      phase: 'downloading',
      percent: 0,
      downloadedBytes: 0,
      totalBytes: release.apkSizeBytes,
      speedBps: 0,
      filename: release.apkName,
    });

    // Prefer native Android silent background downloader (stores file without opening installer)
    if (startNativeAndroidApkBackgroundDownload(release.apkDownloadUrl, release.apkName)) {
      setDownloadProgress((prev) => ({
        ...prev,
        installMode: 'native-bridge',
        downloadedObjectUrl: release.apkDownloadUrl,
      }));
      return;
    }

    // Non-native PWA/browser fallback: fetch APK into blob URL without auto-triggering install
    try {
      const { objectUrl, filename } = await downloadApkWithProgress(
        release.apkDownloadUrl,
        release.apkSizeBytes,
        release.apkName,
        (next) => {
          if (controller.signal.aborted) return;
          downloadPhaseRef.current = next.phase;
          setDownloadProgress({
            ...next,
            installMode: 'browser-download',
          });
        },
        controller.signal
      );

      if (controller.signal.aborted) return;
      previousBlobUrlRef.current = objectUrl;
      downloadPhaseRef.current = 'ready';
      setDownloadProgress((prev) => ({
        ...prev,
        phase: 'ready',
        percent: 100,
        installMode: 'browser-download',
        downloadedObjectUrl: objectUrl,
        filename,
      }));
    } catch (err) {
      if (controller.signal.aborted) {
        downloadedTagRef.current = null;
        downloadPhaseRef.current = 'idle';
        setDownloadProgress({
          phase: 'idle',
          percent: 0,
          downloadedBytes: 0,
          totalBytes: 0,
          speedBps: 0,
        });
        return;
      }

      // If browser CORS blocks direct asset fetch in PWA mode, prepare direct download URL for manual click
      if (
        err instanceof TypeError ||
        /cors|failed to fetch|network/i.test(err instanceof Error ? err.message : '')
      ) {
        downloadPhaseRef.current = 'ready';
        setDownloadProgress({
          phase: 'ready',
          percent: 100,
          downloadedBytes: release.apkSizeBytes,
          totalBytes: release.apkSizeBytes,
          speedBps: 0,
          installMode: 'browser-download',
          downloadedObjectUrl: release.apkDownloadUrl,
          filename: release.apkName,
        });
        return;
      }

      downloadedTagRef.current = null;
      downloadPhaseRef.current = 'error';
      setDownloadProgress({
        phase: 'error',
        percent: 0,
        downloadedBytes: 0,
        totalBytes: release.apkSizeBytes,
        speedBps: 0,
        errorMessage:
          err instanceof Error
            ? err.message
            : 'Unduhan latar belakang terganggu. Gunakan tautan unduh langsung di bawah.',
      });
    }
  }, []);

  const runCheck = useCallback(
    async (opts?: { isAuto?: boolean; force?: boolean }) => {
      const now = Date.now();
      if (opts?.isAuto && !opts?.force && now - lastCheckAtRef.current < AUTO_CHECK_MIN_INTERVAL_MS) {
        return latestCheckResultRef.current;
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
        // Automatically download APK silently in background without waiting for user click
        void beginBackgroundDownload(res.release);

        let dismissedTag: string | null = null;
        let lastNotifiedTag: string | null = null;
        try {
          dismissedTag = window.localStorage.getItem(DISMISSED_VERSION_KEY);
          lastNotifiedTag = window.localStorage.getItem(NOTIFIED_VERSION_KEY);
        } catch {
          // Ignore storage errors
        }

        const shouldOpenPopup =
          !opts?.isAuto ||
          (dismissedTag !== res.release.tagName && !isQuietModeActive());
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
    [beginBackgroundDownload]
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
    if (latestCheckResultRef.current.release?.tagName) {
      try {
        window.localStorage.setItem(
          DISMISSED_VERSION_KEY,
          latestCheckResultRef.current.release.tagName
        );
      } catch {
        // Ignore storage error
      }
    }
  }, []);

  const installDownloadedApk = useCallback(() => {
    const release = latestCheckResultRef.current.release;
    if (downloadPhaseRef.current !== 'ready') {
      if (release) {
        void beginBackgroundDownload(release);
      }
      return;
    }

    const targetUrl =
      downloadProgress.downloadedObjectUrl || release?.apkDownloadUrl || '';
    const targetName =
      downloadProgress.filename || release?.apkName || 'nashira-update.apk';
    if (!targetUrl && !release) return;

    downloadPhaseRef.current = 'installing';
    setDownloadProgress((prev) => ({
      ...prev,
      phase: 'installing',
      percent: 100,
    }));

    triggerApkInstall(targetUrl, targetName);

    if (installResetTimerRef.current !== null) {
      window.clearTimeout(installResetTimerRef.current);
    }
    installResetTimerRef.current = window.setTimeout(() => {
      if (downloadPhaseRef.current === 'installing') {
        downloadPhaseRef.current = 'ready';
        setDownloadProgress((prev) =>
          prev.phase === 'installing' ? { ...prev, phase: 'ready' } : prev
        );
      }
    }, 2500);
  }, [beginBackgroundDownload, downloadProgress.downloadedObjectUrl, downloadProgress.filename]);

  const retryBackgroundDownload = useCallback(async () => {
    const release = latestCheckResultRef.current.release;
    if (!release) return;
    downloadedTagRef.current = null;
    downloadPhaseRef.current = 'idle';
    await beginBackgroundDownload(release);
  }, [beginBackgroundDownload]);

  const cancelDownload = useCallback(() => {
    abortRef.current?.abort();
    downloadedTagRef.current = null;
    downloadPhaseRef.current = 'idle';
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
    installDownloadedApk,
    retryBackgroundDownload,
    cancelDownload,
  };
}
