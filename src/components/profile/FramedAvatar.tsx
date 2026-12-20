import { useId } from 'react';
import type { AvatarFrameId } from '../../services/avatarFrameService';

export interface FramedAvatarProps {
  src?: string;
  alt: string;
  initials: string;
  frameId?: AvatarFrameId;
  /** Diameter of the inner circular photo/avatar in pixels (default 56). */
  size?: number;
  className?: string;
}

/**
 * Lightweight zero-lag SVG/CSS avatar frame renderer for Android WebView.
 * Supports all 6 NASHIRA Islamic avatar frames.
 */
export function FramedAvatar({
  src,
  alt,
  initials,
  frameId = 'none',
  size = 56,
  className = '',
}: FramedAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const hasFrame = frameId !== 'none';
  const outerSize = hasFrame ? Math.round(size + Math.max(16, size * 0.3)) : size;
  const fontSize = Math.max(12, Math.round(size * 0.32));

  const renderFrameSvg = () => {
    if (frameId === 'none') return null;

    if (frameId === 'emerald-minimal') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`em-${uid}`} x1="8" y1="8" x2="92" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#1BC59C" />
              <stop offset="50%" stopColor="#0E7C66" />
              <stop offset="100%" stopColor="#095848" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="46" stroke={`url(#em-${uid})`} strokeWidth="3.2" />
          <circle cx="50" cy="50" r="42" stroke="rgba(27,197,156,0.28)" strokeWidth="1" />
        </svg>
      );
    }

    if (frameId === 'verified-seal') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`vs-${uid}`} x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="50%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          {/* Soft outer aura ring without heavy blur filters */}
          <circle cx="50" cy="50" r="48" stroke="rgba(16,185,129,0.22)" strokeWidth="2.5" />
          {/* 8-point Rub el Hizb star seal */}
          <rect
            x="16.5"
            y="16.5"
            width="67"
            height="67"
            rx="8"
            stroke={`url(#vs-${uid})`}
            strokeWidth="3.4"
            fill="rgba(16,185,129,0.10)"
          />
          <rect
            x="16.5"
            y="16.5"
            width="67"
            height="67"
            rx="8"
            transform="rotate(45 50 50)"
            stroke={`url(#vs-${uid})`}
            strokeWidth="3.4"
            fill="rgba(16,185,129,0.10)"
          />
          <circle cx="50" cy="50" r="40" stroke="rgba(167,243,208,0.65)" strokeWidth="1.2" />
        </svg>
      );
    }

    if (frameId === 'cahaya-tilawah') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`ct-${uid}`} x1="12" y1="6" x2="88" y2="94" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="48%" stopColor="#D99B26" />
              <stop offset="100%" stopColor="#92600E" />
            </linearGradient>
          </defs>
          {/* Base warm gold ring */}
          <circle cx="50" cy="50" r="44.5" stroke={`url(#ct-${uid})`} strokeWidth="2.8" />
          {/* Mihrab pointed arch accent on top */}
          <path
            d="M32 16 C37 9, 44 5, 50 3 C56 5, 63 9, 68 16"
            stroke={`url(#ct-${uid})`}
            strokeWidth="2.6"
            strokeLinecap="round"
            fill="rgba(245,158,11,0.12)"
          />
          <circle cx="50" cy="6.5" r="2.1" fill="#FDE68A" />
          {/* Delicate crescent & bottom floral dot */}
          <circle cx="50" cy="95" r="2.1" fill="#D99B26" />
          <circle cx="14" cy="50" r="1.4" fill="#F59E0B" opacity="0.85" />
          <circle cx="86" cy="50" r="1.4" fill="#F59E0B" opacity="0.85" />
          <circle cx="50" cy="50" r="40.5" stroke="rgba(253,230,138,0.45)" strokeWidth="1" strokeDasharray="3 3" />
        </svg>
      );
    }

    if (frameId === 'istiqomah-dzikir') {
      return (
        <svg
          className="absolute inset-0 w-full h-full pointer-events-none nashira-frame-shimmer"
          viewBox="0 0 100 100"
          fill="none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`id-${uid}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="35%" stopColor="#34D399" />
              <stop offset="68%" stopColor="#CBD5E1" />
              <stop offset="100%" stopColor="#0E7C66" />
            </linearGradient>
          </defs>
          <circle cx="50" cy="50" r="46" stroke={`url(#id-${uid})`} strokeWidth="2.8" />
          <circle
            cx="50"
            cy="50"
            r="41.5"
            stroke={`url(#id-${uid})`}
            strokeWidth="1.5"
            strokeDasharray="6 4"
          />
          {/* 8 subtle tasbih pearl beads at cardinal & diagonal points */}
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => {
            const rad = (deg * Math.PI) / 180;
            const cx = 50 + Math.cos(rad) * 46;
            const cy = 50 + Math.sin(rad) * 46;
            return (
              <circle
                key={deg}
                cx={cx}
                cy={cy}
                r={deg % 90 === 0 ? 2.6 : 1.7}
                fill={deg % 90 === 0 ? '#E2E8F0' : '#6EE7B7'}
                stroke="#0F766E"
                strokeWidth="0.6"
              />
            );
          })}
        </svg>
      );
    }

    // khatam-majelis — exclusive double emerald-gold Rub el Hizb frame
    return (
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none"
        viewBox="0 0 100 100"
        fill="none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`km-gold-${uid}`} x1="8" y1="8" x2="92" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#FDE68A" />
            <stop offset="50%" stopColor="#D99B26" />
            <stop offset="100%" stopColor="#B45309" />
          </linearGradient>
          <linearGradient id={`km-em-${uid}`} x1="92" y1="8" x2="8" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#34D399" />
            <stop offset="55%" stopColor="#0E7C66" />
            <stop offset="100%" stopColor="#065F46" />
          </linearGradient>
        </defs>
        {/* Outer gold Rub el Hizb */}
        <rect
          x="15.5"
          y="15.5"
          width="69"
          height="69"
          rx="6"
          stroke={`url(#km-gold-${uid})`}
          strokeWidth="2.8"
          fill="rgba(217,155,38,0.08)"
        />
        <rect
          x="15.5"
          y="15.5"
          width="69"
          height="69"
          rx="6"
          transform="rotate(45 50 50)"
          stroke={`url(#km-gold-${uid})`}
          strokeWidth="2.8"
          fill="rgba(217,155,38,0.08)"
        />
        {/* Inner emerald Rub el Hizb rotated 22.5° */}
        <rect
          x="19.5"
          y="19.5"
          width="61"
          height="61"
          rx="5"
          transform="rotate(22.5 50 50)"
          stroke={`url(#km-em-${uid})`}
          strokeWidth="2.2"
          fill="none"
        />
        <circle cx="50" cy="50" r="39.5" stroke={`url(#km-gold-${uid})`} strokeWidth="1.4" />
        {/* 4 crown diamond dots */}
        <circle cx="50" cy="5" r="2.2" fill="#FDE68A" />
        <circle cx="50" cy="95" r="2.2" fill="#FDE68A" />
        <circle cx="5" cy="50" r="2.2" fill="#34D399" />
        <circle cx="95" cy="50" r="2.2" fill="#34D399" />
      </svg>
    );
  };

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: outerSize, height: outerSize }}
    >
      {renderFrameSvg()}
      {src ? (
        <img
          src={src}
          alt={alt}
          className="rounded-full object-cover relative z-[1]"
          style={{
            width: size,
            height: size,
            border: hasFrame
              ? '2px solid color-mix(in srgb, var(--nashira-bg) 82%, transparent)'
              : '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
          }}
        />
      ) : (
        <div
          className="rounded-full flex items-center justify-center font-bold relative z-[1]"
          style={{
            width: size,
            height: size,
            fontSize,
            background:
              'linear-gradient(145deg, var(--nashira-primary-container), color-mix(in srgb, var(--nashira-primary) 28%, var(--nashira-primary-container)))',
            color: 'var(--nashira-on-primary-container)',
            border: hasFrame
              ? '2px solid color-mix(in srgb, var(--nashira-bg) 82%, transparent)'
              : '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
          }}
        >
          {initials}
        </div>
      )}
    </div>
  );
}
