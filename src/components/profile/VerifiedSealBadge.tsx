import { useId } from 'react';

export interface VerifiedSealBadgeProps {
  /** Icon diameter in pixels (default 18px, proportional beside profile name). */
  size?: number;
  className?: string;
  title?: string;
}

/**
 * 8-point Islamic geometric seal (*Rub el Hizb*) Verified badge.
 * Two overlapping rounded squares rotated 45° forming an authentic emerald-mint star seal
 * with a centered white checkmark — inspired by social verified badges.
 */
export function VerifiedSealBadge({
  size = 18,
  className = '',
  title = 'Akun Verified NASHIRA',
}: VerifiedSealBadgeProps) {
  const reactId = useId();
  const gradId = `nashira-seal-grad-${reactId.replace(/:/g, '')}`;

  return (
    <span
      role="img"
      aria-label={title}
      title={title}
      className={`inline-flex items-center justify-center shrink-0 align-middle ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={gradId} x1="2" y1="2" x2="22" y2="22" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#14B890" />
            <stop offset="55%" stopColor="#0E8A6E" />
            <stop offset="100%" stopColor="#0A6B56" />
          </linearGradient>
        </defs>
        {/* Rub el Hizb: two overlapping squares rotated by 45 degrees */}
        <rect x="4.5" y="4.5" width="15" height="15" rx="2.6" fill={`url(#${gradId})`} />
        <rect
          x="4.5"
          y="4.5"
          width="15"
          height="15"
          rx="2.6"
          transform="rotate(45 12 12)"
          fill={`url(#${gradId})`}
        />
        {/* Crisp subtle inner rim for Material You depth */}
        <circle cx="12" cy="12" r="7.1" stroke="rgba(255,255,255,0.22)" strokeWidth="0.7" />
        {/* Centered white checkmark */}
        <path
          d="M8.6 12.2L10.95 14.55L15.65 9.65"
          stroke="#FFFFFF"
          strokeWidth="2.25"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
