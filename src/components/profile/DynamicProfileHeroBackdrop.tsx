import type { AvatarFrameId } from './avatarFrames';

interface DynamicProfileHeroBackdropProps {
  frameId: AvatarFrameId;
  /** Use the official repeating brand motif only on the compact Profile hero card. */
  variant?: 'frame' | 'brand-pattern';
}

/**
 * Precision-staggered brick/offset grid matching the owner's reference pattern:
 * - Row 1 (top edge): 3 evenly spaced marks framing the top edge
 * - Row 2 (middle, shifted half-column): 2 marks flanking left & right edges, leaving a calm clear center
 * - Row 3 (bottom edge): 3 evenly spaced marks framing the bottom edge
 * Applied cleanly across all 5 active frames while preserving each frame's own icon & color identity.
 */
interface StaggeredSlot {
  left?: string;
  right?: string;
  top?: string;
  bottom?: string;
  transform?: string;
  op: number;
  scale?: number;
}

const STAGGERED_BRICK_SLOTS: readonly StaggeredSlot[] = [
  // Row 1 — top edge (3 balanced positions)
  { left: '-4%', top: '-10%', op: 0.085, scale: 0.96 },
  { left: '50%', top: '-22%', transform: 'translateX(-50%)', op: 0.06, scale: 0.92 },
  { right: '-4%', top: '-10%', op: 0.085, scale: 0.96 },
  // Row 2 — mid row shifted half-step (flanks avatar/content cleanly with wide open center)
  { left: '14%', top: '37%', transform: 'translateY(-50%)', op: 0.1, scale: 1.0 },
  { right: '14%', top: '37%', transform: 'translateY(-50%)', op: 0.1, scale: 1.0 },
  // Row 3 — bottom edge (3 balanced positions)
  { left: '-2%', bottom: '-12%', op: 0.08, scale: 0.94 },
  { left: '50%', bottom: '-24%', transform: 'translateX(-50%)', op: 0.055, scale: 0.9 },
  { right: '-2%', bottom: '-12%', op: 0.08, scale: 0.94 },
] as const;

function slotPositionStyle(slot: StaggeredSlot, baseSize: number) {
  const dim = Math.round(baseSize * (slot.scale ?? 1));
  return {
    left: slot.left,
    right: slot.right,
    top: slot.top,
    bottom: slot.bottom,
    width: dim,
    height: dim,
    opacity: slot.op,
    transform: slot.transform,
  };
}

/**
 * Dynamic precision-staggered watermark backdrop for Manage Profile & Profile hero cards.
 * Every frame uses its own established color identity blended with the active NASHIRA theme token
 * so Light Mode, Dark Mode, and all 9 palettes remain harmonious and legible.
 */
