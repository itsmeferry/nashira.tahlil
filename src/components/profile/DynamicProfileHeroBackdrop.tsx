import type { AvatarFrameId } from './avatarFrames';

interface DynamicProfileHeroBackdropProps {
  frameId: AvatarFrameId;
}

/**
 * Tailored organic watermark layouts per Avatar Frame.
 * Every layout keeps the center reading zone calm so avatar, name, username,
 * and Verified seal always maintain crisp contrast and legibility.
 */
const VERIFIED_LOGO_SLOTS = [
  { x: '2%', y: '6%', size: 68, rot: -18, op: 0.11 },
  { x: '17%', y: '-8%', size: 32, rot: 22, op: 0.065 },
  { x: '84%', y: '4%', size: 74, rot: 14, op: 0.12 },
  { x: '71%', y: '-6%', size: 28, rot: -26, op: 0.06 },
  { x: '-3%', y: '56%', size: 46, rot: 26, op: 0.085 },
  { x: '11%', y: '72%', size: 58, rot: -11, op: 0.095 },
  { x: '78%', y: '58%', size: 62, rot: -16, op: 0.105 },
  { x: '91%', y: '44%', size: 26, rot: 18, op: 0.055 },
  { x: '66%', y: '80%', size: 34, rot: 19, op: 0.065 },
  { x: '27%', y: '82%', size: 24, rot: -20, op: 0.05 },
] as const;

const RING_SLOTS = [
  { x: '-6%', y: '-18%', size: 110, stroke: 3.5, op: 0.12, double: true },
  { x: '81%', y: '-14%', size: 96, stroke: 3, op: 0.11, double: false },
  { x: '10%', y: '66%', size: 76, stroke: 2.5, op: 0.095, double: true },
  { x: '84%', y: '62%', size: 64, stroke: 2.5, op: 0.1, double: false },
  { x: '24%', y: '10%', size: 30, stroke: 2, op: 0.075, double: false },
  { x: '71%', y: '20%', size: 42, stroke: 2, op: 0.08, double: true },
  { x: '66%', y: '78%', size: 24, stroke: 1.75, op: 0.065, double: false },
  { x: '4%', y: '42%', size: 20, stroke: 1.75, op: 0.06, double: false },
] as const;

const OPEN_QURAN_SLOTS = [
  { x: '4%', y: '9%', size: 52, rot: -17, op: 0.12, kind: 'book' as const },
  { x: '19%', y: '2%', size: 22, rot: 18, op: 0.08, kind: 'crescent' as const },
  { x: '82%', y: '7%', size: 46, rot: 15, op: 0.115, kind: 'book' as const },
  { x: '71%', y: '12%', size: 20, rot: -22, op: 0.075, kind: 'crescent' as const },
  { x: '10%', y: '66%', size: 42, rot: 11, op: 0.095, kind: 'book' as const },
  { x: '26%', y: '79%', size: 18, rot: -14, op: 0.07, kind: 'crescent' as const },
  { x: '78%', y: '62%', size: 50, rot: -13, op: 0.11, kind: 'book' as const },
  { x: '90%', y: '42%', size: 24, rot: 25, op: 0.075, kind: 'crescent' as const },
  { x: '67%', y: '81%', size: 16, rot: 8, op: 0.065, kind: 'crescent' as const },
] as const;

const TASBIH_SLOTS = [
  { x: '3%', y: '7%', size: 60, rot: -22, op: 0.12 },
  { x: '18%', y: '76%', size: 36, rot: 31, op: 0.075 },
  { x: '80%', y: '8%', size: 54, rot: 19, op: 0.11 },
  { x: '89%', y: '46%', size: 28, rot: -28, op: 0.065 },
  { x: '8%', y: '56%', size: 48, rot: 16, op: 0.095 },
  { x: '74%', y: '60%', size: 58, rot: -12, op: 0.115 },
  { x: '25%', y: '-4%', size: 26, rot: -9, op: 0.06 },
  { x: '66%', y: '80%', size: 30, rot: 24, op: 0.07 },
] as const;

const RUB_EL_HIZB_ACCENTS = [
  { x: '6%', y: '10%', size: 34, rot: 14, op: 0.1 },
  { x: '20%', y: '20%', size: 18, rot: 28, op: 0.065 },
  { x: '84%', y: '8%', size: 38, rot: -16, op: 0.105 },
  { x: '72%', y: '22%', size: 20, rot: 22, op: 0.06 },
] as const;

const MOSQUE_SLOTS = [
  { x: '-2%', y: 'bottom', w: 124, h: 110, flip: true, op: 0.1 },
  { x: 'right', y: 'bottom', w: 142, h: 126, flip: false, op: 0.12 },
] as const;

/**
 * Dynamic organic watermark backdrop for Manage Profile & Profile hero cards.
 * Each frame uses its own established color identity blended with the active
 * NASHIRA theme token so Light Mode, Dark Mode, and all 9 palettes remain harmonious.
 */
