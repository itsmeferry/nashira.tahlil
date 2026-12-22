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
        backgroundColor: 'var(--nashira-surface-container)',
        borderColor: 'color-mix(in srgb, var(--nashira-outline) 65%, transparent)',
        color: 'var(--nashira-text-muted)',
      }
    : variant === 'solid'
      ? {
          backgroundColor: 'var(--nashira-primary)',
          borderColor: 'transparent',
          color: 'var(--nashira-on-primary)',
          boxShadow: '0 6px 18px -8px color-mix(in srgb, var(--nashira-primary) 65%, transparent)',
        }
      : {
          backgroundColor:
            'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 28%, transparent)',
          color: 'var(--nashira-on-primary-container)',
        };

  return (
    <span
      data-username-pill="true"
      data-username-pill-variant={variant}
      className={`inline-flex items-center rounded-full border font-bold tracking-tight leading-none whitespace-nowrap max-w-full truncate transition-colors ${sizeClass} ${className}`}
      style={pillStyle}
    >
      <span className="truncate">{label}</span>
    </span>
  );
}