export function DynamicProfileHeroBackdrop({
  frameId,
  variant = 'frame',
}: DynamicProfileHeroBackdropProps) {
  if (variant === 'brand-pattern') {
    const marks = [
      { left: '-4%', top: '-34%', size: 112, opacity: 0.19 },
      { left: '22%', top: '40%', size: 92, opacity: 0.14 },
      { left: '48%', top: '-38%', size: 112, opacity: 0.18 },
      { left: '75%', top: '38%', size: 96, opacity: 0.15 },
      { right: '-5%', top: '-35%', size: 112, opacity: 0.18 },
    ];
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="nashira-brand-pattern"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {marks.map((mark, index) => (
          <div
            key={index}
            className="absolute"
            style={{
              left: mark.left,
              right: mark.right,
              top: mark.top,
              width: mark.size,
              height: mark.size,
              opacity: mark.opacity,
              background: 'linear-gradient(145deg, #079B67 4%, #12B879 52%, #65D84F 100%)',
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
        {[
          { left: '14%', top: '13%' },
          { left: '17%', top: '28%' },
          { left: '12%', top: '43%' },
          { left: '66%', top: '9%' },
          { left: '69%', top: '24%' },
          { left: '64%', top: '39%' },
          { right: '8%', top: '54%' },
          { right: '5%', top: '69%' },
        ].map((pixel, index) => (
          <span
            key={index}
            className="absolute rounded-[1px]"
            style={{
              ...pixel,
              width: index % 3 === 0 ? 7 : 5,
              height: index % 3 === 0 ? 7 : 5,
              opacity: 0.24,
              backgroundColor: 'var(--nashira-primary)',
            }}
          />
        ))}
      </div>
    );
  }

  if (frameId === 'none') {
    return null;
  }

  if (frameId === 'emerald-minimal') {
    const primaryTone = 'color-mix(in srgb, #10B981 42%, var(--nashira-primary))';
    const secondaryTone = 'color-mix(in srgb, #6EE7B7 46%, var(--nashira-primary))';
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="emerald-minimal"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {STAGGERED_BRICK_SLOTS.map((slot, idx) => {
          const isMid = idx === 3 || idx === 4;
          return (
            <div
              key={idx}
              className="absolute rounded-full"
              style={{
                ...slotPositionStyle(slot, isMid ? 64 : 58),
                border: `${isMid ? 3 : 2.5}px solid ${idx % 2 === 0 ? primaryTone : secondaryTone}`,
                boxShadow: `inset 0 0 0 7px color-mix(in srgb, ${secondaryTone} 32%, transparent)`,
              }}
            />
          );
        })}
      </div>
    );
  }

  if (frameId === 'cahaya-tilawah') {
    // Warm gold-amber blended gently with theme primary (matches frame's open Al-Qur'an & crescent identity)
    const goldTone = 'color-mix(in srgb, #C89B3C 60%, var(--nashira-primary))';
    const softAmber = 'color-mix(in srgb, #E6BE68 58%, var(--nashira-primary))';
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="cahaya-tilawah"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {STAGGERED_BRICK_SLOTS.map((slot, idx) => {
          const isCrescent = idx === 1 || idx === 6;
          return isCrescent ? (
            <svg
              key={idx}
              viewBox="0 0 36 36"
              className="absolute"
              style={{ ...slotPositionStyle(slot, 44), color: softAmber }}
              fill="currentColor"
            >
              <path d="M23.5 23A10.5 10.5 0 0 1 13 6a10.5 10.5 0 1 0 13.5 14 8.5 8.5 0 0 1-3 3Z" />
            </svg>
          ) : (
            <svg
              key={idx}
              viewBox="0 0 48 48"
              className="absolute"
              style={{ ...slotPositionStyle(slot, 58), color: goldTone }}
              fill="none"
              stroke="currentColor"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M24 14 C19 10 12 10 6 12 V36 C12 34 19 34 24 38 C29 34 36 34 42 36 V12 C36 10 29 10 24 14 Z" />
              <path d="M24 14 V38" />
              <line x1="11" y1="19" x2="19" y2="19" strokeOpacity="0.65" />
              <line x1="11" y1="24" x2="19" y2="24" strokeOpacity="0.65" />
              <line x1="29" y1="19" x2="37" y2="19" strokeOpacity="0.65" />
              <line x1="29" y1="24" x2="37" y2="24" strokeOpacity="0.65" />
            </svg>
          );
        })}
      </div>
    );
  }

  if (frameId === 'istiqomah-dzikir') {
    // Cool silver-emerald tone matching frame's tasbih beads identity
    const silverEmerald = 'color-mix(in srgb, #6E8F8A 56%, var(--nashira-primary))';
    const silverHint = 'color-mix(in srgb, #9FB5B2 58%, var(--nashira-primary))';
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="istiqomah-dzikir"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {STAGGERED_BRICK_SLOTS.map((slot, idx) => (
          <svg
            key={idx}
            viewBox="0 0 64 64"
            className="absolute"
            style={{
              ...slotPositionStyle(slot, 60),
              color: idx % 2 === 0 ? silverEmerald : silverHint,
            }}
            fill="currentColor"
          >
            {Array.from({ length: 12 }).map((_, bi) => {
              const angle = (bi / 12) * Math.PI * 2 - Math.PI / 2;
              const cx = 32 + Math.cos(angle) * 19;
              const cy = 28 + Math.sin(angle) * 19;
              return <circle key={bi} cx={cx} cy={cy} r={bi === 3 ? 4 : 3.1} />;
            })}
            <rect x="30" y="49" width="4" height="6" rx="2" />
            <path d="M29 56 L32 62 L35 56 Z" />
          </svg>
        ))}
      </div>
    );
  }

  if (frameId === 'khatam-majelis') {
    // Deep emerald mosque silhouettes anchored cleanly at bottom + precision brass Rub el Hizb stars in staggered grid
    const mosqueTone = 'color-mix(in srgb, #0F766E 38%, var(--nashira-primary))';
    const starTone = 'color-mix(in srgb, #B88E3A 54%, var(--nashira-primary))';
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="khatam-majelis"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {STAGGERED_BRICK_SLOTS.slice(0, 5).map((slot, idx) => (
          <svg
            key={`star-${idx}`}
            viewBox="0 0 40 40"
            className="absolute"
            style={{ ...slotPositionStyle(slot, 48), color: starTone }}
            fill="none"
            stroke="currentColor"
            strokeWidth="2.1"
          >
            <rect x="9" y="9" width="22" height="22" rx="2" />
            <rect x="9" y="9" width="22" height="22" rx="2" transform="rotate(45 20 20)" />
            <circle cx="20" cy="20" r="2.8" fill="currentColor" stroke="none" />
          </svg>
        ))}
        <div
          className="absolute bottom-0 left-[-4px]"
          style={{
            width: 118,
            height: 102,
            backgroundColor: mosqueTone,
            opacity: 0.1,
            transform: 'scaleX(-1)',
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
        <div
          className="absolute bottom-0 right-[-4px]"
          style={{
            width: 132,
            height: 114,
            backgroundColor: mosqueTone,
            opacity: 0.11,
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
      </div>
    );
  }

  // verified-seal: precision-staggered official NASHIRA logo brick pattern (matching Image 6 reference)
  const verifiedTint = 'color-mix(in srgb, var(--nashira-primary) 88%, #0E7C66)';
  return (
    <div
      aria-hidden="true"
      data-profile-hero-motif="verified-seal"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {STAGGERED_BRICK_SLOTS.map((slot, idx) => (
        <div
          key={idx}
          className="absolute"
          style={{
            ...slotPositionStyle(slot, 70),
            backgroundColor: verifiedTint,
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
