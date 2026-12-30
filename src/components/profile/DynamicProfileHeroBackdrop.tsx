import type { AvatarFrameId } from './avatarFrames';

interface DynamicProfileHeroBackdropProps {
  frameId: AvatarFrameId;
  /** Use the official repeating NASHIRA brand pattern only on the compact Profile hero card. */
  variant?: 'frame' | 'brand-pattern';
}

interface BrandPatternRow {
  top: string;
  offsetX: string;
  cols: number;
}

const BRAND_PATTERN_ROWS: readonly BrandPatternRow[] = [
  { top: '-30px', offsetX: '-22px', cols: 7 },
  { top: '24px', offsetX: '52px', cols: 7 },
  { top: '76px', offsetX: '-22px', cols: 7 },
] as const;

const BRAND_PIXEL_ACCENTS: ReadonlyArray<{
  left: string;
  top: string;
  size: number;
  tone: 'primary' | 'container' | 'blend';
  opacity: number;
}> = [
  // Row 1 -> Row 2 diagonal accents
  { left: '6%', top: '18%', size: 6, tone: 'primary', opacity: 0.44 },
  { left: '19%', top: '10%', size: 5, tone: 'container', opacity: 0.56 },
  { left: '34%', top: '24%', size: 4, tone: 'blend', opacity: 0.38 },
  { left: '53%', top: '12%', size: 6, tone: 'container', opacity: 0.54 },
  { left: '67%', top: '26%', size: 5, tone: 'primary', opacity: 0.44 },
  { left: '83%', top: '14%', size: 6, tone: 'blend', opacity: 0.5 },
  { left: '94%', top: '28%', size: 5, tone: 'container', opacity: 0.52 },
  // Row 2 -> Row 3 diagonal accents
  { left: '4%', top: '76%', size: 5, tone: 'container', opacity: 0.48 },
  { left: '24%', top: '80%', size: 4, tone: 'primary', opacity: 0.36 },
  { left: '46%', top: '74%', size: 5, tone: 'blend', opacity: 0.32 },
  { left: '72%', top: '78%', size: 6, tone: 'container', opacity: 0.54 },
  { left: '88%', top: '72%', size: 5, tone: 'primary', opacity: 0.48 },
  { left: '96%', top: '56%', size: 4, tone: 'blend', opacity: 0.42 },
] as const;

