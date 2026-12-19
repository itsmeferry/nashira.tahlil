import { useEffect } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  DatabaseBackup,
  ExternalLink,
  Loader2,
  RefreshCw,
  Sparkles,
  X,
} from 'lucide-react';
import { NASHIRA_APP_ID } from '../../shared/domain/models';
import {
  extractReleaseFeatureBullets,
  formatBytesMb,
  getEffectiveInstalledVersion,
  isPackageMigrationRelease,
  type ApkCheckResult,
  type ApkDownloadProgress,
} from '../services/apkUpdateService';

interface ApkUpdateModalProps {
  open: boolean;
  onClose: () => void;
  checkResult: ApkCheckResult;
  checking: boolean;
  downloadProgress: ApkDownloadProgress;
  onCheckAgain: () => void;
  onInstallUpdate: () => void;
  onRetryDownload?: () => void;
  onOpenBackup?: () => void;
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
  onOpenBackup,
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
  const showMigrationNotice = isPackageMigrationRelease(release);
  const targetPackageId = release?.targetPackageId || NASHIRA_APP_ID;
  const releaseHighlights = release
    ? extractReleaseFeatureBullets(release.releaseNotes, release.version)
    : [];
  const isReadyToInstall = downloadProgress.phase === 'ready';
  const isPreparing = downloadProgress.phase === 'downloading' || downloadProgress.phase === 'idle';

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
              <Sparkles className="w-5 h-5" />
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
          {showMigrationNotice && release && (
            <div
              role="alert"
              className="rounded-2xl border p-4 space-y-3"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--nashira-primary-container) 45%, var(--nashira-surface))',
                borderColor: 'var(--nashira-primary)',
              }}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle
                  className="w-4 h-4 shrink-0 mt-0.5"
                  style={{ color: 'var(--nashira-primary)' }}
                />
                <div className="space-y-1 text-xs leading-relaxed">
                  <div className="font-bold" style={{ color: 'var(--nashira-text)' }}>
                    Pemberitahuan Migrasi Paket ({targetPackageId})
                  </div>
                  <p style={{ color: 'var(--nashira-text-muted)' }}>
                    {release.migrationNotice ||
                      `NASHIRA berpindah dari paket lama ke paket baru (${targetPackageId}) sehingga APK baru terpasang berdampingan dan tidak menimpa versi lama.`}
                  </p>
                  <p style={{ color: 'var(--nashira-text)' }}>
                    Harap <strong>Export Backup JSON</strong> terlebih dahulu melalui menu{' '}
                    <strong>Data &amp; Backup</strong> (atau aktifkan Cloud Sync) sebelum menghapus versi lama.
                  </p>
                </div>
              </div>

              <ol
                className="text-[11px] leading-relaxed pl-4 list-decimal space-y-0.5"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                <li>Export Backup JSON di aplikasi lama</li>
                <li>Install APK baru ({targetPackageId})</li>
                <li>Import JSON / Login Google di APK baru</li>
                <li>Uninstall APK lama setelah data aman</li>
              </ol>

              <div className="flex flex-wrap gap-2 pt-0.5">
                <a
                  href={release.apkDownloadUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="nashira-tap flex-1 min-h-[40px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center justify-center gap-1.5"
                  style={{
                    backgroundColor: 'var(--nashira-primary)',
                    color: 'var(--nashira-on-primary)',
                  }}
                >
                  <span>Unduh APK Baru</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
                {onOpenBackup && (
                  <button
                    type="button"
                    onClick={onOpenBackup}
                    className="nashira-tap min-h-[40px] px-3.5 rounded-full border text-xs font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                    style={{
                      backgroundColor: 'var(--nashira-surface)',
                      borderColor: 'var(--nashira-outline)',
                      color: 'var(--nashira-text)',
                    }}
                  >
                    <DatabaseBackup className="w-3.5 h-3.5" />
                    <span>Data &amp; Backup</span>
                  </button>
                )}
              </div>
            </div>
          )}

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

              {downloadProgress.phase === 'error' && (
                <div
                  className="rounded-2xl border p-3.5 text-xs space-y-2"
                  style={{
                    backgroundColor: 'var(--nashira-surface-container)',
                    borderColor: 'var(--nashira-primary)',
                  }}
                >
                  <p style={{ color: 'var(--nashira-text-muted)' }}>
                    {downloadProgress.errorMessage ||
                      'Pembaruan otomatis terganggu. Unduh langsung melalui browser.'}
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
                    <span>{showMigrationNotice ? 'Pasang APK Baru' : 'Update Sekarang'}</span>
                  </button>
                ) : isPreparing ? (
                  <button
                    type="button"
                    disabled
                    className="w-full min-h-[46px] px-5 rounded-2xl border text-xs sm:text-sm font-semibold flex items-center justify-center gap-2 opacity-80 cursor-wait"
                    style={{
                      backgroundColor: 'var(--nashira-surface-container)',
                      borderColor: 'var(--nashira-outline)',
                      color: 'var(--nashira-text)',
                    }}
                  >
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Menyiapkan Pembaruan…</span>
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
                    <span>Coba Siapkan Lagi</span>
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
