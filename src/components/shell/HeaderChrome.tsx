import type { ReactNode } from 'react';

export function HeaderScrimLayer() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-x-0 top-0 -bottom-3 nashira-header-scrim"
    />
  );
}

interface HeaderActionPillProps {
  children: ReactNode;
  className?: string;
}

export function HeaderActionPill({ children, className = '' }: HeaderActionPillProps) {
  return (
    <div
      className={`nashira-action-pill box-border inline-flex items-center h-[44px] p-[1px] gap-0.5 rounded-full shrink-0 ${className}`.trim()}
    >
      {children}
    </div>
  );
}

export function HeaderPillDivider() {
  return (
    <span
      aria-hidden="true"
      className="w-px h-4 shrink-0"
      style={{
        backgroundColor: 'color-mix(in srgb, var(--nashira-outline) 50%, transparent)',
      }}
    />
  );
}
