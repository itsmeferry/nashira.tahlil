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
    canPrev ? 'transparent 0px, rgba(0,0,0,0.18) 10px, rgba(0,0,0,0.62) 22px, rgba(0,0,0,0.92) 34px, black 44px' : 'black 0px'
  }, ${
    canNext ? 'black calc(100% - 44px), rgba(0,0,0,0.92) calc(100% - 34px), rgba(0,0,0,0.62) calc(100% - 22px), rgba(0,0,0,0.18) calc(100% - 10px), transparent 100%' : 'black 100%'
  })`;

  const leftRoundedFadeMask =
    'radial-gradient(ellipse 95% 82% at 0% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0.18) 76%, transparent 100%)';
  const rightRoundedFadeMask =
    'radial-gradient(ellipse 95% 82% at 100% 50%, rgba(0,0,0,1) 0%, rgba(0,0,0,0.65) 45%, rgba(0,0,0,0.18) 76%, transparent 100%)';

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
          className="nashira-horizontal-strip w-full flex items-center gap-2 overflow-x-auto scroll-smooth py-0.5 px-1.5"
          style={{
            WebkitMaskImage: maskGradient,
            maskImage: maskGradient,
          }}
        >
          {children}
        </div>

        {/* Rounded Feather Fade + Tucked Pill Edge Blur (zero sharp vertical glass box edge) */}
        {canPrev && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 left-0 w-10 rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse 100% 85% at 0% 50%, var(--nashira-bg) 0%, color-mix(in srgb, var(--nashira-bg) 72%, transparent) 44%, transparent 100%)',
                WebkitMaskImage: leftRoundedFadeMask,
                maskImage: leftRoundedFadeMask,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0.5 left-0 w-3.5 rounded-full backdrop-blur-[2px]"
              style={{
                background:
                  'linear-gradient(to right, color-mix(in srgb, var(--nashira-bg) 55%, transparent), transparent)',
              }}
            />
          </>
        )}
        {canNext && (
          <>
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-10 rounded-full"
              style={{
                background:
                  'radial-gradient(ellipse 100% 85% at 100% 50%, var(--nashira-bg) 0%, color-mix(in srgb, var(--nashira-bg) 72%, transparent) 44%, transparent 100%)',
                WebkitMaskImage: rightRoundedFadeMask,
                maskImage: rightRoundedFadeMask,
              }}
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0.5 right-0 w-3.5 rounded-full backdrop-blur-[2px]"
              style={{
                background:
                  'linear-gradient(to left, color-mix(in srgb, var(--nashira-bg) 55%, transparent), transparent)',
              }}
            />
          </>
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
