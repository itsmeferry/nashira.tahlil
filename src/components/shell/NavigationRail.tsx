import type { ReactNode } from 'react';
import { triggerHaptic } from '../../services/hapticService';
import { NashiraBrandMark } from '../NashiraBrandMark';
import type { PrimaryNavId, PrimaryNavItem } from './navigationConfig';

export interface NavigationRailProps {
  items: readonly PrimaryNavItem[];
  activeId: PrimaryNavId;
  onSelect: (id: PrimaryNavId) => void;
  labels?: Partial<Record<PrimaryNavId, string>>;
  footerSlot?: ReactNode;
}

/**
 * Reusable Rounded Container Adaptive Navigation Rail for Tablet and Foldable viewports.
 * Matches NASHIRA capsule language with generous spacing, active mint indicator, and safe insets.
 */
export function NavigationRail({
  items,
  activeId,
  onSelect,
  labels,
  footerSlot,
}: NavigationRailProps) {
  return (
    <aside
      aria-label="Rail navigasi utama"
      className="w-[96px] shrink-0 sticky top-0 h-dvh p-2.5 pt-[max(12px,env(safe-area-inset-top))] pb-[max(12px,env(safe-area-inset-bottom))] select-none"
    >
      <div
        className="w-full h-full rounded-[28px] border backdrop-blur-xl flex flex-col items-center justify-between py-4 px-1.5"
        style={{
          backgroundColor:
            'color-mix(in srgb, var(--nashira-surface-container) 88%, var(--nashira-surface))',
          borderColor: 'color-mix(in srgb, var(--nashira-primary) 16%, var(--nashira-outline))',
          boxShadow: 'var(--nashira-elevation-2)',
        }}
      >
        <div className="w-full flex flex-col items-center gap-6">
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              onSelect('beranda');
            }}
            aria-label="NASHIRA Beranda"
            className="nashira-tap min-h-[44px] min-w-[44px] rounded-2xl flex items-center justify-center cursor-pointer transition-colors duration-150 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_8%,transparent)]"
          >
            <NashiraBrandMark size={40} />
          </button>

          <nav aria-label="Navigasi utama" className="w-full flex flex-col items-center gap-2">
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
                  className="nashira-tap w-full min-h-[58px] flex flex-col items-center justify-center gap-1 px-1 py-1.5 rounded-2xl cursor-pointer whitespace-nowrap transition-colors duration-200 hover:bg-[color-mix(in_srgb,var(--nashira-primary)_8%,transparent)]"
                  style={{
                    color: isActive ? 'var(--nashira-primary)' : 'var(--nashira-text-muted)',
                  }}
                >
                  <span
                    className="w-12 h-8 rounded-full flex items-center justify-center transition-all duration-200"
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
                    <Icon className="w-5 h-5" strokeWidth={isActive ? 2.2 : 1.85} />
                  </span>
                  <span
                    className={`text-[11px] leading-none truncate max-w-full transition-colors duration-150 ${
                      isActive ? 'font-bold' : 'font-medium'
                    }`}
                  >
                    {label}
                  </span>
                  <span
                    aria-hidden="true"
                    className={`h-[2.5px] rounded-full transition-all duration-200 ${
                      isActive ? 'w-4 opacity-100' : 'w-0 opacity-0'
                    }`}
                    style={{
                      backgroundColor: 'var(--nashira-primary)',
                      boxShadow: isActive
                        ? '0 0 8px color-mix(in srgb, var(--nashira-primary) 60%, transparent)'
                        : 'none',
                    }}
                  />
                </button>
              );
            })}
          </nav>
        </div>

        {footerSlot ? <div className="w-full flex justify-center">{footerSlot}</div> : null}
      </div>
    </aside>
  );
}
