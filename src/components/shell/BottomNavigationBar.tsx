import type { PrimaryNavId, PrimaryNavItem } from './navigationConfig';

export interface BottomNavigationBarProps {
  items: readonly PrimaryNavItem[];
  activeId: PrimaryNavId;
  onSelect: (id: PrimaryNavId) => void;
  labels?: Partial<Record<PrimaryNavId, string>>;
  hidden?: boolean;
}

function renderDockIcon(item: PrimaryNavItem, isActive: boolean) {
  switch (item.id) {
    case 'beranda':
      return isActive ? (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="currentColor" aria-hidden="true">
          <path fillRule="evenodd" d="M13.6 3.7a2.6 2.6 0 0 0-3.2 0L5.2 7.9a3.1 3.1 0 0 0-1.15 2.42v6.9A3.2 3.2 0 0 0 7.25 20.4h9.5a3.2 3.2 0 0 0 3.2-3.2v-6.9a3.1 3.1 0 0 0-1.15-2.42L13.6 3.7zM10.5 15.6a.9.9 0 0 0 0 1.8h3a.9.9 0 0 0 0-1.8h-3z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4.2 10.6a2.6 2.6 0 0 1 1-2l5.2-4.2a2.6 2.6 0 0 1 3.2 0l5.2 4.2a2.6 2.6 0 0 1 1 2v6.6a3 3 0 0 1-3 3H7.2a3 3 0 0 1-3-3v-6.6z" />
          <path d="M10.4 16.5h3.2" strokeWidth="1.85" />
        </svg>
      );
    case 'bacaan':
      return isActive ? (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="currentColor" aria-hidden="true">
          <path d="M11.1 6.2C9.8 4.8 7.9 4.2 5.7 4.2A2.2 2.2 0 0 0 3.5 6.4v10.5a2.2 2.2 0 0 0 2.2 2.2c2.2 0 4 .4 5.4 1.6V6.2z" />
          <path d="M12.9 6.2c1.3-1.4 3.2-2 5.4-2a2.2 2.2 0 0 1 2.2 2.2v10.5a2.2 2.2 0 0 1-2.2 2.2c-2.2 0-4 .4-5.4 1.6V6.2z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 6.8C10.7 5.2 8.7 4.5 6 4.5a2.1 2.1 0 0 0-2.1 2.1v10.2A2.1 2.1 0 0 0 6 18.9c2.7 0 4.7.5 6 1.8" />
          <path d="M12 6.8c1.3-1.6 3.3-2.3 6-2.3a2.1 2.1 0 0 1 2.1 2.1v10.2a2.1 2.1 0 0 1-2.1 2.1c-2.7 0-4.7.5-6 1.8" />
          <path d="M12 6.8v13.9" />
        </svg>
      );
    case 'ibadah':
      return isActive ? (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="currentColor" aria-hidden="true">
          <path d="M20.2 14.2a.8.8 0 0 0-.96-.98 6.4 6.4 0 0 1-7.9-7.9.8.8 0 0 0-.98-.96A8.1 8.1 0 1 0 20.2 14.2z" />
          <path d="M16.9 3.1l.82 2.45 2.45.82-2.45.82-.82 2.45-.82-2.45-2.45-.82 2.45-.82.82-2.45z" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M19.8 14.3A7.8 7.8 0 0 1 9.7 4.2a7.8 7.8 0 1 0 10.1 10.1z" />
          <path d="M16.8 3.6l.65 1.95L19.4 6.2l-1.95.65-.65 1.95-.65-1.95L14.2 6.2l1.95-.65.65-1.95z" strokeWidth="1.5" />
        </svg>
      );
    case 'komunitas':
      return isActive ? (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="currentColor" aria-hidden="true">
          <circle cx="16.3" cy="8.4" r="2.65" />
          <path d="M16.1 13.4h1.7a3.1 3.1 0 0 1 3.1 3.1v.2a3.1 3.1 0 0 1-3.1 3.1h-2.1a4.7 4.7 0 0 0 .9-2.8c0-1.3-.2-2.5-.5-3.6z" />
          <circle cx="9.1" cy="7.6" r="3.3" />
          <rect x="3.3" y="13.1" width="11.6" height="6.7" rx="3.35" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="9.2" cy="7.7" r="3.1" />
          <rect x="3.5" y="13.2" width="11.4" height="6.4" rx="3.2" />
          <circle cx="16.2" cy="8.5" r="2.4" />
          <path d="M17.2 13.7h.8a2.7 2.7 0 0 1 2.7 2.7v.3a2.7 2.7 0 0 1-2.7 2.7h-.7" />
        </svg>
      );
    case 'akun':
    default:
      return isActive ? (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="currentColor" aria-hidden="true">
          <circle cx="12" cy="7.5" r="3.8" />
          <rect x="4.8" y="13" width="14.4" height="7.2" rx="3.6" />
        </svg>
      ) : (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" fill="none" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="7.5" r="3.6" />
          <rect x="5" y="13.2" width="14" height="6.8" rx="3.4" />
        </svg>
      );
  }
}

/**
 * Dynamic Expanding Capsule Bottom Navigation Bar styled after Android 17 Material You:
 * Idle tabs show only crisp outline icons; the tapped tab smoothly expands into an elevated pill with filled icon + text.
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
      className={`fixed inset-x-0 bottom-0 z-30 pt-4 px-3 sm:px-4 pb-[max(12px,env(safe-area-inset-bottom),var(--nashira-safe-bottom,0px))] pointer-events-none transition-[transform,opacity] duration-200 motion-reduce:transition-none transform-gpu ${
        hidden ? 'translate-y-[calc(100%+24px)] opacity-0' : 'translate-y-0 opacity-100'
      }`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -top-6 nashira-footer-scrim"
      />
      <nav
        aria-label="Navigasi utama"
        className="nashira-bottom-nav relative z-10 pointer-events-auto mx-auto w-full max-w-[412px] px-2 h-[60px] flex items-center justify-between gap-1"
      >
        {items.map((item) => {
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
              className={`nashira-tap relative h-[44px] flex items-center justify-center rounded-full cursor-pointer whitespace-nowrap transition-[padding,background-color,color,transform,box-shadow] duration-250 ease-out ${
                isActive
                  ? 'nashira-bottom-nav-pill px-3.5 sm:px-4 gap-2 shrink-0'
                  : 'w-[44px] shrink-0 hover:bg-[rgba(var(--nashira-text-r),_var(--nashira-text-g),_var(--nashira-text-b),_0.07)]'
              }`}
              style={{
                backgroundColor: isActive ? undefined : 'transparent',
                color: isActive ? 'var(--nashira-text)' : 'var(--nashira-text-muted)',
              }}
            >
              <span
                className="flex items-center justify-center shrink-0 transition-transform duration-200"
                style={{
                  color: isActive ? 'var(--nashira-primary)' : 'currentColor',
                }}
              >
                {renderDockIcon(item, isActive)}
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