export function DynamicProfileHeroBackdrop({ frameId }: DynamicProfileHeroBackdropProps) {
  if (frameId === 'none') {
    return null;
  }

  if (frameId === 'emerald-minimal') {
    const primaryTone = 'color-mix(in srgb, #10B981 36%, var(--nashira-primary))';
    const secondaryTone = 'color-mix(in srgb, #6EE7B7 44%, var(--nashira-primary))';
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
              border: `${ring.stroke}px solid ${idx % 2 === 0 ? primaryTone : secondaryTone}`,
              opacity: ring.op,
              boxShadow: ring.double
                ? `inset 0 0 0 6px color-mix(in srgb, ${secondaryTone} 28%, transparent)`
                : undefined,
            }}
          />
        ))}
      </div>
    );
  }

  if (frameId === 'cahaya-tilawah') {
    // Warm gold-amber blended gently with theme primary (matches frame's Al-Qur'an & crescent identity)
    const goldTone = 'color-mix(in srgb, #C89B3C 58%, var(--nashira-primary))';
    const softAmber = 'color-mix(in srgb, #E6BE68 55%, var(--nashira-primary))';
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="cahaya-tilawah"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {OPEN_QURAN_SLOTS.map((s, idx) =>
          s.kind === 'book' ? (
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
                color: goldTone,
                transform: `rotate(${s.rot}deg)`,
              }}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M24 14 C19 10 12 10 6 12 V36 C12 34 19 34 24 38 C29 34 36 34 42 36 V12 C36 10 29 10 24 14 Z" />
              <path d="M24 14 V38" />
              <line x1="11" y1="19" x2="19" y2="19" strokeOpacity="0.65" />
              <line x1="11" y1="24" x2="19" y2="24" strokeOpacity="0.65" />
              <line x1="11" y1="29" x2="18" y2="29" strokeOpacity="0.5" />
              <line x1="29" y1="19" x2="37" y2="19" strokeOpacity="0.65" />
              <line x1="29" y1="24" x2="37" y2="24" strokeOpacity="0.65" />
              <line x1="30" y1="29" x2="37" y2="29" strokeOpacity="0.5" />
            </svg>
          ) : (
            <svg
              key={idx}
              viewBox="0 0 32 32"
              className="absolute"
              style={{
                left: s.x,
                top: s.y,
                width: s.size,
                height: s.size,
                opacity: s.op,
                color: softAmber,
                transform: `rotate(${s.rot}deg)`,
              }}
              fill="currentColor"
            >
              <path d="M21 20.5A9.5 9.5 0 0 1 11.5 5a9.5 9.5 0 1 0 12.2 12.8 7.5 7.5 0 0 1-2.7 2.7Z" />
            </svg>
          )
        )}
      </div>
    );
  }

  if (frameId === 'istiqomah-dzikir') {
    // Cool silver-emerald tone matching frame's tasbih beads identity
    const silverEmerald = 'color-mix(in srgb, #6E8F8A 52%, var(--nashira-primary))';
    const silverHint = 'color-mix(in srgb, #9FB5B2 58%, var(--nashira-primary))';
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="istiqomah-dzikir"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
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
              color: idx % 2 === 0 ? silverEmerald : silverHint,
              transform: `rotate(${s.rot}deg)`,
            }}
            fill="currentColor"
          >
            {Array.from({ length: 12 }).map((_, bi) => {
              const angle = (bi / 12) * Math.PI * 2 - Math.PI / 2;
              const cx = 32 + Math.cos(angle) * 19;
              const cy = 28 + Math.sin(angle) * 19;
              return <circle key={bi} cx={cx} cy={cy} r={bi === 3 ? 4.1 : 3.1} />;
            })}
            <rect x="30" y="49" width="4" height="6" rx="2" />
            <path d="M29 56 L32 62 L35 56 Z" />
          </svg>
        ))}
      </div>
    );
  }

  if (frameId === 'khatam-majelis') {
    // Deep emerald mosque silhouettes paired with warm brass Rub el Hizb corner stars
    const mosqueTone = 'color-mix(in srgb, #0F766E 36%, var(--nashira-primary))';
    const starTone = 'color-mix(in srgb, #B88E3A 50%, var(--nashira-primary))';
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="khatam-majelis"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {RUB_EL_HIZB_ACCENTS.map((s, idx) => (
          <svg
            key={`star-${idx}`}
            viewBox="0 0 40 40"
            className="absolute"
            style={{
              left: s.x,
              top: s.y,
              width: s.size,
              height: s.size,
              opacity: s.op,
              color: starTone,
              transform: `rotate(${s.rot}deg)`,
            }}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <rect x="9" y="9" width="22" height="22" rx="2" />
            <rect x="9" y="9" width="22" height="22" rx="2" transform="rotate(45 20 20)" />
            <circle cx="20" cy="20" r="3" fill="currentColor" stroke="none" />
          </svg>
        ))}
        {MOSQUE_SLOTS.map((m, idx) => (
          <div
            key={idx}
            className="absolute bottom-0"
            style={{
              left: m.x === 'right' ? undefined : m.x,
              right: m.x === 'right' ? '-4px' : undefined,
              width: m.w,
              height: m.h,
              backgroundColor: mosqueTone,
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

  // verified-seal: varied organic scattered official NASHIRA logo marks with clear central reading zone
  const verifiedTint = 'color-mix(in srgb, var(--nashira-primary) 88%, #0E7C66)';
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
            backgroundColor: verifiedTint,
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
