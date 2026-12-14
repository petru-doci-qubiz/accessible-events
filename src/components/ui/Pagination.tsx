interface PaginationProps {
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
}

// aria-disabled (not `disabled`) keeps the buttons focusable, so keyboard focus
// isn't dropped to <body> when the user reaches the first/last page.
export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  if (pageCount <= 1) {
    return null;
  }

  const pages = Array.from({ length: pageCount }, (_, index) => index + 1);
  const isFirst = page === 1;
  const isLast = page === pageCount;

  return (
    <nav
      aria-label="Pagination"
      className="flex items-center justify-center gap-2 py-4"
    >
      <button
        type="button"
        onClick={() => !isFirst && onPageChange(page - 1)}
        aria-disabled={isFirst}
        aria-label="Previous page"
        className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 aria-disabled:cursor-not-allowed aria-disabled:text-slate-300"
      >
        <span aria-hidden="true">‹</span>
      </button>

      {pages.map((pageNumber) => (
        <button
          key={pageNumber}
          type="button"
          onClick={() => onPageChange(pageNumber)}
          aria-label={`Page ${pageNumber}`}
          aria-current={pageNumber === page ? "page" : undefined}
          className={`h-8 w-8 rounded text-sm ${
            pageNumber === page
              ? "bg-brand-600 text-white"
              : "border border-slate-200 text-slate-600 hover:bg-slate-100"
          }`}
        >
          {pageNumber}
        </button>
      ))}

      <button
        type="button"
        onClick={() => !isLast && onPageChange(page + 1)}
        aria-disabled={isLast}
        aria-label="Next page"
        className="flex h-8 w-8 items-center justify-center rounded border border-slate-200 text-slate-600 aria-disabled:cursor-not-allowed aria-disabled:text-slate-300"
      >
        <span aria-hidden="true">›</span>
      </button>
    </nav>
  );
}
