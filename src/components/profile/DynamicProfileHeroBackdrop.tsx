import type { AvatarFrameId } from './avatarFrames';

interface DynamicProfileHeroBackdropProps {
  frameId: AvatarFrameId;
}

const OPEN_QURAN_SLOTS = [
  { x: '6%', y: '10%', size: 46, rot: -16, op: 0.11 },
  { x: '82%', y: '8%', size: 50, rot: 14, op: 0.12 },
  { x: '16%', y: '68%', size: 40, rot: 10, op: 0.09 },
  { x: '78%', y: '64%', size: 44, rot: -14, op: 0.11 },
  { x: '48%', y: '4%', size: 34, rot: 6, op: 0.08 },
] as const;

const TASBIH_SLOTS = [
  { x: '4%', y: '8%', size: 56, rot: -20, op: 0.12 },
  { x: '80%', y: '10%', size: 58, rot: 18, op: 0.11 },
  { x: '12%', y: '62%', size: 50, rot: 16, op: 0.10 },
  { x: '76%', y: '58%', size: 54, rot: -12, op: 0.12 },
  { x: '44%', y: '74%', size: 40, rot: 22, op: 0.08 },
] as const;

const RING_SLOTS = [
  { x: '-4%', y: '-12%', size: 96, stroke: 3.5, op: 0.12 },
  { x: '78%', y: '-8%', size: 84, stroke: 3, op: 0.11 },
  { x: '12%', y: '58%', size: 68, stroke: 2.5, op: 0.10 },
  { x: '82%', y: '58%', size: 74, stroke: 3, op: 0.12 },
  { x: '26%', y: '18%', size: 34, stroke: 2, op: 0.09 },
  { x: '68%', y: '26%', size: 42, stroke: 2, op: 0.09 },
] as const;

const VERIFIED_LOGO_SLOTS = [
  { x: '3%', y: '8%', size: 68, rot: -14, op: 0.11 },
  { x: '78%', y: '6%', size: 74, rot: 12, op: 0.12 },
  { x: '12%', y: '58%', size: 62, rot: 16, op: 0.09 },
  { x: '74%', y: '56%', size: 66, rot: -10, op: 0.11 },
] as const;

const MOSQUE_SLOTS = [
  { x: '-2%', y: 'bottom', w: 120, h: 112, flip: true, op: 0.11 },
  { x: 'right', y: 'bottom', w: 136, h: 126, flip: false, op: 0.13 },
] as const;

/**
 * Dynamic aesthetic watermark backdrop for Manage Profile & Profile hero cards
 * matching the user's active Avatar Frame selection and current theme palette.
 */
export function DynamicProfileHeroBackdrop({ frameId }: DynamicProfileHeroBackdropProps) {
  if (frameId === 'none') {
    return null;
  }

  if (frameId === 'emerald-minimal') {
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="emerald-minimal"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {RING_SLOTS.map((ring, idx) => (
          <div
            key={idx}
            className="absolute rounded-full"
            style={{
              left: ring.x,
              top: ring.y,
              width: ring.size,
              height: ring.size,
              border: `${ring.stroke}px solid var(--nashira-primary)`,
              opacity: ring.op,
              boxShadow:
                idx % 2 === 0
                  ? 'inset 0 0 0 6px color-mix(in srgb, var(--nashira-primary) 26%, transparent)'
                  : undefined,
            }}
          />
        ))}
      </div>
    );
  }

  if (frameId === 'cahaya-tilawah') {
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="cahaya-tilawah"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
        style={{ color: 'var(--nashira-primary)' }}
      >
        {OPEN_QURAN_SLOTS.map((s, idx) => (
          <svg
            key={idx}
            viewBox="0 0 48 48"
            className="absolute"
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              opacity: s.op,
              transform: `rotate(${s.rot}deg)`,
            }}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            {/* Open Mushaf / Al-Qur'an */}
            <path d="M24 14 C19 10 12 10 6 12 V36 C12 34 19 34 24 38 C29 34 36 34 42 36 V12 C36 10 29 10 24 14 Z" />
            <path d="M24 14 V38" />
            <line x1="11" y1="19" x2="19" y2="19" strokeOpacity="0.7" />
            <line x1="11" y1="24" x2="19" y2="24" strokeOpacity="0.7" />
            <line x1="11" y1="29" x2="18" y2="29" strokeOpacity="0.55" />
            <line x1="29" y1="19" x2="37" y2="19" strokeOpacity="0.7" />
            <line x1="29" y1="24" x2="37" y2="24" strokeOpacity="0.7" />
            <line x1="30" y1="29" x2="37" y2="29" strokeOpacity="0.55" />
          </svg>
        ))}
      </div>
    );
  }

  if (frameId === 'istiqomah-dzikir') {
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="istiqomah-dzikir"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
        style={{ color: 'var(--nashira-primary)' }}
      >
        {TASBIH_SLOTS.map((s, idx) => (
          <svg
            key={idx}
            viewBox="0 0 64 64"
            className="absolute"
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              opacity: s.op,
              transform: `rotate(${s.rot}deg)`,
            }}
            fill="currentColor"
          >
            {/* Ring of tasbih beads */}
            {Array.from({ length: 12 }).map((_, bi) => {
              const angle = (bi / 12) * Math.PI * 2 - Math.PI / 2;
              const cx = 32 + Math.cos(angle) * 19;
              const cy = 28 + Math.sin(angle) * 19;
              return <circle key={bi} cx={cx} cy={cy} r={bi === 3 ? 4.2 : 3.2} />;
            })}
            {/* Imam / Tassel */}
            <rect x="30" y="49" width="4" height="6" rx="2" />
            <path d="M29 56 L32 62 L35 56 Z" />
          </svg>
        ))}
      </div>
    );
  }

  if (frameId === 'khatam-majelis') {
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="khatam-majelis"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {MOSQUE_SLOTS.map((m, idx) => (
          <div
            key={idx}
            className="absolute bottom-0"
            style={{
              left: m.x === 'right' ? undefined : m.x,
              right: m.x === 'right' ? '-4px' : undefined,
              width: m.w,
              height: m.h,
              backgroundColor: 'var(--nashira-primary)',
              opacity: m.op,
              transform: m.flip ? 'scaleX(-1)' : undefined,
              WebkitMaskImage: 'url(/assets/mosque-silhouette.png)',
              maskImage: 'url(/assets/mosque-silhouette.png)',
              WebkitMaskSize: 'contain',
              maskSize: 'contain',
              WebkitMaskRepeat: 'no-repeat',
              maskRepeat: 'no-repeat',
              WebkitMaskPosition: 'right bottom',
              maskPosition: 'right bottom',
            }}
          />
        ))}
      </div>
    );
  }

  // verified-seal: soft large scattered official NASHIRA logos
  return (
    <div
      aria-hidden="true"
      data-profile-hero-motif="verified-seal"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {VERIFIED_LOGO_SLOTS.map((logo, idx) => (
        <div
          key={idx}
          className="absolute"
          style={{
            left: logo.x,
            top: logo.y,
            width: logo.size,
            height: logo.size,
            backgroundColor: 'var(--nashira-primary)',
            opacity: logo.op,
            transform: `rotate(${logo.rot}deg)`,
            WebkitMaskImage: 'url(/nashira-icon-transparent.png)',
            maskImage: 'url(/nashira-icon-transparent.png)',
            WebkitMaskSize: 'contain',
            maskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            maskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskPosition: 'center',
          }}
        />
      ))}
    </div>
  );
}
