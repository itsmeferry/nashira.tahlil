import { getAvatarFrameDefinition, type AvatarFrameId } from './avatarFrames';

interface FramedAvatarProps {
  frameId?: AvatarFrameId;
  src?: string;
  alt: string;
  initials: string;
  size?: number;
  className?: string;
}

/**
 * Render avatar foto profil / inisial dengan 6 slot bingkai Islami V2
 * berbasis aset PNG transparan 512x512 RGBA (`/assets/frames/*.png`).
 * Ukuran dan posisi vertikal foto bulat diselaraskan presisi ke bukaan
 * alfa transparan masing-masing bingkai.
 */
export function FramedAvatar({
  frameId = 'none',
  src,
  alt,
  initials,
  size = 56,
  className = '',
}: FramedAvatarProps) {
  const frameDef = getAvatarFrameDefinition(frameId);
  const frameSrc = frameDef?.assetSrc;
  const hasFrame = Boolean(frameSrc);
  const innerScale = hasFrame ? (frameDef?.innerScale ?? 0.61) : 1;
  const centerYPercent = hasFrame ? (frameDef?.innerCenterYPercent ?? 50) : 50;
  const innerSize = Math.round(size * innerScale);
  const fontSize = Math.max(10, Math.round(innerSize * 0.36));

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Inner Avatar Photo / Initials centered exactly inside transparent V2 aperture */}
      {src ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          className="rounded-full object-cover absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          style={{
            top: `${centerYPercent}%`,
            width: innerSize,
            height: innerSize,
            border: hasFrame
              ? 'none'
              : '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
          }}
        />
      ) : (
        <div
          className="rounded-full flex items-center justify-center font-bold absolute left-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          style={{
            top: `${centerYPercent}%`,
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

      {/* High-resolution V2 PNG Frame Overlay centered cleanly without clipping */}
      {frameSrc && (
        <img
          src={frameSrc}
          alt=""
          aria-hidden="true"
          draggable={false}
          className="pointer-events-none select-none absolute inset-0 w-full h-full object-contain z-20"
        />
      )}
    </div>
  );
}
