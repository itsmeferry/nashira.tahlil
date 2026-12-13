import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';

interface HorizontalScrollMenuProps {
  children: ReactNode;
  className?: string;
  ariaLabel?: string;
  scrollStepPx?: number;
  prevAriaLabel?: string;
  nextAriaLabel?: string;
}

/**
 * Material You Horizontal Pill Strip with clean < and > navigation buttons
 * and rounded frosted edge-blur masks so items feather seamlessly behind the arrows.
 */
export function HorizontalScrollMenu({
  children,
  className = '',
  ariaLabel = 'Menu geser horizontal',
  scrollStepPx = 220,
  prevAriaLabel = 'Geser menu ke kiri',
  nextAriaLabel = 'Geser menu ke kanan',
}: HorizontalScrollMenuProps) {
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);

  const syncEdges = useCallback(() => {
    const el = scrollerRef.current;
    if (!el) return;
    const maxScroll = Math.max(0, el.scrollWidth - el.clientWidth);
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < maxScroll - 4);
  }, []);

  useEffect(() => {
    const el = scrollerRef.current;
    if (!el) return;
    syncEdges();

    let ro: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      ro = new ResizeObserver(() => syncEdges());
      ro.observe(el);
    }
    const timer = window.setTimeout(syncEdges, 120);
    window.addEventListener('resize', syncEdges, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('resize', syncEdges);
      ro?.disconnect();
    };
  }, [syncEdges, children]);

  const scrollByDir = (dir: -1 | 1) => {
    const el = scrollerRef.current;
    if (!el) return;
    const step = Math.max(140, Math.min(scrollStepPx, Math.round(el.clientWidth * 0.72)));
    el.scrollBy({ left: dir * step, behavior: 'smooth' });
  };

  const maskGradient = `linear-gradient(to right, ${
    canPrev ? 'transparent 0px, rgba(0,0,0,0.45) 12px, black 26px' : 'black 0px'
  }, ${
    canNext ? 'black calc(100% - 26px), rgba(0,0,0,0.45) calc(100% - 12px), transparent 100%' : 'black 100%'
  })`;

  return (
    <div className={`relative flex items-center gap-1.5 min-w-0 rounded-full ${className}`}>
      <button
        type="button"
        onClick={() => scrollByDir(-1)}
        disabled={!canPrev}
        aria-label={prevAriaLabel}
        className="nashira-tap shrink-0 w-9 h-9 min-h-[36px] min-w-[36px] rounded-full border backdrop-blur-md flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-default transition-all"
        style={{
          backgroundColor: canPrev
            ? 'color-mix(in srgb, var(--nashira-surface-container) 88%, transparent)'
            : 'transparent',
          borderColor: 'var(--nashira-outline)',
          color: 'var(--nashira-text)',
        }}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div className="relative flex-1 min-w-0 overflow-hidden rounded-full">
        <div
          ref={scrollerRef}
          role="region"
          aria-label={ariaLabel}
          onScroll={syncEdges}
          className="nashira-horizontal-strip w-full flex items-center gap-2 overflow-x-auto scroll-smooth py-0.5 px-1"
          style={{
            WebkitMaskImage: maskGradient,
            maskImage: maskGradient,
          }}
        >
          {children}
        </div>

        {/* Rounded Frosted Blur Feather Caps near < and > */}
        {canPrev && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-6 rounded-l-full backdrop-blur-[2px]"
            style={{
              background:
                'linear-gradient(to right, color-mix(in srgb, var(--nashira-bg) 78%, transparent) 0%, transparent 100%)',
            }}
          />
        )}
        {canNext && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 right-0 w-6 rounded-r-full backdrop-blur-[2px]"
            style={{
              background:
                'linear-gradient(to left, color-mix(in srgb, var(--nashira-bg) 78%, transparent) 0%, transparent 100%)',
            }}
          />
        )}
      </div>

      <button
        type="button"
        onClick={() => scrollByDir(1)}
        disabled={!canNext}
        aria-label={nextAriaLabel}
        className="nashira-tap shrink-0 w-9 h-9 min-h-[36px] min-w-[36px] rounded-full border backdrop-blur-md flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-default transition-all"
        style={{
          backgroundColor: canNext
            ? 'color-mix(in srgb, var(--nashira-surface-container) 88%, transparent)'
            : 'transparent',
          borderColor: 'var(--nashira-outline)',
          color: 'var(--nashira-text)',
        }}
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
