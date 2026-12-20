import { getAvatarFrameAssetSrc, type AvatarFrameId } from './avatarFrames';

interface FramedAvatarProps {
  frameId?: AvatarFrameId;
  src?: string;
  alt: string;
  initials: string;
  size?: number;
  className?: string;
}

/**
 * Render avatar foto profil / inisial dengan 6 slot bingkai Islami
 * berbasis aset PNG transparan 512x512 RGBA (`/assets/frames/*.png`).
 */
export function FramedAvatar({
  frameId = 'none',
  src,
  alt,
  initials,
  size = 56,
  className = '',
}: FramedAvatarProps) {
  const frameSrc = getAvatarFrameAssetSrc(frameId);
  const hasFrame = Boolean(frameSrc);
  const innerSize = hasFrame ? Math.round(size * 0.72) : size;
  const fontSize = Math.max(11, Math.round(innerSize * 0.34));

  return (
    <div
      className={`relative inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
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
            border: hasFrame
              ? '1.5px solid var(--nashira-surface)'
              : '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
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
            border: hasFrame
              ? '1.5px solid var(--nashira-surface)'
              : '1.5px solid color-mix(in srgb, var(--nashira-primary) 35%, transparent)',
          }}
        >
          {initials}
        </div>
      )}

      {/* High-resolution PNG Frame Overlay centered cleanly without clipping */}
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
