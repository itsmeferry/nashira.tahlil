import { useEffect, useState } from 'react';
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
 * Diameter foto bulat selalu 1:1 seragam (`UNIFORM_INNER_RATIO`) tanpa distorsi,
 * dan otomatis kembali ke inisial bila gambar gagal dimuat.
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
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [src]);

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
  const showImage = Boolean(src) && !imgFailed;

  return (
    <div
      className={`relative aspect-square inline-flex items-center justify-center shrink-0 select-none ${className}`}
      style={{ width: size, height: size }}
    >
      {/* Inner Avatar Photo / Initials — strict 1:1 aspect ratio, centered cleanly */}
      {showImage ? (
        <img
          src={src}
          alt={alt}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="aspect-square rounded-full object-cover object-center absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          style={{
            width: innerSize,
            height: innerSize,
            border: hasFrame
              ? 'none'
              : '1.5px solid rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.35)',
          }}
        />
      ) : (
        <div
          className="aspect-square rounded-full flex items-center justify-center font-bold absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-10"
          style={{
            width: innerSize,
            height: innerSize,
            fontSize,
            background:
              'linear-gradient(145deg, var(--nashira-primary-container), rgb(calc(var(--nashira-primary-r)*0.26 + var(--nashira-primary-container-r)*0.74), calc(var(--nashira-primary-g)*0.26 + var(--nashira-primary-container-g)*0.74), calc(var(--nashira-primary-b)*0.26 + var(--nashira-primary-container-b)*0.74)))',
            color: 'var(--nashira-on-primary-container)',
            border: hasFrame
              ? 'none'
              : '1.5px solid rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.35)',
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
          className="pointer-events-none select-none aspect-square absolute left-1/2 top-1/2 max-w-none object-contain z-20"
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
