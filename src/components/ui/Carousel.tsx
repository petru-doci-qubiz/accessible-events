import type { ReactNode } from "react";
import { useCarousel } from "@/hooks/useCarousel";

interface CarouselProps<T> {
  items: T[];
  perView?: number;
  getKey: (item: T) => string;
  renderItem: (item: T) => ReactNode;
  /** Accessible name for the carousel region. */
  label?: string;
}

const ARROW_CLASSES =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-200 text-lg text-slate-600 hover:bg-slate-100 aria-disabled:cursor-not-allowed aria-disabled:text-slate-300 aria-disabled:hover:bg-transparent";

/**
 * Simple windowed carousel. The arrows are real buttons; aria-disabled keeps
 * them focusable at either end so keyboard focus isn't lost.
 */
export function Carousel<T>({
  items,
  perView = 4,
  getKey,
  renderItem,
  label = "Carousel",
}: CarouselProps<T>) {
  const { visibleItems, canGoPrev, canGoNext, next, prev } = useCarousel(
    items,
    perView,
  );

  return (
    <div
      role="region"
      aria-roledescription="carousel"
      aria-label={label}
      className="flex items-center gap-3"
    >
      <button
        type="button"
        onClick={canGoPrev ? prev : undefined}
        aria-disabled={!canGoPrev}
        aria-label="Previous events"
        className={ARROW_CLASSES}
      >
        <span aria-hidden="true">‹</span>
      </button>

      <div className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {visibleItems.map((item) => (
          <div key={getKey(item)}>{renderItem(item)}</div>
        ))}
      </div>

      <button
        type="button"
        onClick={canGoNext ? next : undefined}
        aria-disabled={!canGoNext}
        aria-label="Next events"
        className={ARROW_CLASSES}
      >
        <span aria-hidden="true">›</span>
      </button>
    </div>
  );
}
