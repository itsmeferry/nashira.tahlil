interface VerifiedSealIconProps {
  size?: number;
  className?: string;
  title?: string;
}

/**
 * Segel Verified dinamis berbentuk 8-lekuk tumpul membulat (soft scalloped seal)
 * dengan centang tebal membulat di tengah. Mengikuti token tema aktif
 * (`--nashira-primary` dan `--nashira-on-primary`) di seluruh palet Light & Dark mode.
 */
export function VerifiedSealIcon({
  size = 18,
  className = '',
  title = 'Akun Verified NASHIRA',
}: VerifiedSealIconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="img"
      aria-label={title}
      className={`shrink-0 ${className}`}
    >
      <title>{title}</title>
      {/* Siluet segel 8-lekuk tumpul membulat (soft scalloped rosette) */}
      <path
        d="M12 1.75c1.1 0 1.98.68 2.62 1.48.72-.16 1.56-.1 2.28.32.72.42 1.18 1.12 1.42 1.84.84.22 1.66.76 2.08 1.5.42.74.46 1.62.26 2.42.72.64 1.34 1.54 1.34 2.69s-.62 2.05-1.34 2.69c.2.8.16 1.68-.26 2.42-.42.74-1.24 1.28-2.08 1.5-.24.72-.7 1.42-1.42 1.84-.72.42-1.56.48-2.28.32-.64.8-1.52 1.48-2.62 1.48s-1.98-.68-2.62-1.48c-.72.16-1.56.1-2.28-.32-.72-.42-1.18-1.12-1.42-1.84-.84-.22-1.66-.76-2.08-1.5-.42-.74-.46-1.62-.26-2.42C2.62 14.05 2 13.15 2 12s.62-2.05 1.34-2.69c-.2-.8-.16-1.68.26-2.42.42-.74 1.24-1.28 2.08-1.5.24-.72.7-1.42 1.42-1.84.72-.42 1.56-.48 2.28-.32.64-.8 1.52-1.48 2.62-1.48Z"
        fill="var(--nashira-primary)"
      />
      {/* Centang tebal membulat kontras mengikuti tema aktif */}
      <path
        d="M8.35 12.25l2.45 2.55 4.95-5.35"
        stroke="var(--nashira-on-primary)"
        strokeWidth="2.45"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
