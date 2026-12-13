import type { PrimaryNavId, PrimaryNavItem } from './navigationConfig';

export interface BottomNavigationBarProps {
  items: readonly PrimaryNavItem[];
  activeId: PrimaryNavId;
  onSelect: (id: PrimaryNavId) => void;
  labels?: Partial<Record<PrimaryNavId, string>>;
  hidden?: boolean;
}

function renderDockIcon(item: PrimaryNavItem, isActive: boolean) {
  if (!isActive) {
    const OutlineIcon = item.icon;
    return <OutlineIcon className="w-[21px] h-[21px]" strokeWidth={1.85} />;
  }

  switch (item.id) {
    case 'beranda':
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" aria-hidden="true">
          <path
            fill="currentColor"
            d="M11.35 3.22a1 1 0 0 1 1.3 0l8 6.86A1 1 0 0 1 21 10.84V19.5a2 2 0 0 1-2 2h-4.5a.75.75 0 0 1-.75-.75V15a1.75 1.75 0 0 0-3.5 0v5.75a.75.75 0 0 1-.75.75H5a2 2 0 0 1-2-2v-8.66a1 1 0 0 1 .35-.76l8-6.86Z"
          />
        </svg>
      );
    case 'bacaan':
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" aria-hidden="true">
          <path
            fill="currentColor"
            d="M3.5 5.25A2.25 2.25 0 0 1 5.75 3H9.5c1.1 0 2.08.55 2.5 1.4.42-.85 1.4-1.4 2.5-1.4h3.75A2.25 2.25 0 0 1 20.5 5.25v12.5A2.25 2.25 0 0 1 18.25 20h-4.1c-.85 0-1.63.38-2.15 1.02a.5.5 0 0 1-.78 0A2.75 2.75 0 0 0 9.07 20H5.75A2.25 2.25 0 0 1 3.5 17.75V5.25Z"
          />
          <path
            stroke="var(--nashira-surface-container-high, #1e2329)"
            strokeWidth="1.6"
            strokeLinecap="round"
            d="M12 5.25V19.2"
          />
        </svg>
      );
    case 'ibadah':
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12.35 3.1a1 1 0 0 1 .76 1.24 6.75 6.75 0 0 0 8.15 8.15 1 1 0 0 1 1.2 1.25A9.75 9.75 0 1 1 11.1 2.34a1 1 0 0 1 1.25.76Z"
          />
          <path
            fill="currentColor"
            d="M18.25 3.25a.65.65 0 0 1 1.22 0l.42 1.15 1.15.42a.65.65 0 0 1 0 1.22l-1.15.42-.42 1.15a.65.65 0 0 1-1.22 0l-.42-1.15-1.15-.42a.65.65 0 0 1 0-1.22l1.15-.42.42-1.15Z"
          />
        </svg>
      );
    case 'komunitas':
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" aria-hidden="true">
          <circle cx="9.25" cy="8.25" r="3.25" fill="currentColor" />
          <path
            fill="currentColor"
            d="M3.25 18.25C3.25 15.1 5.95 13 9.25 13s6 2.1 6 5.25a1.25 1.25 0 0 1-1.25 1.25H4.5a1.25 1.25 0 0 1-1.25-1.25Z"
          />
          <circle cx="16.5" cy="9.25" r="2.4" fill="currentColor" fillOpacity="0.82" />
          <path
            fill="currentColor"
            fillOpacity="0.82"
            d="M16.4 13.75c2.45 0 4.35 1.55 4.35 4.1 0 .9-.65 1.65-1.55 1.65h-2.55a.5.5 0 0 1-.48-.64c.16-.56.23-1.17.2-1.82-.05-1.26-.46-2.36-1.15-3.22.38-.05.78-.07 1.18-.07Z"
          />
        </svg>
      );
    case 'akun':
    default:
      return (
        <svg viewBox="0 0 24 24" className="w-[21px] h-[21px]" aria-hidden="true">
          <circle cx="12" cy="8" r="3.85" fill="currentColor" />
          <path
            fill="currentColor"
            d="M4.5 19.25C4.5 15.65 7.85 13.25 12 13.25s7.5 2.4 7.5 6a1.5 1.5 0 0 1-1.5 1.5H6a1.5 1.5 0 0 1-1.5-1.5Z"
          />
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
      style={{
        background:
          'linear-gradient(to top, var(--nashira-bg) 32%, color-mix(in srgb, var(--nashira-bg) 74%, transparent) 68%, transparent 100%)',
      }}
    >
      <nav
        aria-label="Navigasi utama"
        className="pointer-events-auto mx-auto w-full max-w-[412px] rounded-full px-2 h-[60px] flex items-center justify-between gap-1 backdrop-blur-xl border"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--nashira-surface-container-high, var(--nashira-surface-container)) 96%, #050708)',
          borderColor: 'color-mix(in srgb, var(--nashira-outline) 55%, transparent)',
          boxShadow: 'var(--nashira-elevation-3)',
        }}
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
              className={`nashira-tap relative h-[44px] flex items-center justify-center rounded-full cursor-pointer whitespace-nowrap transition-[padding,background-color,color,transform] duration-250 ease-out ${
                isActive
                  ? 'px-3.5 sm:px-4 gap-2 shrink-0'
                  : 'w-[44px] shrink-0 hover:bg-[color-mix(in_srgb,var(--nashira-text)_7%,transparent)]'
              }`}
              style={{
                backgroundColor: isActive
                  ? 'color-mix(in srgb, var(--nashira-primary) 20%, var(--nashira-surface))'
                  : 'transparent',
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
