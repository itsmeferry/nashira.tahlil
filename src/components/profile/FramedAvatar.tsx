import { UNIFORM_INNER_RATIO, getAvatarFrameDefinition, type AvatarFrameId } from './avatarFrames';

interface FramedAvatarProps {
  frameId?: AvatarFrameId;
  src?: string;
  alt: string;
  initials: string;
  size?: number;
  className?: string;
  /** Keep exact size x size footprint across anonymous, plain, and framed avatars (e.g. feed cards). */
  uniformFrameSlot?: boolean;
}

/**
 * Render avatar foto profil / inisial dengan 6 slot bingkai Islami V2
 * berbasis aset PNG transparan 512x512 RGBA (`/assets/frames/*.png`).
 * Diameter foto bulat selalu seragam (`UNIFORM_INNER_RATIO`) di seluruh 6 bingkai,
 * sementara ukuran overlay PNG diskalakan agar bukaan bingkai tepat memeluk foto.
 * Saat `uniformFrameSlot={true}`, foto polos & bingkai menempati slot `size × size` yang persis sama.
 */
export function FramedAvatar({
  frameId = 'none',
  src,
  alt,
  initials,
  size = 56,
  className = '',
  uniformFrameSlot = false,
}: FramedAvatarProps) {
  const frameDef = getAvatarFrameDefinition(frameId);
  const frameSrc = frameDef?.assetSrc;
  const hasFrame = Boolean(frameSrc);
  const innerScale = frameDef?.innerScale ?? UNIFORM_INNER_RATIO;
  const centerYPercent = hasFrame ? (frameDef?.innerCenterYPercent ?? 50) : 50;
  const innerSize = uniformFrameSlot
    ? hasFrame
      ? Math.round(size * innerScale)
      : size
    : Math.round(size * UNIFORM_INNER_RATIO);
  const overlaySize = uniformFrameSlot
    ? size
    : hasFrame
      ? Math.round(innerSize / innerScale)
      : size;
  const fontSize = Math.max(10, Math.round(innerSize * 0.36));

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Inner Avatar Photo / Initials — identical diameter & center across all 6 frames */}
      {src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="rounded-full object-cover absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          style={{
            width: innerSize,
            height: innerSize,
            border: hasFrame
              ? 'none'
              : '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
          }}
        />
      ) : (
        <div
          className="rounded-full flex items-center justify-center font-bold absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          style={{
            width: innerSize,
            height: innerSize,
            fontSize,
            background:
              'linear-gradient(145deg, var(--nashira-primary-container), color-mix(in srgb, var(--nashira-primary) 26%, var(--nashira-primary-container)))',
            color: 'var(--nashira-on-primary-container)',
            border: hasFrame
              ? 'none'
              : '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
          }}
        >
          {initials}
        </div>
      )}

      {/* High-resolution V2 PNG Frame Overlay aligned exactly to inner aperture center */}
      {frameSrc && (
        <img
          src={frameSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none select-none absolute left-1/2 top-1/2 max-w-none object-contain z-20"
          style={{
            width: overlaySize,
            height: overlaySize,
            transform: `translate(-50%, -${centerYPercent}%)`,
          }}
        />
      )}
    </div>
  );
}
