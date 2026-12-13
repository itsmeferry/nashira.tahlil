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
 * so users can jump sideways effortlessly without manual edge-swiping.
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

  return (
    <div className={`relative flex items-center gap-1.5 min-w-0 ${className}`}>
      <button
        type="button"
        onClick={() => scrollByDir(-1)}
        disabled={!canPrev}
        aria-label={prevAriaLabel}
        className="nashira-tap shrink-0 w-9 h-9 min-h-[36px] min-w-[36px] rounded-full border flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-default transition-colors"
        style={{
          backgroundColor: canPrev ? 'var(--nashira-surface-container)' : 'transparent',
          borderColor: 'var(--nashira-outline)',
          color: 'var(--nashira-text)',
        }}
      >
        <ChevronLeft className="w-4 h-4" />
      </button>

      <div
        ref={scrollerRef}
        role="region"
        aria-label={ariaLabel}
        onScroll={syncEdges}
        className="nashira-horizontal-strip flex-1 min-w-0 flex items-center gap-2 overflow-x-auto scroll-smooth py-0.5"
      >
        {children}
      </div>

      <button
        type="button"
        onClick={() => scrollByDir(1)}
        disabled={!canNext}
        aria-label={nextAriaLabel}
        className="nashira-tap shrink-0 w-9 h-9 min-h-[36px] min-w-[36px] rounded-full border flex items-center justify-center cursor-pointer disabled:opacity-30 disabled:cursor-default transition-colors"
        style={{
          backgroundColor: canNext ? 'var(--nashira-surface-container)' : 'transparent',
          borderColor: 'var(--nashira-outline)',
          color: 'var(--nashira-text)',
        }}
      >
        <ChevronRight className="w-4 h-4" />
      </button>
    </div>
  );
}
