import { triggerHaptic } from '../../services/hapticService';
import type { PrimaryNavId, PrimaryNavItem } from './navigationConfig';

export interface BottomNavigationBarProps {
  items: readonly PrimaryNavItem[];
  activeId: PrimaryNavId;
  onSelect: (id: PrimaryNavId) => void;
  labels?: Partial<Record<PrimaryNavId, string>>;
  hidden?: boolean;
}

/**
 * Reusable Floating Rounded Capsule Bottom Navigation Bar for Android Phone (compact viewports).
 * Adopts NASHIRA rounded capsule aesthetics while strictly preserving the 5 Owner-approved destinations.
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
      className={`fixed inset-x-0 bottom-0 z-30 pt-6 px-2 sm:px-3 pb-[max(12px,env(safe-area-inset-bottom))] pointer-events-none transition-all duration-200 motion-reduce:transition-none ${
        hidden ? 'translate-y-[calc(100%+24px)] opacity-0' : 'translate-y-0 opacity-100'
      }`}
      style={{
        background:
          'linear-gradient(to top, var(--nashira-bg) 38%, color-mix(in srgb, var(--nashira-bg) 82%, transparent) 70%, transparent 100%)',
      }}
    >
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto mx-auto w-full max-w-[440px] rounded-full border backdrop-blur-xl px-1.5 sm:px-2.5 h-[72px] grid grid-cols-5 items-center"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--nashira-surface-container) 90%, var(--nashira-surface))',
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
              onClick={() => {
                triggerHaptic('light');
                onSelect(item.id);
              }}
              aria-current={isActive ? 'page' : undefined}
              className="nashira-tap group relative min-h-[54px] w-full flex flex-col items-center justify-center gap-0.5 px-0.5 py-1 rounded-full cursor-pointer whitespace-nowrap transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_8%,transparent)]"
              style={{
                color: isActive ? 'var(--nashira-primary)' : 'var(--nashira-text-muted)',
              }}
            >
              <span
                className="w-11 sm:w-12 h-7 sm:h-[30px] rounded-full flex items-center justify-center transition-all duration-200"
                style={{
                  backgroundColor: isActive
                    ? 'var(--nashira-primary-container)'
                    : 'transparent',
                  color: isActive
                    ? 'var(--nashira-on-primary-container)'
                    : 'var(--nashira-text-muted)',
                  boxShadow: isActive
                    ? 'inset 0 0 0 1px color-mix(in srgb, var(--nashira-primary) 18%, transparent)'
                    : 'none',
                }}
              >
                <Icon className="w-[18px] h-[18px] sm:w-5 sm:h-5" strokeWidth={isActive ? 2.2 : 1.85} />
              </span>

              <span
                className={`text-[10px] sm:text-[11px] leading-tight tracking-[0.01em] truncate max-w-full transition-colors duration-150 ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {label}
              </span>

              <span
                aria-hidden="true"
                className={`h-[2.5px] rounded-full transition-all duration-200 ${
                  isActive ? 'w-5 opacity-100' : 'w-0 opacity-0'
                }`}
                style={{
                  backgroundColor: 'var(--nashira-primary)',
                  boxShadow: isActive
                    ? '0 0 8px color-mix(in srgb, var(--nashira-primary) 65%, transparent)'
                    : 'none',
                }}
              />
            </button>
          );
        })}
      </nav>
    </div>
  );
}
