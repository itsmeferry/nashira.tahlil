import type { PrimaryNavId, PrimaryNavItem } from './navigationConfig';

export interface BottomNavigationBarProps {
  items: readonly PrimaryNavItem[];
  activeId: PrimaryNavId;
  onSelect: (id: PrimaryNavId) => void;
  labels?: Partial<Record<PrimaryNavId, string>>;
  hidden?: boolean;
}

/**
 * Dynamic Material You Expanding Capsule Bottom Navigation Bar for Android Phone (compact viewports).
 * Inactive tabs show clean outline icons; the active tab expands dynamically into an inner pill with icon + label.
 */
export function BottomNavigationBar({
  items,
  activeId,
  onSelect,
  labels,
  hidden = false,
}: BottomNavigationBarProps) {
  return (
    <div
      className={`fixed inset-x-0 bottom-0 z-30 pt-4 px-2.5 sm:px-4 pb-[max(12px,env(safe-area-inset-bottom),var(--nashira-safe-bottom,0px))] pointer-events-none transition-[transform,opacity] duration-200 motion-reduce:transition-none transform-gpu ${
        hidden ? 'translate-y-[calc(100%+24px)] opacity-0' : 'translate-y-0 opacity-100'
      }`}
      style={{
        background:
          'linear-gradient(to top, var(--nashira-bg) 36%, color-mix(in srgb, var(--nashira-bg) 78%, transparent) 70%, transparent 100%)',
      }}
    >
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto mx-auto w-full max-w-[440px] rounded-full border backdrop-blur-xl px-2 h-[64px] flex items-center justify-between gap-1"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--nashira-surface-container) 94%, var(--nashira-surface))',
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 16%, var(--nashira-outline))',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
      >
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = activeId === item.id;
          const label = labels?.[item.id] ?? item.label;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onSelect(item.id)}
              aria-label={label}
              aria-current={isActive ? 'page' : undefined}
              title={label}
              className={`nashira-tap relative min-h-[46px] flex items-center justify-center rounded-full cursor-pointer whitespace-nowrap transition-all duration-200 ease-out ${
                isActive
                  ? 'h-[46px] px-3 sm:px-4 gap-1.5 sm:gap-2 shrink-0'
                  : 'w-[44px] h-[44px] sm:w-11 sm:h-11 shrink-0 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_10%,transparent)]'
              }`}
              style={{
                backgroundColor: isActive ? 'var(--nashira-primary-container)' : 'transparent',
                color: isActive
                  ? 'var(--nashira-on-primary-container)'
                  : 'var(--nashira-text-muted)',
                boxShadow: isActive
                  ? 'inset 0 0 0 1px color-mix(in srgb, var(--nashira-primary) 22%, transparent), var(--nashira-elevation-1)'
                  : 'none',
              }}
            >
              <span
                className="flex items-center justify-center shrink-0"
                style={{
                  color: isActive ? 'var(--nashira-primary)' : 'currentColor',
                }}
              >
                <Icon
                  className="w-5 h-5"
                  strokeWidth={isActive ? 2.35 : 1.9}
                />
              </span>

              {isActive && (
                <span className="text-[12.5px] sm:text-[13px] font-semibold tracking-[0.01em] leading-none whitespace-nowrap">
                  {label}
                </span>
              )}
            </button>
          );
        })}
      </nav>
    </div>
  );
}
