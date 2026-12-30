import type { ReactNode } from 'react';
import { NashiraBrandMark } from '../NashiraBrandMark';
import type { PrimaryNavId, PrimaryNavItem } from './navigationConfig';

export interface NavigationSidebarProps {
  items: readonly PrimaryNavItem[];
  activeId: PrimaryNavId;
  onSelect: (id: PrimaryNavId) => void;
  labels?: Partial<Record<PrimaryNavId, string>>;
  tagline?: string;
  footerSubtitle?: string;
  footerSlot?: ReactNode;
}

/**
 * Reusable Material 3 Rounded Persistent Navigation Sidebar for Web Desktop viewports.
 * Shares capsule visual language with floating phone and tablet navigation containers.
 */
export function NavigationSidebar({
  items,
  activeId,
  onSelect,
  labels,
  tagline = 'Your Islamic Companion',
  footerSubtitle = 'Pendamping Ibadah Harian',
  footerSlot,
}: NavigationSidebarProps) {
  return (
    <aside
      aria-label="Sidebar navigasi utama"
      className="w-[276px] shrink-0 sticky top-0 h-dvh p-3 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] select-none"
    >
      <div
        className="w-full h-full rounded-[28px] border backdrop-blur-xl flex flex-col justify-between p-4"
        style={{
          backgroundColor:
            'rgb(calc(var(--nashira-surface-container-r)*0.88 + var(--nashira-surface-r)*0.12), calc(var(--nashira-surface-container-g)*0.88 + var(--nashira-surface-g)*0.12), calc(var(--nashira-surface-container-b)*0.88 + var(--nashira-surface-b)*0.12))',
          borderColor: 'rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.16)',
          boxShadow: 'var(--nashira-elevation-2)',
        }}
      >
        <div className="space-y-6">
          <button
            type="button"
            onClick={() => {
              onSelect('beranda');
            }}
            className="nashira-tap w-full flex items-center gap-3 px-2 py-2 rounded-2xl text-left cursor-pointer transition-colors duration-150 hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.08)]"
          >
            <NashiraBrandMark size={40} />
            <div className="min-w-0">
              <div className="font-bold text-lg tracking-tight leading-tight">NASHIRA</div>
              <div
                className="text-xs leading-snug truncate"
                style={{ color: 'var(--nashira-text-muted)' }}
              >
                {tagline}
              </div>
            </div>
          </button>

          <nav aria-label="Navigasi utama" className="space-y-1.5">
            {items.map((item) => {
              const Icon = item.icon;
              const isActive = activeId === item.id;
              const label = labels?.[item.id] ?? item.label;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelect(item.id);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className="nashira-tap w-full min-h-[48px] px-4 rounded-full flex items-center justify-between gap-3 text-sm text-left cursor-pointer whitespace-nowrap transition-all duration-200 hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.08)]"
                  style={{
                    backgroundColor: isActive
                      ? 'var(--nashira-primary-container)'
                      : 'transparent',
                    color: isActive
                      ? 'var(--nashira-on-primary-container)'
                      : 'var(--nashira-text-muted)',
                    fontWeight: isActive ? 600 : 500,
                    boxShadow: isActive
                      ? 'inset 0 0 0 1px rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.18)'
                      : 'none',
                  }}
                >
                  <span className="flex items-center gap-3.5 min-w-0">
                    <Icon
                      className="w-5 h-5 shrink-0"
                      strokeWidth={isActive ? 2.2 : 1.85}
                      style={{ color: isActive ? 'var(--nashira-primary)' : 'inherit' }}
                    />
                    <span className="truncate">{label}</span>
                  </span>
                  <span
                    aria-hidden="true"
                    className={`rounded-full transition-all duration-200 shrink-0 ${
                      isActive ? 'w-1.5 h-5 opacity-100' : 'w-0 h-0 opacity-0'
                    }`}
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      boxShadow: isActive
                        ? '0 0 8px rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.65)'
                        : 'none',
                    }}
                  />
                </button>
              );
            })}
          </nav>
        </div>

        <div
          className="px-3 pt-4 border-t text-xs space-y-0.5"
          style={{
            borderColor: 'var(--nashira-outline)',
            color: 'var(--nashira-text-muted)',
          }}
        >
          {footerSlot ?? (
            <>
              <div className="font-medium" style={{ color: 'var(--nashira-text)' }}>
                NASHIRA
              </div>
              <div>{footerSubtitle}</div>
            </>
          )}
        </div>
      </div>
    </aside>
  );
}