function resolveBrandPixelColor(tone: 'primary' | 'container' | 'blend'): string {
  if (tone === 'container') {
    return 'rgb(calc(var(--nashira-primary-r)*0.52 + var(--nashira-primary-container-r)*0.48), calc(var(--nashira-primary-g)*0.52 + var(--nashira-primary-container-g)*0.48), calc(var(--nashira-primary-b)*0.52 + var(--nashira-primary-container-b)*0.48))';
  }
  if (tone === 'blend') {
    return 'rgb(calc(var(--nashira-primary-r)*0.78 + var(--nashira-on-primary-container-r)*0.22), calc(var(--nashira-primary-g)*0.78 + var(--nashira-on-primary-container-g)*0.22), calc(var(--nashira-primary-b)*0.78 + var(--nashira-on-primary-container-b)*0.22))';
  }
  return 'var(--nashira-primary)';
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
 * Every motif blends seamlessly with the active NASHIRA Material You theme token
 * so Light Mode, Dark Mode, and all palettes (including Android 12+ Dynamic Color) remain harmonious.
 */
export function DynamicProfileHeroBackdrop({
  frameId,
  variant = 'frame',
}: DynamicProfileHeroBackdropProps) {
  if (variant === 'brand-pattern') {
    return (
      <div
        aria-hidden="true"
        data-profile-hero-motif="nashira-brand-pattern"
        data-brand-pattern-theme-adaptive="true"
        className="pointer-events-none select-none absolute inset-0 overflow-hidden"
      >
        {/* Subtle theme-adaptive ambient gradient wash */}
        <div
          className="absolute inset-0 opacity-95 dark:opacity-65"
          style={{
            background:
              'linear-gradient(125deg, rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.18) 0%, rgba(var(--nashira-primary-container-r), var(--nashira-primary-container-g), var(--nashira-primary-container-b), 0.1) 45%, rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.22) 100%)',
          }}
        />

        {/* Repeating staggered diagonal official NASHIRA logo pattern tinted dynamically via CSS mask */}
        <div className="absolute inset-0 opacity-[0.28] dark:opacity-[0.30]">
          {BRAND_PATTERN_ROWS.map((row, rowIdx) => (
            <div
              key={rowIdx}
              className="absolute flex items-center gap-[58px] sm:gap-[62px]"
              style={{
                top: row.top,
                left: row.offsetX,
              }}
            >
              {Array.from({ length: row.cols }).map((_, colIdx) => (
                <span
                  key={colIdx}
                  data-brand-pattern-mask="true"
                  className="block w-[88px] h-[88px] sm:w-[94px] sm:h-[94px] shrink-0"
                  style={{
                    background:
                      'linear-gradient(135deg, var(--nashira-primary) 0%, rgb(calc(var(--nashira-primary-r)*0.55 + var(--nashira-primary-container-r)*0.45), calc(var(--nashira-primary-g)*0.55 + var(--nashira-primary-container-g)*0.45), calc(var(--nashira-primary-b)*0.55 + var(--nashira-primary-container-b)*0.45)) 100%)',
                    WebkitMaskImage: "url('/nashira-icon-transparent.png')",
                    maskImage: "url('/nashira-icon-transparent.png')",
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
          ))}
        </div>

        {/* Crisp theme-adaptive pixel square accents along diagonals */}
        {BRAND_PIXEL_ACCENTS.map((pixel, idx) => (
          <span
            key={idx}
            className="absolute rounded-[1.5px]"
            style={{
              left: pixel.left,
              top: pixel.top,
              width: pixel.size,
              height: pixel.size,
              backgroundColor: resolveBrandPixelColor(pixel.tone),
              opacity: pixel.opacity,
            }}
          />
        ))}

        {/* Theme-aware center readability veil (preserves crisp avatar, name, @username pill & Verified badge in Light & Dark Mode) */}
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(var(--nashira-surface-r), var(--nashira-surface-g), var(--nashira-surface-b), 0.18) 0%, rgba(var(--nashira-surface-r), var(--nashira-surface-g), var(--nashira-surface-b), 0.74) 22%, rgba(var(--nashira-surface-r), var(--nashira-surface-g), var(--nashira-surface-b), 0.82) 58%, rgba(var(--nashira-surface-r), var(--nashira-surface-g), var(--nashira-surface-b), 0.48) 74%, rgba(var(--nashira-surface-r), var(--nashira-surface-g), var(--nashira-surface-b), 0.1) 100%)',
          }}
        />
      </div>
    );
  }

  if (frameId === 'none') {
    return null;
  }

  if (frameId === 'emerald-minimal') {
    const primaryTone = 'rgb(calc(6.72 + var(--nashira-primary-r)*0.58), calc(77.7 + var(--nashira-primary-g)*0.58), calc(54.18 + var(--nashira-primary-b)*0.58))';
    const secondaryTone = 'rgb(calc(50.6 + var(--nashira-primary-r)*0.54), calc(106.26 + var(--nashira-primary-g)*0.54), calc(84.18 + var(--nashira-primary-b)*0.54))';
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
                boxShadow: 'inset 0 0 0 7px rgba(calc(50.6 + var(--nashira-primary-r)*0.54), calc(106.26 + var(--nashira-primary-g)*0.54), calc(84.18 + var(--nashira-primary-b)*0.54), 0.32)',
              }}
            />
          );
        })}
      </div>
    );
  }

  if (frameId === 'cahaya-tilawah') {
    // Warm gold-amber blended gently with theme primary (matches frame's open Al-Qur'an & crescent identity)
    const goldTone = 'rgb(calc(120 + var(--nashira-primary-r)*0.4), calc(93 + var(--nashira-primary-g)*0.4), calc(36 + var(--nashira-primary-b)*0.4))';
    const softAmber = 'rgb(calc(133.4 + var(--nashira-primary-r)*0.42), calc(110.2 + var(--nashira-primary-g)*0.42), calc(60.32 + var(--nashira-primary-b)*0.42))';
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
    const silverEmerald = 'rgb(calc(61.6 + var(--nashira-primary-r)*0.44), calc(80.08 + var(--nashira-primary-g)*0.44), calc(77.28 + var(--nashira-primary-b)*0.44))';
    const silverHint = 'rgb(calc(92.22 + var(--nashira-primary-r)*0.42), calc(104.98 + var(--nashira-primary-g)*0.42), calc(103.24 + var(--nashira-primary-b)*0.42))';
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
    const mosqueTone = 'rgb(calc(5.7 + var(--nashira-primary-r)*0.62), calc(44.84 + var(--nashira-primary-g)*0.62), calc(41.8 + var(--nashira-primary-b)*0.62))';
    const starTone = 'rgb(calc(99.36 + var(--nashira-primary-r)*0.46), calc(76.68 + var(--nashira-primary-g)*0.46), calc(31.32 + var(--nashira-primary-b)*0.46))';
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

  // verified-seal: soft, large scattered official NASHIRA logo marks (0.08–0.14 opacity) adapting to active theme
  const verifiedTint = 'var(--nashira-primary)';
  const verifiedScatteredSlots: ReadonlyArray<{
    left?: string;
    right?: string;
    top?: string;
    bottom?: string;
    size: number;
    rotate: number;
    opacity: number;
  }> = [
    { left: '-28px', top: '-22px', size: 112, rotate: -14, opacity: 0.11 },
    { right: '-24px', top: '8px', size: 124, rotate: 13, opacity: 0.13 },
    { left: '16%', bottom: '-30px', size: 96, rotate: 9, opacity: 0.09 },
    { right: '14%', bottom: '-26px', size: 108, rotate: -11, opacity: 0.10 },
    { left: '3%', top: '42%', size: 84, rotate: 16, opacity: 0.08 },
    { right: '4%', top: '48%', size: 88, rotate: -15, opacity: 0.085 },
  ];
  return (
    <div
      aria-hidden="true"
      data-profile-hero-motif="verified-seal"
      className="pointer-events-none select-none absolute inset-0 overflow-hidden"
    >
      {verifiedScatteredSlots.map((slot, idx) => (
        <div
          key={idx}
          className="absolute"
          style={{
            left: slot.left,
            right: slot.right,
            top: slot.top,
            bottom: slot.bottom,
            width: slot.size,
            height: slot.size,
            opacity: slot.opacity,
            transform: `rotate(${slot.rotate}deg)`,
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
