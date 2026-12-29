import type { ComponentType } from 'react';
import { ChevronLeft } from 'lucide-react';

export interface ProfileHeaderPillProps {
  title: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number; 'aria-hidden'?: boolean }>;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: React.ReactNode;
  /** Render non-sticky header inside modals/sheets when true. */
  inModal?: boolean;
}

/**
 * Global Borderless Frosted Floating Title Pill for Profil & ALL Profile sub-pages.
 * Uses pure CSS classes (`src/styles/profile-settings.css`) so the offline Android APK
 * matches the AI Studio preview identically without relying on arbitrary Tailwind utilities.
 */
export function ProfileHeaderPill({
  title,
  icon: Icon,
  onBack,
  backLabel = 'Kembali',
  rightSlot,
  inModal = false,
}: ProfileHeaderPillProps) {
  return (
    <header
      data-profile-header-pill="true"
      className={
        inModal
          ? 'nashira-profile-header-wrap nashira-profile-header-wrap--modal'
          : 'nashira-profile-header-wrap'
      }
    >
      <div className="nashira-profile-header-row">
        {onBack ? (
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            data-profile-back-btn="true"
            className="nashira-profile-back-btn nashira-tap"
          >
            <ChevronLeft className="w-5 h-5" strokeWidth={2.3} aria-hidden />
          </button>
        ) : (
          <span className="nashira-profile-header-spacer" aria-hidden="true" />
        )}

        <div className="nashira-profile-title-pill" role="heading" aria-level={1}>
          <span className="nashira-profile-title-pill-icon" aria-hidden="true">
            <Icon className="w-[13px] h-[13px]" strokeWidth={2.25} aria-hidden />
          </span>
          <span className="nashira-profile-title-pill-text">{title}</span>
          <span className="nashira-profile-title-pill-dot" aria-hidden="true" />
        </div>

        {rightSlot ? (
          <div className="nashira-profile-header-right">{rightSlot}</div>
        ) : (
          <span className="nashira-profile-header-spacer" aria-hidden="true" />
        )}
      </div>
    </header>
  );
}
