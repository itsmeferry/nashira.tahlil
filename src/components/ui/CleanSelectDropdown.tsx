import { useEffect, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

export interface CleanSelectOption {
  value: string;
  label: string;
  subtitle?: string;
  disabled?: boolean;
}

export interface CleanSelectDropdownProps {
  value: string;
  options: ReadonlyArray<CleanSelectOption>;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  menuClassName?: string;
  size?: 'sm' | 'md';
  align?: 'left' | 'right';
}

interface MenuCoords {
  top: number;
  left: number;
  width: number;
  maxHeight: number;
  placement: 'bottom' | 'top';
}

/**
 * Shared modern Android 17 Material 3 Expressive dropdown selector.
 * - Floating `rounded-3xl` popover rendered in a portal so it never clips inside modals or overflow cards
 * - Dynamic Light/Dark + active theme palette highlight (NO radio circles)
 * - Hidden scrollbar (`nashira-no-scrollbar`)
 * - Closes automatically on item selection, Escape key, or outside tap
 */
export function CleanSelectDropdown({
  value,
  options,
  onChange,
  placeholder = 'Pilih opsi',
  ariaLabel,
  disabled = false,
  className = '',
  triggerClassName = '',
  menuClassName = '',
  size = 'md',
  align = 'left',
}: CleanSelectDropdownProps) {
  const [open, setOpen] = useState(false);
  const [coords, setCoords] = useState<MenuCoords | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const listboxId = useId();

  const selectedOption = useMemo(
    () => options.find((opt) => opt.value === value) ?? null,
    [options, value]
  );

  const computeCoords = () => {
    const el = triggerRef.current;
    if (!el || typeof window === 'undefined') return;
    const rect = el.getBoundingClientRect();
    const viewportH = window.innerHeight;
    const viewportW = window.innerWidth;
    const margin = 12;
    const gap = 6;
    const desiredWidth = Math.max(rect.width, 196);
    const width = Math.min(desiredWidth, viewportW - margin * 2);

    let left = align === 'right' ? rect.right - width : rect.left;
    if (left + width > viewportW - margin) {
      left = viewportW - margin - width;
    }
    if (left < margin) left = margin;

    const spaceBelow = viewportH - rect.bottom - margin - gap;
    const spaceAbove = rect.top - margin - gap;
    const estimatedHeight = Math.min(options.length * 46 + 16, 300);

    const openUp = spaceBelow < Math.min(estimatedHeight, 180) && spaceAbove > spaceBelow;
    const maxHeight = Math.max(140, Math.min(300, openUp ? spaceAbove : spaceBelow));
    const top = openUp ? Math.max(margin, rect.top - gap - Math.min(estimatedHeight, maxHeight)) : rect.bottom + gap;

    setCoords({
      top,
      left,
      width,
      maxHeight,
      placement: openUp ? 'top' : 'bottom',
    });
  };

  useEffect(() => {
    if (!open) return;
    computeCoords();

    const handlePointerDown = (event: MouseEvent | TouchEvent) => {
      const target = event.target as Node | null;
      if (!target) return;
      if (triggerRef.current?.contains(target)) return;
      if (menuRef.current?.contains(target)) return;
      setOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setOpen(false);
        triggerRef.current?.focus();
      }
    };

    const handleReposition = () => computeCoords();

    window.addEventListener('mousedown', handlePointerDown, true);
    window.addEventListener('touchstart', handlePointerDown, true);
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleReposition);
    window.addEventListener('scroll', handleReposition, true);

    return () => {
      window.removeEventListener('mousedown', handlePointerDown, true);
      window.removeEventListener('touchstart', handlePointerDown, true);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleReposition);
      window.removeEventListener('scroll', handleReposition, true);
    };
  }, [open, options.length, align]);

  // Scroll active item gently into view when opened
  useEffect(() => {
    if (!open || !menuRef.current) return;
    const activeEl = menuRef.current.querySelector('[aria-selected="true"]') as HTMLElement | null;
    if (activeEl && typeof activeEl.scrollIntoView === 'function') {
      activeEl.scrollIntoView({ block: 'nearest' });
    }
  }, [open]);

  const triggerHeight = size === 'sm' ? 'min-h-[38px] px-3 text-xs' : 'min-h-[44px] px-3.5 text-sm';

  return (
    <div className={`relative ${className}`.trim()}>
      <button
        ref={triggerRef}
        type="button"
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        onClick={() => {
          if (disabled) return;
          if (!open) computeCoords();
          setOpen((prev) => !prev);
        }}
        className={`nashira-tap w-full ${triggerHeight} rounded-2xl border flex items-center justify-between gap-2 text-left font-medium cursor-pointer transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${triggerClassName}`.trim()}
        style={{
          backgroundColor: 'var(--nashira-surface)',
          borderColor: open ? 'var(--nashira-primary)' : 'var(--nashira-outline)',
          color: 'var(--nashira-text)',
        }}
      >
        <span className="truncate flex-1 min-w-0">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
          style={{ color: open ? 'var(--nashira-primary)' : 'var(--nashira-text-muted)' }}
          aria-hidden="true"
        />
      </button>

      {open &&
        coords &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            ref={menuRef}
            id={listboxId}
            role="listbox"
            aria-label={ariaLabel}
            className={`fixed z-[80] rounded-3xl border p-1.5 overflow-y-auto nashira-no-scrollbar nashira-dropdown-pop ${menuClassName}`.trim()}
            style={{
              top: `${coords.top}px`,
              left: `${coords.left}px`,
              width: `${coords.width}px`,
              maxHeight: `${coords.maxHeight}px`,
              backgroundColor: 'var(--nashira-surface)',
              borderColor: 'rgba(0, 0, 0, 0)',
              boxShadow: '0 16px 40px rgba(0,0,0,0.18), 0 4px 12px rgba(0,0,0,0.08)',
              transformOrigin: coords.placement === 'top' ? 'bottom center' : 'top center',
            }}
          >
            {options.map((opt) => {
              const isSelected = opt.value === value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={opt.disabled}
                  onClick={() => {
                    if (opt.disabled) return;
                    onChange(opt.value);
                    setOpen(false);
                  }}
                  className="w-full rounded-2xl px-3.5 py-2.5 text-left transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed hover:bg-[rgba(var(--nashira-primary-r),_var(--nashira-primary-g),_var(--nashira-primary-b),_0.08)]"
                  style={{
                    backgroundColor: isSelected
                      ? 'rgb(calc(var(--nashira-primary-container-r)*0.78 + var(--nashira-surface-r)*0.22), calc(var(--nashira-primary-container-g)*0.78 + var(--nashira-surface-g)*0.22), calc(var(--nashira-primary-container-b)*0.78 + var(--nashira-surface-b)*0.22))'
                      : 'transparent',
                    color: isSelected ? 'var(--nashira-primary)' : 'var(--nashira-text)',
                  }}
                >
                  <div className={`text-xs sm:text-sm leading-snug ${isSelected ? 'font-bold' : 'font-medium'}`}>
                    {opt.label}
                  </div>
                  {opt.subtitle && (
                    <div
                      className="text-[11px] leading-snug mt-0.5 truncate"
                      style={{ color: 'var(--nashira-text-muted)' }}
                    >
                      {opt.subtitle}
                    </div>
                  )}
                </button>
              );
            })}
          </div>,
          document.body
        )}
    </div>
  );
}
