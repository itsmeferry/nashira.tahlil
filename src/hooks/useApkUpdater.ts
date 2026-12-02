import { useCallback, useEffect, useRef, useState } from 'react';
import { NASHIRA_VERSION } from '../../shared/domain/models';
import {
  checkForLatestApkRelease,
  downloadApkWithProgress,
  loadCachedApkCheck,
  triggerApkInstall,
  type ApkCheckResult,
  type ApkDownloadProgress,
} from '../services/apkUpdateService';
import { dispatchPrayerNotification } from '../services/prayerNotificationService';

const DISMISSED_VERSION_KEY = 'nashira_apk_dismissed_tag_v1';

export function useApkUpdater() {
  const [checkResult, setCheckResult] = useState<ApkCheckResult>(() => {
    return (
      loadCachedApkCheck() ?? {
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

  const runCheck = useCallback(async (opts?: { isAuto?: boolean }) => {
    setChecking(true);
    const res = await checkForLatestApkRelease(NASHIRA_VERSION);
    setCheckResult(res);
    setChecking(false);

    if (res.status === 'update-available' && res.release) {
      let dismissedTag: string | null = null;
      try {
        dismissedTag = window.localStorage.getItem(DISMISSED_VERSION_KEY);
      } catch {
        // Ignore storage errors
      }

      if (!opts?.isAuto || dismissedTag !== res.release.tagName) {
        setPopupOpen(true);
      }

      if (opts?.isAuto) {
        void dispatchPrayerNotification({
          title: `Pembaruan NASHIRA v${res.release.version} Tersedia`,
          body: 'Ketuk untuk mengunduh dan memasang APK versi terbaru.',
          tag: `apk-update-${res.release.tagName}`,
          prayerKey: 'apk-update',
          sound: false,
          vibrate: false,
        });
      }
    }

    return res;
  }, []);

  useEffect(() => {
    if (autoCheckedRef.current) return;
    autoCheckedRef.current = true;
    void runCheck({ isAuto: true });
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
      setDownloadProgress({
        phase: 'error',
        percent: 0,
        downloadedBytes: 0,
        totalBytes: release.apkSizeBytes,
        speedBps: 0,
        errorMessage:
          err instanceof Error
            ? err.message
            : 'Unduhan langsung terhambat CORS atau jaringan. Anda dapat mengunduh APK langsung melalui tautan rilis GitHub.',
      });
    }
  }, [checkResult.release]);

  const cancelDownload = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  return {
    checkResult,
    checking,
    popupOpen,
    setPopupOpen,
    dismissPopup,
    downloadProgress,
    manualCheckForUpdates: () => runCheck({ isAuto: false }),
    startDownloadAndInstall,
    cancelDownload,
  };
}
