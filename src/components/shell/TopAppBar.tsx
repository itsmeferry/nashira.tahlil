import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { NashiraBrandMark } from '../NashiraBrandMark';

export interface TopAppBarProps {
  title: string;
  subtitle?: string;
  showBrandMark?: boolean;
  canGoBack?: boolean;
  onBack?: () => void;
  backLabel?: string;
  leadingAction?: ReactNode;
  actions?: ReactNode;
}

/**
 * Reusable Material 3 Top App Bar.
 * Supports safe-area top spacing, single-line page title, optional back navigation,
 * and contextual trailing actions without static pills or telemetry clutter.
 */
export function TopAppBar({
  title,
  subtitle,
  showBrandMark = false,
  canGoBack = false,
  onBack,
  backLabel = 'Kembali',
  leadingAction,
  actions,
}: TopAppBarProps) {
  return (
    <header
      role="banner"
      className="nashira-sticky-bar sticky top-0 z-30 pt-[max(env(safe-area-inset-top),var(--nashira-safe-top,0px))] pb-2"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 backdrop-blur-[6px]"
        style={{
          background:
            'linear-gradient(180deg, var(--nashira-bg) 0%, color-mix(in srgb, var(--nashira-bg) 78%, transparent) 58%, transparent 100%)',
          maskImage: 'linear-gradient(180deg, #000 0%, #000 60%, transparent 100%)',
          WebkitMaskImage: 'linear-gradient(180deg, #000 0%, #000 60%, transparent 100%)',
        }}
      />
      <div className="relative z-10 w-full max-w-6xl mx-auto min-h-[58px] px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {leadingAction ? (
            <div className="shrink-0">{leadingAction}</div>
          ) : canGoBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label={backLabel}
              className="nashira-tap min-h-[44px] min-w-[44px] -ml-2 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]"
              style={{ color: 'var(--nashira-text)' }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : showBrandMark ? (
            <NashiraBrandMark size={32} />
          ) : null}

          <div className="min-w-0">
            <h1 className="text-lg sm:text-[22px] font-medium tracking-tight leading-snug truncate">
              {title}
            </h1>
            {subtitle && (
              <p
                className="text-xs leading-tight truncate"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {actions ? (
          <div className="flex items-center gap-2 shrink-0">{actions}</div>
        ) : null}
      </div>
    </header>
  );
}
