import type { ReactNode } from 'react';

export interface SlidingSegmentOption<T extends string> {
  value: T;
  label: string;
  icon?: ReactNode;
}

interface SlidingSegmentedPillProps<T extends string> {
  options: readonly SlidingSegmentOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel: string;
  size?: 'md' | 'sm';
  fullWidth?: boolean;
  className?: string;
}

/**
 * Unified Material 3 Expressive sliding segmented pill.
 * Uses one shared track container with a single smoothly sliding active thumb.
 * Inactive buttons remain strictly transparent with zero border or separate pill background.
 */
export function SlidingSegmentedPill<T extends string>({
  options,
  value,
  onChange,
  ariaLabel,
  size = 'md',
  fullWidth = false,
  className = '',
}: SlidingSegmentedPillProps<T>) {
  const foundIndex = options.findIndex((option) => option.value === value);
  const activeIndex = foundIndex >= 0 ? foundIndex : 0;
  const optionCount = Math.max(1, options.length);
  const heightClass = size === 'sm' ? 'min-h-[34px] px-3 text-[11px]' : 'min-h-[42px] px-4 text-xs sm:text-sm';

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      data-unified-sliding-pill="true"
      className={`relative grid items-center rounded-full p-1 border select-none ${
        fullWidth ? 'w-full' : 'inline-grid'
      } ${className}`}
      style={{
        gridTemplateColumns: `repeat(${optionCount}, minmax(0, 1fr))`,
        backgroundColor: 'var(--nashira-surface-container)',
        borderColor: 'rgba(0, 0, 0, 0)',
      }}
    >
      {/* Single sliding active thumb */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-1 bottom-1 left-1 rounded-full transition-transform duration-300"
        style={{
          width: `calc(${100 / optionCount}% - ${8 / optionCount}px)`,
          transform: `translateX(${activeIndex * 100}%)`,
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
          backgroundColor: 'var(--nashira-primary)',
          boxShadow: '0 2px 8px rgba(var(--nashira-primary-r), var(--nashira-primary-g), var(--nashira-primary-b), 0.3)',
        }}
      />

      {options.map((option) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="tab"
            aria-selected={selected}
            onClick={() => onChange(option.value)}
            className={`relative z-10 ${heightClass} rounded-full font-semibold inline-flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap transition-colors duration-200 bg-transparent border-0`}
            style={{
              color: selected ? 'var(--nashira-on-primary)' : 'var(--nashira-text)',
            }}
          >
            {option.icon}
            <span className="truncate">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
