import { useMemo } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationPillNo3Props {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  navAriaLabel?: string;
  prevAriaLabel?: string;
  nextAriaLabel?: string;
  pageAriaLabel?: (page: number) => string;
  className?: string;
}

export type PageItem = number | 'ellipsis';

/**
 * Sliding window ringkas untuk kapsul angka tengah (gaya Pagination Pill No. 3):
 * - total <= 5       -> [1..total]
 * - page <= 3        -> [1, 2, 3, 'ellipsis', total]
 * - page >= total-2  -> [1, 'ellipsis', total-2, total-1, total]
 * - halaman tengah   -> [1, 'ellipsis', page-1, page, page+1, 'ellipsis', total]
 */
export function getPaginationItems(page: number, total: number): PageItem[] {
  const safeTotal = Math.max(0, Math.floor(total));
  if (safeTotal <= 5) {
    return Array.from({ length: safeTotal }, (_, i) => i + 1);
  }
  const clampedPage = Math.max(1, Math.min(safeTotal, Math.floor(page)));
  if (clampedPage <= 3) return [1, 2, 3, 'ellipsis', safeTotal];
  if (clampedPage >= safeTotal - 2) {
    return [1, 'ellipsis', safeTotal - 2, safeTotal - 1, safeTotal];
  }
  return [1, 'ellipsis', clampedPage - 1, clampedPage, clampedPage + 1, 'ellipsis', safeTotal];
}

/**
 * Pagination Pill Gaya Nomor 3:
 * Lingkaran kiri (<) — kapsul angka halaman (1 2 3 … 9) — lingkaran kanan aksen (>).
 * Tanpa caption "Hal X / Y", tanpa border, tanpa backdrop-filter blur.
 * Warna sepenuhnya mengikuti token tema aktif NASHIRA (10 palet, Terang/Gelap).
 */
export function PaginationPillNo3({
  currentPage,
  totalPages,
  onPageChange,
  navAriaLabel = 'Navigasi halaman',
  prevAriaLabel = 'Halaman sebelumnya',
  nextAriaLabel = 'Halaman selanjutnya',
  pageAriaLabel = (page) => `Halaman ${page}`,
  className = '',
}: PaginationPillNo3Props) {
  const items = useMemo(
    () => getPaginationItems(currentPage, totalPages),
    [currentPage, totalPages]
  );

  if (totalPages <= 1) return null;

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;

  const handleSelect = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    if (clamped === currentPage) return;
    try {
      navigator.vibrate?.(8);
    } catch {
      // Abaikan jika perangkat tidak mendukung getar
    }
    onPageChange(clamped);
  };

  return (
    <nav
      aria-label={navAriaLabel}
      data-pagination-pill="no3"
      className={`pg-no3-wrap ${className}`.trim()}
    >
      <button
        type="button"
        onClick={() => handleSelect(currentPage - 1)}
        disabled={isFirst}
        aria-label={prevAriaLabel}
        className="pg-circle-btn pg-prev"
      >
        <ChevronLeft size={18} strokeWidth={2.4} aria-hidden="true" />
      </button>

      <div className="pg-track-pill">
        {items.map((item, idx) => {
          if (item === 'ellipsis') {
            return (
              <span key={`e-${idx}`} className="pg-ellipsis" aria-hidden="true">
                …
              </span>
            );
          }
          const isActive = item === currentPage;
          return (
            <button
              key={item}
              type="button"
              onClick={() => handleSelect(item)}
              aria-label={pageAriaLabel(item)}
              aria-current={isActive ? 'page' : undefined}
              className={`pg-num${isActive ? ' is-active' : ''}`}
            >
              {item}
            </button>
          );
        })}
      </div>

      <button
        type="button"
        onClick={() => handleSelect(currentPage + 1)}
        disabled={isLast}
        aria-label={nextAriaLabel}
        className="pg-circle-btn pg-next"
      >
        <ChevronRight size={18} strokeWidth={2.4} aria-hidden="true" />
      </button>
    </nav>
  );
}
