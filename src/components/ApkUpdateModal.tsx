import { useEffect } from 'react';
import {
  ArrowDownToLine,
  CheckCircle2,
  ExternalLink,
  Loader2,
  RefreshCw,
  X,
} from 'lucide-react';
import {
  extractReleaseFeatureBullets,
  formatBytesMb,
  getApkProgressDisplayState,
  getEffectiveInstalledVersion,
  type ApkCheckResult,
  type ApkDownloadProgress,
} from '../services/apkUpdateService';
import { ApkDownloadProgressCard } from './ApkDownloadProgressCard';

interface ApkUpdateModalProps {
  open: boolean;
  onClose: () => void;
  checkResult: ApkCheckResult;
  checking: boolean;
  downloadProgress: ApkDownloadProgress;
  onCheckAgain: () => void;
  onInstallUpdate: () => void;
  onRetryDownload?: () => void;
}

export function ApkUpdateModal({
  open,
  onClose,
  checkResult,
  checking,
  downloadProgress,
  onCheckAgain,
  onInstallUpdate,
  onRetryDownload,
}: ApkUpdateModalProps) {
  useEffect(() => {
    if (!open || typeof window === 'undefined') return;
    const onBack = (ev: Event) => {
      ev.preventDefault();
      onClose();
    };
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') onClose();
    };
    window.addEventListener('nashira-handle-back', onBack);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('nashira-handle-back', onBack);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  const installedVersion = getEffectiveInstalledVersion();
  const release = checkResult.release;
  const isUpdateAvailable = checkResult.status === 'update-available' && Boolean(release);
  const releaseHighlights = release
    ? extractReleaseFeatureBullets(release.releaseNotes, release.version)
    : [];
  const isReadyToInstall = downloadProgress.phase === 'ready';
  const isInstalling = downloadProgress.phase === 'installing';
  const isPreparing = downloadProgress.phase === 'downloading' || downloadProgress.phase === 'idle';
  const progressDisplay = release
    ? getApkProgressDisplayState(downloadProgress, release.apkSizeBytes)
    : null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Pembaruan Aplikasi NASHIRA"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center sm:p-4 bg-black/55 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full sm:max-w-md max-h-[88dvh] rounded-t-[28px] sm:rounded-[28px] border flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: 'var(--nashira-outline)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div
          className="px-5 py-4 border-b flex items-center justify-between gap-3 shrink-0"
          style={{ borderColor: 'var(--nashira-outline)' }}
        >
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-10 h-10 rounded-2xl flex items-center justify-center shrink-0"
              style={{
                backgroundColor: 'var(--nashira-primary-container)',
                color: 'var(--nashira-on-primary-container)',
              }}
            >
              <ArrowDownToLine className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <h2 className="text-base font-bold truncate">
                {isUpdateAvailable ? `Pembaruan v${release?.version} Tersedia` : 'Pembaruan Aplikasi APK'}
              </h2>
              <p className="text-xs truncate tabular-nums" style={{ color: 'var(--nashira-text-muted)' }}>
                Versi terpasang: v{installedVersion}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup popup pembaruan"
            className="min-h-[38px] min-w-[38px] rounded-2xl flex items-center justify-center cursor-pointer"
            style={{
              backgroundColor: 'var(--nashira-surface-container)',
              color: 'var(--nashira-text)',
            }}
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto flex-1">
          {isUpdateAvailable && release ? (
            <>
              <div
                className="rounded-2xl border p-4 space-y-3"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-primary)',
                }}
              >
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold truncate" style={{ color: 'var(--nashira-primary)' }}>
                    Apa yang Baru · v{release.version}
                  </span>
                  <span
                    className="px-2 py-0.5 rounded-full text-[11px] tabular-nums font-bold shrink-0"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    {release.apkSizeBytes > 0 ? formatBytesMb(release.apkSizeBytes) : 'APK Android'}
                  </span>
                </div>

                <ul className="space-y-2 text-xs leading-relaxed" style={{ color: 'var(--nashira-text)' }}>
                  {releaseHighlights.map((highlight, idx) => (
                    <li key={idx} className="flex items-start gap-2">
                      <CheckCircle2
                        className="w-3.5 h-3.5 shrink-0 mt-0.5"
                        style={{ color: 'var(--nashira-primary)' }}
                      />
                      <span>{highlight}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {downloadProgress.phase !== 'error' && (
                <ApkDownloadProgressCard
                  progress={downloadProgress}
                  fallbackTotalBytes={release.apkSizeBytes}
                />
              )}

              {downloadProgress.phase === 'error' && (
                <div
                  className="rounded-2xl border p-3.5 text-xs space-y-2"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'color-mix(in srgb, #dc2626 40%, var(--nashira-outline))',
                  }}
                >
                  <p className="font-semibold" style={{ color: 'var(--nashira-text)' }}>
                    Unduhan belum berhasil
                  </p>
                  <p style={{ color: 'var(--nashira-text-muted)' }}>
                    {downloadProgress.errorMessage ||
                      'Koneksi terganggu saat mengunduh APK. Silakan coba lagi atau unduh langsung melalui browser.'}
                  </p>
                  <a
                    href={release.apkDownloadUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 font-semibold underline"
                    style={{ color: 'var(--nashira-primary)' }}
                  >
                    <span>Unduh APK Langsung via Browser</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2.5">
                {isReadyToInstall ? (
                  <button
                    type="button"
                    onClick={onInstallUpdate}
                    className="nashira-tap w-full min-h-[46px] px-5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Pasang Sekarang</span>
                  </button>
                ) : isInstalling ? (
                  <button
                    type="button"
                    disabled
                    className="w-full min-h-[46px] px-5 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 opacity-90 cursor-wait"
                    style={{
                      backgroundColor: 'var(--nashira-primary-container)',
                      borderColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary-container)',
                    }}
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Membuka pemasang…</span>
                  </button>
                ) : isPreparing ? (
                  <button
                    type="button"
                    disabled
                    className="w-full min-h-[46px] px-5 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 opacity-85 cursor-wait tabular-nums"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                      color: 'var(--nashira-text)',
                    }}
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>
                      {progressDisplay?.statusText || 'Menyiapkan pembaruan…'}
                      {downloadProgress.phase === 'downloading' && (progressDisplay?.percent ?? 0) > 0
                        ? ` (${progressDisplay?.percent}%)`
                        : ''}
                    </span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={onRetryDownload ?? onCheckAgain}
                    className="nashira-tap w-full min-h-[46px] px-5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      color: 'var(--nashira-on-primary)',
                    }}
                  >
                    <RefreshCw className="w-4 h-4" />
                    <span>Coba Lagi</span>
                  </button>
                )}
              </div>
            </>
          ) : (
            <div className="space-y-4">
              <div
                className="rounded-2xl border p-4 text-xs leading-relaxed space-y-1.5"
                style={{
                  backgroundColor: 'var(--nashira-surface-container)',
                  borderColor: 'var(--nashira-outline)',
                  color: 'var(--nashira-text-muted)',
                }}
              >
                <div className="font-semibold text-sm" style={{ color: 'var(--nashira-text)' }}>
                  {checkResult.status === 'offline'
                    ? 'Perangkat Sedang Luring'
                    : checkResult.status === 'no-release'
                      ? 'Belum Ada Rilis APK Lebih Baru'
                      : checkResult.status === 'error'
                        ? 'Pemeriksaan Pembaruan Tertunda'
                        : 'Aplikasi NASHIRA Sudah Versi Terbaru'}
                </div>
                <p>
                  {checkResult.errorMessage ||
                    `Anda sudah menjalankan NASHIRA versi terbaru (v${installedVersion}).`}
                </p>
              </div>

              <button
                type="button"
                disabled={checking}
                onClick={onCheckAgain}
                className="w-full min-h-[46px] px-5 rounded-2xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  color: 'var(--nashira-on-primary)',
                }}
              >
                <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
                <span>{checking ? 'Memeriksa Pembaruan…' : 'Cek Pembaruan Sekarang'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
