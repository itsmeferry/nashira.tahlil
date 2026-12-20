import { useId } from 'react';
import type { AvatarFrameId } from './avatarFrames';

interface FramedAvatarProps {
  frameId?: AvatarFrameId;
  src?: string;
  alt: string;
  initials: string;
  size?: number;
  className?: string;
}

/**
 * Render avatar foto profil / inisial dengan 6 pilihan bingkai Islami
 * berbasis SVG/CSS ringan (zero-lag WebView).
 */
export function FramedAvatar({
  frameId = 'none',
  src,
  alt,
  initials,
  size = 56,
  className = '',
}: FramedAvatarProps) {
  const uid = useId().replace(/:/g, '');
  const hasFrame = frameId !== 'none';
  const innerSize = hasFrame ? Math.round(size * 0.78) : size;
  const fontSize = Math.max(11, Math.round(innerSize * 0.34));

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Frame Layer (SVG / CSS ringan) */}
      {frameId === 'emerald-minimal' && (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`fm-em-${uid}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#34D399" />
              <stop offset="50%" stopColor="#059669" />
              <stop offset="100%" stopColor="#10B981" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={`url(#fm-em-${uid})`}
            strokeWidth="3.2"
          />
          <circle
            cx="50"
            cy="50"
            r="41.5"
            fill="none"
            stroke="rgba(52,211,153,0.32)"
            strokeWidth="1"
          />
        </svg>
      )}

      {frameId === 'verified-seal' && (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="absolute inset-0 pointer-events-none drop-shadow-[0_0_8px_rgba(16,185,129,0.42)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`fm-vs-${uid}`} x1="12" y1="8" x2="88" y2="92" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="52%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#047857" />
            </linearGradient>
          </defs>
          <rect
            x="16"
            y="16"
            width="68"
            height="68"
            rx="10"
            fill="none"
            stroke={`url(#fm-vs-${uid})`}
            strokeWidth="4.2"
          />
          <rect
            x="16"
            y="16"
            width="68"
            height="68"
            rx="10"
            transform="rotate(45 50 50)"
            fill="none"
            stroke={`url(#fm-vs-${uid})`}
            strokeWidth="4.2"
          />
          <circle
            cx="50"
            cy="50"
            r="40.5"
            fill="none"
            stroke="rgba(255,255,255,0.45)"
            strokeWidth="1"
          />
        </svg>
      )}

      {frameId === 'cahaya-tilawah' && (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`fm-ct-${uid}`} x1="10" y1="4" x2="90" y2="96" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="50%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
          </defs>
          {/* Lingkaran dasar emas */}
          <circle
            cx="50"
            cy="50"
            r="45.5"
            fill="none"
            stroke={`url(#fm-ct-${uid})`}
            strokeWidth="3"
          />
          {/* Lengkungan mihrab di puncak atas */}
          <path
            d="M27 23 C34 10, 44 6, 50 3 C56 6, 66 10, 73 23"
            fill="none"
            stroke={`url(#fm-ct-${uid})`}
            strokeWidth="3"
            strokeLinecap="round"
          />
          <circle cx="50" cy="7.5" r="2.6" fill="#FDE68A" />
          <path
            d="M15 62 C18 82, 34 94, 50 94 C66 94, 82 82, 85 62"
            fill="none"
            stroke="rgba(253,230,138,0.55)"
            strokeWidth="1.4"
            strokeLinecap="round"
          />
        </svg>
      )}

      {frameId === 'istiqomah-dzikir' && (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="absolute inset-0 pointer-events-none"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`fm-id-${uid}`} x1="0" y1="0" x2="100" y2="100" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#E2E8F0" />
              <stop offset="45%" stopColor="#34D399" />
              <stop offset="100%" stopColor="#94A3B8" />
            </linearGradient>
          </defs>
          <circle
            cx="50"
            cy="50"
            r="46"
            fill="none"
            stroke={`url(#fm-id-${uid})`}
            strokeWidth="3"
            strokeDasharray="7 3.5"
          />
          <circle
            cx="50"
            cy="50"
            r="41.2"
            fill="none"
            stroke="rgba(226,232,240,0.6)"
            strokeWidth="1.2"
          />
          {/* 4 titik kardinal kilau perak-emerald */}
          <circle cx="50" cy="4.2" r="2.7" fill="#6EE7B7" />
          <circle cx="95.8" cy="50" r="2.7" fill="#E2E8F0" />
          <circle cx="50" cy="95.8" r="2.7" fill="#6EE7B7" />
          <circle cx="4.2" cy="50" r="2.7" fill="#E2E8F0" />
        </svg>
      )}

      {frameId === 'khatam-majelis' && (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          className="absolute inset-0 pointer-events-none drop-shadow-[0_0_9px_rgba(245,158,11,0.34)]"
          aria-hidden="true"
        >
          <defs>
            <linearGradient id={`fm-km-gold-${uid}`} x1="10" y1="10" x2="90" y2="90" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDE68A" />
              <stop offset="52%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id={`fm-km-em-${uid}`} x1="0" y1="100" x2="100" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#047857" />
              <stop offset="55%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#6EE7B7" />
            </linearGradient>
          </defs>
          {/* Outer Rub el Hizb Emerald */}
          <rect
            x="14.5"
            y="14.5"
            width="71"
            height="71"
            rx="8"
            fill="none"
            stroke={`url(#fm-km-em-${uid})`}
            strokeWidth="3.6"
          />
          <rect
            x="14.5"
            y="14.5"
            width="71"
            height="71"
            rx="8"
            transform="rotate(45 50 50)"
            fill="none"
            stroke={`url(#fm-km-em-${uid})`}
            strokeWidth="3.6"
          />
          {/* Inner Rub el Hizb Gold rotated 22.5° */}
          <rect
            x="19"
            y="19"
            width="62"
            height="62"
            rx="7"
            transform="rotate(22.5 50 50)"
            fill="none"
            stroke={`url(#fm-km-gold-${uid})`}
            strokeWidth="2.1"
            opacity="0.92"
          />
          <circle
            cx="50"
            cy="50"
            r="39.5"
            fill="none"
            stroke={`url(#fm-km-gold-${uid})`}
            strokeWidth="1.2"
          />
        </svg>
      )}

      {/* Inner Avatar Photo / Initials */}
      {src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="rounded-full object-cover relative z-10"
          style={{
            width: innerSize,
            height: innerSize,
            border:
              frameId === 'none'
                ? '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)'
                : '2px solid var(--nashira-surface)',
          }}
        />
      ) : (
        <div
          className="rounded-full flex items-center justify-center font-bold relative z-10"
          style={{
            width: innerSize,
            height: innerSize,
            fontSize,
            background:
              'linear-gradient(145deg, var(--nashira-primary-container), color-mix(in srgb, var(--nashira-primary) 26%, var(--nashira-primary-container)))',
            color: 'var(--nashira-on-primary-container)',
            border:
              frameId === 'none'
                ? '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)'
                : '2px solid var(--nashira-surface)',
          }}
        >
          {initials}
        </div>
      )}
    </div>
  );
}
