interface UsernamePillProps {
  label: string;
  isPlaceholder?: boolean;
  size?: 'xs' | 'sm';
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
  className = '',
}: UsernamePillProps) {
  const sizeClass =
    size === 'xs'
      ? 'px-2 py-[2px] text-[10.5px]'
      : 'px-2.5 py-[3px] text-[11px]';

  return (
    <span
      data-username-pill="true"
      className={`inline-flex items-center rounded-full border font-bold tracking-tight leading-none whitespace-nowrap max-w-full truncate transition-colors ${sizeClass} ${className}`}
      style={
        isPlaceholder
          ? {
              backgroundColor: 'var(--nashira-surface-container)',
              borderColor: 'color-mix(in srgb, var(--nashira-outline) 65%, transparent)',
              color: 'var(--nashira-text-muted)',
            }
          : {
              backgroundColor:
                'color-mix(in srgb, var(--nashira-primary-container) 78%, var(--nashira-surface))',
              borderColor: 'color-mix(in srgb, var(--nashira-primary) 28%, transparent)',
              color: 'var(--nashira-on-primary-container)',
            }
      }
    >
      <span className="truncate">{label}</span>
    </span>
  );
}
