import { useId } from 'react';

interface VerifiedSealIconProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Segel Verified Islami berbentuk bintang 8 sudut (Rub el Hizb)
 * dengan gradien emerald-mint dan centang putih di tengahnya.
 */
export function VerifiedSealIcon({
  size = 18,
  className = '',
  title = 'Akun Verified NASHIRA',
}: VerifiedSealIconProps) {
  const gradId = useId().replace(/:/g, '');

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={title}
      className={`shrink-0 ${className}`}
    >
      <title>{title}</title>
      <defs>
        <linearGradient id={`nashira-seal-${gradId}`} x1="3" y1="2" x2="21" y2="22" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="55%" stopColor="#10B981" />
          <stop offset="100%" stopColor="#047857" />
        </linearGradient>
      </defs>
      {/* Rub el Hizb: dua persegi yang berputar 45 derajat */}
      <rect
        x="4.6"
        y="4.6"
        width="14.8"
        height="14.8"
        rx="2.4"
        fill={`url(#nashira-seal-${gradId})`}
      />
      <rect
        x="4.6"
        y="4.6"
        width="14.8"
        height="14.8"
        rx="2.4"
        transform="rotate(45 12 12)"
        fill={`url(#nashira-seal-${gradId})`}
      />
      {/* Highlight tepi tipis */}
      <circle
        cx="12"
        cy="12"
        r="7.4"
        stroke="rgba(255,255,255,0.22)"
        strokeWidth="0.7"
      />
      {/* Ikon centang putih bersih di tengah */}
      <path
        d="M8.5 12.2L10.9 14.6L15.6 9.5"
        stroke="#FFFFFF"
        strokeWidth="2.35"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
