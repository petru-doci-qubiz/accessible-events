import { useEffect, useRef, type ReactNode } from "react";
import { useCarousel } from "@/hooks/useCarousel";
import { useAnnounce } from "@/hooks/useAnnounce";

interface CarouselProps<T> {
  items: T[];
  perView?: number;
  getKey: (item: T) => string;
  /** `index` is the item's 0-based position in the full `items` list. */
  renderItem: (item: T, index: number) => ReactNode;
  /** Accessible name for the carousel region. */
  label?: string;
}

// The border is the button's visible boundary, so it needs 3:1 against the
// page (WCAG 1.4.11). Disabled arrows fade but stay perceivable (>= 2:1).
const ARROW_CLASSES =
  "flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-slate-500 text-lg text-slate-600 hover:bg-slate-100 aria-disabled:cursor-not-allowed aria-disabled:border-slate-300 aria-disabled:text-slate-400 aria-disabled:hover:bg-transparent";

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
  const { visibleItems, startIndex, canGoPrev, canGoNext, next, prev } =
    useCarousel(items, perView);
  const announce = useAnnounce();

  const rangeStart = items.length === 0 ? 0 : startIndex + 1;
  const rangeEnd = startIndex + visibleItems.length;
  const rangeText = `${rangeStart} to ${rangeEnd} of ${items.length}`;

  // Tell screen reader users which items are now shown after paging.
  // Compared with the previous value (not "first render") so StrictMode's
  // double effect run doesn't announce on page load.
  const announcedStart = useRef(startIndex);
  useEffect(() => {
    if (announcedStart.current === startIndex) {
      return;
    }
    announcedStart.current = startIndex;
    announce(`Showing ${label.toLowerCase()} ${rangeText}.`);
    // Only announce when the window moves, not when the label text changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startIndex]);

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
        aria-label={`Previous ${label.toLowerCase()}`}
        className={ARROW_CLASSES}
      >
        <span aria-hidden="true">‹</span>
      </button>

      <ul
        role="list"
        aria-label={`${label}, showing ${rangeText}`}
        className="grid flex-1 grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        {visibleItems.map((item, offset) => (
          <li key={getKey(item)}>{renderItem(item, startIndex + offset)}</li>
        ))}
      </ul>

      <button
        type="button"
        onClick={canGoNext ? next : undefined}
        aria-disabled={!canGoNext}
        aria-label={`Next ${label.toLowerCase()}`}
        className={ARROW_CLASSES}
      >
        <span aria-hidden="true">›</span>
      </button>
    </div>
  );
}
