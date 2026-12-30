import { ChevronLeft, ChevronRight } from 'lucide-react';

export interface PaginationPillProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  /** Label tombol pill kanan, mengikuti bahasa aktif (mis. "Selanjutnya"). */
  nextLabel: string;
  /** Label aksesibilitas tombol lingkaran kiri (mis. "Halaman sebelumnya"). */
  prevAriaLabel: string;
  /** Label aksesibilitas tombol pill kanan (mis. "Halaman selanjutnya"). */
  nextAriaLabel: string;
  /** Caption halus di bawah kapsul titik (mis. "Hal 1 / 9"). */
  caption: string;
  /** Label aksesibilitas navigasi keseluruhan. */
  navAriaLabel: string;
  /** Label aksesibilitas satu titik halaman. */
  dotAriaLabel: (page: number) => string;
  className?: string;
}

/**
 * Jendela titik yang terlihat: semua halaman bila total <= maxDots, selain itu
 * jendela geser maksimal maxDots titik dengan halaman aktif sedekat mungkin
 * ke tengah (awal: [1..5], tengah: [p-2..p+2], akhir: [total-4..total]).
 */
export function getVisiblePages(current: number, total: number, maxDots = 5): number[] {
  if (total <= maxDots) {
    return Array.from({ length: Math.max(0, total) }, (_, i) => i + 1);
  }
  const half = Math.floor(maxDots / 2);
  let start = Math.max(1, current - half);
  let end = start + maxDots - 1;
  if (end > total) {
    end = total;
    start = end - maxDots + 1;
  }
  return Array.from({ length: end - start + 1 }, (_, i) => start + i);
}

/**
 * Pagination 3 elemen terpisah: tombol lingkaran sebelumnya, kapsul
 * indikator titik, dan pill aksen selanjutnya. Warna sepenuhnya dari token
 * tema aktif (10 palet, terang/gelap), tanpa border, tanpa color-mix.
 * Gaya di src/styles/pagination.css.
 */
export function PaginationPill({
  currentPage,
  totalPages,
  onPageChange,
  nextLabel,
  prevAriaLabel,
  nextAriaLabel,
  caption,
  navAriaLabel,
  dotAriaLabel,
  className = '',
}: PaginationPillProps) {
  if (totalPages <= 1) return null;

  const isFirst = currentPage <= 1;
  const isLast = currentPage >= totalPages;
  const visiblePages = getVisiblePages(currentPage, totalPages, 5);

  const handleSelect = (page: number) => {
    const clamped = Math.max(1, Math.min(totalPages, page));
    if (clamped !== currentPage) {
      onPageChange(clamped);
    }
  };

  return (
    <nav aria-label={navAriaLabel} data-pagination-pill="true" className={`pagination-pill ${className}`}>
      <div className="pagination-pill-row">
        <button
          type="button"
          onClick={() => handleSelect(currentPage - 1)}
          disabled={isFirst}
          aria-label={prevAriaLabel}
          className="pagination-prev-btn"
        >
          <ChevronLeft size={20} strokeWidth={2.25} aria-hidden="true" />
        </button>

        <div className="pagination-dots-pill" role="tablist" aria-label={caption}>
          {visiblePages.map((page, idx) => {
            const isActive = page === currentPage;
            const isEdgeHint =
              !isActive &&
              ((idx === 0 && page > 1) || (idx === visiblePages.length - 1 && page < totalPages));
            return (
              <button
                key={page}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={dotAriaLabel(page)}
                onClick={() => handleSelect(page)}
                className={`pagination-dot${isActive ? ' is-active' : ''}${isEdgeHint ? ' is-edge' : ''}`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => handleSelect(currentPage + 1)}
          disabled={isLast}
          aria-label={nextAriaLabel}
          className="pagination-next-btn"
        >
          <span>{nextLabel}</span>
          <ChevronRight size={18} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </div>

      <span aria-live="polite" className="pagination-caption">
        {caption}
      </span>
    </nav>
  );
}
