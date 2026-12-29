interface UsernamePillProps {
  label: string;
  isPlaceholder?: boolean;
  size?: 'xs' | 'sm';
  variant?: 'soft' | 'solid';
  className?: string;
}

/**
 * Theme-adaptive rounded pill badge for displaying @username handles consistently
 * across Profil, Kelola Profil, and Ruang Doa.
 */
export function UsernamePill({
  label,
  isPlaceholder = false,
  size = 'sm',
  variant = 'soft',
  className = '',
}: UsernamePillProps) {
  const sizeClass =
    size === 'xs'
      ? 'px-2 py-[2px] text-[10.5px]'
      : variant === 'solid'
        ? 'px-3.5 py-1 text-[12.5px] font-extrabold tracking-wide'
        : 'px-2.5 py-[3px] text-[11px]';

  const pillStyle = isPlaceholder
    ? {
        backgroundColor: 'var(--nashira-surface-2)',
        color: 'var(--nashira-text-muted)',
      }
    : variant === 'solid'
      ? {
          backgroundColor: 'var(--nashira-primary-solid)',
          color: 'var(--nashira-on-primary)',
          boxShadow: '0 6px 18px -8px var(--nashira-primary-glow)',
        }
      : {
          backgroundColor: 'var(--nashira-primary-soft)',
          color: 'var(--nashira-primary)',
        };

  return (
    <span
      data-username-pill="true"
      data-username-pill-variant={variant}
      className={`nashira-username-pill inline-flex items-center font-bold tracking-tight leading-none whitespace-nowrap max-w-full truncate transition-colors ${sizeClass} ${className}`}
      style={pillStyle}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}
