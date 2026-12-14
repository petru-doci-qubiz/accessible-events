import { Link } from "react-router-dom";
import type { EventItem } from "@/types";
import { formatCurrency, formatDate } from "@/lib/format";

interface EventCardProps {
  event: EventItem;
  /** Where the card links to. Omit for a non-interactive card. */
  to?: string;
  onDismiss?: (eventId: string) => void;
  badge?: string;
  /**
   * Where this card sits in its list (1-based). Screen readers then hear
   * "Jazz Night, event 2 of 8" and the dismiss button names the same item.
   */
  position?: { index: number; total: number };
}

/**
 * The event name is a real link (one Tab stop per card). Its ::after
 * pseudo-element is stretched over the whole card so mouse users can still
 * click anywhere on it. The dismiss button sits above that overlay (z-10) and
 * comes after the link in the DOM, so the Tab order is: card, then its ×.
 */
export function EventCard({
  event,
  to,
  onDismiss,
  badge,
  position,
}: EventCardProps) {
  const positionText = position
    ? `event ${position.index} of ${position.total}`
    : "";

  return (
    <div
      className={`relative flex h-full flex-col overflow-hidden rounded-lg border border-slate-200 bg-white ${
        to
          ? "hover:border-brand-500 hover:shadow-md has-[a:focus-visible]:outline has-[a:focus-visible]:outline-[3px] has-[a:focus-visible]:outline-offset-2 has-[a:focus-visible]:outline-brand-700"
          : ""
      }`}
    >
      <div className="relative">
        {/* Decorative: the event name right below already identifies the
            card, so the photo is skipped by screen readers. */}
        <img src={event.image} alt="" className="h-36 w-full object-cover" />
        {badge && (
          <span className="absolute left-2 top-2 rounded bg-brand-600 px-2 py-0.5 text-xs font-medium text-white">
            {badge}
          </span>
        )}
      </div>
      <div className="flex flex-1 flex-col gap-2 p-4">
        <div className="text-base font-semibold text-slate-800">
          {to ? (
            <Link
              to={to}
              className="after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
            >
              {event.name}
              {positionText && (
                <span className="sr-only">, {positionText}</span>
              )}
            </Link>
          ) : (
            <>
              {event.name}
              {positionText && (
                <span className="sr-only">, {positionText}</span>
              )}
            </>
          )}
        </div>
        <div className="text-xs text-slate-600">{event.location}</div>
        <div className="text-xs text-slate-600">
          {formatDate(event.startDateTime)}
        </div>
        <div className="mt-auto pt-2 text-sm font-medium text-brand-600">
          {formatCurrency(event.price)}
        </div>
      </div>
      {/* Last in the DOM so Tab reaches the card link first, then its dismiss
          button; it is still drawn in the top-right corner. */}
      {onDismiss && (
        <button
          type="button"
          onClick={() => onDismiss(event.id)}
          aria-label={`Remove ${event.name}${
            positionText ? `, ${positionText},` : ""
          } from my events`}
          data-dismiss-button
          className="absolute right-2 top-2 z-10 flex h-6 w-6 items-center justify-center rounded-full bg-slate-900/60 text-white hover:bg-slate-900/80 focus-visible:ring-2 focus-visible:ring-white"
        >
          <span aria-hidden="true">×</span>
        </button>
      )}
    </div>
  );
}
