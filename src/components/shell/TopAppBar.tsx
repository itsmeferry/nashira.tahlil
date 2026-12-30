import type { ReactNode } from 'react';
import { ArrowLeft } from 'lucide-react';
import { NashiraBrandMark } from '../NashiraBrandMark';
import { HeaderScrimLayer } from './HeaderChrome';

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
 * smooth gradient scrim fade, and contextual trailing actions without hard border cuts.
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
      className="nashira-sticky-bar sticky top-0 z-40 pt-[max(env(safe-area-inset-top),var(--nashira-safe-top,0px))] pb-2"
    >
      <HeaderScrimLayer />
      <div className={`relative z-10 w-full max-w-6xl mx-auto min-h-[58px] ${actions && !showBrandMark ? 'px-3 sm:px-6 lg:px-8' : 'px-4 sm:px-6 lg:px-8'} flex items-center justify-between gap-2 sm:gap-4`}>
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
          {leadingAction ? (
            <div className="shrink-0">{leadingAction}</div>
          ) : canGoBack && onBack ? (
            <button
              type="button"
              onClick={onBack}
              aria-label={backLabel}
              className="nashira-tap min-h-[40px] min-w-[38px] sm:min-h-[44px] sm:min-w-[44px] -ml-1.5 sm:-ml-2 rounded-full flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-150 hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.1)]"
              style={{ color: 'var(--nashira-text)' }}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          ) : showBrandMark ? (
            <NashiraBrandMark size={38} variant="circle" className="shrink-0" />
          ) : null}

          <div className="min-w-0 flex flex-col justify-center">
            <h1
              className={`${
                showBrandMark
                  ? 'text-[20px] sm:text-[22px] font-semibold tracking-tight leading-none'
                  : actions
                    ? 'text-[15px] sm:text-[22px] font-semibold sm:font-medium tracking-tight leading-snug'
                    : 'text-lg sm:text-[22px] font-semibold sm:font-medium tracking-tight leading-snug'
              } truncate`}
            >
              {title}
            </h1>
            {subtitle && (
              <p
                className="text-xs leading-tight truncate mt-0.5"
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
