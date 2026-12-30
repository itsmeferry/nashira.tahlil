import { ArrowDownToLine, CheckCircle2, Loader2 } from 'lucide-react';
import {
  getApkProgressDisplayState,
  type ApkDownloadProgress,
} from '../services/apkUpdateService';
import { Android17ProgressBar } from './Android17Controls';

interface ApkDownloadProgressCardProps {
  progress: ApkDownloadProgress;
  fallbackTotalBytes?: number;
  compact?: boolean;
}

/**
 * Material 3 Expressive live APK download progress panel shared by
 * ApkUpdateModal (bottom sheet) and About NASHIRA updater card.
 */
export function ApkDownloadProgressCard({
  progress,
  fallbackTotalBytes = 0,
  compact = false,
}: ApkDownloadProgressCardProps) {
  if (progress.phase === 'error') return null;

  const display = getApkProgressDisplayState(progress, fallbackTotalBytes);
  const isDone = progress.phase === 'ready' || progress.phase === 'installing';
  const isInstalling = progress.phase === 'installing';

  return (
    <div
      className={`rounded-2xl border ${compact ? 'p-3' : 'p-3.5'} space-y-2.5`}
      style={{
        backgroundColor: 'var(--nashira-surface-container)',
        borderColor: isDone
          ? 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.55)'
          : 'var(--nashira-outline)',
      }}
      aria-live="polite"
    >
      <div className="flex items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-2 min-w-0">
          {isInstalling ? (
            <Loader2
              className="w-4 h-4 shrink-0 animate-spin"
              style={{ color: 'var(--nashira-primary)' }}
            />
          ) : isDone ? (
            <CheckCircle2
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--nashira-primary)' }}
            />
          ) : (
            <ArrowDownToLine
              className="w-4 h-4 shrink-0"
              style={{ color: 'var(--nashira-primary)' }}
            />
          )}
          <span className="font-semibold truncate" style={{ color: 'var(--nashira-text)' }}>
            {display.statusText}
          </span>
        </div>

        <span
          className="text-xs font-bold tabular-nums shrink-0"
          style={{ color: 'var(--nashira-primary)' }}
        >
          {display.percent}%
        </span>
      </div>

      <Android17ProgressBar
        percent={display.percent}
        indeterminate={display.indeterminate}
        height="md"
        showEndDot={!isDone}
      />

      <div
        className="flex items-center justify-between gap-2 text-[11px] tabular-nums"
        style={{ color: 'var(--nashira-text-muted)' }}
      >
        <span className="truncate">{display.sizeLabel}</span>
        {display.speedLabel ? <span className="shrink-0 font-medium">{display.speedLabel}</span> : null}
      </div>
    </div>
  );
}
